// Usage: AXIS_BASELINE_DIR=/path/to/V89 node tools/upgrade.cjs
const assert = require("node:assert/strict"),
  http = require("node:http"),
  fs = require("node:fs/promises"),
  path = require("node:path");
const { chromium } = require("playwright");
const base = process.env.AXIS_BASELINE_DIR,
  candidate = path.resolve(__dirname, "..");
assert(base, "Provide a V89 app checkout in AXIS_BASELINE_DIR");
let root = path.resolve(base);
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const file = url.pathname === "/Axis/" ? "index.html" : url.pathname.slice(6);
  if (
    !url.pathname.startsWith("/Axis/") ||
    !/^[-a-z0-9]+\.(js|html|webmanifest|png)$/i.test(file)
  ) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await fs.readFile(path.join(root, file));
    res.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Type": {
        ".js": "text/javascript",
        ".html": "text/html",
        ".png": "image/png",
        ".webmanifest": "application/manifest+json",
      }[path.extname(file)],
    });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
const password = "Test-only synthetic vault 1234!";
async function run(browser) {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
  });
  const url = "http://127.0.0.1:" + server.address().port + "/Axis/";
  await context.route("**/*", (r) =>
    r.request().url().startsWith(url) ? r.continue() : r.abort(),
  );
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const login = async (name) => {
    await page.locator("#pass").fill(password);
    await page.getByRole("button", { name, exact: true }).click();
    await page.locator(".release-version").waitFor({ state: "attached" });
  };
  const state = () =>
    page.evaluate(async () => ({
      data: window.FolioVault.data,
      views: await window.FolioVault.activityViews(),
      linked: window.FolioVault.linked(),
      total: window.FolioLedgerTest.ledgerTotal(
        window.FolioLedgerTest.ledger(window.FolioVault.data),
      ),
    }));
  await page.clock.setFixedTime(new Date("2026-12-22T12:00:00Z"));
  await page.goto(url);
  assert.match(await page.title(), /V89\.0/);
  await login("Create vault");
  // Poll from Node. Playwright waitForFunction may compile a string in the
  // page, which the production Content Security Policy correctly forbids.
  async function untilReady(check, description) {
    const deadline = Date.now() + 30000;
    while (!(await check())) {
      if (Date.now() >= deadline)
        throw Error("Timed out waiting for " + description);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  await untilReady(
    () => page.evaluate(() => !!navigator.serviceWorker.controller),
    "the initial service worker",
  );
  await page.evaluate(
    async (extraRows) => {
      const v = window.FolioVault;
      const data = window.FolioDemo();
      data.demo = false;
      const expenses = data.transactions.filter((t) => t.type === "expense");
      for (const [i, t] of expenses.entries()) {
        t.date = "2026-12-22";
        t.amount = [48.25, 8.5][i];
        t.note = ["Corner market", "Coffee"][i];
      }
      for (const t of data.transactions.filter((t) => t.type === "transfer"))
        t.date = "2026-12-20";
      // Exercise the large-cipher path and V89 rollback without changing preview data.
      for (let i = 0; i < extraRows; i++)
        data.transactions.push({
          ...expenses[0],
          id: "upgrade-fixture-" + i,
          note: "Synthetic round-trip " + i,
          amount: 0.01,
          date: "2026-10-01",
        });
      await v.save(data);
      await v.changeActivityViews({
        kind: "save",
        name: "Fixture",
        filters: { activityView: "charts" },
      });
      await v.createRecovery();
    },
    process.env.AXIS_LARGE_UPGRADE === "1" ? 3000 : 0,
  );
  const original = await state();
  assert.ok(original.data.transactions.length);
  assert.equal(original.views.length, 1);
  const switchBuild = async (dir, version) => {
    root = path.resolve(dir);
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      const changed = new Promise((resolve) =>
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => resolve(),
          { once: true },
        ),
      );
      await reg.update();
      await Promise.race([
        changed,
        new Promise((_, reject) =>
          setTimeout(() => reject(Error("Controller did not update")), 15000),
        ),
      ]);
    });
    const expectedCache = "axis-app-v" + version.replaceAll(".", "-");
    await untilReady(async () => {
      const keys = await page.evaluate(() => caches.keys());
      return (
        keys.includes(expectedCache) &&
        !keys.some((k) => k.startsWith("axis-app-") && k !== expectedCache)
      );
    }, expectedCache);
    await page.reload();
    assert((await page.title()).includes("V" + version));
    await login("Unlock");
    assert.equal(
      await page.evaluate(() => window.FolioLedgerTest.AXIS_RELEASE),
      "V" + version,
    );
    assert.deepEqual(await state(), original);
  };
  await switchBuild(candidate, require("../src/shell/release.json").version);
  if (process.env.AXIS_PREVIEW_DIR)
    await require("./preview.cjs")(page, process.env.AXIS_PREVIEW_DIR);
  await page.evaluate(async () => {
    const v = window.FolioVault;
    await v.save(v.data, { forceRecovery: true });
    await v.createRecovery();
  });
  assert.deepEqual(await state(), original);
  const download = page.waitForEvent("download");
  await page.evaluate(async () => {
    const v = window.FolioVault;
    await v.downloadRecovery((await v.recoveryInfo()).points[0].id);
  });
  const record = JSON.parse(
    await fs.readFile(await (await download).path(), "utf8"),
  );
  if (process.env.AXIS_LARGE_UPGRADE === "1")
    assert(Buffer.from(record.cipher, "base64").length >= 262144);
  assert.deepEqual(
    await page.evaluate(
      ([r, p]) => window.FolioVault.readBackup(r, p),
      [record, password],
    ),
    original.data,
  );
  await context.setOffline(true);
  await page.reload();
  await login("Unlock");
  assert.deepEqual(await state(), original);
  await context.setOffline(false);
  await switchBuild(base, "89.0");
  assert.deepEqual(
    await page.evaluate(
      ([r, p]) => window.FolioVault.readBackup(r, p),
      [record, password],
    ),
    original.data,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS V89 → candidate → offline → V89, encrypted recovery, saved views and ledger parity",
  );
}
(async () => {
  const browser = await chromium.launch();
  try {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    await run(browser);
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
