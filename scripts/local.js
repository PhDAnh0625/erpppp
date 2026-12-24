const fs = require("fs"),
  path = require("path"),
  { spawnSync, spawn } = require("child_process"),
  random = () => require("crypto").randomBytes(32).toString("hex");
const bin = "C:/Program Files/MySQL/MySQL Server 8.0/bin/mysqld.exe",
  dir = path.resolve(".local"),
  data = dir + "/data",
  init = dir + "/init.sql";
fs.mkdirSync(dir, { recursive: true });
const args = [
  "--no-defaults",
  "--datadir=" + data,
  "--mysqlx=OFF",
  "--bind-address=127.0.0.1",
  "--port=33316",
  "--secure-file-priv=NULL",
  "--default-time-zone=+07:00",
];
if (!fs.existsSync(data)) {
  if (fs.existsSync(".env")) throw Error("Đã có .env");
  let password = random();
  fs.writeFileSync(
    ".env",
    fs
      .readFileSync(".env.example", "utf8")
      .replace("3306", "33316")
      .replace("localhost", "127.0.0.1")
      .replace("DB_PASSWORD=", "DB_PASSWORD=" + password)
      .replace(/SECRET=/g, () => "SECRET=" + random())
      .replace("BACKUP_KEY=", "BACKUP_KEY=" + random())
      .replace("DEMO_PASSWORD=", "DEMO_PASSWORD=" + random().slice(0, 16)),
    { flag: "wx" },
  );
  fs.writeFileSync(
    init,
    [
      "ALTER USER 'root'@'localhost' IDENTIFIED BY '" + random() + "';",
      "CREATE USER 'fresh_erp_app'@'localhost' IDENTIFIED BY '" +
        password +
        "';",
      ...["fresh_erp", "fresh_erp_test"].flatMap((name) => [
        "CREATE DATABASE " + name + " CHARACTER SET utf8mb4;",
        "GRANT ALL ON " + name + ".* TO 'fresh_erp_app'@'localhost';",
      ]),
    ].join("\n"),
  );
  if (
    spawnSync(bin, [...args, "--initialize-insecure", "--console"], {
      stdio: "inherit",
    }).status !== 0
  )
    throw Error("Khởi tạo MySQL thất bại");
}
if (fs.existsSync(init)) args.push("--init-file=" + init);
const proc = spawn(bin, [...args, "--console"], {
  stdio: "inherit",
  windowsHide: true,
});
if (fs.existsSync(init)) {
  const watch = setInterval(async () => {
    try {
      const config = require("dotenv").parse(fs.readFileSync(".env"));
      const c = await require("mysql2/promise").createConnection({
        host: "127.0.0.1",
        port: 33316,
        user: config.DB_USER,
        password: config.DB_PASSWORD,
        database: config.DB_NAME,
        serverPublicKey: fs.readFileSync(data + "/public_key.pem", "utf8"),
      });
      await c.end();
      clearInterval(watch);
      fs.writeFileSync(init, "");
      fs.renameSync(init, dir + "/initialized.sql");
    } catch {}
  }, 1500);
}
proc.on("exit", (code) => process.exit(code || 0));
