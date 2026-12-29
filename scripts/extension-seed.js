const db = require("../backend/src/repositories/db");
const ext = require("../backend/src/extension");
const { save } = require("../backend/src/services/create");
const { parse } = require("../backend/src/validators/input");
const { date } = require("./setup");
const { defs, rights } = require("../backend/src/definitions");
async function seed(c) {
  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    !process.env.DEMO_PASSWORD
  )
    throw Error("Chỉ dành cho development hoặc test");
  if (
    await c.one(
      "SELECT id FROM catalog WHERE kind='DM01' AND code='DEMO-CT' FOR UPDATE",
    )
  )
    return "Dữ liệu mở rộng đã có, bỏ qua";
  await require("./extension-roles")(c, true);
  const admin = await c.one(
      "SELECT id,username FROM users WHERE username IN ('admin','admin.erp') ORDER BY username='admin.erp' DESC LIMIT 1 FOR UPDATE",
    ),
    director = await c.one("SELECT id FROM users WHERE username='director'");
  if (!admin || !director) throw Error("Cần dữ liệu mẫu nền");
  const user = {
    ...admin,
    permissions: Object.keys(defs).flatMap((k) =>
      rights.map((p) => k + "." + p),
    ),
    warehouses: [],
  };
  const manager = { ...user, id: director.id };
  async function make(k, b) {
    const input = parse(defs[k].fields, b);
    const id = defs[k].extension
      ? await ext.write(c, user, k, null, "create", input)
      : await save(c, user, k, input);
    return id;
  }
  const act = (k, id, a, b = {}, u = user) => ext.write(c, u, k, id, a, b);
  const approve = async (k, id) => {
    await act(k, id, "submit");
    await act(k, id, "approve", {}, manager);
  };
  const cat = (k, code, name, attrs = {}) => make(k, { code, name, ...attrs });
  const today = date(0);
  const org = await cat("DM01", "DEMO-CT", "Công ty thực phẩm mẫu", {
    org_type: "Công ty",
  });
  const org_id = await cat("DM01", "DEMO-NM", "Nhà máy thực phẩm 01", {
    org_type: "Nhà máy",
    parent_id: org,
  });
  let departments = [],
    positions = [],
    employees = [],
    shifts = [],
    lines = [],
    categories = [];
  for (const name of [
    "Ban giám đốc",
    "Nhân sự",
    "Mua hàng",
    "Kế toán",
    "Kinh doanh",
    "Kho",
    "Sản xuất",
    "QA/QC",
    "Giao nhận",
  ])
    departments.push(
      await cat("departments", "DPT-" + departments.length, name, { org_id }),
    );
  for (const name of [
    "Giám đốc",
    "Trưởng phòng",
    "Phó phòng",
    "Quản đốc",
    "Tổ trưởng",
    "Nhân viên",
    "Công nhân sản xuất",
    "Nhân viên kiểm tra chất lượng",
  ])
    positions.push(
      await cat("positions", "POS-" + positions.length, name, {
        rank_level: positions.length + 1,
      }),
    );
  for (let j = 0; j < 30; j++) {
    const employee_id = await cat(
      "employees",
      "EMP-" + (j + 1),
      "Nhân viên mẫu " + String(j + 1).padStart(2, "0"),
      {
        department_id: departments[j < 18 ? 6 : j % 9],
        position_id: positions[j < 18 ? (j % 6 ? 6 : 4) : j % 8],
        employment: "ACTIVE",
        joined: date(-90),
        ...(j > 0 && j < 18 && j % 6
          ? { manager_id: employees[j - (j % 6)] }
          : {}),
      },
    );
    employees.push(employee_id);
    if (j < 10) {
      const id = await make("contracts", {
        employee_id,
        code: "HD-" + (j + 1),
        contract_type: "Có thời hạn",
        due: date(-60),
        valid: date(j === 0 ? 15 : 300),
        salary: 8500000,
        allowance: 300000,
      });
      await approve("contracts", id);
      await act("contracts", id, "activate");
    }
  }
  await cat("leave-types", "PHEP", "Nghỉ phép năm");
  for (let j = 0; j < 3; j++) {
    const line_id = await cat(
      "DM31",
      "DC-MAU-" + j,
      ["Sơ chế", "Cắt thái", "Đóng gói"][j],
      { capacity: 1500, hourly_capacity: 100 },
    );
    lines.push(line_id);
    const id = await cat(
      "DM33",
      "CA-" + j,
      ["Ca sáng", "Ca chiều", "Ca đêm"][j],
      {
        clock_in: ["06:00", "14:00", "22:00"][j],
        clock_out: ["14:00", "22:00", "06:00"][j],
        pause_minutes: 30,
        required_staff: 6,
        department_id: departments[6],
        line_id,
        leader_id: employees[6 * j],
      },
    );
    shifts.push(id);
    const assignment_id = await make("shift-assignments", {
      shift_id: id,
      employee_ids: employees.slice(j * 6, j * 6 + 6),
      due: date(-1),
      repeat_days: 7,
    });
    const { attrs } = await c.one(
      "SELECT attrs FROM documents WHERE id=?",
      assignment_id,
    );
    for (const employee_id of attrs.employee_ids) {
      const att = await make("attendance", {
        assignment_id,
        employee_id,
        start: attrs.start,
      });
      await act("attendance", att, "checkout", { end: attrs.end });
    }
    await cat(
      "cash-accounts",
      "QUY-" + j,
      ["Tiền mặt", "Tài khoản ngân hàng", "Quỹ nhà máy"][j],
      {
        org_id,
        fund_type: j === 1 ? "Ngân hàng" : "Tiền mặt",
        opening: 50000000,
      },
    );
  }
  for (let n of [4, 6]) {
    const id = await make("labor-rates", {
      position_id: positions[n],
      hourly_rate: n === 4 ? 40000 : 35000,
      overtime_factor: 1.5,
      due: date(-90),
      valid: date(300),
    });
    await approve("labor-rates", id);
  }
  const wh = await c.one(
    "SELECT id FROM catalog WHERE kind='warehouses' AND active ORDER BY id LIMIT 1",
  );
  const boms = await c.q(
    "SELECT id FROM documents WHERE kind='boms' AND status='APPROVED' AND due<=CURDATE() AND attrs->>'$.valid'>=DATE_ADD(CURDATE(), INTERVAL 7 DAY) ORDER BY id LIMIT 5",
  );
  for (const [j, bom] of boms.entries()) {
    const plan_id = await make("production-plans", {
      bom_id: bom.id,
      qty: 800,
      due: date(j + 1),
      valid: date(j + 1),
      line_id: lines[j % 3],
      shift_id: shifts[j % 3],
      warehouse_id: wh.id,
      cleaning: 1,
    });
    await approve("production-plans", plan_id);
    await make("mrp", { plan_id });
  }
  for (const [j, name] of [
    "Nguyên liệu",
    "Bao bì",
    "Nhân công trực tiếp",
    "Điện sản xuất",
    "Nước",
    "Kho lạnh",
    "Nhiên liệu",
    "Vận chuyển",
    "Bảo trì",
    "Khấu hao",
    "Vệ sinh",
    "Tiêu hủy",
    "Chi phí bán hàng",
    "Chi phí quản lý",
  ].entries())
    categories.push(
      await cat("DM48", "CP-MAU-" + j, name, {
        expense_class:
          j < 3
            ? "DIRECT"
            : j === 12
              ? "SELLING"
              : j === 13
                ? "MANAGEMENT"
                : "OVERHEAD",
        behavior: j === 9 ? "FIXED" : "VARIABLE",
      }),
    );
  for (let j = 0; j < 10; j++) {
    const id = await make("expenses", {
      code: "PC-MAU-" + j,
      due: date(-j),
      department_id: departments[6],
      category_id: categories[j + 4],
      amount: 100000 * (j + 1),
      recipient: "Đơn vị mẫu " + j,
      note: "Chi phí mẫu " + j,
    });
    await approve("expenses", id);
  }
  const mos = await c.q(
    "SELECT d.id FROM documents d JOIN inventory v ON d.attrs->>'$.output'=v.id WHERE d.kind='manufacturing-orders' AND d.status='COMPLETED' AND v.status='PASS' AND v.code IN ('TP-01','TP-02','TP-03','TP-04','TP-05') AND d.created_by=? AND NOT EXISTS(SELECT 1 FROM documents x WHERE x.kind='costs' AND x.source_id=d.id) ORDER BY d.id LIMIT 5",
    admin.id,
  );
  for (const mo of mos)
    await make("costs", { mo_id: mo.id, labor: 0, overhead: 0 });
  const document_type_id = await cat(
    "document-categories",
    "QA-DEMO",
    "Hồ sơ đào tạo",
    { domain: "QUALITY" },
  );
  const supplier = await c.one(
    "SELECT id FROM catalog WHERE kind='suppliers' LIMIT 1",
  );
  for (let j = 0; j < 10; j++) {
    const valid = date([365, 20, 6, 1, 100, 30, 50, 20, 50, 200][j]);
    const code = "HS-MAU-" + j;
    const base64 = (
      await require("qrcode").toBuffer("DEMO / " + code)
    ).toString("base64");
    const file_id = await make("documents", {
      code,
      name: "Phiếu đào tạo mẫu " + (j + 1),
      document_type_id,
      serial: code,
      issued: date(-60),
      due: date(-50),
      valid,
      issuer: "Bộ phận QA",
      upload: { filename: code + ".png", base64 },
    });
    await approve("documents", file_id);
    if (j < 5) {
      const id = await make("certificates", {
        file_id,
        resource: j === 0 ? "suppliers" : "employees",
        target_id: j === 0 ? supplier.id : employees[j],
        qualification: "An toàn thực phẩm",
        due: date(-45),
        valid,
      });
      await approve("certificates", id);
      if (j === 4)
        await c.q(
          "UPDATE documents SET attrs=JSON_SET(attrs,'$.valid',?),status='EXPIRED' WHERE id=?",
          date(-1),
          id,
        );
    }
  }
  await require("../backend/src/extension/files").scan(c);
  return "Đã thêm dữ liệu mở rộng";
}
module.exports = seed;
if (require.main === module)
  db.tx(seed)
    .then(console.log)
    .catch((e) => {
      console.error(
        e.code || e.message,
        e.sqlMessage || "",
        e.stack.split("\n").slice(1, 5),
      );
      process.exitCode = 1;
    })
    .finally(() => db.pool.end());
