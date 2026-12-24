const review = {
  submit: "DRAFT",
  approve: "SUBMITTED",
  reject: "SUBMITTED",
  cancel: "DRAFT SUBMITTED",
};
const pay = { ...review, disburse: "APPROVED" };
const forms = {
  editInfo: "name serial issuer issued due valid? description?",
  activate: "",
  renew: "valid",
  terminate: "note",
  transferStaff: "department_id position_id manager_id? note",
  reinstate: "",
  finishWork: "actual_start actual_end counted note?",
  copyWeek: "",
  adjust: "start end note",
  checkout: "end",
  acceptChange: "",
  calculate: "",
  allocate: "",
  disburse: "fund_id",
  run: "",
  makeOrder: "",
  requisition: "",
  buy: "supplier_id price",
  revise: "qty due valid line_id shift_id note",
  post: "",
  settleAdvance: "amount file_id note",
  archive: "note",
  newVersion: "upload reason due valid?",
  link: "resource target_id",
  submit: "",
  approve: "",
  reject: "note",
  cancel: "note",
  moveShift: "shift_id due",
  confirm: "",
  expire: "",
  recompute: "",
};
const resources = {};
function add(m, type, k, name, fields, actions = {}, editable = false) {
  resources[k] = {
    key: k,
    m,
    name,
    type,
    fields,
    actions,
    editable,
    extension: true,
  };
}
const cat = (m, k, n, f) =>
  add(m, "catalog", k, n, "code name " + f, { reinstate: "INACTIVE" });
const doc = (m, k, n, f, a = {}, edit = false) =>
  add(m, "doc", k, n, f, a, edit);
