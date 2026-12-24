const database = require("../repositories/db"),
  { allows } = require("../definitions");
async function dashboard(user) {
  const { scope, reporting } = require("./scope");
  const db = reporting(database, await scope(database, user.warehouses));
  let metrics = {},
    charts = {},
    alerts = [];
  const can = (k) => allows(user, k, "view");
  for (let [k, label] of Object.entries({
    "purchase-orders": "Đơn mua",
    "sales-orders": "Đơn bán",
    "manufacturing-orders": "Lệnh sản xuất",
  }))
    if (can(k))
      metrics[label] = (
        await db.one(
          "SELECT COUNT(*) n FROM documents WHERE kind=? AND status<>'CANCELLED'",
          k,
        )
      ).n;
  if (can("inventory")) {
    Object.assign(
      metrics,
      await db.one(
        "SELECT COUNT(IF(expiry<=CURDATE(),1,NULL)) 'Đã hết hạn',COUNT(IF(expiry BETWEEN CURDATE()+INTERVAL 1 DAY AND CURDATE()+INTERVAL 7 DAY,1,NULL)) 'Sắp hết hạn',COUNT(IF(status='PENDING',1,NULL)) 'Chờ kiểm tra',COUNT(IF(status IN ('BLOCKED','RECALLED'),1,NULL)) 'Lô bị khóa' FROM inventory WHERE qty>0",
      ),
    );
    alerts = await db.q(
      "SELECT code,name,expiry,status FROM inventory WHERE qty>0 AND (expiry<=CURDATE()+INTERVAL 7 DAY OR status<>'PASS') ORDER BY expiry LIMIT 30",
    );
    charts["Giá trị tồn theo nhóm · ₫"] = await db.q(
      "SELECT g.name label,SUM(v.qty*i.price) value FROM inventory v JOIN items i ON i.id=v.item_id JOIN catalog c ON c.id=v.product_id JOIN catalog g ON g.id=c.parent_id WHERE v.qty>0 GROUP BY g.name",
    );
    if (charts["Giá trị tồn theo nhóm · ₫"].length)
      metrics["Tồn theo giá đã ghi ₫"] = charts[
        "Giá trị tồn theo nhóm · ₫"
      ].reduce((s, r) => s + r.value, 0);
  }
  if (can("quality-inspections"))
    charts["Kết quả kiểm tra"] = await db.q(
      "SELECT IF(status='APPROVED','Đạt','Không đạt') label,COUNT(*) value FROM documents WHERE kind='quality-inspections' AND status IN ('APPROVED','REJECTED') GROUP BY status",
    );
  if (can("manufacturing-orders")) {
    charts["Sản lượng · kg"] = await db.q(
      "SELECT DATE(updated_at) label,SUM(attrs->>'$.output_mass') value FROM documents WHERE kind='manufacturing-orders' AND status='COMPLETED' GROUP BY label ORDER BY label",
    );
    const loss = await db.one(
      "SELECT ROUND(100*SUM(attrs->>'$.loss')/SUM(attrs->>'$.input'),2) rate FROM documents WHERE kind='manufacturing-orders' AND status='COMPLETED'",
    );
    if (loss.rate != null) metrics["Hao hụt %"] = loss.rate;
  }
  if (can("sales-orders")) {
    charts["Tình trạng đơn bán"] = await db.q(
      "SELECT status label,COUNT(*) value FROM documents WHERE kind='sales-orders' GROUP BY status",
    );
    charts["Bán chạy · ₫"] = await db.q(
      "SELECT c.name label,SUM(LEAST(i.done,i.qty-COALESCE(d.attrs->>'$.returned',0))*i.price) value FROM documents d JOIN items i ON i.doc_id=d.id JOIN catalog c ON i.product_id=c.id WHERE d.kind='deliveries' AND i.done>0 GROUP BY c.name ORDER BY value DESC LIMIT 5",
    );
  }
  if (can("invoices")) {
    for (let [side, label] of [
      ["AR", "Phải thu ₫"],
      ["AP", "Phải trả ₫"],
    ]) {
      let row = await db.one(
        "SELECT SUM(GREATEST(amount-attrs->>'$.paid',0)) balance,SUM(amount) amount FROM documents WHERE kind='invoices' AND status IN ('CONFIRMED','PARTIAL','PAID','CREDIT') AND attrs->>'$.side'=?",
        side,
      );
      if (row.amount != null) {
        metrics[label] = row.balance;
        if (side === "AR") metrics["Doanh thu ₫"] = row.amount;
      }
    }
    charts["Doanh thu · ₫"] = await db.q(
      "SELECT DATE(created_at) label,SUM(amount) value FROM documents WHERE kind='invoices' AND status IN ('CONFIRMED','PARTIAL','PAID','CREDIT') AND attrs->>'$.side'='AR' GROUP BY label ORDER BY label",
    );
  }
  const extra = await require("../extension").dashboard(database, user);
  Object.assign(metrics, extra.metrics);
  return { metrics, charts, alerts, notices: extra.notices };
}
module.exports = dashboard;
