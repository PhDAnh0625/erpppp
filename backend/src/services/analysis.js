const { today, round } = require("./stock");
async function analysis(
  c,
  key,
  until = today(),
  since = "1000-01-01",
  context = { warehouses: [] },
  filters = {},
) {
  const { warehouses } = context;
  c = require("./scope").reporting(c, context);
  if (key === "planning" && filters.group_by)
    return require("../extension/demand")(
      c,
      filters,
      since,
      arguments[2] || "9999-12-31",
    );
  if (key === "stock-summary")
    return c.q(
      "SELECT v.id,warehouse_id,location,code,name,unit,expiry,status,qty,held,available,DATEDIFF(expiry,?) days_left,ROUND(qty*i.price,2) stock_value FROM inventory v JOIN (SELECT id,price FROM items) i ON i.id=v.item_id WHERE qty>0 ORDER BY expiry,code",
      until,
    );
  if (key === "aging")
    return c.q(
      "SELECT d.id,d.status,c.code,c.name,d.attrs->>'$.side' side,d.due, d.amount,CAST(d.attrs->>'$.paid' AS DECIMAL(20,2)) paid,ROUND(d.amount-d.attrs->>'$.paid',2) balance,GREATEST(DATEDIFF(?,d.due),0) overdue FROM documents d JOIN catalog c ON d.partner_id=c.id WHERE d.kind='invoices' AND d.status IN ('PARTIAL','CONFIRMED','CREDIT') AND d.due BETWEEN ? AND ? ORDER BY d.due,d.id",
      today(),
      since,
      arguments[2] || "9999-12-31",
    );
  if (key === "cashflow")
    return c
      .q(
        "SELECT DATE(d.created_at) day,SUM(IF(d.attrs->>'$.direction'='IN' OR (d.attrs->>'$.direction' IS NULL AND d.attrs->>'$.side'='AR'),d.amount,0)) cash_in,SUM(IF(d.attrs->>'$.direction'='OUT' OR (d.attrs->>'$.direction' IS NULL AND d.attrs->>'$.side'='AP'),d.amount,0)) cash_out FROM documents d WHERE d.kind='payments' AND d.status='COMPLETED' AND DATE(d.created_at) BETWEEN ? AND ? GROUP BY DATE(d.created_at) ORDER BY day DESC",
        since,
        until,
      )
      .then((rs) =>
        rs.map((r) => ({ ...r, net: round(r.cash_in - r.cash_out) })),
      );
  if (key === "comparison")
    return c.q(
      "SELECT d.id,p.code,p.name,s.name partner,i.qty,i.price,d.due,d.attrs->>'$.valid' valid FROM documents d JOIN items i ON d.id=i.doc_id JOIN catalog p ON p.id=i.product_id JOIN catalog s ON d.partner_id=s.id WHERE d.kind='offers' AND d.status='DRAFT' AND d.attrs->>'$.valid'>=CURDATE() AND s.active=1 ORDER BY p.code,i.price,d.due",
    );
  if (key === "profit") {
    // Trừ phần khách thực trả đúng kỳ nhận hoàn. Hàng giao thất bại chưa phát sinh doanh thu.
    return c.q(
      `SELECT p.id,p.code,p.name,
       ROUND(SUM(e.qty*i.price),2) revenue,
       ROUND(SUM(e.qty*COALESCE(d.attrs->>'$.unit_cost',src.price)),2) cost,
       ROUND(SUM(e.qty*(i.price-COALESCE(d.attrs->>'$.unit_cost',src.price))),2) profit
       FROM (
         SELECT s.id ship_id,line.done qty FROM documents s JOIN items line ON line.doc_id=s.id
          WHERE s.kind='deliveries' AND line.done>0 AND COALESCE(s.attrs->>'$.delivered_on',DATE(s.created_at)) BETWEEN ? AND ?
         UNION ALL
         SELECT r.source_id,-CAST(r.attrs->>'$.customer_qty' AS DECIMAL(16,4)) FROM documents r
          WHERE r.kind='sales-returns' AND r.attrs->>'$.customer_qty'>0 AND DATE(r.created_at) BETWEEN ? AND ?
       ) e JOIN documents d ON d.id=e.ship_id JOIN items i ON i.doc_id=d.id
       JOIN lots l ON l.id=i.lot_id JOIN items src ON src.id=l.item_id JOIN catalog p ON p.id=i.product_id
       GROUP BY p.id ORDER BY profit DESC`,
      since,
      until,
      since,
      until,
    );
  }
  const products = await c.q(
    "SELECT p.id,p.name,p.code,u.code unit FROM catalog p JOIN catalog u ON p.unit_id=u.id WHERE p.kind='products' AND p.active=1",
  );
  const inventory = await c.q(
    "SELECT product_id,warehouse_id,SUM(available) available FROM inventory WHERE expiry>? GROUP BY product_id,warehouse_id",
    until,
  );
  const incoming = await c.q(
    "SELECT i.product_id,d.attrs->>'$.warehouse_id' warehouse_id,SUM(i.qty-i.done) qty FROM documents d JOIN items i ON i.doc_id=d.id WHERE d.kind='purchase-orders' AND d.status IN ('APPROVED','PARTIALLY_RECEIVED') AND d.due<=? GROUP BY i.product_id,d.attrs->>'$.warehouse_id'",
    until,
  );
  const planned = await c.q(
    "SELECT b.attrs->>'$.product_id' product_id,d.attrs->>'$.warehouse_id' warehouse_id,SUM(d.attrs->>'$.qty') qty FROM documents d JOIN documents b ON b.id=d.source_id WHERE d.kind='manufacturing-orders' AND d.status IN ('CONFIRMED','RESERVED','CONSUMED') AND d.due<=? GROUP BY b.attrs->>'$.product_id',d.attrs->>'$.warehouse_id'",
    until,
  );
  const needs = await c.q(
    "SELECT i.product_id,d.attrs->>'$.warehouse_id' warehouse_id,SUM(i.qty-i.done) qty FROM documents d JOIN items i ON i.doc_id=d.id WHERE d.kind IN ('sales-orders','manufacturing-orders') AND d.status='CONFIRMED' AND d.due BETWEEN ? AND ? AND (? IS NULL OR d.kind='sales-orders' AND d.partner_id=?) AND (? IS NULL OR d.kind='sales-orders' AND d.id=?) GROUP BY i.product_id,d.attrs->>'$.warehouse_id'",
    key === "planning" ? since : "1000-01-01",
    until,
    ...Array(2).fill(key === "planning" ? (filters.customer_id ?? null) : null),
    ...Array(2).fill(key === "planning" ? (filters.order_id ?? null) : null),
  );
  const sum = (rows, id) =>
    rows.reduce(
      (s, r) => s + (+r.product_id === id ? Number(r.qty ?? r.available) : 0),
      0,
    );
  if (key === "planning")
    return products.map((p) => {
      let demand = sum(needs, p.id),
        supply = sum(incoming, p.id) + sum(planned, p.id),
        available = sum(inventory, p.id);
      return {
        ...p,
        demand,
        supply,
        available,
        shortage: Math.max(0, round(demand - supply - available)),
        due: until,
      };
    });
  const policies = await c.q(
    "SELECT p.id,p.attrs,w.name location FROM catalog p JOIN catalog w ON p.attrs->>'$.warehouse_id'=w.id WHERE p.kind='DM27' AND p.active=1",
  );
  return policies
    .filter(
      (r) => !warehouses.length || warehouses.includes(r.attrs.warehouse_id),
    )
    .map((r) => {
      const { minimum, maximum, product_id, warehouse_id } = r.attrs;
      const available = sum(
        inventory.filter((v) => v.warehouse_id === warehouse_id),
        product_id,
      );
      const atWarehouse = (rows) =>
        sum(
          rows.filter((v) => Number(v.warehouse_id) === warehouse_id),
          product_id,
        );
      const supply = round(atWarehouse(incoming) + atWarehouse(planned)),
        demand = round(atWarehouse(needs));
      const projected = round(available + supply - demand);
      return {
        supply,
        demand,
        projected,
        ...products.find((p) => p.id === product_id),
        id: r.id,
        location: r.location,
        minimum,
        maximum,
        available,
        shortage: projected < minimum ? round(maximum - projected) : 0,
        due: until,
      };
    });
}
module.exports = analysis;
