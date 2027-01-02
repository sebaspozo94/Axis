const test = require("node:test"),
  assert = require("node:assert/strict");
const path = require("node:path");
const install = require("../src/shell/install.cjs");
function contracts(root) {
  const load = (file) => require(path.resolve(root, file));
  global.window = {
    AxisInvestment: load("investment.js"),
    React: { createElement: () => {}, Component: class {} },
    FolioFinance: load("finance.js"),
    FolioV7: load("v7.js"),
  };
  load("app.js");
  const proto = window.FolioApp.prototype;
  return Object.fromEntries(
    Object.getOwnPropertyNames(proto)
      .sort()
      .map((name) => {
        const { value, enumerable, writable, configurable } =
          Object.getOwnPropertyDescriptor(proto, name);
        return [
          name,
          [
            value.length,
            value.constructor.name,
            enumerable,
            writable,
            configurable,
          ],
        ];
      }),
  );
}
test("screen registration preserves App method signatures and descriptors", () => {
  const current = contracts(".");
  for (const name of [
    "overview",
    "transactions",
    "accounts",
    "investments",
    "planning",
    "analytics",
    "settings",
    "sync",
    "backupTools",
    "render",
  ])
    assert.ok(current[name], name);
  if (process.env.AXIS_BASELINE_DIR)
    assert.deepEqual(current, contracts(process.env.AXIS_BASELINE_DIR));
});
test("a duplicate screen method cannot silently replace another", () => {
  class App {}
  const entry = { methods: { overview() {} }, enumerable: [] };
  assert.throws(
    () => install(App, { dashboard: entry, settings: entry }),
    /overview/,
  );
  assert.equal(App.prototype.overview, entry.methods.overview);
});
