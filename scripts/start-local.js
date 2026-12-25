const fs = require("node:fs");
const path = require("node:path");
const net = require("node:net");
const { spawn } = require("node:child_process");
const { setTimeout: wait } = require("node:timers/promises");
process.chdir(path.resolve(__dirname, ".."));
require("dotenv").config({ quiet: true });
const host = "127.0.0.1";
const port = Number(process.env.PORT || 3000);
const dbPort = Number(process.env.DB_PORT);
const url = "http://" + host + ":" + port;

function listening(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const finish = (ok) => {
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(1000);
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.once("connect", () => finish(true));
  });
}
async function healthy() {
  try {
    const r = await fetch(url + "/api/v1/health", {
      signal: AbortSignal.timeout(2000),
    });
    return r.ok && (await r.json()).data?.status === "ok";
  } catch {
    return false;
  }
}
async function launch(script, log, ready) {
  const file = path.join(".local", log);
  const fd = fs.openSync(file, "a");
  const child = spawn(process.execPath, [script], {
    stdio: ["ignore", fd, fd],
    detached: true,
    windowsHide: true,
  });
  fs.closeSync(fd);
  let failed = false;
  child.once("error", () => {
    failed = true;
  });
  child.unref();
  const end = Date.now() + 60000;
  while (Date.now() < end) {
    if (await ready()) return;
    if (failed || child.exitCode !== null) break;
    await wait(500);
  }
  throw Error("Không khởi động được " + script + ". Xem " + path.resolve(file));
}
async function main() {
  if (await healthy()) return;
  if (await listening(port))
    throw Error("Cổng " + port + " đang bận hoặc ERP chưa sẵn sàng.");
  if (
    !fs.existsSync(".env") ||
    process.env.NODE_ENV !== "development" ||
    ![host, "localhost"].includes(process.env.DB_HOST) ||
    dbPort !== 33316 ||
    !fs.existsSync(".local/data/mysql") ||
    fs.existsSync(".local/init.sql")
  )
    throw Error(
      "Cần cấu hình MySQL cục bộ đã khởi tạo. Kiểm tra .env và .local/data.",
    );
  if (!(await listening(dbPort))) {
    console.log("Đang khởi động MySQL...");
    await launch("scripts/local.js", "mysql-start.log", () =>
      listening(dbPort),
    );
  }
  console.log("Đang khởi động ERP...");
  await launch("backend/src/server.js", "erp-start.log", healthy);
}
main()
  .then(() => console.log("ERP đã sẵn sàng tại " + url))
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
