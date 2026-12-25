process.env.NODE_ENV = "test";
const { test, after, before } = require("node:test"),
  assert = require("node:assert/strict"),
  { randomUUID } = require("crypto");
const db = require("../src/repositories/db"),
  app = require("../src/app"),
  api = require("supertest")(app),
  { seed, migrate, date } = require("../../scripts/setup");
const base = "/api/v1/";
let data, admin, qa, staff;
async function login(username) {
  let res = await api
    .post(base + "auth/login")
    .set("X-FreshERP", "1")
    .send({ username, password: process.env.DEMO_PASSWORD });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return res.body.data.token;
}
async function send(
  path,
  body,
  user = admin,
  key = randomUUID(),
  method = body ? "post" : "get",
) {
  return api[method](base + path)
    .set("Authorization", "Bearer " + user)
    .set("Idempotency-Key", key)
    .send(body);
}
async function call(...args) {
  let r = await send(...args);
  assert.ok(
    r.body.success,
    args[0] + " " + r.status + " " + JSON.stringify(r.body),
  );
  return r.body.data;
}
before(async () => {
  assert.equal(db.database, "fresh_erp_test");
  const existing = await db.q("SHOW TABLES");
  if (existing.length) {
    assert.ok(
      existing.some((r) => Object.values(r).includes("fresherp_test_marker")),
      "Không ghi đè database có sẵn",
    );
    const c = await db.pool.getConnection();
    try {
      await c.query("SET FOREIGN_KEY_CHECKS=0");
      for (let name of [
        "payment_allocations",
        "employee_accounts",
        "staff_slots",
        "fund_entries",
        "batch_charges",
        "file_versions",
        "file_links",
        "file_alerts",
        "extension_refs",
        "warehouse_limits",
        "role_warehouses",
        "audit_logs",
        "movements",
        "genealogy",
        "allocations",
        "lots",
        "items",
        "documents",
        "catalog",
        "requests",
        "sessions",
        "users",
        "role_permissions",
        "roles",
      ])
        if (existing.some((r) => Object.values(r).includes(name)))
          await c.query("TRUNCATE TABLE ??", [name]);
    } finally {
      await c.query("SET FOREIGN_KEY_CHECKS=1");
      c.release();
    }
  } else await db.q("CREATE TABLE fresherp_test_marker(id INT PRIMARY KEY)");
  await migrate();
  data = await db.tx((c) => seed(c, true));
  admin = await login("admin");
  qa = await login("qa");
  staff = await login("purchase");
});
after(() => db.pool.end());
const inventory = () => call("inventory?sort=asc");
async function pass(lot) {
  let qc = await db.one(
    "SELECT d.id FROM documents d JOIN items i ON d.id=i.doc_id WHERE d.kind='quality-inspections' AND i.lot_id=?",
    lot,
  );
  let path = "quality-inspections/" + qc.id;
  await call(path + "/submit", {
    measurements: [3],
    verdict: "PASS",
    evidence: "QC 01",
  });
  assert.equal((await send(path + "/approve", {})).status, 403);
  await call(path + "/approve", {}, qa);
}
test("Tài khoản, phân quyền, danh mục và dashboard", async () => {
  assert.equal((await api.get(base + "health")).status, 200);
  assert.equal((await api.get(base + "dashboard")).status, 401);
  assert.equal((await send("users", undefined, staff)).status, 403);
  await call("dashboard");
  await call("meta");
  const b = { name: "Gam", code: "G", dimension: "MASS" },
    r = await call("units", b);
  await call(
    "units/" + r.id,
    { ...b, name: "Gram" },
    admin,
    randomUUID(),
    "put",
  );
  assert.equal((await call("units/" + r.id)).name, "Gram");
  await call("units/" + r.id, {}, admin, randomUUID(), "delete");
  assert.equal((await call("units/" + r.id)).active, 0);
  assert.equal((await send("units", { ...b, status: "PASS" })).status, 400);
});
test("Luồng liên hoàn", async (t) => {
  let po,
    mo,
    A,
    B,
    C,
    X,
    Y,
    recall,
    delivery = [];
  const product_id = data.products[0],
    location_id = data.locations[0],
    due = date(0);
  const receive = (code, qty, n) => ({
    product_id,
    code,
    qty,
    vendor_lot: code,
    made: due,
    expiry: date(n),
    location_id,
    temperature: 3,
    evidence: "Cân",
  });
  const sale = async (j, qty, p = data.products[15]) => {
    const r = await call("sales-orders", {
      customer_id: data.customers[j],
      due,
      min_days: 0,
      items: [{ product_id: p, qty, price: 12000 }],
    });
    let path = "sales-orders/" + r.id;
    await call(path + "/confirm", {});
    return path;
  };
  await t.test("1 · Nhận 100/120 kg, chặn vượt và kiểm tra quyền", async () => {
    po =
      "purchase-orders/" +
      (
        await call(
          "purchase-orders",
          {
            supplier_id: data.suppliers[0],
            due,
            items: [{ product_id, qty: 120, price: 80000 }],
          },
          staff,
        )
      ).id;
    await call(po + "/submit", {}, staff);
    assert.equal((await send(po + "/approve", {}, staff)).status, 403);
    await call(po + "/approve", {});
    for (let r of [receive("A", 60, 5), receive("B", 40, 10)])
      await call(po + "/receive", r);
    assert.equal(
      (await send(po + "/receive", receive("Z", 21, 4))).status,
      409,
    );
    assert.equal((await call(po)).items[0].remaining, 20);
    let rows = await inventory();
    assert.deepEqual(
      rows.map((r) => r.available),
      [0, 0],
    );
    [A, B] = rows;
    let path = await sale(0, 1, product_id);
    assert.equal((await send(path + "/reserve", {})).status, 409);
  });
  await t.test("2 · QC độc lập, khả dụng 60 rồi 100", async () => {
    await pass(A.id);
    assert.deepEqual(
      (await inventory()).map((r) => r.available),
      [60, 0],
    );
    await pass(B.id);
    assert.deepEqual(
      (await inventory()).map((r) => r.available),
      [60, 40],
    );
  });
  await t.test("3 · FEFO nhiều lô", async () => {
    mo =
      "manufacturing-orders/" +
      (
        await call("manufacturing-orders", {
          bom_id: data.boms[0],
          due,
          qty: 150,
        })
      ).id;
    await call(mo + "/confirm", {});
    await call(mo + "/reserve", {});
    assert.deepEqual(
      (await inventory()).map((r) => [r.qty, r.held, r.available]),
      [
        [60, 60, 0],
        [40, 20, 20],
      ],
    );
  });
  await t.test("4 · Hao hụt 5 kg, 6,25%", async () => {
    await call(mo + "/consume", {});
    await call(mo + "/complete", {
      code: "C",
      qty: 150,
      made: due,
      expiry: date(4),
      location_id,
    });
    let r = await call(mo);
    assert.deepEqual(
      [r.attrs.loss, r.attrs.loss_rate, r.attrs.output_mass],
      [5, 6.25, 75],
    );
    let rows = await inventory();
    C = rows[2];
    assert.deepEqual(
      rows.map((x) => x.qty),
      [0, 20, 150],
    );
    assert.equal(C.status, "PENDING");
  });
  await t.test("5 · Giao 90 + 30 và truy ngược phiếu nhận", async () => {
    await pass(C.id);
    for (let [j, qty] of [90, 30].entries()) {
      let path = await sale(j, qty);
      await call(path + "/reserve", {});
      let ship = (
        await call(path + "/ship", {
          lot_id: C.id,
          qty,
          vehicle: "Xe 01",
          temperature: 3,
        })
      ).result;
      delivery.push(ship);
      await call("deliveries/" + ship + "/deliver", {
        counted: qty,
        temperature: 4,
        evidence: "Ký nhận",
      });
    }
    [X, Y] = delivery;
    assert.equal((await inventory())[2].qty, 30);
    let tree = await call("traceability/lots/" + C.id + "/backward");
    assert.deepEqual(
      tree.lots
        .filter((l) => l.kind === "purchase-receipts")
        .map((l) => l.code)
        .sort(),
      ["A", "B"],
    );
  });
  await t.test("6 · Phong tỏa và xác định khách", async () => {
    recall =
      "recalls/" + (await call("recalls", { lot_id: B.id, note: "Sự cố" })).id;
    assert.deepEqual(
      (await inventory()).slice(1).map((l) => [l.status, l.qty, l.available]),
      [
        ["RECALLED", 20, 0],
        ["RECALLED", 30, 0],
      ],
    );
    assert.deepEqual(
      (await call(recall)).customers.map((r) => [r.delivery_id, +r.remaining]),
      [
        [X, 90],
        [Y, 30],
      ],
    );
  });
  const key = randomUUID(),
    body = { qty: 70, code: "C-RET", note: "Trả hàng" };
  await t.test("7 · Trả cách ly 70, còn 20 và 30", async () => {
    body.delivery_id = X;
    await call(recall + "/returns", body, admin, key);
    let rows = await inventory();
    assert.equal(rows[3].status, "QUARANTINE");
    assert.equal(rows[2].qty + rows[3].qty + 50, 150);
    assert.deepEqual(
      (await call(recall)).customers.map((r) => +r.remaining),
      [20, 30],
    );
  });
  await t.test("8 · Gửi lại, xung đột khóa và rollback", async () => {
    await call(recall + "/returns", body, admin, key);
    assert.equal(
      (await send(recall + "/returns", { ...body, qty: 10 }, admin, key))
        .status,
      409,
    );
    assert.equal(
      (await send(recall + "/returns", { ...body, qty: 10 })).status,
      409,
    );
    assert.equal((await call("sales-returns")).length, 1);
    assert.equal((await inventory()).length, 4);
    assert.deepEqual(
      (await call(recall)).customers.map((r) => +r.remaining),
      [20, 30],
    );
  });
  await t.test(
    "Cạnh tranh giữ, chặn xuất âm, hết hạn và hoàn tác phiếu xuất",
    async () => {
      await call(po + "/receive", receive("D", 20, 8));
      let l = (await inventory()).at(-1);
      await pass(l.id);
      let paths = [
        await sale(0, 20, product_id),
        await sale(1, 20, product_id),
      ];
      let responses = await Promise.all(
        paths.map((p) => send(p + "/reserve", {})),
      );
      assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
      let path = paths[responses.findIndex((r) => r.status === 200)],
        ship = { lot_id: l.id, qty: 21, temperature: 3, vehicle: "Xe" };
      assert.equal((await send(path + "/ship", ship)).status, 409);
      await db.q(
        "UPDATE lots SET made=CURDATE()-INTERVAL 2 DAY,expiry=CURDATE()-INTERVAL 1 DAY WHERE id=?",
        l.id,
      );
      assert.equal(
        (await send(path + "/ship", { ...ship, qty: 20 })).status,
        409,
      );
      assert.equal((await call("deliveries")).length, 2);
      assert.equal((await inventory()).at(-1).qty, 20);
    },
  );
});
test("Giao dịch mở rộng và đối soát", async (t) => {
  const due = date(0),
    product_id = data.products[1],
    location_id = data.locations[0];
  const manager = await login("warehouse_manager");
  const purchase = async (code) => {
    let id = (
      await call(
        "purchase-orders",
        {
          supplier_id: data.suppliers[0],
          due,
          items: [{ product_id, qty: 40, price: 1000 }],
        },
        staff,
      )
    ).id;
    let path = "purchase-orders/" + id;
    await call(path + "/submit", {}, staff);
    await call(path + "/approve", {});
    let receipt = (
      await call(path + "/receive", {
        product_id,
        qty: 40,
        code,
        vendor_lot: code,
        location_id,
        made: due,
        expiry: date(12),
        temperature: 3,
        evidence: "Phiếu cân",
      })
    ).result;
    let lot = await db.one("SELECT * FROM lots WHERE code=?", code);
    return { lot, receipt };
  };
  const approve = async (path) => {
    await call(path + "/submit", {});
    await call(path + "/approve", {}, manager);
  };
  await t.test(
    "T04 T15 · Trả NCC và duyệt tiêu hủy đúng lượng cách ly",
    async () => {
      const { receipt, lot } = await purchase("E");
      const qc = await db.one(
        "SELECT id FROM documents WHERE kind='quality-inspections' AND source_id=?",
        receipt,
      );
      await call("quality-inspections/" + qc.id + "/submit", {
        measurements: [8],
        verdict: "FAIL",
        evidence: "Nhiệt cao",
      });
      assert.equal(
        (await send("quality-inspections/" + qc.id + "/approve", {}, qa))
          .status,
        409,
      );
      await call(
        "quality-inspections/" + qc.id + "/reject",
        { note: "Sai nhiệt độ" },
        qa,
      );
      await call("purchase-receipts/" + receipt + "/returnSupplier", {
        qty: 12,
        note: "Trả hàng",
      });
      assert.equal(
        (
          await send("purchase-receipts/" + receipt + "/returnSupplier", {
            qty: 29,
            note: "Quá lượng",
          })
        ).status,
        409,
      );
      const r = await call("disposals", {
        lot_id: lot.id,
        qty: 28,
        note: "Biên bản 01",
      });
      await approve("disposals/" + r.id);
      assert.equal((await call("inventory/" + lot.id)).qty, 0);
    },
  );
  const { receipt, lot } = await purchase("F");
  await pass(lot.id);
  await t.test(
    "T17 T18 · Đối chiếu giá, công nợ, thanh toán từng phần và toàn bộ",
    async () => {
      let path =
        "invoices/" +
        (await call("invoices", { source_id: receipt, amount: 39000, due })).id;
      assert.equal((await send(path + "/confirm", {})).status, 409);
      path =
        "invoices/" +
        (await call("invoices", { source_id: receipt, amount: 40000, due })).id;
      await call(path + "/confirm", {});
      await call(path + "/pay", { amount: 5000, note: "Chi lần 1" });
      assert.equal((await call(path)).status, "PARTIAL");
      assert.equal(
        (await send(path + "/pay", { amount: 36000, note: "Dư" })).status,
        409,
      );
      await call(path + "/pay", { amount: 35000, note: "Chi lần 2" });
      assert.equal((await call(path)).status, "PAID");
    },
  );
  await t.test("T05 T16 · Điều chuyển, kiểm kê, chặn duyệt số cũ", async () => {
    let path =
      "counts/" +
      (await call("counts", { lot_id: lot.id, counted: 35, note: "Kiểm kê" }))
        .id;
    await call(path + "/submit", {});
    let r = await call("inventory/" + lot.id + "/transfer", {
      location_id: data.locations[4],
      qty: 10,
      code: "F-2",
    });
    assert.equal((await send(path + "/approve", {}, manager)).status, 409);
    assert.equal((await call("inventory/" + r.result)).qty, 10);
    assert.equal((await call("inventory/" + lot.id)).qty, 30);
    path =
      "counts/" +
      (await call("counts", { lot_id: lot.id, counted: 29, note: "Thiếu 1" }))
        .id;
    await approve(path);
    assert.equal((await call("inventory/" + lot.id)).qty, 29);
  });
  await t.test("T19 · Hủy giải phóng giữ chỗ", async () => {
    let path =
      "sales-orders/" +
      (
        await call("sales-orders", {
          customer_id: data.customers[0],
          due,
          min_days: 1,
          items: [{ product_id, qty: 10, price: 2000 }],
        })
      ).id;
    await call(path + "/confirm", {});
    await call(path + "/reserve", {});
    await call(path + "/cancel", { note: "Khách hủy" });
    assert.equal((await call(path)).allocations.length, 0);
  });
  await t.test("T14 · Sai lệch nhiệt và đối chiếu sổ kho", async () => {
    let r = await call("incidents", {
      location_id: data.locations[1],
      temperature: 11,
      note: "Mất điện",
    });
    assert.equal((await call("inventory/" + lot.id)).available, 0);
    await call("incidents/" + r.id + "/close", { evidence: "Đã kiểm tra" }, qa);
    assert.equal((await call("inventory/" + lot.id)).available, 29);
    assert.deepEqual(
      await db.q(
        "SELECT l.id FROM lots l JOIN movements m ON l.id=m.lot_id GROUP BY l.id HAVING SUM(m.qty)<>MAX(l.qty)",
      ),
      [],
    );
  });
  await t.test("Danh sách, báo cáo và Swagger", async () => {
    let meta = await call("meta");
    for (let d of meta.visible) await call(d.key + "?search=1&limit=3");
    assert.equal((await api.get("/openapi.json")).status, 200);
    assert.ok((await call("profit")).length);
  });
  await t.test("Thu hồi phiên khi khóa và mở lại người dùng", async () => {
    const u = (await call("users?search=delivery"))[0];
    const token = await login("delivery");
    await call("users/" + u.id, {}, admin, randomUUID(), "delete");
    assert.equal((await send("dashboard", undefined, token)).status, 401);
    await call(
      "users/" + u.id,
      { username: u.username, name: u.name, role_id: u.role_id, active: true },
      admin,
      randomUUID(),
      "put",
    );
    assert.ok(await login("delivery"));
  });
});
test("P1 · Báo giá, đơn nguồn, đảo nhận, kiểm soát và báo cáo", async (t) => {
  const product_id = data.products[1],
    customer_id = data.customers[1],
    supplier_id = data.suppliers[1],
    due = date(0),
    valid = date(10),
    items = [{ product_id, qty: 5, price: 10000 }];
  await t.test(
    "UC10 UC38 · Báo giá mua chỉ chuyển một lần, đảo phiếu nhận",
    async () => {
      const path =
        "offers/" +
        (await call("offers", { supplier_id, items, due, valid })).id;
      assert.equal((await call("comparison")).length, 1);
      let po = "purchase-orders/" + (await call(path + "/convert", {})).result;
      assert.equal((await send(path + "/convert", {})).status, 409);
      await call(po + "/submit", {});
      await call(po + "/approve", {}, await login("purchase_manager"));
      const r = await call(po + "/receive", {
        product_id,
        qty: 5,
        code: "R1",
        vendor_lot: "R1",
        location_id: data.locations[0],
        made: due,
        expiry: valid,
        temperature: 3,
        evidence: "Ký nhận",
      });
      const undo = "purchase-receipts/" + r.result + "/reverse";
      await call(undo, { note: "Trùng phiếu" });
      assert.equal((await call(po)).items[0].remaining, 5);
      assert.equal((await send(undo, { note: "Trùng phiếu" })).status, 409);
    },
  );
  await t.test(
    "UC49 UC50 UC55 · Bảng giá, lệch nhiệt, giao thiếu, hoàn, khiếu nại",
    async () => {
      await call("DM41", {
        code: "BG",
        name: "Giá ngày",
        customer_id,
        product_id,
        price: 10000,
        due,
        valid,
        minimum: 1,
      });
      const path =
        "quotations/" +
        (await call("quotations", { customer_id, due, valid, items })).id;
      await call(path + "/accept", { evidence: "Xác nhận" });
      let so = "sales-orders/" + (await call(path + "/convert", {})).result;
      await call(so + "/confirm", {});
      await call(so + "/reserve", {});
      let lot_id = (await call(so)).allocations[0].lot_id;
      let delivery_id = (
        await call(so + "/ship", {
          lot_id,
          qty: 5,
          temperature: 8,
          vehicle: "01",
        })
      ).result;
      let ship = "deliveries/" + delivery_id;
      assert.equal((await call(ship)).status, "QA_HOLD");
      await call(
        ship + "/review",
        { verdict: "PASS", evidence: "Đã kiểm lại" },
        qa,
      );
      await call(ship + "/deliver", {
        counted: 4,
        temperature: 4,
        evidence: "Nhận 4",
      });
      assert.equal((await call(so)).status, "PARTIAL");
      await call(ship + "/returns", { qty: 1, code: "RT1", note: "Hoàn" });
      let complaint = await call("complaints", {
        lot_id,
        delivery_id,
        customer_id,
        note: "Hư bao bì",
        evidence: "Ảnh",
      });
      await call("complaints/" + complaint.id + "/close", {
        evidence: "Đã xử lý",
      });
      let invoice =
        "invoices/" +
        (await call("invoices", { source_id: delivery_id, due, amount: 40000 }))
          .id;
      await call(invoice + "/confirm", {});
      await call(ship + "/returns", { qty: 1, code: "RT2", note: "Khách trả" });
      assert.equal((await call(invoice)).amount, 30000);
    },
  );
  await t.test("UC41 UC42 UC43 · Tách gộp, tem và mức tối thiểu", async () => {
    const l = (await call("inventory?search=F")).find((l) => l.code === "F");
    const child = (
      await call("inventory/" + l.id + "/split", { code: "F-S", qty: 2 })
    ).result;
    const combined = (
      await call("inventory/" + l.id + "/merge", { lot_id: child, code: "F-M" })
    ).result;
    assert.equal((await call("inventory/" + combined)).qty, l.qty);
    assert.ok(
      (await call("inventory/" + combined + "/label")).qr.startsWith(
        "data:image/png",
      ),
    );
    await call("DM27", {
      product_id,
      warehouse_id: l.warehouse_id,
      minimum: 50,
      maximum: 80,
      code: "M1",
      name: "Kế hoạch",
    });
    assert.ok((await call("replenishment"))[0].shortage > 0);
  });
  await t.test("UC01 · Giới hạn kho trên danh sách và thao tác", async () => {
    const l = (await call("inventory?search=F-M"))[0],
      other = (await call("inventory?search=F-2"))[0];
    const role_id = (
      await call("roles", {
        name: "Kho thử",
        permissions: ["inventory.view", "inventory.update"],
        warehouses: [l.warehouse_id],
      })
    ).id;
    await call("users", {
      username: "scoped",
      password: process.env.DEMO_PASSWORD,
      name: "Test",
      role_id,
    });
    let token = await login("scoped");
    assert.ok(
      (await call("inventory", undefined, token)).every(
        (r) => r.warehouse_id === l.warehouse_id,
      ),
    );
    assert.equal(
      (await send("inventory/" + other.id, undefined, token)).status,
      403,
    );
    assert.equal(
      (
        await send(
          "inventory/" + l.id + "/transfer",
          { qty: 1, location_id: other.location_id, code: "BLOCK" },
          token,
        )
      ).status,
      403,
    );
  });
});
test("Sản xuất, thiết bị, vệ sinh, phụ phẩm và giá thành", async (t) => {
  const product_id = data.products[2],
    due = date(0),
    location_id = data.locations[0],
    expiry = date(10),
    items = [{ product_id, qty: 80, price: 1000 }];
  let mo, lot, output;
  await t.test(
    "UC06 UC11 UC12 UC46 · Sửa nháp, tiêu chuẩn và hiệu chuẩn",
    async () => {
      let fields = { supplier_id: data.suppliers[0], due, items };
      let path =
        "purchase-orders/" +
        (
          await call(
            "purchase-orders",
            { ...fields, items: [{ ...items[0], qty: 70 }] },
            staff,
          )
        ).id;
      await call(path, fields, staff, randomUUID(), "put");
      await call(path + "/submit", {}, staff);
      assert.equal(
        (await send(path, fields, staff, randomUUID(), "put")).status,
        403,
      );
      await call(path + "/approve", {});
      for (let n = 0; n < 2; n++)
        await call("controls", {
          code: "QC" + n,
          name: "Điểm " + n,
          stage: "Đầu vào",
          parameter: "Đo " + n,
          minimum: 0,
          maximum: 5,
          measure: "°C",
          product_id,
        });
      let device = await call("equipment", {
        name: "Nhiệt kế",
        code: "T1",
        valid: date(-1),
      });
      let receipt = await call(path + "/receive", {
        product_id,
        qty: 80,
        code: "G",
        vendor_lot: "G",
        location_id,
        made: due,
        expiry,
        temperature: 3,
        evidence: "Cân",
      });
      lot = (await call("purchase-receipts/" + receipt.result)).items[0].lot_id;
      const qc = await db.one(
        "SELECT id FROM documents WHERE source_id=? AND kind='quality-inspections'",
        receipt.result,
      );
      const body = { measurements: [2, 3], verdict: "PASS", evidence: "Đo" };
      let submit = "quality-inspections/" + qc.id + "/submit";
      assert.equal(
        (await send(submit, { ...body, measurements: [2] })).status,
        409,
      );
      assert.equal(
        (await send(submit, { ...body, equipment_id: device.id })).status,
        409,
      );
      await call(submit, body);
      await call("quality-inspections/" + qc.id + "/approve", {}, qa);
    },
  );
  await t.test("UC24 UC44 UC45 · Vệ sinh, lịch ca và công đoạn", async () => {
    mo = (
      await call("manufacturing-orders", {
        bom_id: data.boms[2],
        due,
        qty: 150,
      })
    ).id;
    await call("manufacturing-orders/" + mo + "/confirm", {});
    await call("DM31", { name: "Tổ 1", code: "LINE", capacity: 200 });
    let sanitation_id = (
      await call("sanitation", {
        name: "Khu 1",
        verdict: "PASS",
        evidence: "Đã vệ sinh",
      })
    ).id;
    let schedule = {
      mo_id: mo,
      sanitation_id,
      line: "LINE",
      shift: "Sáng",
      start: due + "T07:00",
      end: due + "T09:00",
    };
    assert.equal((await send("schedules", schedule)).status, 409);
    await call("sanitation/" + sanitation_id + "/submit", {});
    await call("sanitation/" + sanitation_id + "/approve", {}, qa);
    await call("schedules", schedule);
    assert.equal((await send("schedules", schedule)).status, 409);
    let body = { mo_id: mo, name: "Sơ chế" };
    let operation = await call("operations", body);
    assert.equal((await send("operations", body)).status, 409);
    await call("operations/" + operation.id + "/finish", {
      evidence: "QC đạt",
    });
  });
  await t.test(
    "UC23 UC56 UC51 · Cân thực dùng, phụ phẩm và giá thành",
    async () => {
      let path = "manufacturing-orders/" + mo;
      await call(path + "/reserve", {});
      await call(path + "/consume", { usage: [{ lot_id: lot, qty: 79 }] });
      await call(path + "/complete", {
        qty: 150,
        code: "G1",
        made: due,
        expiry,
        location_id,
        byproduct_id: data.products[8],
        byqty: 2,
        bycode: "G2",
      });
      let attrs = (await call(path)).attrs;
      assert.equal(attrs.loss, 2);
      output = attrs.output;
      await pass(output);
      let costs = await call("costs", {
        mo_id: mo,
        labor: 10000,
        overhead: 1000,
      });
      assert.equal((await call("costs/" + costs.id)).attrs.unit_cost, 600);
    },
  );
  await t.test("UC47 UC53 · Khắc phục và nhật ký", async () => {
    let r = await call("corrections", {
      name: "Kiểm lại",
      owner: "QA",
      due,
      note: "Kiểm tra vệ sinh",
    });
    await call(
      "corrections/" + r.id + "/close",
      { evidence: "Đã xác minh" },
      qa,
    );
    let log = (await call("audit-logs?search=corrections"))[0];
    assert.equal(log.previous_data.status, "OPEN");
    assert.equal(log.new_data.status, "CLOSED");
  });
});

