const test = require("node:test"),
  assert = require("node:assert/strict");
const create = require("../ledger").createEngine;
const clock = {
  iso: () => "2026-05-10",
  daysAgo: () => "2026-05-01",
  n: (v) => Number(v) || 0,
};
const make = (count = 3) => ({
  accounts: [
    { id: "a", opening: 100, type: "Checking" },
    { id: "b", opening: -2, type: "Savings" },
  ],
  transactions: Array.from({ length: count }, (_, i) => ({
    id: String(i),
    type: ["transfer", "income", "expense"][i % 3],
    account: "a",
    to: "b",
    amount: 0.01,
    date: "2026-05-01",
    destinationDate: "2026-05-03",
  })),
});
test("scoped postings, signed balances and revision isolation", () => {
  const e = create(clock),
    s = make();
  e.axis140MarkRevision(s);
  const day = "2026-05-02",
    l = e.ledger(s, day);
  assert.equal(e.ledgerTotal(l), 98);
  assert.equal(e.ledgerTotal(l, new Set(["a"])), 99.99);
  assert.deepEqual(e.postingDays48(s.transactions[0], new Set(["b"])), [
    "2026-05-03",
  ]);
  l.balances.a = 0;
  assert.equal(e.ledger(s, day).balances.a, 99.99);
  s.transactions = s.transactions.slice(1);
  assert.equal(e.axis140ViewRevision(s), null);
  assert.equal(e.ledger(s, day).balances.a, 100);
  assert.equal(e.reportTotals47(0, 1).rate, null);
  assert.equal(e.reportTotals47(10, 3).rate, 70);
});
test("series agrees with direct reads for 30,000 rows and fractional fees", () => {
  const e = create(clock),
    s = make(30000);
  const dates = ["2026-04-30", "2026-05-01", "2026-05-02", "2026-05-03"];
  const baseline = process.env.AXIS_BASELINE_DIR;
  let original;
  if (baseline) {
    const load = (name) =>
      require(require("node:path").resolve(baseline, name));
    global.window = {
      AxisInvestment: load("investment.js"),
      React: { createElement: () => {}, Component: class {} },
      FolioFinance: load("finance.js"),
      FolioV7: load("v7.js"),
    };
    load("app.js");
    original = window.FolioLedgerTest;
  }
  for (const fee of [0.01, 0.0001]) {
    const data = {
      ...s,
      transactions: [
        ...s.transactions,
        {
          id: "trade",
          date: dates[1],
          type: "buy",
          account: "a",
          amount: 1,
          price: 10,
          units: 0.1,
          symbol: "TEST",
          fee,
        },
      ],
    };
    const series = e.axis96LedgerSeries(data, dates);
    assert.deepEqual(
      series,
      dates.map((d) => e.ledger(data, d)),
    );
    if (original)
      assert.deepEqual(series, original.axis96LedgerSeries(data, dates));
  }
});
