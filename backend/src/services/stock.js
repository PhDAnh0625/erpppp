const { check } = require("../validators/input");
const Decimal = require("decimal.js");
const round = (n) => new Decimal(n).toDecimalPlaces(4).toNumber();
const today = () => new Date(Date.now() + 25200000).toISOString().slice(0, 10);
async function trace(db, id, dir) {
  const [from, to] =
    dir === "forward" ? ["parent_id", "child_id"] : ["child_id", "parent_id"];
  const lots = await db.q(
    "WITH RECURSIVE tree(id) AS (SELECT CAST(? AS UNSIGNED) UNION DISTINCT SELECT g.?? FROM genealogy g JOIN tree t ON g.??=t.id) SELECT v.*,d.kind,d.source_id,c.name partner FROM tree t JOIN inventory v ON v.id=t.id JOIN documents d ON v.doc_id=d.id LEFT JOIN catalog c ON c.id=d.partner_id",
    id,
    to,
    from,
  );
  check(lots.length, "Không tìm thấy lô", 404);
  const ids = lots.map((l) => l.id);
  return {
    lots,
    edges: await db.q(
      "SELECT * FROM genealogy WHERE parent_id IN (?) AND child_id IN (?)",
      ids,
      ids,
    ),
    documents: await db.q(
      "SELECT d.*,i.lot_id,i.qty,i.done,c.name partner FROM documents d JOIN items i ON i.doc_id=d.id LEFT JOIN catalog c ON d.partner_id=c.id WHERE i.lot_id IN (?)",
      ids,
    ),
  };
}
function stock(db, user) {
  const { one, q, edit, add } = db;
  async function catalog(kind, id) {
    const row = await one(
      "SELECT * FROM catalog WHERE id=? AND kind=? AND active=1 FOR UPDATE",
      id,
      kind,
    );
    check(row, "Danh mục không hoạt động hoặc sai loại · " + kind);
    if (user.warehouses?.length && ["locations", "warehouses"].includes(kind))
      check(
        user.warehouses.includes(kind === "locations" ? row.parent_id : id),
        "Ngoài phạm vi kho",
        403,
      );
    return { ...row.attrs, ...row };
  }
  async function document(id, kind) {
    const d = await one("SELECT * FROM documents WHERE id=? FOR UPDATE", id);
    check(d && (!kind || d.kind === kind), "Sai chứng từ nguồn", 404);
    if (user.warehouses?.length)
      await require("./scope").authorize(db, user, d.kind, id);
    d.items = await q(
      "SELECT * FROM items WHERE doc_id=? ORDER BY id FOR UPDATE",
      id,
    );
    return d;
  }
  async function create(
    kind,
    status,
    attrs = {},
    source_id = null,
    partner_id = null,
    items = [],
    amount = 0,
  ) {
    const id = await add("documents", {
      kind,
      status,
      attrs: JSON.stringify(attrs),
      source_id,
      partner_id,
      due: attrs.due || null,
      created_by: user.id,
      amount,
    });
    for (let i of items)
      await add("items", {
        doc_id: id,
        product_id: i.product_id,
        qty: i.qty,
        price: i.price || 0,
        lot_id: i.lot_id || null,
      });
    return id;
  }
  async function lot(id) {
    check(
      await one("SELECT id FROM lots WHERE id=? FOR UPDATE", id),
      "Không tìm thấy lô",
      404,
    );
    const l = await one("SELECT * FROM inventory WHERE id=?", id);
    if (user.warehouses?.length)
      check(user.warehouses.includes(l.warehouse_id), "Ngoài phạm vi kho", 403);
    return l;
  }
  async function move(id, doc_id, qty) {
    let l = await lot(id);
    check(round(l.qty + qty) >= l.held, "Không đủ tồn tự do");
    await q("UPDATE lots SET qty=qty+? WHERE id=?", qty, id);
    await add("movements", { lot_id: id, doc_id, qty });
  }
  async function location(id, zone, storage) {
    let loc = await catalog("locations", id);
    await catalog("warehouses", loc.parent_id);
    if (user.warehouses?.length)
      check(user.warehouses.includes(loc.parent_id), "Ngoài phạm vi kho", 403);
    check(
      loc.zone === zone && loc.storage === storage,
      "Khu vực hoặc điều kiện bảo quản không phù hợp",
    );
    return loc;
  }
  async function zoneFor(l, zone) {
    const loc = await catalog("locations", l.location_id);
    const row = await one(
      "SELECT id FROM catalog WHERE kind='locations' AND active=1 AND parent_id=? AND attrs->>'$.zone'=? AND attrs->>'$.storage'=? ORDER BY id LIMIT 1",
      loc.parent_id,
      zone,
      loc.storage,
    );
    check(row, "Thiếu vị trí cùng kho cho " + zone);
    return row.id;
  }
  async function incoming(
    doc_id,
    product_id,
    b,
    parents = [],
    status = "PENDING",
    price = 0,
  ) {
    const product = await catalog("products", product_id);
    await location(b.location_id, status, product.storage);
    check(
      b.expiry > b.made && b.made <= today(),
      "Ngày sản xuất hoặc hạn dùng không hợp lệ",
    );
    const item_id = await add("items", {
      doc_id,
      product_id,
      qty: b.qty,
      price,
    });
    const id = await add("lots", {
      code: b.code,
      item_id,
      location_id: b.location_id,
      made: b.made,
      expiry: b.expiry,
      status,
      qty: 0,
    });
    await edit("items", item_id, { lot_id: id });
    await move(id, doc_id, b.qty);
    for (let parent_id of new Set(parents))
      await add("genealogy", { parent_id, child_id: id });
    if (status !== "PASS") {
      const kind = (await one("SELECT kind FROM documents WHERE id=?", doc_id))
        .kind;
      const stage =
        kind === "purchase-receipts"
          ? "Đầu vào"
          : kind === "sales-returns"
            ? "Hàng hoàn"
            : "Thành phẩm";
      let standards = (
        await q(
          "SELECT attrs FROM catalog WHERE kind='controls' AND active=1 AND parent_id=? ORDER BY id",
          product_id,
        )
      )
        .map((r) => r.attrs)
        .filter(
          (s) =>
            (s.stage === stage || s.stage === "Tất cả") &&
            (!s.due || s.due <= today()) &&
            (!s.valid || s.valid >= today()),
        );
      if (!standards.length)
        standards = [
          { parameter: "Nhiệt độ", measure: "°C", minimum: 0, maximum: 5 },
        ];
      await create(
        "quality-inspections",
        "PENDING",
        { standards },
        doc_id,
        null,
        [{ product_id, lot_id: id, qty: b.qty }],
      );
    }
    return id;
  }
  async function release(id) {
    await q(
      "DELETE a FROM allocations a JOIN items i ON a.item_id=i.id WHERE i.doc_id=?",
      id,
    );
  }
  async function block(ids, status) {
    for (let id of ids) {
      await lot(id);
      const affected = await q(
        "SELECT DISTINCT i.doc_id FROM allocations a JOIN items i ON a.item_id=i.id WHERE a.lot_id=? AND a.qty>0",
        id,
      );
      for (let { doc_id } of affected) {
        await release(doc_id);
        await edit("documents", doc_id, { status: "CONFIRMED" });
      }
      await q(
        "UPDATE lots SET status=? WHERE id=? AND status<>'RECALLED'",
        status,
        id,
      );
    }
  }
  async function reserve(d) {
    for (let i of d.items) {
      let need = round(i.qty - i.done);
      const rows = await q(
        "SELECT l.id FROM lots l JOIN items x ON l.item_id=x.id WHERE x.product_id=? AND l.status='PASS' AND l.qty>0 AND l.expiry>DATE_ADD(GREATEST(CURDATE(),?),INTERVAL ? DAY) ORDER BY l.expiry,l.created_at,l.id FOR UPDATE",
        i.product_id,
        d.due,
        d.attrs.min_days || 0,
      );
      for (let row of rows) {
        if (!need) break;
        if (
          user.warehouses?.length &&
          !user.warehouses.includes(
            (await one("SELECT warehouse_id FROM inventory WHERE id=?", row.id))
              .warehouse_id,
          )
        )
          continue;
        const l = await lot(row.id);
        if (d.attrs.warehouse_id && d.attrs.warehouse_id !== l.warehouse_id)
          continue;
        const qty = Math.min(need, l.available);
        if (qty > 0) {
          await add("allocations", { item_id: i.id, lot_id: l.id, qty });
          need = round(need - qty);
        }
      }
      check(!need, "Thiếu " + need + " đơn vị sản phẩm #" + i.product_id);
    }
  }
  async function issue(d, target, b) {
    let rows = await q(
      "SELECT a.*,i.product_id,i.price FROM allocations a JOIN items i ON i.id=a.item_id WHERE i.doc_id=? AND a.qty>0 FOR UPDATE",
      d.id,
    );
    if (b.lot_id) rows = rows.filter((r) => r.lot_id === b.lot_id);
    check(rows.length, "Không tìm thấy phân bổ");
    for (let r of rows) {
      let l = await lot(r.lot_id),
        qty = b.qty || r.qty;
      check(
        qty <= r.qty &&
          l.status === "PASS" &&
          l.expiry > today() &&
          (Date.parse(l.expiry) - Date.parse([today(), d.due].sort().pop())) /
            86400000 >
            (d.attrs.min_days || 0),
        "Lô hoặc số lượng không đủ điều kiện",
      );
      await catalog("products", l.product_id);
      await catalog("locations", l.location_id);
      await catalog("warehouses", l.warehouse_id);
      await q(
        "DELETE FROM allocations WHERE item_id=? AND lot_id=?",
        r.item_id,
        l.id,
      );
      if (qty < r.qty)
        await add("allocations", {
          item_id: r.item_id,
          lot_id: l.id,
          qty: round(r.qty - qty),
        });
      await move(l.id, target, -qty);
      await q("UPDATE items SET done=done+? WHERE id=?", qty, r.item_id);
      if (target !== d.id)
        await add("items", {
          doc_id: target,
          product_id: r.product_id,
          qty,
          price: r.price,
          lot_id: l.id,
        });
    }
  }
  return {
    catalog,
    document,
    create,
    lot,
    move,
    location,
    zoneFor,
    incoming,
    release,
    block,
    reserve,
    issue,
  };
}
module.exports = { stock, trace, today, round };
