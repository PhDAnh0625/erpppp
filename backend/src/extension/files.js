const { randomUUID } = require("crypto");
const { allows, defs } = require("../definitions");
const { check, z } = require("../validators/input");
const { authorize } = require("../services/scope");
const { ok } = require("../middlewares/auth");
const db = require("../repositories/db");
const { today } = require("../services/stock");
const deny = (ok) => check(ok, "Không có quyền với hồ sơ này", 403);
function validate(upload) {
  const { filename, base64 } = upload;
  check(
    !/[\\/\x00-\x1f]/.test(filename) && /^[A-Za-z0-9+/]+=*$/.test(base64),
    "Tên hoặc nội dung tệp không hợp lệ",
    400,
  );
  const data = Buffer.from(base64, "base64");
  check(
    data.length > 20 &&
      data.length <= Number(global.process.env.UPLOAD_MB || 10) * 1048576,
    "Dung lượng không hợp lệ",
    413,
  );
  const ext = filename.split(".").pop().toLowerCase();
  const sig = data.subarray(0, 8).toString("hex");
  if (
    ext === "pdf" &&
    data.subarray(0, 5).toString() === "%PDF-" &&
    data.subarray(-1024).includes("%%EOF") &&
    data.includes("/Type")
  )
    return "application/pdf";
  if (
    ext === "png" &&
    sig === "89504e470d0a1a0a" &&
    data.subarray(12, 16).toString() === "IHDR" &&
    data.subarray(-12).includes("IEND")
  )
    return "image/png";
  if (
    ["jpg", "jpeg"].includes(ext) &&
    sig.startsWith("ffd8ff") &&
    data.subarray(-2).toString("hex") === "ffd9"
  )
    return "image/jpeg";
  check(false, "Chỉ nhận tệp PDF, PNG hoặc JPEG có đúng định dạng", 400);
}
async function target(c, u, resource, id, lockCatalog = false) {
  const d = Object.hasOwn(defs, resource) && defs[resource];
  if (
    !d ||
    !allows(u, resource, "view") ||
    (!["catalog", "doc"].includes(d.type) && resource !== "inventory") ||
    ["documents", "certificates"].includes(resource)
  )
    return false;
  const r =
    resource === "inventory"
      ? await c.one("SELECT * FROM inventory WHERE id=?", id)
      : await c.one(
          "SELECT * FROM ?? WHERE id=? AND kind=?" +
            (lockCatalog && d.type === "catalog" ? " FOR SHARE" : ""),
          d.type === "doc" ? "documents" : "catalog",
          id,
          resource,
        );
  if (!r) return false;
  if (u.warehouses?.length) {
    if (resource === "inventory" && !u.warehouses.includes(r.warehouse_id))
      return false;
    if (
      (resource === "warehouses" && !u.warehouses.includes(id)) ||
      (resource === "locations" && !u.warehouses.includes(r.parent_id))
    )
      return false;
    try {
      await authorize(c, u, resource, id);
    } catch (e) {
      if (e.status === 403) return false;
      throw e;
    }
  }
  if (resource === "employees" && !allows(u, "employees", "personal"))
    return false;
  return !d.extension || require("./index").permitted(c, u, resource, r);
}
async function permitted(c, u, k, r) {
  if (!allows(u, k, "view")) return false;
  if (k === "certificates") {
    const f = await c.one(
      "SELECT * FROM documents WHERE kind='documents' AND id=?",
      r.attrs.file_id,
    );
    return (
      !!f &&
      (await permitted(c, u, "documents", f)) &&
      (await target(c, u, r.attrs.resource, r.attrs.target_id))
    );
  }
  const x = r.attrs;
  if (!allows(u, "documents", "all")) {
    if (x.department_id && x.department_id !== u.department_id) return false;
    if (x.domain === "HR" && !allows(u, "employees", "personal")) return false;
    if (x.domain === "FINANCE" && !allows(u, "expenses", "view")) return false;
    if (x.domain === "QUALITY" && !allows(u, "quality-inspections", "view"))
      return false;
  }
  for (const link of await c.q(
    "SELECT DISTINCT l.resource,l.target_id FROM file_links l JOIN file_versions v ON v.id=l.version_id WHERE v.doc_id=?",
    r.id,
  ))
    if (!(await target(c, u, link.resource, link.target_id))) return false;
  return true;
}
const versions = (c, id) =>
  c.q(
    "SELECT id,revision,filename,reason,status,metadata,created_by,approved_by,created_at,DATEDIFF(metadata->>'$.valid',CURDATE()) days_left FROM file_versions WHERE doc_id=? ORDER BY revision DESC",
    id,
  );
