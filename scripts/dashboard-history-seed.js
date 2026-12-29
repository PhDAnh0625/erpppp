const db = require("../backend/src/repositories/db");
const { save } = require("../backend/src/services/create");
const { action } = require("../backend/src/services/workflow");
const { check } = require("../backend/src/validators/input");
const { today } = require("../backend/src/services/stock");
const { date } = require("./setup");

async function seedHistory(c) {
  check(
    process.env.NODE_ENV === "development" && db.database === "fresh_erp",
    "Chỉ thêm lịch sử mẫu vào cơ sở dữ liệu demo fresh_erp.",
  );
  const admin = await c.one(
    "SELECT id,username FROM users WHERE username IN ('admin','admin.erp') AND active ORDER BY username='admin.erp' DESC LIMIT 1 FOR UPDATE",
  );
  check(admin, "Thiếu tài khoản admin mẫu.");
  const seedMarker = await c.one(
    "SELECT id FROM catalog WHERE kind='categories' AND code='DEMO-RAU'",
  );
  check(seedMarker, "Cần dữ liệu Tổng quan mẫu trước khi thêm lịch sử.");
  if (
    await c.one(
      "SELECT id FROM catalog WHERE kind='warehouses' AND code='DEMO-KHO-LICHSU'",
    )
  )
    return "Lịch sử mẫu đã có, bỏ qua.";

  const actualNow = Date.now;
  const realDay = today();
  const months = [6, 5, 4, 3, 2, 1].map((offset) => {
    const [year, month] = realDay.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1 - offset, 15, 3))
      .toISOString()
      .slice(0, 10);
  });

  async function useDay(day) {
    // Giờ mô phỏng chỉ áp dụng cho tiến trình seed này và kết nối hiện tại.
    const epoch = Date.parse(day + "T03:00:00Z");
    await c.q("SET timestamp=?", epoch / 1000);
    Date.now = () => epoch;
  }
  async function actor(username) {
    const user = await c.one(
      "SELECT id,role_id FROM users WHERE username=? AND active",
      username,
    );
    check(user, "Thiếu người dùng mẫu " + username);
    user.permissions = (
      await c.q(
        "SELECT permission FROM role_permissions WHERE role_id=?",
        user.role_id,
      )
    ).map((row) => row.permission);
    user.warehouses = (
      await c.q(
        "SELECT warehouse_id FROM role_warehouses WHERE role_id=?",
        user.role_id,
      )
    ).map((row) => row.warehouse_id);
    return user;
  }
  async function ref(kind, code) {
    const row = await c.one(
      "SELECT id FROM catalog WHERE kind=? AND code=? AND active FOR UPDATE",
      kind,
      code,
    );
    check(row, "Thiếu danh mục mẫu " + code);
    return row.id;
  }
  const [user, buyer, approver, productionManager, qc, qa] = await Promise.all(
    [
      admin.username,
      "purchase",
      "purchase_manager",
      "production_manager",
      "qc",
      "qa",
    ].map(actor),
  );
  const make = (kind, body, who = user) => save(c, who, kind, body);
  const run = (kind, id, event, body = {}, who = user) =>
    action(c, who, kind, id, event, body);
  const raw = await ref("products", "SP001"),
    product = await ref("products", "SP016");
  const supplier_id = await ref("suppliers", "NCC0"),
    customer_id = await ref("customers", "DEMO-KH-SIEUTHI");
  const storage = "Mát 0–5°C";
  try {
    await useDay(months[0]);
    const warehouse_id = await make("warehouses", {
      code: "DEMO-KHO-LICHSU",
      name: "Kho mô phỏng lịch sử",
      address: "Địa chỉ giả lập",
    });
    const zones = {};
    for (const [zone, name] of [
      ["PENDING", "Chờ kiểm"],
      ["PASS", "Đạt"],
      ["QUARANTINE", "Cách ly"],
    ])
      zones[zone] = await make("locations", {
        code: "DEMO-HIST-" + zone,
        name: "Kho mô phỏng · " + name,
        zone,
        warehouse_id,
        storage,
      });
    const bom_id = await make("boms", {
      product_id: product,
      qty: 100,
      due: months[0],
      valid: realDay,
      version: "DEMO-HIST",
      tolerance: 10,
      items: [{ product_id: raw, qty: 53, price: 0 }],
    });
    await run("boms", bom_id, "submit");
    await run("boms", bom_id, "approve", {}, productionManager);

    async function releaseLot(code) {
      const lot = await c.one("SELECT id FROM lots WHERE code=?", code);
      const inspection = await c.one(
        "SELECT d.id,d.attrs FROM documents d JOIN items i ON d.id=i.doc_id WHERE d.kind='quality-inspections' AND i.lot_id=?",
        lot.id,
      );
      await run(
        "quality-inspections",
        inspection.id,
        "submit",
        {
          measurements: inspection.attrs.standards.map(() => 3),
          verdict: "PASS",
          evidence: "Kiểm tra mô phỏng lịch sử",
        },
        qc,
      );
      await run("quality-inspections", inspection.id, "approve", {}, qa);
      return lot.id;
    }
    for (const [index, day] of months.entries()) {
      await useDay(day);
      const qty = [100, 200, 100, 300, 200, 300][index];
      const rawQty = qty * 0.53;
      const note = "Dữ liệu mô phỏng tháng " + day.slice(0, 7);
      const code = "DEMO-HIST-" + day.slice(0, 7);
      const po = await make(
        "purchase-orders",
        {
          supplier_id,
          warehouse_id,
          due: day,
          items: [
            { product_id: raw, qty: rawQty, price: 32000 + index * 1400 },
          ],
          note,
        },
        buyer,
      );
      await run("purchase-orders", po, "submit", {}, buyer);
      await run("purchase-orders", po, "approve", {}, approver);
      await run("purchase-orders", po, "receive", {
        product_id: raw,
        qty: rawQty,
        code: code + "-NL",
        vendor_lot: code + "-NL",
        location_id: zones.PENDING,
        made: day,
        expiry: date(10),
        temperature: 3,
        evidence: note,
      });
      await releaseLot(code + "-NL");
      const mo = await make("manufacturing-orders", {
        bom_id,
        qty,
        due: day,
        warehouse_id,
        note,
      });
      for (const a of ["confirm", "reserve", "consume"])
        await run("manufacturing-orders", mo, a);
      await run("manufacturing-orders", mo, "complete", {
        qty,
        code: code + "-TP",
        made: day,
        expiry: date(8),
        location_id: zones.PENDING,
        note,
      });
      const lot_id = await releaseLot(code + "-TP");
      const price = [42000, 43500, 45500, 42500, 46000, 47500][index];
      const so = await make("sales-orders", {
        customer_id,
        warehouse_id,
        due: day,
        min_days: 1,
        items: [{ product_id: product, qty, price }],
        note,
      });
      await run("sales-orders", so, "confirm");
      await run("sales-orders", so, "reserve");
      const ship = await run("sales-orders", so, "ship", {
        lot_id,
        qty,
        vehicle: "Xe lạnh mẫu",
        temperature: 3,
      });
      await run("deliveries", ship, "deliver", {
        counted: qty,
        evidence: note,
        temperature: 3,
      });
      const amount = qty * price;
      const invoice = await make("invoices", {
        source_id: ship,
        amount,
        due: date(14),
      });
      await run("invoices", invoice, "confirm");
      await run("invoices", invoice, "pay", { amount, note });
    }
    return "Đã thêm 6 tháng lịch sử mẫu với đơn mua, lô sản xuất, giao hàng và hóa đơn đã thanh toán.";
  } finally {
    Date.now = actualNow;
    await c.q("SET timestamp=DEFAULT");
  }
}
db.tx(seedHistory)
  .then(console.log)
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.pool.end());
