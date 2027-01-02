// Compare synthetic content at the design PDF viewport without loading any live data.
const assert = require("node:assert/strict"),
  fs = require("node:fs/promises"),
  path = require("node:path");
module.exports = async function preview(page, dir) {
  await fs.mkdir(dir, { recursive: true });
  const nav = (name) =>
    page
      .getByRole("navigation", { name: "Navigation" })
      .getByRole("button", { name, exact: true })
      .click();
  const tab = (group, name) =>
    page
      .getByRole("group", { name: group })
      .getByRole("button", { name, exact: true })
      .click();
  const capture = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflows",
    );
    await page.screenshot({
      path: path.join(dir, name + ".png"),
      animations: "disabled",
    });
  };
  await page.locator(".axis102-net-head").waitFor();
  await capture("dashboard");
  await nav("Activity");
  await page.locator(".axis150-primary-filters").waitFor();
  await capture("activity");
  await nav("Investments");
  await tab("Investment section", "Holdings");
  await tab("Holdings display", "Compare");
  await page.locator(".grid62 tbody tr").first().waitFor();
  await page
    .locator(".hold181")
    .first()
    .evaluate((e) =>
      window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 55),
    );
  await capture("holdings");
  await nav("Dashboard");
};