test("BOM ba tầng, cộng gộp, chặn vòng và chốt nhu cầu", async () => {
  const approver = await login("production_manager");
  const [raw, mid, part, product] = data.products;
  const fields = (product_id, items) => ({
    product_id,
    qty: 10,
    due: date(0),
    valid: date(30),
    version: "Nested-1",
    tolerance: 25,
    items,
  });
  const approve = async (body) => {
    const id = (await call("boms", body)).id;
    await call("boms/" + id + "/submit", {});
    await call("boms/" + id + "/approve", {}, approver);
    return id;
  };
  const leaf = await approve(fields(mid, [{ product_id: raw, qty: 12 }]));
  const sub = await approve(
    fields(part, [
      { product_id: mid, qty: 5, component_bom_id: leaf },
      { product_id: raw, qty: 4 },
    ]),
  );
  const root = await approve(
    fields(product, [
      { product_id: part, qty: 10, component_bom_id: sub },
      { product_id: raw, qty: 2 },
    ]),
  );
  assert.equal(
    (
      await send(
        "boms",
        fields(raw, [{ product_id: product, qty: 1, component_bom_id: root }]),
      )
    ).status,
    409,
  );
  assert.equal(
    (await send("boms/" + leaf + "/cancel", { note: "Đang sử dụng" })).status,
    409,
  );
  const path =
    "manufacturing-orders/" +
    (
      await call("manufacturing-orders", {
        bom_id: root,
        qty: 20,
        due: date(0),
      })
    ).id;
  await call(path + "/confirm", {});
  const mo = await call(path);
  assert.deepEqual(
    mo.items.map((i) => [i.product_id, i.qty]),
    [[raw, 24]],
  );
  assert.equal(Math.max(...mo.attrs.snapshot.tree.map((x) => x.level)), 3);
});
test("Phân bổ nhiều hóa đơn, hoàn tiền và sổ tiền theo ngày", async () => {
  const due = date(0),
    customer_id = data.customers[0],
    product_id = data.products[1],
    invoices = [],
    ships = [];
  for (let i = 0; i < 2; i++) {
    const so =
      "sales-orders/" +
      (
        await call("sales-orders", {
          customer_id,
          due,
          min_days: 0,
          items: [{ product_id, qty: 2, price: 500 }],
        })
      ).id;
    await call(so + "/confirm", {});
    await call(so + "/reserve", {});
    const lot_id = (await call(so)).allocations[0].lot_id;
    const ship = (
      await call(so + "/ship", {
        lot_id,
        qty: 2,
        vehicle: "V1",
        temperature: 2,
      })
    ).result;
    await call("deliveries/" + ship + "/deliver", {
      counted: 2,
      evidence: "Nhận",
      temperature: 2,
    });
    ships.push(ship);
    const id = (await call("invoices", { due, source_id: ship, amount: 1000 }))
      .id;
    await call("invoices/" + id + "/confirm", {});
    invoices.push(id);
  }
  const distribution = invoices.map((invoice_id) => ({
    invoice_id,
    amount: 1000,
  }));
  const req = { distribution, note: "Thu hai hóa đơn" };
  assert.equal(
    (
      await send("payments", {
        ...req,
        distribution: [distribution[0], { ...distribution[1], amount: 1001 }],
      })
    ).status,
    409,
  );
  assert.equal((await call("invoices/" + invoices[0])).attrs.paid, 0);
  const key = randomUUID(),
    payment = await call("payments", req, admin, key);
  assert.deepEqual(await call("payments", req, admin, key), payment);
  assert.equal((await call("payments/" + payment.id)).settlements.length, 2);
  await call("deliveries/" + ships[0] + "/returns", {
    qty: 1,
    code: "RETURN-MULTI",
    note: "Trả một phần",
  });
  const inv = "invoices/" + invoices[0];
  assert.equal((await call(inv)).balance, -500);
  assert.ok(
    (await call("aging")).some(
      (r) => r.id === invoices[0] && r.balance === -500,
    ),
  );
  assert.equal(
    (await send(inv + "/refund", { amount: 501, note: "Vượt" })).status,
    409,
  );
  await call(inv + "/refund", { amount: 500, note: "Đã hoàn tiền" });
  assert.equal((await call(inv)).balance, 0);
  const [cash] = await call("cashflow?from=" + due + "&to=" + due);
  assert.ok(cash.cash_in >= 2000 && cash.cash_out >= 500);
  assert.equal(cash.net, cash.cash_in - cash.cash_out);
});
test("Tách phạm vi kho cho báo cáo, dashboard, chứng từ và Excel", async () => {
  const first = (await call("locations/" + data.locations[0])).parent_id;
  const second = (await call("locations/" + data.locations[3])).parent_id;
  const role_id = (
    await call("roles", {
      name: "Kiểm tra báo cáo kho",
      permissions: [
        "inventory.view",
        "warehouses.view",
        "sales-orders.view",
        "sales-orders.create",
        "sales-orders.confirm",
        "reports.view",
        "stock-summary.view",
        "stock-summary.export",
        "planning.view",
        "profit.view",
        "invoices.view",
      ],
      warehouses: [second],
    })
  ).id;
  await call("users", {
    name: "Test kho",
    username: "warehouse_limited",
    password: process.env.DEMO_PASSWORD,
    role_id,
  });
  const token = await login("warehouse_limited");
  const order = {
    customer_id: data.customers[0],
    due: date(0),
    min_days: 0,
    items: [{ product_id: data.products[1], qty: 1, price: 100 }],
  };
  const outside = (
    await call("sales-orders", { ...order, warehouse_id: first })
  ).id;
  assert.equal(
    (await send("sales-orders/" + outside, undefined, token)).status,
    403,
  );
  assert.equal(
    (await send("sales-orders/" + outside + "/confirm", {}, token)).status,
    403,
  );
  assert.equal(
    (await send("sales-orders", { ...order, warehouse_id: first }, token))
      .status,
    403,
  );
  const own = (await call("sales-orders", order, token)).id;
  assert.equal(
    (await call("sales-orders/" + own, undefined, token)).attrs.warehouse_id,
    second,
  );
  const rows = await call("stock-summary", undefined, token);
  assert.ok(rows.length && rows.every((r) => r.warehouse_id === second));
  assert.equal(
    (await send("stock-summary?warehouse_id=" + first, undefined, token))
      .status,
    403,
  );
  const xlsx = await send("stock-summary?export=xlsx", undefined, token);
  assert.equal(xlsx.status, 200);
  assert.match(xlsx.headers["content-type"], /spreadsheetml/);
  assert.ok(
    !(await call("reports", undefined, token)).some((r) => r.id === outside),
  );
  const dash = await call("dashboard", undefined, token);
  assert.equal(
    dash.metrics["Đơn bán"],
    (await call("sales-orders", undefined, token)).length,
  );
  await call("planning", undefined, token);
  await call("profit", undefined, token);
});
test("Sao lưu tự động chạy một lần, ghi lỗi và cho phép thử lại", async () => {
  const { execute } = require("../src/services/scheduler");
  let count = 0;
  const backup = async () => ({
    file: "test.bak",
    documents: ++count,
    lots: 1,
    tables: 15,
  });
  const day = date(1);
  await assert.rejects(
    execute({
      day,
      backup: async () => {
        throw Error("Test");
      },
    }),
  );
  assert.equal((await call("backups"))[0].status, "FAILED");
  await execute({ day, backup });
  assert.equal((await execute({ day, backup })).skipped, true);
  assert.equal(count, 1);
  assert.equal((await call("backups"))[0].status, "COMPLETED");
});
test("Duyệt mua chỉ được phép trong hạn mức của kho", async () => {
  const warehouse_id = (await call("locations/" + data.locations[0])).parent_id;
  const role_id = (
    await call("roles", {
      name: "Giới hạn mua",
      permissions: ["purchase-orders.view", "purchase-orders.approve"],
      warehouses: [warehouse_id],
      limits: [{ warehouse_id, approval_limit: 500 }],
    })
  ).id;
  await call("users", {
    name: "Duyệt mua",
    username: "purch_limit",
    password: process.env.DEMO_PASSWORD,
    role_id,
  });
  const token = await login("purch_limit");
  for (const price of [501, 500]) {
    const path =
      "purchase-orders/" +
      (
        await call("purchase-orders", {
          warehouse_id,
          due: date(1),
          supplier_id: data.suppliers[1],
          items: [{ product_id: data.products[1], qty: 1, price }],
        })
      ).id;
    await call(path + "/submit", {});
    assert.equal(
      (await send(path + "/approve", {}, token)).status,
      price === 500 ? 200 : 403,
    );
    assert.equal(
      (await call(path)).status,
      price === 500 ? "APPROVED" : "SUBMITTED",
    );
  }
});
test("Giao và nhận trả khác kỳ ghi doanh thu, giá vốn đúng ngày", async () => {
  const r = await db.one(
    "SELECT d.id,i.product_id FROM documents d JOIN items i ON d.id=i.doc_id WHERE d.kind='sales-returns' AND d.attrs->>'$.customer_qty'>0 ORDER BY d.id DESC LIMIT 1",
  );
  const today = date(0);
  const yesterday = date(-1);
  const original = (await call("profit?from=" + today + "&to=" + today)).find(
    (p) => p.id === r.product_id,
  );
  await db.q("UPDATE documents SET created_at=? WHERE id=?", yesterday, r.id);
  const previous = (
    await call("profit?from=" + yesterday + "&to=" + yesterday)
  ).find((p) => p.id === r.product_id);
  const updated = (await call("profit?from=" + today + "&to=" + today)).find(
    (p) => p.id === r.product_id,
  );
  assert.ok(previous.revenue < 0);
  assert.equal(updated.revenue + previous.revenue, original.revenue);
  assert.equal(updated.cost + previous.cost, original.cost);
});

