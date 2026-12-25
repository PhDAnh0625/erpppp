const { check } = require("../validators/input");

const referenceFields = {
  categories: ["category_id"],
  products: ["product_id", "byproduct_id"],
  units: ["unit_id", "from_id"],
  conversions: ["conversion_id"],
  suppliers: ["supplier_id"],
  customers: ["customer_id"],
  warehouses: ["warehouse_id"],
  locations: ["location_id"],
  equipment: ["equipment_id"],
  DM01: ["org_id", "parent_id"],
  departments: ["department_id", "parent_id"],
  positions: ["position_id"],
  DM31: ["line_id"],
  DM33: ["shift_id"],
  "leave-types": ["leave_type_id"],
  "cash-accounts": ["fund_id", "destination_id"],
  DM48: ["category_id"],
  "document-categories": ["document_type_id"],
};
const linkedMessage =
  "Mục này có dữ liệu liên kết. Hãy chọn Ngừng sử dụng để giữ lịch sử.";

async function checkCatalogLinks(c, row) {
  const { id, kind } = row;
  check(
    !(await c.one(
      "SELECT 1 FROM file_links WHERE resource=? AND target_id=? LIMIT 1",
      kind,
      id,
    )),
    linkedMessage,
  );
  check(
    !(await c.one(
      "SELECT 1 FROM documents WHERE kind='certificates' AND attrs->>'$.resource'=? AND attrs->>'$.target_id'=? LIMIT 1",
      kind,
      String(id),
    )),
    linkedMessage,
  );
  const fields = referenceFields[kind] || [];
  if (fields.length) {
    const paths = fields.map((field) => "$**." + field);
    for (const table of ["catalog", "documents"]) {
      const used = await c.one(
        "SELECT 1 FROM ?? WHERE " +
          (table === "catalog" ? "id<>? AND " : "") +
          "(JSON_CONTAINS(JSON_EXTRACT(attrs," +
          paths.map(() => "?").join(",") +
          "), CAST(? AS JSON)) OR " +
          "JSON_CONTAINS(JSON_EXTRACT(attrs," +
          paths.map(() => "?").join(",") +
          "), CAST(? AS JSON))) LIMIT 1",
        table,
        ...(table === "catalog" ? [id] : []),
        ...paths,
        String(id),
        ...paths,
        JSON.stringify(String(id)),
      );
      check(!used, linkedMessage);
    }
  }
  if (kind === "DM31")
    check(
      !(await c.one(
        "SELECT 1 FROM documents WHERE kind='schedules' AND attrs->>'$.line' IN (?) LIMIT 1",
        [row.code, row.name],
      )),
      linkedMessage,
    );
  if (kind === "step-rules")
    check(
      !(await c.one(
        "SELECT 1 FROM documents WHERE kind='production-assignments' AND attrs->>'$.step'=? LIMIT 1",
        row.name,
      )),
      linkedMessage,
    );
}

async function restoreLegacyCatalog(c, row) {
  const x = row.attrs;
  const dependencies = [
    ...new Set(
      [
        row.parent_id,
        row.unit_id,
        x.from_id,
        x.supplier_id,
        x.customer_id,
        x.conversion_id,
      ].filter(Boolean),
    ),
  ];
  if (dependencies.length) {
    const active = await c.q(
      "SELECT id FROM catalog WHERE id IN (?) AND active=1 FOR SHARE",
      dependencies,
    );
    check(
      active.length === dependencies.length,
      "Cần kích hoạt lại các danh mục liên quan trước.",
    );
  }
  await c.edit("catalog", row.id, { active: 1 });
}

module.exports = { checkCatalogLinks, restoreLegacyCatalog, linkedMessage };
