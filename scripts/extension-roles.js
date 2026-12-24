const { resources } = require("../backend/src/extension/definitions");
const bcrypt = require("bcrypt");
const newRoles = {
  hr_manager: "Quản lý nhân sự",
  hr: "Nhân viên nhân sự",
  planner: "Nhân viên kế hoạch",
  foreman: "Tổ trưởng sản xuất",
  worker: "Công nhân",
  chief_accountant: "Kế toán trưởng",
  doc_manager: "Quản lý tài liệu",
};
const all = Object.keys(resources);
const group = (m) => all.filter((k) => resources[k].m === m);
const org = group("M01"),
  staff = group("M10"),
  plans = group("M05"),
  finance = group("M09"),
  files = group("M11");
const standard = "view create update submit confirm export",
  manage = standard + " approve reject cancel delete";
const rules = {
  "Quản trị viên": [
    [
      all,
      manage +
        " all upload download archive calculate convert run pay personal salary",
    ],
    [["audit-logs"], "all"],
  ],
  "Giám đốc": [
    [all, "view export approve reject"],
    [["employees"], "all salary personal"],
    [org, manage],
    [["documents"], "download all"],
  ],
  "Quản lý nhân sự": [
    [org, "view"],
    [staff, manage + " calculate"],
    [["employees"], "personal salary all"],
    [
      ["documents", "document-categories"],
      "view create upload download submit",
    ],
    [["DM31"], "view"],
  ],
  "Nhân viên nhân sự": [
    [org, "view"],
    [
      staff.filter(
        (k) =>
          !["payrolls", "contracts", "labor-rates", "labor-costs"].includes(k),
      ),
      standard,
    ],
    [["employees"], "personal all"],
  ],
  "Quản lý sản xuất": [
    [["step-rules"], manage],
    [plans, manage + " convert run"],
    [
      [
        "employees",
        "DM33",
        "departments",
        "positions",
        "shift-assignments",
        "production-assignments",
        "attendance",
        "hours",
      ],
      "view create confirm update",
    ],
    [["employees"], "all"],
    [["purchase-orders"], "create view"],
  ],
  "Nhân viên kế hoạch": [
    [plans, standard + " run convert"],
    [
      [
        "DM33",
        "DM31",
        "products",
        "boms",
        "warehouses",
        "sales-orders",
        "planning",
        "suppliers",
        "manufacturing-orders",
        "purchase-orders",
      ],
      "view",
    ],
    [["manufacturing-orders", "purchase-orders"], "create"],
  ],
  "Tổ trưởng sản xuất": [
    [
      ["employees", "DM33", "departments", "manufacturing-orders", "DM31"],
      "view",
    ],
    [["employees"], "all"],
    [
      ["production-assignments", "shift-assignments", "attendance", "hours"],
      standard,
    ],
  ],
  "Công nhân": [
    [
      [
        "employees",
        "DM33",
        "shift-assignments",
        "hours",
        "leave-types",
        "production-assignments",
      ],
      "view",
    ],
    [["leave-requests", "attendance"], "view create submit confirm"],
  ],
  "Kế toán trưởng": [
    [finance, manage + " pay"],
    [
      ["payrolls", "labor-costs", "labor-rates"],
      "view approve reject pay confirm",
    ],
    [["employees"], "view salary all"],
    [
      [
        "DM48",
        "costs",
        "invoices",
        "payments",
        "profit",
        "cashflow",
        "departments",
        "DM01",
        "manufacturing-orders",
      ],
      "view create update confirm export",
    ],
  ],
  "Kế toán": [
    [finance, standard + " pay"],
    [["payrolls"], "view pay"],
    [["employees"], "view all salary"],
    [["departments", "DM01"], "view"],
    [["labor-costs"], "view create confirm"],
  ],
  "Trưởng QA": [
    [files, manage + " upload download archive"],
    [["employees"], "view all personal"],
  ],
  "Nhân viên QC": [[files, standard + " upload download"]],
  "Quản lý tài liệu": [
    [files, manage + " upload download archive"],
    [
      [
        "departments",
        "suppliers",
        "equipment",
        "quality-inspections",
        "products",
        "inventory",
        "boms",
        "manufacturing-orders",
      ],
      "view",
    ],
  ],
  "Nhân viên mua hàng": [[files, "view upload create submit download"]],
  "Trưởng mua hàng": [[files, "view approve reject download"]],
};
for (const name of ["Quản trị viên", "Giám đốc", "Kế toán trưởng"])
  rules[name].push([["costs"], "view approve reject"]);
for (const name of ["Kế toán", "Kế toán trưởng"])
  rules[name].push(
    [
      ["documents"],
      "view create upload submit download" +
        (name === "Kế toán trưởng" ? " approve reject" : ""),
    ],
    [["document-categories"], "view"],
  );
async function grant(c, demo = true) {
  for (const [username, name] of Object.entries(newRoles)) {
    await c.q("INSERT IGNORE INTO roles(name) VALUES (?)", name);
    if (
      demo &&
      ["test", "development"].includes(process.env.NODE_ENV) &&
      !(await c.one("SELECT id FROM users WHERE username=?", username))
    ) {
      const role = await c.one("SELECT id FROM roles WHERE name=?", name);
      await c.add("users", {
        username,
        name: "Demo · " + name,
        role_id: role.id,
        password_hash: await bcrypt.hash(
          process.env.DEMO_PASSWORD,
          process.env.NODE_ENV === "test" ? 4 : 10,
        ),
      });
    }
  }
  for (const [name, grants] of Object.entries(rules)) {
    const role = await c.one("SELECT id FROM roles WHERE name=?", name);
    if (!role) continue;
    const rows = grants.flatMap(([keys, perms]) =>
      keys.flatMap((key) =>
        perms.split(" ").map((p) => [role.id, key + "." + p]),
      ),
    );
    await c.q(
      "INSERT IGNORE INTO role_permissions(role_id,permission) VALUES ?",
      rows,
    );
  }
}
module.exports = grant;
module.exports.rules = rules;