test("TC20 · Dữ liệu hồi quy và seed mở rộng lặp an toàn", async () => {
  assert.ok(
    (await db.one("SELECT count(*) n FROM documents WHERE kind='recalls'")).n,
  );
  const seedMore = require("../../scripts/extension-seed");
  await db.tx(seedMore);
  await db.tx(seedMore);
  assert.equal(
    (await db.one("SELECT count(*) n FROM catalog WHERE kind='employees'")).n,
    30,
  );
});
let director, org, plant, dept, emp, shift, moId;
const add = async (k, b) => (await call(k, b)).id;
const lookup = async (code) =>
  (await db.one("SELECT id FROM catalog WHERE code=?", code)).id;
const review = async (path) => {
  await call(path + "/submit", {});
  await call(path + "/approve", {}, director);
};
test("TC01 · Công ty, nhà máy, phòng, chức vụ và nhân viên", async () => {
  director = await login("director");
  org = await add("organizations", {
    code: "TC-CT",
    name: "Công ty TC",
    org_type: "Công ty",
  });
  plant = await add("DM01", {
    code: "TC-NM",
    name: "Nhà máy TC",
    org_type: "Nhà máy",
    parent_id: org,
  });
  dept = await add("departments", {
    code: "TC-SX",
    name: "Sản xuất TC",
    org_id: plant,
  });
  const position_id = await add("positions", {
    code: "TC-TT",
    name: "Tổ trưởng TC",
    rank_level: 2,
  });
  emp = await add("employees", {
    code: "TC-A",
    name: "Nhân viên A",
    position_id,
    department_id: dept,
    employment: "ACTIVE",
    joined: date(-1),
  });
  const tree = await call("organizations/tree");
  for (const [id, parent] of [
    [emp, dept],
    [dept, plant],
    [plant, org],
  ])
    assert.equal(tree.find((r) => r.id === id).parent_id, parent);
  assert.equal((await call("employees/" + emp)).attrs.position_id, position_id);
});
test("TC02 · Chặn vòng tổ chức", async () => {
  assert.equal(
    (
      await send(
        "DM01/" + org,
        {
          code: "TC-CT",
          name: "Công ty TC",
          org_type: "Công ty",
          parent_id: plant,
        },
        admin,
        randomUUID(),
        "put",
      )
    ).status,
    409,
  );
});
const slotAt = (n) => ({ shift_id: shift, employee_ids: [emp], due: date(n) });
test("TC03 · Chặn ca giao nhau", async () => {
  const body = {
    code: "TC-CA",
    name: "Ca TC",
    clock_in: "06:00",
    clock_out: "14:00",
    pause_minutes: 0,
    department_id: dept,
    required_staff: 1,
  };
  shift = await add("shifts", body);
  const shift_id = await add("shifts", {
    ...body,
    code: "TC-CA2",
    clock_in: "12:00",
    clock_out: "18:00",
  });
  await add("shift-assignments", slotAt(10));
  assert.equal(
    (await send("shift-assignments", { ...slotAt(10), shift_id })).status,
    409,
  );
});
const people = require("../src/extension/people"),
  plans = require("../src/extension/plans"),
  finance = require("../src/extension/money");
