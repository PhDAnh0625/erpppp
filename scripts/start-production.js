process.env.NODE_ENV = "production";

try {
  const { validateProduction } = require("../backend/src/config");
  validateProduction();
  process.env.BACKUP_ENABLED ??= "false";
  require("../backend/src/server");
} catch (error) {
  console.error(error.code || error.message);
  process.exitCode = 1;
}
