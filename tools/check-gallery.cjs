const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const html = require("./gallery.cjs")();
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", (r) => r.abort());
    await page.setContent(html);
    assert.deepEqual(errors, []);
    for (const width of [320, 375, 812, 1280]) {
      await page.setViewportSize({ width, height: 812 });
      for (const theme of ["Light", "Dark"]) {
        await page.getByRole("button", { name: theme, exact: true }).click();
        for (const style of ["Treemap", "Pie"]) {
          await page.getByRole("button", { name: style, exact: true }).click();
          const transit = page.getByRole("button", {
            name: "Transit",
            exact: true,
          });
          await page.emulateMedia({ reducedMotion: "reduce" });
          await transit.focus();
          await page.keyboard.press("Enter");
          assert.match(await page.locator("output").innerText(), /Transit/);
          assert.equal(await transit.getAttribute("aria-pressed"), "true");
          const food = page.getByRole("button", { name: "Food", exact: true });
          await food.focus();
          if (style === "Pie") {
            const state = await food.evaluate((node) => ({
              motion: getComputedStyle(node).transitionDuration,
              stroke: getComputedStyle(node).strokeWidth,
              visible: node.matches(":focus-visible"),
            }));
            assert.deepEqual(state, {
              motion: "0s",
              stroke: "3px",
              visible: true,
            });
          }
          await page.keyboard.press("Space");
          assert.match(await page.locator("output").innerText(), /Food/);
          assert.equal(await food.getAttribute("aria-pressed"), "true");
          assert.equal(await transit.getAttribute("aria-pressed"), "false");
          assert.equal(
            await page.locator("output").getAttribute("aria-live"),
            "polite",
          );
          await page.emulateMedia({ reducedMotion: "no-preference" });
          assert.equal(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          );
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "Gallery passed four widths, both themes and both chart styles.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
