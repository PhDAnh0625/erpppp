const { check } = require("../validators/input");
const { defs } = require("../definitions");
const restrict = (ok) => check(ok, "Ngoài phạm vi kho", 403);
function selected(user, id) {
  if (!id) return user.warehouses || [];
  restrict(!user.warehouses.length || user.warehouses.includes(id));
  return [id];
}
// Mỗi chứng từ liên kho chỉ được hiển thị khi người đọc được phép xem đủ các kho liên quan.
async function scope(c, warehouses = []) {
  if (!warehouses.length) return { warehouses, documents: null };
  const links = await c.q("SELECT id,kind,source_id FROM documents");
  const sets = new Map(links.map((d) => [d.id, new Set()]));
  for (const { doc_id, warehouse_id } of await c.q(
    "SELECT * FROM document_warehouses",
  ))
    sets.get(doc_id)?.add(warehouse_id);
  const copy = (to, from) => {
    for (const w of sets.get(from) || []) sets.get(to)?.add(w);
  };
  for (const d of links)
    if (["purchase-receipts", "deliveries"].includes(d.kind))
      copy(d.source_id, d.id);
  for (const d of links)
    if (
      [
        "invoices",
        "costs",
        "schedules",
        "operations",
        "complaints",
        "purchase-returns",
        "reversals",
      ].includes(d.kind)
    )
      copy(d.id, d.source_id);
  for (const r of await c.q(
    "SELECT invoice_id,payment_id FROM payment_allocations",
  ))
    copy(r.payment_id, r.invoice_id);
  const documents = [0];
  for (const d of links) {
    const ws = [...sets.get(d.id)];
    if (
      ws.length
        ? ws.every((w) => warehouses.includes(w))
        : [
            "boms",
            "offers",
            "quotations",
            "sanitation",
            "corrections",
            "documents",
            "certificates",
            "contracts",
            "shift-assignments",
            "leave-requests",
            "attendance",
            "production-assignments",
            "labor-rates",
            "payrolls",
            "labor-costs",
            "expenses",
            "budgets",
            "advances",
            "cash-transactions",
            "internal-transfers",
            "expense-allocations",
          ].includes(d.kind)
    )
      documents.push(d.id);
  }
  return { warehouses, documents };
}
function filter(k, s, args) {
  if (!s.documents) return "";
  const where = (col, values = s.warehouses) => {
    args.push(values);
    return " AND " + col + " IN (?)";
  };
  if (defs[k].type === "doc" || k === "reports")
    return where("id", s.documents);
  if (k === "DM27") return where("attrs->>'$.warehouse_id'");
  if (k === "locations") return where("parent_id");
  if (k === "warehouses") return where("id");
  if (["inventory", "traceability"].includes(k)) return where("warehouse_id");
  if (["stock-movements", "stock-reservations"].includes(k))
    return where("warehouse_id");
  return "";
}
async function authorize(c, user, k, id, b = {}, s) {
  if (!user.warehouses?.length) return;
  const ws = user.warehouses;
  if (id && (defs[k].type === "doc" || k === "reports"))
    restrict((s || (await scope(c, ws))).documents.includes(id));
  if (b.warehouse_id) restrict(ws.includes(b.warehouse_id));
  if (b.location_id)
    restrict(
      ws.includes(
        (
          await c.one(
            "SELECT parent_id FROM catalog WHERE kind='locations' AND id=?",
            b.location_id,
          )
        )?.parent_id,
      ),
    );
  if (b.lot_id)
    restrict(
      ws.includes(
        (await c.one("SELECT warehouse_id FROM inventory WHERE id=?", b.lot_id))
          ?.warehouse_id,
      ),
    );
  if (id && k === "DM27")
    restrict(
      ws.includes(
        (await c.one("SELECT attrs FROM catalog WHERE id=?", id))?.attrs
          .warehouse_id,
      ),
    );
}
module.exports = { scope, selected, filter, authorize, restrict };

// Chỉ các truy vấn báo cáo mới đi qua tập chứng từ và tồn kho đã lọc.
module.exports.reporting = function (c, s) {
  if (!s.documents) return c;
  const q = (sql, ...args) =>
    c.q(
      "WITH scoped_documents AS (SELECT * FROM documents WHERE id IN (?)), scoped_inventory AS (SELECT * FROM inventory WHERE warehouse_id IN (?)) " +
        sql.replace(/\b(FROM|JOIN) (documents|inventory)\b/g, "$1 scoped_$2"),
      s.documents,
      s.warehouses,
      ...args,
    );
  return { q, one: async (...a) => (await q(...a))[0] };
};
