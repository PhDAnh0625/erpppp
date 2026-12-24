// Dùng lại form, bảng và quyền được cấp từ /meta.
Object.assign(labels, {
  claimed: "Lượng đã dành trong kế hoạch",
  requested_by: "Người đề nghị",
  orders: "Đơn bán nguồn",
  intermediates: "Bán thành phẩm cần sản xuất",
  buy_unit: "Đơn vị mua",
  packs: "Số đơn vị mua",
  buy_qty: "Mua theo đơn vị gốc",
  share: "Tỷ trọng (%)",
  direct: "Chi trực tiếp",
  packaging: "Bao bì",
  category: "Danh mục",
  skill: "Kỹ năng bắt buộc",
  certificate_ref: "Chứng nhận áp dụng",
  capacity_kg: "Theo kg",
  review_cost: "Trình duyệt giá thành",
  org_type: "Loại đơn vị",
  org_id: "Đơn vị",
  parent_id: "Cấp trên",
  tax_code: "Mã số thuế",
  email: "Email",
  phone: "Điện thoại",
  leader_id: "Người phụ trách",
  founded: "Ngày thành lập",
  rank_level: "Cấp bậc",
  department_id: "Phòng ban",
  position_id: "Chức vụ",
  joined: "Ngày vào làm",
  employment: "Tình trạng làm việc",
  manager_id: "Quản lý trực tiếp",
  user_id: "Tài khoản",
  birth: "Ngày sinh",
  gender: "Giới tính",
  avatar_id: "Tài liệu ảnh đại diện",
  employee_type: "Loại nhân viên",
  skills: "Kỹ năng",
  employee_id: "Nhân viên",
  employee_ids: "Nhân viên",
  contract_type: "Loại hợp đồng",
  salary: "Lương cơ bản (₫)",
  allowance: "Phụ cấp (₫)",
  file_id: "Tài liệu",
  clock_in: "Bắt đầu ca",
  clock_out: "Kết thúc ca",
  pause_minutes: "Nghỉ (phút)",
  required_staff: "Nhân sự yêu cầu",
  line_id: "Dây chuyền",
  shift_id: "Ca làm việc",
  repeat_days: "Số ngày liên tiếp (1–7)",
  assignment_id: "Lịch phân công",
  step: "Công đoạn",
  supervisor_id: "Tổ trưởng",
  qualification: "Chứng nhận yêu cầu",
  actual_start: "Vào việc",
  actual_end: "Kết thúc thực tế",
  absent: "Vắng mặt",
  leave_type_id: "Loại nghỉ",
  hourly_rate: "Đơn giá giờ (₫)",
  overtime_factor: "Hệ số tăng ca",
  pay_mode: "Cách tính lương",
  bonus: "Thưởng (₫)",
  deduction: "Khấu trừ (₫)",
  fund_id: "Quỹ",
  destination_id: "Quỹ đích",
  order_id: "Đơn bán nguồn",
  safety: "Tồn an toàn",
  cleaning: "Vệ sinh (giờ)",
  changeover: "Chuyển đổi (giờ)",
  plan_id: "Kế hoạch",
  hourly_capacity: "Năng suất (kg/giờ)",
  loss_percent: "Hao hụt đầu vào chưa có trong BOM (%)",
  recovery: "Giá trị thu hồi (₫)",
  fund_type: "Loại quỹ",
  opening: "Đầu kỳ",
  closing: "Cuối kỳ",
  expense_class: "Nhóm chi phí",
  behavior: "Đặc tính",
  attachment_required: "Bắt buộc đính kèm",
  recipient: "Người nhận",
  expense_id: "Phiếu chi phí",
  basis: "Tiêu thức",
  batch_ids: "Mẻ phân bổ",
  domain: "Phạm vi",
  document_type_id: "Loại tài liệu",
  serial: "Số hiệu",
  issuer: "Đơn vị ban hành",
  issued: "Ngày ban hành",
  description: "Mô tả",
  upload: "Tệp PDF, PNG hoặc JPEG",
  target_id: "ID đối tượng liên kết",
  resource: "Loại đối tượng",
  members: "Số nhân viên",
  active_count: "Đang làm việc",
  absent_count: "Nghỉ phép",
  department: "Phòng ban",
  hours: "Giờ có mặt",
  overtime: "Tăng ca",
  direct_hours: "Giờ trực tiếp",
  missing: "Thiếu người",
  staffing: "Nhân sự",
  progress: "Tiến độ (%)",
  operating: "Lãi hoạt động",
  margin: "Biên gộp (%)",
  selling: "Chi phí bán hàng",
  management: "Chi phí quản lý",
  variance: "Chênh lệch",
  actual: "Thực tế",
  production: "Cần sản xuất",
  onHand: "Khả dụng",
  planned: "Đang sản xuất",
  requirements: "Nhu cầu nguyên liệu",
  incoming: "Đang về",
  used: "Đã phân cho kế hoạch khác",
  late: "Đi muộn (phút)",
  early: "Về sớm (phút)",
  base: "Tiền công",
  gross: "Tổng thu nhập",
  revision: "Phiên bản",
  proposal: "Đề xuất tính lại",
  lines: "Chi tiết",
  charges: "Chi phí đã phân bổ",
  filename: "Tên tệp",
  reason: "Lý do",
  manager: "Quản lý",
  load: "Tải yêu cầu",
  previous_id: "Bản trước",
  next_id: "Bản tiếp",
  request_id: "Đề xuất mua",
  version_id: "Phiên bản tệp",
});
Object.assign(states, {
  PROBATION: "Thử việc",
  ON_LEAVE: "Đang nghỉ phép",
  SUSPENDED: "Tạm đình chỉ",
  TERMINATED: "Đã nghỉ việc",
  PLANNED: "Đã phân công",
  PRESENT: "Đã vào ca",
  ABSENT: "Vắng mặt",
  ADJUSTING: "Chờ điều chỉnh",
  CALCULATED: "Đã tính",
  IN_PROGRESS: "Đang thực hiện",
  SUPERSEDED: "Đã thay thế",
  PENDING_APPROVAL: "Chờ phê duyệt",
  ARCHIVED: "Đã lưu trữ",
  SIMULATED: "Đã mô phỏng",
  SETTLING: "Chờ quyết toán",
  YES: "Có",
  NO: "Không",
  MONTHLY: "Theo tháng",
  HOURLY: "Theo giờ",
  DIRECT: "Trực tiếp",
  OVERHEAD: "Sản xuất chung",
  SELLING: "Bán hàng",
  MANAGEMENT: "Quản lý",
  FIXED: "Cố định",
  VARIABLE: "Biến đổi",
  GENERAL: "Dùng chung",
  HR: "Nhân sự",
  FINANCE: "Tài chính",
  QUALITY: "Chất lượng",
  OUTPUT: "Sản lượng",
  LABOR: "Giờ công",
  MACHINE: "Thời gian máy",
  MATERIAL: "Giá vật tư",
});
Object.assign(actions, {
  editInfo: "Sửa thông tin",
  personal: "Thông tin cá nhân",
  salary: "Xem lương",
  all: "Toàn phạm vi",
  upload: "Tải lên",
  download: "Tải xuống",
  archive: "Lưu trữ",
  activate: "Kích hoạt",
  renew: "Gia hạn",
  terminate: "Chấm dứt",
  transferStaff: "Điều chuyển",
  reinstate: "Kích hoạt lại",
  finishWork: "Hoàn thành công việc",
  copyWeek: "Sao chép 7 ngày tới tuần sau",
  adjust: "Yêu cầu chỉnh công",
  checkout: "Ra ca",
  acceptChange: "Duyệt điều chỉnh",
  calculate: "Tính lương",
  allocate: "Phân bổ",
  disburse: "Chi tiền",
  run: "Chạy MRP",
  makeOrder: "Tạo lệnh sản xuất",
  requisition: "Tạo đề xuất mua",
  buy: "Lập đơn mua",
  revise: "Lập phiên bản mới",
  post: "Ghi sổ",
  settleAdvance: "Nộp hoàn ứng",
  approveSettlement: "Duyệt quyết toán",
  newVersion: "Tải phiên bản mới",
  link: "Liên kết",
  moveShift: "Đổi ca",
  recompute: "Tính lại nhu cầu",
});
Object.assign(sources, {
  org_id: "DM01",
  department_id: "departments",
  position_id: "positions",
  leader_id: "employees",
  manager_id: "employees",
  employee_id: "employees",
  user_id: "users",
  supervisor_id: "employees",
  file_id: "documents",
  avatar_id: "documents",
  line_id: "DM31",
  shift_id: "DM33",
  assignment_id: "shift-assignments",
  leave_type_id: "leave-types",
  fund_id: "cash-accounts",
  destination_id: "cash-accounts",
  order_id: "sales-orders",
  plan_id: "production-plans",
  expense_id: "expenses",
  document_type_id: "document-categories",
});
Object.assign(enums, {
  review_cost: ["YES", "NO"],
  org_type: [
    "Công ty",
    "Chi nhánh",
    "Nhà máy",
    "Xưởng sản xuất",
    "Văn phòng",
    "Trung tâm phân phối",
  ],
  employment: ["ACTIVE", "PROBATION", "ON_LEAVE", "SUSPENDED"],
  pay_mode: ["HOURLY", "MONTHLY"],
  absent: ["NO", "YES"],
  attachment_required: ["NO", "YES"],
  domain: ["GENERAL", "QUALITY", "HR", "FINANCE"],
  expense_class: ["DIRECT", "OVERHEAD", "SELLING", "MANAGEMENT"],
  behavior: ["VARIABLE", "FIXED"],
  basis: ["OUTPUT", "MASS", "LABOR", "MACHINE", "MATERIAL"],
  direction: ["IN", "OUT"],
  fund_type: ["Tiền mặt", "Ngân hàng"],
});
numeric.push(
  ..."rank_level salary allowance pause_minutes required_staff repeat_days hourly_rate overtime_factor bonus deduction safety cleaning changeover opening hourly_capacity recovery loss_percent".split(
    " ",
  ),
);
const extraColumns = {
  "step-rules": "code name skill qualification status",
  employees: "code name department_id position_id joined status",
  departments: "code name members status",
  positions: "code name rank_level members status",
  DM33: "code name clock_in clock_out required_staff status",
  "shift-assignments": "id name due start end missing warning status",
  "production-assignments": "id name mo_id step start end direct_hours status",
  attendance: "id name due shift start end hours overtime status",
  payrolls: "id name due valid hours gross amount status",
  "production-plans": "id name due valid production line warning status",
  mrp: "id name plan_id production due status",
  documents: "id code name version issuer valid status",
  certificates: "id name resource target_id valid status",
  "cash-accounts": "code name opening balance status",
  contracts: "id name code due valid status",
  expenses: "id code name recipient amount status",
};
function orgView(data) {
  function children(parent, seen = []) {
    const group = data.filter(
      (r) =>
        r.parent_id === parent ||
        (parent === null && !data.some((p) => p.id === r.parent_id)),
    );
    return group
      .map((r) =>
        seen.includes(r.id)
          ? ""
          : '<details open class="branch"><summary>' +
            icon(r.kind === "employees" ? "person" : "diagram-3") +
            " " +
            esc(r.name) +
            (r.manager ? " · " + esc(r.manager) : "") +
            (r.members ? " · " + r.members + " người" : "") +
            "</summary>" +
            children(r.id, [...seen, r.id]) +
            "</details>",
      )
      .join("");
  }
  return children(null) || "<p>Chưa có cơ cấu tổ chức</p>";
}
function timeline(data) {
  const rows = data.filter((r) => r.start && r.end);
  if (!rows.length) return "";
  const min = Math.min(...rows.map((r) => Date.parse(r.start))),
    max = Math.max(...rows.map((r) => Date.parse(r.end)));
  return (
    '<section class="timeline"><h3>Lịch thực hiện</h3>' +
    rows
      .map((r) => {
        const color =
          r.status === "COMPLETED"
            ? "green"
            : r.warning || Date.parse(r.end) < Date.now()
              ? "red"
              : r.status === "IN_PROGRESS"
                ? "yellow"
                : r.status === "DRAFT"
                  ? "gray"
                  : "blue";
        const left = (100 * (Date.parse(r.start) - min)) / (max - min),
          width =
            (100 * (Date.parse(r.end) - Date.parse(r.start))) / (max - min);
        return (
          '<div class="schedule"><span>' +
          esc(r.name) +
          " · " +
          esc(r.line || r.shift || "") +
          '</span><div><progress class="' +
          color +
          '" max="100" value="100" style="margin-left:' +
          left +
          "%;width:" +
          width +
          '%"></progress></div><small>' +
          fmt("start", r.start) +
          " → " +
          fmt("end", r.end) +
          "</small></div>"
        );
      })
      .join("") +
    "</section>"
  );
}
function versionList(rows) {
  return rows
    .map(
      (v) =>
        '<div class="attachment"><span>V' +
        v.revision +
        " · " +
        esc(v.filename) +
        " " +
        fmt("status", v.version_status || v.status) +
        " " +
        fmt("valid", v.metadata?.valid || v.valid || "") +
        (v.days_left != null &&
        v.days_left <= (meta.alertDays ?? 30) &&
        ["APPROVED", "EXPIRED"].includes(v.status)
          ? '<strong class="text-danger"> · ' +
            (v.days_left < 0 ? "Hết hạn" : "Còn " + v.days_left + " ngày") +
            "</strong>"
          : "") +
        "<br><small>" +
        fmt("created_at", v.created_at) +
        " · " +
        esc(v.reason || "") +
        (v.created_by ? " · Người tải #" + v.created_by : "") +
        "</small></span>" +
        (user.permissions.includes("documents.download")
          ? ["preview", "download"]
              .map((mode) =>
                btn(
                  mode,
                  mode === "preview" ? "Xem trước" : "Tải xuống",
                  "btn btn-light",
                  'data-file="' +
                    (v.doc_id || v.id) +
                    '" data-version="' +
                    (v.version_id || v.id) +
                    '"',
                ),
              )
              .join("")
          : "") +
        "</div>",
    )
    .join("");
}
async function fileTab(r) {
  if (def.key === "documents") {
    const links = await api("documents/" + r.id + "/links");
    return (
      "<h3>Phiên bản tài liệu</h3>" +
      versionList(r.versions.map((v) => ({ ...v, doc_id: r.id }))) +
      (links.data.length
        ? table(links.data, ["resource", "target_id", "version_id"])
        : "")
    );
  }
  if (
    !user.permissions.includes("documents.view") ||
    !(["catalog", "doc"].includes(def.type) || def.key === "inventory") ||
    def.key === "certificates"
  )
    return "";
  if (
    def.key === "employees" &&
    !user.permissions.includes("employees.personal")
  )
    return "";
  const linked = await api("documents/linked/" + def.key + "/" + r.id);
  return (
    '<details class="attachments" ' +
    (linked.data.length ? "open" : "") +
    "><summary>Tài liệu · " +
    linked.data.length +
    "</summary>" +
    versionList(linked.data) +
    (user.permissions.includes("documents.upload") &&
    user.permissions.includes("documents.create")
      ? btn("attach", "Tải lên và liên kết", "btn btn-light")
      : "") +
    "</details>"
  );
}
async function extraField(k, v, req, label) {
  const heading = "<label>" + esc(label) + (req ? " *" : "");
  if (k === "review_cost")
    return (
      heading +
      select(
        k,
        [
          ["YES", "Trình duyệt"],
          ["NO", "Chốt ngay nếu đủ quyền"],
        ],
        v || "YES",
      ) +
      "</label>"
    );
  if (k === "target_id")
    return heading + input(k, "number", v, req) + "</label>";
  if (k === "upload")
    return (
      heading +
      '<input class="form-control" type="file" name="upload" accept=".png,.jpg,.jpeg,.pdf" required></label>'
    );
  if (k === "employee_ids" || k === "batch_ids") {
    const rows = await options(
      k === "employee_ids" ? "employees" : "manufacturing-orders",
    );
    return (
      '<fieldset class="wide picks"><legend>' +
      label +
      "</legend>" +
      rows
        .filter((r) => k === "employee_ids" || r.status === "COMPLETED")
        .map(
          (r) =>
            '<label class="check"><input type="checkbox" name="' +
            k +
            '" value="' +
            r.id +
            '">' +
            esc([r.code, r.name, r.due].filter(Boolean).join(" · ")) +
            "</label>",
        )
        .join("") +
      "</fieldset>"
    );
  }
  if (k === "resource")
    return (
      heading +
      select(
        k,
        meta.visible
          .filter(
            (r) =>
              (["catalog", "doc"].includes(r.type) || r.key === "inventory") &&
              !["documents", "certificates"].includes(r.key),
          )
          .map((r) => [r.key, r.name]),
        v,
        req,
      ) +
      "</label>"
    );
  if (k === "parent_id" || (k === "category_id" && def.key !== "products")) {
    const rows = await options(k === "parent_id" ? def.key : "DM48");
    return (
      heading +
      select(
        k,
        rows.map((r) => [r.id, r.name]),
        v,
        req,
      ) +
      "</label>"
    );
  }
  if (["clock_in", "clock_out"].includes(k))
    return heading + input(k, "time", v, req) + "</label>";
  if (["joined", "issued", "birth", "founded"].includes(k))
    return heading + input(k, "date", v, req) + "</label>";
  if (["actual_start", "actual_end"].includes(k))
    return heading + input(k, "datetime-local", v, req) + "</label>";
  return null;
}
let attachmentTarget;
async function handleExtension(b) {
  const mode = b.dataset.act;
  if (mode === "attach") {
    attachmentTarget = { resource: def.key, target_id: current.id };
    go("documents");
    return true;
  }
  if (["preview", "download"].includes(mode)) {
    const blob = await api(
      "documents/" +
        b.dataset.file +
        "/" +
        mode +
        "?version_id=" +
        b.dataset.version,
    );
    const url = URL.createObjectURL(blob);
    if (mode === "preview") {
      const tag = blob.type === "application/pdf" ? "iframe" : "img";
      modal(
        "Xem trước",
        "<" + tag + ' class="preview" src="' + url + '"></' + tag + ">",
      );
    } else {
      const a = document.createElement("a");
      a.href = url;
      a.download =
        "Ho-so-" +
        b.dataset.file +
        "-v" +
        b.dataset.version +
        "." +
        blob.type.split("/")[1];
      a.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 120000);
    return true;
  }
  if (mode === "period") {
    const n = Number(b.dataset.days),
      d = new Date(Date.now() + 25200000),
      from = d.toISOString().slice(0, 10);
    d.setUTCDate(d.getUTCDate() + n - 1);
    filters = { from, to: d.toISOString().slice(0, 10) };
    page = 1;
    await list();
    return true;
  }
}
async function extraFilters(d) {
  let html =
    d.key === "planning"
      ? select(
          "group_by",
          [
            ["day", "Ngày giao"],
            ["week", "Tuần từ thứ hai"],
            ["month", "Tháng giao"],
          ],
          filters.group_by,
          false,
        ).replace("Chọn…", "Tổng theo sản phẩm")
      : d.key === "ledger"
        ? select(
            "group_by",
            [
              ["day", "Theo ngày"],
              ["month", "Theo tháng"],
              ["category", "Theo danh mục"],
            ],
            filters.group_by || "day",
            false,
          )
        : "";
  if (d.key === "hours")
    html += select(
      "group_by",
      Object.entries({
        employee: "Nhân viên",
        department: "Phòng ban",
        shift: "Ca",
        batch: "Mẻ sản xuất",
        step: "Công đoạn",
        day: "Ngày",
        week: "Tuần",
        month: "Tháng",
      }),
      filters.group_by,
      false,
    ).replace("Chọn…", "Chi tiết giờ công");
  if (d.key === "expense-summary")
    html += select(
      "group_by",
      [
        ["department", "Chi phí theo phòng"],
        ["category", "Cơ cấu chi phí"],
        ...(user.permissions.includes("costs.view")
          ? [
              ["batch", "Giá thành từng mẻ"],
              ["product", "Giá thành theo sản phẩm"],
            ]
          : []),
      ],
      filters.group_by,
      false,
    ).replace("Chọn…", "Ngân sách và thực tế");
  if (d.key === "documents")
    html += select(
      "module",
      Object.entries(meta.modules),
      filters.module,
      false,
    ).replace("Chọn…", "Phân hệ liên kết");
  if (
    [
      "gantt",
      "shift-assignments",
      "production-assignments",
      "hours",
      "attendance",
    ].includes(d.key)
  )
    html += [
      [1, "Hôm nay"],
      [7, "7 ngày"],
      [30, "30 ngày"],
    ]
      .map(([n, label]) =>
        btn("period", label, "btn btn-light", 'data-days="' + n + '"'),
      )
      .join("");
  for (const f of {
    employees: ["department_id", "position_id"],
    hours: ["employee_id", "department_id", "mo_id"],
    documents: ["document_type_id"],
    ledger: ["org_id", "fund_id"],
    planning: ["customer_id", "order_id"],
  }[d.key] || []) {
    const rows = await options(sources[f]);
    html += select(
      f,
      rows.map((r) => [r.id, r.name || r.code]),
      filters[f],
      false,
    ).replace("Chọn…", labels[f]);
  }
  return html;
}
