const app = require("./app"),
  db = require("./repositories/db");
const port = process.env.PORT || 3000;
async function expire() {
  await db.tx(async (c) => {
    const ids = await c.q(
      "SELECT id FROM lots WHERE expiry<=CURDATE() AND status='PASS' FOR UPDATE",
    );
    await require("./services/stock")
      .stock(c, {})
      .block(
        ids.map((r) => r.id),
        "EXPIRED",
      );
    await require("./extension/files").scan(c);
    await c.q("DELETE FROM sessions WHERE expires<NOW()");
  });
}
expire()
  .then(() => {
    app.listen(Number(port), "127.0.0.1", () =>
      console.log("Phần mềm quản lý doanh nghiệp http://localhost:" + port),
    );
    require("./services/scheduler").start();
    setInterval(
      () => expire().catch((e) => console.error(e.code)),
      60000,
    ).unref();
  })
  .catch((e) => {
    console.error("MySQL", e.code);
    process.exitCode = 1;
    db.pool.end();
  });
