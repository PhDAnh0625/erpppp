const db = require("../backend/src/repositories/db");
const { save } = require("../backend/src/services/create");
const { action } = require("../backend/src/services/workflow");
const { write } = require("../backend/src/extension");
const { defs } = require("../backend/src/definitions");
const { parse } = require("../backend/src/validators/input");
const { check } = require("../backend/src/validators/input");
const { date } = require("./setup");

async function seedDashboard(c) {
  check(
    process.env.NODE_ENV === "development" && db.database === "fresh_erp",
    "Chỉ thêm vào cơ sở dữ liệu demo fresh_erp.",
  );
  const admin = await c.one(
    "SELECT id,username FROM users WHERE username IN ('admin','admin.erp') AND active ORDER BY username='admin.erp' DESC LIMIT 1 FOR UPDATE",
  );
  check(admin, "Cần tài khoản quản trị mẫu.");
  const get = async (kind, code) => {
    const row = await c.one(
      "SELECT * FROM catalog WHERE kind=? AND code=? AND active FOR UPDATE",
      kind,
      code,
    );
    check(row, "Thiếu danh mục mẫu " + kind + " / " + code);
    return row;
  };
  await get("DM01", "DEMO-CT");
  if (
    await c.one(
      "SELECT id FROM catalog WHERE kind='categories' AND code='DEMO-RAU'",
    )
  )
    return "Đã có dữ liệu mẫu mở rộng cho Tổng quan.";
  const actor = async (username) => {
    const user = await c.one(
      "SELECT id,role_id FROM users WHERE username=? AND active",
      username,
    );
    check(user, "Thiếu tài khoản mẫu " + username);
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
  };
  const [manager, buyer, purchaseManager, inspector, reviewer] =
    await Promise.all(
      ["director", "purchase", "purchase_manager", "qc", "qa"].map(actor),
    );
  const user = await actor(admin.username);
  const make = (key, body, author = user) => {
    const values = parse(defs[key].fields, body);
    return defs[key].extension
      ? write(c, author, key, null, "create", values)
      : save(c, author, key, values);
  };
  const cat = (key, code, name, fields = {}) =>
    make(key, { code, name, ...fields });
  const extAction = (key, id, event, values = {}, author = user) =>
    write(c, author, key, id, event, values);
  const act = (key, id, event, values = {}, author = user) =>
    action(c, author, key, id, event, values);
  const approve = async (key, id) => {
    await extAction(key, id, "submit");
    await extAction(key, id, "approve", {}, manager);
  };
  const storage = "Mát 0–5°C";
  const category_id = await cat("categories", "DEMO-RAU", "Rau củ tươi mẫu", {
    group: "Nguyên liệu",
  });
  const { id: unit_id } = await get("units", "KG");
  const trayCategory = await get("categories", "NH1");
  const piece = await get("units", "CAI");
  const carrots = await cat("products", "DEMO-CAROT", "Cà rốt Đà Lạt mẫu", {
    category_id,
    unit_id,
    kg: 1,
    life: 10,
    storage,
  });
  const cucumber = await cat("products", "DEMO-DUALEO", "Dưa leo baby mẫu", {
    category_id,
    unit_id,
    kg: 1,
    life: 7,
    storage,
  });
  const tray = await cat("products", "DEMO-KHAY", "Khay giấy 500 g mẫu", {
    category_id: trayCategory.id,
    unit_id: piece.id,
    kg: 0,
    life: 180,
    storage,
  });
  const vendorInfo = {
    address: "Địa chỉ giả lập",
    contact: "Liên hệ demo",
    origin: "Nguồn gốc mô phỏng",
    valid: date(90),
  };
  const vendor = await cat(
    "suppliers",
    "DEMO-NCC-RAU",
    "Nhà cung cấp rau củ mẫu",
    vendorInfo,
  );
  const packaging = await cat(
    "suppliers",
    "DEMO-NCC-BB",
    "Nhà cung cấp bao bì mẫu",
    vendorInfo,
  );
  const shop = await cat(
    "customers",
    "DEMO-KH-SIEUTHI",
    "Cửa hàng thực phẩm mẫu",
    { address: "Địa chỉ giả lập", contact: "Liên hệ demo" },
  );
  const kitchen = await cat("customers", "DEMO-KH-BEP", "Bếp ăn tập thể mẫu", {
    address: "Địa chỉ giả lập",
    contact: "Liên hệ demo",
  });
  const equipment_id = await cat(
    "equipment",
    "DEMO-NHIET",
    "Nhiệt kế kho mẫu",
    { valid: date(90) },
  );
  await cat("step-rules", "DEMO-SO-CHE", "Sơ chế rau củ mẫu", {
    skill: "Phân loại rau củ",
  });
  await cat("document-categories", "DEMO-GIAO-NHAN", "Hồ sơ giao nhận mẫu", {
    domain: "GENERAL",
  });

  const [locationA, locationB, locationC] = await Promise.all(
    ["VT0", "VT3", "VT9"].map((code) => get("locations", code)),
  );
  for (const [index, product_id, location, minimum, maximum] of [
    [1, carrots, locationA, 80, 400],
    [2, cucumber, locationB, 90, 300],
    [3, tray, locationC, 500, 2200],
  ]) {
    await cat("DM27", "DEMO-TON-" + index, "Tồn mục tiêu mẫu " + index, {
      product_id,
      warehouse_id: location.parent_id,
      minimum,
      maximum,
    });
    await cat(
      "controls",
      "DEMO-QC-" + index,
      "Nhiệt độ nhận hàng mẫu " + index,
      {
        product_id,
        stage: "Đầu vào",
        parameter: "Nhiệt độ bảo quản",
        measure: "°C",
        minimum: 0,
        maximum: 5,
      },
    );
  }

  const arrivals = [
    {
      product_id: carrots,
      supplier_id: vendor,
      location: locationA,
      amount: 180,
      price: 18000,
      expiry: 8,
      verdict: "PASS",
    },
    {
      product_id: carrots,
      supplier_id: vendor,
      location: locationB,
      amount: 65,
      price: 17000,
      expiry: 2,
      verdict: "PASS",
    },
    {
      product_id: cucumber,
      supplier_id: vendor,
      location: locationB,
      amount: 75,
      price: 22000,
      expiry: 6,
      verdict: "FAIL",
    },
    {
      product_id: cucumber,
      supplier_id: vendor,
      location: locationA,
      amount: 110,
      price: 20000,
      expiry: 7,
    },
    {
      product_id: tray,
      supplier_id: packaging,
      location: locationC,
      amount: 1000,
      price: 1200,
      expiry: 120,
      verdict: "PASS",
    },
  ];
  for (const [index, r] of arrivals.entries()) {
    const warehouse_id = r.location.parent_id;
    const po = await make(
      "purchase-orders",
      {
        supplier_id: r.supplier_id,
        due: date(0),
        warehouse_id,
        note: "Đơn nhập mẫu Tổng quan",
        items: [
          {
            product_id: r.product_id,
            qty: r.amount + (index === 3 ? 40 : 0),
            price: r.price,
          },
        ],
      },
      buyer,
    );
    await act("purchase-orders", po, "submit", {}, buyer);
    await act("purchase-orders", po, "approve", {}, purchaseManager);
    const code = "DEMO-DASH-LO-" + (index + 1);
    const temperature = r.verdict === "FAIL" ? 7 : 3;
    await act("purchase-orders", po, "receive", {
      product_id: r.product_id,
      qty: r.amount,
      code,
      vendor_lot: code,
      location_id: r.location.id,
      made: date(0),
      expiry: date(r.expiry),
      temperature,
      evidence: "Phiếu nhận mẫu",
    });
    if (!r.verdict) continue;
    const qc = await c.one(
      "SELECT d.id,d.attrs FROM documents d JOIN items i ON d.id=i.doc_id JOIN lots l ON l.id=i.lot_id WHERE d.kind='quality-inspections' AND l.code=?",
      code,
    );
    check(qc, "Thiếu phiếu kiểm tra mẫu.");
    await act(
      "quality-inspections",
      qc.id,
      "submit",
      {
        measurements: qc.attrs.standards.map(() => temperature),
        verdict: r.verdict,
        evidence: "Kết quả kiểm tra mẫu",
        equipment_id,
      },
      inspector,
    );
    await act(
      "quality-inspections",
      qc.id,
      r.verdict === "PASS" ? "approve" : "reject",
      r.verdict === "PASS" ? {} : { note: "Nhiệt độ mô phỏng vượt ngưỡng" },
      reviewer,
    );
  }
  for (const [
    customer_id,
    product_id,
    qty,
    price,
    warehouse_id,
    ahead,
    confirmed,
  ] of [
    [shop, carrots, 60, 26500, locationA.parent_id, 1, true],
    [kitchen, cucumber, 80, 31000, locationB.parent_id, 4, true],
    [shop, tray, 400, 2000, locationC.parent_id, 6, false],
  ]) {
    const order = await make("sales-orders", {
      customer_id,
      due: date(ahead),
      warehouse_id,
      min_days: 1,
      items: [{ product_id, qty, price }],
    });
    if (confirmed) await act("sales-orders", order, "confirm");
  }
  const department = await get("departments", "DPT-6");
  const fund = await get("cash-accounts", "QUY-2");
  const expenseTypes = await c.q(
    "SELECT id,code FROM catalog WHERE kind='DM48' AND code IN ('CP-MAU-6','CP-MAU-9') AND active ORDER BY code",
  );
  check(expenseTypes.length === 2, "Thiếu danh mục chi phí mẫu.");
  for (const [index, type] of expenseTypes.entries()) {
    const values = {
      department_id: department.id,
      category_id: type.id,
      due: date(0),
    };
    const budget = await make("budgets", {
      ...values,
      valid: date(30),
      amount: 2000000 + index * 1000000,
    });
    await approve("budgets", budget);
    const expense = await make("expenses", {
      ...values,
      code: "DEMO-DASH-CP-" + index,
      amount: 325000 + index * 425000,
      recipient: "Đối tác dịch vụ mẫu",
      note: "Chi phí vận hành minh họa",
    });
    await approve("expenses", expense);
    await extAction("expenses", expense, "disburse", { fund_id: fund.id });
  }
  return "Đã thêm dữ liệu mẫu Tổng quan, gồm 3 sản phẩm, 4 đối tác, 5 lô, 3 đơn bán, 2 khoản chi và 2 ngân sách.";
}
db.tx(seedDashboard)
  .then(console.log)
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.pool.end());
