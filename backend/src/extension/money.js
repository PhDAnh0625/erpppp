const { check } = require("../validators/input");
const { allows } = require("../definitions");
const { round, today } = require("../services/stock");
const Decimal = require("decimal.js");
const money = (v) => new Decimal(v).toDecimalPlaces(2).toNumber();
const unitCost = (amount, qty) => round(amount / qty);
const grossProfit = (revenue, cost) => money(new Decimal(revenue).minus(cost));
async function balance(c, row) {
  return money(
    row.attrs.opening +
      (
        await c.one(
          "SELECT COALESCE(SUM(amount),0) n FROM fund_entries WHERE fund_id=?",
          row.id,
        )
      ).n,
  );
}
async function post(c, fund_id, doc_id, amount, reason) {
  const fund = await c.one(
    "SELECT * FROM catalog WHERE id=? AND kind='cash-accounts' AND active FOR UPDATE",
    fund_id,
  );
  check(fund, "Quỹ không hoạt động");
  check(money((await balance(c, fund)) + amount) >= 0, "Quỹ không đủ tiền");
  if (amount) await c.add("fund_entries", { fund_id, doc_id, amount, reason });
}
async function charge(c, source_id, mo_id, kind, amount) {
  check(
    await c.one(
      "SELECT id FROM documents WHERE id=? AND kind='manufacturing-orders' AND status<>'CANCELLED' FOR UPDATE",
      mo_id,
    ),
    "Sai mẻ sản xuất",
  );
  check(
    !(await c.one(
      "SELECT id FROM documents WHERE source_id=? AND kind='costs' AND status<>'REJECTED'",
      mo_id,
    )),
    "Đã chốt giá thành",
  );
  await c.add("batch_charges", { source_id, mo_id, kind, amount });
}
function split(amount, weights) {
  const total = weights.reduce((s, n) => s + n, 0);
  check(total > 0 && weights.every((w) => w >= 0), "Tổng tiêu thức phải dương");
  let running = 0,
    assigned = 0;
  return weights.map((w) => {
    running += w;
    const target = money((amount * running) / total),
      part = money(target - assigned);
    assigned = target;
    return part;
  });
}
async function process(ctx) {
  const { a, b, c, x, k, id, old, document, catalog, creating, u } = ctx;
  if (k === "cash-accounts") {
    if (creating) {
      await catalog("DM01", x.org_id);
      if (id)
        check(
          old.attrs.opening === x.opening && x.org_id === old.attrs.org_id,
          "Không sửa số dư đầu kỳ hoặc đơn vị",
        );
    }
    if (a === "delete") check((await balance(c, old)) === 0, "Quỹ còn số dư");
    return;
  }
  if (x.fund_id) await catalog("cash-accounts", x.fund_id);
  if (x.department_id) await catalog("departments", x.department_id);
  if (x.category_id) {
    const category = await catalog("DM48", x.category_id);
    if (creating) {
      x.expense_class = category.expense_class;
      x.name = category.name;
    }
    if (a === "approve") {
      const ceiling = Number(global.process.env.EXPENSE_LIMIT || 0);
      check(
        !ceiling || x.amount <= ceiling || allows(u, k, "all"),
        "Vượt hạn mức phê duyệt",
        403,
      );
      if (k === "budgets")
        check(
          !(await c.one(
            "SELECT id FROM documents WHERE kind='budgets' AND status='APPROVED' AND attrs->>'$.department_id'=? AND attrs->>'$.category_id'=? AND due<=? AND attrs->>'$.valid'>=? FOR UPDATE",
            String(x.department_id),
            String(x.category_id),
            x.valid,
            x.due,
          )),
          "Kỳ ngân sách đã được duyệt",
        );
      if (k === "expenses" && category.attachment_required === "YES")
        check(x.file_id, "Cần chứng từ đính kèm");
      if (x.file_id)
        x.version_id = await require("./files").approved(c, u, x.file_id);
      if (k === "expenses" && x.mo_id) {
        check(
          x.expense_class === "DIRECT",
          "Chỉ chi phí trực tiếp được ghi thẳng vào mẻ",
        );
        await charge(c, id, x.mo_id, "DIRECT", x.amount);
      }
    }
  }
  if (k === "expenses" && x.mo_id) {
    await document(x.mo_id, "manufacturing-orders");
    ctx.source = x.mo_id;
  }
  if (k === "advances") {
    const emp = await catalog("employees", x.employee_id);
    x.name = emp.name;
    x.department_id = emp.department_id;
    if (a === "settleAdvance") {
      x.version_id = await require("./files").approved(c, u, b.file_id);
      x.settled = b.amount;
      x.file_id = b.file_id;
      x.comment = b.note;
      ctx.status = "SETTLING";
    }
    if (a === "approveSettlement") {
      check(
        x.version_id === (await require("./files").approved(c, u, x.file_id)),
        "Phiên bản tài liệu quyết toán đã thay đổi",
      );
      await post(c, x.fund_id, id, money(x.amount - x.settled), "SETTLEMENT");
      ctx.status = "COMPLETED";
    }
  }
  if (a === "disburse") {
    const fund = await catalog("cash-accounts", b.fund_id);
    const dept = await catalog("departments", x.department_id);
    check(fund.org_id === dept.org_id, "Quỹ không thuộc đơn vị của phòng ban");
    x.fund_id = b.fund_id;
    await post(c, b.fund_id, id, -x.amount, k);
  }
  if (k === "cash-transactions" && a === "post")
    await post(
      c,
      x.fund_id,
      id,
      x.direction === "IN" ? x.amount : -x.amount,
      "MANUAL",
    );
  if (k === "internal-transfers") {
    check(x.destination_id !== x.fund_id, "Hai quỹ phải khác nhau");
    await catalog("cash-accounts", x.destination_id);
    if (a === "post") {
      await post(c, x.fund_id, id, -x.amount, "TRANSFER");
      await post(c, x.destination_id, id, x.amount, "TRANSFER");
    }
  }
  if (k === "expense-allocations") {
    const expense = await document(x.expense_id, "expenses");
    check(
      ["APPROVED", "PAID"].includes(expense.status) &&
        expense.attrs.expense_class === "OVERHEAD",
      "Chọn chi phí chung đã duyệt",
    );
    check(new Set(x.batch_ids).size === x.batch_ids.length, "Trùng mẻ");
    ctx.source = x.expense_id;
    ctx.amount = expense.amount;
    if (a === "confirm") {
      await c.add("extension_refs", {
        kind: "overhead",
        ref_code: String(expense.id),
        doc_id: id,
      });
      let weights = [];
      for (let mid of x.batch_ids) {
        const mo = await document(mid, "manufacturing-orders");
        check(mo.status === "COMPLETED", "Mẻ chưa hoàn tất");
        let w = x.basis === "MASS" ? mo.attrs.output_mass : mo.attrs.actual;
        if (x.basis === "LABOR")
          w = (
            await c.one(
              "SELECT SUM(attrs->>'$.direct_hours') n FROM documents WHERE kind='production-assignments' AND status='COMPLETED' AND attrs->>'$.mo_id'=?",
              String(mid),
            )
          ).n;
        if (x.basis === "MACHINE")
          w = (
            await c.one(
              "SELECT SUM(TIMESTAMPDIFF(MINUTE,attrs->>'$.start',attrs->>'$.end')) n FROM documents WHERE kind='schedules' AND source_id=? AND status='COMPLETED'",
              mid,
            )
          ).n;
        if (x.basis === "MATERIAL")
          w = (
            await c.one(
              "SELECT SUM(-m.qty*i.price) n FROM movements m JOIN lots l ON l.id=m.lot_id JOIN items i ON i.id=l.item_id WHERE m.doc_id=? AND m.qty<0",
              mid,
            )
          ).n;
        weights.push(Number(w || 0));
      }
      const shares = split(expense.amount, weights);
      x.lines = [];
      for (const [i, mid] of x.batch_ids.entries()) {
        await charge(c, id, mid, "OVERHEAD", shares[i]);
        x.lines.push({ mo_id: mid, weight: weights[i], amount: shares[i] });
      }
    }
  }
}
async function report(c, u, k, q, context) {
  const from = q.from || "1000-01-01",
    to = q.to || "9999-12-31";
  if (k === "ledger") {
    const funds = await c.q("SELECT * FROM catalog WHERE kind='cash-accounts'");
    let out = [];
    for (const f of funds) {
      if (
        (q.fund_id && +q.fund_id !== f.id) ||
        (q.org_id && +q.org_id !== f.attrs.org_id)
      )
        continue;
      let opening = money(
        f.attrs.opening +
          (
            await c.one(
              "SELECT COALESCE(SUM(amount),0) n FROM fund_entries WHERE fund_id=? AND DATE(created_at)<?",
              f.id,
              from,
            )
          ).n,
      );
      const period =
        q.group_by === "month"
          ? "DATE_FORMAT(f.created_at,'%Y-%m')"
          : "DATE(f.created_at)";
      const category =
        q.group_by === "category"
          ? "COALESCE(d.attrs->>'$.name',f.reason)"
          : "'Tất cả'";
      const rows = await c.q(
        "SELECT " +
          period +
          " day," +
          category +
          " category,SUM(GREATEST(f.amount,0)) cash_in,SUM(GREATEST(-f.amount,0)) cash_out FROM fund_entries f JOIN documents d ON f.doc_id=d.id WHERE f.fund_id=? AND DATE(f.created_at) BETWEEN ? AND ? GROUP BY day,category ORDER BY day,category",
        f.id,
        from,
        to,
      );
      if (!rows.length) rows.push({ day: today(), cash_in: 0, cash_out: 0 });
      for (const r of rows) {
        let net = money(r.cash_in - r.cash_out),
          closing = money(opening + net);
        out.push({ ...r, name: f.name, opening, net, closing });
        opening = closing;
      }
    }
    return out;
  }
  if (k === "expense-summary" && ["product", "batch"].includes(q.group_by)) {
    check(allows(u, "costs", "view"), "Thiếu quyền xem giá thành", 403);
    const scoped = require("../services/scope").reporting(c, context);
    const costs = await scoped.q(
      "SELECT d.amount,d.attrs,d.source_id mo_id,mo.attrs->>'$.actual' qty,p.name,p.code FROM documents d JOIN documents mo ON mo.id=d.source_id JOIN catalog p ON p.id=mo.attrs->>'$.snapshot.product_id' WHERE d.kind='costs' AND d.status='COMPLETED' AND DATE(d.created_at) BETWEEN ? AND ? ORDER BY d.id DESC",
      from,
      to,
    );
    const summary = new Map();
    for (const row of costs) {
      const key = q.group_by === "batch" ? row.mo_id : row.code;
      const r = summary.get(key) || {
        name: row.name,
        code: row.code,
        mo_id: q.group_by === "batch" ? row.mo_id : null,
        qty: 0,
        amount: 0,
      };
      for (const field of [
        "materials",
        "packaging",
        "labor",
        "direct",
        "overhead",
        "recovery",
      ])
        r[field] = money((r[field] || 0) + (row.attrs[field] || 0));
      r.qty = round(r.qty + Number(row.qty));
      r.amount = money(r.amount + row.amount);
      r.unit_cost = r.qty ? unitCost(r.amount, r.qty) : null;
      summary.set(key, r);
    }
    return [...summary.values()];
  }
  if (
    k === "expense-summary" &&
    ["department", "category"].includes(q.group_by)
  ) {
    const rows = await c.q(
      "SELECT d.amount,d.attrs,p.name department FROM documents d JOIN catalog p ON d.attrs->>'$.department_id'=p.id WHERE d.kind='expenses' AND d.status IN ('APPROVED','PAID') AND d.due BETWEEN ? AND ?",
      from,
      to,
    );
    const total = rows.reduce((s, r) => s + r.amount, 0),
      summary = new Map();
    for (const row of rows) {
      const byDept = q.group_by === "department",
        key = byDept ? row.attrs.department_id : row.attrs.category_id;
      const r = summary.get(key) || {
        name: byDept ? row.department : row.attrs.name,
        actual: 0,
      };
      r.actual = money(r.actual + row.amount);
      r.share = total ? money((100 * r.actual) / total) : 0;
      summary.set(key, r);
    }
    return [...summary.values()];
  }
  const expenses = await c.q(
    "SELECT d.attrs,d.amount,d.due FROM documents d WHERE d.kind='expenses' AND d.status IN ('APPROVED','PAID') AND due BETWEEN ? AND ?",
    from,
    to,
  );
  if (k === "expense-summary") {
    const budgets = await c.q(
      "SELECT d.*,p.name department FROM documents d JOIN catalog p ON d.attrs->>'$.department_id'=p.id WHERE d.kind='budgets' AND d.status='APPROVED' AND d.due<=? AND d.attrs->>'$.valid'>=?",
      to,
      from,
    );
    return budgets.map((r) => {
      const actual = money(
        expenses
          .filter(
            (e) =>
              e.due >= r.due &&
              e.due <= r.attrs.valid &&
              e.attrs.department_id === r.attrs.department_id &&
              e.attrs.category_id === r.attrs.category_id,
          )
          .reduce((s, e) => s + e.amount, 0),
      );
      return {
        name: r.attrs.name,
        department: r.department,
        due: r.due,
        valid: r.attrs.valid,
        amount: r.amount,
        actual,
        variance: money(r.amount - actual),
        warning: actual > r.amount ? "Vượt ngân sách" : "",
      };
    });
  }
  const rows = await require("../services/analysis")(
    c,
    "profit",
    to,
    from,
    context,
  );
  const sum = (f) => money(rows.reduce((s, r) => s + r[f], 0));
  const cost = sum("cost"),
    revenue = sum("revenue"),
    profit = grossProfit(revenue, cost);
  const amount = (type) =>
    money(
      expenses
        .filter((e) => e.attrs.expense_class === type)
        .reduce((s, e) => s + e.amount, 0),
    );
  const selling = amount("SELLING"),
    management = amount("MANAGEMENT");
  return [
    {
      revenue,
      cost,
      profit,
      selling,
      management,
      operating: money(profit - selling - management),
      margin: revenue ? money((profit * 100) / revenue) : null,
    },
  ];
}
async function dashboard(c, u, m) {
  if (allows(u, "income", "view") && !u.warehouses?.length) {
    const [r] = await report(c, u, "income", {}, { warehouses: [] });
    Object.assign(m, {
      "Giá vốn ₫": r.cost,
      "Lãi gộp ₫": r.profit,
      "Lãi hoạt động ₫": r.operating,
      "Biên gộp %": r.margin,
    });
  }
  if (allows(u, "cash-accounts", "view"))
    m["Số dư quỹ ₫"] = (
      await c.one(
        "SELECT COALESCE(SUM(attrs->>'$.opening'),0)+(SELECT COALESCE(SUM(amount),0) FROM fund_entries) n FROM catalog WHERE kind='cash-accounts'",
      )
    ).n;
  if (allows(u, "expenses", "view"))
    m["Chi phí đã duyệt ₫"] = (
      await c.one(
        "SELECT COALESCE(SUM(amount),0) n FROM documents WHERE kind='expenses' AND status IN ('PAID','APPROVED')",
      )
    ).n;
  if (allows(u, "labor-costs", "view") && allows(u, "employees", "salary"))
    m["Nhân công ₫"] = (
      await c.one(
        "SELECT COALESCE(SUM(amount),0) n FROM batch_charges WHERE kind='LABOR'",
      )
    ).n;
}
module.exports = {
  process,
  report,
  dashboard,
  post,
  charge,
  balance,
  split,
  money,
  unitCost,
  grossProfit,
};
