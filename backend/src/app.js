const express = require("express"),
  app = express(),
  api = express.Router(),
  helmet = require("helmet"),
  db = require("./repositories/db");
const { join } = require("node:path");
const { root } = require("./config");
const { ok, install } = require("./middlewares/auth");
const swagger = require("swagger-ui-express");
app.disable("x-powered-by");
if (process.env.RAILWAY_PROJECT_ID) app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": null,
        "img-src": ["'self'", "data:", "blob:"],
        "frame-src": ["'self'", "blob:"],
      },
    },
    strictTransportSecurity: process.env.NODE_ENV === "production",
  }),
);
app.use(
  require("cors")({ origin: false }),
  (req, res, next) =>
    express.json({
      limit: req.path.startsWith("/api/v1/documents")
        ? Math.ceil(Number(process.env.UPLOAD_MB || 10) * 1048576 * 1.4) + 65536
        : 262144,
    })(req, res, next),
  require("cookie-parser")(),
);
api.get("/health", async (req, res) => {
  await db.one("SELECT 1");
  ok(res, { database: "MySQL", status: "ok" });
});
install(api);
require("./controllers/resources").install(api);
app.use("/api/v1", api);
const spec = require("./openapi");
app.get("/openapi.json", (req, res) => res.json(spec));
app.use("/api-docs", swagger.serve, swagger.setup(spec));
for (let [key, path] of Object.entries({
  bootstrap: "bootstrap/dist",
  icons: "bootstrap-icons/font",
  chart: "chart.js/dist",
  inter: "@fontsource/inter",
}))
  app.use("/vendor/" + key, express.static(join(root, "node_modules", path)));
app.get("/login.html", (req, res) => res.redirect("/"));
app.use(express.static(join(root, "frontend")));
app.use((req, res) =>
  res
    .status(404)
    .json({ success: false, message: "Không tìm thấy", errors: [] }),
);
app.use((e, req, res, next) => {
  let invalid = e.name === "ZodError",
    conflict = [
      "ER_DUP_ENTRY",
      "ER_LOCK_DEADLOCK",
      "ER_CHECK_CONSTRAINT_VIOLATED",
      "ER_DATA_TOO_LONG",
      "ER_NO_REFERENCED_ROW_2",
      "ER_WARN_DATA_OUT_OF_RANGE",
    ].includes(e.code);
  const status = invalid ? 400 : conflict ? 409 : e.status || 500;
  if (status >= 500 && process.env.NODE_ENV !== "production")
    console.error(
      e.code || e.name,
      e.stack
        ?.split("\n")
        .filter((l) => l.includes("backend"))
        .slice(0, 4),
    );
  res.status(status).json({
    success: false,
    message: invalid
      ? "Dữ liệu không hợp lệ"
      : conflict
        ? "Trùng dữ liệu hoặc vi phạm ràng buộc"
        : status >= 500
          ? "Không thể xử lý yêu cầu"
          : e.message,
    errors: invalid
      ? e.issues.map(({ path, message }) => ({ path, message }))
      : [],
  });
});
module.exports = app;