const report = (m, k, n, cols) => {
  add(m, "analysis", k, n, "");
  resources[k].columns = cols.split(" ");
};
cat(
  "M01",
  "DM01",
  "Đơn vị tổ chức",
  "org_type parent_id? tax_code? address? email? phone? leader_id? founded? note?",
);
cat("M01", "departments", "Phòng ban", "org_id parent_id? leader_id? note?");
cat("M01", "positions", "Chức vụ", "rank_level note?");
report("M01", "org-tree", "Sơ đồ tổ chức", "code name members");
report(
  "M10",
  "hr-summary",
  "Tổng quan nhân sự",
  "name members active_count absent_count",
);
cat(
  "M10",
  "employees",
  "Hồ sơ nhân viên",
  "department_id position_id joined employment manager_id? user_id? birth? gender? phone? email? address? avatar_id? employee_type? skills?",
);
Object.assign(resources.employees.actions, {
  transferStaff: "ACTIVE",
  terminate: "ACTIVE",
});
doc(
  "M10",
  "contracts",
  "Hợp đồng lao động",
  "code employee_id contract_type due valid salary allowance file_id?",
  { ...review, activate: "APPROVED", renew: "ACTIVE", terminate: "ACTIVE" },
  true,
);
cat("M10", "step-rules", "Điều kiện công đoạn", "skill? qualification?");
cat(
  "M10",
  "DM33",
  "Ca làm việc",
  "clock_in clock_out pause_minutes required_staff department_id line_id? leader_id?",
);
doc(
  "M10",
  "shift-assignments",
  "Lịch phân công",
  "shift_id employee_ids due repeat_days? note?",
  { copyWeek: "PLANNED", moveShift: "PLANNED", cancel: "PLANNED" },
);
doc(
  "M10",
  "production-assignments",
  "Phân công sản xuất",
  "mo_id assignment_id employee_id step start end supervisor_id? qualification? note?",
  { finishWork: "PLANNED", cancel: "PLANNED" },
);
doc(
  "M10",
  "attendance",
  "Chấm công",
  "employee_id assignment_id start? absent? note?",
  {
    checkout: "PRESENT",
    adjust: "COMPLETED ABSENT",
    acceptChange: "ADJUSTING",
    reject: "ADJUSTING",
  },
);
cat("M10", "leave-types", "Loại nghỉ phép", "note?");
doc(
  "M10",
  "leave-requests",
  "Nghỉ phép",
  "employee_id leave_type_id start end note",
  review,
  true,
);
doc(
  "M10",
  "labor-rates",
  "Đơn giá nhân công",
  "employee_id? position_id? step? hourly_rate overtime_factor due valid",
  review,
  true,
);
doc(
  "M10",
  "payrolls",
  "Bảng lương",
  "employee_id due valid pay_mode bonus deduction allowance?",
  {
    calculate: "DRAFT",
    approve: "CALCULATED",
    disburse: "APPROVED",
    cancel: "DRAFT CALCULATED",
  },
  true,
);
doc("M10", "labor-costs", "Phân bổ nhân công", "mo_id", { confirm: "DRAFT" });
report(
  "M10",
  "hours",
  "Báo cáo giờ công",
  "name department day shift hours overtime direct_hours mo_id step",
);
doc(
  "M05",
  "production-plans",
  "Kế hoạch sản xuất MPS",
  "bom_id qty due valid line_id shift_id warehouse_id order_id? safety? cleaning? changeover? note?",
  {
    ...review,
    run: "APPROVED",
    makeOrder: "APPROVED",
    revise: "APPROVED REJECTED DRAFT",
    recompute: "APPROVED",
  },
  true,
);
doc("M05", "mrp", "Hoạch định nguyên liệu MRP", "plan_id", {
  requisition: "SIMULATED",
});
doc("M05", "purchase-requisitions", "Đề xuất mua", "", {
  ...review,
  buy: "APPROVED",
});
report(
  "M05",
  "capacities",
  "Cân đối năng lực",
  "id name due qty capacity shortage staffing warning",
);
report(
  "M05",
  "gantt",
  "Lịch sản xuất Gantt",
  "name mo_id line shift manager start end progress status",
);
cat("M09", "cash-accounts", "Quỹ tiền", "org_id fund_type opening");
doc(
  "M09",
  "cash-transactions",
  "Thu chi quỹ",
  "fund_id direction amount note",
  { post: "DRAFT", cancel: "DRAFT" },
);
doc(
  "M09",
  "internal-transfers",
  "Chuyển quỹ",
  "fund_id destination_id amount note",
  { post: "DRAFT", cancel: "DRAFT" },
);
doc(
  "M09",
  "expenses",
  "Chi phí phát sinh",
  "code due department_id category_id amount recipient mo_id? file_id? note",
  pay,
  true,
);
doc(
  "M09",
  "expense-allocations",
  "Phân bổ chi phí chung",
  "expense_id basis batch_ids",
  { confirm: "DRAFT" },
);
doc("M09", "advances", "Tạm ứng và hoàn ứng", "employee_id amount note", {
  ...pay,
  settleAdvance: "PAID",
  approveSettlement: "SETTLING",
});
doc(
  "M09",
  "budgets",
  "Ngân sách",
  "department_id category_id due valid amount",
  review,
  true,
);
report(
  "M09",
  "expense-summary",
  "Chi phí và ngân sách",
  "department name due valid amount actual variance warning",
);
report(
  "M09",
  "income",
  "Kết quả hoạt động",
  "revenue cost profit selling management operating margin",
);
report(
  "M09",
  "ledger",
  "Sổ quỹ",
  "name day category opening cash_in cash_out net closing",
);
cat("M11", "document-categories", "Loại tài liệu", "domain");
doc(
  "M11",
  "documents",
  "Danh sách tài liệu",
  "code name document_type_id serial issuer issued due valid? department_id? description? resource? target_id? upload",
  {
    editInfo: "DRAFT",
    submit: "DRAFT",
    approve: "PENDING_APPROVAL",
    reject: "PENDING_APPROVAL",
    newVersion: "APPROVED EXPIRED REJECTED",
    archive: "APPROVED EXPIRED REJECTED DRAFT",
    link: "APPROVED DRAFT",
  },
);
doc(
  "M11",
  "certificates",
  "Chứng nhận",
  "file_id resource target_id qualification due valid",
  { ...review, archive: "APPROVED EXPIRED" },
);
report(
  "M11",
  "document-alerts",
  "Hiệu lực và cảnh báo",
  "code name due valid days_left status",
);
report(
  "M11",
  "quality-files",
  "Hồ sơ chất lượng",
  "code name version valid status",
);
module.exports = {
  resources,
  forms,
  extra: {
    editInfo: "update",
    reinstate: "update",
    transferStaff: "update",
    terminate: "approve",
    renew: "update",
    activate: "confirm",
    finishWork: "confirm",
    copyWeek: "create",
    moveShift: "update",
    adjust: "update",
    acceptChange: "approve",
    checkout: "confirm",
    calculate: "calculate",
    disburse: "pay",
    run: "run",
    makeOrder: "convert",
    requisition: "convert",
    buy: "convert",
    revise: "update",
    post: "confirm",
    settleAdvance: "update",
    approveSettlement: "approve",
    archive: "archive",
    newVersion: "upload",
    link: "update",
    recompute: "run",
  },
};
