const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
let routeRevision = 0;
let token,
  user,
  meta,
  def,
  page = 1,
  filters = {},
  charts = [],
  cache = {},
  refreshing;
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const icon = (n) => '<i class="bi bi-' + n + '"></i>';
const btn = (a, t, cls = "", extra = "") =>
  '<button type="button" class="' +
  cls +
  '" data-act="' +
  a +
  '" ' +
  extra +
  ">" +
  t +
  "</button>";
const labels = {
  conversion_id: "Quy đổi đơn vị nhận",
  original: "Số lượng trước quy đổi",
  capacity: "Công suất mỗi ca",
  acceptance: "Bằng chứng chấp nhận",
  prices: "Bảng giá",
  certificate: "Hạn chứng nhận",
  warning: "Cảnh báo",
  reversal: "Phiếu đảo",
  review: "Đánh giá QA",
  deviation: "Sai lệch",
  delivery: "Biên nhận",
  warehouses: "Kho được phép",
  shortage: "Đề xuất",
  supply: "Đang về",
  demand: "Nhu cầu",
  revenue: "Doanh thu (₫)",
  profit: "Lãi gộp (₫)",
  cost: "Giá vốn (₫)",
  id: "ID",
  name: "Tên",
  username: "Tên đăng nhập",
  password: "Mật khẩu",
  current: "Mật khẩu hiện tại",
  role: "Vai trò",
  role_id: "Vai trò",
  permissions: "Quyền",
  active: "Hoạt động",
  code: "Mã",
  kind: "Loại",
  status: "Trạng thái",
  group: "Loại hàng",
  category_id: "Nhóm sản phẩm",
  unit_id: "Đơn vị cơ sở",
  kg: "Khối lượng tịnh (kg/đơn vị)",
  life: "Hạn dùng (ngày)",
  storage: "Bảo quản",
  allergens: "Dị ứng (cách nhau bằng dấu phẩy)",
  dimension: "Đại lượng",
  product_id: "Sản phẩm",
  from_id: "Đơn vị nguồn",
  factor: "Hệ số",
  address: "Địa chỉ",
  contact: "Liên hệ",
  origin: "Nguồn gốc",
  valid: "Hiệu lực đến",
  warehouse_id: "Kho",
  zone: "Loại khu",
  stage: "Công đoạn",
  parameter: "Chỉ tiêu",
  measure: "Đơn vị đo",
  minimum: "Tối thiểu",
  maximum: "Tối đa",
  supplier_id: "Nhà cung cấp",
  customer_id: "Khách hàng",
  due: "Ngày dự kiến",
  items: "Chi tiết sản phẩm",
  note: "Ghi chú / lý do",
  lot_id: "Lô",
  qty: "Số lượng",
  counted: "Số thực tế",
  version: "Phiên bản",
  tolerance: "Hao hụt tối đa (%)",
  bom_id: "Công thức",
  min_days: "Hạn còn lại (ngày)",
  source_id: "Phiếu nguồn",
  amount: "Số tiền (₫)",
  location_id: "Vị trí",
  temperature: "Nhiệt độ (°C)",
  mo_id: "Lệnh sản xuất",
  line: "Dây chuyền",
  shift: "Ca",
  start: "Bắt đầu",
  end: "Kết thúc",
  sanitation_id: "Vệ sinh",
  evidence: "Bằng chứng",
  verdict: "Đề xuất",
  owner: "Người phụ trách",
  labor: "Nhân công (₫)",
  overhead: "Chi phí chung (₫)",
  delivery_id: "Phiếu giao",
  vendor_lot: "Lô nhà cung cấp",
  made: "Ngày sản xuất",
  expiry: "Hạn sử dụng",
  weight: "Cân thực tế (kg)",
  byproduct_id: "Phụ phẩm",
  byqty: "Số phụ phẩm",
  bycode: "Mã lô phụ phẩm",
  vehicle: "Phương tiện",
  measurements: "Kết quả đo",
  equipment_id: "Thiết bị",
  price: "Đơn giá (₫)",
  created_at: "Ngày tạo",
  updated_at: "Cập nhật",
  creator: "Người lập",
  approver: "Người duyệt",
  held: "Đã giữ",
  available: "Khả dụng",
  location: "Vị trí",
  unit: "Đơn vị",
  action: "Thao tác",
  resource: "Tài nguyên",
  entity_id: "Mã đối tượng",
  doc_id: "Chứng từ",
  remaining: "Còn lại",
  done: "Đã thực hiện",
  lot: "Lô",
  customer: "Khách hàng",
  delivered: "Đã giao",
  partner: "Đối tác",
  input: "Đầu vào (kg)",
  output_mass: "Đầu ra (kg)",
  loss: "Hao hụt (kg)",
  loss_rate: "Hao hụt (%)",
  actual: "Sản lượng",
  paid: "Đã thanh toán",
  returned: "Đã trả",
  standards: "Tiêu chuẩn",
  output: "Lô đầu ra",
  snapshot: "Định mức đã chốt",
  lots: "Lô liên quan",
  reason: "Lý do",
  previous_data: "Trước thay đổi",
  new_data: "Sau thay đổi",
  side: "Loại nợ",
  unit_cost: "Giá thành đơn vị",
  materials: "Chi phí vật tư",
  resolution: "Kết quả",
  byproduct_mass: "Phụ phẩm (kg)",
  balance: "Số dư",
  delta: "Chênh lệch",
  submitted_by: "Người trình",
  parent_id: "Lô cha",
  child_id: "Lô con",
};
const actions = {
  accept: "Khách chấp nhận",
  reverse: "Đảo phiếu nhận",
  review: "QA đánh giá",
  view: "Xem",
  create: "Thêm mới",
  update: "Chỉnh sửa",
  delete: "Ngừng sử dụng",
  purge: "Xóa",
  submit: "Gửi duyệt",
  approve: "Phê duyệt",
  reject: "Từ chối",
  confirm: "Xác nhận",
  cancel: "Hủy phiếu",
  export: "Xuất Excel",
  print: "In",
  receive: "Nhận hàng",
  returnSupplier: "Trả nhà cung cấp",
  transfer: "Điều chuyển",
  split: "Tách lô",
  merge: "Gộp lô",
  label: "In tem QR",
  reserve: "Giữ hàng FEFO",
  consume: "Xuất dùng",
  complete: "Hoàn tất mẻ",
  ship: "Xuất giao",
  deliver: "Ghi kết quả giao",
  returns: "Nhận trả hàng",
  forward: "Truy xuôi",
  backward: "Truy ngược",
  close: "Đóng hồ sơ",
  pay: "Thanh toán",
  finish: "Hoàn tất",
  convert: "Chuyển thành đơn",
};
const states = {
  ACCEPTED: "Đã chấp nhận",
  REVERSED: "Đã đảo",
  QA_HOLD: "Chờ QA đánh giá",
  RELEASED: "Cho phép giao",
  ACTIVE: "Hoạt động",
  INACTIVE: "Đã khóa",
  DRAFT: "Nháp",
  SUBMITTED: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
  CANCELLED: "Đã hủy",
  PARTIALLY_RECEIVED: "Nhận một phần",
  RECEIVED: "Đã nhận",
  PENDING: "Chờ kiểm",
  PASS: "Đạt",
  FAIL: "Không đạt",
  QUARANTINE: "Cách ly",
  TRANSIT: "Đang giao",
  DISPOSAL: "Chờ hủy",
  BLOCKED: "Bị khóa",
  RECALLED: "Thu hồi",
  EXPIRED: "Hết hạn",
  RESERVED: "Đã giữ",
  CONFIRMED: "Đã xác nhận",
  CONSUMED: "Đã xuất dùng",
  COMPLETED: "Hoàn tất",
  SHIPPED: "Đã xuất",
  DELIVERED: "Đã giao",
  PARTIAL: "Một phần",
  FAILED: "Thất bại",
  OPEN: "Đang mở",
  CLOSED: "Đã đóng",
  PAID: "Đã thanh toán",
  CREDIT: "Cần hoàn tiền",
  CONVERTED: "Đã chuyển",
  MASS: "Khối lượng",
  COUNT: "Số đếm",
  AR: "Phải thu",
  AP: "Phải trả",
};
Object.assign(labels, {
  delivered_on: "Ngày giao thành công",
  limits: "Hạn mức theo kho",
  approval_limit: "Hạn mức duyệt mua (₫)",
  projected: "Tồn dự kiến",
  component_bom_id: "BOM con",
  level: "Cấp",
  distribution: "Phân bổ",
  payment_id: "Phiếu thu chi",
  invoice_id: "Hóa đơn",
  balance: "Số dư",
  cash_in: "Thu (₫)",
  cash_out: "Chi (₫)",
  net: "Dòng tiền ròng (₫)",
  overdue: "Ngày quá hạn",
  day: "Ngày",
  stock_value: "Giá trị (₫)",
  days_left: "Ngày còn lại",
  file: "Tệp sao lưu",
  automatic: "Tự động",
  tables: "Số bảng",
  documents: "Số chứng từ",
  direction: "Chiều tiền",
  refund: "Hoàn tiền",
  settlements: "Phân bổ",
});
Object.assign(actions, { refund: "Hoàn tiền", allocate: "Phân bổ thanh toán" });
Object.assign(states, { RUNNING: "Đang chạy", IN: "Thu", OUT: "Chi" });
const number = (v) =>
  Number(v).toLocaleString("vi-VN", { maximumFractionDigits: 6 });
