const test = require("node:test");
const assert = require("node:assert/strict");
const display = require("../src/services/display.cjs");
test("display choices preserve V89 keys and tolerate denied storage", () => {
  const data = new Map();
  const service = display(() => ({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  }));
  assert.equal(service.category(), null);
  service.saveLayout(["balance"]);
  service.saveCategory("detail");
  service.saveColumns(["Value"]);
  assert.equal(data.get("axis-home-layout-23"), '["balance"]');
  assert.equal(data.get("folio-category-presentation"), "detail");
  assert.equal(data.get("axis-holdings-columns"), '["Value"]');
  assert.deepEqual(service.layout(), ["balance"]);
  assert.deepEqual(service.columns(), ["Value"]);
  data.set("axis-holdings-columns", "invalid");
  assert.equal(service.columns(), null);
  const blocked = display(() => {
    throw Error("disabled");
  });
  assert.equal(blocked.saveLayout([]), false);
  assert.equal(blocked.category(), null);
});
test("screen modules delegate browser storage", () => {
  const fs = require("node:fs");
  for (const name of fs.readdirSync("src/screens"))
    assert.doesNotMatch(
      fs.readFileSync("src/screens/" + name, "utf8"),
      /\b(localStorage|sessionStorage|indexedDB)\b/,
      name,
    );
});
