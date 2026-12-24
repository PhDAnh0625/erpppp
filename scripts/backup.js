const { pool, database } = require("../backend/src/repositories/db"),
  fs = require("fs"),
  crypto = require("crypto"),
  mysql = require("mysql2/promise");
const tables = [
  "roles",
  "role_permissions",
  "users",
  "catalog",
  "role_warehouses",
  "warehouse_limits",
  "documents",
  "items",
  "lots",
  "allocations",
  "movements",
  "genealogy",
  "audit_logs",
  "requests",
  "payment_allocations",
  "employee_accounts",
  "staff_slots",
  "fund_entries",
  "batch_charges",
  "file_versions",
  "file_links",
  "file_alerts",
  "extension_refs",
  "migrations",
];
const env = process.env;
async function run(file) {
  if (!env.BACKUP_KEY || env.BACKUP_KEY.length < 32)
    throw Error("Thiếu BACKUP_KEY");
  if (database === "fresh_erp_test")
    throw Error("Không chạy từ database kiểm thử");
  const key = crypto.createHash("sha256").update(env.BACKUP_KEY).digest();
  const folder = ".local/backups";
  fs.mkdirSync(folder, { recursive: true });

  if (!file) {
    const c = await pool.getConnection();
    const rows = {};
    try {
      await c.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");
      await c.query("START TRANSACTION WITH CONSISTENT SNAPSHOT");
      const existing = new Set(
        (await c.query("SHOW TABLES"))[0].map((r) => Object.values(r)[0]),
      );
      for (const t of tables)
        if (
          existing.has(t) ||
          !tables.slice(tables.indexOf("employee_accounts"), -1).includes(t)
        )
          rows[t] = (await c.query("SELECT * FROM ??", [t]))[0];
      await c.commit();
    } finally {
      await c.rollback();
      c.release();
    }
    const iv = crypto.randomBytes(12),
      cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const body = Buffer.concat([
      cipher.update(JSON.stringify(rows)),
      cipher.final(),
    ]);
    file = folder + "/" + Date.now() + ".bak";
    fs.writeFileSync(file, Buffer.concat([iv, cipher.getAuthTag(), body]), {
      flag: "wx",
    });
    console.log("Đã sao lưu", file);
  }
  const buf = fs.readFileSync(file),
    dec = crypto.createDecipheriv("aes-256-gcm", key, buf.subarray(0, 12));
  dec.setAuthTag(buf.subarray(12, 28));
  const copy = JSON.parse(
    Buffer.concat([dec.update(buf.subarray(28)), dec.final()]).toString(),
  );
  const pub =
    env.DB_PUBLIC_KEY ||
    (env.DB_PORT === "33316" ? ".local/data/public_key.pem" : null);
  const c = await mysql.createConnection({
    host: env.DB_HOST,
    port: Number(env.DB_PORT),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: "fresh_erp_test",
    serverPublicKey: pub ? fs.readFileSync(pub, "utf8") : undefined,
    decimalNumbers: true,
    dateStrings: true,
  });
  try {
    for (const t of tables) {
      if (
        !copy[t] &&
        [
          "employee_accounts",
          "staff_slots",
          "fund_entries",
          "batch_charges",
          "file_versions",
          "file_links",
          "file_alerts",
          "extension_refs",
          "payment_allocations",
          "warehouse_limits",
        ].includes(t)
      )
        continue;
      await c.query("CREATE TEMPORARY TABLE ?? LIKE ??.??", [
        "restore_" + t,
        database,
        t,
      ]);
      for (const record of copy[t]) {
        for (let [k, v] of Object.entries(record))
          if (v && typeof v === "object") record[k] = JSON.stringify(v);
        await c.query("INSERT INTO ?? SET ?", ["restore_" + t, record]);
      }
      const [count] = await c.query("SELECT COUNT(*) n FROM ??", [
        "restore_" + t,
      ]);
      if (count[0].n !== copy[t].length) throw Error("Sai số dòng " + t);
    }
    const [diff] = await c.query(
      "SELECT l.id FROM restore_lots l LEFT JOIN restore_movements m ON l.id=m.lot_id GROUP BY l.id HAVING MAX(l.qty)<>COALESCE(SUM(m.qty),0)",
    );
    if (diff.length) throw Error("Sai sổ kho");
    console.log(
      "Phục hồi thử thành công",
      Object.keys(copy).length,
      "bảng,",
      copy.documents.length,
      "chứng từ,",
      copy.lots.length,
      "lô",
    );
  } finally {
    await c.end();
  }
  return {
    file,
    documents: copy.documents.length,
    lots: copy.lots.length,
    tables: Object.keys(copy).length,
  };
}
module.exports = { run };
if (require.main === module)
  run(process.argv[2])
    .catch((e) => {
      console.error(e.code || e.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
