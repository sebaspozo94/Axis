const test = require("node:test"),
  assert = require("node:assert/strict");
global.window = {
  AxisInvestment: require("../investment.js"),
  AxisCashFlow: require("../cashflow.js"),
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
test("forecast starts from dated savings balances and counts only scoped schedules", () => {
  const d = structuredClone(s);
  d.cashFlowSchedules = ["A", "B"].map((account, i) => ({
    account,
    id: "payment" + i,
    name: "Bill",
    kind: "expense",
    amount: i ? 5 : 10,
    start: "2026-03-02",
    frequency: "once",
    paused: false,
  }));
  for (const [owner, start, end] of [
    ["A", 82.69, 72.69],
    ["B", 202.53, 197.53],
    ["", 285.22, 270.22],
  ]) {
    const p = T.axis14Projection(
      d,
      { page: "trends", householdOwner: owner },
      "2026-02-28",
    );
    assert.equal(p.start, start);
    assert.equal(p.end, end);
  }
});
test("fractional holding, fee and distribution agree across history, Dashboard and performance", () => {
  const d = window.FolioEmpty();
  d.accounts = [
    { id: "i", owner: "A", name: "Portfolio", type: "Brokerage", opening: 100 },
    { id: "b", owner: "B", name: "Checking", type: "Checking", opening: 300 },
  ];
  d.transactions = [
    ["01", "buy", 25, 2.5, 10, 0.25],
    ["02", "income", 1.25],
    ["03", "price", 0, 0, 12],
    ["04", "price", 0, 0, 30],
  ].map(([day, type, amount, units, price, fee = 0], i) => ({
    id: "stock" + i,
    date: "2026-02-" + day,
    type,
    account: "i",
    amount,
    category:
      type === "income"
        ? "Dividends"
        : type === "buy"
          ? "Investment purchases"
          : "Price",
    ...(type === "income" ? {} : { symbol: "TEST", units, price, fee }),
  }));
  const dates = ["2026-02-01", "2026-02-02", "2026-02-03"],
    scope = new Set(["i"]);
  const history = T.axis96LedgerSeries(d, dates);
  assert.deepEqual(
    history.map((l) => T.ledgerTotal(l, scope)),
    [99.75, 101, 106],
  );
  const l = history.at(-1);
  assert.equal(T.ledgerTotal(l), 406);
  assert.equal(
    T.v113DashboardReturns(d, d.accounts, l, scope, "year", dates.at(-1)).get(
      "i",
    ),
    6,
  );
  assert.equal(T.result41(d, [d.accounts[0]], "year", dates.at(-1)).gain, 6);
});

test("principal, reimbursement and delayed transfer reconcile across owner reports", () => {
  const d = structuredClone(s);
  d.accounts.push({
    id: "debt",
    owner: "A",
    name: "Loan payable · Fixture",
    type: "Loan",
    opening: -20,
  });
  d.transactions.push(
    {
      id: "repay",
      date: "2026-02-04",
      account: "A",
      to: "debt",
      type: "transfer",
      category: "Loan repayment made",
      amount: 4.25,
      note: "",
    },
    {
      id: "refund",
      date: "2026-02-05",
      account: "A",
      type: "income",
      category: "Reimbursement · Housing",
      amount: 1.14,
      note: "",
    },
  );
  const meta = d.classificationMetadata;
  meta.activity_hierarchy["Other Movement"].Reimbursements = ["Housing"];
  meta.records.push({
    transaction_id: "refund",
    activity_type: "Other Movement",
    activity_category: "Reimbursements",
    activity_subcategory: "Housing",
    reimbursed_expense_subcategory: "Rent",
  });
  const original = structuredClone(d);
  // Principal reduces cash and debt equally. The reimbursement reduces
  // A's expense from 2.34 to 1.20 and does not increase earned interest.
  for (const [date, total] of [
    ["2026-02-01", 272.8], // 10.11 in transit
    ["2026-02-03", 265.22],
    ["2026-02-04", 265.22],
    ["2026-02-05", 266.36],
  ])
    assert.equal(T.ledgerTotal(T.ledger(d, date)), total, date);
  const end = "2026-02-28",
    l = T.ledger(d, end);
  assert.equal(l.balances.debt, -15.75);
  for (const [owner, ids, net, spent, interest] of [
    ["A", ["A", "debt"], 63.83, 1.2, 25],
    ["B", ["B"], 202.53, 7.89, 31],
    ["", ["A", "B", "debt"], 266.36, 9.09, 56],
  ]) {
    const z = { page: "trends", householdOwner: owner };
    assert.equal(T.ledgerTotal(l, new Set(ids)), net);
    assert.deepEqual(T.v93PeriodTotals(d, z, "2026-02-01", end), {
      everyday: spent,
      travel: 0,
    });
    assert.equal(
      T.axis121BudgetSummary(d, z, "month", "2026-02", end).spent,
      spent,
    );
    const savings = T.v93SavingsReport(d, z, "2026-02-01", end);
    assert.equal(
      savings.reduce((sum, r) => sum + Math.round(r.earnings * 100), 0),
      interest,
    );
  }
  assert.deepEqual(d, original);
});
