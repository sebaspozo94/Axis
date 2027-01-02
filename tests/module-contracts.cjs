const test = require("node:test"),
  assert = require("node:assert/strict");
const registry = require("../src/shell/modules.json");
// Factories should construct their public interfaces without a browser, data,
// storage access or any financial computation.
test("every registered factory exposes its declared interface without side effects", () => {
  const R = { Component: class {} };
  let count = 0;
  for (const [group, entries] of Object.entries(registry)) {
    for (const { path, exports: names } of Object.values(entries)) {
      const factory = require("../src/" + path + ".cjs");
      const api = factory({ R });
      const target = group === "screenModules" ? api.helpers : api;
      for (const name of names) {
        assert.equal(typeof target[name], "function", path + " / " + name);
        count++;
      }
      if (group === "screenModules") {
        for (const name of api.enumerable)
          assert.equal(
            typeof api.methods[name],
            "function",
            path + " / " + name,
          );
      }
    }
  }
  assert.ok(count > 0);
});