test("TC04 · Ca đêm 8 giờ", () => {
  const { start, end } = people.interval(date(0), {
    clock_in: "22:00",
    clock_out: "06:00",
    pause_minutes: 30,
  });
  assert.equal(people.hours(start, end), 8);
  assert.equal(people.hours(start, end, 30), 7.5);
});
test("TC05 · Không phân ca trong thời gian nghỉ", async () => {
  const id = await add("leave-requests", {
    employee_id: emp,
    leave_type_id: await lookup("PHEP"),
    start: date(11) + "T06:00",
    end: date(11) + "T14:00",
    note: "Nghỉ phép",
  });
  await review("leave-requests/" + id);
  assert.equal((await send("shift-assignments", slotAt(11))).status, 409);
});
test("TC18 · Ngày thứ hai trùng ca, hoàn tác cả ngày đầu", async () => {
  assert.equal(
    (await send("shift-assignments", { ...slotAt(9), repeat_days: 2 })).status,
    409,
  );
  assert.equal(
    (
      await db.one(
        "SELECT COUNT(*) n FROM staff_slots WHERE employee_id=? AND DATE(start_at)=?",
        emp,
        date(9),
      )
    ).n,
    0,
  );
});
test("TC19 · Hai quản lý cùng xếp ca", async () => {
  const results = await Promise.all(
    [admin, await login("hr_manager")].map((u) =>
      send("shift-assignments", slotAt(13), u),
    ),
  );
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
});
test("TC07 TC08 TC10 · MPS, MRP theo hạn lô và chuyển lệnh một lần", async (t) => {
  const location_id = data.locations[18],
    warehouse_id = (
      await db.one("SELECT parent_id FROM catalog WHERE id=?", location_id)
    ).parent_id;
  const product_id = data.products[15],
    raw = data.products[0],
    due = date(0);
  const po =
    "purchase-orders/" +
    (
      await call(
        "purchase-orders",
        {
          supplier_id: data.suppliers[0],
          warehouse_id,
          due,
          items: [
            { product_id, qty: 200, price: 20000 },
            { product_id: raw, qty: 400, price: 25000 },
          ],
        },
        staff,
      )
    ).id;
  await call(po + "/submit", {}, staff);
  await call(po + "/approve", {});
  for (const [pid, qty, code, n] of [
    [raw, 300, "TC-NL", 9],
    [raw, 100, "TC-HH", 2],
    [product_id, 200, "TC-TP", 9],
  ]) {
    await call(po + "/receive", {
      product_id: pid,
      code,
      qty,
      vendor_lot: code,
      made: due,
      expiry: date(n),
      location_id,
      temperature: 3,
      evidence: "Cân",
    });
    await pass((await db.one("SELECT id FROM lots WHERE code=?", code)).id);
  }
  const order_id = await add("sales-orders", {
    customer_id: data.customers[0],
    warehouse_id,
    due: date(6),
    min_days: 0,
    items: [{ product_id, qty: 1000, price: 35000 }],
  });
  await call("sales-orders/" + order_id + "/confirm", {});
  for (const group of ["day", "week", "month"]) {
    const rows = await call(
      "planning?group_by=" +
        group +
        "&warehouse_id=" +
        warehouse_id +
        "&order_id=" +
        order_id,
    );
    assert.deepEqual(rows[0].orders, [order_id]);
    assert.equal(rows[0].shortage, 800);
  }
  const bom_id = await add("boms", {
    product_id,
    qty: 1,
    due,
    valid: date(30),
    version: "TC07",
    tolerance: 10,
    loss_percent: 5,
    items: [
      { product_id: raw, qty: 0.5 },
      { product_id: data.products[10], qty: 1 },
    ],
  });
  await call("boms/" + bom_id + "/submit", {});
  await call(
    "boms/" + bom_id + "/approve",
    {},
    await login("production_manager"),
  );
  const packaging = data.products[10];
  const from_id = await add("units", {
    code: "PACK30",
    name: "Bó 30",
    dimension: "COUNT",
  });
  const unit_id = (
    await db.one("SELECT unit_id FROM catalog WHERE id=?", packaging)
  ).unit_id;
  const conversion_id = await add("conversions", {
    code: "PK30",
    name: "30 cái mỗi bó",
    product_id: packaging,
    from_id,
    unit_id,
    factor: 30,
  });
  await add("DM27", {
    code: "TC-PACK",
    name: "Quy cách bao bì",
    product_id: packaging,
    warehouse_id,
    minimum: 0,
    maximum: 3000,
    conversion_id,
  });
  let plan =
    "production-plans/" +
    (await add("production-plans", {
      bom_id,
      qty: 1000,
      due: date(4),
      valid: date(5),
      warehouse_id,
      order_id,
      line_id: await lookup("DC-MAU-0"),
      shift_id: await lookup("CA-0"),
    }));
  await call(plan + "/submit", {});
  assert.equal((await send(plan + "/approve", {}, director)).status, 409);
  await call(plan + "/reject", { note: "Trùng chuyền" }, director);
  const revised = (
    await call(plan + "/revise", {
      qty: 1000,
      due: date(5),
      valid: date(5),
      line_id: await lookup("DC-MAU-0"),
      shift_id: await lookup("CA-0"),
      note: "Đổi ca do trùng chuyền",
    })
  ).result;
  plan = "production-plans/" + revised;
  await review(plan);
  const before = await db.q("SELECT id,qty,held FROM inventory ORDER BY id");
  const id = (await call(plan + "/run", {})).result;
  const { attrs } = await call("mrp/" + id);
  const need = attrs.requirements.find((r) => r.product_id === raw);
  assert.equal(attrs.production, 800);
  assert.equal(need.available, 300);
  assert.equal(need.shortage, 121.053);
  const packing = attrs.requirements.find((r) => r.product_id === packaging);
  assert.deepEqual(
    [packing.qty, packing.packs, packing.buy_qty],
    [800, 27, 810],
  );
  assert.deepEqual(
    await db.q("SELECT id,qty,held FROM inventory ORDER BY id"),
    before,
  );
  const reqId = (await call("mrp/" + id + "/requisition", {})).result;
  const req = "purchase-requisitions/" + reqId;
  assert.equal(
    (await call(req)).items.find((r) => r.product_id === raw).qty,
    121.053,
  );
  await review(req);
  const buy = { supplier_id: data.suppliers[0], price: 20000 };
  const poId = (await call(req + "/buy", buy)).result;
  assert.equal(
    (await call("purchase-orders/" + poId)).attrs.warehouse_id,
    warehouse_id,
  );
  assert.equal((await send(req + "/buy", buy)).status, 409);
  const key = randomUUID(),
    convert = () => call(plan + "/makeOrder", {}, admin, key);
  moId = (await convert()).result;
  assert.equal((await convert()).result, moId);
  assert.equal((await call("manufacturing-orders/" + moId)).attrs.qty, 800);
  assert.equal((await send(plan + "/makeOrder", {})).status, 409);
});
test("TC06 · Không phân công khi chứng nhận hết hạn", async () => {
  const employee_id = await lookup("EMP-5"),
    assignment_id = (
      await db.one(
        "SELECT doc_id FROM staff_slots WHERE employee_id=? AND kind='SHIFT' AND DATE(start_at)=?",
        employee_id,
        date(5),
      )
    ).doc_id;
  await add("step-rules", {
    code: "CUT",
    name: "Cắt",
    qualification: "An toàn thực phẩm",
  });
  const res = await send("production-assignments", {
    mo_id: moId,
    employee_id,
    assignment_id,
    step: "Cắt",
    start: date(5) + "T07:00",
    end: date(5) + "T08:00",
  });
  assert.equal(res.status, 409);
  assert.match(JSON.stringify(res.body), /chứng nhận/);
});
test("TC09 · Thiếu 200 kg công suất", () =>
  assert.equal(900 - plans.capacity(8, 100, 0.5, 0.5, 0), 200));
