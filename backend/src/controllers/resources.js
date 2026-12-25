const {
  scope,
  filter,
  selected,
  authorize,
  restrict,
} = require("../services/scope");
const scheduler = require("../services/scheduler");
const db = require("../repositories/db"),
  { check, parse, z } = require("../validators/input"),
  { ok, hash } = require("../middlewares/auth");
const {
  defs,
  allows,
  forms,
  rights,
  modules,
  permission,
} = require("../definitions");
const { save } = require("../services/create"),
  { action, recallLines } = require("../services/workflow"),
  { trace } = require("../services/stock");
const ext = require("../extension");
const {
  checkCatalogLinks,
  restoreLegacyCatalog,
  linkedMessage,
} = require("../services/catalog-lifecycle");
const fields = (k, a) =>
  k === "quality-inspections" && a === "submit"
    ? "measurements verdict evidence equipment_id?"
    : k === "deliveries" && a === "returns"
      ? "qty code note"
      : forms[a] || "";
const querySchema = z.object({
  module: z
    .string()
    .regex(/^M\d{2}$/)
    .optional(),
  group_by: z
    .enum([
      "day",
      "week",
      "month",
      "category",
      "product",
      "employee",
      "department",
      "shift",
      "batch",
      "step",
    ])
    .optional(),
  ...Object.fromEntries(
    "customer_id order_id employee_id department_id position_id document_type_id org_id category_id mo_id fund_id"
      .split(" ")
      .map((k) => [k, z.coerce.number().int().positive().optional()]),
  ),
  resource: z.string().max(80).optional(),
  warehouse_id: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(25),
  search: z.string().max(150).default(""),
  status: z.string().max(50).default(""),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  sort: z.enum(["asc", "desc"]).default("desc"),
});
function source(k) {
  const type = defs[k].type;
  if (type === "catalog")
    return [
      'SELECT *,IF(active,"ACTIVE","INACTIVE") status FROM catalog WHERE kind=?',
      k,
    ];
  if (type === "doc")
    return [
      'SELECT d.*,CONCAT(UPPER(LEFT(d.kind,3)),"-",LPAD(d.id,GREATEST(8,LENGTH(d.id)),"0")) code,c.name,u.name creator,v.name approver FROM documents d LEFT JOIN catalog c ON d.partner_id=c.id JOIN users u ON u.id=d.created_by LEFT JOIN users v ON v.id=d.approved_by WHERE d.kind=?',
      k,
    ];
  return [
    {
      users:
        "SELECT u.id,u.username,u.name,u.role_id,r.name role,u.active,u.created_at,IF(u.active,'ACTIVE','INACTIVE') status FROM users u JOIN roles r ON u.role_id=r.id",
      roles: "SELECT id,name,NOW() created_at,'ACTIVE' status FROM roles",
      "audit-logs":
        "SELECT a.*,u.username,a.action status FROM audit_logs a JOIN users u ON u.id=a.user_id",
      "stock-movements":
        "SELECT m.*,v.warehouse_id,l.code,v.name,v.unit,d.kind status FROM movements m JOIN lots l ON m.lot_id=l.id JOIN inventory v ON v.id=l.id JOIN documents d ON d.id=m.doc_id",
      "stock-reservations":
        "SELECT l.warehouse_id,i.id,i.doc_id,a.lot_id,a.qty,l.code,l.name,l.unit,l.created_at,l.status FROM allocations a JOIN items i ON i.id=a.item_id JOIN inventory l ON a.lot_id=l.id",
      reports:
        "SELECT id,kind,status,amount,created_at,attrs FROM documents WHERE kind IN ('recalls','manufacturing-orders','purchase-orders','sales-orders','quality-inspections','sales-returns')",
    }[k] || "SELECT * FROM inventory",
  ];
}
async function detail(c, k, id, lock = false, user = {}) {
  const [sql, ...args] = source(k);
  if (user.warehouses?.length) await authorize(c, user, k, id);
  const row = await c.one(
    "SELECT * FROM (" + sql + ") t WHERE id=?" + (lock ? " FOR UPDATE" : ""),
    ...args,
    id,
  );
  check(row, "Không tìm thấy dữ liệu", 404);
  if (user.warehouses?.length) {
    if (k === "locations") restrict(user.warehouses.includes(row.parent_id));
    if (k === "warehouses") restrict(user.warehouses.includes(row.id));
    if (row.warehouse_id) restrict(user.warehouses.includes(row.warehouse_id));
  }
  if (k === "roles")
    row.warehouses = (
      await c.q("SELECT warehouse_id FROM role_warehouses WHERE role_id=?", id)
    ).map((r) => r.warehouse_id);
  if (k === "roles")
    row.limits = await c.q(
      "SELECT warehouse_id,approval_limit FROM warehouse_limits WHERE role_id=?",
      id,
    );
  if (k === "roles")
    row.permissions = (
      await c.q("SELECT permission FROM role_permissions WHERE role_id=?", id)
    ).map((p) => p.permission);
  if (k === "audit-logs" && ext.resources[row.resource])
    restrict(allows(user, "audit-logs", "all"));
  if (defs[k].type === "doc") {
    row.items = await c.q(
      "SELECT i.*,p.name,u.code unit,l.code lot,i.qty-i.done remaining FROM items i JOIN catalog p ON p.id=i.product_id JOIN catalog u ON u.id=p.unit_id LEFT JOIN lots l ON l.id=i.lot_id WHERE doc_id=?",
      id,
    );
    if (k === "boms")
      for (const i of row.items)
        i.component_bom_id = row.attrs.components?.[i.product_id];
    row.allocations = await c.q(
      "SELECT a.*,l.code FROM allocations a JOIN items i ON i.id=a.item_id JOIN lots l ON l.id=a.lot_id WHERE i.doc_id=?",
      id,
    );
    row.history = await c.q(
      "SELECT action,a.created_at,u.name FROM audit_logs a JOIN users u ON u.id=a.user_id WHERE resource=? AND entity_id=? ORDER BY a.id",
      k,
      id,
    );
  }
  if (k === "invoices" || k === "payments") {
    row.settlements = await c.q(
      "SELECT a.*,d.created_at FROM payment_allocations a JOIN documents d ON d.id=a.payment_id WHERE ??=? ORDER BY payment_id",
      k === "invoices" ? "invoice_id" : "payment_id",
      id,
    );
    if (k === "invoices")
      row.balance = Number((row.amount - (row.attrs.paid || 0)).toFixed(2));
  }
  if (k === "manufacturing-orders" && row.status === "CONFIRMED")
    for (let item of row.items) {
      const free = await c.one(
        "SELECT COALESCE(SUM(available),0) qty FROM inventory WHERE product_id=? AND expiry>GREATEST(CURDATE(),?)" +
          (row.attrs.warehouse_id || user.warehouses?.length
            ? " AND warehouse_id IN (?)"
            : ""),
        item.product_id,
        row.due,
        row.attrs.warehouse_id ? [row.attrs.warehouse_id] : user.warehouses,
      );
      item.shortage = Math.max(0, Number((item.qty - free.qty).toFixed(4)));
    }
  if (defs[k].extension) await ext.decorate(c, user, k, row, true);
  if (k === "reports" && user.permissions)
    restrict(allows(user, row.kind, "view"));
  if (k === "recalls") row.customers = await recallLines(c, row.attrs.lots);
  return row;
}
function install(api) {
  ext.install(api);
  api.get("/backups/schedule", (req, res) => {
    restrict(
      allows(req.user, "backups", "view") && !req.user.warehouses.length,
    );
    ok(res, scheduler.config());
  });
  api.post("/backups/run", async (req, res) => {
    restrict(
      allows(req.user, "backups", "create") && !req.user.warehouses.length,
    );
    const data = await scheduler.execute({ manual: true, userId: req.user.id });
    check(!data.skipped, "Đang có bản sao lưu khác chạy");
    ok(res, data);
  });
  api.get("/dashboard", async (req, res) =>
    ok(res, await require("../services/dashboard")(req.user)),
  );
  api.get("/meta", (req, res) => {
    const visible = Object.values(defs)
      .filter(
        (d) =>
          allows(req.user, d.key, "view") &&
          (!req.user.warehouses.length ||
            !["users", "roles", "backups", "audit-logs"].includes(d.key)),
      )
      .map((d) => ({
        ...d,
        actions: Object.fromEntries(
          Object.entries(d.actions)
            .filter(([a]) => allows(req.user, d.key, a))
            .map(([a, s]) => [a, { states: s, fields: fields(d.key, a) }]),
        ),
      }));
    ok(res, {
      modules,
      alertDays: Math.max(
        0,
        ...(process.env.ALERT_DAYS || "30,15,7,1")
          .split(",")
          .map(Number)
          .filter((n) => Number.isInteger(n) && n > 0),
      ),
      visible,
      rights,
      resources: allows(req.user, "roles", "view") ? Object.keys(defs) : [],
    });
  });
  api.get("/traceability/lots/:id/:direction", async (req, res) => {
    check(allows(req.user, "traceability", "view"), "Không có quyền", 403);
    const result = await trace(
      db,
      z.coerce.number().int().positive().parse(req.params.id),
      z.enum(["forward", "backward"]).parse(req.params.direction),
    );
    if (req.user.warehouses.length)
      check(
        result.lots.every((l) => req.user.warehouses.includes(l.warehouse_id)),
        "Ngoài phạm vi kho",
        403,
      );
    ok(res, result);
  });
  api.use("/:key", async (req, res, next) => {
    const aliases = {
      lots: "inventory",
      organizations: "DM01",
      shifts: "DM33",
      "expense-categories": "DM48",
    };
    let k = Object.hasOwn(aliases, req.params.key)
      ? aliases[req.params.key]
      : req.params.key;
    check(Object.hasOwn(defs, k), "Không có tài nguyên", 404);
    check(allows(req.user, k, "view"), "Không có quyền truy cập", 403);
    if (req.user.warehouses.length)
      restrict(!["users", "roles", "backups", "audit-logs"].includes(k));
    if (defs[k].type === "analysis" && req.path !== "/")
      check(false, "Chỉ hỗ trợ báo cáo tổng hợp", 405);
    req.key = k;
    next();
  });
  api.get("/:key/:id/label", async (req, res) => {
    check(
      req.key === "inventory" && allows(req.user, "inventory", "print"),
      "Không có quyền",
      403,
    );
    let row = await detail(
      db,
      req.key,
      z.coerce.number().int().positive().parse(req.params.id),
      false,
      req.user,
    );
    ok(res, {
      row,
      qr: await require("qrcode").toDataURL(
        req.protocol + "://" + req.get("host") + "/#inventory/" + row.id,
      ),
    });
  });
  api.get("/:key/:id", async (req, res) =>
    ok(
      res,
      await detail(
        db,
        req.key,
        z.coerce.number().int().positive().parse(req.params.id),
        false,
        req.user,
      ),
    ),
  );
  api.get("/:key", async (req, res) => {
    const k = req.key,
      [sql, ...args] = source(k);
    const { page, limit, search, status, from, to, sort, warehouse_id } =
      querySchema.parse(req.query);
    check(!from || !to || from <= to, "Khoảng ngày không hợp lệ", 400);
    const warehouses = selected(req.user, warehouse_id);
    const context = await scope(db, warehouses);
    if (defs[k].extension) {
      let all = await ext.list(
        db,
        req.user,
        k,
        querySchema.parse(req.query),
        context,
      );
      const find = search.toLocaleLowerCase("vi");
      all = all.filter(
        (r) =>
          (!status || r.status === status) &&
          (!search || JSON.stringify(r).toLocaleLowerCase("vi").includes(find)),
      );
      if (sort === "asc") all.reverse();
      if (req.query.export === "xlsx") return exportRows(req, res, all);
      return ok(res, all.slice((page - 1) * limit, page * limit), {
        total: all.length,
        page,
        limit,
      });
    }
    if (defs[k].type === "analysis") {
      let all = await require("../services/analysis")(
        db,
        k,
        to,
        from,
        context,
        querySchema.parse(req.query),
      );
      all = all.filter(
        (r) =>
          (!status || r.status === status) &&
          Object.values(r)
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase()),
      );
      if (sort === "asc") all.reverse();
      if (req.query.export === "xlsx") return exportRows(req, res, all);
      return ok(res, all.slice((page - 1) * limit, page * limit), {
        total: all.length,
        page,
        limit,
      });
    }
    let base = " FROM (" + sql + ") t WHERE 1=1" + filter(k, context, args);
    if (k === "audit-logs" && !allows(req.user, "audit-logs", "all")) {
      base += " AND resource NOT IN (?)";
      args.push(Object.keys(ext.resources));
    }
    if (k === "reports") {
      const types = [
        "recalls",
        "manufacturing-orders",
        "purchase-orders",
        "sales-orders",
        "quality-inspections",
        "sales-returns",
      ].filter((t) => allows(req.user, t, "view"));
      base += " AND kind IN (?)";
      args.push(types.length ? types : [""]);
    }
    if (status) {
      base += " AND status=?";
      args.push(status);
    }
    if (from) {
      base += " AND created_at>=?";
      args.push(from);
    }
    if (to) {
      base += " AND created_at<DATE_ADD(?, INTERVAL 1 DAY)";
      args.push(to);
    }
    if (search) {
      const cols =
        {
          users: "username,name,role",
          roles: "name",
          "audit-logs": "username,resource,entity_id,action",
          reports: "kind,attrs",
          doc: "code,name,creator,attrs",
          catalog: "code,name,attrs",
        }[defs[k].type === "read" ? k : defs[k].type] || "code,name";
      base += " AND CONCAT_WS(' ',id," + cols + ") LIKE ?";
      args.push("%" + search + "%");
    }
    let { n } = await db.one("SELECT COUNT(*) n" + base, ...args);
    let rows = await db.q(
      "SELECT *" + base + " ORDER BY id " + sort + " LIMIT ? OFFSET ?",
      ...args,
      limit,
      (page - 1) * limit,
    );
    if (req.query.export === "xlsx") return exportRows(req, res, rows);
    ok(res, rows, { total: n, page, limit });
  });
  async function exportRows(req, res, rows) {
    const k = req.key;
    check(allows(req.user, k, "export"), "Không có quyền xuất", 403);
    const book = new (require("exceljs").Workbook)(),
      sheet = book.addWorksheet("Quản lý doanh nghiệp");
    sheet.columns = Object.keys(rows[0] || {}).map((key) => ({
      header: key,
      key,
      width: 22,
    }));
    for (let row of rows)
      sheet.addRow(
        Object.fromEntries(
          Object.entries(row).map(([k, v]) => [
            k,
            typeof v === "object" ? JSON.stringify(v) : v,
          ]),
        ),
      );
    res.attachment(k + ".xlsx");
    return res.send(Buffer.from(await book.xlsx.writeBuffer()));
  }
  async function write(req, res) {
    const { key: k, user } = req,
      d = defs[k],
      id = req.params.id
        ? z.coerce.number().int().positive().parse(req.params.id)
        : null;
    const a =
      req.params.action ||
      { POST: "create", PUT: "update", PATCH: "update", DELETE: "delete" }[
        req.method
      ];
    const custom = !!req.params.action;
    check(
      custom
        ? Object.hasOwn(d.actions, a) &&
            !["label", "forward", "backward"].includes(a)
        : a === "create"
          ? !!d.fields
          : a === "update"
            ? d.editable || ["catalog", "users", "roles"].includes(d.type)
            : ["catalog", "users"].includes(d.type),
      "Không hỗ trợ thao tác",
      405,
    );
    check(allows(user, k, a), "Không có quyền thực hiện", 403);
    if (k === "payments")
      restrict(
        allows(user, "invoices", "confirm") && allows(user, "invoices", "view"),
      );
    let input = custom ? fields(k, a) : a === "delete" ? "" : d.fields;
    if (a === "update" && k === "users") input += "? active?";
    const partial = req.method === "PATCH" && d.extension;
    let b = parse(
      partial
        ? input
            .split(" ")
            .map((f) => f.replace("?", "") + "?")
            .join(" ")
        : input,
      req.body || {},
    );
    if (
      user.warehouses.length &&
      a === "create" &&
      ["purchase-orders", "sales-orders", "manufacturing-orders"].includes(k)
    ) {
      if (!b.warehouse_id && user.warehouses.length === 1)
        b.warehouse_id = user.warehouses[0];
      check(b.warehouse_id, "Chọn kho cho chứng từ", 400);
    }
    if (user.warehouses.length && k === "warehouses" && a === "create")
      restrict(false);
    const key = z
      .string()
      .regex(/^[\w-]{8,100}$/)
      .parse(req.get("Idempotency-Key"));
    const digest = hash(JSON.stringify([k, id, a, b]));
    const data = await db.tx(async (c) => {
      await c.q(
        "INSERT INTO requests(user_id,request_key,digest) VALUES (?,?,?) ON DUPLICATE KEY UPDATE user_id=user_id",
        user.id,
        key,
        digest,
      );
      const saved = await c.one(
        "SELECT * FROM requests WHERE user_id=? AND request_key=? FOR UPDATE",
        user.id,
        key,
      );
      check(saved.digest === digest, "Khóa yêu cầu đã dùng với nội dung khác");
      if (saved.result) return saved.result;
      if (id && d.type === "doc")
        await c.one("SELECT id FROM documents WHERE id=? FOR UPDATE", id);
      if (id && (k === "users" || d.type === "catalog"))
        await c.one(
          "SELECT id FROM ?? WHERE id=? FOR UPDATE",
          k === "users" ? "users" : "catalog",
          id,
        );
      await authorize(c, user, k, id, b);
      const before = id ? await detail(c, k, id, true, user) : null;
      if (user.warehouses.length && before?.attrs?.warehouse_id)
        check(
          user.warehouses.includes(before.attrs.warehouse_id),
          "Ngoài phạm vi kho",
          403,
        );
      if (user.warehouses.length && b.warehouse_id)
        check(
          user.warehouses.includes(b.warehouse_id),
          "Ngoài phạm vi kho",
          403,
        );
      let result;
      if (a === "update" && d.type === "doc")
        check(
          before.status === "DRAFT" && before.created_by === user.id,
          "Chỉ người lập được sửa bản nháp",
          403,
        );
      if (partial) {
        const prev = { ...before, ...before.attrs };
        const merged = Object.fromEntries(
          input
            .split(" ")
            .map((f) => f.replace("?", ""))
            .filter((f) => prev[f] != null)
            .map((f) => [f, prev[f]]),
        );
        b = parse(input, { ...merged, ...b });
      }
      if (a === "purge") {
        const table = k === "users" ? "users" : "catalog";
        if (k === "users") {
          check(user.id !== id, "Không thể xóa tài khoản đang đăng nhập");
          await c.q("DELETE FROM sessions WHERE user_id=?", id);
          await c.q("DELETE FROM requests WHERE user_id=?", id);
        } else {
          await checkCatalogLinks(c, before);
          if (d.extension)
            await ext.write(c, user, k, id, "delete", {}, before);
        }
        try {
          await c.q("DELETE FROM ?? WHERE id=?", table, id);
        } catch (error) {
          if (error.code === "ER_ROW_IS_REFERENCED_2")
            check(false, linkedMessage);
          throw error;
        }
        result = id;
      } else if (d.extension)
        result = await ext.write(c, user, k, id, a, b, before);
      else if (k === "users" && a === "reinstate") {
        check(!before.active, "Tài khoản đang hoạt động");
        await c.edit("users", id, { active: 1 });
        result = id;
      } else if (d.type === "catalog" && a === "reinstate") {
        check(!before.active, "Mục này đang hoạt động");
        await restoreLegacyCatalog(c, before);
        result = id;
      } else if (custom) result = await action(c, user, k, id, a, b);
      else if (a === "delete") {
        check(k !== "users" || user.id !== id, "Không thể tự khóa");
        await c.edit(k === "users" ? "users" : "catalog", id, { active: 0 });
        if (k === "users")
          await c.q("DELETE FROM sessions WHERE user_id=?", id);
        result = id;
      } else result = await save(c, user, k, b, id);
      const after =
        a === "purge" ? null : await detail(c, k, id || result, false, user);
      await c.add("audit_logs", {
        user_id: user.id,
        resource: k,
        entity_id: id || result,
        action: a,
        previous_data: JSON.stringify(before),
        new_data: JSON.stringify(after),
      });
      const response = {
        id: id || result,
        result,
        status: after?.status ?? "DELETED",
      };
      await c.q(
        "UPDATE requests SET result=? WHERE user_id=? AND request_key=?",
        JSON.stringify(response),
        user.id,
        key,
      );
      return response;
    });
    ok(res.status(a === "create" ? 201 : 200), data);
  }
  api.post("/:key", write);
  api.put("/:key/:id", write);
  api.patch("/:key/:id", write);
  api.delete("/:key/:id", write);
  api.post("/:key/:id/:action", write);
}
module.exports = { install, fields };
