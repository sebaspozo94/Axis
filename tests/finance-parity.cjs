const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const bundled = require("../finance");
const source = {
  ...require("../src/engine/cash.cjs"),
  ...require("../src/engine/patterns.cjs"),
  ...require("../src/services/statements.cjs"),
  ...require("../src/state/cache.cjs"),
  ...require("../src/state/views.cjs"),
};
test("generated reporting bundle is current", () =>
  execFileSync(process.execPath, ["tools/build.cjs", "--check"]));
function sample(api) {
  const rows = Array.from({ length: 2000 }, (_, i) =>
    Object.freeze({
      id: "synthetic-" + i,
      date: "2024-02-29",
      destinationDate: i % 3 ? "2024-03-01" : "2024-02-28",
      account: "a",
      to: "b",
      type: ["transfer", "income", "expense", "sell", "buy"][i % 5],
      amount: (i % 31) / 100,
      fee: 0.01,
    }),
  );
  const cache = new Map();
  for (const key of ["a", "b", "a", "c"])
    api.boundedCache(cache, key, () => key, 2);
  const account = api.recordStatement({}, "2024-02-29", 42, "2024-03-01");
  const filters = {
    activityView: "charts",
    activityChartLevel: "category",
    activityChartPath: ["Expense"],
    extra: "drop",
  };
  return [
    ...[["a"], ["b"], ["a", "b"]].map((ids) => {
      const scope = new Set(ids);
      return [
        api.cashMovements(rows, scope, "2024-02-29", "2024-02-29"),
        api.cashFunding(rows, scope),
        api.pendingTransfers(rows, "2024-02-29", scope),
      ];
    }),
    api.duplicates(rows),
    api.recurring(rows, () => "Housing", "2024-03-01"),
    api.monthStats([{ total: 1.01 }, { total: 5, partial: true }], true),
    [...cache],
    api.statementHistory(account),
    api.statementStatus(account, 42, "2024-03-01"),
    api.changeViews([], { kind: "save", name: "Sample", filters }),
  ];
}
test("synthetic reporting parity", () => {
  const reference = process.env.AXIS_V89_FIXTURE
    ? require(process.env.AXIS_V89_FIXTURE)
    : source;
  assert.deepEqual(Object.keys(bundled).sort(), Object.keys(reference).sort());
  assert.deepEqual(sample(bundled), sample(reference));
  assert.deepEqual(sample(source), sample(reference));
});
