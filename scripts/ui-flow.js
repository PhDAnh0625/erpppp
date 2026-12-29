process.env.NODE_ENV = "test";
const assert = require("node:assert/strict"),
  db = require("../backend/src/repositories/db"),
  app = require("../backend/src/app"),
  { date } = require("./setup");
const { chromium } = require("playwright-core");
async function main() {
  assert.equal(db.database, "fresh_erp_test");
  await db.q("SELECT 1 FROM fresherp_test_marker");
  const server = app.listen(0, "127.0.0.1");
  let browser;
  try {
    browser = await chromium.launch({ channel: "msedge", headless: true });
    const base = "http://127.0.0.1:" + server.address().port + "/";
    const errors = [];
    async function login(username) {
      const p = await browser.newPage();
      p.setDefaultTimeout(5500);
      p.on("dialog", (d) => d.accept());
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(base);
      await p.fill("[name=username]", username);
      await p.fill("[name=password]", process.env.DEMO_PASSWORD);
      await p.click("#sign button[type=submit]");
      await p.waitForSelector(".metric");
      return p;
    }
    const admin = await login("admin"),
      director = await login("director");
    async function write(key, values = {}, id, action, p = admin) {
      console.log(key, action || "create");
      const hash = key + (id ? "/" + id : "");
      await p.goto(base + "#" + hash);
      if (id) await p.click('dialog[open] [data-name="' + action + '"]');
      else await p.click("main [data-act=create]");
      await p.waitForSelector("#entry");
      for (const [k, value] of Object.entries(values)) {
        const el = p.locator('#entry [name="' + k + '"]');
        if (k === "upload") await el.setInputFiles(value);
        else if (Array.isArray(value))
          for (const v of value)
            await p.check('#entry [name="' + k + '"][value="' + v + '"]');
        else if (await el.evaluate((e) => e.tagName === "SELECT"))
          await el.selectOption(String(value));
        else await el.fill(String(value));
      }
      const missing = await p
        .locator("#entry :invalid")
        .evaluateAll((es) => es.map((e) => e.name));
      assert.deepEqual(missing, []);
      const [res] = await Promise.all([
        p.waitForResponse(
          (r) =>
            r.request().method() !== "GET" &&
            r.url().includes("/api/v1/" + key),
        ),
        p.click("#entry .actions .btn-success"),
      ]);
      const body = await res.json();
      assert.ok(body.success, JSON.stringify(body));
      await p.waitForSelector("dialog[open]", { state: "hidden" });
      await p.goto(base + "#");
      await p.waitForSelector(".metric");
      return body.data.result;
    }
    const stamp = Date.now().toString(),
      code = "UI-" + stamp;
    const find = async (code) =>
      (await db.one("SELECT id FROM catalog WHERE code=?", code)).id;
    const doc = (id) => db.one("SELECT * FROM documents WHERE id=?", id);
    const org_id = await write("DM01", {
      code,
      name: "Công ty " + stamp,
      org_type: "Công ty",
    });
    const dept = await write("departments", {
      code,
      name: "Phòng " + stamp,
      org_id,
    });
    const employee_id = await write("employees", {
      code,
      name: "Thử nghiệm " + stamp,
      department_id: dept,
      position_id: await find("POS-6"),
      joined: date(-1),
      employment: "ACTIVE",
    });
    assert.equal(
      (await db.one("SELECT parent_id FROM catalog WHERE id=?", employee_id))
        .parent_id,
      dept,
    );
    const shift_id = await write("DM33", {
      code,
      name: "Ca đêm",
      department_id: dept,
      clock_in: "22:00",
      clock_out: "06:00",
      pause_minutes: 30,
      required_staff: 1,
    });
    const assignment_id = await write("shift-assignments", {
      shift_id,
      employee_ids: [employee_id],
      due: date(-1),
    });
    const att = await write("attendance", {
      employee_id,
      assignment_id,
      start: date(-1) + "T22:00",
    });
    await write("attendance", { end: date(0) + "T06:00" }, att, "checkout");
    assert.equal((await doc(att)).attrs.hours, 7.5);
    const payroll = await write("payrolls", {
      employee_id,
      due: date(-1),
      valid: date(0),
      pay_mode: "HOURLY",
      bonus: 0,
      deduction: 0,
    });
    await write("payrolls", {}, payroll, "calculate");
    await write("payrolls", {}, payroll, "approve", director);
    assert.equal((await doc(att)).attrs.payroll_id, payroll);
    const fund_id = await find("QUY-1");
    await write("payrolls", { fund_id }, payroll, "disburse");
    assert.equal(
      (await db.one("SELECT amount FROM fund_entries WHERE doc_id=?", payroll))
        .amount,
      -262500,
    );
    const transfer = await write("internal-transfers", {
      fund_id,
      destination_id: await find("QUY-2"),
      amount: 5000,
      note: code,
    });
    await write("internal-transfers", {}, transfer, "post");
    assert.deepEqual(
      await db.one(
        "SELECT COUNT(*) n,SUM(amount) net FROM fund_entries WHERE doc_id=?",
        transfer,
      ),
      { n: 2, net: 0 },
    );
    const plan = (
      await db.one(
        "SELECT id FROM documents WHERE kind='production-plans' AND status='APPROVED' ORDER BY id LIMIT 1",
      )
    ).id;
    const mrp = await write("production-plans", {}, plan, "run");
    assert.equal((await doc(mrp)).source_id, plan);
    const file = await write("documents", {
      code,
      name: "Đào tạo",
      document_type_id: await find("QA-DEMO"),
      serial: code,
      issuer: "QA",
      issued: date(-1),
      due: date(0),
      resource: "employees",
      target_id: employee_id,
      upload: {
        name: "training.png",
        mimeType: "image/png",
        buffer: await require("qrcode").toBuffer(code),
      },
    });
    await write("documents", {}, file, "submit");
    await write("documents", {}, file, "approve", director);
    const link = await db.one(
      "SELECT v.status,l.target_id FROM file_links l JOIN file_versions v ON l.version_id=v.id WHERE v.doc_id=?",
      file,
    );
    assert.deepEqual(link, { status: "APPROVED", target_id: employee_id });
    await admin.goto(base + "#employees/" + employee_id);
    await admin.click("[data-act=preview]");
    await admin.waitForFunction(
      () => document.querySelector("img.preview")?.naturalWidth > 0,
    );
    await admin.goto(base + "#hours");
    await admin.selectOption(".tools [name=group_by]", "month");
    await admin.selectOption(".tools [name=employee_id]", String(employee_id));
    const [filtered] = await Promise.all([
      admin.waitForResponse(
        (r) =>
          r.url().includes("/hours?") && r.url().includes("group_by=month"),
      ),
      admin.click(".tools .btn-success"),
    ]);
    assert.equal((await filtered.json()).data[0].hours, 7.5);
    assert.deepEqual(errors, []);
    console.log("OK MySQL", {
      org_id,
      employee_id,
      assignment_id,
      att,
      payroll,
      transfer,
      plan,
      mrp,
      file,
    });
  } finally {
    await browser?.close();
    server.close();
  }
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.pool.end());
