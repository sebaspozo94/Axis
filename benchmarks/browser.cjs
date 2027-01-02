// Usage: AXIS_BASELINE_DIR=/path/to/V89 node benchmarks/browser.cjs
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
    viewport: { width: mobile ? 375 : 1280, height: 812 },
    isMobile: mobile,
    hasTouch: mobile,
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
  await page.addInitScript(() => {
    const D = Date;
    window.Date = class extends D {
      constructor(...args) {
        super(...(args.length ? args : [D.UTC(2026, 11, 22, 12)]));
      }
      static now() {
        return D.UTC(2026, 11, 22, 12) + Math.floor(performance.now());
      }
    };
  });
  await page.goto(url);
  await login("Create vault");
  await page.evaluate(async (count) => {
    const d = FolioDemo();
    d.demo = false;
    let t = d.transactions.find((x) => x.type === "expense");
    while (d.transactions.length < count) {
      let i = d.transactions.length;
      d.transactions.push({
        ...t,
        id: "fake" + i,
        date: new Date(Date.UTC(2026, 11, 21 - (i % 365)))
          .toISOString()
          .slice(0, 10),
        amount: 0.01,
      });
    }
    await FolioVault.save(d);
  }, count);
  await page.reload();
  await page.locator("#pass").fill(password);
  page.setDefaultTimeout(12000);
  await page.evaluate(() => {
    window.cryptoMs = 0;
    for (const k of ["decrypt", "encrypt", "deriveKey", "deriveBits"]) {
      const f = crypto.subtle[k].bind(crypto.subtle);
      crypto.subtle[k] = async (...a) => {
        let t = performance.now();
        try {
          return await f(...a);
        } finally {
          cryptoMs += performance.now() - t;
        }
      };
    }
    window.tick = () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.start = () => (window.t = performance.now());
    window.end = async () => {
      await tick();
      return Math.round(performance.now() - t);
    };
    start();
    document
      .querySelector("#pass")
      .form.querySelector("button[type=submit],button.primary")
      .click();
  });
  await page.locator(".axis102-range").first().waitFor();
  let stats = await page.evaluate(async () => ({
    unlock: await end(),
    crypto: Math.round(cryptoMs),
    size: FolioVault.data.transactions.length,
    heap: Math.round(performance.memory.usedJSHeapSize / 1e6),
    nav: performance.getEntriesByType("navigation")[0].responseEnd,
    dom: performance.getEntriesByType("navigation")[0].loadEventEnd,
  }));
  const result = await page.evaluate(async () => {
    let slider = document.querySelector(".chart-scrubber"),
      frames = [],
      readings = new Set();
    for (let i = 0; i < 31; i++) {
      frames.push(await new Promise(requestAnimationFrame));
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set.call(slider, i);
      slider.dispatchEvent(new Event("input", { bubbles: true }));
      readings.add(slider.getAttribute("aria-valuetext"));
    }
    let fps = Math.round(30000 / (frames.at(-1) - frames[0]));
    start();
    [...document.querySelectorAll(".nav-item")]
      .find((x) => x.offsetWidth && x.textContent.trim() === "Activity")
      .click();
    let navMs = await end();
    let sel = [...document.querySelectorAll("main select")].find(
      (x) =>
        x.offsetWidth && [...x.options].some((o) => /expense/i.test(o.text)),
    );
    let filter = null;
    if (sel) {
      start();
      sel.value = [...sel.options].find((o) => /expense/i.test(o.text)).value;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      filter = await end();
    }
    start();
    [...document.querySelectorAll('[aria-label="Add activity"]')]
      .find((x) => x.offsetWidth)
      .click();
    let editor = await end();
    if (!document.querySelector(".modal"))
      throw Error(document.body.innerText.slice(-350));
    return { fps, points: readings.size, navMs, filter, editor };
  });
  assert.equal(result.points, 31);
  assert.ok(result.filter !== null);
  await page.locator(".modal [name=amount]").fill("3.17");
  await page.locator(".modal [name=note]").fill("Synthetic benchmark");
  const save = await page.evaluate(async () => {
    const v = FolioVault,
      before = v.data.transactions.length,
      original = v.save;
    let writeMs;
    v.save = async function (...args) {
      const then = performance.now();
      try {
        return await original.apply(this, args);
      } finally {
        writeMs = Math.round(performance.now() - then);
      }
    };
    cryptoMs = 0;
    start();
    [...document.querySelectorAll(".modal button")]
      .find((x) => x.textContent === "Save")
      .click();
    while (
      document.querySelector(".modal") ||
      v.data.transactions.length === before
    ) {
      if (performance.now() - t > 10000) throw Error("Save timeout");
      await new Promise(requestAnimationFrame);
    }
    const save = await end();
    if (
      !v.data.transactions.some(
        (x) => x.note === "Synthetic benchmark" && x.amount === 3.17,
      )
    )
      throw Error("Save failed");
    return { save, writeMs, saveCrypto: Math.round(cryptoMs) };
  });
  // Sample after interaction timings so forced collection cannot affect them.
  const dev = await context.newCDPSession(page);
  await dev.send("HeapProfiler.collectGarbage");
  const heap = await dev.send("Runtime.getHeapUsage");
  stats.retainedMB = Math.round(heap.usedSize / 1e6);
  stats.originBytes = await page.evaluate(
    async () => (await navigator.storage.estimate()).usage,
  );
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify({
      v: root === base ? "V89" : "V1",
      mobile,
      ...stats,
      ...result,
      ...save,
    }),
  );
  await context.close();
}
let count, mobile;
server.listen(0, "127.0.0.1", async () => {
  const b = await chromium.launch({ args: ["--enable-precise-memory-info"] });
  try {
    for (count of JSON.parse(process.env.SIZES || "[0,50000]"))
      for (mobile of [true, false])
        for (root of [base, candidate]) await run(b);
  } finally {
    await b.close();
    server.close();
  }
});
