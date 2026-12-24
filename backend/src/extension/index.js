const { resources } = require("./definitions");
const { allows, defs } = require("../definitions");
const { check } = require("../validators/input");
const { stock, today } = require("../services/stock");
const { authorize, reporting } = require("../services/scope");
const hr = require("./people"),
  plans = require("./plans"),
  money = require("./money"),
  files = require("./files");
const moduleFor = (k) =>
  ({ M01: hr, M10: hr, M05: plans, M09: money, M11: files })[resources[k].m];
const denied = (ok) => check(ok, "Ngoài phạm vi được cấp", 403);
const sensitive = ["contracts", "labor-rates", "payrolls", "labor-costs"];
async function permitted(c, u, k, r) {
  if (!allows(u, k, "view")) return false;
  if (sensitive.includes(k) && !allows(u, "employees", "salary")) return false;
  if (
    r.attrs?.warehouse_id &&
    u.warehouses?.length &&
    !u.warehouses.includes(r.attrs.warehouse_id)
  )
    return false;
  if (k === "documents" || k === "certificates")
    return files.permitted(c, u, k, r);
  if (
    resources[k].m === "M10" &&
    !allows(u, "employees", "all") &&
    !["DM33", "leave-types", "step-rules"].includes(k)
  ) {
    const emp = k === "employees" ? r.id : r.attrs?.employee_id;
    if (!u.employee_id) return false;
    if (emp)
      return (
        emp === u.employee_id ||
        (allows(u, "employees", "update") &&
          r.attrs?.department_id === u.department_id)
      );
    if (r.attrs?.employee_ids)
      return r.attrs.employee_ids.includes(u.employee_id);
    return false;
  }
  return true;
}
async function decorate(c, u, k, r, detail = false) {
  denied(await permitted(c, u, k, r));
  if (k === "shift-assignments" && !allows(u, "employees", "all"))
    r.attrs.employee_ids = [u.employee_id];
  if (k === "production-assignments" && !allows(u, "employees", "salary")) {
    delete r.attrs.cost;
    delete r.attrs.hourly_rate;
    delete r.attrs.rate_id;
  }
  if (detail && resources[k].type === "catalog")
    r.history = await c.q(
      "SELECT a.action,a.created_at,u.name,IF(a.resource='employees',a.new_data->>'$.attrs.department_id',NULL) department_id,IF(a.resource='employees',a.new_data->>'$.attrs.position_id',NULL) position_id FROM audit_logs a JOIN users u ON a.user_id=u.id WHERE a.resource=? AND a.entity_id=? ORDER BY a.id",
      k,
      r.id,
    );
  if (k === "employees") {
    if (!allows(u, k, "personal"))
      for (const f of [
        "email",
        "birth",
        "avatar_id",
        "gender",
        "phone",
        "address",
        "user_id",
      ])
        delete r.attrs[f];
    r.status = r.active ? r.attrs.employment : "TERMINATED";
  }
  if (k === "cash-accounts") r.balance = await money.balance(c, r);
  if (k === "departments" || k === "positions") {
    let rows = await c.q(
      "SELECT id,code,name FROM catalog WHERE kind='employees' AND active=1 AND JSON_UNQUOTE(JSON_EXTRACT(attrs,?))=?",
      k === "departments" ? "$.department_id" : "$.position_id",
      String(r.id),
    );
    r.members = rows.length;
    if (
      detail &&
      allows(u, "employees", "view") &&
      allows(u, "employees", "all")
    )
      r.staff = rows;
  }
  if (
    k === "documents" &&
    detail &&
    !allows(u, k, "all") &&
    !allows(u, "audit-logs", "view")
  )
    r.history = r.history?.filter(
      (h) => !["preview", "download"].includes(h.action),
    );
  if (k === "documents" && detail) r.versions = await files.versions(c, r.id);
  if (k === "production-plans" && r.attrs.mo_id) {
    let mo = await c.one(
      "SELECT status FROM documents WHERE id=?",
      r.attrs.mo_id,
    );
    r.progress =
      mo?.status === "COMPLETED"
        ? 100
        : mo?.status === "CONSUMED"
          ? 75
          : mo?.status === "RESERVED"
            ? 50
            : 10;
  }
  if (resources[k].type === "doc") {
    r.name =
      r.attrs.name ||
      r.attrs.step ||
      r.attrs.note ||
      r.attrs.line ||
      r.attrs.code ||
      r.name;
    r.code = r.attrs.code || r.code;
  }
  return r;
}
async function list(c, u, k, q = {}, context = {}) {
  const d = resources[k];
  denied(allows(u, k, "view"));
  if (d.type === "analysis") return moduleFor(k).report(c, u, k, q, context);
  const cat = d.type === "catalog";
  let rows = await c.q(
    cat
      ? "SELECT *,IF(active,'ACTIVE','INACTIVE') status FROM catalog WHERE kind=? ORDER BY id DESC"
      : "SELECT d.*,CONCAT('CT-',d.id) code,u.name creator FROM documents d JOIN users u ON d.created_by=u.id WHERE d.kind=? ORDER BY d.id DESC",
    k,
  );
  let out = [];
  for (let r of rows) {
    let x = r.attrs,
      day = x.due || x.start?.slice(0, 10) || r.created_at.slice(0, 10);
    if ((q.from && day < q.from) || (q.to && day > q.to)) continue;
    if (
      [
        "department_id",
        "position_id",
        "employee_id",
        "document_type_id",
        "warehouse_id",
        "org_id",
        "category_id",
        "resource",
      ].some((f) => q[f] && String(x[f]) !== String(q[f]))
    )
      continue;
    if (k === "documents" && q.module) {
      const linked = await c.q(
        "SELECT DISTINCT l.resource FROM file_links l JOIN file_versions v ON l.version_id=v.id WHERE v.doc_id=?",
        r.id,
      );
      if (!linked.some((l) => defs[l.resource]?.m === q.module)) continue;
    }
    if (!cat && context.documents && !context.documents.includes(r.id))
      continue;
    if (await permitted(c, u, k, r)) out.push(await decorate(c, u, k, r));
  }
  return out;
}
const states = {
  submit: "SUBMITTED",
  approve: "APPROVED",
  reject: "REJECTED",
  cancel: "CANCELLED",
  activate: "ACTIVE",
  terminate: "TERMINATED",
  calculate: "CALCULATED",
  disburse: "PAID",
  confirm: "COMPLETED",
  post: "COMPLETED",
  archive: "ARCHIVED",
};
async function write(c, u, k, id, a, b, before) {
  const d = resources[k],
    cat = d.type === "catalog",
    s = stock(c, u);
  if (k === "documents" && a === "create") denied(allows(u, k, "upload"));
  if (sensitive.includes(k)) denied(allows(u, "employees", "salary"));
  if (id && cat) {
    await c.one("SELECT id FROM catalog WHERE id=? FOR UPDATE", id);
    before = await c.one("SELECT * FROM catalog WHERE id=?", id);
    before.status = before.active ? "ACTIVE" : "INACTIVE";
  }
  if (id && !cat)
    before = await c.one("SELECT * FROM documents WHERE id=? FOR UPDATE", id);
  if (id) denied(await permitted(c, u, k, before));
  const creating = a === "create" || a === "update";
  if (!creating && a !== "delete")
    check(
      d.actions[a]?.split(" ").includes(before.status),
      "Trạng thái đã thay đổi",
    );
  if (["approve", "reject", "acceptChange", "approveSettlement"].includes(a))
    denied(u.id !== before.created_by);
  if (b.due && b.valid) check(b.valid >= b.due, "Khoảng ngày không hợp lệ");
  if (b.start && b.end)
    check(b.start < b.end, "Thời gian kết thúc phải sau bắt đầu");
  if (b.warehouse_id) await s.catalog("warehouses", b.warehouse_id);
  const x = creating ? { ...b } : { ...before.attrs };
  const ctx = {
    c,
    u,
    k,
    id,
    a,
    b,
    x,
    old: before,
    creating,
    ...s,
    status: creating ? "DRAFT" : states[a] || before.status,
    source: before?.source_id || null,
    amount: b.amount ?? before?.amount ?? 0,
  };
  if (cat) {
    if (a === "delete") ctx.active = 0;
    if (a === "reinstate") ctx.active = 1;
    if (a === "update") check(before.active, "Hãy kích hoạt lại trước khi sửa");
  } else if (creating && b.code && id)
    check(b.code === before.attrs.code, "Không đổi mã đã cấp");
  if (a === "reject" || a === "cancel" || a === "terminate" || a === "archive")
    x.reason = b.note;
  const result = await moduleFor(k).process(ctx);
  if (result != null) return result;
  if (cat) {
    const row = {
      kind: k,
      active: ctx.active ?? before?.active ?? 1,
      parent_id: ("parent" in ctx ? ctx.parent : before?.parent_id) ?? null,
      code: x.code || before.code,
      name: x.name || before.name,
    };
    delete x.code;
    delete x.name;
    row.attrs = JSON.stringify(x);
    if (id) await c.edit("catalog", id, row);
    else id = await c.add("catalog", row);
  } else {
    if (id)
      await c.edit("documents", id, {
        status: ctx.status,
        attrs: JSON.stringify(x),
        due: x.due || null,
        amount: ctx.amount,
        source_id: ctx.source,
        ...(a === "approve" ? { approved_by: u.id } : {}),
      });
    else
      id = await s.create(k, ctx.status, x, ctx.source, null, [], ctx.amount);
    if (a === "create" && b.code)
      await c.add("extension_refs", { kind: k, ref_code: b.code, doc_id: id });
  }
  if (ctx.after) await ctx.after(id);
  return ctx.result || id;
}
async function dashboard(c, u) {
  const metrics = {},
    notices = [];
  for (const mod of [hr, plans, money, files])
    await mod.dashboard(c, u, metrics, notices);
  return { metrics, notices };
}
function install(api) {
  files.install(api);
  hr.install(api);
}
module.exports = {
  resources,
  write,
  list,
  decorate,
  permitted,
  install,
  dashboard,
};
