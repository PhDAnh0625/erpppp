require("dotenv").config({ quiet: true });
const fs = require("fs"),
  env = process.env;
process.env.TZ = "Asia/Ho_Chi_Minh";
const database = env.NODE_ENV === "test" ? "fresh_erp_test" : env.DB_NAME;
const key =
  env.DB_PUBLIC_KEY ||
  (env.DB_PORT === "33316" ? ".local/data/public_key.pem" : null);
const pool = require("mysql2/promise").createPool({
  host: env.DB_HOST,
  port: Number(env.DB_PORT),
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database,
  serverPublicKey: key ? fs.readFileSync(key, "utf8") : undefined,
  dateStrings: true,
  decimalNumbers: true,
  connectionLimit: 10,
  charset: "utf8mb4",
});
function repo(c) {
  const q = async (sql, ...params) => (await c.query(sql, params))[0];
  const one = async (...a) => (await q(...a))[0];
  const add = async (table, row) =>
    (await q("INSERT INTO ?? SET ?", table, row)).insertId;
  const edit = (table, id, row) =>
    q("UPDATE ?? SET ? WHERE id=?", table, row, id);
  return { q, one, add, edit };
}
async function tx(fn) {
  const c = await pool.getConnection();
  try {
    await c.query("SET time_zone='+07:00'");
    await c.query("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
    await c.beginTransaction();
    let result = await fn(repo(c));
    await c.commit();
    return result;
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
module.exports = { pool, tx, database, ...repo(pool) };
