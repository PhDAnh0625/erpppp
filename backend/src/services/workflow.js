const { check } = require("../validators/input");
const { defs } = require("../definitions");
const { stock, today, round } = require("./stock");
const { save, total } = require("./create");
async function action(db, user, k, id, a, b) {
  const { q, one, edit, add } = db;
  const {
    catalog,
    document,
    create,
    lot,
    move,
    zoneFor,
    incoming,
    release,
    reserve,
    issue,
  } = stock(db, user);
  if (k === "inventory") {
    const l = await lot(id);
    check(l.available > 0, "Lô không khả dụng");
    const other = a === "merge" ? await lot(b.lot_id) : null;
    if (other)
      check(
        other.id !== id &&
          other.product_id === l.product_id &&
          other.available > 0 &&
          other.location_id === l.location_id,
        "Không thể gộp lô",
      );
    let qty = other ? l.available : b.qty;
    check(qty <= l.available, "Vượt tồn");
    const doc = await create(a, "COMPLETED", b, l.doc_id);
    await move(id, doc, -qty);
    if (other) await move(other.id, doc, -other.available);
    return incoming(
      doc,
      l.product_id,
      {
        ...l,
        ...b,
        qty: round(qty + (other?.available || 0)),
        made: other && other.made < l.made ? other.made : l.made,
        expiry: other && other.expiry < l.expiry ? other.expiry : l.expiry,
      },
      other ? [id, other.id] : [id],
      "PASS",
      (await one("SELECT price FROM items WHERE id=?", l.item_id)).price,
    );
  }
  let d = await document(id, k),
    x = d.attrs,
    i = d.items[0],
    result = id,
    patch = {};
  check(
    defs[k].actions[a]?.split(" ").includes(d.status),
    "Trạng thái không cho phép thao tác này",
  );
  let state =
    {
      submit: "SUBMITTED",
      approve: "APPROVED",
      reject: "REJECTED",
      confirm: "CONFIRMED",
      reserve: "RESERVED",
      consume: "CONSUMED",
      complete: "COMPLETED",
      cancel: "CANCELLED",
      finish: "COMPLETED",
      close: "CLOSED",
      convert: "CONVERTED",
    }[a] || d.status;
  if (a === "cancel") {
    if (user.warehouses?.length)
      for (const r of await q(
        "SELECT a.lot_id FROM allocations a JOIN items i ON a.item_id=i.id WHERE i.doc_id=?",
        id,
      ))
        await lot(r.lot_id);
    check(
      !d.items.some((r) => r.done) &&
        !(await one(
          "SELECT id FROM documents WHERE source_id=? AND status<>'CANCELLED'",
          id,
        )),
      "Đã có nghiệp vụ phụ thuộc",
    );
    if (k === "boms")
      check(
        !(await one(
          "SELECT id FROM documents WHERE kind='boms' AND status='APPROVED' AND JSON_CONTAINS(JSON_EXTRACT(attrs,'$.components.*'),CAST(? AS JSON))",
          String(id),
        )),
        "Đang được dùng trong định mức khác",
      );
    await release(id);
    x.reason = b.note;
  }
  if (
    k === "purchase-orders" &&
    a === "approve" &&
    user.limits?.[x.warehouse_id] != null
  )
    check(
      d.amount <= user.limits[x.warehouse_id],
      "Vượt hạn mức duyệt đơn mua tại kho",
      403,
    );
  if (a === "approve" || a === "reject") {
    check(
      (x.submitted_by || d.created_by) !== user.id &&
        (!x.submitted_by ||
          k === "quality-inspections" ||
          d.created_by !== user.id),
      "Cần người duyệt độc lập",
      403,
    );
    patch.approved_by = user.id;
    if (b.note) x.reason = b.note;
  }
  if (k === "costs" && a === "approve") {
    const mo = await document(d.source_id, "manufacturing-orders"),
      out = await lot(mo.attrs.output);
    check(
      mo.status === "COMPLETED" && out.status === "PASS",
      "Mẻ hoặc lô không hợp lệ",
    );
    await edit("items", out.item_id, { price: x.unit_cost });
    state = "COMPLETED";
  }
  if (a === "submit") x.submitted_by = user.id;
  if (a === "accept") {
    state = "ACCEPTED";
    x.acceptance = b.evidence;
  }
  if (a === "convert") {
    check(x.valid >= today(), "Báo giá đã hết hạn");
    if (user.warehouses?.length > 1) check(b.warehouse_id, "Cần chọn kho");
    const fields = {
      warehouse_id: b.warehouse_id || user.warehouses?.[0],
      due: x.due,
      items: d.items.map(({ product_id, qty, price }) => ({
        product_id,
        qty,
        price,
      })),
    };
    result = await save(
      db,
      user,
      k === "offers" ? "purchase-orders" : "sales-orders",
      k === "offers"
        ? { ...fields, supplier_id: d.partner_id }
        : { ...fields, customer_id: d.partner_id, min_days: 0 },
    );
    x.order = result;
  }
  if (a === "reverse") {
    const l = await lot(i.lot_id);
    check(
      l.qty === i.qty && !l.held && l.status === "PENDING" && i.done === 0,
      "Chỉ đảo phiếu nhận chưa kiểm, chưa sử dụng",
    );
    check(
      !(await one(
        "SELECT id FROM documents WHERE source_id=? AND (kind<>'quality-inspections' OR status<>'PENDING')",
        id,
      )),
      "Đã có giao dịch phụ thuộc",
    );
    const po = await document(d.source_id, "purchase-orders");
    result = await create("reversals", "COMPLETED", b, id, d.partner_id, [i]);
    await move(l.id, result, -i.qty);
    await edit("lots", l.id, { status: "REVERSED" });
    await q(
      "UPDATE documents SET status='CANCELLED' WHERE source_id=? AND kind='quality-inspections'",
      id,
    );
    await q(
      "UPDATE items SET done=done-? WHERE doc_id=? AND product_id=?",
      i.qty,
      po.id,
      i.product_id,
    );
    await edit("documents", po.id, {
      status: (await one(
        "SELECT id FROM items WHERE doc_id=? AND done>0",
        po.id,
      ))
        ? "PARTIALLY_RECEIVED"
        : "APPROVED",
    });
    x.reversal = result;
    state = "REVERSED";
  }
  if (a === "receive" && x.warehouse_id)
    check(
      (await catalog("locations", b.location_id)).parent_id === x.warehouse_id,
      "Sai kho nhận",
      403,
    );
  if (a === "receive") {
    const vendor = await catalog("suppliers", d.partner_id);
    if (process.env.SUPPLIER_CERTIFICATE)
      b.certificate_ref =
        await require("../extension/files").requireCertificate(
          db,
          "suppliers",
          vendor.id,
          process.env.SUPPLIER_CERTIFICATE,
          today(),
        );
    b.origin = b.origin || vendor.origin || null;
    b.certificate = vendor.valid || null;
    b.warning =
      !b.origin || !vendor.valid
        ? "Thiếu hồ sơ nguồn gốc"
        : vendor.valid < today()
          ? "Chứng nhận hết hiệu lực"
          : null;
    if (b.conversion_id) {
      const conv = await catalog("conversions", b.conversion_id);
      check(conv.product_id === b.product_id, "Sai sản phẩm quy đổi");
      b.original = b.qty;
      b.qty = round(b.qty * conv.factor);
      check(b.qty > 0, "Lượng quy đổi bằng không");
    }
    let item = d.items.find((r) => r.product_id === b.product_id);
    check(
      item && round(item.done + b.qty) <= item.qty,
      "Vượt lượng còn đặt hoặc sai sản phẩm",
    );
    check(b.expiry > today(), "Hàng hết hạn");
    result = await create("purchase-receipts", "RECEIVED", b, id, d.partner_id);
    await incoming(result, b.product_id, b, [], "PENDING", item.price);
    await q("UPDATE items SET done=done+? WHERE id=?", b.qty, item.id);
    state = (await one("SELECT id FROM items WHERE doc_id=? AND done<qty", id))
      ? "PARTIALLY_RECEIVED"
      : "RECEIVED";
  }
  if (a === "returnSupplier") {
    let l = await lot(i.lot_id);
    check(
      !(await one(
        "SELECT id FROM documents WHERE kind='invoices' AND source_id=? AND status NOT IN ('DRAFT','CANCELLED')",
        id,
      )),
      "Đã có hóa đơn, cần xử lý trước",
    );
    check(
      l.status === "QUARANTINE" &&
        b.qty <= l.qty &&
        round(i.done + b.qty) <= i.qty,
      "Không đủ hàng cách ly",
    );
    result = await create(
      "purchase-returns",
      "COMPLETED",
      b,
      id,
      d.partner_id,
      [{ ...i, qty: b.qty }],
    );
    await move(l.id, result, -b.qty);
    await edit("items", i.id, { done: round(i.done + b.qty) });
  }
  if (k === "quality-inspections") {
    const l = await lot(i.lot_id);
    check(
      ["PENDING", "QUARANTINE"].includes(l.status) && l.qty > 0,
      "Lô không còn chờ kiểm",
    );
    if (a === "submit") {
      check(b.measurements.length === x.standards.length, "Thiếu chỉ tiêu");
      if (b.equipment_id)
        check(
          (await catalog("equipment", b.equipment_id)).valid >= today(),
          "Hết hạn hiệu chuẩn",
        );
      Object.assign(x, b);
    } else {
      const pass = a === "approve";
      if (pass)
        check(!x.recall_hold, "Hàng đang thu hồi không được giải phóng");
      if (pass)
        check(
          x.verdict === "PASS" &&
            x.standards.every(
              (s, j) =>
                x.measurements[j] >= s.minimum &&
                x.measurements[j] <= s.maximum,
            ),
          "Kết quả ngoài giới hạn",
        );
      let status = pass ? "PASS" : "QUARANTINE";
      await edit("lots", l.id, {
        status,
        location_id: await zoneFor(l, status),
      });
    }
  }
  if (k === "boms" && a === "approve") {
    const expanded = await require("./bom").expand(db, d, x.qty, d.due, true);
    for (const allergen of expanded.allergens)
      check(
        (x.allergens || "")
          .split(",")
          .map((s) => s.trim())
          .includes(allergen),
        "Thiếu dị ứng trên nhãn · " + allergen,
      );
    x.tree = expanded.tree;
  }
  if (a === "confirm" && k === "manufacturing-orders") {
    let bom = await document(d.source_id, "boms");
    check(
      bom.status === "APPROVED" &&
        x.due >= bom.due &&
        x.due <= bom.attrs.valid &&
        today() <= bom.attrs.valid,
      "BOM ngoài hiệu lực",
    );
    const expanded = await require("./bom").expand(db, bom, x.qty, x.due);
    x.snapshot = { ...bom.attrs, items: bom.items, tree: expanded.tree };
    for (const item of expanded.requirements)
      await add("items", { doc_id: id, ...item });
  }
  if (a === "confirm" && k === "sales-orders") {
    const customer = await catalog("customers", d.partner_id);
    x.address = x.address || customer.address;
    for (let item of d.items) await catalog("products", item.product_id);
  }
  if (a === "reserve") await reserve(d);
  if (a === "consume") {
    if (b.usage) {
      let used = new Set();
      for (const r of b.usage) {
        check(!used.has(r.lot_id), "Trùng lần cấp lô");
        used.add(r.lot_id);
        await issue(d, id, r);
      }
      check(
        !(await one("SELECT id FROM items WHERE doc_id=? AND done=0", id)),
        "Thiếu thành phần bắt buộc",
      );
      await release(id);
    } else await issue(d, id, {});
  }
  if (a === "complete") {
    check(
      !(await one(
        "SELECT id FROM documents WHERE source_id=? AND kind='operations' AND status='OPEN'",
        id,
      )),
      "Còn công đoạn đang mở",
    );
    const material = await q(
      "SELECT m.lot_id,-m.qty*v.kg mass FROM movements m JOIN inventory v ON v.id=m.lot_id WHERE m.doc_id=? AND m.qty<0",
      id,
    );
    const parents = material.map((r) => r.lot_id);
    x.input = round(material.reduce((s, r) => s + r.mass, 0));
    let p = await catalog("products", x.snapshot.product_id);
    x.actual = b.qty;
    x.output_mass = round(p.kg * b.qty);
    x.byproduct_mass = 0;
    if (b.byproduct_id || b.byqty || b.bycode) {
      check(b.byproduct_id && b.byqty && b.bycode, "Thiếu thông tin phụ phẩm");
      x.byproduct_mass = round(
        (await catalog("products", b.byproduct_id)).kg * b.byqty,
      );
      x.byproduct = await incoming(
        id,
        b.byproduct_id,
        { ...b, qty: b.byqty, code: b.bycode },
        parents,
      );
    }
    x.loss = round(x.input - x.output_mass - x.byproduct_mass);
    check(x.input > 0 && x.loss >= 0, "Sai cân bằng khối lượng");
    x.loss_rate = round((100 * x.loss) / x.input);
    check(x.loss_rate <= x.snapshot.tolerance, "Hao hụt vượt dung sai");
    const cost = (
      await one(
        "SELECT SUM(-m.qty*i.price) total FROM movements m JOIN lots l ON l.id=m.lot_id JOIN items i ON i.id=l.item_id WHERE m.doc_id=? AND m.qty<0",
        id,
      )
    ).total;
    x.output = await incoming(
      id,
      p.id,
      b,
      parents,
      "PENDING",
      Number((cost / b.qty).toFixed(2)),
    );
    await release(id);
  }
  if (a === "ship") {
    result = await create(
      "deliveries",
      b.temperature < 0 || b.temperature > 5 ? "QA_HOLD" : "TRANSIT",
      b,
      id,
      d.partner_id,
    );
    await issue(d, result, b);
    if (!(await one("SELECT id FROM items WHERE doc_id=? AND qty>done", id)))
      state = "SHIPPED";
  }
  if (a === "review") {
    check(user.id !== d.created_by, "Cần QA độc lập", 403);
    x.review = { ...b, user_id: user.id };
    if (b.verdict === "PASS") state = "RELEASED";
    else {
      state = "FAILED";
      x.delivery = { counted: 0, ...b };
      x.returned = 0;
      await edit("documents", d.source_id, { status: "PARTIAL" });
    }
  }
  if (
    a === "deliver" &&
    d.status !== "RELEASED" &&
    (b.temperature < 0 || b.temperature > 5)
  ) {
    state = "QA_HOLD";
    x.deviation = b;
  } else if (a === "deliver") {
    check(b.counted <= i.qty, "Vượt lượng đang giao");
    const l = await lot(i.lot_id);
    if (b.counted)
      check(
        l.status === "PASS" && l.expiry > today(),
        "Lô bị khóa hoặc hết hạn",
      );
    state =
      b.counted === i.qty ? "DELIVERED" : b.counted ? "PARTIAL" : "FAILED";
    await edit("items", i.id, { done: b.counted });
    x.delivered_on = today();
    x.unit_cost = (
      await one("SELECT price FROM items WHERE id=?", l.item_id)
    ).price;
    x.delivery = b;
    x.returned = 0;
    await edit("documents", id, { status: state });
    const order = await document(d.source_id);
    if (
      order.status === "SHIPPED" &&
      !(await one(
        "SELECT id FROM documents WHERE source_id=? AND kind='deliveries' AND status IN ('TRANSIT','QA_HOLD','RELEASED')",
        order.id,
      ))
    )
      await edit("documents", order.id, {
        status: (await one(
          "SELECT id FROM documents WHERE source_id=? AND kind='deliveries' AND status<>'DELIVERED'",
          order.id,
        ))
          ? "PARTIAL"
          : "DELIVERED",
      });
  }
  if (a === "returns") {
    const ship =
      k === "recalls" ? await document(b.delivery_id, "deliveries") : d;
    const row = ship.items[0],
      l = await lot(row.lot_id);
    if (k === "recalls") check(x.lots.includes(l.id), "Ngoài phạm vi thu hồi");
    check(
      ship.attrs.delivery && round(ship.attrs.returned + b.qty) <= row.qty,
      "Vượt số có thể trả",
    );
    let failed = Math.max(0, round(row.qty - row.done - ship.attrs.returned));
    if (k === "recalls") check(!failed, "Nhận hết phần giao thất bại trước");
    const customer_qty = round(Math.max(0, b.qty - failed));
    result = await create(
      "sales-returns",
      "QUARANTINE",
      { ...b, customer_qty },
      ship.id,
      ship.partner_id,
    );
    await incoming(
      result,
      l.product_id,
      {
        ...b,
        made: l.made,
        expiry: l.expiry,
        location_id: await zoneFor(l, "QUARANTINE"),
      },
      [l.id],
      "QUARANTINE",
      (await one("SELECT price FROM items WHERE id=?", l.item_id)).price,
    );
    if (l.status === "RECALLED")
      await q(
        "UPDATE documents SET attrs=JSON_SET(attrs,'$.recall_hold',true) WHERE kind='quality-inspections' AND source_id=?",
        result,
      );
    ship.attrs.returned = round(ship.attrs.returned + b.qty);
    await edit("documents", ship.id, { attrs: JSON.stringify(ship.attrs) });
    const invoice = await one(
      "SELECT * FROM documents WHERE kind='invoices' AND source_id=? AND status IN ('CONFIRMED','PARTIAL','PAID','CREDIT') FOR UPDATE",
      ship.id,
    );
    if (invoice && customer_qty) {
      let amount = Number(
        (invoice.amount - customer_qty * row.price).toFixed(2),
      );
      await edit("documents", invoice.id, {
        amount,
        status:
          amount < invoice.attrs.paid
            ? "CREDIT"
            : amount === invoice.attrs.paid
              ? "PAID"
              : invoice.status,
      });
    }
  }
  if (a === "close" || a === "finish") {
    if (k === "recalls")
      check(
        !(await recallLines(db, x.lots)).some(
          (r) =>
            r.remaining > 0 ||
            ["TRANSIT", "QA_HOLD", "RELEASED"].includes(r.status),
        ),
        "Còn hàng chưa đối soát",
      );
    if (k === "incidents")
      for (let lid of x.lots)
        await q(
          "UPDATE lots SET status='PASS' WHERE id=? AND status='BLOCKED'",
          lid,
        );
    x.resolution = b.evidence;
  }
  if (a === "approve" && k === "disposals") {
    let l = await lot(x.lot_id);
    check(
      ["BLOCKED", "QUARANTINE", "EXPIRED"].includes(l.status) ||
        l.expiry <= today(),
      "Chỉ hủy hàng cách ly, khóa hoặc hết hạn",
    );
    await move(l.id, id, -x.qty);
  }
  if (a === "approve" && k === "counts") {
    let l = await lot(x.lot_id);
    check(
      x.marker ===
        (await one("SELECT MAX(id) marker FROM movements WHERE lot_id=?", l.id))
          .marker,
      "Đã phát sinh biến động",
    );
    x.delta = round(x.counted - l.qty);
    if (x.delta) await move(l.id, id, x.delta);
  }
  if (k === "invoices" && a === "confirm") {
    const src = await document(d.source_id),
      row = src.items[0],
      l = await lot(row.lot_id);
    check(
      !(await one(
        "SELECT id FROM documents WHERE kind='invoices' AND source_id=? AND status NOT IN ('DRAFT','CANCELLED')",
        src.id,
      )),
      "Đã lập hóa đơn",
    );
    let qty =
      x.side === "AP"
        ? round(row.qty - row.done)
        : round(Math.min(row.done, row.qty - (src.attrs.returned || 0)));
    check(
      (x.side === "AR" || l.status === "PASS") &&
        qty > 0 &&
        total([{ qty, price: row.price }]) === d.amount,
      "Sai lệch giá, số lượng hoặc chưa đạt QC",
    );
    await add("items", {
      doc_id: id,
      product_id: row.product_id,
      qty,
      price: row.price,
      lot_id: l.id,
    });
    x.paid = 0;
  }
  if (a === "pay" || a === "refund")
    return require("./finance").settle(
      db,
      user,
      [{ invoice_id: id, amount: b.amount }],
      b.note,
      a === "refund",
      b.fund_id,
    );
  if (k === "manufacturing-orders" && state === "COMPLETED")
    await q(
      "UPDATE documents SET status='COMPLETED' WHERE kind='production-plans' AND status='IN_PROGRESS' AND attrs->>'$.mo_id'=?",
      String(id),
    );
  await edit("documents", id, {
    ...patch,
    status: state,
    attrs: JSON.stringify(x),
  });
  return result;
}
async function recallLines(db, ids) {
  return db.q(
    "SELECT d.id delivery_id,d.status,c.name customer,i.lot_id,i.done delivered,LEAST(i.done,i.qty-COALESCE(d.attrs->>'$.returned',0)) remaining FROM documents d JOIN catalog c ON c.id=d.partner_id JOIN items i ON i.doc_id=d.id WHERE d.kind='deliveries' AND i.lot_id IN (?) ORDER BY d.id",
    ids,
  );
}
module.exports = { action, recallLines };
