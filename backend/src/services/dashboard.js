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
  if (can("purchase-orders"))
    charts["Tình trạng đơn mua"] = await db.q(
      "SELECT status label,COUNT(*) value FROM documents WHERE kind='purchase-orders' GROUP BY status",
    );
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
    charts["Giá trị tồn theo kho · ₫"] = await db.q(
      "SELECT w.name label,SUM(v.qty*i.price) value FROM inventory v JOIN items i ON i.id=v.item_id JOIN catalog w ON w.id=v.warehouse_id WHERE v.qty>0 GROUP BY w.id,w.name ORDER BY value DESC LIMIT 8",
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
    charts["Sản lượng theo tháng · kg"] = await db.q(
      "SELECT DATE_FORMAT(COALESCE(l.made,DATE(d.updated_at)), '%Y-%m') label,SUM(d.attrs->>'$.output_mass') value FROM documents d LEFT JOIN lots l ON l.id=CAST(d.attrs->>'$.output' AS UNSIGNED) WHERE d.kind='manufacturing-orders' AND d.status='COMPLETED' AND COALESCE(l.made,DATE(d.updated_at)) BETWEEN DATE_FORMAT(CURDATE()-INTERVAL 11 MONTH,'%Y-%m-01') AND CURDATE() GROUP BY label ORDER BY label",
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
    charts["Doanh thu theo tháng · ₫"] = await db.q(
      "SELECT DATE_FORMAT(created_at,'%Y-%m') label,SUM(amount) value FROM documents WHERE kind='invoices' AND status IN ('CONFIRMED','PARTIAL','PAID','CREDIT') AND attrs->>'$.side'='AR' AND created_at BETWEEN DATE_FORMAT(CURDATE()-INTERVAL 11 MONTH,'%Y-%m-01') AND NOW() GROUP BY label ORDER BY label",
    );
  }
  if (can("production-plans"))
    charts["Tình trạng kế hoạch sản xuất"] = await db.q(
      "SELECT status label,COUNT(*) value FROM documents WHERE kind='production-plans' GROUP BY status",
    );
  if (can("hr-summary") && can("employees") && allows(user, "employees", "all"))
    charts["Nhân sự theo phòng ban"] = await database.q(
      "SELECT p.name label,COUNT(*) value FROM catalog e JOIN catalog p ON p.id=e.parent_id AND p.kind='departments' WHERE e.kind='employees' AND e.active=1 GROUP BY p.id,p.name ORDER BY value DESC,p.name LIMIT 10",
    );
  if (can("expenses"))
    charts["Chi phí đã duyệt theo nhóm · ₫"] = await db.q(
      "SELECT COALESCE(d.attrs->>'$.name','Chi phí khác') label,SUM(d.amount) value FROM documents d WHERE d.kind='expenses' AND d.status IN ('APPROVED','PAID') GROUP BY label ORDER BY value DESC LIMIT 8",
    );
  const extra = await require("../extension").dashboard(database, user);
  Object.assign(metrics, extra.metrics);
  return { metrics, charts, alerts, notices: extra.notices };
}
module.exports = dashboard;