function fmt(k, v) {
  if (v == null) return "—";
  if (typeof v === "boolean") return v ? "Có" : "Không";
  if (k === "status")
    return (
      '<span class="pill ' +
      ([
        "PASS",
        "ACTIVE",
        "APPROVED",
        "COMPLETED",
        "DELIVERED",
        "PAID",
      ].includes(v)
        ? "good"
        : [
              "QUARANTINE",
              "RECALLED",
              "BLOCKED",
              "FAILED",
              "EXPIRED",
              "REJECTED",
            ].includes(v)
          ? "bad"
          : ["SUBMITTED", "PENDING", "OPEN", "PARTIAL"].includes(v)
            ? "warn"
            : "") +
      '">' +
      esc(states[v] || actions[v] || v) +
      "</span>"
    );
  if (typeof v === "object")
    return Array.isArray(v) ? v.map((x) => fmt("", x)).join(" · ") : kv(v);
  if (typeof v === "string" && /^\d{4}-\d\d-\d\d/.test(v))
    return esc(v.slice(0, 10).split("-").reverse().join("/") + v.slice(10, 16));
  if (typeof v === "number")
    return (
      number(v) + (["price", "amount", "unit_cost"].includes(k) ? " ₫" : "")
    );
  return esc(
    states[v] ||
      actions[v] ||
      meta?.visible.find((d) => d.key === v)?.name ||
      v,
  );
}
const kv = (o) =>
  '<div class="grid">' +
  Object.entries(o)
    .filter(
      ([k, v]) =>
        v != null &&
        ![
          "requirements",
          "versions",
          "staff",
          "tree",
          "components",
          "settlements",
          "created_by",
          "approved_by",
          "marker",
          "item_id",
          "attrs",
          "history",
          "allocations",
          "customers",
          "items",
        ].includes(k),
    )
    .map(
      ([k, v]) =>
        '<div class="kv ' +
        (typeof v === "object" ? "wide" : "") +
        '"><small>' +
        esc(labels[k] || def?.labels?.[+k.slice(5)] || k) +
        "</small>" +
        fmt(k, v) +
        "</div>",
    )
    .join("") +
  "</div>";
