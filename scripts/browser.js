require("dotenv").config({ quiet: true });
const { chromium } = require("playwright-core");
(async () => {
  let browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => console.error(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 150));
    });
    await p.goto("http://127.0.0.1:3000/");
    await p.waitForSelector("#sign");
    await p.screenshot({ path: ".local/login.png" });
    await p.fill("[name=username]", process.env.ERP_SMOKE_USERNAME || "admin");
    await p.fill(
      "[name=password]",
      process.env.ERP_SMOKE_PASSWORD || process.env.DEMO_PASSWORD,
    );
    await p.click("#sign button[type=submit]");
    await p.waitForSelector(".metric");
    await p.waitForTimeout(800);
    console.log(
      "Metrics",
      await p.locator(".metric").count(),
      "charts",
      await p.locator("canvas").count(),
    );
    await p.screenshot({ path: ".local/dashboard.png" });
    for (let key of [
      "products",
      "DM27",
      "purchase-orders",
      "inventory",
      "quality-inspections",
      "manufacturing-orders",
      "sales-orders",
      "recalls",
      "invoices",
      "users",
      "boms",
      "payments",
      "aging",
      "cashflow",
      "stock-summary",
      "profit",
      "planning",
      "backups",
      "roles",
      ...Object.keys(require("../backend/src/extension/definitions").resources),
    ]) {
      await p.goto("http://127.0.0.1:3000/#" + key);
      await p.waitForSelector("main .tools");
      console.log(
        key,
        await p.locator("main h2").textContent(),
        await p.locator("main tbody tr").count(),
      );
      if (await p.locator("tr[data-id]").count()) {
        await p.locator("tr[data-id]").first().click();
        await p.waitForSelector("dialog[open]");
        await p.keyboard.press("Escape");
      }
      if (key === "expense-summary") {
        await p.selectOption(".tools [name=group_by]", "batch");
        await p.click(".tools .btn-success");
        await p.waitForSelector("main tbody tr");
        console.log("Cost batches", await p.locator("main tbody tr").count());
      }
      if (key === "aging" || key === "stock-summary") continue;
      if (await p.locator("[data-act=create]").count()) {
        await p.click("[data-act=create]");
        await p.waitForSelector("#entry");
        await p.keyboard.press("Escape");
      }
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto("http://127.0.0.1:3000/#");
    await p.waitForSelector(".metric");
    await p.waitForTimeout(500);
    console.log(
      "Mobile width",
      await p.evaluate(() => document.body.scrollWidth),
    );
    await p.screenshot({ path: ".local/mobile.png" });
    await p.click("[data-act=menu]");
    await p.click("[data-act=logout]");
    await p.waitForSelector("#sign");
    await p.goto("http://127.0.0.1:3000/api-docs/");
    await p.waitForSelector(".swagger-ui");
  } finally {
    await browser.close();
  }
})();
