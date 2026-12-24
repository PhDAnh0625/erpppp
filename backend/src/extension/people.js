const { check } = require("../validators/input");
const { allows } = require("../definitions");
const { today, round } = require("../services/stock");
const { ok } = require("../middlewares/auth");
const db = require("../repositories/db");
const deny = (ok) => check(ok, "Không có quyền nhân sự", 403);
const laborCost = (hours, rate) => round(hours * rate);
const plus = (day, n) =>
  new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
function hours(s, e, p = 0) {
  check(s < e, "Khoảng thời gian không hợp lệ");
  return round((Date.parse(e) - Date.parse(s)) / 3600000 - p / 60);
}
function interval(day, x) {
  const start = day + "T" + x.clock_in,
    end = (x.clock_out < x.clock_in ? plus(day, 1) : day) + "T" + x.clock_out;
  check(hours(start, end, x.pause_minutes) > 0, "Ca không hợp lệ");
  return { start, end };
}
async function hierarchy(c, k, id, parent, key, org) {
  const seen = new Set([id]);
  while (parent) {
    check(!seen.has(parent), "Quan hệ vòng tròn");
    seen.add(parent);
    const r = await c.one(
      "SELECT attrs FROM catalog WHERE id=? AND kind=? AND active=1 FOR UPDATE",
      parent,
      k,
    );
    check(r && (!org || r.attrs.org_id === org), "Cấp trên không hợp lệ");
    parent = r.attrs[key];
  }
}
async function rate(c, emp, day, step = "") {
  const rows = await c.q(
    "SELECT id,attrs FROM documents WHERE kind='labor-rates' AND status='APPROVED' AND due<=? AND attrs->>'$.valid'>=? ORDER BY due DESC,id DESC",
    day,
    day,
  );
  const priority = (x) =>
    (x.employee_id ? 4 : 0) + (x.step ? 2 : 0) + (x.position_id ? 1 : 0);
  const r = rows
    .filter(
      ({ attrs: x }) =>
        (!x.employee_id || x.employee_id === emp.id) &&
        (!x.position_id || x.position_id === emp.attrs.position_id) &&
        (!x.step || x.step === step),
    )
    .sort((a, b) => priority(b.attrs) - priority(a.attrs))[0];
  check(r, "Thiếu đơn giá hiệu lực · " + emp.name);
  return r;
}
const conflict = (c, e, s, t, k, i = 0) =>
  c.one(
    "SELECT doc_id FROM staff_slots WHERE active=1 AND employee_id=? AND kind IN (?) AND start_at<? AND end_at>? AND doc_id<>? FOR UPDATE",
    e,
    k,
    t,
    s,
    i,
  );
const slot = (c, doc_id, employee_id, kind, start_at, end_at) =>
  c.add("staff_slots", { doc_id, employee_id, kind, start_at, end_at });
