const { round } = require("../services/stock");
const { plus } = require("./people");
function bucket(day, group) {
  if (group === "month") return day.slice(0, 7);
  if (group === "week")
    return plus(day, -((new Date(day).getUTCDay() + 6) % 7));
  return day;
}
// Tồn và nguồn cung của mỗi kho chỉ được sử dụng một lần, theo hạn giao từng dòng.
async function demand(c, q, from, to) {
  const orders = await c.q(
    "SELECT d.id,d.due,d.attrs->>'$.warehouse_id' warehouse_id,d.attrs->>'$.min_days' min_days,i.product_id,p.code,p.name,u.code unit,GREATEST(0,i.qty-i.done-COALESCE(a.held,0)) qty FROM documents d JOIN items i ON d.id=i.doc_id JOIN catalog p ON p.id=i.product_id JOIN catalog u ON p.unit_id=u.id LEFT JOIN (SELECT item_id,SUM(qty) held FROM allocations GROUP BY item_id) a ON a.item_id=i.id WHERE d.kind='sales-orders' AND d.status IN ('CONFIRMED','RESERVED','PARTIALLY_DELIVERED') AND d.due BETWEEN ? AND ? AND (? IS NULL OR d.partner_id=?) AND (? IS NULL OR d.id=?) ORDER BY d.due,d.id",
    from,
    to,
    q.customer_id ?? null,
    q.customer_id ?? null,
    q.order_id ?? null,
    q.order_id ?? null,
  );
  const stock = await c.q(
    "SELECT product_id,warehouse_id,available qty,expiry FROM inventory WHERE available>0",
  );
  const sources = await c.q(
    "SELECT i.product_id,d.attrs->>'$.warehouse_id' warehouse_id,d.due,i.qty-i.done qty FROM documents d JOIN items i ON d.id=i.doc_id WHERE d.kind='purchase-orders' AND d.status IN ('APPROVED','PARTIALLY_RECEIVED') UNION ALL SELECT b.attrs->>'$.product_id',d.attrs->>'$.warehouse_id',d.due,d.attrs->>'$.qty' FROM documents d JOIN documents b ON b.id=d.source_id WHERE d.kind='manufacturing-orders' AND d.status IN ('CONFIRMED','RESERVED','CONSUMED')",
  );
  const life = new Map(
    (await c.q("SELECT id,attrs FROM catalog WHERE kind='products'")).map(
      (r) => [r.id, r.attrs.life],
    ),
  );
  for (const r of sources) r.expiry = plus(r.due, life.get(+r.product_id) || 0);
  const pools = [...stock, ...sources].sort((a, b) =>
    a.expiry.localeCompare(b.expiry),
  );
  const groups = new Map();
  for (const r of orders) {
    if (!r.qty) continue;
    const day = bucket(r.due, q.group_by),
      key = [r.product_id, r.warehouse_id, day].join("/");
    const g = groups.get(key) || {
      id: r.product_id,
      code: r.code,
      name: r.name,
      warehouse_id: r.warehouse_id,
      unit: r.unit,
      due: day,
      demand: 0,
      available: 0,
      supply: 0,
      shortage: 0,
      orders: [],
    };
    const eligible = pools.filter(
      (s) =>
        +s.product_id === r.product_id &&
        (!r.warehouse_id || +s.warehouse_id === +r.warehouse_id) &&
        (!s.due || s.due <= r.due) &&
        s.expiry > r.due &&
        s.expiry >= plus(r.due, +r.min_days || 0),
    );
    let left = r.qty;
    for (const s of eligible) {
      const used = Math.min(left, s.qty);
      g[s.due ? "supply" : "available"] = round(
        g[s.due ? "supply" : "available"] + used,
      );
      s.qty = round(s.qty - used);
      left = round(left - used);
      if (!left) break;
    }
    g.shortage = round(g.shortage + left);
    g.demand = round(g.demand + r.qty);
    g.orders.push(r.id);
    groups.set(key, g);
  }
  return [...groups.values()];
}
module.exports = demand;
