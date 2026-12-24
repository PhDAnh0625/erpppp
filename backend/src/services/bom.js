const Decimal = require("decimal.js");
const { check } = require("../validators/input");
// Chỉ bung cấu phần có chọn phiên bản con. Các dòng còn lại lấy trực tiếp từ kho.
async function expand(c, root, target, onDate, approval = false) {
  const leaves = new Map(),
    tree = [],
    cache = new Map(),
    allergens = new Set();
  async function walk(bom, qty, path) {
    const { attrs, items } = bom;
    check(!path.includes(attrs.product_id), "Định mức tạo vòng lặp sản phẩm");
    check(
      path.length < 32 && tree.length < 2000,
      "Định mức vượt giới hạn 32 cấp hoặc 2.000 nút",
    );
    const next = [...path, attrs.product_id];
    for (const item of items) {
      const pid = item.product_id;
      check(!next.includes(pid), "Định mức tạo vòng lặp sản phẩm");
      const p = await c.one(
        "SELECT p.name,p.attrs,u.code unit FROM catalog p JOIN catalog u ON u.id=p.unit_id WHERE p.id=? AND p.active=1 AND u.active=1",
        pid,
      );
      check(p, "Cấu phần đã ngừng sử dụng");
      for (const a of (p.attrs.allergens || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean))
        allergens.add(a);
      let amount = qty.mul(item.qty).div(attrs.qty);
      if (attrs.loss_percent) {
        const group = await c.one(
          "SELECT g.name FROM catalog p JOIN catalog g ON g.id=p.parent_id WHERE p.id=?",
          pid,
        );
        if (group?.name !== "Bao bì")
          amount = amount.div(
            new Decimal(1).minus(new Decimal(attrs.loss_percent).div(100)),
          );
      }
      const childId = attrs.components?.[pid];
      tree.push({
        level: next.length,
        bom_id: bom.id,
        version: attrs.version,
        product_id: pid,
        name: p.name,
        unit: p.unit,
        qty: amount.toDecimalPlaces(4).toNumber(),
        component_bom_id: childId || null,
      });
      if (childId) {
        if (!cache.has(childId)) {
          const child = await c.one(
            "SELECT * FROM documents WHERE id=? AND kind='boms' AND status='APPROVED' FOR UPDATE",
            childId,
          );
          check(
            child && child.attrs.product_id === pid,
            "BOM con chưa duyệt hoặc sai sản phẩm",
          );
          child.items = await c.q(
            "SELECT * FROM items WHERE doc_id=? ORDER BY id",
            childId,
          );
          cache.set(childId, child);
        }
        const child = cache.get(childId);
        check(
          child.due <= onDate &&
            child.attrs.valid >= (approval ? root.attrs.valid : onDate),
          "BOM con ngoài thời gian hiệu lực",
        );
        await walk(child, amount, next);
      } else leaves.set(pid, (leaves.get(pid) || new Decimal(0)).plus(amount));
    }
  }
  await walk(root, new Decimal(target), []);
  const requirements = Array.from(leaves, ([product_id, amount]) => ({
    product_id,
    qty: amount.toDecimalPlaces(4).toNumber(),
  }));
  check(
    requirements.length && requirements.every((i) => i.qty > 0),
    "Nhu cầu dưới độ chính xác cho phép",
  );
  return { tree, requirements, allergens: [...allergens] };
}
module.exports = { expand };