async function removeStaff(c, id, eid) {
  const d = await c.one("SELECT * FROM documents WHERE id=? FOR UPDATE", id);
  check(d.status === "PLANNED", "Đã thực hiện công việc");
  const x = d.attrs;
  if (x.employee_ids) {
    check(
      !(await c.one(
        "SELECT id FROM documents WHERE kind='attendance' AND source_id=? AND attrs->>'$.employee_id'=?",
        id,
        String(eid),
      )),
      "Ca đã chấm công",
    );
    x.employee_ids = x.employee_ids.filter((v) => v !== eid);
    x.missing = Math.max(0, x.required_staff - x.employee_ids.length);
  }
  await c.edit("documents", id, {
    attrs: JSON.stringify(x),
    status: x.employee_ids?.length ? "PLANNED" : "CANCELLED",
  });
  await c.q(
    "UPDATE staff_slots SET active=0 WHERE doc_id=? AND employee_id=?",
    id,
    eid,
  );
}
async function assign(ctx, day, shiftId, existing) {
  const { c, x, catalog, create } = ctx;
  const shift = await catalog("DM33", shiftId),
    { start, end } = interval(day, shift);
  const ids = [...new Set(x.employee_ids)].sort((a, b) => a - b);
  check(ids.length === x.employee_ids.length, "Trùng nhân viên");
  if (existing) {
    check(
      !(await c.one(
        "SELECT id FROM documents WHERE source_id=? AND status<>'CANCELLED'",
        existing,
      )),
      "Ca đã phát sinh công việc",
    );
    await c.q("DELETE FROM staff_slots WHERE doc_id=?", existing);
  }
  for (const eid of ids) {
    const emp = await catalog("employees", eid);
    check(
      ["ACTIVE", "PROBATION"].includes(emp.employment) && emp.joined <= day,
      "Không đủ điều kiện nhận ca",
    );
    check(emp.department_id === shift.department_id, "Sai bộ phận của ca");
    check(
      !(await conflict(c, eid, start, end, ["SHIFT", "LEAVE"])),
      "Trùng ca hoặc nghỉ phép · " + emp.name,
    );
  }
  const attrs = {
    shift_id: shiftId,
    employee_ids: ids,
    due: day,
    start,
    end,
    department_id: shift.department_id,
    line_id: shift.line_id,
    leader_id: shift.leader_id,
    name: shift.name,
    pause_minutes: shift.pause_minutes,
    required_staff: shift.required_staff,
    missing: Math.max(0, shift.required_staff - ids.length),
    warning: shift.leader_id ? "" : "Thiếu người phụ trách",
    note: x.note,
  };
  const id = existing || (await create("shift-assignments", "PLANNED", attrs));
  if (existing)
    await c.edit("documents", id, { due: day, attrs: JSON.stringify(attrs) });
  for (const emp of ids) await slot(c, id, emp, "SHIFT", start, end);
  return id;
}
async function process(ctx) {
  const { k, id, x, a, b, c, u, old, creating, catalog, document } = ctx;
  if (
    [
      "DM01",
      "departments",
      "positions",
      "employees",
      "DM33",
      "leave-types",
      "step-rules",
    ].includes(k)
  ) {
    if (a === "delete" || a === "terminate") {
      if (k === "employees") {
        deny(a === "terminate" && x.user_id !== u.id);
        if (x.user_id)
          deny(
            allows(u, "users", "update") ||
              !(await c.one(
                "SELECT 1 FROM users u JOIN role_permissions p ON u.role_id=p.role_id WHERE u.id=? AND p.permission IN ('users.update','roles.update')",
                x.user_id,
              )),
          );
        check(
          !(await c.one(
            "SELECT id FROM catalog WHERE kind='employees' AND active=1 AND attrs->>'$.manager_id'=?",
            String(id),
          )),
          "Cần chuyển nhân viên trực thuộc",
        );
        ctx.active = 0;
        x.employment = "TERMINATED";
        if (x.user_id) {
          await c.edit("users", x.user_id, { active: 0 });
          await c.q("DELETE FROM sessions WHERE user_id=?", x.user_id);
        }
        for (const r of await c.q(
          "SELECT * FROM staff_slots WHERE kind IN ('WORK','SHIFT') AND employee_id=? AND active=1 AND start_at>=NOW() FOR UPDATE",
          id,
        ))
          await removeStaff(c, r.doc_id, id);
      } else {
        check(
          !(await c.one(
            "SELECT id FROM catalog WHERE active=1 AND (parent_id=? OR attrs->>'$.org_id'=? OR attrs->>'$.department_id'=? OR attrs->>'$.position_id'=?)",
            id,
            String(id),
            String(id),
            String(id),
          )),
          "Còn đơn vị hoặc nhân viên phụ thuộc",
        );
        check(
          !(await c.one(
            "SELECT id FROM documents WHERE status NOT IN ('COMPLETED','CANCELLED','REJECTED','PAID') AND (attrs->>'$.shift_id'=? OR attrs->>'$.department_id'=? OR attrs->>'$.leave_type_id'=?)",
            String(id),
            String(id),
            String(id),
          )),
          "Còn nghiệp vụ chưa xử lý",
        );
      }
      return;
    }
    if (a === "reinstate" && k === "employees") {
      deny(allows(u, k, "personal"));
      x.employment = "ACTIVE";
      if (x.user_id)
        check(
          await c.one(
            "SELECT id FROM users WHERE id=? AND active=1",
            x.user_id,
          ),
          "Cần kích hoạt lại tài khoản liên kết trước",
        );
    }
    if (x.leader_id) await catalog("employees", x.leader_id);
    if (k === "departments") await catalog("DM01", x.org_id);
    if (k === "DM01" || k === "departments") {
      await hierarchy(c, k, id, x.parent_id, "parent_id", x.org_id);
      ctx.parent = x.parent_id || x.org_id || null;
    }
    if (k === "employees") {
      deny(allows(u, k, "personal"));
      if (
        id &&
        old.attrs.department_id !== (b.department_id || x.department_id)
      )
        check(
          !(await c.one(
            "SELECT doc_id FROM staff_slots WHERE employee_id=? AND active AND kind IN ('WORK','SHIFT') AND end_at>NOW()",
            id,
          )),
          "Cần đổi các ca còn hiệu lực trước khi điều chuyển",
        );
      if (a === "transferStaff") {
        Object.assign(x, b);
        if (!b.manager_id) delete x.manager_id;
      }
      const dept = await catalog("departments", x.department_id);
      await catalog("positions", x.position_id);
      x.org_id = dept.org_id;
      ctx.parent = dept.id;
      if (x.birth) check(x.birth < x.joined, "Ngày vào làm không hợp lệ");
      await hierarchy(c, k, id, x.manager_id, "manager_id");
      if (old?.attrs.user_id && !allows(u, "users", "update"))
        x.user_id = old.attrs.user_id;
      if (x.avatar_id) await require("./files").approved(c, u, x.avatar_id);
      if (x.user_id) {
        deny(allows(u, "users", "update") || x.user_id === old?.attrs.user_id);
        check(
          await c.one(
            "SELECT id FROM users WHERE id=? AND active=1 FOR UPDATE",
            x.user_id,
          ),
          "Tài khoản không hoạt động",
        );
      }
      ctx.after = async (eid) => {
        await c.q("DELETE FROM employee_accounts WHERE employee_id=?", eid);
        if (x.user_id)
          await c.add("employee_accounts", {
            employee_id: eid,
            user_id: x.user_id,
          });
      };
    }
    if (k === "step-rules") {
      check(x.skill || x.qualification, "Cần kỹ năng hoặc chứng nhận");
      check(
        !(await c.one(
          "SELECT id FROM catalog WHERE kind='step-rules' AND active AND name=? AND id<>? FOR UPDATE",
          x.name,
          id || 0,
        )),
        "Đã có quy tắc cho công đoạn",
      );
    }
    if (k === "DM33") {
      interval(today(), x);
      await catalog("departments", x.department_id);
      if (x.line_id) await catalog("DM31", x.line_id);
    }
    return;
  }
  if (a === "cancel") {
    if (k === "shift-assignments")
      check(
        !(await c.one(
          "SELECT id FROM documents WHERE source_id=? AND status<>'CANCELLED'",
          id,
        )),
        "Ca đã có công việc",
      );
    await c.q("UPDATE staff_slots SET active=0 WHERE doc_id=?", id);
    return;
  }
  if (k === "shift-assignments") {
    if (a === "moveShift") return assign(ctx, b.due, b.shift_id, id);
    if (a === "copyWeek") {
      const rows = await c.q(
        "SELECT attrs FROM documents WHERE kind='shift-assignments' AND status='PLANNED' AND due BETWEEN ? AND ? AND attrs->>'$.department_id'=? ORDER BY due",
        x.due,
        plus(x.due, 6),
        String(x.department_id),
      );
      for (const { attrs } of rows)
        await assign({ ...ctx, x: attrs }, plus(attrs.due, 7), attrs.shift_id);
      return id;
    }
    let first;
    for (let n = 0; n < (x.repeat_days || 1); n++) {
      let r = await assign(ctx, plus(x.due, n), x.shift_id);
      first ??= r;
    }
    return first;
  }
  const emp = x.employee_id ? await catalog("employees", x.employee_id) : null;
  if (emp) {
    x.name = emp.name;
    x.department_id = emp.department_id;
    deny(allows(u, "employees", "all") || emp.id === u.employee_id);
  }
  if (k === "contracts") {
    if (a === "activate") check(x.valid >= today(), "Hợp đồng đã hết hạn");
    if (creating && x.file_id)
      x.version_id = await require("./files").approved(c, u, x.file_id);
    if (a === "renew") {
      check(b.valid > x.valid, "Ngày gia hạn không hợp lệ");
      x.valid = b.valid;
      ctx.status = "ACTIVE";
    }
    if (["activate", "renew"].includes(a))
      check(
        !(await c.one(
          "SELECT id FROM documents WHERE kind='contracts' AND status='ACTIVE' AND id<>? AND attrs->>'$.employee_id'=? AND due<=? AND attrs->>'$.valid'>=? FOR UPDATE",
          id,
          String(emp.id),
          x.valid,
          x.due,
        )),
        "Trùng hợp đồng",
      );
  }
  if (k === "labor-rates") {
    check(x.employee_id || x.position_id || x.step, "Cần đối tượng áp dụng");
    if (x.position_id) await catalog("positions", x.position_id);
    if (a === "approve") {
      const same = await c.q(
        "SELECT attrs FROM documents WHERE kind='labor-rates' AND status='APPROVED' AND due=? FOR UPDATE",
        x.due,
      );
      check(
        !same.some((r) =>
          ["employee_id", "position_id", "step"].every(
            (k) => r.attrs[k] === x[k],
          ),
        ),
        "Trùng ngày bắt đầu đơn giá cho cùng đối tượng",
      );
    }
  }
  if (k === "leave-requests") {
    await catalog("leave-types", x.leave_type_id);
    x.due = x.start.slice(0, 10);
    x.affected = (
      await c.q(
        "SELECT doc_id FROM staff_slots WHERE employee_id=? AND active=1 AND kind IN ('SHIFT','WORK') AND start_at<? AND end_at>?",
        emp.id,
        x.end,
        x.start,
      )
    ).map((r) => r.doc_id);
    if (a === "approve") {
      check(
        !(await conflict(c, emp.id, x.start, x.end, ["LEAVE"])),
        "Trùng nghỉ phép",
      );
      for (const did of x.affected) await removeStaff(c, did, emp.id);
      await slot(c, id, emp.id, "LEAVE", x.start, x.end);
    }
  }
  if (["production-assignments", "attendance"].includes(k)) {
    const shift = await document(x.assignment_id, "shift-assignments");
    check(
      shift.status === "PLANNED" && shift.attrs.employee_ids.includes(emp.id),
      "Không thuộc ca được chọn",
    );
    ctx.source = shift.id;
    x.due = shift.due;
    x.shift = shift.attrs.name;
    x.shift_id = shift.attrs.shift_id;
    const { start, end, pause_minutes } = shift.attrs;
    if (k === "production-assignments") {
      check(
        !(await c.one(
          "SELECT doc_id FROM extension_refs WHERE kind='labor-costs' AND ref_code=?",
          String(x.mo_id),
        )),
        "Đã chốt chi phí nhân công",
      );
      const mo = await document(x.mo_id, "manufacturing-orders");
      check(
        ["ACTIVE", "PROBATION"].includes(emp.employment) &&
          !["CANCELLED", "COMPLETED"].includes(mo.status),
        "Nhân viên hoặc lệnh không còn hiệu lực",
      );
      if (x.supervisor_id) await catalog("employees", x.supervisor_id);
      x.line_id = shift.attrs.line_id;
      const from = b.actual_start || x.start,
        to = b.actual_end || x.end;
      check(from >= start && from < to && to <= end, "Công đoạn ngoài ca");
      check(
        !(await conflict(c, emp.id, from, to, ["WORK", "LEAVE"], id || 0)),
        "Trùng công đoạn hoặc nghỉ phép",
      );
      const rule = await c.one(
        "SELECT attrs FROM catalog WHERE kind='step-rules' AND active AND name=?",
        x.step,
      );
      if (rule?.attrs.qualification) x.qualification = rule.attrs.qualification;
      if (rule?.attrs.skill)
        check(
          emp.skills
            ?.split(",")
            .map((s) => s.trim())
            .includes(rule.attrs.skill),
          "Thiếu kỹ năng · " + rule.attrs.skill,
        );
      if (x.qualification)
        x.certificate_ref = await require("./files").requireCertificate(
          c,
          "employees",
          emp.id,
          x.qualification,
          to.slice(0, 10),
        );
      if (creating) {
        ctx.status = "PLANNED";
        ctx.after = (did) => slot(c, did, emp.id, "WORK", from, to);
      }
      if (a === "finishWork") {
        const att = await c.one(
          "SELECT attrs FROM documents WHERE kind='attendance' AND source_id=? AND attrs->>'$.employee_id'=? AND status='COMPLETED' FOR UPDATE",
          shift.id,
          String(emp.id),
        );
        check(
          att && att.attrs.start <= from && att.attrs.end >= to,
          "Thời gian trực tiếp phải nằm trong giờ đã chấm công",
        );
        const rateRow = await rate(c, emp, x.due, x.step);
        Object.assign(x, b, {
          direct_hours: hours(from, to),
          rate_id: rateRow.id,
          hourly_rate: rateRow.attrs.hourly_rate,
        });
        const previous = await c.one(
          "SELECT COALESCE(SUM(attrs->>'$.direct_hours'),0) n FROM documents WHERE kind='production-assignments' AND status='COMPLETED' AND source_id=? AND attrs->>'$.employee_id'=?",
          shift.id,
          String(emp.id),
        );
        check(
          round(previous.n + x.direct_hours) <= att.attrs.hours,
          "Vượt giờ công thực tế",
        );
        x.cost = laborCost(x.direct_hours, x.hourly_rate);
        ctx.status = "COMPLETED";
        await c.q(
          "UPDATE staff_slots SET start_at=?,end_at=? WHERE doc_id=?",
          from,
          to,
          id,
        );
      }
    } else {
      if (creating) {
        check(x.start || x.absent === "YES", "Thiếu thời điểm vào ca");
        if (x.start)
          check(x.start.slice(0, 10) === start.slice(0, 10), "Sai ngày vào ca");
        ctx.status = x.absent === "YES" ? "ABSENT" : "PRESENT";
        ctx.after = (did) =>
          c.add("extension_refs", {
            kind: "attendance",
            ref_code: emp.id + "-" + shift.id,
            doc_id: did,
          });
      }
      if (a === "adjust") {
        check(!x.payroll_id, "Đã chốt kỳ lương");
        x.change = b;
        x.requested_by = u.id;
        x.previous = old.status;
        ctx.status = "ADJUSTING";
      }
      if (a === "reject") ctx.status = x.previous;
      if (a === "checkout" || a === "acceptChange") {
        if (a === "acceptChange") {
          deny(x.requested_by !== u.id);
          check(
            !(await c.one(
              "SELECT id FROM documents WHERE kind='production-assignments' AND source_id=? AND status='COMPLETED' AND attrs->>'$.employee_id'=?",
              shift.id,
              String(emp.id),
            )),
            "Đã ghi công trực tiếp",
          );
          Object.assign(x, x.change);
          delete x.change;
        } else x.end = b.end;
        x.hours = hours(x.start, x.end, pause_minutes);
        check(
          x.hours > 0 && x.hours <= 24,
          "Giờ công phải dương và không vượt 24 giờ",
        );
        check(
          !(await conflict(
            c,
            emp.id,
            x.start,
            x.end,
            ["PRESENCE", "LEAVE"],
            id,
          )),
          "Trùng giờ có mặt hoặc nghỉ phép",
        );
        await c.q(
          "DELETE FROM staff_slots WHERE doc_id=? AND kind='PRESENCE'",
          id,
        );
        await slot(c, id, emp.id, "PRESENCE", x.start, x.end);
        x.late = Math.max(0, (Date.parse(x.start) - Date.parse(start)) / 60000);
        x.early = Math.max(0, (Date.parse(end) - Date.parse(x.end)) / 60000);
        x.overtime = Math.max(
          0,
          round(x.hours - hours(start, end, pause_minutes)),
        );
        ctx.status = "COMPLETED";
      }
    }
  }
  if (k === "payrolls") {
    if (a === "calculate") {
      check(
        !(await c.one(
          "SELECT id FROM documents WHERE kind='payrolls' AND status IN ('CALCULATED','APPROVED','PAID') AND attrs->>'$.employee_id'=? AND due<=? AND attrs->>'$.valid'>=?",
          String(emp.id),
          x.valid,
          x.due,
        )),
        "Kỳ lương bị trùng",
      );
      const rows = await c.q(
        "SELECT * FROM documents WHERE kind='attendance' AND status='COMPLETED' AND attrs->>'$.employee_id'=? AND due BETWEEN ? AND ? FOR UPDATE",
        String(emp.id),
        x.due,
        x.valid,
      );
      const contract = await c.one(
        "SELECT attrs FROM documents WHERE kind='contracts' AND status='ACTIVE' AND attrs->>'$.employee_id'=? AND due<=? AND attrs->>'$.valid'>=?",
        String(emp.id),
        x.due,
        x.valid,
      );
      check(
        contract || x.pay_mode === "HOURLY",
        "Thiếu hợp đồng đang hiệu lực",
      );
      x.base = x.pay_mode === "MONTHLY" ? contract.attrs.salary : 0;
      x.hours = 0;
      x.overtime = 0;
      x.lines = [];
      for (const r of rows) {
        const { hours: h, overtime: ot } = r.attrs;
        const rateRow =
          x.pay_mode === "HOURLY" || ot ? await rate(c, emp, r.due) : null;
        const amount = round(
          ((x.pay_mode === "HOURLY" ? h - ot : 0) +
            ot * (rateRow?.attrs.overtime_factor || 1)) *
            (rateRow?.attrs.hourly_rate || 0),
        );
        x.hours += h;
        x.overtime += ot;
        x.base += amount;
        x.lines.push({
          attendance_id: r.id,
          rate_id: rateRow?.id,
          amount,
          h,
          ot,
        });
      }
      x.allowance ??= contract?.attrs.allowance || 0;
      x.gross = round(x.base + x.allowance + x.bonus);
      ctx.amount = round(x.gross - x.deduction);
      check(ctx.amount >= 0, "Khấu trừ vượt thu nhập");
    }
    if (a === "approve") {
      const current = await c.q(
        "SELECT id,status FROM documents WHERE kind='attendance' AND attrs->>'$.employee_id'=? AND due BETWEEN ? AND ? AND status NOT IN ('ABSENT','CANCELLED') FOR UPDATE",
        String(emp.id),
        x.due,
        x.valid,
      );
      check(
        current.length === x.lines.length &&
          current.every((r) => r.status === "COMPLETED"),
        "Có chấm công mới hoặc chưa hoàn tất, cần tính lại",
      );
    }
    if (a === "approve")
      for (const line of x.lines) {
        const att = await document(line.attendance_id, "attendance");
        check(
          att.status === "COMPLETED" &&
            !att.attrs.payroll_id &&
            att.attrs.hours === line.h &&
            att.attrs.overtime === line.ot,
          "Chấm công đã thay đổi hoặc đã chốt",
        );
        await c.edit("documents", att.id, {
          attrs: JSON.stringify({ ...att.attrs, payroll_id: id }),
        });
      }
    if (a === "disburse")
      await require("./money").post(c, b.fund_id, id, -old.amount, "PAYROLL");
  }
  if (k === "labor-costs") {
    await document(x.mo_id, "manufacturing-orders");
    ctx.source = x.mo_id;
    if (a === "confirm") {
      const jobs = await c.q(
        "SELECT id,attrs FROM documents WHERE kind='production-assignments' AND status='COMPLETED' AND attrs->>'$.mo_id'=? FOR UPDATE",
        String(x.mo_id),
      );
      check(jobs.length, "Không có giờ công trực tiếp");
      check(
        !(await c.one(
          "SELECT id FROM documents WHERE kind='production-assignments' AND status='PLANNED' AND attrs->>'$.mo_id'=?",
          String(x.mo_id),
        )),
        "Còn công việc chưa hoàn thành",
      );
      x.lines = jobs.map((j) => ({
        assignment_id: j.id,
        amount: j.attrs.cost,
      }));
      ctx.amount = round(x.lines.reduce((s, r) => s + r.amount, 0));
      await c.add("extension_refs", {
        kind: "labor-costs",
        ref_code: String(x.mo_id),
        doc_id: id,
      });
      await require("./money").charge(c, id, x.mo_id, "LABOR", ctx.amount);
    }
  }
}
async function report(c, u, k, q) {
  if (k === "hours") {
    const all = allows(u, "employees", "all");
    const rows = await c.q(
      "SELECT d.kind,d.due,d.attrs,p.name department FROM documents d JOIN catalog p ON d.attrs->>'$.department_id'=p.id WHERE d.kind IN ('attendance','production-assignments') AND d.status='COMPLETED' AND d.due BETWEEN ? AND ? ORDER BY d.due DESC",
      q.from || "1000-01-01",
      q.to || "9999-12-31",
    );
    const entries = rows
      .filter(
        (r) =>
          (all || r.attrs.employee_id === u.employee_id) &&
          ["employee_id", "department_id", "mo_id"].every(
            (f) => !q[f] || +q[f] === r.attrs[f],
          ),
      )
      .map(({ due, attrs: x, department }) => ({
        employee_id: x.employee_id,
        department_id: x.department_id,
        shift_id: x.shift_id,
        name: x.name,
        department,
        day: due,
        shift: x.shift,
        hours: x.hours || 0,
        overtime: x.overtime || 0,
        direct_hours: x.direct_hours || 0,
        mo_id: x.mo_id,
        step: x.step,
      }));
    if (!q.group_by) return entries;
    const groups = new Map();
    for (const e of entries) {
      const period =
        q.group_by === "month"
          ? e.day.slice(0, 7)
          : q.group_by === "week"
            ? plus(e.day, -((new Date(e.day).getUTCDay() + 6) % 7))
            : e.day;
      const cols = {
        employee: ["employee_id", "name"],
        department: ["department_id", "department"],
        shift: ["shift_id", "shift"],
        batch: ["mo_id"],
        step: ["step"],
      }[q.group_by] || ["day"];
      if ((q.group_by === "batch" || q.group_by === "step") && !e.mo_id)
        continue;
      const fields = Object.fromEntries(
        cols.map((k) => [k, k === "day" ? period : e[k]]),
      );
      const key = JSON.stringify(fields);
      const row = groups.get(key) || {
        ...fields,
        hours: 0,
        overtime: 0,
        direct_hours: 0,
      };
      for (const col of ["hours", "overtime", "direct_hours"])
        row[col] = round(row[col] + e[col]);
      groups.set(key, row);
    }
    return [...groups.values()];
  }
  const rows = await c.q(
    "SELECT * FROM catalog WHERE kind IN ('DM01','departments','employees') AND active=1 ORDER BY id",
  );
  return rows
    .filter((r) =>
      k === "org-tree"
        ? r.kind !== "employees" ||
          (allows(u, "employees", "all") && allows(u, "employees", "view"))
        : r.kind === "departments",
    )
    .map((r) => {
      const people = rows.filter(
        (e) => e.kind === "employees" && e.parent_id === r.id,
      );
      return {
        id: r.id,
        kind: r.kind,
        code: r.code,
        name: r.name,
        parent_id: r.parent_id,
        manager: rows.find(
          (e) => e.id === (r.attrs.manager_id || r.attrs.leader_id),
        )?.name,
        members: people.length,
        active_count: people.filter((e) => e.attrs.employment === "ACTIVE")
          .length,
        absent_count: people.filter((e) => e.attrs.employment === "ON_LEAVE")
          .length,
      };
    });
}
function install(api) {
  api.get("/organizations/tree", async (req, res) => {
    deny(allows(req.user, "org-tree", "view"));
    ok(res, await report(db, req.user, "org-tree", {}));
  });
}
async function dashboard(c, u, m, n) {
  if (!allows(u, "hr-summary", "view")) return;
  const stats = await c.one(
    "SELECT COUNT(*) total,SUM(active AND attrs->>'$.employment'='ACTIVE') working FROM catalog WHERE kind='employees'",
  );
  const attendance = await c.one(
    "SELECT SUM(attrs->>'$.hours') h,SUM(attrs->>'$.late'>0) late FROM documents WHERE kind='attendance' AND due=CURDATE() AND status='COMPLETED'",
  );
  m["Nhân viên"] = stats.total;
  m["Đang làm việc"] = stats.working || 0;
  m["Giờ công hôm nay"] = attendance.h || 0;
  m["Đi muộn"] = attendance.late || 0;
  m["Nghỉ phép"] = (
    await c.one(
      "SELECT COUNT(DISTINCT employee_id) n FROM staff_slots WHERE active AND kind='LEAVE' AND NOW() BETWEEN start_at AND end_at",
    )
  ).n;
  m["Ca thiếu người"] = (
    await c.one(
      "SELECT COUNT(*) n FROM documents WHERE kind='shift-assignments' AND status='PLANNED' AND due>=CURDATE() AND attrs->>'$.missing'>0",
    )
  ).n;
  if (allows(u, "contracts", "view"))
    for (const r of await c.q(
      "SELECT attrs FROM documents WHERE kind='contracts' AND status='ACTIVE' AND attrs->>'$.valid' BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)",
    ))
      n.push({
        name: r.attrs.name,
        expiry: r.attrs.valid,
        status: "Hợp đồng sắp hết hạn",
      });
}
module.exports = {
  process,
  hours,
  laborCost,
  interval,
  plus,
  install,
  report,
  dashboard,
};