test("TC11 · Nhân công trực tiếp", () =>
  assert.equal(
    people.laborCost(4, 40000) + people.laborCost(4, 35000),
    300000,
  ));
test("TC12 · Phân bổ điện", () =>
  assert.deepEqual(finance.split(5000000, [60, 40]), [3000000, 2000000]));
test("TC13 · Giá thành", () =>
  assert.equal(finance.unitCost(10000000, 500), 20000));
test("TC14 · Lãi gộp", () =>
  assert.equal(finance.grossProfit(300 * 35000, 6000000), 4500000));
test("TC15 · Không chi tiền hai lần", async () => {
  const fund_id = await lookup("QUY-0"),
    expense = (await call("expenses"))[0],
    path = "expenses/" + expense.id + "/disburse";
  const balance = async () => (await call("cash-accounts/" + fund_id)).balance;
  const before = await balance(),
    key = randomUUID();
  await call(path, { fund_id }, admin, key);
  await call(path, { fund_id }, admin, key);
  assert.equal((await send(path, { fund_id })).status, 409);
  assert.equal(await balance(), before - expense.amount);
});
let docId, versionId;
test("TC16 · Phiên bản mới bảo toàn bản duyệt", async () => {
  const upload = {
    filename: "file.png",
    base64: (await require("qrcode").toBuffer("TC16")).toString("base64"),
  };
  docId = await add("documents", {
    code: "TC16",
    name: "Đào tạo",
    document_type_id: await lookup("QA-DEMO"),
    issuer: "QA",
    serial: "TC16",
    issued: date(-2),
    due: date(-1),
    upload,
  });
  const path = "documents/" + docId;
  await review(path);
  await call(path + "/newVersion", {
    upload: { ...upload, filename: "next.png" },
    reason: "Cập nhật",
    due: date(0),
  });
  const versions = await call(path + "/versions");
  assert.equal(versions.length, 2);
  assert.equal(versions[1].status, "APPROVED");
  versionId = versions[1].id;
  const res = await send(path + "/download?version_id=" + versionId);
  assert.equal(res.body.toString("base64"), upload.base64);
});
test("TC17 · Giới hạn lương và tài liệu", async () => {
  const worker = await login("worker"),
    wh = await login("warehouse");
  assert.equal((await send("contracts", undefined, wh)).status, 403);
  assert.equal((await send("payrolls/1/approve", {}, worker)).status, 403);
  assert.equal(
    (
      await send(
        "documents/" + docId + "/download?version_id=" + versionId,
        undefined,
        worker,
      )
    ).status,
    403,
  );
});

