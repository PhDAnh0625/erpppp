const { modules, catalog } = require("./spec.json");
const defs = {};
function define(key, m, name, type, fields = "", actions = {}) {
  defs[key] = { key, m, name, type, fields, actions };
}
define("users", "M01", "Tài khoản", "users", "username name role_id password", {
  reinstate: "INACTIVE",
  purge: "*",
});
define(
  "roles",
  "M01",
  "Vai trò và quyền",
  "roles",
  "name permissions warehouses? limits?",
);
define("audit-logs", "M01", "Nhật ký hoạt động", "read");
const keys = {
  6: "categories",
  7: "products",
  8: "units",
  9: "conversions",
  11: "suppliers",
  12: "customers",
  15: "warehouses",
  16: "locations",
  36: "controls",
  38: "equipment",
};
for (const [id, m, name, fields] of catalog) {
  let n = +id.slice(2);
  if ([2, 3, 28, 29].includes(n)) continue;
  let key = keys[n] || id;
  const extra =
    {
      6: "group",
      7: "category_id unit_id kg life storage allergens?",
      8: "dimension",
      9: "product_id from_id unit_id factor",
      11: "address contact origin? valid?",
      12: "address contact",
      15: "address",
      16: "warehouse_id zone storage",
      36: "product_id stage parameter measure minimum maximum due? valid?",
      41: "product_id customer_id price due valid minimum",
      18: "product_id supplier_id price due valid",
      31: "capacity start? end?",
      19: "supplier_id valid evidence",
      10: "product_id weight kg",
      38: "valid",
      27: "product_id warehouse_id minimum maximum conversion_id?",
    }[n] ||
    fields
      .split(", ")
      .map((f, i) => "field" + i + "?")
      .join(" ");
  define(key, m, name, "catalog", "code name " + extra);
  defs[key].labels = fields.split(", ");
}
const doc = (k, m, n, f, a) => define(k, "M0" + m, n, "doc", f, a);
const draft = {
  submit: "DRAFT",
  approve: "SUBMITTED",
  reject: "SUBMITTED",
  cancel: "DRAFT SUBMITTED APPROVED",
};
doc("purchase-orders", 3, "Đơn mua hàng", "supplier_id due items note?", {
  ...draft,
  receive: "APPROVED PARTIALLY_RECEIVED",
});
doc("purchase-receipts", 3, "Phiếu nhận hàng", "", {
  returnSupplier: "RECEIVED",
  reverse: "RECEIVED",
});
doc("purchase-returns", 3, "Trả nhà cung cấp", "");
define("inventory", "M04", "Tồn kho theo lô", "read", "", {
  transfer: "PASS",
  split: "PASS",
  merge: "PASS",
  label: "*",
});
define("stock-movements", "M04", "Thẻ kho", "read");
define("stock-reservations", "M04", "Giữ hàng", "read");
doc("disposals", 4, "Tiêu hủy", "lot_id qty note", draft);
doc("counts", 4, "Kiểm kê", "lot_id counted note", draft);
doc(
  "boms",
  5,
  "Công thức BOM",
  "product_id qty version due valid tolerance items allergens?",
  draft,
);
doc("manufacturing-orders", 5, "Lệnh sản xuất", "bom_id qty due note?", {
  confirm: "DRAFT",
  reserve: "CONFIRMED",
  consume: "RESERVED",
  complete: "CONSUMED",
  cancel: "DRAFT CONFIRMED RESERVED",
});
doc("quality-inspections", 6, "Phiếu kiểm tra", "", {
  submit: "PENDING",
  approve: "SUBMITTED",
  reject: "SUBMITTED",
});
doc(
  "sales-orders",
  7,
  "Đơn bán hàng",
  "customer_id due min_days items note? address?",
  {
    confirm: "DRAFT",
    reserve: "CONFIRMED",
    ship: "RESERVED",
    cancel: "DRAFT CONFIRMED RESERVED",
  },
);
doc("deliveries", 7, "Giao hàng", "", {
  deliver: "TRANSIT RELEASED",
  review: "QA_HOLD",
  returns: "DELIVERED FAILED PARTIAL",
});
doc("sales-returns", 7, "Hàng hoàn", "");
define("traceability", "M08", "Truy xuất nguồn gốc", "read", "", {
  forward: "*",
  backward: "*",
});
doc("recalls", 8, "Thu hồi sản phẩm", "lot_id note", {
  returns: "OPEN",
  close: "OPEN",
});
define("reports", "M08", "Báo cáo vận hành", "read");
doc("invoices", 9, "Hóa đơn", "source_id amount due note?", {
  confirm: "DRAFT",
  pay: "CONFIRMED PARTIAL",
  refund: "CREDIT",
  cancel: "DRAFT",
});
doc("payments", 9, "Phiếu thu chi", "distribution note");
for (const [k, m, n, f, a] of [
  [
    "offers",
    3,
    "Báo giá mua",
    "supplier_id due valid items",
    { convert: "DRAFT" },
  ],
  [
    "quotations",
    7,
    "Báo giá bán",
    "customer_id due valid items",
    { accept: "DRAFT", convert: "ACCEPTED" },
  ],
  [
    "incidents",
    6,
    "Sự cố nhiệt độ",
    "location_id temperature note",
    { close: "OPEN" },
  ],
  ["operations", 5, "Công đoạn", "mo_id name note?", { finish: "OPEN" }],
  [
    "schedules",
    5,
    "Lịch sản xuất",
    "mo_id line shift start end sanitation_id",
    { finish: "OPEN" },
  ],
  ["sanitation", 6, "Vệ sinh trước ca", "name evidence verdict", draft],
  ["corrections", 6, "Khắc phục", "name owner due note", { close: "OPEN" }],
  ["costs", 9, "Giá thành mẻ", "mo_id labor overhead", {}],
  ["backups", 1, "Nhật ký sao lưu", "due name evidence verdict", {}],
  [
    "complaints",
    8,
    "Khiếu nại",
    "delivery_id customer_id lot_id note evidence",
    { close: "OPEN" },
  ],
])
  doc(k, m, n, f, a);
