const { defs } = require("./definitions"),
  { fields } = require("./controllers/resources");
const paths = {};
function route(path, method, summary, input) {
  let parameters = [...path.matchAll(/\{(\w+)\}/g)].map((m) => ({
    in: "path",
    name: m[1],
    required: true,
    schema: { type: m[1] === "resource" ? "string" : "integer" },
  }));
  if (method !== "get" && !path.startsWith("/auth"))
    parameters.push({
      in: "header",
      name: "Idempotency-Key",
      required: true,
      schema: { type: "string", minLength: 8 },
    });
  if (path.startsWith("/auth"))
    parameters.push({
      in: "header",
      name: "X-FreshERP",
      required: true,
      schema: { type: "string", default: "1" },
    });
  if (method === "get" && !path.includes("{"))
    for (let name of [
      "page",
      "limit",
      "search",
      "from",
      "to",
      "status",
      "sort",
      "warehouse_id",
      "export",
    ])
      parameters.push({ in: "query", name, schema: { type: "string" } });
  if (/\/(preview|download)$/.test(path))
    parameters.push({
      in: "query",
      name: "version_id",
      required: true,
      schema: { type: "integer" },
    });
  for (const name of {
    "/planning": ["group_by", "order_id", "customer_id"],
    "/expense-summary": ["group_by"],
    "/ledger": ["group_by", "org_id", "fund_id"],
    "/hours": ["group_by", "employee_id", "department_id", "mo_id"],
    "/employees": ["department_id", "position_id"],
    "/documents": ["document_type_id", "module"],
  }[path] || [])
    if (method === "get")
      parameters.push({
        in: "query",
        name,
        schema: {
          type: ["group_by", "module"].includes(name) ? "string" : "integer",
        },
      });
  const op = {
    summary,
    parameters,
    responses: {
      200: { description: "Thành công" },
      201: { description: "Đã tạo" },
      400: { description: "Sai dữ liệu" },
      401: { description: "Chưa đăng nhập" },
      403: { description: "Thiếu quyền" },
      409: { description: "Xung đột" },
    },
  };
  if (input)
    op.requestBody = {
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: input.split(" ").filter((f) => !f.endsWith("?")),
            properties: Object.fromEntries(
              input.split(" ").map((f) => [
                f.replace("?", ""),
                f === "upload"
                  ? {
                      type: "object",
                      required: ["filename", "base64"],
                      properties: {
                        filename: { type: "string" },
                        base64: { type: "string", format: "byte" },
                      },
                    }
                  : f === "limits?"
                    ? {
                        type: "array",
                        items: {
                          type: "object",
                          example: {
                            warehouse_id: 1,
                            approval_limit: 10000000,
                          },
                        },
                      }
                    : f === "distribution"
                      ? {
                          type: "array",
                          items: {
                            type: "object",
                            example: { invoice_id: 1, amount: 10000 },
                          },
                        }
                      : f === "usage?"
                        ? {
                            type: "array",
                            items: {
                              type: "object",
                              example: { lot_id: 1, qty: 5 },
                            },
                          }
                        : f === "items"
                          ? {
                              type: "array",
                              items: {
                                type: "object",
                                example: {
                                  product_id: 1,
                                  qty: 10,
                                  price: 1000,
                                },
                              },
                            }
                          : [
                                "permissions",
                                "measurements",
                                "warehouses?",
                                "employee_ids",
                                "batch_ids",
                              ].includes(f)
                            ? {
                                type: "array",
                                items: {
                                  type:
                                    f === "permissions" ? "string" : "number",
                                },
                              }
                            : {
                                type: /_id|qty|kg|temperature|amount|counted|minimum|maximum|tolerance|life|min_days|factor|weight|labor|overhead|price|capacity|salary|bonus|deduction|allowance|opening|rank_level|pause_minutes|required_staff|repeat_days|hourly_rate|loss_percent|recovery|cleaning|changeover|safety/.test(
                                  f,
                                )
                                  ? "number"
                                  : "string",
                              },
              ]),
            ),
          },
        },
      },
    };
  (paths[path] ??= {})[method] = op;
}
route("/organizations/tree", "get", "Cây tổ chức");
route("/documents/linked/{resource}/{id}", "get", "Tài liệu đính kèm");
for (const mode of ["preview", "download", "links", "versions"])
  route("/documents/{id}/" + mode, "get", "Tài liệu · " + mode);
route("/backups/run", "post", "Sao lưu và kiểm tra phục hồi");
route("/backups/schedule", "get", "Lịch sao lưu");
for (let k of ["health", "dashboard", "meta"]) route("/" + k, "get", k);
for (let k of ["login", "refresh", "logout", "profile"])
  route(
    "/auth/" + k,
    "post",
    k,
    k === "login"
      ? "username password"
      : k === "profile"
        ? "name current password? username?"
        : "",
  );
for (let d of Object.values(defs)) {
  let p = "/" + d.key;
  route(p, "get", d.name);
  if (d.type === "analysis") continue;
  route(p + "/{id}", "get", d.name);
  if (d.fields) route(p, "post", d.name, d.fields);
  if (d.editable || ["catalog", "roles", "users"].includes(d.type))
    route(p + "/{id}", "put", d.name, d.fields);
  if (d.extension && (d.editable || d.type === "catalog")) {
    route(p + "/{id}", "patch", d.name + " · cập nhật một phần", d.fields);
    delete paths[p + "/{id}"].patch.requestBody.content["application/json"]
      .schema.required;
  }
  if (["catalog", "users"].includes(d.type))
    route(p + "/{id}", "delete", d.name);
  for (let a of Object.keys(d.actions))
    route(
      p + (p === "/traceability" ? "/lots" : "") + "/{id}/" + a,
      ["forward", "backward", "label"].includes(a) ? "get" : "post",
      d.name + " · " + a,
      fields(d.key, a),
    );
}
module.exports = {
  openapi: "3.0.3",
  info: { title: "Phần mềm quản lý doanh nghiệp", version: "1.0.0" },
  servers: [{ url: "/api/v1" }],
  components: {
    securitySchemes: { bearer: { type: "http", scheme: "bearer" } },
  },
  security: [{ bearer: [] }],
  paths,
};