test("T23 T27 T33 T34 · Chấm công, chốt nhân công, chi phí và duyệt giá thành", async () => {
  const location_id = data.locations[18],
    warehouse_id = (
      await db.one("SELECT parent_id FROM catalog WHERE id=?", location_id)
    ).parent_id;
  const mo_id = await add("manufacturing-orders", {
    warehouse_id,
    bom_id: data.boms[0],
    qty: 150,
    due: date(0),
  });
  const mo = "manufacturing-orders/" + mo_id;
  await call(mo + "/confirm", {});
  for (const code of ["EMP-1", "EMP-2"]) {
    const employee_id = await lookup(code);
    const assignment_id = (
      await db.one(
        "SELECT doc_id FROM staff_slots WHERE employee_id=? AND kind='SHIFT' AND DATE(start_at)=?",
        employee_id,
        date(-1),
      )
    ).doc_id;
    const start = date(-1) + "T07:00",
      end = date(-1) + "T11:00";
    const work = await add("production-assignments", {
      employee_id,
      assignment_id,
      mo_id,
      step: "Sơ chế",
      start,
      end,
    });
    await call("production-assignments/" + work + "/finishWork", {
      actual_start: start,
      actual_end: end,
      counted: 75,
    });
  }
  const labor = await add("labor-costs", { mo_id });
  await call("labor-costs/" + labor + "/confirm", {});
  assert.equal((await call("labor-costs/" + labor)).amount, 300000);
  await call(mo + "/reserve", {});
  await call(mo + "/consume", {});
  await call(mo + "/complete", {
    code: "TC-ME",
    made: date(0),
    expiry: date(4),
    location_id,
    qty: 150,
  });
  await pass((await call(mo)).attrs.output);
  const expense_id = (await call("expenses")).find(
    (r) => r.attrs.expense_class === "OVERHEAD",
  ).id;
  const allocation = await add("expense-allocations", {
    expense_id,
    basis: "OUTPUT",
    batch_ids: [mo_id],
  });
  await call("expense-allocations/" + allocation + "/confirm", {});
  assert.equal((await send("costs", { mo_id, labor: 300000 })).status, 409);
  const id = await add("costs", { mo_id, review_cost: "YES" });
  const costs = await call("costs/" + id);
  assert.equal(costs.status, "SUBMITTED");
  assert.equal(costs.attrs.labor, 300000);
  assert.equal(
    costs.attrs.overhead,
    (await call("expenses/" + expense_id)).amount,
  );
  assert.equal((await send("costs/" + id + "/approve", {})).status, 403);
  await call("costs/" + id + "/approve", {}, director);
  assert.equal((await call("costs/" + id)).status, "COMPLETED");
  assert.equal((await send("costs", { mo_id })).status, 409);
});
test("T20 T21 · Liên kết duy nhất, điều chuyển và quyền cá nhân", async () => {
  const user_id = (await db.one("SELECT id FROM users WHERE username='worker'"))
    .id;
  const body = {
    code: "E-USER",
    name: "Liên kết",
    position_id: await lookup("POS-6"),
    department_id: dept,
    employment: "ACTIVE",
    joined: date(-1),
    user_id,
  };
  const id = await add("employees", body);
  assert.equal(
    (await send("employees", { ...body, code: "E-USER2" })).status,
    409,
  );
  const department_id = await lookup("DPT-6");
  await call("employees/" + id + "/transferStaff", {
    department_id,
    position_id: body.position_id,
    note: "Điều chuyển",
  });
  await call(
    "employees/" + id,
    { phone: "0900000000" },
    admin,
    randomUUID(),
    "patch",
  );
  const worker = await login("worker");
  const rows = await call("employees", undefined, worker);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].parent_id, department_id);
  assert.equal(rows[0].attrs.phone, undefined);
  assert.ok(
    (await call("employees/" + id)).history.some(
      (h) => h.action === "transferStaff",
    ),
  );
});
test("T36 · Chuyển quỹ và sổ theo tháng, theo danh mục", async () => {
  const fund_id = await lookup("QUY-0"),
    destination_id = await lookup("QUY-1");
  const id = await add("internal-transfers", {
    fund_id,
    destination_id,
    amount: 25000,
    note: "Chuyển nội bộ",
  });
  await call("internal-transfers/" + id + "/post", {});
  assert.deepEqual(
    await db.one(
      "SELECT COUNT(*) n,SUM(amount) net FROM fund_entries WHERE doc_id=?",
      id,
    ),
    { n: 2, net: 0 },
  );
  for (const mode of ["month", "category"])
    assert.ok((await call("ledger?group_by=" + mode)).length);
});