define("comparison", "M03", "So sánh giá mua", "analysis");
define("planning", "M05", "Nhu cầu nguyên liệu", "analysis");
define("replenishment", "M04", "Bổ sung tồn kho", "analysis");
define("profit", "M08", "Lãi gộp theo sản phẩm", "analysis");
define("aging", "M09", "Tuổi nợ theo hóa đơn", "analysis");
define("cashflow", "M09", "Dòng tiền theo ngày", "analysis");
define("stock-summary", "M08", "Tồn và hạn dùng theo kho", "analysis");
for (const k of ["purchase-orders", "sales-orders", "manufacturing-orders"])
  defs[k].fields += " warehouse_id?";
const forms = {
  convert: "warehouse_id?",
  consume: "usage?",
  accept: "evidence",
  reverse: "note",
  review: "evidence verdict",
  submit: "",
  reject: "note",
  cancel: "note",
  receive:
    "product_id qty code vendor_lot made expiry location_id temperature evidence weight? origin? conversion_id?",
  returnSupplier: "qty note",
  transfer: "qty location_id code",
  split: "qty code",
  merge: "lot_id code",
  complete:
    "qty code made expiry location_id byproduct_id? byqty? bycode? note?",
  ship: "lot_id qty vehicle temperature",
  deliver: "counted evidence temperature",
  returns: "delivery_id qty code note",
  pay: "amount note",
  refund: "amount note",
  finish: "evidence",
  close: "evidence",
};
const extended = require("./extension/definitions");
Object.assign(modules, { M10: "Quản lý nhân sự", M11: "Quản lý tài liệu" });
Object.assign(defs, extended.resources);
for (const resource of Object.values(defs)) {
  if (resource.type === "catalog" && resource.key !== "employees") {
    resource.actions.reinstate = "INACTIVE";
    resource.actions.purge = "*";
  }
}
defs.DM48.fields = "code name expense_class behavior attachment_required?";
defs.DM31.fields += " hourly_capacity?";
defs.boms.fields += " loss_percent?";
defs.costs.fields = "mo_id labor? overhead? recovery? review_cost?";
defs.costs.actions = { approve: "SUBMITTED", reject: "SUBMITTED" };
defs.payments.fields += " fund_id?";
forms.pay += " fund_id?";
forms.refund += " fund_id?";
Object.assign(forms, extended.forms);
const permission = (a) =>
  (a === "purge" ? "delete" : null) ||
  extended.extra[a] ||
  {
    accept: "submit",
    reverse: "cancel",
    review: "approve",
    reserve: "confirm",
    consume: "confirm",
    ship: "confirm",
    deliver: "confirm",
    complete: "confirm",
    convert: "confirm",
    finish: "confirm",
    close: "approve",
    returns: "create",
    receive: "create",
    returnSupplier: "create",
    transfer: "update",
    split: "update",
    merge: "update",
    label: "print",
    forward: "view",
    backward: "view",
    pay: "confirm",
    refund: "confirm",
  }[a] ||
  a;
const rights = [
  "personal",
  "salary",
  "upload",
  "download",
  "archive",
  "calculate",
  "run",
  "convert",
  "pay",
  "all",
  "view",
  "create",
  "update",
  "delete",
  "submit",
  "approve",
  "reject",
  "confirm",
  "cancel",
  "export",
  "print",
];
const allows = (user, k, a) =>
  user.permissions.includes(k + "." + permission(a));
const drafts = [
  "offers",
  "quotations",
  "purchase-orders",
  "sales-orders",
  "manufacturing-orders",
  "boms",
  "invoices",
];
for (let key of drafts) defs[key].editable = true;
module.exports = { modules, defs, forms, rights, permission, allows };
