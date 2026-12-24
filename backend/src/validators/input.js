const { z } = require("zod");
function check(ok, message = "Thao tác không hợp lệ", status = 409) {
  if (!ok) throw Object.assign(Error(message), { status });
}
const id = z.number().int().positive(),
  qty = z.number().positive().max(999999999).multipleOf(0.0001),
  money = z.number().nonnegative().max(99999999999).multipleOf(0.01),
  str = z.string().trim().min(1).max(500);
const item = z
  .object({
    product_id: id,
    qty,
    price: money.default(0),
    component_bom_id: id.optional(),
  })
  .strict();
const types = {
  review_cost: z.enum(["YES", "NO"]),
  email: z.email(),
  org_type: z.enum([
    "Công ty",
    "Chi nhánh",
    "Nhà máy",
    "Xưởng sản xuất",
    "Văn phòng",
    "Trung tâm phân phối",
  ]),
  employment: z.enum(["PROBATION", "ACTIVE", "ON_LEAVE", "SUSPENDED"]),
  pay_mode: z.enum(["MONTHLY", "HOURLY"]),
  direction: z.enum(["IN", "OUT"]),
  expense_class: z.enum(["DIRECT", "OVERHEAD", "SELLING", "MANAGEMENT"]),
  behavior: z.enum(["FIXED", "VARIABLE"]),
  basis: z.enum(["OUTPUT", "MASS", "LABOR", "MACHINE", "MATERIAL"]),
  domain: z.enum(["GENERAL", "HR", "FINANCE", "QUALITY"]),
  upload: z.strictObject({
    filename: str.max(190),
    base64: z
      .string()
      .min(4)
      .max(4 * Math.ceil((Number(process.env.UPLOAD_MB || 10) * 1048576) / 3)),
  }),
  actual_start: z.iso.datetime({ local: true }),
  actual_end: z.iso.datetime({ local: true }),
  clock_in: z.iso.time({ precision: -1 }),
  clock_out: z.iso.time({ precision: -1 }),
  rank_level: id,
  required_staff: id,
  repeat_days: id.max(7),
  pause_minutes: z.number().int().min(0).max(1440),
  hourly_rate: money.positive(),
  overtime_factor: z.number().positive().max(10),
  hourly_capacity: qty,
  opening: money,
  bonus: money,
  deduction: money,
  allowance: money,
  salary: money,
  recovery: money,
  loss_percent: z.number().min(0).lt(100),
  cleaning: z.number().min(0),
  changeover: z.number().min(0),
  safety: money,
  absent: z.enum(["YES", "NO"]),
  attachment_required: z.enum(["YES", "NO"]),
  employee_ids: z.array(id).min(1).max(100),
  batch_ids: z.array(id).min(1).max(100),

  distribution: z
    .array(z.strictObject({ invoice_id: id, amount: money.positive() }))
    .min(1)
    .max(100)
    .refine(
      (a) => new Set(a.map((x) => x.invoice_id)).size === a.length,
      "Trùng hóa đơn",
    ),
  usage: z
    .array(z.strictObject({ lot_id: id, qty }))
    .min(1)
    .max(200),
  price: money,
  capacity: qty,
  active: z.boolean(),
  items: z
    .array(item)
    .min(1)
    .max(100)
    .refine(
      (a) => new Set(a.map((x) => x.product_id)).size === a.length,
      "Trùng sản phẩm",
    ),
  username: z.string().regex(/^[a-zA-Z0-9_.-]{3,64}$/),
  password: z.string().min(10).max(70),
  permissions: z.array(str),
  warehouses: z.array(id),
  limits: z
    .array(z.strictObject({ warehouse_id: id, approval_limit: money }))
    .max(200),
  code: str.max(50),
  name: str.max(120),
  qty,
  byqty: qty,
  weight: qty,
  kg: z.number().min(0).max(100000).multipleOf(0.000001),
  amount: money.positive(),
  labor: money,
  overhead: money,
  factor: z.number().positive(),
  temperature: z.number().min(-150).max(400),
  minimum: z.number(),
  maximum: z.number(),
  counted: z.number().nonnegative().multipleOf(0.0001),
  tolerance: z.number().min(0).max(100),
  min_days: z.number().int().min(0).max(3650),
  life: id,
  zone: z.enum(["PENDING", "PASS", "QUARANTINE", "TRANSIT", "DISPOSAL"]),
  dimension: z.enum(["MASS", "COUNT"]),
  verdict: z.enum(["PASS", "FAIL"]),
  measurements: z.array(z.number()).min(1),
};
for (const f of [
  "due",
  "valid",
  "expiry",
  "made",
  "birth",
  "joined",
  "issued",
  "founded",
])
  types[f] = z.iso.date();
for (const f of ["start", "end"]) types[f] = z.iso.datetime({ local: true });
function parse(fields, body) {
  return z
    .strictObject(
      Object.fromEntries(
        fields
          .split(" ")
          .filter(Boolean)
          .map((s) => {
            let f = s.replace("?", ""),
              t = types[f] || (f.endsWith("_id") ? id : str);
            return [f, s.endsWith("?") ? t.optional() : t];
          }),
      ),
    )
    .parse(body);
}
module.exports = { check, parse, id, z };
