const { stock } = require("./stock");
const { check } = require("../validators/input");
const Decimal = require("decimal.js");
async function settle(db, user, distribution, note, refund = false, fund_id) {
  const { document, create } = stock(db, user);
  const entries = [],
    sign = refund ? -1 : 1;
  let partner,
    side,
    total = new Decimal(0);
  // Khóa theo thứ tự ID cố định để hai phiếu không khóa chéo nhau.
  for (const { invoice_id, amount } of [...distribution].sort(
    (a, b) => a.invoice_id - b.invoice_id,
  )) {
    const invoice = await document(invoice_id, "invoices");
    partner ??= invoice.partner_id;
    side ??= invoice.attrs.side;
    check(
      invoice.partner_id === partner && side === invoice.attrs.side,
      "Chỉ phân bổ cho cùng đối tác và cùng loại công nợ",
    );
    check(
      refund
        ? invoice.status === "CREDIT"
        : ["PARTIAL", "CONFIRMED"].includes(invoice.status),
      "Hóa đơn không còn số dư phù hợp",
    );
    const paid = new Decimal(invoice.attrs.paid).plus(sign * amount);
    check(
      refund ? paid.gte(invoice.amount) : paid.lte(invoice.amount),
      "Vượt số dư",
    );
    const status = paid.eq(invoice.amount)
      ? "PAID"
      : refund
        ? "CREDIT"
        : "PARTIAL";
    const next = { ...invoice.attrs, paid: paid.toNumber() };
    await db.edit("documents", invoice_id, {
      status,
      attrs: JSON.stringify(next),
    });
    await db.add("audit_logs", {
      user_id: user.id,
      resource: "invoices",
      entity_id: invoice_id,
      action: refund ? "refund" : "allocate",
      previous_data: JSON.stringify({
        paid: invoice.attrs.paid,
        status: invoice.status,
      }),
      new_data: JSON.stringify({ paid: next.paid, status, note }),
    });
    total = total.plus(amount);
    entries.push({ invoice_id, amount: sign * amount });
  }
  const direction = (side === "AR") !== refund ? "IN" : "OUT";
  const payment_id = await create(
    "payments",
    "COMPLETED",
    { note, side, refund, direction },
    entries.length === 1 ? entries[0].invoice_id : null,
    partner,
    [],
    total.toFixed(2),
  );
  if (fund_id) {
    check(
      require("../definitions").allows(user, "cash-accounts", "view"),
      "Không có quyền quỹ",
      403,
    );
    await require("../extension/money").post(
      db,
      fund_id,
      payment_id,
      direction === "IN" ? total.toNumber() : -total.toNumber(),
      "PAYMENT",
    );
  }
  for (const entry of entries)
    await db.add("payment_allocations", { ...entry, payment_id });
  return payment_id;
}
module.exports = { settle };
