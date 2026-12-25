const app = require("./app"),
  db = require("./repositories/db");
const port = Number(process.env.PORT || 3000);
const host = process.env.APP_HOST || "127.0.0.1";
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
    const server = app.listen(port, host, () => {
      console.log("Phần mềm quản lý doanh nghiệp http://" + host + ":" + port);
      require("./services/scheduler").start();
      setInterval(
        () => expire().catch((e) => console.error(e.code || e.message)),
        60000,
      ).unref();
    });
    server.on("error", (error) => {
      console.error("HTTP", error.code || error.message);
      process.exitCode = 1;
      db.pool.end();
    });
  })
  .catch((e) => {
    console.error("MySQL", e.code);
    process.exitCode = 1;
    db.pool.end();
  });
