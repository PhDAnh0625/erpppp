const db = require("../backend/src/repositories/db");
const { defs, forms, rights } = require("../backend/src/definitions");
const { check, parse } = require("../backend/src/validators/input");
const { save } = require("../backend/src/services/create");
const { action } = require("../backend/src/services/workflow");
const { write } = require("../backend/src/extension");
const { today } = require("../backend/src/services/stock");
const { date } = require("./setup");

const prefix = "DEMO-FILL-";
const tag = "Dữ liệu mô phỏng · DEMO-FILL";
const storage = "Mát 0–5°C";

async function seedCoverage(c) {
  const admin = await c.one(
    "SELECT id FROM users WHERE username IN ('admin.erp','admin') AND active ORDER BY username='admin.erp' DESC LIMIT 1 FOR UPDATE",
  );
  const reviewerAccount = await c.one(
    "SELECT id FROM users WHERE username='demo.bulk.review' AND active=0",
  );
  check(admin && reviewerAccount, "Cần chạy bộ dữ liệu DEMO-BULK trước.");
  const marked = await c.one(
    "SELECT id FROM catalog WHERE kind='warehouses' AND code=?",
    prefix + "WAREHOUSE",
  );
  if (marked) return { skipped: true };
  const user = {
    id: admin.id,
    permissions: Object.keys(defs).flatMap((k) =>
      rights.map((a) => k + "." + a),
    ),
    warehouses: [],
  };
  const reviewer = { ...user, id: reviewerAccount.id };
  const counts = {};
  async function make(key, input) {
    try {
      const b = parse(defs[key].fields, input);
      const id = defs[key].extension
        ? await write(c, user, key, null, "create", b)
        : await save(c, user, key, b);
      counts[key] = (counts[key] || 0) + 1;
      return id;
    } catch (error) {
      throw Error(key + ": " + error.message, { cause: error });
    }
  }
  async function run(key, id, op, input = {}, actor = user) {
    try {
      // QC submit uses measurement validation specific to the inspection flow.
      const b =
        key === "quality-inspections" && op === "submit"
          ? input
          : parse(forms[op] || "", input);
      return defs[key].extension
        ? await write(c, actor, key, id, op, b)
        : await action(c, actor, key, id, op, b);
    } catch (error) {
      throw Error(key + "/" + op + ": " + error.message, { cause: error });
    }
  }
  async function approve(key, id) {
    await run(key, id, "submit");
    await run(key, id, "approve", {}, reviewer);
  }
  const catalog = (key, code, name, b = {}) =>
    make(key, { code: prefix + code, name: name + " · mẫu", ...b });
  async function bulk(kind, suffix) {
    const row = await c.one(
      "SELECT * FROM catalog WHERE kind=? AND code=? AND active=1",
      kind,
      "DEMO-BULK-" + suffix,
    );
    check(row, "Không tìm thấy danh mục mẫu " + kind + "/" + suffix);
    return row;
  }
  const numbered = (i) => String(i + 1).padStart(2, "0");
  const render = (row) => row.code + " · " + row.name;
  const warehouse_id = await catalog(
    "warehouses",
    "WAREHOUSE",
    "Kho thực hành nghiệp vụ",
    {
      address: "Cơ sở thực hành mô phỏng",
    },
  );
  const zones = {};
  for (const [zone, name] of Object.entries({
    PENDING: "Khu chờ kiểm",
    PASS: "Khu hàng đạt",
    QUARANTINE: "Khu cách ly",
  })) {
    zones[zone] = await catalog("locations", "ZONE-" + zone, name, {
      warehouse_id,
      zone,
      storage,
    });
  }
  const factory = await bulk("DM01", "FACTORY");
  const dept = await bulk("departments", "PB-01");
  const kg = await bulk("units", "KG");
  const piece = await bulk("units", "CAI");
  const pack = await bulk("units", "GOI");
  const shadowLine = await catalog("DM31", "LINE", "Dây chuyền thực hành", {
    capacity: 1600,
    hourly_capacity: 200,
  });
  const shift_id = await catalog("DM33", "SHIFT", "Ca thực hành đóng gói", {
    department_id: dept.id,
    line_id: shadowLine,
    clock_in: "07:00",
    clock_out: "15:00",
    required_staff: 1,
    pause_minutes: 30,
  });
  const overview = {
    DM04: [
      "Đơn mua hàng",
      "Lệnh sản xuất",
      "Đơn bán hàng",
      "Phiếu kiểm kê",
      "Phiếu chi",
    ],
    DM05: [
      "Duyệt đơn mua",
      "Duyệt chi phí",
      "Duyệt kiểm kê",
      "Duyệt thanh lý",
      "Duyệt xuất hàng",
    ],
    DM21: ["Kho mát", "Kho đông", "Kho khô", "Xe lạnh"],
    DM23: [
      "Nhập kho",
      "Xuất kho",
      "Chuyển nội bộ",
      "Điều chỉnh tồn",
      "Hàng trả lại",
    ],
    DM24: [
      "Chênh lệch kiểm kê",
      "Sai quy cách",
      "Sai đơn vị tính",
      "Sai vị trí",
    ],
    DM25: [
      "Hết hạn",
      "Hỏng bao bì",
      "Không đạt cảm quan",
      "Nhiệt độ vượt ngưỡng",
    ],
    DM34: [
      "Nhiệt độ tâm sản phẩm",
      "Khối lượng tịnh",
      "Tình trạng bao gói",
      "Cảm quan",
      "Độ ẩm",
    ],
    DM37: [
      "Nhãn sai",
      "Móp bao bì",
      "Rò rỉ",
      "Nhiệt độ cao",
      "Thiếu khối lượng",
    ],
    DM39: [
      "Vệ sinh bàn sơ chế",
      "Khử khuẩn dao và khay",
      "Vệ sinh cân điện tử",
      "Vệ sinh xe lạnh",
    ],
    DM40: ["Cá", "Giáp xác", "Đậu nành", "Sữa", "Trứng", "Gluten"],
    DM43: ["Xe tải lạnh A", "Xe tải lạnh B", "Xe tải mát", "Xe thùng kín"],
    DM44: [
      "Sai quy cách",
      "Giao thiếu",
      "Bao gói hỏng",
      "Từ chối nhận do nhiệt độ",
    ],
    DM45: [
      "Đứt chuỗi lạnh",
      "Nhầm nhãn lô",
      "Lỗi đóng gói",
      "Cảnh báo nhà cung cấp",
    ],
    DM46: [
      "Trả ngay",
      "Trả sau 7 ngày",
      "Trả sau 15 ngày",
      "Trả sau 30 ngày",
      "Trả sau 45 ngày",
    ],
    DM47: ["Chuyển khoản", "Tiền mặt", "Thanh toán QR", "Bù trừ công nợ"],
  };
  const fieldsByKind = {
    DM04: (n, i) => [["PO", "MO", "SO", "ST", "PC"][i], "Theo tháng", "1"],
    DM05: (n, i) => [
      n,
      "1",
      "Quản lý bộ phận",
      i === 1 ? "5.000.000 ₫" : "10.000.000 ₫",
    ],
    DM21: (n, i) => [
      n,
      "°C",
      ["0 đến 5", "−22 đến −18", "15 đến 25", "0 đến 5"][i],
    ],
    DM23: (n, i) => [
      n,
      ["Nhà cung cấp", "Kho ERP", "Kho nguồn", "Kiểm kê", "Khách hàng"][i],
      ["Kho nhận", "Khách hàng", "Kho đích", "Kho ERP", "Khu cách ly"][i],
      "Thủ kho",
    ],
    DM24: (n, i) => ["DC-" + numbered(i), n, "Biên bản và ảnh đối chiếu"],
    DM25: (n, i) => ["H-" + numbered(i), n, "Quản lý kho và QA"],
    DM34: (n, i) => [
      n,
      i < 2 || i === 4 ? "Định lượng" : "Đạt/Không đạt",
      ["°C", "g", "Đạt/Không đạt", "Đạt/Không đạt", "%"][i],
      "Đo và ghi theo hướng dẫn mẫu",
    ],
    DM37: (n, i) => [
      "L-" + numbered(i),
      n,
      i === 3 ? "Nghiêm trọng" : "Trung bình",
      "Cách ly và đánh giá QA",
    ],
    DM39: (n, i) => [
      ["Sơ chế", "Sơ chế", "Đóng gói", "Kho vận"][i],
      n,
      "Làm sạch, kiểm tra và ký xác nhận",
      "Trước mỗi ca",
    ],
    DM40: (n, i) => [
      "DU-" + numbered(i),
      n,
      "Nguyên liệu có thành phần " + n.toLowerCase(),
    ],
    DM43: (n, i) => [
      "XE-MAU-" + numbered(i),
      [1500, 2200, 1000, 750][i] + " kg",
      ["0–5°C", "−18°C", "0–5°C", "Khô"][i],
    ],
    DM44: (n, i) => ["TH-" + numbered(i), n, "Phiếu giao hàng và biên bản"],
    DM45: (n, i) => [
      i < 2 ? "Cao" : "Trung bình",
      n,
      "Bộ phận QA",
      "Trong 24 giờ",
    ],
    DM46: (_n, i) => [
      "TT-" + numbered(i),
      String([0, 7, 15, 30, 45][i]),
      "Ngày xuất hóa đơn",
    ],
    DM47: (n, i) => [
      "PT-" + numbered(i),
      n,
      i === 1 ? "Quỹ tiền mặt mẫu" : "Quỹ giao dịch mẫu",
      "VND",
    ],
  };
  async function generic(key, i, name, values) {
    return catalog(
      key,
      key + "-" + numbered(i),
      name,
      Object.fromEntries(
        values.map((value, j) => ["field" + j, String(value)]),
      ),
    );
  }
  for (const [key, values] of Object.entries(overview))
    for (const [i, name] of values.entries())
      await generic(key, i, name, fieldsByKind[key](name, i));

  const teams = [];
  for (let i = 0; i < 6; i++) {
    const suffix = numbered(i);
    const raw = await bulk("products", "NL-" + suffix);
    const finished = await bulk("products", "TP-" + suffix);
    const supplier = await bulk("suppliers", "NCC-" + suffix);
    const customer = await bulk("customers", "KH-" + suffix);
    const employee = await bulk("employees", "NV-" + suffix);
    const rawName = raw.name.replace(/ mẫu$/u, "");
    const packLabel = "Quy cách đóng gói " + rawName;
    for (const [key, name, values] of [
      [
        "DM13",
        "Điểm nhận " + suffix,
        [
          render(customer),
          "Điểm nhận mô phỏng " + suffix,
          "07:30–11:30",
          "Bộ phận nhận hàng mẫu",
        ],
      ],
      [
        "DM14",
        "Vùng nguyên liệu " + suffix,
        [
          "VNL-" + suffix,
          render(factory),
          "Vùng thực hành " + suffix,
          render(supplier),
        ],
      ],
      [
        "DM17",
        "Mặt hàng " + rawName,
        [render(raw), render(supplier), 20 + i * 5, 1 + (i % 3) + " ngày"],
      ],
      [
        "DM20",
        "Hạn dùng " + rawName,
        [render(raw), raw.attrs.life + " ngày", "2 ngày", "3 ngày"],
      ],
      [
        "DM22",
        "Cấp lô FEFO · " + rawName,
        [
          "Kho thực hành nghiệp vụ",
          render(raw),
          "Hạn dùng gần nhất trước",
          "Ngày nhập sớm hơn",
        ],
      ],
      [
        "DM26",
        "Tem lô " + rawName,
        [render(finished), "Tem 100 × 60 mm", "SKU, lô, NSX, HSD, QR", "v1"],
      ],
      [
        "DM30",
        "Sơ chế và đóng gói " + rawName,
        [
          render(finished),
          i + 1,
          "Sơ chế → cân → đóng gói",
          "Nhiệt độ và khối lượng",
        ],
      ],
      [
        "DM32",
        "Hao hụt " + rawName,
        [render(finished), "Sơ chế", 2 + i + "%", "QA mẫu"],
      ],
      [
        "DM35",
        "Tiêu chuẩn " + rawName,
        [
          render(finished),
          "v1",
          "Nhiệt độ và khối lượng",
          "0–5°C · 500 g",
          date(0),
        ],
      ],
      [
        "DM42",
        "Giao nhận lạnh " + suffix,
        [render(customer), render(finished), "2 ngày", "Giao lạnh 0–5°C"],
      ],
    ])
      await generic(key, i, name, values);
    await catalog("conversions", "QDOI-" + suffix, "Thùng quy đổi " + rawName, {
      product_id: finished.id,
      from_id: piece.id,
      unit_id: pack.id,
      factor: 8 + i * 2,
    });
    await catalog("DM10", "PACK-" + suffix, packLabel, {
      product_id: finished.id,
      weight: 0.05 + i * 0.01,
      kg: 0.5,
    });
    await catalog("DM19", "CERT-" + suffix, "Hồ sơ nguồn gốc " + suffix, {
      supplier_id: supplier.id,
      valid: date(50 + i * 30),
      evidence: "Hồ sơ minh họa mô phỏng, mã HS-MAU-" + suffix,
    });
    await catalog(
      "step-rules",
      "STEP-" + suffix,
      "Công đoạn đào tạo " + suffix,
      {
        skill: ["Sơ chế", "Đóng gói", "Kiểm hàng"][i % 3],
      },
    );
    teams.push({ suffix, raw, finished, supplier, customer, employee });
  }

  async function qc(lot_id, passes) {
    const qc = await c.one(
      "SELECT d.id,d.attrs FROM documents d JOIN items i ON i.doc_id=d.id WHERE d.kind='quality-inspections' AND i.lot_id=?",
      lot_id,
    );
    const verdict = passes ? "PASS" : "FAIL";
    await run("quality-inspections", qc.id, "submit", {
      verdict,
      measurements: qc.attrs.standards.map(() => (passes ? 3 : 8)),
      evidence: tag,
    });
    await run(
      "quality-inspections",
      qc.id,
      passes ? "approve" : "reject",
      passes ? {} : { note: tag },
      reviewer,
    );
  }
  async function receive({ raw, supplier }, idCode, qty, passes) {
    const price = 42000;
    const order = await make("purchase-orders", {
      supplier_id: supplier.id,
      warehouse_id,
      due: date(0),
      note: tag,
      items: [{ product_id: raw.id, qty, price }],
    });
    await approve("purchase-orders", order);
    const receipt = await run("purchase-orders", order, "receive", {
      product_id: raw.id,
      qty,
      code: idCode,
      vendor_lot: idCode,
      made: date(0),
      expiry: date(12),
      location_id: zones.PENDING,
      temperature: passes ? 3 : 8,
      evidence: tag,
    });
    const lot = await c.one("SELECT id FROM lots WHERE code=?", idCode);
    await qc(lot.id, passes);
    return { lot_id: lot.id, receipt };
  }

  const boms = await c.q(
    "SELECT d.id, d.attrs FROM documents d JOIN catalog p ON p.id=d.attrs->>'$.product_id' WHERE d.kind='boms' AND d.status='APPROVED' AND p.code LIKE 'DEMO-BULK-TP-%' ORDER BY p.code, d.id",
  );
  const funds = await Promise.all([
    bulk("cash-accounts", "QUY-01"),
    bulk("cash-accounts", "QUY-02"),
  ]);
  const category = await bulk("DM48", "CP-01");
  const pendingReservations = [];
  for (const [i, team] of teams.entries()) {
    const { suffix, raw, finished, supplier, customer, employee } = team;
    const price = 45500 + i * 3250;
    const bom = boms.find((b) => b.attrs.product_id === finished.id);
    check(bom, "Thiếu BOM mẫu cho " + finished.code);
    for (const [j, partner] of [
      supplier,
      teams[(i + 1) % teams.length].supplier,
    ].entries())
      await make("offers", {
        supplier_id: partner.id,
        due: date(0),
        valid: date(21 + j * 7),
        items: [
          { product_id: raw.id, qty: 55 + i * 7, price: price + j * 1500 },
        ],
      });
    await catalog("DM41", "PRICE-" + suffix, "Giá bán thực hành " + suffix, {
      product_id: finished.id,
      customer_id: customer.id,
      price,
      minimum: 15,
      due: date(0),
      valid: date(120),
    });
    await make("quotations", {
      customer_id: customer.id,
      due: date(0),
      valid: date(15),
      items: [{ product_id: finished.id, qty: 20 + i * 4, price }],
    });

    const held = await receive(team, prefix + "NL-" + suffix, 125, true);
    const failed = await receive(team, prefix + "FAIL-" + suffix, 25, false);
    await run("purchase-receipts", failed.receipt, "returnSupplier", {
      qty: 5,
      note: tag,
    });
    const disposal = await make("disposals", {
      lot_id: failed.lot_id,
      qty: 3,
      note: tag,
    });
    await approve("disposals", disposal);
    const count = await make("counts", {
      lot_id: held.lot_id,
      counted: 125 + i,
      note: tag,
    });
    await approve("counts", count);
    const incident = await make("incidents", {
      location_id: zones.PASS,
      temperature: 7 + i,
      note: tag,
    });
    await run("incidents", incident, "close", { evidence: tag }, reviewer);

    const due = date(i + 1);
    const plan = await make("production-plans", {
      bom_id: bom.id,
      qty: 800 + i * 100,
      due,
      valid: due,
      line_id: shadowLine,
      shift_id,
      warehouse_id,
      cleaning: 1,
      note: tag,
    });
    await approve("production-plans", plan);
    const mrp = await make("mrp", { plan_id: plan });
    const request = await run("mrp", mrp, "requisition");
    if (i % 2 === 0) await approve("purchase-requisitions", request);

    const sanitation_id = await make("sanitation", {
      name: "Vệ sinh chuyền thực hành " + suffix,
      evidence: tag,
      verdict: "PASS",
    });
    await approve("sanitation", sanitation_id);
    const correction = await make("corrections", {
      name: "Khắc phục sai lệch mô phỏng " + suffix,
      owner: employee.name,
      due: date(i + 2),
      note: tag,
    });
    if (i % 2 === 0)
      await run(
        "corrections",
        correction,
        "close",
        { evidence: tag },
        reviewer,
      );

    const shiftDay = date(-8);
    const assignment_id = await make("shift-assignments", {
      shift_id,
      employee_ids: [employee.id],
      due: shiftDay,
      note: tag,
    });
    const start = shiftDay + "T08:00",
      end = shiftDay + "T11:00";
    const att = await make("attendance", {
      employee_id: employee.id,
      assignment_id,
      start: shiftDay + "T07:00",
      note: tag,
    });
    await run("attendance", att, "checkout", { end: shiftDay + "T15:00" });
    const rate = await make("labor-rates", {
      employee_id: employee.id,
      hourly_rate: 45000 + i * 6000,
      overtime_factor: 1.5,
      due: date(-10),
      valid: date(60),
    });
    await approve("labor-rates", rate);
    const mo_id = await make("manufacturing-orders", {
      warehouse_id,
      bom_id: bom.id,
      qty: 80,
      due: date(0),
      note: tag,
    });
    await run("manufacturing-orders", mo_id, "confirm");
    const op = await make("operations", {
      mo_id,
      name: "Đóng gói thực hành " + suffix,
      note: tag,
    });
    await run("operations", op, "finish", { evidence: tag });
    const schedule = await make("schedules", {
      mo_id,
      line: prefix + "LINE",
      shift: "Ca thực hành",
      start,
      end,
      sanitation_id,
    });
    await run("schedules", schedule, "finish", { evidence: tag });
    const work = await make("production-assignments", {
      mo_id,
      assignment_id,
      employee_id: employee.id,
      step: "Đóng gói thực hành",
      start,
      end,
      note: tag,
    });
    await run("production-assignments", work, "finishWork", {
      actual_start: start,
      actual_end: end,
      counted: 80,
      note: tag,
    });
    const labor = await make("labor-costs", { mo_id });
    await run("labor-costs", labor, "confirm");
    const payroll = await make("payrolls", {
      employee_id: employee.id,
      due: shiftDay,
      valid: shiftDay,
      pay_mode: "HOURLY",
      bonus: 20000 + i * 5000,
      deduction: 0,
    });
    await run("payrolls", payroll, "calculate");
    if (i % 2 === 0) await run("payrolls", payroll, "approve", {}, reviewer);

    await run("manufacturing-orders", mo_id, "reserve");
    await run("manufacturing-orders", mo_id, "consume");
    const outputCode = prefix + "TP-" + suffix;
    await run("manufacturing-orders", mo_id, "complete", {
      qty: 80,
      code: outputCode,
      made: date(0),
      expiry: date(9),
      location_id: zones.PENDING,
      note: tag,
    });
    const output = await c.one("SELECT id FROM lots WHERE code=?", outputCode);
    await qc(output.id, true);
    const expense_id = await make("expenses", {
      code: prefix + "CP-" + suffix,
      due: date(0),
      department_id: dept.id,
      category_id: category.id,
      amount: 100000 + i * 25000,
      recipient: "Bộ phận thực hành",
      note: tag,
    });
    await approve("expenses", expense_id);
    const allocation = await make("expense-allocations", {
      expense_id,
      basis: "OUTPUT",
      batch_ids: [mo_id],
    });
    await run("expense-allocations", allocation, "confirm");
    await make("costs", { mo_id });

    async function order(qty) {
      const id = await make("sales-orders", {
        customer_id: customer.id,
        warehouse_id,
        due: date(0),
        min_days: 1,
        note: tag,
        items: [{ product_id: finished.id, qty, price }],
      });
      await run("sales-orders", id, "confirm");
      await run("sales-orders", id, "reserve");
      return id;
    }
    const sale = await order(12);
    const delivery_id = await run("sales-orders", sale, "ship", {
      lot_id: output.id,
      qty: 12,
      vehicle: "Xe thực hành " + suffix,
      temperature: 3,
    });
    await run("deliveries", delivery_id, "deliver", {
      counted: 12,
      evidence: tag,
      temperature: 3,
    });
    await run("deliveries", delivery_id, "returns", {
      delivery_id,
      qty: 2,
      code: prefix + "RT-" + suffix,
      note: tag,
    });
    const complaint = await make("complaints", {
      delivery_id,
      customer_id: customer.id,
      lot_id: output.id,
      note: tag,
      evidence: tag,
    });
    if (i % 2 === 0)
      await run("complaints", complaint, "close", { evidence: tag }, reviewer);
    const cash = await make("cash-transactions", {
      fund_id: funds[0].id,
      direction: i % 2 === 0 ? "IN" : "OUT",
      amount: 250000 + i * 10000,
      note: tag,
    });
    await run("cash-transactions", cash, "post");
    const transfer = await make("internal-transfers", {
      fund_id: funds[0].id,
      destination_id: funds[1].id,
      amount: 120000 + i * 10000,
      note: tag,
    });
    await run("internal-transfers", transfer, "post");
    const advance = await make("advances", {
      employee_id: employee.id,
      amount: 180000 + i * 20000,
      note: tag,
    });
    if (i % 2 === 0) {
      await approve("advances", advance);
      await run("advances", advance, "disburse", { fund_id: funds[0].id });
    }
    if (i % 2 === 0) pendingReservations.push(() => order(5));
    else {
      const recall = await make("recalls", { lot_id: output.id, note: tag });
      await run("recalls", recall, "returns", {
        delivery_id,
        qty: 10,
        code: prefix + "RECALL-" + suffix,
        note: tag,
      });
      if (i === 1)
        await run("recalls", recall, "close", { evidence: tag }, reviewer);
    }
  }
  for (const reserve of pendingReservations) await reserve();
  return { skipped: false, counts };
}

if (require.main === module)
  (async () => {
    check(
      process.argv.includes("--apply"),
      "Thêm --apply để nhập dữ liệu mô phỏng.",
    );
    check(
      ["development", "test"].includes(process.env.NODE_ENV) ||
        Boolean(process.env.RAILWAY_PROJECT_ID),
      "Chỉ chạy trên môi trường local, test hoặc service Railway đã chọn.",
    );
    console.log(JSON.stringify(await db.tx(seedCoverage), null, 2));
  })()
    .catch((error) => {
      console.error(error.message);
      console.error(error.stack.split("\n").slice(1, 4).join("\n"));
      process.exitCode = 1;
    })
    .finally(() => db.pool.end());

module.exports = { seedCoverage };
