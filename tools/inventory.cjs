// Offline inventory. A repeated declaration is a review candidate, not proof
// that removing a rule is safe across media queries or dynamic UI states.
const fs = require("node:fs"),
  path = require("node:path"),
  { chromium } = require("playwright");
const root = path.resolve(__dirname, ".."),
  read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const registry = require("../src/shell/modules.json");
async function run() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route("**/*", (r) => r.abort());
    const sources = [
      ...read("src/shell/index.html").matchAll(
        /\{\{(design\/[a-z-]+\.css)\}\}/g,
      ),
    ].map(([, file]) => [file, read("src/" + file)]);
    const css = await page.evaluate((sources) => {
      const map = new Map(),
        totals = {};
      function walk(rules, file, context = []) {
        for (const rule of rules) {
          if (rule.cssRules && !rule.selectorText) {
            walk(rule.cssRules, file, [
              ...context,
              rule.conditionText || rule.cssText.split("{")[0],
            ]);
            continue;
          }
          if (!rule.selectorText) continue;
          totals[file].rules++;
          for (const key of rule.style) {
            const value =
                rule.style.getPropertyValue(key) || rule.style.cssText,
              priority = rule.style.getPropertyPriority(key);
            if (priority) totals[file].important++;
            const id = JSON.stringify([context, rule.selectorText, key]);
            if (!map.has(id)) map.set(id, []);
            map.get(id).push({ file, value, priority });
          }
        }
      }
      for (const [file, text] of sources) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(text);
        totals[file] = { rules: 0, important: 0 };
        walk(sheet.cssRules, file);
      }
      const repeated = [...map]
        .filter(([, list]) => list.length > 1)
        .map(([id, entries]) => ({ scope: JSON.parse(id), entries }));
      return { totals, repeated };
    }, sources);
    const screens = {},
      owners = new Map();
    for (const [name, entry] of Object.entries(registry.screenModules)) {
      const { methods } = require("../src/" + entry.path + ".cjs")({
        R: { Component: class {} },
      });
      screens[name] = Object.keys(methods);
      for (const method of screens[name]) {
        if (owners.has(method))
          throw Error("Duplicate screen method " + method);
        owners.set(method, name);
      }
    }
    const summary = {
      screens: Object.keys(screens).length,
      methods: owners.size,
      styles: sources.length,
      rules: Object.values(css.totals).reduce((n, s) => n + s.rules, 0),
      repeatedProperties: css.repeated.length,
    };
    if (!summary.rules || !summary.styles || !summary.methods)
      throw Error("Empty inventory");
    console.log(JSON.stringify({ summary, screens, css }, null, 2));
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
