const fs = require("fs"),
  w = JSON.parse(fs.readFileSync("requirements.json", "utf8").trim()),
  rows = (k) => w[k].slice(5);
const routes =
  "users auth products locations suppliers purchase-orders purchase-orders purchase-orders lots offers controls quality-inspections quality-inspections incidents inventory lots sales-orders inventory disposals counts boms manufacturing-orders manufacturing-orders operations manufacturing-orders planning sales-orders sales-orders deliveries deliveries traceability traceability recalls reports invoices invoices payments purchase-receipts conversions suppliers inventory inventory replenishment schedules sanitation equipment corrections boms quotations deliveries costs profit audit-logs backups complaints manufacturing-orders".split(
    " ",
  );
function md(name, title, heads, body) {
  fs.writeFileSync(
    "docs/" + name + ".md",
    "# " +
      title +
      "\n\n" +
      [heads, heads.map(() => "---"), ...body]
        .map((r) => "|" + r.join("|") + "|")
        .join("\n"),
  );
}
md(
  "UC_MATRIX",
  "Phạm vi mục tiêu theo Excel · không phải kết quả nghiệm thu",
  [
    "UC",
    "Phân hệ",
    "Ưu tiên",
    "Tác nhân",
    "Màn hình",
    "API /api/v1",
    "Bảng chính",
    "Ca kiểm thử",
  ],
  rows("Use case").map(([id, m, a, n, t, p], i) => [
    id,
    m,
    p,
    a,
    n,
    routes[i],
    {
      users: "users, roles, role_permissions, role_warehouses",
      auth: "users, sessions",
      inventory: "lots, inventory, movements, allocations",
      lots: "lots, documents, movements",
      controls: "catalog",
      equipment: "catalog",
      suppliers: "catalog",
      traceability: "genealogy, documents, lots, items",
      recalls: "documents, lots, allocations, genealogy",
      deliveries: "documents, items, movements",
      invoices: "documents, items",
      payments: "documents",
      planning: "inventory, documents, items",
      profit: "documents, items, lots",
      replenishment: "catalog, inventory",
      backups: "documents",
      complaints: "documents, items",
      "purchase-receipts": "documents, movements, lots",
      M01: "users, roles, sessions, audit_logs",
      M02: "catalog",
      M04: "lots, allocations, movements",
      M08: "genealogy, lots, documents",
    }[routes[i]] ||
      {
        M01: "audit_logs, users",
        M02: "catalog",
        M04: "documents, lots, allocations, movements",
        M08: "genealogy, lots, documents",
      }[m] ||
      "documents, items",
    id + " · " + t,
  ]),
);
for (let [file, key] of Object.entries({
  TEST_CASES: "Kiểm thử",
  BUSINESS_RULES: "Giao dịch",
  WORKFLOWS: "Thao tác",
  DATA_DICTIONARY: "Danh mục",
}))
  md(file, key, w[key][4], rows(key));
fs.mkdirSync("backend/src", { recursive: true });
fs.writeFileSync(
  "backend/src/spec.json",
  JSON.stringify(
    {
      modules: Object.fromEntries(
        rows("Module")
          .slice(0, 9)
          .map((r) => r.slice(0, 2)),
      ),
      catalog: rows("Danh mục"),
    },
    null,
    2,
  ),
);
