const fs = require("fs"),
  spec = require("../backend/src/openapi");
const base = "{{baseUrl}}",
  items = [];
for (let [path, methods] of Object.entries(spec.paths))
  for (let [method, op] of Object.entries(methods)) {
    const header = [
      { key: "Content-Type", value: "application/json" },
      { key: "X-FreshERP", value: "1" },
    ];
    if (!path.startsWith("/auth/") || path === "/auth/profile")
      header.push({ key: "Authorization", value: "Bearer {{token}}" });
    if (method !== "get")
      header.push({ key: "Idempotency-Key", value: "{{$guid}}" });
    const request = {
      method: method.toUpperCase(),
      url:
        base +
        path.replace("{id}", "{{id}}").replace("{resource}", "{{resource}}") +
        (/\/(preview|download)$/.test(path)
          ? "?version_id={{version_id}}"
          : ""),
      header,
    };
    let schema = op.requestBody?.content["application/json"].schema;
    if (method !== "get") {
      let data = {};
      for (let f of schema?.required || []) {
        const p = schema.properties[f];
        data[f] =
          f === "upload"
            ? { filename: "upload.png", base64: "{{base64}}" }
            : p.type === "number"
              ? 1
              : p.type === "array"
                ? [p.items.example || 1]
                : ["due", "made", "expiry", "valid"].includes(f)
                  ? "2027-01-01"
                  : "Mẫu";
      }
      if (path === "/auth/login")
        data = { username: "{{username}}", password: "{{password}}" };
      request.body = { mode: "raw", raw: JSON.stringify(data, null, 2) };
    }
    const item = {
      name: op.summary + " · " + method.toUpperCase() + " " + path,
      request,
    };
    if (path === "/auth/login" || path === "/auth/refresh")
      item.event = [
        {
          listen: "test",
          script: {
            type: "text/javascript",
            exec: [
              "if(pm.response.code===200)pm.collectionVariables.set('token',pm.response.json().data.token)",
            ],
          },
        },
      ];
    items.push(item);
  }
fs.mkdirSync("postman", { recursive: true });
fs.writeFileSync(
  "postman/FreshERP.postman_collection.json",
  JSON.stringify(
    {
      info: {
        name: "Phần mềm quản lý doanh nghiệp",
        schema:
          "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
      },
      variable: Object.entries({
        baseUrl: "http://localhost:3000/api/v1",
        username: "admin",
        password: "",
        token: "",
        id: "1",
        resource: "employees",
        version_id: "1",
        base64: "",
      }).map(([key, value]) => ({ key, value })),
      item: items,
    },
    null,
    2,
  ),
);
fs.writeFileSync("docs/openapi.json", JSON.stringify(spec, null, 2));
console.log(items.length, "operations");
