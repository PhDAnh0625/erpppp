const { stock, trace, today, round } = require("./stock");
const { check } = require("../validators/input");
const { defs, rights } = require("../definitions");
const bcrypt = require("bcrypt"),
  Decimal = require("decimal.js");
const total = (items) =>
  items
    .reduce((s, i) => s.plus(new Decimal(i.price).times(i.qty)), new Decimal(0))
    .toDecimalPlaces(2)
    .toNumber();
async function save(db, user, k, b, id) {
  const { catalog, document, create, lot, block } = stock(db, user),
    { q, one, edit, add } = db;
  const write = async (table, row) =>
    id ? (await edit(table, id, row), id) : add(table, row);
  if (k === "payments")
    return require("./finance").settle(
      db,
      user,
      b.distribution,
      b.note,
      false,
      b.fund_id,
    );
  if (k === "roles") {
    check(!id || id !== user.role_id, "Không thể thay quyền của chính mình");
    const rid = await write(k, { name: b.name });
    await q("DELETE FROM role_warehouses WHERE role_id=?", rid);
    for (let warehouse_id of new Set(b.warehouses || [])) {
      await catalog("warehouses", warehouse_id);
      await add("role_warehouses", { role_id: rid, warehouse_id });
    }
    for (const limit of b.limits || []) {
      check(
        b.warehouses?.includes(limit.warehouse_id),
        "Hạn mức phải thuộc kho được chọn",
      );
      await add("warehouse_limits", { role_id: rid, ...limit });
    }
    await q("DELETE FROM role_permissions WHERE role_id=?", rid);
    for (let p of new Set(b.permissions)) {
      let [key, a] = p.split(".");
      check(
        Object.hasOwn(defs, key) && rights.includes(a),
        "Quyền không hợp lệ",
      );
      await add("role_permissions", { role_id: rid, permission: p });
    }
    return rid;
  }
  if (k === "users") {
    check(id !== user.id, "Dùng cài đặt cá nhân để sửa tài khoản này");
    check(
      await one("SELECT id FROM roles WHERE id=?", b.role_id),
      "Vai trò không tồn tại",
    );
    const { password, ...row } = b;
    if (password) row.password_hash = await bcrypt.hash(password, 11);
    if (id) await q("DELETE FROM sessions WHERE user_id=?", id);
    return write(k, row);
  }
  if (defs[k].type === "catalog") {
    const { code, name, kg, unit_id, ...attrs } = b;
    let parent_id = b.category_id || b.warehouse_id || b.product_id || null;
    if (b.valid && b.due) check(b.valid >= b.due, "Ngày hiệu lực không hợp lệ");
    if (b.start && b.end) check(b.end > b.start, "Sai khoảng dừng máy");
    if (b.category_id) await catalog("categories", parent_id);
    if (b.warehouse_id) await catalog("warehouses", b.warehouse_id);
    if (b.product_id) await catalog("products", b.product_id);
    if (unit_id) await catalog("units", unit_id);
    if (b.from_id) {
      const from = await catalog("units", b.from_id),
        to = await catalog("units", unit_id),
        p = await catalog("products", b.product_id);
      check(
        from.dimension === to.dimension &&
          p.unit_id === unit_id &&
          from.id !== to.id,
        "Sai đại lượng hoặc đơn vị cơ sở",
      );
    }
    if (k === "DM27" && b.conversion_id) {
      const conversion = await catalog("conversions", b.conversion_id);
      const product = await catalog("products", b.product_id);
      check(
        conversion.product_id === b.product_id &&
          conversion.unit_id === product.unit_id,
        "Quy cách mua không đúng sản phẩm hoặc đơn vị gốc",
      );
    }
    if (k === "DM41" || k === "DM27")
      check(b.minimum >= 0, "Mức tối thiểu không thể âm");
    if (b.maximum != null)
      check(b.minimum <= b.maximum, "Khoảng giá trị không hợp lệ");
    if (id && ["products", "locations", "units"].includes(k)) {
      let old = await catalog(k, id);
      if (
        await one(
          "SELECT id FROM lots WHERE location_id=? UNION SELECT id FROM items WHERE product_id=? UNION SELECT id FROM catalog WHERE unit_id=? LIMIT 1",
          id,
          id,
          id,
        )
      )
        for (let f of [
          "unit_id",
          "kg",
          "storage",
          "warehouse_id",
          "zone",
          "dimension",
        ])
          if (b[f] != null)
            check(old[f] === b[f], "Không thể thay đổi thuộc tính đã dùng");
    }
    return write("catalog", {
      kind: k,
      code,
      name,
      kg: kg ?? null,
      unit_id: unit_id || null,
      parent_id,
      attrs: JSON.stringify(attrs),
    });
  }
  let { items = [], ...attrs } = b,
    partner = b.supplier_id || b.customer_id || null,
    source = b.bom_id || b.mo_id || b.source_id || b.delivery_id || null,
    status = "DRAFT",
    amount = b.amount || total(items);
  if (b.warehouse_id) await catalog("warehouses", b.warehouse_id);
  if (b.supplier_id) await catalog("suppliers", partner);
  if (b.customer_id) await catalog("customers", partner);
  if (b.valid)
    check(b.valid >= b.due || k !== "boms", "Hết hiệu lực trước ngày bắt đầu");
  for (let i of items) await catalog("products", i.product_id);
  if (k === "quotations") {
    for (const item of items) {
      let price = await one(
        "SELECT id,attrs FROM catalog WHERE kind='DM41' AND active=1 AND parent_id=? AND attrs->>'$.customer_id'=? AND attrs->>'$.due'<=CURDATE() AND attrs->>'$.valid'>=CURDATE() AND CAST(attrs->>'$.minimum' AS DECIMAL(16,4))<=? ORDER BY CAST(attrs->>'$.minimum' AS DECIMAL(16,4)) DESC,id DESC LIMIT 1 FOR UPDATE",
        item.product_id,
        String(partner),
        item.qty,
      );
      check(
        price && price.attrs.price === item.price,
        "Chưa có giá bán hiệu lực phù hợp với khách, lượng và đơn giá",
      );
      (attrs.prices ??= []).push(price.id);
    }
  }
  if (k !== "boms")
    check(
      items.every((i) => !i.component_bom_id),
      "BOM con chỉ áp dụng cho định mức",
      400,
    );
  if (k === "boms") {
    attrs.components = Object.fromEntries(
      items
        .filter((i) => i.component_bom_id)
        .map((i) => [i.product_id, i.component_bom_id]),
    );
    items = items.map(({ component_bom_id, ...row }) => row);
    if (Object.keys(attrs.components).length)
      await require("./bom").expand(
        db,
        { id, attrs, items },
        attrs.qty,
        attrs.due,
        true,
      );
    await catalog("products", b.product_id);
    check(
      !items.some((i) => i.product_id === b.product_id),
      "Đầu ra trùng nguyên liệu",
    );
    check(
      !(await one(
        "SELECT id FROM documents WHERE kind='boms' AND attrs->>'$.version'=? AND attrs->>'$.product_id'=? AND id<>?",
        b.version,
        String(b.product_id),
        id || 0,
      )),
      "Trùng phiên bản BOM",
    );
  }
  if (b.bom_id)
    check(
      (await document(source, "boms")).status === "APPROVED",
      "BOM chưa duyệt",
    );
  if (b.mo_id) {
    let mo = await document(source, "manufacturing-orders");
    if (k === "operations") {
      check(
        ["CONFIRMED", "RESERVED", "CONSUMED"].includes(mo.status),
        "Mẻ chưa mở hoặc đã đóng",
      );
      check(
        !(await one(
          "SELECT id FROM documents WHERE kind='operations' AND source_id=? AND status='OPEN'",
          source,
        )),
        "Công đoạn trước chưa xong",
      );
    }
  }
  if (b.lot_id) {
    const l = await lot(b.lot_id);
    if (k === "disposals" || k === "counts") {
      attrs.balance = l.qty;
      attrs.marker = (
        await one("SELECT MAX(id) marker FROM movements WHERE lot_id=?", l.id)
      ).marker;
    }
    if (k === "recalls") {
      check(l.status !== "RECALLED", "Lô đã thu hồi");
      const tree = await trace(db, l.id, "forward");
      attrs.lots = tree.lots.map((x) => x.id);
      await block(attrs.lots, "RECALLED");
      status = "OPEN";
    }
    if (k === "complaints") {
      const d = await document(source, "deliveries");
      check(
        d.partner_id === partner &&
          d.items[0].lot_id === l.id &&
          d.items[0].done > 0,
        "Không khớp lần giao",
      );
    }
  }
  if (k === "incidents") {
    await catalog("locations", b.location_id);
    attrs.lots = (
      await q(
        "SELECT id FROM lots WHERE location_id=? AND qty>0 AND status='PASS' FOR UPDATE",
        b.location_id,
      )
    ).map((x) => x.id);
    await block(attrs.lots, "BLOCKED");
  }
  if (k === "schedules") {
    const machine = await one(
      "SELECT attrs FROM catalog WHERE kind='DM31' AND active=1 AND code=? FOR UPDATE",
      b.line,
    );
    check(machine, "Nhập đúng mã trung tâm làm việc");
    check(
      machine.attrs.capacity >= (await document(source)).attrs.qty,
      "Vượt công suất",
    );
    check(
      !machine.attrs.start ||
        !machine.attrs.end ||
        machine.attrs.end <= b.start ||
        machine.attrs.start >= b.end,
      "Trong lịch dừng máy",
    );
    const s = await document(b.sanitation_id, "sanitation");
    check(
      s.status === "APPROVED" && s.attrs.verdict === "PASS",
      "Chưa đạt vệ sinh",
    );
    check(
      b.start < b.end &&
        !(await one(
          "SELECT id FROM documents WHERE kind='schedules' AND status='OPEN' AND attrs->>'$.line'=? AND attrs->>'$.start'<? AND attrs->>'$.end'>? FOR UPDATE",
          b.line,
          b.end,
          b.start,
        )),
      "Trùng lịch hoặc sai thời gian",
    );
  }
  if (k === "costs") {
    const mo = await document(source, "manufacturing-orders");
    check(mo.status === "COMPLETED", "Mẻ chưa hoàn tất");
    let out = await lot(mo.attrs.output);
    check(out.status === "PASS", "Chưa có đầu ra đạt");
    const used = await one(
      "SELECT SUM(-m.qty*i.price) cost,SUM(IF(g.name='Bao bì',-m.qty*i.price,0)) packaging FROM movements m JOIN lots l ON l.id=m.lot_id JOIN items i ON i.id=l.item_id JOIN catalog p ON p.id=i.product_id JOIN catalog g ON g.id=p.parent_id WHERE m.doc_id=? AND m.qty<0",
      source,
    );
    attrs.packaging = round(used.packaging || 0);
    attrs.materials = round(used.cost - attrs.packaging);
    const charges = await q(
      "SELECT * FROM batch_charges WHERE mo_id=? ORDER BY source_id",
      source,
    );
    attrs.charges = charges;
    for (const [field, kind] of [
      ["labor", "LABOR"],
      ["overhead", "OVERHEAD"],
      ["direct", "DIRECT"],
    ]) {
      const rows = charges.filter((r) => r.kind === kind);
      check(!rows.length || !b[field], "Khoản đã phân bổ, không nhập lại");
      attrs[field] = rows.length
        ? round(rows.reduce((s, r) => s + r.amount, 0))
        : b[field] || 0;
    }
    amount = round(
      attrs.materials +
        attrs.packaging +
        attrs.labor +
        attrs.overhead +
        attrs.direct -
        (b.recovery || 0),
    );
    check(
      amount >= 0 && mo.attrs.actual > 0,
      "Giá thành hoặc sản lượng không hợp lệ",
    );
    check(
      !(await one(
        "SELECT id FROM documents WHERE kind='costs' AND status<>'REJECTED' AND source_id=?",
        source,
      )),
      "Đã tính giá thành",
    );
    attrs.unit_cost = require("../extension/money").unitCost(
      amount,
      mo.attrs.actual,
    );
    if (b.review_cost === "YES" || !user.permissions.includes("costs.approve"))
      status = "SUBMITTED";
    else {
      await edit("items", out.item_id, { price: attrs.unit_cost });
      status = "COMPLETED";
    }
  }
  if (k === "invoices") {
    let d = await document(source);
    check(
      ["purchase-receipts", "deliveries"].includes(d.kind),
      "Chọn phiếu nhận hoặc phiếu giao",
    );
    partner = d.partner_id;
    attrs.side = d.kind === "deliveries" ? "AR" : "AP";
  }
  if (
    [
      "operations",
      "schedules",
      "incidents",
      "corrections",
      "complaints",
    ].includes(k)
  )
    status = "OPEN";
  if (k === "backups") status = "COMPLETED";
  if (id) {
    await edit("documents", id, {
      attrs: JSON.stringify(attrs),
      partner_id: partner,
      source_id: source,
      due: attrs.due || null,
      amount,
    });
    await q("DELETE FROM items WHERE doc_id=?", id);
    for (const row of items) await add("items", { doc_id: id, ...row });
    return id;
  }
  return create(k, status, attrs, source, partner, items, amount);
}
module.exports = { save, total };
