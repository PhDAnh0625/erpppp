const jwt = require("jsonwebtoken"),
  bcrypt = require("bcrypt"),
  { randomUUID, createHash } = require("crypto");
const db = require("../repositories/db"),
  { check, z } = require("../validators/input");
const env = process.env,
  hash = (s) => createHash("sha256").update(s).digest("hex");
for (let key of ["JWT_SECRET", "JWT_REFRESH_SECRET"])
  check(env[key]?.length >= 32, "Thiếu " + key, 500);
check(env.JWT_SECRET !== env.JWT_REFRESH_SECRET, "Cần hai khóa riêng", 500);
const cookie = {
  httpOnly: true,
  sameSite: "strict",
  secure: env.NODE_ENV === "production",
  path: "/api/v1/auth",
};
const ok = (res, data, meta = {}) =>
  res.json({ success: true, message: "Thao tác thành công", data, meta });
async function current(c, sid) {
  const u = await c.one(
    "SELECT u.id,u.username,u.name,u.role_id,r.name role,s.id sid FROM users u JOIN roles r ON u.role_id=r.id JOIN sessions s ON s.user_id=u.id WHERE s.id=? AND s.expires>NOW() AND u.active=1",
    sid,
  );
  check(u, "Phiên đã hết hạn", 401);
  u.permissions = (
    await c.q(
      "SELECT permission FROM role_permissions WHERE role_id=?",
      u.role_id,
    )
  ).map((r) => r.permission);
  u.warehouses = (
    await c.q(
      "SELECT warehouse_id FROM role_warehouses WHERE role_id=?",
      u.role_id,
    )
  ).map((r) => r.warehouse_id);
  u.limits = Object.fromEntries(
    (
      await c.q(
        "SELECT warehouse_id,approval_limit FROM warehouse_limits WHERE role_id=?",
        u.role_id,
      )
    ).map((r) => [r.warehouse_id, r.approval_limit]),
  );
  const employee = await c.one(
    "SELECT a.employee_id,e.attrs->>'$.department_id' dept FROM employee_accounts a JOIN catalog e ON e.id=a.employee_id WHERE a.user_id=?",
    u.id,
  );
  if (employee) {
    u.employee_id = employee.employee_id;
    u.department_id = Number(employee.dept);
  }
  return u;
}
function verify(token, key) {
  try {
    return jwt.verify(token, key, { algorithms: ["HS256"] }).sid;
  } catch {
    check(false, "Phiên không hợp lệ", 401);
  }
}
async function auth(req, res, next) {
  req.user = await current(
    db,
    verify(req.headers.authorization?.split(" ")[1], env.JWT_SECRET),
  );
  next();
}
function install(api) {
  api.post(
    "/auth/login",
    require("express-rate-limit").rateLimit({
      windowMs: 60000,
      limit: 20,
      message: {
        success: false,
        message: "Hãy thử lại sau một phút",
        errors: [],
      },
    }),
  );
  for (let op of ["login", "refresh", "logout"])
    api.post("/auth/" + op, async (req, res) => {
      check(req.get("X-FreshERP") === "1", "Thiếu tiêu đề xác nhận", 403);
      const result = await db.tx(async (c) => {
        let sid, uid;
        if (op === "login") {
          const b = z
            .strictObject({
              username: z.string().max(64),
              password: z.string().max(100),
            })
            .parse(req.body);
          let u = await c.one(
            "SELECT * FROM users WHERE username=? AND active=1 FOR UPDATE",
            b.username,
          );
          check(
            u && (await bcrypt.compare(b.password, u.password_hash)),
            "Tài khoản hoặc mật khẩu không hợp lệ",
            401,
          );
          sid = randomUUID();
          uid = u.id;
        } else {
          sid = verify(req.cookies.refresh, env.JWT_REFRESH_SECRET);
          const s = await c.one(
            "SELECT * FROM sessions WHERE id=? AND expires>NOW() FOR UPDATE",
            sid,
          );
          check(
            s && s.token_hash === hash(req.cookies.refresh),
            "Phiên không hợp lệ",
            401,
          );
          uid = s.user_id;
        }
        if (op !== "refresh")
          await c.add("audit_logs", {
            user_id: uid,
            resource: "auth",
            entity_id: uid,
            action: op,
          });
        if (op === "logout") {
          await c.q("DELETE FROM sessions WHERE id=?", sid);
          return null;
        }
        const refresh = jwt.sign(
          { sid, jti: randomUUID() },
          env.JWT_REFRESH_SECRET,
          { expiresIn: "7d" },
        );
        await c.q(
          "INSERT INTO sessions VALUES (?,?,?,DATE_ADD(NOW(),INTERVAL 7 DAY)) ON DUPLICATE KEY UPDATE token_hash=?,expires=DATE_ADD(NOW(),INTERVAL 7 DAY)",
          sid,
          uid,
          hash(refresh),
          hash(refresh),
        );
        return {
          refresh,
          token: jwt.sign({ sid }, env.JWT_SECRET, { expiresIn: "15m" }),
          user: await current(c, sid),
        };
      });
      if (!result) {
        res.clearCookie("refresh", cookie);
        return ok(res, {});
      }
      const { refresh, ...data } = result;
      res.cookie("refresh", refresh, { ...cookie, maxAge: 604800000 });
      ok(res, data);
    });
  api.use(auth);
  api.post("/auth/profile", async (req, res) => {
    const b = z
      .strictObject({
        name: z.string().trim().min(1).max(120),
        current: z.string(),
        username: z
          .string()
          .regex(/^[a-zA-Z0-9_.-]{3,64}$/)
          .optional(),
        password: z.string().min(10).max(70).optional(),
      })
      .parse(req.body);
    await db.tx(async (c) => {
      const u = await c.one(
        "SELECT * FROM users WHERE id=? FOR UPDATE",
        req.user.id,
      );
      check(
        await bcrypt.compare(b.current, u.password_hash),
        "Mật khẩu hiện tại không đúng",
        403,
      );
      const renamed = b.username && b.username !== u.username;
      if (renamed)
        check(
          req.user.permissions.includes("users.update"),
          "Không có quyền đổi tên đăng nhập",
          403,
        );
      await c.edit("users", u.id, {
        name: b.name,
        ...(renamed ? { username: b.username } : {}),
        ...(b.password
          ? { password_hash: await bcrypt.hash(b.password, 11) }
          : {}),
      });
      if (b.password || renamed)
        await c.q("DELETE FROM sessions WHERE user_id=?", u.id);
      await c.add("audit_logs", {
        user_id: u.id,
        resource: "users",
        entity_id: u.id,
        action: "profile",
        ...(renamed
          ? {
              previous_data: JSON.stringify({ username: u.username }),
              new_data: JSON.stringify({ username: b.username }),
            }
          : {}),
      });
    });
    ok(res, {});
  });
}
module.exports = { install, ok, hash };