function table(rows, cols, click = false, rowActions = () => []) {
  if (!rows?.length) return '<div class="empty">Chưa có dữ liệu</div>';
  return (
    '<div class="scroll"><table><thead><tr>' +
    cols.map((k) => "<th>" + esc(labels[k] || k) + "</th>").join("") +
    (click ? "<th></th>" : "") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (r) =>
          "<tr " +
          (click ? 'data-id="' + r.id + '"' : "") +
          ">" +
          cols.map((k) => "<td>" + fmt(k, r[k]) + "</td>").join("") +
          (click
            ? '<td class="row-actions">' +
              btn("detail", "Chi tiết") +
              rowActions(r)
                .map((action) =>
                  btn(
                    "row-action",
                    actions[action],
                    ["delete", "purge", "terminate"].includes(action)
                      ? "text-danger"
                      : "",
                    'data-name="' + action + '"',
                  ),
                )
                .join("") +
              "</td>"
            : "") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
let timeout;
function toast(msg) {
  if ($("dialog").open && $(".error")) {
    $(".error").textContent = msg;
    return;
  }
  $("#toast").textContent = msg;
  $("#toast").hidden = false;
  clearTimeout(timeout);
  timeout = setTimeout(() => ($("#toast").hidden = true), 4000);
}
const dialog = $("dialog");
let startedOnBackdrop = false;
function isBackdrop(event) {
  if (event.target !== dialog) return false;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  return (
    event.clientX < left ||
    event.clientX >= right ||
    event.clientY < top ||
    event.clientY >= bottom
  );
}
dialog.addEventListener("pointerdown", (event) => {
  startedOnBackdrop = isBackdrop(event);
});
dialog.addEventListener("click", (event) => {
  if (startedOnBackdrop && isBackdrop(event)) {
    event.stopPropagation();
    dialog.close();
  }
  startedOnBackdrop = false;
});
function modal(title, html) {
  $("article").innerHTML =
    '<div class="heading"><h2 id="dialog-title">' +
    esc(title) +
    "</h2>" +
    btn("dismiss", icon("x-lg"), "", 'aria-label="Đóng"') +
    "</div>" +
    html +
    '<div class="error" role="alert"></div>';
  if (!$("dialog").open) $("dialog").showModal();
  $("dialog").scrollTop = 0;
}
function signedOut() {
  token = null;
  $("dialog").close();
  $("#shell").hidden = true;
  $("#login").hidden = false;
  $("#sign").reset();
  showLoginPassword(false);
}
async function api(
  path,
  body,
  method = body ? "POST" : "GET",
  key = crypto.randomUUID(),
  retry = true,
) {
  const response = await fetch("/api/v1/" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-FreshERP": "1",
      Authorization: "Bearer " + token,
      "Idempotency-Key": key,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 401 && retry && !path.startsWith("auth/")) {
    try {
      await renew();
    } catch (e) {
      signedOut();
      throw e;
    }
    return api(path, body, method, key, false);
  }
  if (
    (path.includes("export=xlsx") || /\/(preview|download)\?/.test(path)) &&
    response.ok
  )
    return response.blob();
  const r = await response.json();
  if (!r.success) throw Object.assign(Error(r.message), { errors: r.errors });
  return r;
}
async function renew() {
  refreshing ??= api("auth/refresh", {}).finally(() => (refreshing = null));
  const { data } = await refreshing;
  token = data.token;
  user = data.user;
}
const can = (a) => user.permissions.includes(def.key + "." + a);
const navicons = [
  "shield-lock",
  "boxes",
  "cart3",
  "box-seam",
  "gear-wide-connected",
  "clipboard2-check",
  "truck",
  "diagram-3",
  "wallet2",
  "people",
  "folder2-open",
];
function nav() {
  $("nav").innerHTML =
    btn("home", icon("grid") + "Tổng quan", def ? "" : "selected") +
    Object.entries(meta.modules)
      .map(([m, n], j) => {
        const list = meta.visible.filter((d) => d.m === m);
        return list.length
          ? btn(
              "group",
              icon(navicons[j]) + esc(n) + icon("chevron-down"),
              m === def?.m ? "active" : "",
            ) +
              "<section " +
              (m === def?.m ? "" : "hidden") +
              ">" +
              list
                .map((d) =>
                  btn(
                    "page",
                    esc(d.name),
                    d === def ? "selected" : "",
                    'data-key="' + d.key + '"',
                  ),
                )
                .join("") +
              "</section>"
          : "";
      })
      .join("");
}
async function start() {
  meta = (await api("meta")).data;
  $("#login").hidden = true;
  $("#shell").hidden = false;
  $("#person").innerHTML =
    '<span class="avatar">' +
    esc(user.name[0].toUpperCase()) +
    "</span><div>" +
    esc(user.name) +
    "<small>" +
    esc(user.role) +
    "</small></div>";
  await route();
}
async function route() {
  if (!token) return;
  const revision = ++routeRevision;
  const isCurrent = () => revision === routeRevision && Boolean(token);
  $("dialog").close();
  document.body.classList.remove("compact");
  cache = {};
  filters = {};
  page = 1;
  const [key, id] = location.hash.slice(1).split("/");
  def = meta.visible.find((d) => d.key === key);
  nav();
  $("#crumb").textContent = def
    ? meta.modules[def.m] + "  /  " + def.name
    : "Tổng quan";
  $("main").innerHTML = '<div class="empty">Đang tải dữ liệu…</div>';
  charts.forEach((c) => c.destroy());
  charts = [];
  try {
    if (def) {
      await list();
      if (id) await details(+id);
      else if (def.key === "documents" && attachmentTarget) {
        try {
          await form("create");
        } finally {
          attachmentTarget = null;
        }
      }
    } else await dashboard(isCurrent);
  } catch (e) {
    if (!isCurrent()) return;
    if (def) $("main").textContent = e.message;
    else
      $("main").innerHTML =
        '<div class="dashboard"><div class="heading dashboard-heading"><h2>Tổng quan vận hành</h2>' +
        dashboardReload() +
        '</div><p role="alert">' +
        esc(e.message) +
        "</p></div>";
  }
}
function go(k) {
  $("#matches").innerHTML = "";
  $("#find").value = "";
  if (location.hash === "#" + k || (!location.hash && !k)) route();
  else location.hash = k;
}
window.addEventListener("hashchange", route);
const dashboardGroups = [
  {
    title: "Mua bán và kho",
    metrics: ["Tồn theo giá đã ghi ₫"],
    charts: [
      "Tình trạng đơn mua",
      "Tình trạng đơn bán",
      "Bán chạy · ₫",
      "Giá trị tồn theo kho · ₫",
      "Giá trị tồn theo nhóm · ₫",
    ],
  },
  {
    title: "Sản xuất và chất lượng",
    metrics: [
      "Kế hoạch hôm nay",
      "Lệnh trễ hạn",
      "Dòng vật tư thiếu",
      "Sản lượng kế hoạch",
      "Sản lượng thực tế",
      "Hoàn thành %",
      "Công suất hôm nay (kg)",
      "Hao hụt %",
      "Cần hiệu chuẩn",
    ],
    charts: [
      "Tình trạng kế hoạch sản xuất",
      "Sản lượng theo tháng · kg",
      "Kết quả kiểm tra",
    ],
  },
  {
    title: "Tài chính và nhân sự",
    metrics: [
      "Phải thu ₫",
      "Phải trả ₫",
      "Số dư quỹ ₫",
      "Chi phí đã duyệt ₫",
      "Nhân công ₫",
      "Nhân viên",
      "Đang làm việc",
      "Giờ công hôm nay",
      "Đi muộn",
      "Nghỉ phép",
      "Ca thiếu người",
    ],
    charts: [
      "Doanh thu theo tháng · ₫",
      "Chi phí đã duyệt theo nhóm · ₫",
      "Nhân sự theo phòng ban",
    ],
  },
];
const dashboardLead = ["Doanh thu ₫", "Đơn mua", "Đơn bán", "Lệnh sản xuất"];
const dashboardRisk = [
  "Đã hết hạn",
  "Sắp hết hạn",
  "Chờ kiểm tra",
  "Lô bị khóa",
];
const dashboardReload = () =>
  btn(
    "reload",
    icon("arrow-clockwise") + " Làm mới",
    "btn btn-light border",
    'aria-label="Làm mới"',
  );
const dashboardLabel = (value) =>
  /^\d{4}-\d{2}$/.test(value)
    ? value.slice(5) + "/" + value.slice(0, 4)
    : fmt("label", value);
const axisNumber = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

async function dashboard(isCurrent) {
  const {
    metrics,
    charts: sets,
    alerts,
    notices = [],
  } = (await api("dashboard")).data;
  if (!isCurrent()) return;
  $("#bell").classList.toggle("dot", alerts.length + notices.length > 0);
  const revenue = "Doanh thu theo tháng · ₫";
  const plots = Object.entries(sets).filter(([, rows]) => rows.length);
  const primary = plots.some(([key]) => key === revenue)
    ? revenue
    : plots[0]?.[0];

  const displayLabels = {
    "Doanh thu ₫": "Doanh thu lũy kế",
    "Sắp hết hạn": "Sắp hết hạn (7 ngày)",
  };
  function metricList(keys, className = "") {
    const cells = keys
      .filter((key) => metrics[key] != null)
      .map((key) => {
        const unit = key.match(/ (₫|%)$/)?.[0] || "";
        return (
          '<div class="metric"><dt>' +
          esc(displayLabels[key] || key.slice(0, key.length - unit.length)) +
          "</dt><dd>" +
          number(metrics[key]) +
          (unit ? "<span>" + unit + "</span>" : "") +
          "</dd></div>"
        );
      });
    return cells.length
      ? '<dl class="dashboard-metrics ' +
          className +
          '">' +
          cells.join("") +
          "</dl>"
      : "";
  }
  function chartPanel(key, featured = false) {
    const index = plots.findIndex(([title]) => title === key);
    if (index < 0) return "";
    const title = esc(key);
    const description = plots[index][1]
      .map(({ label, value }) => dashboardLabel(label) + " " + number(value))
      .join(", ");
    return (
      '<section class="dashboard-chart' +
      (featured ? " dashboard-primary" : "") +
      '"><h3>' +
      title +
      '</h3><div class="plot"><canvas id="chart' +
      index +
      '" role="img" aria-label="' +
      title +
      '" aria-description="' +
      esc(description) +
      '"></canvas></div></section>'
    );
  }
  const includedMetrics = new Set([
    ...dashboardLead,
    ...dashboardRisk,
    ...dashboardGroups.flatMap((g) => g.metrics),
  ]);
  const includedCharts = new Set(dashboardGroups.flatMap((g) => g.charts));
  const groups = [
    ...dashboardGroups,
    {
      title: "Báo cáo khác",
      metrics: Object.keys(metrics).filter((key) => !includedMetrics.has(key)),
      charts: plots
        .map(([key]) => key)
        .filter((key) => !includedCharts.has(key)),
    },
  ];
  const sections = groups
    .map(({ title, metrics: keys, charts: chartKeys }) => {
      const totals = metricList(keys);
      const panels = chartKeys
        .filter((key) => key !== primary)
        .map((key) => chartPanel(key))
        .join("");
      return totals || panels
        ? '<section class="dashboard-section"><h3 class="dashboard-section-title">' +
            title +
            "</h3>" +
            totals +
            (panels
              ? '<div class="dashboard-plots">' + panels + "</div>"
              : "") +
            "</section>"
        : "";
    })
    .join("");
  const risks = metricList(dashboardRisk);
  const attention =
    risks || alerts.length || notices.length
      ? '<section class="dashboard-attention"><h3>' +
        icon("bell") +
        " Cần chú ý</h3>" +
        risks +
        (alerts.length || notices.length
          ? btn(
              "alerts",
              "Xem thông báo " + icon("arrow-right"),
              "dashboard-alert-link",
              'aria-label="Xem thông báo"',
            )
          : "") +
        "</section>"
      : "";
  const lead = metricList(dashboardLead, "dashboard-lead");
  $("main").innerHTML =
    '<div class="dashboard"><div class="heading dashboard-heading"><div><h2>Tổng quan vận hành</h2><time class="muted">' +
    esc(
      new Intl.DateTimeFormat("vi-VN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Ho_Chi_Minh",
      }).format(new Date()),
    ) +
    "</time></div>" +
    dashboardReload() +
    "</div>" +
    lead +
    (primary || attention
      ? '<div class="dashboard-overview">' +
        attention +
        chartPanel(primary, true) +
        "</div>"
      : "") +
    sections +
    (notices.length
      ? '<section class="dashboard-table"><h3>Nhắc việc</h3>' +
        table(notices, ["name", "expiry", "status"]) +
        "</section>"
      : "") +
    (alerts.length
      ? '<section class="dashboard-table"><h3>Lô cần chú ý</h3>' +
        table(alerts, ["code", "name", "expiry", "status"]) +
        "</section>"
      : "") +
    (!lead && !primary && !attention && !sections
      ? '<p class="empty">Chưa có số liệu tổng quan.</p>'
      : "") +
    "</div>";

  plots.forEach(([title, rows], j) => {
    const ring = /Kết quả|Tình trạng/.test(title);
    const statusColors = {
      APPROVED: "#15803d",
      RECEIVED: "#15803d",
      DELIVERED: "#15803d",
      COMPLETED: "#15803d",
      CONFIRMED: "#256b84",
      SUBMITTED: "#a85d04",
      DRAFT: "#687789",
      CANCELLED: "#59495c",
      REJECTED: "#ad3836",
      Đạt: "#15803d",
      "Không đạt": "#ad3836",
    };
    const palette = ["#41987d", "#805267", "#463f69", "#a85d04", "#3b6f89"];
    charts.push(
      new Chart($("#chart" + j), {
        type: ring ? "doughnut" : "bar",
        data: {
          labels: rows.map((r) => dashboardLabel(r.label)),
          datasets: [
            {
              label: title,
              data: rows.map((r) => +r.value),
              backgroundColor: ring
                ? rows.map(
                    ({ label }, index) =>
                      statusColors[label] || palette[index % palette.length],
                  )
                : "#15803d",
              borderRadius: ring ? 2 : 4,
              maxBarThickness: 48,
            },
          ],
        },
        options: {
          locale: "vi-VN",
          indexAxis: "x",
          maintainAspectRatio: false,
          animation: false,
          plugins: { legend: { display: ring, position: "bottom" } },
          scales: ring
            ? {}
            : {
                x: {
                  grid: { display: false },
                  ticks: { maxRotation: 30, autoSkip: true },
                },
                y: {
                  beginAtZero: true,
                  ticks: {
                    maxTicksLimit: 5,
                    callback: (value) => axisNumber.format(value),
                  },
                  grid: { color: "#e4ebe7" },
                },
              },
        },
      }),
    );
  });
}
function columns() {
  if (
    def.key === "expense-summary" &&
    ["batch", "product"].includes(filters.group_by)
  )
    return [
      "code",
      "name",
      ...(filters.group_by === "batch" ? ["mo_id"] : []),
      "qty",
      "materials",
      "packaging",
      "labor",
      "direct",
      "overhead",
      "recovery",
      "amount",
      "unit_cost",
    ];
  if (
    def.key === "expense-summary" &&
    ["department", "category"].includes(filters.group_by)
  )
    return ["name", "actual", "share"];
  if (def.columns) return def.columns;
  if (extraColumns[def.key]) return extraColumns[def.key].split(" ");
  if (def.type === "analysis")
    return {
      aging: [
        "id",
        "code",
        "name",
        "side",
        "due",
        "amount",
        "paid",
        "balance",
        "overdue",
        "status",
      ],
      cashflow: ["day", "cash_in", "cash_out", "net"],
      "stock-summary": [
        "code",
        "name",
        "location",
        "status",
        "qty",
        "unit",
        "held",
        "available",
        "expiry",
        "days_left",
        "stock_value",
      ],
      comparison: [
        "id",
        "code",
        "name",
        "partner",
        "qty",
        "price",
        "due",
        "valid",
      ],
      profit: ["code", "name", "revenue", "cost", "profit"],
      planning: [
        ...(filters.group_by ? ["orders", "warehouse_id"] : []),
        "code",
        "name",
        "unit",
        "due",
        "demand",
        "available",
        "supply",
        "shortage",
      ],
      replenishment: [
        "code",
        "name",
        "location",
        "unit",
        "available",
        "demand",
        "supply",
        "projected",
        "minimum",
        "maximum",
        "shortage",
      ],
    }[def.key];
  return (
    {
      doc: [
        "id",
        "code",
        "name",
        "due",
        "amount",
        "status",
        "creator",
        "created_at",
      ],
      catalog: ["id", "code", "name", "status", "created_at"],
      users: ["id", "username", "name", "role", "status"],
      roles: ["id", "name"],
      "audit-logs": [
        "id",
        "username",
        "resource",
        "entity_id",
        "action",
        "created_at",
      ],
      "stock-movements": [
        "id",
        "doc_id",
        "code",
        "name",
        "qty",
        "unit",
        "status",
        "created_at",
      ],
      "stock-reservations": ["doc_id", "code", "name", "qty", "unit"],
      reports: ["id", "kind", "amount", "status", "created_at"],
    }[def.type === "read" ? def.key : def.type] || [
      "id",
      "code",
      "name",
      "location",
      "qty",
      "held",
      "available",
      "unit",
      "expiry",
      "status",
    ]
  );
}
const params = () => new URLSearchParams({ ...filters, page, limit: 15 });
async function list() {
  let d = def;
  let { data, meta: m } = await api(d.key + "?" + params());
  if (extraColumns[d.key]) data = data.map((r) => ({ ...r.attrs, ...r }));
  const tree =
    d.key === "org-tree" ? orgView((await api("organizations/tree")).data) : "";
  const extra = await extraFilters(d);
  const schedule =
    d.key === "backups" ? (await api("backups/schedule")).data : null;
  const stores =
    (d.type === "analysis" && !d.extension) ||
    [
      "production-plans",
      "mrp",
      "gantt",
      "capacities",
      "reports",
      "inventory",
      "invoices",
      "payments",
      "stock-movements",
      "stock-reservations",
    ].includes(d.key)
      ? await options("warehouses")
      : [];
  const summary = {
    aging: "Lọc theo hạn thanh toán. Số dư âm là khoản cần hoàn.",
    cashflow: "Tổng hợp tiền thực thu, thực chi theo ngày ghi nhận.",
    profit: "Ghi bán vào ngày giao thành công và trừ vào ngày khách trả.",
    planning: filters.group_by
      ? "Theo hạn giao. Tồn và nguồn cung hiển thị lượng phân cho từng kỳ, chưa ghi giữ kho."
      : "Nhu cầu chưa giữ và nguồn cung tính đến ngày chọn.",
    replenishment: "Đề xuất sau khi tính nguồn cung và nhu cầu theo kho.",
    "stock-summary": "Số dư hiện tại. Ngày còn lại tính đến mốc đã chọn.",
  }[d.key];
  if (def !== d) return;
  $("main").innerHTML =
    '<div class="heading"><div><h2>' +
    esc(d.name) +
    '</h2><span class="muted">' +
    m.total +
    " bản ghi</span></div><div>" +
    (schedule && can("create")
      ? btn(
          "backup",
          icon("database-check") + " Sao lưu ngay",
          "btn btn-success me-2",
        )
      : "") +
    (can("export")
      ? btn("export", icon("download") + " Excel", "me-2 border bg-white")
      : "") +
    (can("create") &&
    (d.key !== "employees" ||
      user.permissions.includes("employees.personal")) &&
    (d.key !== "documents" || can("upload")) &&
    d.fields &&
    !schedule &&
    (d.key !== "payments" || user.permissions.includes("invoices.confirm"))
      ? btn("create", icon("plus-lg") + " Thêm mới", "btn btn-success")
      : "") +
    "</div></div>" +
    (schedule
      ? '<p class="alert alert-success">' +
        (schedule.enabled
          ? "Sao lưu hằng ngày lúc " +
            esc(schedule.time) +
            " · Giờ Việt Nam · Tự kiểm tra phục hồi"
          : "Đã tắt lịch sao lưu") +
        "</p>"
      : "") +
    (summary ? '<p class="muted">' + summary + "</p>" : "") +
    '<div class="box"><form class="tools">' +
    extra +
    (stores.length
      ? select(
          "warehouse_id",
          stores.map((w) => [w.id, w.name]),
          filters.warehouse_id,
          false,
        ).replace("Chọn…", "Tất cả kho")
      : "") +
    '<input class="form-control" name="search" type="search" placeholder="Tìm mã, tên…" value="' +
    esc(filters.search) +
    '"><select class="form-select" name="status"><option value="">Tất cả trạng thái</option>' +
    Object.entries(states)
      .map(
        ([k, v]) =>
          '<option value="' +
          k +
          '" ' +
          (filters.status === k ? "selected" : "") +
          ">" +
          v +
          "</option>",
      )
      .join("") +
    "</select>" +
    Object.entries({ from: "Từ ngày", to: "Đến ngày" })
      .map(
        ([key, label]) =>
          '<label class="date-filter"><input class="form-control" type="date" name="' +
          key +
          '" value="' +
          esc(filters[key]) +
          '"' +
          (filters[key] ? "" : " data-empty") +
          "><span>" +
          label +
          "</span></label>",
      )
      .join("") +
    '<select class="form-select" name="sort"><option value="desc">Mới nhất</option><option value="asc" ' +
    (filters.sort === "asc" ? "selected" : "") +
    '>Cũ nhất</option></select><button class="btn btn-success">Lọc</button>' +
    btn("reset", "Đặt lại") +
    "</form>" +
    tree +
    (["gantt", "shift-assignments"].includes(d.key) ? timeline(data) : "") +
    table(
      data,
      columns(),
      d.type !== "analysis" || !!reportTarget(d.key),
      (row) => {
        if (d.type === "analysis") return [];
        const available = availableActions(d, row);
        return ["update", "delete", "terminate", "reinstate", "purge"].filter(
          (action) => available.includes(action),
        );
      },
    ) +
    '<div class="pager">' +
    btn("prev", icon("chevron-left"), "", page === 1 ? "disabled" : "") +
    "Trang " +
    page +
    " / " +
    Math.max(1, Math.ceil(m.total / 15)) +
    btn(
      "next",
      icon("chevron-right"),
      "",
      page * 15 >= m.total ? "disabled" : "",
    ) +
    "</div></div>";
  if (d.type === "analysis") {
    if (!["aging", "stock-summary"].includes(d.key))
      $(".tools [name=status]").remove();
    if (
      !d.columns &&
      !["aging", "cashflow", "profit", "planning"].includes(d.key)
    )
      $(".tools [name=from]").closest(".date-filter").remove();
    if (d.key === "comparison")
      $(".tools [name=to]").closest(".date-filter").remove();
  }
  for (const input of $$(".date-filter input")) {
    input.oninput = () => input.toggleAttribute("data-empty", !input.value);
  }
  $(".tools").onsubmit = (e) => {
    e.preventDefault();
    filters = Object.fromEntries(
      [...new FormData(e.target)].filter(([, v]) => v),
    );
    page = 1;
    list().catch((e) => toast(e.message));
  };
}
function reportTarget(k) {
  const target = {
    aging: "invoices",
    "stock-summary": "inventory",
    comparison: "offers",
    "quality-files": "documents",
    capacities: "production-plans",
  }[k];
  return meta.visible.some((d) => d.key === target) ? target : null;
}
function availableActions(d, r) {
  let choices = Object.entries(d.actions)
    .filter(([action, v]) => {
      const status =
        action === "reinstate" && d.type === "catalog" && !r.active
          ? "INACTIVE"
          : r.status;
      return v.states === "*" || v.states.split(" ").includes(status);
    })
    .map(([a]) => a);
  if (
    (["catalog", "users", "roles"].includes(d.type) ||
      (d.editable && r.status === "DRAFT" && r.created_by === user.id)) &&
    user.permissions.includes(d.key + ".update")
  )
    choices.push("update");
  if (d.key === "employees" && !user.permissions.includes("employees.personal"))
    choices = choices.filter(
      (a) => !["update", "transferStaff", "reinstate"].includes(a),
    );
  if (d.type === "catalog" && !r.active)
    choices = choices.filter((a) => a !== "update");
  if (d.extension && r.created_by === user.id)
    choices = choices.filter(
      (a) =>
        !["approve", "reject", "acceptChange", "approveSettlement"].includes(
          a,
        ) || d.key === "quality-inspections",
    );
  if (d.key === "documents" && r.versions?.[0]?.created_by !== user.id)
    choices = choices.filter((a) => a !== "editInfo");
  if (
    d.key !== "employees" &&
    ["catalog", "users"].includes(d.type) &&
    user.permissions.includes(d.key + ".delete") &&
    r.active
  )
    choices.push("delete");
  if (d.key === "users" && r.id === user.id)
    choices = choices.filter((a) => !["update", "delete", "purge"].includes(a));
  if (choices.includes("purge"))
    choices = [...choices.filter((a) => a !== "purge"), "purge"];
  if (
    d.key === "purchase-orders" &&
    user.limits?.[r.attrs.warehouse_id] != null &&
    r.amount > user.limits[r.attrs.warehouse_id]
  )
    choices = choices.filter((a) => a !== "approve");
  return choices;
}
let current;
async function details(id) {
  let r = (current = (await api(def.key + "/" + id)).data);
  const choices = availableActions(def, r);
  const warning =
    def.key === "suppliers" &&
    (!r.attrs.origin ||
      !r.attrs.valid ||
      r.attrs.valid < new Date().toISOString().slice(0, 10))
      ? '<p class="alert alert-warning">Thiếu hồ sơ nguồn gốc hoặc chứng nhận đã hết hạn</p>'
      : "";
  const history = r.history
    ?.map(
      (h) =>
        "<span>" +
        fmt("action", h.action) +
        " · " +
        esc(h.name || "") +
        (h.department_id
          ? " · Phòng #" +
            esc(h.department_id) +
            " · Chức vụ #" +
            esc(h.position_id)
          : "") +
        " · " +
        fmt("", h.created_at) +
        "</span>",
    )
    .join("");
  modal(
    def.name + " #" + id,
    warning +
      (history ? '<div class="steps">' + history + "</div>" : "") +
      kv({ ...r, ...r.attrs }) +
      (r.staff ? "<h3>Nhân viên</h3>" + table(r.staff, ["code", "name"]) : "") +
      (r.attrs?.requirements
        ? "<h3>Nhu cầu nguyên liệu</h3>" +
          table(r.attrs.requirements, [
            "name",
            "unit",
            "qty",
            "available",
            "incoming",
            "used",
            "safety",
            "shortage",
            "buy_unit",
            "packs",
            "buy_qty",
          ])
        : "") +
      (await fileTab(r)) +
      (r.attrs?.snapshot?.tree || r.attrs?.tree
        ? "<h3>Định mức theo cấp</h3>" +
          table(r.attrs.snapshot?.tree || r.attrs.tree, [
            "level",
            "bom_id",
            "version",
            "name",
            "qty",
            "unit",
            "component_bom_id",
          ])
        : "") +
      (r.settlements?.length
        ? "<h3>Phân bổ thanh toán</h3>" +
          table(r.settlements, [
            "payment_id",
            "invoice_id",
            "amount",
            "created_at",
          ])
        : "") +
      (r.items?.length
        ? "<h3>Chi tiết sản phẩm</h3>" +
          table(r.items, [
            "name",
            "unit",
            "lot",
            "qty",
            "price",
            "done",
            "remaining",
            ...(r.items[0].shortage != null ? ["shortage"] : []),
          ])
        : "") +
      (r.allocations?.length
        ? "<h3>Lô đã giữ</h3>" + table(r.allocations, ["lot_id", "code", "qty"])
        : "") +
      (r.customers
        ? "<h3>Đối chiếu thu hồi</h3>" +
          table(r.customers, [
            "delivery_id",
            "customer",
            "lot_id",
            "delivered",
            "remaining",
          ])
        : "") +
      '<div class="actions">' +
      choices
        .map((a) =>
          btn(
            "action",
            actions[a],
            ["reject", "cancel", "delete", "purge"].includes(a)
              ? "btn btn-outline-danger"
              : "btn btn-success",
            'data-name="' + a + '"',
          ),
        )
        .join("") +
      "</div>",
  );
}
const sources = {
  conversion_id: "conversions",
  role_id: "roles",
  category_id: "categories",
  unit_id: "units",
  from_id: "units",
  product_id: "products",
  byproduct_id: "products",
  supplier_id: "suppliers",
  customer_id: "customers",
  warehouse_id: "warehouses",
  location_id: "locations",
  lot_id: "inventory",
  bom_id: "boms",
  mo_id: "manufacturing-orders",
  delivery_id: "deliveries",
  equipment_id: "equipment",
  sanitation_id: "sanitation",
};
const enums = {
  stage: ["Đầu vào", "Thành phẩm", "Hàng hoàn", "Tất cả"],
  zone: ["PENDING", "PASS", "QUARANTINE", "TRANSIT", "DISPOSAL"],
  dimension: ["MASS", "COUNT"],
  verdict: ["PASS", "FAIL"],
};
const numeric =
  "capacity qty kg life factor minimum maximum min_days temperature tolerance weight byqty amount counted labor overhead price".split(
    " ",
  );
async function options(k) {
  if (!cache[k])
    cache[k] = (async () => {
      if (!meta.visible.some((v) => v.key === k)) return [];
      let all = [],
        p = 1,
        m;
      do {
        let r = await api(k + "?limit=200&page=" + p++);
        m = r.meta;
        all.push(...r.data.filter((x) => x.active !== 0));
      } while ((p - 1) * 200 < m.total);
      return all;
    })();
  return cache[k];
}
function input(k, type, v, required = true, attr = "") {
  return (
    '<input class="form-control" type="' +
    type +
    '" name="' +
    k +
    '" value="' +
    esc(v) +
    '" ' +
    (required ? "required" : "") +
    " " +
    (type === "number" ? 'step="any"' : "") +
    " " +
    attr +
    ">"
  );
}
function select(k, rows, v, required = true) {
  return (
    '<select class="form-select" name="' +
    k +
    '" ' +
    (required ? "required" : "") +
    '><option value="">Chọn…</option>' +
    rows
      .map(
        ([id, label]) =>
          '<option value="' +
          esc(id) +
          '" ' +
          (id == v ? "selected" : "") +
          ">" +
          esc(label) +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
async function line(item = {}) {
  const rows = await options("products");
  const boms =
    def.key === "boms"
      ? (await options("boms")).filter((b) => b.status === "APPROVED")
      : [];
  const child =
    def.key === "boms"
      ? '<label class="wide">BOM con · bỏ trống để lấy trực tiếp từ kho' +
        select(
          "component_bom_id",
          boms.map((b) => [
            b.id,
            (rows.find((p) => p.id === b.attrs.product_id)?.name || "") +
              " · " +
              b.attrs.version +
              " #" +
              b.id,
          ]),
          item.component_bom_id,
          false,
        ) +
        "</label>"
      : "";
  return (
    '<div class="line"><label>Sản phẩm' +
    select(
      "product_id",
      rows.map((x) => [x.id, x.code + " · " + x.name]),
      item.product_id,
    ) +
    "</label><label>Số lượng" +
    input("qty", "number", item.qty ?? 1, true, 'min="0.0001"') +
    "</label><label>Đơn giá (₫)" +
    input("price", "number", item.price ?? 0, true, 'min="0"') +
    "</label>" +
    btn("remove", icon("trash")) +
    child +
    "</div>"
  );
}
async function field(raw, r, a) {
  let k = raw.replace("?", ""),
    req = !raw.endsWith("?"),
    v = r.attrs?.[k] ?? r[k],
    control;
  let label = labels[k] || def?.labels?.[+k.slice(5)] || k;
  const custom = await extraField(k, v, req, label);
  if (custom != null) return custom;
  if (k === "distribution") {
    const bills = (await options("invoices")).filter((x) =>
      ["CONFIRMED", "PARTIAL"].includes(x.status),
    );
    return (
      '<div class="wide"><h3>Phân bổ theo hóa đơn</h3><p class="muted">Nhập số tiền trên từng dòng cùng đối tác và loại nợ. Bỏ trống các hóa đơn khác.</p>' +
      (bills.length
        ? bills
            .map((x) => {
              const due = Number((x.amount - x.attrs.paid).toFixed(2));
              return (
                "<label>" +
                esc(x.name) +
                " · " +
                esc(x.code) +
                " · " +
                fmt("side", x.attrs.side) +
                " · còn " +
                number(due) +
                " ₫" +
                input(
                  "distribution",
                  "number",
                  "",
                  false,
                  'min="0.01" max="' + due + '" data-invoice="' + x.id + '"',
                ) +
                "</label>"
              );
            })
            .join("")
        : "Chưa có hóa đơn chờ thanh toán.") +
      "</div>"
    );
  }
  if (k === "usage")
    return (
      '<div class="wide"><h3>Tiêu hao thực tế</h3>' +
      current.allocations
        .map(
          (x) =>
            "<label>" +
            esc(x.code) +
            " · đã giữ " +
            number(x.qty) +
            input(
              "usage",
              "number",
              x.qty,
              true,
              'min="0" max="' + x.qty + '" data-lot="' + x.lot_id + '"',
            ) +
            "</label>",
        )
        .join("") +
      "</div>"
    );
  if (k === "items")
    return (
      '<section class="wide"><h3>Chi tiết sản phẩm</h3><div id="lines">' +
      (await Promise.all((r.items?.length ? r.items : [{}]).map(line))).join(
        "",
      ) +
      "</div>" +
      btn("line", "+ Thêm dòng", "btn btn-light") +
      "</section>"
    );
  if (k === "limits")
    return (
      '<div class="wide"><h3>Hạn mức duyệt đơn mua theo kho</h3><p class="muted">Chỉ nhập cho kho đã chọn. Bỏ trống nếu không giới hạn.</p>' +
      (await options("warehouses"))
        .map(
          (w) =>
            "<label>" +
            esc(w.name) +
            " (₫)" +
            input(
              "limits",
              "number",
              v?.find((l) => l.warehouse_id === w.id)?.approval_limit,
              false,
              'min="0" data-warehouse="' + w.id + '"',
            ) +
            "</label>",
        )
        .join("") +
      "</div>"
    );
  if (k === "warehouses")
    return (
      '<div class="wide"><h3>Phạm vi kho (bỏ trống để áp dụng tất cả)</h3>' +
      (await options(k))
        .map(
          (x) =>
            '<label class="check"><input name="warehouses" type="checkbox" value="' +
            x.id +
            '" ' +
            (v?.includes(x.id) ? "checked" : "") +
            ">" +
            esc(x.name) +
            "</label>",
        )
        .join("") +
      "</div>"
    );
  if (k === "permissions")
    return (
      '<div class="wide scroll"><table><thead><tr><th>Chức năng</th>' +
      meta.rights.map((p) => "<th>" + actions[p] + "</th>").join("") +
      "</tr></thead><tbody>" +
      meta.resources
        .map(
          (key) =>
            "<tr><td>" +
            esc(meta.visible.find((d) => d.key === key)?.name || key) +
            "</td>" +
            meta.rights
              .map(
                (p) =>
                  '<td><input type="checkbox" name="permissions" value="' +
                  key +
                  "." +
                  p +
                  '" ' +
                  (v?.includes(key + "." + p) ? "checked" : "") +
                  "></td>",
              )
              .join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table></div>"
    );
  if (k === "measurements")
    return current.attrs.standards
      .map(
        (s) =>
          "<label>" +
          esc(
            s.parameter +
              " (" +
              s.measure +
              ") · " +
              s.minimum +
              " – " +
              s.maximum,
          ) +
          input(k, "number", "") +
          "</label>",
      )
      .join("");
  if (k === "amount" && r.amount) v = r.amount;
  if (k === "active")
    control = select(
      k,
      [
        [1, "Hoạt động"],
        [0, "Đã khóa"],
      ],
      v,
    );
  else if (enums[k])
    control = select(
      k,
      enums[k].map((x) => [x, states[x] || x]),
      v,
      req,
    );
  else if (k === "source_id" || sources[k]) {
    let rows =
      k === "source_id"
        ? [
            ...(await options("deliveries")),
            ...(await options("purchase-receipts")),
          ]
        : await options(sources[k]);
    if (a === "receive" && k === "product_id")
      rows = rows.filter((x) =>
        current.items.some((i) => i.product_id === x.id && i.remaining > 0),
      );
    if (a === "ship" && k === "lot_id")
      rows = rows.filter((x) =>
        current.allocations.some((i) => i.lot_id === x.id),
      );
    if (a === "returns" && k === "delivery_id")
      rows = rows.filter((x) =>
        current.customers.some(
          (i) => i.delivery_id === x.id && +i.remaining > 0,
        ),
      );
    if (k === "location_id" && ["receive", "complete", "transfer"].includes(a))
      rows = rows.filter(
        (x) => x.attrs.zone === (a === "transfer" ? "PASS" : "PENDING"),
      );
    if (k === "bom_id") rows = rows.filter((x) => x.status === "APPROVED");
    control = rows.length
      ? select(
          k,
          rows.map((x) => [
            x.id,
            [x.code, x.name || x.attrs?.version, "#" + x.id]
              .filter(Boolean)
              .join(" · "),
          ]),
          v,
          req,
        )
      : input(k, "number", v, req, 'placeholder="ID"');
  } else {
    let type = numeric.includes(k)
      ? "number"
      : ["made", "expiry", "due", "valid"].includes(k)
        ? "date"
        : ["start", "end"].includes(k)
          ? "datetime-local"
          : ["password", "current"].includes(k)
            ? "password"
            : "text";
    control = input(
      k,
      type,
      v,
      req,
      k === "password" ? 'minlength="10" autocomplete="new-password"' : "",
    );
  }
  return "<label>" + esc(label) + (req ? " *" : "") + control + "</label>";
}
async function form(a, { fromRow = false } = {}) {
  let create = a === "create",
    edit = a === "update",
    personal = a === "profile",
    r = personal
      ? { name: user.name }
      : edit || a === "editInfo"
        ? current
        : create && def.key === "documents" && attachmentTarget
          ? attachmentTarget
          : {};
  let fields = personal
    ? "name current password?"
    : create || edit
      ? def.fields
      : a === "delete"
        ? ""
        : def.actions[a].fields;
  if (edit && def.key === "users") fields += "? active";
  const html = (
    await Promise.all(
      fields
        .split(" ")
        .filter(Boolean)
        .map((k) => field(k, r, a)),
    )
  ).join("");
  let title = personal ? "Cài đặt tài khoản" : actions[a] + " · " + def.name;
  const confirmation =
    a === "purge"
      ? "Xóa vĩnh viễn “" +
        esc(current.username || current.name || current.code) +
        "”? Thao tác này không thể hoàn tác."
      : "Xác nhận thực hiện với bản ghi #" + current?.id + "?";
  modal(
    title,
    '<form id="entry"><div class="grid">' +
      (html || '<p class="wide">' + confirmation + "</p>") +
      '</div><div class="actions">' +
      btn("dismiss", "Đóng") +
      '<button class="btn btn-success">Xác nhận</button></div></form>',
  );
  let key = crypto.randomUUID(),
    last;
  $("#entry").onsubmit = async (e) => {
    e.preventDefault();
    let form = e.target,
      button = form.querySelector("[type=submit],button:not([type])"),
      data = {};
    for (let el of form.elements) {
      let k = el.name,
        v = el.value;
      if (!k || v === "" || el.closest(".line") || k === "permissions")
        continue;
      if (k === "employee_ids" || k === "batch_ids") {
        if (el.checked) (data[k] ??= []).push(+v);
        continue;
      }
      if (k === "upload") {
        const file = el.files[0];
        try {
          const url = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
          data.upload = { filename: file.name, base64: url.split(",")[1] };
        } catch {
          return toast("Không đọc được tệp");
        }
        continue;
      }
      if (k === "limits") {
        data.limits ??= [];
        data.limits.push({
          warehouse_id: +el.dataset.warehouse,
          approval_limit: +v,
        });
      } else if (k === "distribution") {
        data.distribution ??= [];
        data.distribution.push({ invoice_id: +el.dataset.invoice, amount: +v });
      } else if (k === "usage") {
        data.usage ??= [];
        if (+v > 0) data.usage.push({ lot_id: +el.dataset.lot, qty: +v });
      } else if (k === "measurements") (data[k] ??= []).push(Number(v));
      else
        data[k] =
          k === "active"
            ? v === "1"
            : el.type === "number" || k.endsWith("_id")
              ? Number(v)
              : v;
    }
    if ($("#lines"))
      data.items = $$(".line").map((l) =>
        Object.fromEntries(
          [...l.querySelectorAll("[name]")]
            .filter((el) => el.value !== "")
            .map((el) => [el.name, Number(el.value)]),
        ),
      );
    if (fields.includes("distribution") && !data.distribution) {
      toast("Chọn ít nhất một hóa đơn");
      return;
    }
    if (fields.includes("warehouses"))
      data.warehouses = new FormData(form).getAll("warehouses").map(Number);
    if (fields.includes("permissions"))
      data.permissions = new FormData(form).getAll("permissions");
    if (last && last !== JSON.stringify(data)) key = crypto.randomUUID();
    last = JSON.stringify(data);
    if (
      !create &&
      !personal &&
      html &&
      !confirm("Xác nhận " + actions[a].toLowerCase() + "?")
    )
      return;
    button.disabled = true;
    try {
      await api(
        personal
          ? "auth/profile"
          : def.key +
              (create
                ? ""
                : "/" + current.id + (edit || a === "delete" ? "" : "/" + a)),
        data,
        edit ? "PUT" : a === "delete" ? "DELETE" : "POST",
        key,
      );
      $("dialog").close();
      cache = {};
      toast(a === "purge" ? "Đã xóa mục đã chọn" : "Đã lưu thành công");
      if (personal) {
        if (data.password) return signedOut();
        await renew();
        await start();
      } else {
        if (a === "purge" && location.hash === "#" + def.key + "/" + current.id)
          go(def.key);
        else {
          await list();
          if (!fromRow && ["delete", "reinstate", "terminate"].includes(a))
            await details(current.id);
        }
      }
    } catch (err) {
      toast(err.message);
      if ($("dialog").open) $("dialog .error").textContent = err.message;
      for (let issue of err.errors || []) {
        const el = form.querySelector(
          '[name="' + CSS.escape(issue.path[0] || "") + '"]',
        );
        if (el) {
          el.setCustomValidity("Kiểm tra lại giá trị trường này");
          el.oninput = () => el.setCustomValidity("");
          el.reportValidity();
          break;
        }
      }
    } finally {
      button.disabled = false;
    }
  };
}
function treeView({ lots, edges }) {
  const branch = (l, depth = 0) =>
    "<li><b>" +
    esc(l.code) +
    "</b> · " +
    esc(l.name) +
    " · " +
    number(l.qty) +
    " " +
    esc(l.unit) +
    (depth > 40
      ? ""
      : "<ul>" +
        edges
          .filter((e) => e.parent_id === l.id)
          .map((e) =>
            branch(
              lots.find((node) => node.id === e.child_id),
              depth + 1,
            ),
          )
          .join("") +
        "</ul>") +
    "</li>";
  return (
    "<ul>" +
    lots
      .filter((l) => !edges.some((e) => e.child_id === l.id))
      .map((l) => branch(l))
      .join("") +
    "</ul>"
  );
}
async function run(a) {
  if (["forward", "backward"].includes(a)) {
    const tree = (await api("traceability/lots/" + current.id + "/" + a)).data;
    modal(
      actions[a],
      table(tree.lots, [
        "id",
        "code",
        "name",
        "qty",
        "doc_id",
        "source_id",
        "partner",
        "status",
      ]) +
        "<h3>Quan hệ giữa các lô</h3>" +
        treeView(tree) +
        "<h3>Chứng từ liên quan</h3>" +
        table(tree.documents, [
          "id",
          "kind",
          "partner",
          "lot_id",
          "qty",
          "status",
        ]),
    );
  } else if (a === "label") {
    let { row, qr } = (await api("inventory/" + current.id + "/label")).data;
    modal(
      row.code + " · " + row.name,
      '<img alt="Mã QR" src="' +
        qr +
        '">' +
        kv({ made: row.made, expiry: row.expiry, location: row.location }) +
        btn("print", "In tem", "btn btn-success"),
    );
  } else await form(a);
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"),
    row = e.target.closest("tr[data-id]");
  if (!e.target.closest(".finder")) $("#matches").innerHTML = "";
  if (
    !e.target.closest("aside") &&
    innerWidth <= 900 &&
    !e.target.closest("[data-act=menu]")
  )
    document.body.classList.remove("compact");
  try {
    if (row && b?.dataset.act === "row-action") {
      const resource = def;
      const record = (await api(resource.key + "/" + row.dataset.id)).data;
      if (def !== resource) return;
      const action = b.dataset.name;
      if (!availableActions(resource, record).includes(action)) {
        await list();
        return toast("Thao tác này không còn khả dụng.");
      }
      current = record;
      return await form(action, { fromRow: true });
    }
    if (row && reportTarget(def?.key))
      return go(reportTarget(def.key) + "/" + row.dataset.id);
    if (row) return await details(+row.dataset.id);
    if (!b) return;
    if (await handleExtension(b)) return;
    switch (b.dataset.act) {
      case "dismiss":
        $("dialog").close();
        break;
      case "menu":
        document.body.classList.toggle("compact");
        break;
      case "home":
        go("");
        break;
      case "page":
        go(b.dataset.key);
        break;
      case "group":
        b.nextElementSibling.hidden = !b.nextElementSibling.hidden;
        break;
      case "reload": {
        const restoreFocus =
          b === document.activeElement && b.closest(".dashboard");
        await route();
        if (restoreFocus) $('.dashboard [data-act="reload"]')?.focus();
        break;
      }
      case "reset":
        await route();
        break;
      case "prev":
        page--;
        await list();
        break;
      case "next":
        page++;
        await list();
        break;
      case "profile":
      case "create":
        await form(b.dataset.act);
        break;
      case "action":
        await run(b.dataset.name);
        break;
      case "line":
        $("#lines").insertAdjacentHTML("beforeend", await line());
        break;
      case "remove":
        if ($$(".line").length > 1) b.closest(".line").remove();
        else toast("Cần ít nhất một dòng sản phẩm");
        break;
      case "logout":
        modal(
          "Xác nhận đăng xuất",
          '<p id="logout-message">Bạn có muốn đăng xuất khỏi hệ thống?</p>' +
            '<div class="actions">' +
            btn("dismiss", "Hủy", "btn btn-light", "autofocus") +
            btn("confirm-logout", "Đăng xuất", "btn btn-danger") +
            "</div>",
        );
        break;
      case "confirm-logout":
        b.disabled = true;
        try {
          await api("auth/logout", {});
          signedOut();
        } finally {
          b.disabled = false;
        }
        break;
      case "alerts":
        modal(
          "Thông báo",
          table(
            await api("dashboard").then(({ data }) =>
              data.alerts.concat(data.notices || []),
            ),
            ["code", "name", "expiry", "status"],
          ),
        );
        break;
      case "backup":
        if (confirm("Tạo bản sao mã hóa và kiểm tra phục hồi ngay?")) {
          b.disabled = true;
          try {
            toast("Đang sao lưu…");
            await api("backups/run", {});
            toast("Đã sao lưu và kiểm tra phục hồi");
            await list();
          } finally {
            b.disabled = false;
          }
        }
        break;
      case "print":
        window.print();
        break;
      case "export": {
        let link = document.createElement("a");
        link.href = URL.createObjectURL(
          await api(def.key + "?" + params() + "&export=xlsx"),
        );
        link.download = def.key + "-trang-" + page + ".xlsx";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        break;
      }
    }
  } catch (e) {
    toast(e.message);
  }
});
$("#find").oninput = (e) => {
  const clean = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replaceAll("đ", "d");
  $("#matches").innerHTML = e.target.value
    ? meta.visible
        .filter((d) => clean(d.name).includes(clean(e.target.value)))
        .map((d) => btn("page", esc(d.name), "", 'data-key="' + d.key + '"'))
        .join("") || "Không tìm thấy"
    : "";
};
function showLoginPassword(visible) {
  $("#loginPassword").type = visible ? "text" : "password";
  const toggle = $("#showLoginPassword");
  toggle.setAttribute("aria-pressed", String(visible));
  toggle.setAttribute("aria-label", visible ? "Ẩn mật khẩu" : "Hiện mật khẩu");
  toggle.firstElementChild.className = visible
    ? "bi bi-eye-slash"
    : "bi bi-eye";
}
$("#showLoginPassword").onclick = () => {
  showLoginPassword($("#loginPassword").type === "password");
};
$("#sign").onsubmit = async (e) => {
  e.preventDefault();
  $("#loginError").textContent = "";
  try {
    const { data } = await api(
      "auth/login",
      Object.fromEntries(new FormData(e.target)),
    );
    token = data.token;
    user = data.user;
    e.target.reset();
    showLoginPassword(false);
    await start();
  } catch (e) {
    $("#loginError").textContent = e.message;
  }
};
renew().then(start).catch(signedOut);