test("UC90/94 · Tạm ứng, quyết toán và kiểm soát ngân sách theo kỳ", async () => {
  const employee_id = await lookup("EMP-3"),
    fund_id = await lookup("QUY-0");
  const file_id = (
    await db.one(
      "SELECT id FROM documents WHERE kind='documents' AND status='APPROVED' ORDER BY id LIMIT 1",
    )
  ).id;
  const advance = await add("advances", {
    employee_id,
    amount: 500000,
    note: "Ứng công tác",
  });
  const path = "advances/" + advance;
  await review(path);
  await call(path + "/disburse", { fund_id });
  await call(path + "/settleAdvance", {
    amount: 420000,
    file_id,
    note: "Hoàn lại 80000",
  });
  await call(path + "/approveSettlement", {}, director);
  assert.equal(
    (
      await db.one(
        "SELECT SUM(amount) total FROM fund_entries WHERE doc_id=?",
        advance,
      )
    ).total,
    -420000,
  );
  const input = {
    category_id: await lookup("CP-MAU-4"),
    department_id: await lookup("DPT-6"),
    due: date(-2),
    valid: date(1),
    amount: 50000,
  };
  const budget = await add("budgets", input);
  await review("budgets/" + budget);
  const other = await add("budgets", input);
  await call("budgets/" + other + "/submit", {});
  assert.equal(
    (await send("budgets/" + other + "/approve", {}, director)).status,
    409,
  );
  const summary = (await call("expense-summary"))[0];
  assert.equal(summary.actual, 100000);
  assert.equal(summary.variance, -50000);
});
test("UC98/100 · Giữ phiên bản, cảnh báo duy nhất và kiểm tra nội dung tệp", async () => {
  const files = require("../src/extension/files");
  const before = await db.one("SELECT COUNT(*) n FROM file_alerts");
  await db.tx(files.scan);
  await db.tx(files.scan);
  assert.ok(before.n > 0);
  assert.deepEqual(await db.one("SELECT COUNT(*) n FROM file_alerts"), before);
  const input = {
    code: "FILETYPE",
    name: "Chứng nhận",
    document_type_id: await lookup("QA-DEMO"),
    issuer: "QA",
    serial: "TC98",
    issued: date(-1),
    due: date(0),
    upload: {
      filename: "test.png",
      base64: Buffer.from("Nội dung văn bản thử nghiệm").toString("base64"),
    },
  };
  assert.equal((await send("documents", input)).status, 400);
  assert.equal(
    await db.one(
      "SELECT doc_id FROM extension_refs WHERE kind=? AND ref_code=?",
      "documents",
      input.code,
    ),
    undefined,
  );
});

