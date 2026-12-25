const { databaseOptions } = require("../config");
const options = databaseOptions();
const { database } = options;
const pool = require("mysql2/promise").createPool({
  ...options,
  connectionLimit: 10,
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