async function approved(c, u, id) {
  const f = await c.one(
    "SELECT * FROM documents WHERE id=? AND kind='documents' FOR UPDATE",
    id,
  );
  check(
    f && (await permitted(c, u, "documents", f)),
    "Tài liệu không thuộc quyền truy cập",
    403,
  );
  const v = await c.one(
    "SELECT id,metadata FROM file_versions WHERE doc_id=? AND status='APPROVED' AND metadata->>'$.due'<=CURDATE() ORDER BY revision DESC LIMIT 1 FOR UPDATE",
    id,
  );
  check(
    v &&
      v.metadata.due <= today() &&
      (!v.metadata.valid || v.metadata.valid >= today()),
    "Chưa có phiên bản hiệu lực",
  );
  return v.id;
}
async function requireCertificate(c, resource, id, qualification, day) {
  const r = await c.one(
    "SELECT d.id FROM documents d JOIN file_versions v ON d.attrs->>'$.version_id'=v.id WHERE d.kind='certificates' AND d.status='APPROVED' AND d.attrs->>'$.resource'=? AND d.attrs->>'$.target_id'=? AND d.attrs->>'$.qualification'=? AND d.due<=? AND d.attrs->>'$.valid'>=? AND v.status='APPROVED' AND v.metadata->>'$.due'<=? AND (v.metadata->>'$.valid' IS NULL OR v.metadata->>'$.valid'>=?) FOR UPDATE",
    resource,
    String(id),
    qualification,
    day,
    day,
    day,
    day,
  );
  check(r, "Thiếu chứng nhận còn hiệu lực · " + qualification);
  return r.id;
}
async function process(ctx) {
  const { a, k, id, u, c, x, b, catalog, old } = ctx;
  if (k === "document-categories") {
    if (id)
      check(
        !(await c.one(
          "SELECT id FROM documents WHERE kind='documents' AND attrs->>'$.document_type_id'=?",
          String(id),
        )),
        "Loại tài liệu đang sử dụng",
      );
    return;
  }
  if (k === "certificates") {
    deny(await target(c, u, x.resource, x.target_id, true));
    if (a === "create" || a === "approve") {
      x.version_id = await approved(c, u, x.file_id);
      const v = await c.one(
        "SELECT metadata FROM file_versions WHERE id=?",
        x.version_id,
      );
      check(
        x.due >= v.metadata.due &&
          (!v.metadata.valid || x.valid <= v.metadata.valid),
        "Chứng nhận vượt hiệu lực tài liệu",
      );
      x.name = x.qualification;
      ctx.source = x.file_id;
      if (a === "approve") {
        check(x.valid >= today(), "Chứng nhận đã hết hạn");
        await c.q("INSERT IGNORE INTO file_links SET ?", {
          version_id: x.version_id,
          resource: x.resource,
          target_id: x.target_id,
        });
      }
    }
    return;
  }
  if (a === "create" || a === "newVersion") {
    if (a === "create") {
      check(
        Boolean(x.resource) === Boolean(x.target_id),
        "Cần cả loại và ID đối tượng liên kết",
        400,
      );
      const cat = await catalog("document-categories", x.document_type_id);
      x.domain = cat.domain;
      x.version = 1;
      if (x.department_id) await catalog("departments", x.department_id);
    } else {
      Object.assign(x, { version: x.version + 1, due: b.due, valid: b.valid });
      ctx.status = "DRAFT";
    }
    delete x.upload;
    check(
      x.issued <= x.due,
      "Ngày ban hành phải trước hoặc bằng ngày hiệu lực",
    );
    const mime = validate(b.upload);
    ctx.after = async (doc_id) => {
      const version_id = await c.add("file_versions", {
        doc_id,
        revision: x.version,
        storage_name: randomUUID(),
        filename: b.upload.filename,
        mime,
        content: b.upload.base64,
        reason: b.reason || "Tạo mới",
        metadata: JSON.stringify(x),
        created_by: u.id,
        status: "DRAFT",
      });
      if (a === "newVersion") {
        await c.q(
          "INSERT INTO file_links(version_id,resource,target_id) SELECT ?,l.resource,l.target_id FROM file_links l JOIN file_versions v ON v.id=l.version_id WHERE v.doc_id=? AND v.revision=?",
          version_id,
          doc_id,
          x.version - 1,
        );
      }
      if (a === "create" && b.resource) {
        deny(await target(c, u, b.resource, b.target_id, true));
        await c.add("file_links", {
          version_id,
          resource: b.resource,
          target_id: b.target_id,
        });
      }
    };
    return;
  }
  const v = await c.one(
    "SELECT id,created_by FROM file_versions WHERE doc_id=? AND revision=? FOR UPDATE",
    id,
    x.version,
  );
  if (a === "editInfo") {
    deny(v.created_by === u.id);
    Object.assign(x, b);
    check(
      x.issued <= x.due && (!x.valid || x.valid >= x.due),
      "Sai ngày hiệu lực",
    );
    await c.edit("file_versions", v.id, { metadata: JSON.stringify(x) });
    return;
  }
  if (a === "link") {
    deny(await target(c, u, b.resource, b.target_id, true));
    await c.add("file_links", {
      version_id: v.id,
      resource: b.resource,
      target_id: b.target_id,
    });
    return;
  }
  if (a === "submit") ctx.status = "PENDING_APPROVAL";
  if (a === "approve") {
    deny(v.created_by !== u.id);
    check(!x.valid || x.valid >= today(), "Tài liệu hết hiệu lực");
    if (x.due <= today())
      await c.q(
        "UPDATE file_versions SET status='SUPERSEDED' WHERE doc_id=? AND status='APPROVED'",
        id,
      );
    else
      await c.q(
        "UPDATE file_versions SET status='SUPERSEDED' WHERE doc_id=? AND status='APPROVED' AND metadata->>'$.due'>=?",
        id,
        x.due,
      );
  }
  if (a === "archive")
    await c.q(
      "UPDATE file_versions SET status='ARCHIVED' WHERE doc_id=? AND status='APPROVED'",
      id,
    );
  await c.edit("file_versions", v.id, {
    status: ctx.status,
    ...(a === "approve" ? { approved_by: u.id } : {}),
  });
}
async function scan(c) {
  await c.q(
    "UPDATE file_versions older JOIN file_versions newer ON older.doc_id=newer.doc_id AND older.revision<newer.revision SET older.status='SUPERSEDED' WHERE older.status='APPROVED' AND newer.status='APPROVED' AND newer.metadata->>'$.due'<=CURDATE()",
  );
  const days = (global.process.env.ALERT_DAYS || "30,15,7,1")
    .split(",")
    .map(Number)
    .filter((v) => Number.isInteger(v) && v > 0);
  const rows = await c.q(
    "SELECT id,doc_id,revision,DATEDIFF(metadata->>'$.valid',CURDATE()) n FROM file_versions WHERE status='APPROVED' AND metadata->>'$.valid' IS NOT NULL",
  );
  for (const r of rows) {
    if (r.n < 0) {
      await c.q(
        "UPDATE file_versions SET status='EXPIRED' WHERE id=? AND status='APPROVED'",
        r.id,
      );
      await c.q(
        "UPDATE documents SET status='EXPIRED' WHERE id=? AND attrs->>'$.version'=? AND status='APPROVED'",
        r.doc_id,
        String(r.revision),
      );
    }
    const mark = r.n < 0 ? 0 : days.sort((a, b) => a - b).find((n) => n >= r.n);
    if (mark != null)
      await c.q(
        "INSERT IGNORE INTO file_alerts VALUES (?,?,NOW())",
        r.id,
        mark,
      );
  }
  await c.q(
    "UPDATE documents SET status='EXPIRED' WHERE kind='certificates' AND status='APPROVED' AND attrs->>'$.valid'<CURDATE()",
  );
}
async function report(c, u, k, q = {}) {
  const match = (x) => (!q.from || x.due >= q.from) && (!q.to || x.due <= q.to);

  if (!allows(u, "documents", "view")) return [];
  const rows = await c.q(
    "SELECT d.*,DATEDIFF(d.attrs->>'$.valid',CURDATE()) days_left FROM documents d WHERE d.kind IN ('documents','certificates') ORDER BY days_left",
  );
  const out = [];
  for (const r of rows) {
    if (!match(r.attrs)) continue;
    if (
      k === "quality-files"
        ? r.attrs.domain !== "QUALITY"
        : r.days_left == null ||
          r.days_left >
            Math.max(
              0,
              ...(global.process.env.ALERT_DAYS || "30,15,7,1")
                .split(",")
                .map(Number)
                .filter((n) => Number.isInteger(n) && n > 0),
            ) ||
          !["APPROVED", "EXPIRED"].includes(r.status)
    )
      continue;
    if (await permitted(c, u, r.kind, r))
      out.push({
        ...r.attrs,
        id: r.id,
        status: r.status,
        days_left: r.days_left,
        kind: r.kind,
      });
  }
  return out;
}
async function dashboard(c, u, m, n) {
  if (!allows(u, "documents", "view")) return;
  const docs = await require("./index").list(c, u, "documents");
  m["Tài liệu"] = docs.length;
  m["Tài liệu chờ duyệt"] = docs.filter(
    (d) => d.status === "PENDING_APPROVAL",
  ).length;
  const rows = await report(c, u, "document-alerts");
  m["Chứng nhận sắp hết hạn"] = rows.filter(
    (r) => r.kind === "certificates" && r.days_left >= 0,
  ).length;
  m["Chứng nhận hết hạn"] = rows.filter(
    (r) => r.kind === "certificates" && r.days_left < 0,
  ).length;
  for (const r of rows)
    n.push({
      name: r.name,
      expiry: r.valid,
      status: r.days_left < 0 ? "Hết hạn" : "Sắp hết hạn",
    });
  if (allows(u, "equipment", "view"))
    m["Cần hiệu chuẩn"] = (
      await c.one(
        "SELECT COUNT(*) n FROM catalog WHERE kind='equipment' AND active AND attrs->>'$.valid'<CURDATE()",
      )
    ).n;
}
function install(api) {
  api.get("/documents/linked/:resource/:id", async (req, res) => {
    const id = z.coerce.number().int().positive().parse(req.params.id);
    deny(
      allows(req.user, "documents", "view") &&
        (await target(db, req.user, req.params.resource, id)),
    );
    const rows = await db.q(
      "SELECT d.*,v.id version_id,v.revision,v.filename,v.status version_status,v.metadata,v.reason,v.created_at,DATEDIFF(v.metadata->>'$.valid',CURDATE()) days_left FROM file_links l JOIN file_versions v ON v.id=l.version_id JOIN documents d ON d.id=v.doc_id WHERE l.resource=? AND l.target_id=? ORDER BY v.id DESC",
      req.params.resource,
      id,
    );
    const out = [];
    for (const r of rows)
      if (await permitted(db, req.user, "documents", r))
        out.push({
          id: r.id,
          version_id: r.version_id,
          revision: r.revision,
          filename: r.filename,
          status: r.version_status,
          valid: r.metadata.valid,
          days_left: r.days_left,
          reason: r.reason,
          created_at: r.created_at,
        });
    ok(res, out);
  });
  api.get("/documents/:id/:mode", async (req, res) => {
    const id = z.coerce.number().int().positive().parse(req.params.id),
      mode = z
        .enum(["versions", "links", "preview", "download"])
        .parse(req.params.mode);
    const d = await db.one(
      "SELECT * FROM documents WHERE kind='documents' AND id=?",
      id,
    );
    deny(d && (await permitted(db, req.user, "documents", d)));
    if (mode === "versions") return ok(res, await versions(db, id));
    if (mode === "links")
      return ok(
        res,
        await db.q(
          "SELECT l.* FROM file_links l JOIN file_versions v ON v.id=l.version_id WHERE v.doc_id=?",
          id,
        ),
      );
    deny(allows(req.user, "documents", "download"));
    const v = await db.one(
      "SELECT * FROM file_versions WHERE doc_id=? AND id=?",
      id,
      z.coerce.number().int().positive().parse(req.query.version_id),
    );
    check(v, "Không tìm thấy phiên bản", 404);
    await db.add("audit_logs", {
      resource: "documents",
      entity_id: id,
      user_id: req.user.id,
      action: mode,
      new_data: JSON.stringify({ version_id: v.id }),
    });
    res
      .set({
        "Content-Disposition":
          (mode === "preview" ? "inline" : "attachment") +
          "; filename*=UTF-8''" +
          encodeURIComponent(v.filename),
        "Cache-Control": "private, no-store",
        "Content-Security-Policy": "sandbox; default-src 'none'",
      })
      .type(v.mime)
      .send(Buffer.from(v.content, "base64"));
  });
}
module.exports = {
  install,
  process,
  versions,
  approved,
  requireCertificate,
  permitted,
  report,
  dashboard,
  scan,
  validate,
};