test("UC99 · Bản mới chưa đến ngày áp dụng giữ hiệu lực bản cũ", async () => {
  const path = "documents/" + docId;
  await call(path + "/editInfo", {
    name: "Đào tạo mới",
    serial: "TC16B",
    issuer: "QA",
    issued: date(0),
    due: date(3),
  });
  await review(path);
  await db.tx(require("../src/extension/files").scan);
  const user = {
    id: 1,
    permissions: ["documents.all", "documents.view"],
    warehouses: [],
  };
  assert.equal(
    await db.tx((c) =>
      require("../src/extension/files").approved(c, user, docId),
    ),
    versionId,
  );
  const links = await call("documents?module=M10");
  assert.ok(links.length >= 1);
});

test("UC62 · Hợp đồng nháp, duyệt, kích hoạt, gia hạn và chấm dứt", async () => {
  const employee_id = await lookup("EMP-12");
  const body = {
    code: "TC-HD",
    employee_id,
    contract_type: "Có thời hạn",
    due: date(0),
    valid: date(10),
    salary: 8000000,
    allowance: 100000,
  };
  const path = "contracts/" + (await add("contracts", body));
  await call(path, { salary: 8200000 }, admin, randomUUID(), "patch");
  await review(path);
  await call(path + "/activate", {});
  const other =
    "contracts/" + (await add("contracts", { ...body, code: "TC-HD2" }));
  await review(other);
  assert.equal((await send(other + "/activate", {})).status, 409);
  await call(path + "/renew", { valid: date(20) });
  assert.equal((await call(path)).attrs.salary, 8200000);
  assert.equal((await call(path)).attrs.valid, date(20));
  await call(path + "/terminate", { note: "Kết thúc theo thỏa thuận" });
  assert.equal((await call(path)).status, "TERMINATED");
});
test("UC67 UC69 · Tổng hợp theo kỳ, đơn giá hiệu lực và giữ nguyên chi phí lịch sử", async () => {
  const employee_id = await lookup("EMP-2"),
    job = await db.one(
      "SELECT id,attrs FROM documents WHERE kind='production-assignments' AND attrs->>'$.employee_id'=? AND status='COMPLETED'",
      String(employee_id),
    );
  for (const group of [
    "employee",
    "day",
    "week",
    "month",
    "department",
    "shift",
    "batch",
    "step",
  ]) {
    const rows = await call(
      "hours?employee_id=" + employee_id + "&group_by=" + group,
    );
    assert.equal(
      rows.reduce((n, r) => n + r.direct_hours, 0),
      4,
    );
    if (!["batch", "step"].includes(group))
      assert.equal(
        rows.reduce((n, r) => n + r.hours, 0),
        7.5,
      );
  }
  const rate = {
    employee_id,
    hourly_rate: 50000,
    overtime_factor: 1.5,
    due: date(0),
    valid: date(30),
  };
  await review("labor-rates/" + (await add("labor-rates", rate)));
  const dup = "labor-rates/" + (await add("labor-rates", rate));
  await call(dup + "/submit", {});
  assert.equal((await send(dup + "/approve", {})).status, 403);
  assert.equal((await send(dup + "/approve", {}, director)).status, 409);
  assert.equal(
    (await call("production-assignments/" + job.id)).attrs.cost,
    140000,
  );
});

test("UC93 · Đối soát chi phí và giá thành theo nhóm", async () => {
  const costs = await call("expense-summary?group_by=batch");
  const products = await call("expense-summary?group_by=product");
  assert.ok(costs.length >= 2 && products.length);
  const sum = (rows, key) => rows.reduce((s, r) => s + r[key], 0);
  assert.equal(sum(products, "amount"), sum(costs, "amount"));
  assert.ok(costs.some((r) => r.labor === 300000));
  const depts = await call("expense-summary?group_by=department");
  const categories = await call("expense-summary?group_by=category");
  assert.equal(sum(depts, "actual"), sum(categories, "actual"));
  assert.ok(Math.abs(sum(categories, "share") - 100) < 0.1);
});
test("UC98 · Quyền đọc tài liệu còn phụ thuộc phòng ban và đối tượng", async () => {
  const document_type_id = await add("document-categories", {
    code: "PUBLIC-TC",
    name: "Thông báo",
    domain: "GENERAL",
  });
  const input = {
    document_type_id,
    issuer: "QA",
    issued: date(0),
    due: date(0),
    name: "Thông báo",
    serial: "98",
    upload: {
      filename: "notice.png",
      base64: (await require("qrcode").toBuffer("TC98")).toString("base64"),
    },
  };
  const shared = await add("documents", { ...input, code: "PUBLIC-FILE" });
  const limited = await add("documents", {
    ...input,
    code: "DEPT-FILE",
    department_id: dept,
  });
  const privateFile = await add("documents", {
    ...input,
    code: "EMP-FILE",
    resource: "employees",
    target_id: emp,
  });
  const ids = (await call("documents", undefined, staff)).map((r) => r.id);
  assert.ok(ids.includes(shared));
  assert.ok(!ids.includes(limited) && !ids.includes(privateFile));
  for (const id of [limited, privateFile]) {
    assert.equal(
      (await send("documents/" + id + "/versions", undefined, staff)).status,
      403,
    );
  }
});

test("Vòng đời danh mục và bảo toàn dữ liệu liên kết", async () => {
  const path =
    "categories/" +
    (await add("categories", {
      code: "TC-LIFECYCLE",
      name: "Nhóm thử vòng đời",
      group: "Thử nghiệm",
    }));
  await call(path, {}, admin, randomUUID(), "delete");
  assert.equal((await call(path)).status, "INACTIVE");
  await call(path + "/reinstate", {});
  assert.equal((await call(path)).status, "ACTIVE");
  assert.equal((await send(path + "/purge", {}, staff)).status, 403);
  const key = randomUUID();
  assert.equal((await call(path + "/purge", {}, admin, key)).status, "DELETED");
  assert.equal((await call(path + "/purge", {}, admin, key)).status, "DELETED");
  assert.equal((await send(path)).status, 404);

  const product = await db.one(
    "SELECT parent_id FROM catalog WHERE kind='products' AND parent_id IS NOT NULL LIMIT 1",
  );
  assert.equal(
    (await send("categories/" + product.parent_id + "/purge", {})).status,
    409,
  );
  const employee = await db.one(
    "SELECT attrs FROM catalog WHERE kind='employees' LIMIT 1",
  );
  assert.equal(
    (await send("positions/" + employee.attrs.position_id + "/purge", {}))
      .status,
    409,
  );
});
