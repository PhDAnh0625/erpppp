const db = require("../repositories/db");
const { run } = require("../../../scripts/backup");
const { today } = require("./stock");
const env = process.env;
function config() {
  const time = env.BACKUP_TIME || "02:00";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    throw Error("BACKUP_TIME phải ở dạng HH:mm");
  return {
    time,
    enabled: env.BACKUP_ENABLED !== "false" && env.NODE_ENV !== "test",
    zone: "Asia/Ho_Chi_Minh",
  };
}
async function execute({
  manual = false,
  userId,
  day = today(),
  backup = run,
} = {}) {
  const c = await db.pool.getConnection();
  const lock = "backup:" + db.database;
  let held = false;
  try {
    const [rows] = await c.query("SELECT GET_LOCK(?,0) acquired", [lock]);
    held = rows[0].acquired === 1;
    if (!held) return { skipped: true };
    if (
      !manual &&
      (await db.one(
        "SELECT id FROM documents WHERE kind='backups' AND due=? AND attrs->>'$.automatic'='true' AND status='COMPLETED'",
        day,
      ))
    )
      return { skipped: true };
    const actor =
      userId ||
      (
        await db.one(
          "SELECT id FROM users WHERE active AND username IN ('admin','admin.erp') ORDER BY username='admin.erp' DESC LIMIT 1",
        )
      )?.id;
    if (!actor) throw Error("Thiếu tài khoản ghi nhật ký");
    const attrs = {
      automatic: !manual,
      name: manual ? "Sao lưu theo yêu cầu" : "Sao lưu tự động",
      due: day,
    };
    const id = await db.add("documents", {
      kind: "backups",
      status: "RUNNING",
      due: day,
      created_by: actor,
      attrs: JSON.stringify(attrs),
    });
    try {
      const result = await backup();
      await db.edit("documents", id, {
        status: "COMPLETED",
        attrs: JSON.stringify({
          ...attrs,
          ...result,
          verdict: "PASS",
          evidence: "Đã phục hồi thử và đối chiếu sổ kho",
        }),
      });
      return { id, ...result };
    } catch (e) {
      await db.edit("documents", id, {
        status: "FAILED",
        attrs: JSON.stringify({
          ...attrs,
          verdict: "FAIL",
          evidence: e.code || "Không thể sao lưu hoặc phục hồi thử",
        }),
      });
      throw e;
    }
  } finally {
    try {
      if (held) await c.query("SELECT RELEASE_LOCK(?)", [lock]);
    } finally {
      c.release();
    }
  }
}
function start() {
  const { time, enabled } = config();
  if (!enabled) return;
  let completed = "",
    next = 0;
  async function tick() {
    let day = today();
    if (
      day === completed ||
      Date.now() < next ||
      new Date(Date.now() + 25200000).toISOString().slice(11, 16) < time
    )
      return;
    next = Date.now() + 900000;
    try {
      const result = await execute({ day });
      if (
        !result.skipped ||
        (await db.one(
          "SELECT id FROM documents WHERE kind='backups' AND due=? AND attrs->>'$.automatic'='true' AND status='COMPLETED'",
          day,
        ))
      )
        completed = day;
    } catch (e) {
      console.error("Sao lưu thất bại", e.code || e.name);
    }
  }
  tick();
  setInterval(tick, 60000).unref();
}
module.exports = { config, execute, start };
