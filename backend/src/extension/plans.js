const { check } = require("../validators/input");
const { allows } = require("../definitions");
const { today, round } = require("../services/stock");
const { expand } = require("../services/bom");
const { interval, hours } = require("./people");
const { save } = require("../services/create");
const { reporting, scope } = require("../services/scope");
const net = (demand, safety, available, supply) =>
  Math.max(0, round(demand + safety - available - supply));
const capacity = (duration, hourly, cleaning, changeover, down) =>
  round(Math.max(0, duration - cleaning - changeover - down) * hourly);
async function simulate(ctx, x) {
  const { c, catalog, document } = ctx;
  const bom = await document(x.bom_id, "boms");
  check(
    bom.status === "APPROVED" && bom.due <= x.due && bom.attrs.valid >= x.valid,
    "BOM không hiệu lực suốt kỳ",
  );
  const pid = bom.attrs.product_id,
    p = await catalog("products", pid);
  const line = await catalog("DM31", x.line_id),
    shift = await catalog("DM33", x.shift_id);
  check(
    !shift.line_id || shift.line_id === line.id,
    "Ca không thuộc dây chuyền",
  );
  const { start, end } = interval(x.due, shift);
  const manager = shift.leader_id
    ? (await catalog("employees", shift.leader_id)).name
    : null;
  const down =
    line.start && line.end
      ? Math.max(
          0,
          (Math.min(Date.parse(end), Date.parse(line.end)) -
            Math.max(Date.parse(start), Date.parse(line.start))) /
            3600000,
        )
      : 0;
  const duration = hours(start, end, shift.pause_minutes);
  const max = line.hourly_capacity
    ? capacity(
        duration,
        line.hourly_capacity,
        x.cleaning || 0,
        x.changeover || 0,
        down,
      )
    : line.capacity;
  const staff = (
    await c.one(
      "SELECT COUNT(DISTINCT s.employee_id) n FROM staff_slots s JOIN documents d ON d.id=s.doc_id WHERE s.kind='SHIFT' AND s.active AND d.due=? AND d.attrs->>'$.shift_id'=?",
      x.due,
      String(shift.id),
    )
  ).n;
  let demand = x.qty,
    needBy = x.valid,
    minDays = 0;
  if (x.order_id) {
    const order = await document(x.order_id, "sales-orders");
    const item = order.items.find((i) => i.product_id === pid);
    check(
      item &&
        ["CONFIRMED", "RESERVED"].includes(order.status) &&
        order.due >= x.valid,
      "Đơn bán sai hàng, đã giao hoặc không kịp hạn",
    );
    check(
      !order.attrs.warehouse_id || order.attrs.warehouse_id === x.warehouse_id,
      "Sai kho đơn bán",
    );
    const held =
      (
        await c.one(
          "SELECT SUM(qty) n FROM allocations WHERE item_id=?",
          item.id,
        )
      ).n || 0;
    demand = Math.max(0, round(item.qty - item.done - held));
    needBy = order.due;
    minDays = order.attrs.min_days || 0;
  }
  const committed = await c.q(
    "SELECT id,attrs,status FROM documents WHERE kind='production-plans' AND status IN ('APPROVED','IN_PROGRESS') AND attrs->>'$.warehouse_id'=? AND id<>? ORDER BY due,id",
    String(x.warehouse_id),
    ctx.id || 0,
  );
  const warnings = [];
  if (
    (await c.one(
      "SELECT id FROM documents WHERE kind='production-plans' AND status IN ('APPROVED','IN_PROGRESS') AND id<>? AND attrs->>'$.line_id'=? AND attrs->>'$.start'<? AND attrs->>'$.end'>? LIMIT 1",
      ctx.id || 0,
      String(line.id),
      end,
      start,
    )) ||
    (await c.one(
      "SELECT id FROM documents WHERE kind='schedules' AND status='OPEN' AND attrs->>'$.line' IN (?) AND attrs->>'$.start'<? AND attrs->>'$.end'>? LIMIT 1",
      [line.code, line.name],
      end,
      start,
    ))
  )
    warnings.push("Trùng lịch dây chuyền");
  const free = async (product, day) => {
    const r = await c.one(
      "SELECT COALESCE(SUM(available),0) n FROM inventory WHERE product_id=? AND warehouse_id=? AND expiry>?",
      product,
      x.warehouse_id,
      day,
    );
    return r.n;
  };
  const onHand = await free(
    pid,
    require("./people").plus(needBy, Math.max(0, minDays - 1)),
  );
  const planned =
    (
      await c.one(
        "SELECT SUM(d.attrs->>'$.qty') n FROM documents d JOIN documents b ON d.source_id=b.id WHERE d.kind='manufacturing-orders' AND d.status IN ('CONFIRMED','RESERVED','CONSUMED') AND d.due<=? AND b.attrs->>'$.product_id'=? AND d.attrs->>'$.warehouse_id'=?",
        needBy,
        String(pid),
        String(x.warehouse_id),
      )
    ).n || 0;
  const prior = committed
    .filter(
      (d) =>
        d.attrs.product_id === pid &&
        d.attrs.valid <= needBy &&
        d.status === "APPROVED" &&
        d.attrs.order_id === x.order_id,
    )
    .reduce((s, d) => s + d.attrs.production, 0);
  const claimed = committed
    .filter(
      (d) => d.attrs.product_id === pid && d.attrs.order_id !== x.order_id,
    )
    .reduce((s, d) => s + (d.attrs.claimed || 0), 0);
  const usable = Math.max(0, round(onHand + planned - claimed));
  const production = net(demand, x.safety || 0, usable, prior);
  const requirements = [],
    intermediates = [];
  if (production > 0) {
    const expanded = await expand(c, bom, production, x.due);
    for (const node of expanded.tree)
      if (node.component_bom_id) intermediates.push(node);
    for (const row of expanded.requirements) {
      const product = await catalog("products", row.product_id);
      const available = await free(row.product_id, x.due);
      const incoming =
        (
          await c.one(
            "SELECT SUM(i.qty-i.done) n FROM documents d JOIN items i ON d.id=i.doc_id WHERE d.kind='purchase-orders' AND d.status IN ('APPROVED','PARTIALLY_RECEIVED') AND i.product_id=? AND d.due<=? AND DATE_ADD(d.due,INTERVAL ? DAY)>? AND d.attrs->>'$.warehouse_id'=?",
            row.product_id,
            x.due,
            product.life || 0,
            x.due,
            String(x.warehouse_id),
          )
        ).n || 0;
      let used = 0;
      for (const d of committed) {
        if (d.attrs.mo_id) {
          const mo = await document(d.attrs.mo_id, "manufacturing-orders");
          if (
            ["RESERVED", "CONSUMED", "COMPLETED", "CANCELLED"].includes(
              mo.status,
            )
          )
            continue;
        }
        const prev = d.attrs.requirements?.find(
          (i) => i.product_id === row.product_id,
        );
        if (prev) used += Math.max(0, prev.qty - (prev.shortage || 0));
      }
      const policy = await c.one(
        "SELECT attrs FROM catalog WHERE kind='DM27' AND active AND attrs->>'$.warehouse_id'=? AND attrs->>'$.product_id'=?",
        String(x.warehouse_id),
        String(row.product_id),
      );
      const safety = policy?.attrs.minimum || 0;
      const unit = await catalog("units", product.unit_id);
      const factor = unit.dimension === "COUNT" ? 1 : 1000;
      const qty = Math.ceil(row.qty * factor - 1e-8) / factor;
      const shortage =
        Math.ceil(
          net(qty, safety, Math.max(0, available + incoming - used), 0) *
            factor -
            1e-8,
        ) / factor;
      let buy_qty = shortage,
        packs = null,
        buy_unit = unit.code;
      if (policy?.attrs.conversion_id) {
        const conv = await catalog("conversions", policy.attrs.conversion_id);
        check(
          conv.product_id === row.product_id &&
            conv.unit_id === product.unit_id,
          "Quy cách mua đã đổi",
        );
        const Decimal = require("decimal.js");
        packs = new Decimal(shortage).div(conv.factor).ceil().toNumber();
        buy_qty = new Decimal(packs)
          .mul(conv.factor)
          .toDecimalPlaces(4, Decimal.ROUND_CEIL)
          .toNumber();
        buy_unit = (await catalog("units", conv.from_id)).code;
      }
      requirements.push({
        buy_qty,
        packs,
        buy_unit,
        product_id: row.product_id,
        name: product.name,
        unit: unit.code,
        qty,
        available,
        incoming,
        used: round(used),
        safety,
        shortage,
      });
    }
  }
  const load = line.hourly_capacity ? round(production * p.kg) : production;
  if (load > max)
    warnings.push(
      "Thiếu công suất " + round(load - max) + " · cần thêm ca hoặc đổi chuyền",
    );
  if (staff < shift.required_staff)
    warnings.push("Thiếu " + (shift.required_staff - staff) + " nhân viên");
  return {
    name: p.name,
    manager,
    product_id: pid,
    claimed: Math.min(usable, demand),
    intermediates,
    demand,
    onHand,
    planned,
    production,
    requirements,
    start,
    end,
    line: line.name,
    shift: shift.name,
    capacity: max,
    capacity_kg: !!line.hourly_capacity,
    load,
    shortage: Math.max(0, round(load - max)),
    staffing: staff,
    warning: warnings.join(" · "),
  };
}
async function process(ctx) {
  const { c, k, a, x, b, id, u, document, create, old } = ctx;
  if (k === "production-plans") {
    if (ctx.creating || ["approve", "recompute", "revise"].includes(a)) {
      const input = a === "revise" ? { ...x, ...b } : x;
      await ctx.catalog("DM31", input.line_id);
      const snapshot = await simulate(ctx, input);
      if (a === "recompute") {
        x.proposal = snapshot;
        return;
      }
      if (a === "revise") {
        check(!x.request_id, "Đã tạo đề xuất mua");
        const revised = {
          ...input,
          ...snapshot,
          revision: (x.revision || 1) + 1,
          previous_id: id,
        };
        delete revised.proposal;
        ctx.result = await create(k, "DRAFT", revised, id);
        ctx.status = "SUPERSEDED";
        x.next_id = ctx.result;
        return;
      }
      if (a === "approve")
        check(
          snapshot.production > 0 && !snapshot.warning.includes("Trùng lịch"),
          "Đã đủ hàng hoặc trùng lịch kế hoạch",
        );
      Object.assign(x, snapshot);
      ctx.source = x.order_id || x.bom_id;
    }
    if (a === "makeOrder") {
      const latest = await simulate(ctx, x);
      check(
        latest.production === x.production &&
          !latest.warning.includes("Trùng lịch"),
        "Nhu cầu hoặc lịch đã thay đổi, cần cập nhật kế hoạch",
      );
      check(
        allows(u, "manufacturing-orders", "create"),
        "Không có quyền lập lệnh",
        403,
      );
      check(
        !x.mo_id && x.production > 0,
        "Đã chuyển lệnh hoặc không cần sản xuất",
      );
      const mo = await save(c, u, "manufacturing-orders", {
        bom_id: x.bom_id,
        qty: x.production,
        due: x.valid,
        warehouse_id: x.warehouse_id,
        note: "MPS #" + id,
      });
      x.mo_id = mo;
      ctx.status = "IN_PROGRESS";
      ctx.result = mo;
      await c.add("extension_refs", {
        kind: "plan-mo",
        ref_code: String(id),
        doc_id: mo,
      });
    }
    if (a === "run") {
      check(allows(u, "mrp", "create"), "Thiếu quyền MRP", 403);
      ctx.result = await process({
        ...ctx,
        k: "mrp",
        id: null,
        a: "create",
        x: { plan_id: id },
      });
    }
  }
  if (k === "mrp") {
    const plan = await document(x.plan_id, "production-plans");
    check(plan.status === "APPROVED", "Kế hoạch chưa duyệt hoặc đã chuyển");
    if (a === "create") {
      const snapshot = await simulate({ ...ctx, id: plan.id }, plan.attrs);
      return create(
        "mrp",
        "SIMULATED",
        {
          ...snapshot,
          plan_id: plan.id,
          warehouse_id: plan.attrs.warehouse_id,
          due: plan.due,
        },
        plan.id,
      );
    }
    if (a === "requisition") {
      check(
        allows(u, "purchase-requisitions", "create"),
        "Thiếu quyền lập đề xuất",
        403,
      );
      const current = await simulate({ ...ctx, id: plan.id }, plan.attrs);
      check(
        JSON.stringify(
          current.requirements.map((r) => [
            r.product_id,
            r.shortage,
            r.buy_qty ?? r.shortage,
          ]),
        ) ===
          JSON.stringify(
            x.requirements.map((r) => [
              r.product_id,
              r.shortage,
              r.buy_qty ?? r.shortage,
            ]),
          ),
        "Nhu cầu đã thay đổi, cần chạy lại MRP",
      );
      check(!plan.attrs.request_id, "Đã lập đề xuất mua");
      const items = x.requirements
        .filter((i) => i.shortage > 0)
        .map((i) => ({
          product_id: i.product_id,
          qty: i.buy_qty ?? i.shortage,
          price: 0,
        }));
      check(items.length, "Không có nguyên liệu thiếu");
      ctx.result = await create(
        "purchase-requisitions",
        "DRAFT",
        { plan_id: plan.id, due: plan.due, warehouse_id: x.warehouse_id },
        id,
        null,
        items,
      );
      await c.add("extension_refs", {
        kind: "plan-pr",
        ref_code: String(plan.id),
        doc_id: ctx.result,
      });
      await c.edit("documents", plan.id, {
        attrs: JSON.stringify({ ...plan.attrs, request_id: ctx.result }),
      });
      ctx.status = "CONVERTED";
      x.request_id = ctx.result;
    }
  }
  if (k === "purchase-requisitions" && a === "buy") {
    check(
      allows(u, "purchase-orders", "create"),
      "Không có quyền lập đơn mua",
      403,
    );
    const items = (await document(id, k)).items.map((i) => ({
      product_id: i.product_id,
      qty: i.qty,
      price: b.price,
    }));
    ctx.result = await save(c, u, "purchase-orders", {
      warehouse_id: x.warehouse_id,
      supplier_id: b.supplier_id,
      due: x.due,
      items,
      note: "Đề xuất #" + id,
    });
    x.order_id = ctx.result;
    ctx.status = "CONVERTED";
  }
}
async function report(c, u, k, q, context) {
  const rows = await reporting(c, context).q(
    "SELECT * FROM documents WHERE kind IN (?) AND status NOT IN ('CANCELLED','SUPERSEDED','REJECTED') AND COALESCE(due,DATE(attrs->>'$.start')) BETWEEN ? AND ? ORDER BY id DESC",
    k === "gantt" ? ["production-plans", "schedules"] : ["production-plans"],
    q.from || "1000-01-01",
    q.to || "9999-12-31",
  );
  for (const r of rows)
    if (r.attrs.mo_id) {
      const mo = await c.one(
        "SELECT attrs,status FROM documents WHERE kind='manufacturing-orders' AND id=?",
        r.attrs.mo_id,
      );
      r.attrs.actual = mo?.attrs.actual || 0;
      r.attrs.progress =
        { DRAFT: 0, CONFIRMED: 20, RESERVED: 50, CONSUMED: 75, COMPLETED: 100 }[
          mo?.status
        ] ?? 0;
    }
  return rows.map((r) => ({
    ...r.attrs,
    id: r.id,
    status: r.status,
    qty: r.attrs.load,
    due: r.due,
    progress: r.status === "COMPLETED" ? 100 : r.attrs.progress || 0,
    name: r.attrs.name || "MO #" + r.attrs.mo_id,
  }));
}
async function dashboard(c, u, m) {
  if (!allows(u, "production-plans", "view")) return;
  const rows = await report(
    c,
    u,
    "capacities",
    {},
    await scope(c, u.warehouses),
  );
  const now = rows.filter((r) => r.due === today());
  m["Kế hoạch hôm nay"] = now.length;
  m["Sản lượng kế hoạch"] = now.reduce((s, r) => s + r.production, 0);
  const actual = now
    .filter((r) => r.mo_id)
    .reduce((s, r) => s + (r.actual || 0), 0);
  m["Sản lượng thực tế"] = actual;
  m["Hoàn thành %"] = m["Sản lượng kế hoạch"]
    ? round((100 * actual) / m["Sản lượng kế hoạch"])
    : 0;
  m["Công suất hôm nay (kg)"] = now
    .filter((r) => r.capacity_kg)
    .reduce((s, r) => s + r.capacity, 0);
  m["Lệnh trễ hạn"] = rows.filter(
    (r) => r.status === "IN_PROGRESS" && r.valid < today(),
  ).length;
  m["Dòng vật tư thiếu"] = rows
    .filter((r) => r.status === "APPROVED")
    .flatMap((r) => r.requirements || [])
    .filter((i) => i.shortage > 0).length;
}
module.exports = { process, simulate, capacity, net, report, dashboard };
