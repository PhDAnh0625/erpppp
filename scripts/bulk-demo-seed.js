const { randomInt, randomBytes } = require("node:crypto");
const bcrypt = require("bcrypt");
const QRCode = require("qrcode");
const db = require("../backend/src/repositories/db");
const { defs, rights } = require("../backend/src/definitions");
const { check, parse } = require("../backend/src/validators/input");
const { save } = require("../backend/src/services/create");
const { action } = require("../backend/src/services/workflow");
const { write } = require("../backend/src/extension");
const { today, round } = require("../backend/src/services/stock");
const { date } = require("./setup");

const prefix = "DEMO-BULK-";
const tag = "Dữ liệu mô phỏng";
const number = (min, max) => randomInt(min, max + 1);
const code = (kind, index) =>
  prefix + kind + "-" + String(index + 1).padStart(2, "0");

async function seedBulk(c) {
  const admin = await c.one(
    "SELECT id,username FROM users WHERE username IN ('admin.erp','admin') AND active ORDER BY username='admin.erp' DESC LIMIT 1 FOR UPDATE",
  );
  check(admin, "Cần tài khoản quản trị sẵn có.");
  if (
    await c.one(
      "SELECT id FROM catalog WHERE kind='DM01' AND code=?",
      prefix + "COMPANY",
    )
  )
    return { skipped: true, message: "Đã có bộ dữ liệu DEMO-BULK." };
  await c.q("INSERT IGNORE INTO roles(name) VALUES (?)", "Tài khoản minh họa");
  const role = await c.one(
    "SELECT id FROM roles WHERE name=?",
    "Tài khoản minh họa",
  );
  const reviewerId = await c.add("users", {
    username: "demo.bulk.review",
    name: "Người duyệt mô phỏng",
    role_id: role.id,
    active: 0,
    password_hash: await bcrypt.hash(randomBytes(24).toString("hex"), 10),
  });
  const permissions = Object.keys(defs).flatMap((key) =>
    rights.map((right) => key + "." + right),
  );
  const user = { id: admin.id, permissions, warehouses: [] };
  const reviewer = { ...user, id: reviewerId };
  const counts = {};
  async function make(key, input, actor = user) {
    const payload = parse(defs[key].fields, input);
    const id = defs[key].extension
      ? await write(c, actor, key, null, "create", payload)
      : await save(c, actor, key, payload);
    counts[key] = (counts[key] || 0) + 1;
    return id;
  }
  const run = (key, id, op, b = {}, actor = user) =>
    defs[key].extension
      ? write(c, actor, key, id, op, b)
      : action(c, actor, key, id, op, b);
  const approve = async (key, id) => {
    await run(key, id, "submit");
    await run(key, id, "approve", {}, reviewer);
  };
  const catalog = (key, itemCode, name, values = {}) =>
    make(key, { code: itemCode, name, ...values });
  const storage = "Mát 0–5°C";
  const realDay = today(),
    clock = Date.now;
  const [year, month] = realDay.split("-").map(Number);
  const pastMonths = [6, 5, 4, 3, 2, 1].map((offset) =>
    new Date(Date.UTC(year, month - 1 - offset, 12)).toISOString().slice(0, 10),
  );
  async function onDay(day) {
    const epoch = Date.parse(day + "T03:00:00Z");
    await c.q("SET timestamp=?", epoch / 1000);
    Date.now = () => epoch;
  }

  try {
    await onDay(pastMonths[0]);
    const company = await catalog(
      "DM01",
      prefix + "COMPANY",
      "Công ty thực phẩm mô phỏng",
      { org_type: "Công ty", note: tag },
    );
    const org_id = await catalog(
      "DM01",
      prefix + "FACTORY",
      "Nhà máy mô phỏng số 1",
      { org_type: "Nhà máy", parent_id: company },
    );
    const groupIds = [];
    for (const [index, name] of [
      "Thịt và cá",
      "Rau củ",
      "Gia vị",
      "Bao bì",
      "Thành phẩm thịt",
      "Thành phẩm rau",
    ].entries())
      groupIds.push(
        await catalog("categories", code("NH", index), name + " mẫu", {
          group: name === "Bao bì" ? "Bao bì" : "Thực phẩm",
        }),
      );
    const kg = await catalog("units", prefix + "KG", "Kilôgam mẫu", {
      dimension: "MASS",
    });
    const piece = await catalog("units", prefix + "CAI", "Cái mẫu", {
      dimension: "COUNT",
    });
    const pack = await catalog("units", prefix + "GOI", "Gói mẫu", {
      dimension: "COUNT",
    });
    const warehouse = [];
    for (const [index, name] of [
      "Nguyên liệu",
      "Kho lạnh",
      "Kho bao bì",
      "Thành phẩm",
      "Trung chuyển",
    ].entries()) {
      const warehouse_id = await catalog(
        "warehouses",
        code("K", index),
        "Kho mẫu " + name,
        { address: "Cơ sở mô phỏng" },
      );
      const zones = {};
      for (const zone of ["PENDING", "PASS", "QUARANTINE"])
        zones[zone] = await catalog(
          "locations",
          code("VT", index) + "-" + zone,
          name +
            " mẫu · " +
            { PENDING: "Chờ kiểm", PASS: "Đạt", QUARANTINE: "Cách ly" }[zone],
          { warehouse_id, zone, storage },
        );
      warehouse.push({ id: warehouse_id, ...zones });
    }
    const rawNames = [
      "Thịt heo",
      "Thịt bò",
      "Thịt gà",
      "Cá basa",
      "Cá hồi",
      "Tôm",
      "Cà rốt",
      "Bí đỏ",
      "Bông cải",
      "Cải ngọt",
      "Nấm đùi gà",
      "Khoai tây",
      "Hạt tiêu",
      "Tỏi",
      "Hành",
      "Gừng",
      "Sả",
      "Muối",
    ];
    const raw = [],
      products = [],
      packages = [];
    for (const [i, name] of rawNames.entries()) {
      raw.push(
        await catalog("products", code("NL", i), name + " mẫu", {
          category_id: groupIds[Math.floor(i / 6)],
          unit_id: kg,
          kg: 1,
          life: number(8, 15),
          storage,
        }),
      );
      products.push(
        await catalog("products", code("TP", i), name + " đóng gói 500 g mẫu", {
          category_id: groupIds[i < 6 ? 4 : 5],
          unit_id: pack,
          kg: 0.5,
          life: number(6, 12),
          storage,
        }),
      );
    }
    for (let i = 0; i < 24; i++) {
      const variant = [
        "Túi hút chân không",
        "Khay giấy",
        "Nhãn",
        "Thùng carton",
      ][i % 4];
      packages.push(
        await catalog("products", code("BB", i), variant + " mẫu " + (i + 1), {
          category_id: groupIds[3],
          unit_id: piece,
          kg: 0,
          life: 120,
          storage,
        }),
      );
    }
    const suppliers = [],
      customers = [];
    const areas = [
      "An Bình",
      "Bình An",
      "Tân Phú",
      "Hải Nam",
      "Sông Xanh",
      "Tây Sơn",
      "Sơn Hà",
      "Hòa Phú",
    ];
    for (let i = 0; i < 36; i++) {
      const details = {
        address: "Địa chỉ mô phỏng khu " + (i + 1),
        contact: "Liên hệ mô phỏng " + (i + 1),
      };
      suppliers.push(
        await catalog(
          "suppliers",
          code("NCC", i),
          "Nhà cung cấp mẫu " + areas[i % areas.length] + " " + (i + 1),
          { ...details, origin: tag, valid: date(365) },
        ),
      );
      customers.push(
        await catalog(
          "customers",
          code("KH", i),
          "Khách hàng mẫu " + areas[(i + 3) % areas.length] + " " + (i + 1),
          details,
        ),
      );
    }
    const boms = [];
    for (let i = 0; i < products.length; i++) {
      const id = await make("boms", {
        product_id: products[i],
        qty: 100,
        version: "DEMO-BULK-" + (i + 1),
        due: pastMonths[0],
        valid: date(420),
        tolerance: 10,
        items: [{ product_id: raw[i], qty: 53 }],
      });
      await approve("boms", id);
      boms.push(id);
    }

    async function receive(
      product_id,
      supplier_id,
      wh,
      qty,
      price,
      label,
      verdict = "PASS",
    ) {
      const po = await make("purchase-orders", {
        warehouse_id: wh.id,
        supplier_id,
        due: date(0),
        items: [{ product_id, qty, price }],
        note: tag,
      });
      await approve("purchase-orders", po);
      const temp = verdict === "FAIL" ? 7 : 3;
      await run("purchase-orders", po, "receive", {
        product_id,
        qty,
        code: label,
        vendor_lot: label,
        location_id: wh.PENDING,
        made: date(0),
        expiry: date(10),
        temperature: temp,
        evidence: tag,
      });
      if (verdict !== "PENDING") await inspect(label, verdict, temp);
    }
    async function inspect(label, verdict = "PASS", temp = 3) {
      const lot = await c.one("SELECT id FROM lots WHERE code=?", label);
      const qc = await c.one(
        "SELECT d.id,d.attrs FROM documents d JOIN items i ON d.id=i.doc_id WHERE d.kind='quality-inspections' AND i.lot_id=?",
        lot.id,
      );
      await run("quality-inspections", qc.id, "submit", {
        verdict,
        measurements: qc.attrs.standards.map(() => temp),
        evidence: tag,
      });
      await run(
        "quality-inspections",
        qc.id,
        verdict === "PASS" ? "approve" : "reject",
        verdict === "PASS" ? {} : { note: "Nhiệt độ mô phỏng ngoài ngưỡng" },
        reviewer,
      );
      return lot.id;
    }
    for (let i = 0; i < products.length; i++) {
      const historic = i < pastMonths.length;
      await onDay(historic ? pastMonths[i] : realDay);
      const qty = number(8, 18) * 10,
        wh = warehouse[i % 2],
        warehouse_id = wh.id;
      await receive(
        raw[i],
        suppliers[i],
        wh,
        round(qty * 0.53) + (historic ? 0 : number(45, 160)),
        number(24, 105) * 1000,
        code("LO-NL", i),
      );
      const mo = await make("manufacturing-orders", {
        bom_id: boms[i],
        warehouse_id,
        due: date(0),
        qty,
        note: tag,
      });
      await run("manufacturing-orders", mo, "confirm");
      if (i >= 15) continue;
      await run("manufacturing-orders", mo, "reserve");
      await run("manufacturing-orders", mo, "consume");
      const label = code("LO-TP", i);
      await run("manufacturing-orders", mo, "complete", {
        qty,
        code: label,
        location_id: wh.PENDING,
        made: date(0),
        expiry: date(8),
        note: tag,
      });
      const lot_id = await inspect(label);
      await make("costs", {
        mo_id: mo,
        labor: number(15, 38) * 10000,
        overhead: number(5, 15) * 10000,
      });
      const sold = historic ? qty : number(4, 7) * 10,
        price = number(32, 94) * 1000;
      const so = await make("sales-orders", {
        warehouse_id,
        customer_id: customers[i],
        due: date(0),
        min_days: 1,
        items: [{ product_id: products[i], qty: sold, price }],
        note: tag,
      });
      await run("sales-orders", so, "confirm");
      await run("sales-orders", so, "reserve");
      const shipment = await run("sales-orders", so, "ship", {
        lot_id,
        qty: sold,
        vehicle: "Xe lạnh mô phỏng",
        temperature: 3,
      });
      await run("deliveries", shipment, "deliver", {
        counted: sold,
        evidence: tag,
        temperature: 3,
      });
      const invoice = await make("invoices", {
        source_id: shipment,
        amount: sold * price,
        due: date(15),
      });
      await run("invoices", invoice, "confirm");
      if (historic || i % 3 === 0)
        await run("invoices", invoice, "pay", {
          amount: sold * price,
          note: tag,
        });
    }
    await onDay(realDay);
    for (let i = 0; i < packages.length; i++)
      await receive(
        packages[i],
        suppliers[(i + 18) % suppliers.length],
        warehouse[2 + (i % 2)],
        number(2, 18) * 100,
        number(8, 38) * 100,
        code("LO-BB", i),
        i % 8 === 0 ? "PENDING" : i % 7 === 0 ? "FAIL" : "PASS",
      );
    for (let i = 0; i < 40; i++) {
      const wh = warehouse[i % 2],
        j = i % products.length;
      const so = await make("sales-orders", {
        warehouse_id: wh.id,
        customer_id: customers[i % customers.length],
        due: date(number(1, 28)),
        min_days: 1,
        items: [
          {
            product_id: products[j],
            qty: number(20, 190),
            price: number(30, 90) * 1000,
          },
        ],
        note: tag,
      });
      if (i % 4 !== 0) await run("sales-orders", so, "confirm");
    }

    const equipment = [];
    for (let i = 0; i < 8; i++)
      equipment.push(
        await catalog(
          "equipment",
          code("TB", i),
          ["Nhiệt kế", "Cân bàn", "Máy đo độ ẩm", "Cân đóng gói"][i % 4] +
            " mẫu " +
            (i + 1),
          { valid: date(number(2, 180)) },
        ),
      );
    for (let i = 0; i < raw.length; i++) {
      await catalog(
        "controls",
        code("QC", i),
        "Nhiệt độ nhận hàng mẫu " + (i + 1),
        {
          product_id: raw[i],
          stage: "Đầu vào",
          parameter: "Nhiệt độ",
          measure: "°C",
          minimum: 0,
          maximum: 5,
        },
      );
      await catalog(
        "DM27",
        code("TON", i),
        "Mức tồn nguyên liệu mẫu " + (i + 1),
        {
          product_id: raw[i],
          warehouse_id: warehouse[i % 2].id,
          minimum: number(30, 85),
          maximum: number(150, 350),
        },
      );
    }
    for (let i = 0; i < 12; i++) {
      await catalog("DM18", code("GIA-MUA", i), "Giá mua mẫu " + (i + 1), {
        product_id: raw[i],
        supplier_id: suppliers[i],
        price: number(25, 120) * 1000,
        due: date(-15),
        valid: date(120),
      });
      await catalog("DM41", code("GIA-BAN", i), "Giá bán mẫu " + (i + 1), {
        product_id: products[i],
        customer_id: customers[i],
        price: number(30, 110) * 1000,
        due: date(-15),
        valid: date(120),
        minimum: 1,
      });
    }

    const depts = [],
      positions = [],
      employees = [],
      lines = [],
      shifts = [];
    for (const [i, name] of [
      "Sản xuất",
      "Điều độ",
      "Quản lý kho",
      "Kiểm soát chất lượng",
      "Nhân sự",
      "Tài chính",
      "Mua hàng",
      "Kinh doanh",
      "Giao nhận",
    ].entries())
      depts.push(
        await catalog("departments", code("PB", i), name + " mẫu", {
          org_id,
          note: tag,
        }),
      );
    for (const [i, name] of [
      "Tổ trưởng",
      "Chuyên viên",
      "Công nhân",
      "Kiểm định viên",
      "Nhân viên kho",
      "Kế toán",
      "Điều phối",
      "Quản lý",
    ].entries())
      positions.push(
        await catalog("positions", code("CV", i), name + " mẫu", {
          rank_level: i + 1,
          note: tag,
        }),
      );
    for (let i = 0; i < 60; i++) {
      const department_id = i < 18 ? depts[0] : depts[1 + (i % 8)];
      const employee_id = await catalog(
        "employees",
        code("NV", i),
        "Nhân viên mô phỏng " + (i + 1),
        {
          department_id,
          position_id: positions[i % positions.length],
          employment: i % 13 === 12 && i >= 18 ? "PROBATION" : "ACTIVE",
          joined: date(-180),
          skills: "Kiểm tra, phân loại",
        },
      );
      employees.push(employee_id);
      if (i < 30) {
        const contract = await make("contracts", {
          code: code("HD", i),
          employee_id,
          contract_type: "Có thời hạn",
          due: date(-90),
          valid: date(number(18, 300)),
          salary: number(65, 145) * 100000,
          allowance: number(3, 12) * 100000,
        });
        await approve("contracts", contract);
        await run("contracts", contract, "activate");
      }
    }
    const leave = await catalog(
      "leave-types",
      prefix + "LEAVE",
      "Nghỉ phép mẫu",
      { note: tag },
    );
    for (let i = 0; i < 9; i++) {
      const day = date(i + 4);
      const id = await make("leave-requests", {
        employee_id: employees[i + 20],
        leave_type_id: leave,
        start: day + "T08:00",
        end: day + "T12:00",
        note: tag,
      });
      if (i < 6) await approve("leave-requests", id);
    }
    for (let i = 0; i < 3; i++) {
      const line_id = await catalog(
        "DM31",
        code("DC", i),
        ["Chuyền sơ chế mẫu", "Chuyền cắt mẫu", "Chuyền đóng gói mẫu"][i],
        { capacity: number(900, 2100), hourly_capacity: number(60, 150) },
      );
      lines.push(line_id);
      const shift_id = await catalog(
        "DM33",
        code("CA", i),
        ["Ca sáng mẫu", "Ca chiều mẫu", "Ca đêm mẫu"][i],
        {
          department_id: depts[0],
          line_id,
          leader_id: employees[i * 6],
          clock_in: ["06:00", "14:00", "22:00"][i],
          clock_out: ["14:00", "22:00", "06:00"][i],
          pause_minutes: 30,
          required_staff: 6,
        },
      );
      shifts.push(shift_id);
      for (let week = 0; week < 3; week++) {
        const assignment_id = await make("shift-assignments", {
          shift_id,
          employee_ids: employees.slice(i * 6, i * 6 + 6),
          due: date(week * 7 - 7),
          repeat_days: 7,
          note: tag,
        });
        if (week !== 0) continue;
        const row = await c.one(
          "SELECT attrs FROM documents WHERE id=?",
          assignment_id,
        );
        for (const employee_id of row.attrs.employee_ids) {
          const att = await make("attendance", {
            employee_id,
            assignment_id,
            start: row.attrs.start,
            note: tag,
          });
          await run("attendance", att, "checkout", { end: row.attrs.end });
        }
      }
    }
    for (let i = 0; i < 15; i++) {
      const day = date(i + 1);
      const plan_id = await make("production-plans", {
        bom_id: boms[i],
        qty: number(2, 7) * 100,
        due: day,
        valid: day,
        line_id: lines[i % 3],
        shift_id: shifts[i % 3],
        warehouse_id: warehouse[i % 2].id,
        cleaning: 1,
        note: tag,
      });
      if (i % 3 !== 0) {
        await approve("production-plans", plan_id);
        await make("mrp", { plan_id });
      }
    }

    const funds = [],
      expenseTypes = [];
    for (let i = 0; i < 3; i++)
      funds.push(
        await catalog(
          "cash-accounts",
          code("QUY", i),
          "Quỹ mô phỏng " + (i + 1),
          {
            org_id,
            fund_type: i ? "Ngân hàng" : "Tiền mặt",
            opening: 50000000,
          },
        ),
      );
    for (const [i, name] of [
      "Điện",
      "Nước",
      "Bảo trì",
      "Vệ sinh",
      "Vận chuyển",
      "Quản lý",
    ].entries())
      expenseTypes.push(
        await catalog("DM48", code("CP", i), name + " mẫu", {
          expense_class:
            i < 4 ? "OVERHEAD" : i === 4 ? "SELLING" : "MANAGEMENT",
          behavior: i % 2 ? "FIXED" : "VARIABLE",
        }),
      );
    for (let i = 0; i < 24; i++) {
      const department_id = depts[i % depts.length],
        category_id = expenseTypes[i % expenseTypes.length],
        amount = number(5, 25) * 100000;
      const e = await make("expenses", {
        code: code("PHIEUCP", i),
        due: date(-number(0, 23)),
        department_id,
        category_id,
        amount,
        recipient: "Đối tác dịch vụ mẫu " + (i + 1),
        note: tag,
      });
      if (i % 4 !== 3) await approve("expenses", e);
      if (i % 4 === 0)
        await run("expenses", e, "disburse", {
          fund_id: funds[i % funds.length],
        });
      if (i < 9) {
        const budget = await make("budgets", {
          department_id,
          category_id,
          due: date(-30),
          valid: date(30),
          amount: number(3, 16) * 1000000,
        });
        await approve("budgets", budget);
      }
    }
    const docTypes = [];
    for (const [i, name] of ["Vận hành", "Chất lượng", "Giao nhận"].entries())
      docTypes.push(
        await catalog(
          "document-categories",
          code("TL", i),
          "Hồ sơ " + name.toLowerCase() + " mẫu",
          { domain: i === 1 ? "QUALITY" : "GENERAL" },
        ),
      );
    for (let i = 0; i < 15; i++) {
      const idCode = code("HS", i);
      const valid = date(number(3, 180));
      const file_id = await make("documents", {
        code: idCode,
        name: "Tài liệu mô phỏng " + (i + 1),
        document_type_id: docTypes[i % 3],
        serial: idCode,
        issued: date(-45),
        due: date(-30),
        valid,
        issuer: "Đơn vị mô phỏng",
        description: tag,
        upload: {
          filename: idCode + ".png",
          base64: (await QRCode.toBuffer(tag + " / " + idCode)).toString(
            "base64",
          ),
        },
      });
      if (i % 4 !== 3) await approve("documents", file_id);
      if (i % 4 === 0) {
        const cert = await make("certificates", {
          file_id,
          resource: "suppliers",
          target_id: suppliers[i],
          qualification: "Hồ sơ an toàn mẫu",
          due: date(0),
          valid,
        });
        await approve("certificates", cert);
      }
    }
    return { skipped: false, seed: prefix, counts };
  } finally {
    Date.now = clock;
    await c.q("SET timestamp=DEFAULT");
  }
}

if (require.main === module)
  (async () => {
    check(
      process.argv.includes("--apply"),
      "Thêm --apply để chủ động tạo bộ dữ liệu mô phỏng.",
    );
    check(
      ["development", "test"].includes(process.env.NODE_ENV) ||
        Boolean(process.env.RAILWAY_PROJECT_ID),
      "Chỉ chạy trên môi trường local, test hoặc service Railway đã chọn.",
    );
    console.log(JSON.stringify(await db.tx(seedBulk), null, 2));
  })()
    .catch((e) => {
      console.error(e.code || e.message, e.sqlMessage || "");
      if (!e.code) console.error(e.stack.split("\n").slice(1, 5).join("\n"));
      process.exitCode = 1;
    })
    .finally(() => db.pool.end());

module.exports = { seedBulk };
