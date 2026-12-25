const bcrypt = require("bcrypt");
const db = require("../backend/src/repositories/db");
const { defs, rights } = require("../backend/src/definitions");
const { check } = require("../backend/src/validators/input");
const { migrate } = require("./setup");

async function bootstrapAdmin(c, password) {
  const existing = await c.one("SELECT id FROM users LIMIT 1");
  if (existing) return false;
  check(
    typeof password === "string" &&
      password.length >= 14 &&
      Buffer.byteLength(password, "utf8") <= 72,
    "Cơ sở dữ liệu chưa có tài khoản. Hãy đặt ERP_ADMIN_PASSWORD dài ít nhất 14 ký tự và tối đa 72 byte UTF-8.",
  );
  const name = "Quản trị viên";
  await c.q("INSERT IGNORE INTO roles(name) VALUES (?)", name);
  const role = await c.one(
    "SELECT id FROM roles WHERE name=? FOR UPDATE",
    name,
  );
  // Khóa vai trò để hai lần khởi tạo đồng thời không ghi đè mật khẩu.
  if (await c.one("SELECT id FROM users LIMIT 1")) return false;
  const permissions = Object.keys(defs).flatMap((key) =>
    rights.map((right) => [role.id, key + "." + right]),
  );
  await c.q(
    "INSERT IGNORE INTO role_permissions(role_id,permission) VALUES ?",
    permissions,
  );
  await c.add("users", {
    username: "admin",
    name: "Quản trị hệ thống",
    role_id: role.id,
    password_hash: await bcrypt.hash(password, 12),
  });
  return true;
}

async function prepare() {
  check(
    process.env.NODE_ENV === "production",
    "Lệnh này chỉ dùng trong môi trường production.",
  );
  for (const key of ["DB_HOST", "DB_PORT", "DB_USER", "DB_PASSWORD", "DB_NAME"])
    check(process.env[key], "Thiếu biến " + key);
  check(
    !["fresh_erp", "fresh_erp_test"].includes(db.database) ||
      !["127.0.0.1", "localhost", "::1"].includes(process.env.DB_HOST),
    "Thiết lập DB_HOST để trỏ đến dịch vụ MySQL trên Railway.",
  );
  require("../backend/src/middlewares/auth");
  const lockConnection = await db.pool.getConnection();
  const lockName = "erp-deploy:" + db.database.slice(0, 52);
  try {
    const [rows] = await lockConnection.query(
      "SELECT GET_LOCK(?, 30) AS acquired",
      [lockName],
    );
    check(
      rows[0].acquired === 1,
      "Một tiến trình khác đang cập nhật cơ sở dữ liệu.",
    );
    await migrate();
    const created = await db.tx((c) =>
      bootstrapAdmin(c, process.env.ERP_ADMIN_PASSWORD),
    );
    console.log(
      created
        ? "Đã tạo tài khoản quản trị ban đầu."
        : "Đã cập nhật schema và giữ nguyên tài khoản hiện có.",
    );
  } finally {
    try {
      await lockConnection.query("SELECT RELEASE_LOCK(?)", [lockName]);
    } finally {
      lockConnection.release();
    }
  }
}

if (require.main === module)
  prepare()
    .catch((error) => {
      console.error(error.code || error.message);
      process.exitCode = 1;
    })
    .finally(() => db.pool.end());

module.exports = { bootstrapAdmin };
