const test = require("node:test"),
  assert = require("node:assert/strict");
global.window = {
  AxisInvestment: require("../investment.js"),
  React: { createElement: () => {}, Component: class {} },
  FolioFinance: require("../finance.js"),
  FolioV7: require("../v7.js"),
};
require("../app.js");
const T = window.FolioLedgerTest,
  s = window.FolioEmpty();
s.accounts = ["A", "B"].map((id, i) => ({
  id,
  owner: id,
  name: id,
  type: "Savings",
  opening: i ? 200 : 100,
}));
s.transactions = [
  ["2026-01-31", "A", "expense", 5.11],
  ["2026-01-31", "A", "transfer", 10.11],
  ["2026-02-01", "A", "income", 0.25],
  ["2026-02-01", "A", "expense", 2.34],
  ["2026-02-02", "B", "expense", 7.89],
  ["2026-02-03", "B", "income", 0.31],
  ["2026-03-01", "A", "expense", 90],
].map(([date, account, type, amount], i) => ({
  date,
  account,
  type,
  amount,
  id: "t" + i,
  note: "",
  category: type === "income" ? "Interest" : "Housing",
  ...(type === "transfer"
    ? { to: "B", destinationDate: "2026-02-02", category: "Transfer" }
    : {}),
}));
s.classificationMetadata = {
  activity_hierarchy: {
    Expense: { Housing: ["Rent"] },
    Income: { Investments: ["Interest"] },
    "Other Movement": { "Internal Transfer": ["Between Accounts"] },
  },
  records: s.transactions.map((t) => ({
    transaction_id: t.id,
    activity_type:
      t.type === "income"
        ? "Income"
        : t.type === "expense"
          ? "Expense"
          : "Other Movement",
    activity_category:
      t.type === "income"
        ? "Investments"
        : t.type === "expense"
          ? "Housing"
          : "Internal Transfer",
    activity_subcategory:
      t.type === "income"
        ? "Interest"
        : t.type === "expense"
          ? "Rent"
          : "Between Accounts",
  })),
};
const before = JSON.stringify(s);
test("owner-scoped savings, reports and budget agree with hand-calculated February cents", () => {
  for (const [owner, spent, balances, interest] of [
    ["A", 2.34, [82.69], [0.25]],
    ["B", 7.89, [202.53], [0.31]],
    ["", 10.23, [82.69, 202.53], [0.25, 0.31]],
  ]) {
    const z = { page: "trends", householdOwner: owner },
      from = "2026-02-01",
      to = "2026-02-28";
    const rows = T.v93SavingsReport(s, z, from, to);
    assert.deepEqual(
      rows.map((r) => r.balance),
      balances,
    );
    assert.deepEqual(
      rows.map((r) => r.earnings),
      interest,
    );
    assert.deepEqual(T.v93PeriodTotals(s, z, from, to), {
      everyday: spent,
      travel: 0,
    });
    assert.equal(
      T.axis121BudgetSummary(s, z, "month", "2026-02", to).spent,
      spent,
    );
  }
  assert.equal(JSON.stringify(s), before);
});
test("settlement in transit belongs only to combined scope and future records stay out", () => {
  for (const [date, a, b, total] of [
    ["2026-01-31", 84.78, 200, 294.89],
    ["2026-02-01", 82.69, 200, 292.8],
    ["2026-02-02", 82.69, 202.22, 284.91],
    ["2026-02-28", 82.69, 202.53, 285.22],
  ]) {
    const l = T.ledger(s, date);
    for (const [ids, expected] of [
      [["A"], a],
      [["B"], b],
      [["A", "B"], total],
    ])
      assert.equal(T.ledgerTotal(l, new Set(ids)), expected, date);
  }
  assert.equal(JSON.stringify(s), before);
});
