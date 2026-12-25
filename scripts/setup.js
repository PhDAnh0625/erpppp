const db = require("../backend/src/repositories/db"),
  fs = require("fs"),
  bcrypt = require("bcrypt");
const { join } = require("node:path");
const { root } = require("../backend/src/config");
const { defs, rights } = require("../backend/src/definitions");
const { save } = require("../backend/src/services/create"),
  { action } = require("../backend/src/services/workflow");
const { today } = require("../backend/src/services/stock");
const date = (n) =>
  new Date(Date.parse(today()) + 86400000 * n).toISOString().slice(0, 10);
const databasePath = join(root, "database");
const read = (f) => fs.readFileSync(join(databasePath, f), "utf8");
async function migrate() {
  for (let sql of read("schema.sql").split(";"))
    if (sql.trim()) await db.q(sql);
  await db.q(
    "CREATE TABLE IF NOT EXISTS migrations(name VARCHAR(120) PRIMARY KEY)",
  );
  for (let name of fs.readdirSync(join(databasePath, "migrations")).sort()) {
    if (await db.one("SELECT name FROM migrations WHERE name=?", name))
      continue;
    if (name === "022.sql" && (await db.one("SELECT id FROM roles LIMIT 1")))
      await db.tx((c) => require("./extension-roles")(c, false));
    if (
      name !== "001.sql" ||
      !(await db.one(
        "SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE CONSTRAINT_SCHEMA=DATABASE() AND CONSTRAINT_NAME='fk_items_lot'",
      ))
    )
      await db.q(read("migrations/" + name));
    await db.add("migrations", { name });
  }
}
const accounts = [
  "admin",
  "director",
  "purchase_manager",
  "purchase",
  "warehouse_manager",
  "warehouse",
  "production_manager",
  "production",
  "qa",
  "qc",
  "sales",
  "accountant",
  "delivery",
];
async function seed(c, test = false) {
  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    process.env.DEMO_PASSWORD?.length < 10 ||
    !process.env.DEMO_PASSWORD
  )
    throw Error("Kiểm tra NODE_ENV và DEMO_PASSWORD");
  if (await c.one("SELECT id FROM roles LIMIT 1"))
    throw Error("Đã có vai trò, dừng seed để bảo toàn dữ liệu");
  await c.q(read("seed.sql"));
  const roles = await c.q("SELECT id FROM roles ORDER BY id"),
    users = [];
  const scope = [
    "",
    "23456789",
    "23",
    "23",
    "23467",
    "23467",
    "2456",
    "2456",
    "245678",
    "246",
    "247",
    "23789",
    "7",
  ];
  for (let [index, username] of accounts.entries()) {
    const role_id = roles[index].id;
    let uid = await c.add("users", {
      username,
      name: username === "admin" ? "Quản trị hệ thống" : "Demo · " + username,
      role_id,
      password_hash: await bcrypt.hash(
        process.env.DEMO_PASSWORD,
        test ? 4 : 10,
      ),
    });
    users.push({ id: uid });
    let rows = [];
    for (let { key, m } of Object.values(defs)) {
      let grants = [];
      if (!index) grants = rights;
      else if (!defs[key].extension && scope[index].includes(m.slice(-1))) {
        grants = ["view"];
        if (index === 1 || [2, 4, 6, 8, 11].includes(index))
          grants.push("export");
        if (index === 1 && key === "purchase-orders")
          grants.push("approve", "reject");
        if ({ 2: "3", 4: "4", 6: "5", 8: "68" }[index]?.includes(m.slice(-1)))
          grants.push("approve", "reject", "cancel");
        if (
          {
            2: "3",
            3: "3",
            4: "4",
            5: "4",
            6: "5",
            7: "5",
            8: "68",
            9: "6",
            10: "7",
            11: "9",
          }[index]?.includes(m.slice(-1))
        )
          grants.push("create", "submit", "update");
        if (
          [4, 5].includes(index) &&
          ["purchase-orders", "purchase-receipts", "deliveries"].includes(key)
        )
          grants.push("create");
        if ([4, 5].includes(index) && key === "inventory") grants.push("print");
        if (
          ([4, 5, 10].includes(index) && key === "sales-orders") ||
          (index === 12 && key === "deliveries") ||
          ([6, 7].includes(index) && m === "M05") ||
          (index === 11 && m === "M09")
        )
          grants.push("confirm");
        if (
          (index === 10 && key === "quotations") ||
          ([2, 3].includes(index) && key === "offers")
        )
          grants.push("confirm");
        if (index === 8 && key === "deliveries") grants.push("approve");
        if (index === 4 && key === "purchase-receipts") grants.push("cancel");
        if (index === 8 && ["controls", "equipment"].includes(key))
          grants.push("create", "update");
        if (
          (index === 10 && key === "customers") ||
          ([2, 3].includes(index) && key === "suppliers") ||
          (index === 6 && key === "products") ||
          (index === 4 && ["locations", "warehouses"].includes(key))
        )
          grants.push("create", "update");
      }
      for (let a of new Set(grants)) rows.push([role_id, key + "." + a]);
    }
    await c.q("INSERT INTO role_permissions VALUES ?", rows);
  }
  const make = (k, b) => save(c, users[0], k, b),
    act = (k, id, a, b = {}, u = 0) => action(c, users[u], k, id, a, b);
  const approve = async (k, id) => {
    await act(k, id, "submit");
    await act(k, id, "approve", {}, k === "boms" ? 6 : 2);
  };
  const cat = (k, code, name, attrs = {}) => make(k, { code, name, ...attrs });
  const kg = await cat("units", "KG", "Kilôgam", { dimension: "MASS" }),
    pack = await cat("units", "GOI", "Gói", { dimension: "COUNT" }),
    piece = await cat("units", "CAI", "Cái", { dimension: "COUNT" });
  const cats = [];
  for (let n of ["Nguyên liệu", "Bao bì", "Thành phẩm"])
    cats.push(await cat("categories", "NH" + cats.length, n, { group: n }));
  let products = [],
    suppliers = [],
    customers = [],
    locations = [];
  const storage = "Mát 0–5°C";
  for (let [
    j,
    name,
  ] of "Thịt heo|Thịt bò|Thịt gà|Cá hồi|Tôm|Cà rốt|Rau cải|Nấm|Gia vị|Bí đỏ|Khay nhựa|Túi hút chân không|Màng bọc|Tem nhãn|Thùng carton|Thịt heo sơ chế 500g|Thịt bò thái lát 300g|Ức gà đóng gói 500g|Cá hồi phi lê 250g|Rau củ hỗn hợp 500g"
    .split("|")
    .entries()) {
    let g = j < 10 ? 0 : j < 15 ? 1 : 2;
    products.push(
      await cat("products", "SP" + String(j + 1).padStart(3, "0"), name, {
        kg: g === 0 ? 1 : g === 1 ? 0 : [0.5, 0.3, 0.5, 0.25, 0.5][j - 15],
        category_id: cats[g],
        unit_id: [kg, piece, pack][g],
        life: 10,
        storage,
      }),
    );
  }
  for (let name of [
    "Kho nguyên liệu",
    "Kho lạnh",
    "Kho đông",
    "Kho bao bì",
    "Kho thành phẩm",
    "Kho cách ly",
    "Khu vực chờ tiêu hủy",
  ]) {
    const warehouse_id = await cat("warehouses", "K" + locations.length, name, {
      address: "Thủ Đức",
    });
    for (let zone of ["PENDING", "PASS", "QUARANTINE"])
      locations.push(
        await cat(
          "locations",
          "VT" + locations.length,
          name +
            " · " +
            { PENDING: "Chờ kiểm", PASS: "Đạt", QUARANTINE: "Cách ly" }[zone],
          { zone, warehouse_id, storage },
        ),
      );
  }
  for (let [j, n] of [
    "An Phú",
    "Đà Lạt Xanh",
    "Hải Nam",
    "Bình Minh",
    "Phú Thọ",
    "An Khang",
    "Sông Hồng",
    "Hòa Bình",
    "Minh Tâm",
    "Việt An",
  ].entries()) {
    const info = { address: "TP. Hồ Chí Minh", contact: "090000000" + j };
    if (j < 5)
      suppliers.push(await cat("suppliers", "NCC" + j, "Nông sản " + n, info));
    customers.push(await cat("customers", "KH" + j, "Cửa hàng " + n, info));
  }
  let boms = [];
  for (let j = 0; j < 5; j++) {
    let bom = await make("boms", {
      product_id: products[15 + j],
      qty: 150,
      version: "V1",
      due: date(-10),
      valid: date(365),
      tolerance: 15,
      items: [
        {
          product_id: products[j === 4 ? 5 : j],
          qty: [80, 48, 80, 40, 80][j],
          price: 0,
        },
      ],
    });
    await approve("boms", bom);
    boms.push(bom);
  }
  await require("./extension-roles")(c);
  if (test) return { products, suppliers, customers, locations, boms, users };
  async function qc(lid) {
    const { id } = await c.one(
      "SELECT d.id FROM documents d JOIN items i ON d.id=i.doc_id WHERE d.kind='quality-inspections' AND i.lot_id=?",
      lid,
    );
    await act(
      "quality-inspections",
      id,
      "submit",
      { measurements: [3], verdict: "PASS", evidence: "Đo tại kho" },
      9,
    );
    await act("quality-inspections", id, "approve", {}, 8);
  }
  for (let j = 0; j < 10; j++) {
    let product_id = products[j],
      po = await make("purchase-orders", {
        supplier_id: suppliers[j % 5],
        due: today(),
        items: [{ product_id, qty: 120, price: 30000 + j * 5000 }],
      });
    await approve("purchase-orders", po);
    for (let n = 0; n < 2; n++) {
      let code = "NL-" + (j + 1) + "-" + (n + 1);
      await act("purchase-orders", po, "receive", {
        product_id,
        qty: 60,
        code,
        vendor_lot: code,
        location_id: locations[0],
        made: today(),
        expiry: date(5 + n * 5 + (j % 4)),
        temperature: 3,
        evidence: "Phiếu cân " + code,
      });
      if (j < 8)
        await qc((await c.one("SELECT id FROM lots WHERE code=?", code)).id);
    }
  }
  for (let [j, bom_id] of boms.entries()) {
    let mo = await make("manufacturing-orders", {
      bom_id,
      qty: 150,
      due: today(),
    });
    for (let a of ["confirm", "reserve", "consume"])
      await act("manufacturing-orders", mo, a);
    let code = "TP-0" + (j + 1);
    await act("manufacturing-orders", mo, "complete", {
      code,
      qty: 150,
      location_id: locations[12],
      made: today(),
      expiry: date(5 + j),
    });
    let lid = (await c.one("SELECT id FROM lots WHERE code=?", code)).id;
    await qc(lid);
    for (let t = 0; t < 2; t++) {
      let qty = 20 + j * 4 + t * 5,
        price = 45000 + j * 7000,
        so = await make("sales-orders", {
          customer_id: customers[j * 2 + t],
          due: today(),
          min_days: 1,
          items: [{ product_id: products[15 + j], qty, price }],
        });
      await act("sales-orders", so, "confirm");
      if (j === 4) continue;
      await act("sales-orders", so, "reserve");
      let ship = await act("sales-orders", so, "ship", {
        lot_id: lid,
        qty,
        vehicle: "Xe lạnh",
        temperature: 3,
      });
      await act("deliveries", ship, "deliver", {
        counted: qty,
        evidence: "Biên nhận",
        temperature: 3,
      });
      let inv = await make("invoices", {
        source_id: ship,
        amount: qty * price,
        due: date(15),
      });
      await act("invoices", inv, "confirm");
      if (t)
        await act("invoices", inv, "pay", {
          amount: qty * price,
          note: "Chuyển khoản",
        });
    }
  }
}
if (require.main === module)
  (process.argv[2] === "seed" ? db.tx((c) => seed(c)) : migrate())
    .then(() => console.log("OK", db.database))
    .catch((e) => {
      console.error(
        e.code || e.message,
        e.sqlMessage || "",
        e.stack.split("\n").filter((l) => l.includes("setup.js")),
      );
      process.exitCode = 1;
    })
    .finally(() => db.pool.end());
module.exports = { migrate, seed, date, accounts };
