const path = require("node:path");
const fs = require("node:fs");
const root = path.resolve(__dirname, "../..");
require("dotenv").config({ path: path.join(root, ".env"), quiet: true });

const env = process.env;
env.TZ = "Asia/Ho_Chi_Minh";

function port(value, fallback, name) {
  const result = Number(value || fallback);
  if (!Number.isInteger(result) || result < 1 || result > 65535)
    throw new Error(name + " phải là số nguyên từ 1 đến 65535.");
  return result;
}

function databaseOptions(
  database = env.NODE_ENV === "test" ? "fresh_erp_test" : env.DB_NAME,
) {
  const railwayPrivateDatabase =
    Boolean(env.RAILWAY_PROJECT_ID) &&
    /\.railway\.internal\.?$/i.test(env.DB_HOST || "");
  const localDatabase = ["127.0.0.1", "localhost", "::1"].includes(env.DB_HOST);
  const bundledKey = path.join(root, ".local", "data", "public_key.pem");
  const localKey =
    localDatabase && env.DB_PORT === "33316" && fs.existsSync(bundledKey)
      ? bundledKey
      : null;
  const key = env.DB_PUBLIC_KEY
    ? path.resolve(root, env.DB_PUBLIC_KEY)
    : localKey;
  return {
    host: env.DB_HOST,
    port: port(env.DB_PORT, 3306, "DB_PORT"),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database,
    serverPublicKey: key ? fs.readFileSync(key, "utf8") : undefined,
    // Railway's private network already encrypts traffic between project services.
    allowPublicKeyRetrieval: railwayPrivateDatabase && !key,
    dateStrings: true,
    decimalNumbers: true,
    charset: "utf8mb4",
  };
}

function validateProduction() {
  for (const name of [
    "DB_HOST",
    "DB_PORT",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
  ]) {
    if (!env[name]) throw new Error("Thiếu biến " + name);
  }
  if (
    env.RAILWAY_PROJECT_ID &&
    ["127.0.0.1", "localhost", "::1"].includes(env.DB_HOST)
  )
    throw new Error("DB_HOST trên Railway phải trỏ đến dịch vụ MySQL nội bộ.");
  for (const name of ["JWT_SECRET", "JWT_REFRESH_SECRET"]) {
    if ((env[name]?.length ?? 0) < 32)
      throw new Error(name + " cần ít nhất 32 ký tự.");
  }
  if (env.JWT_SECRET === env.JWT_REFRESH_SECRET)
    throw new Error(
      "JWT_SECRET và JWT_REFRESH_SECRET phải có giá trị khác nhau.",
    );
  port(env.DB_PORT, 3306, "DB_PORT");
}

function httpOptions() {
  return {
    port: port(env.PORT, 3000, "PORT"),
    host:
      env.APP_HOST || (env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1"),
  };
}

module.exports = { root, databaseOptions, validateProduction, httpOptions };
