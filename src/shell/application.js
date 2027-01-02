(function () {
  "use strict";
  // Presentation precision never changes stored amounts or posting arithmetic.
  const currencyDigits = 2;
  // Local Chicago hours. Preserve the legacy claim key for the existing slot.
  const syncHours = Object.freeze([18]);
  const syncLabel = syncHours.map(hour =>
    (hour % 12 || 12) + (hour < 12 ? " AM" : " PM")
  ).join(" and ") + " Chicago time";
  const axis80Formats = new Map();
  function axis80Format(options) {
    const key = JSON.stringify(options);
    if (!axis80Formats.has(key))
      axis80Formats.set(key, new Intl.NumberFormat("en-US", options));
    return axis80Formats.get(key);
  }
  const R = window.React,
    h = R.createElement,
    $ = (tag, props, ...children) => h(tag, props, ...children.flat(Infinity)),
    n = (v) => Number(v) || 0,
    usd = (v) =>
      axis80Format({
        style: "currency",
        currency: "USD",
        minimumFractionDigits: currencyDigits,
        maximumFractionDigits: currencyDigits,
      }).format(n(v)),
    pct = (v) => `${n(v).toFixed(1)}%`,
    id = () =>
      globalThis.crypto?.randomUUID?.() ||
      Date.now().toString(36) + Math.random().toString(36).slice(2),
    iso = () => {
      let d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    },
    month = () => iso().slice(0, 7),
    daysAgo = (k) => {
      let d = new Date();
      d.setDate(d.getDate() - k);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
  const colors = [
      "#28664f",
      "#397d60",
      "#558b71",
      "#6e9b83",
      "#3d7183",
      "#538b98",
      "#657e64",
      "#7b8c96",
    ],
    types = [
      "Checking",
      "Savings",
      "HYSA",
      "Brokerage",
      "Crypto",
      "401(k)",
      "HSA",
      "Credit card",
      "Loan",
      "Other",
      "Cash",
      "CD",
      "IRA",
      "Roth IRA",
      "FSA",
      "Real estate",
      "Vehicle",
      "Mortgage",
      "Line of credit",
    ],
    debt = (t) =>
      ["Credit card", "Loan", "Mortgage", "Line of credit"].includes(t),
    symbols = ["VTI", "SPMO", "VXUS", "JEPI", "SPHY"];

  const DEFAULT_CATEGORIES = [
    { name: "Housing", color: "#6366f1", kind: "expense" },
    { name: "Utilities", color: "#0ea5e9", kind: "expense" },
    { name: "Groceries", color: "#22c55e", kind: "expense" },
    { name: "Dining", color: "#f97316", kind: "expense" },
    { name: "Transportation", color: "#eab308", kind: "expense" },
    { name: "Shopping", color: "#ec4899", kind: "expense" },
    { name: "Household", color: "#14b8a6", kind: "expense" },
    { name: "Healthcare", color: "#ef4444", kind: "expense" },
    { name: "Entertainment", color: "#8b5cf6", kind: "expense" },
    { name: "Subscriptions", color: "#06b6d4", kind: "expense" },
    { name: "Education & Career", color: "#a16207", kind: "expense" },
    { name: "Travel", color: "#2563eb", kind: "expense" },
    { name: "Gifts & Family", color: "#f43f5e", kind: "expense" },
    { name: "Taxes & Fees", color: "#64748b", kind: "expense" },
    { name: "Other", color: "#a8a29e", kind: "expense" },
    { name: "Employment", color: "#22c55e", kind: "income" },
    { name: "Additional work", color: "#16a34a", kind: "income" },
    { name: "Scholarships", color: "#0d9488", kind: "income" },
    { name: "Interest", color: "#0ea5e9", kind: "income" },
    { name: "Dividends", color: "#6366f1", kind: "income" },
    { name: "Rewards", color: "#eab308", kind: "income" },
    { name: "Gifts received", color: "#ec4899", kind: "income" },
    { name: "Other income", color: "#a8a29e", kind: "income" },
    { name: "Unmatched transfer inflow", color: "#94a3b8", kind: "review" },
    { name: "Unmatched transfer outflow", color: "#94a3b8", kind: "review" },
    {
      name: "Investment cash inflow - review",
      color: "#64748b",
      kind: "review",
    },
    {
      name: "Investment cash outflow - review",
      color: "#64748b",
      kind: "review",
    },
    {
      name: "Refund / reimbursement - review",
      color: "#a855f7",
      kind: "review",
    },
  ];
  const sourceCategory = {
    Housing: "Housing",
    "Home Insurance": "Housing",
    "Home Additional": "Household",
    Transit: "Transportation",
    Parking: "Transportation",
    Gas: "Transportation",
    Vehicle: "Transportation",
    Care: "Healthcare",
    Medical: "Healthcare",
    Lifestyle: "Entertainment",
    LifeStyle: "Entertainment",
    "Dinning out": "Dining",
    Coffee: "Dining",
    Subscriptions: "Subscriptions",
    Education: "Education & Career",
    Taxes: "Taxes & Fees",
    Fees: "Taxes & Fees",
    Miscellaneous: "Other",
  };
  const RECON_CATEGORIES = [
    { name: "Groceries reimbursement", kind: "income", color: "#14b8a6" },
    { name: "Care", kind: "income", color: "#14b8a6" },
    { name: "Housing reimbursement", kind: "income", color: "#14b8a6" },
    { name: "Travel reimbursement", kind: "income", color: "#14b8a6" },
    { name: "Tax reimbursement", kind: "income", color: "#14b8a6" },
    { name: "General reimbursement", kind: "income", color: "#14b8a6" },
    { name: "Lifestyle", kind: "expense", color: "#8b5cf6" },
    { name: "Deposit of own money", kind: "review", color: "#94a3b8" },
    { name: "Account verification", kind: "review", color: "#94a3b8" },
    {
      name: "Loan repayment received - original loan unlinked",
      kind: "review",
      color: "#94a3b8",
    },
    {
      name: "Loan repayment made - original loan unlinked",
      kind: "review",
      color: "#94a3b8",
    },
    {
      name: "Household transfer - counterpart pending",
      kind: "review",
      color: "#94a3b8",
    },
  ];
  const MIGRATION_CATEGORIES = [
    { name: "Housing", kind: "expense", color: "#6486b8" },
    { name: "Utilities & Communications", kind: "expense", color: "#659aab" },
    {
      name: "Groceries & Household Supplies",
      kind: "expense",
      color: "#6aab85",
    },
    { name: "Dining & Social", kind: "expense", color: "#d5a35a" },
    { name: "Transportation", kind: "expense", color: "#8c98b8" },
    { name: "Home & Furniture", kind: "expense", color: "#a38c73" },
    { name: "Personal Shopping & Care", kind: "expense", color: "#ba83ac" },
    { name: "Health & Fitness", kind: "expense", color: "#cd797c" },
    { name: "Travel", kind: "expense", color: "#719daf" },
    { name: "Education & Career", kind: "expense", color: "#8a83bd" },
    { name: "Entertainment & Hobbies", kind: "expense", color: "#c28e64" },
    { name: "Subscriptions & Software", kind: "expense", color: "#8999b0" },
    { name: "Gifts & Family Support", kind: "expense", color: "#b69b77" },
    { name: "Taxes & Financial Fees", kind: "expense", color: "#86938f" },
    { name: "Other & Unclassified", kind: "expense", color: "#929292" },
    { name: "Employment", kind: "income", color: "#299e77" },
    { name: "Secondary Employment", kind: "income", color: "#299e77" },
    { name: "Scholarships & Grants", kind: "income", color: "#299e77" },
    {
      name: "Gifts & Family Support received",
      kind: "income",
      color: "#299e77",
    },
    { name: "Interest", kind: "income", color: "#299e77" },
    { name: "Dividends", kind: "income", color: "#299e77" },
    { name: "Investment Rewards", kind: "income", color: "#299e77" },
    { name: "Cashback & Rewards", kind: "income", color: "#299e77" },
    { name: "Other Income", kind: "income", color: "#299e77" },
    {
      name: "Refund / reimbursement · Housing",
      kind: "income",
      color: "#6486b8",
    },
    {
      name: "Refund / reimbursement · Utilities & Communications",
      kind: "income",
      color: "#659aab",
    },
    {
      name: "Refund / reimbursement · Groceries & Household Supplies",
      kind: "income",
      color: "#6aab85",
    },
    {
      name: "Refund / reimbursement · Dining & Social",
      kind: "income",
      color: "#d5a35a",
    },
    {
      name: "Refund / reimbursement · Transportation",
      kind: "income",
      color: "#8c98b8",
    },
    {
      name: "Refund / reimbursement · Home & Furniture",
      kind: "income",
      color: "#a38c73",
    },
    {
      name: "Refund / reimbursement · Personal Shopping & Care",
      kind: "income",
      color: "#ba83ac",
    },
    {
      name: "Refund / reimbursement · Health & Fitness",
      kind: "income",
      color: "#cd797c",
    },
    {
      name: "Refund / reimbursement · Travel",
      kind: "income",
      color: "#719daf",
    },
    {
      name: "Refund / reimbursement · Education & Career",
      kind: "income",
      color: "#8a83bd",
    },
    {
      name: "Refund / reimbursement · Entertainment & Hobbies",
      kind: "income",
      color: "#c28e64",
    },
    {
      name: "Refund / reimbursement · Subscriptions & Software",
      kind: "income",
      color: "#8999b0",
    },
    {
      name: "Refund / reimbursement · Gifts & Family Support",
      kind: "income",
      color: "#b69b77",
    },
    {
      name: "Refund / reimbursement · Taxes & Financial Fees",
      kind: "income",
      color: "#86938f",
    },
    {
      name: "Refund / reimbursement · Other & Unclassified",
      kind: "income",
      color: "#929292",
    },
    { name: "Account verification", kind: "review", color: "#94a3b8" },
    { name: "Closed investment proceeds", kind: "review", color: "#94a3b8" },
    { name: "Closed investment purchases", kind: "review", color: "#94a3b8" },
    { name: "Currency conversion clearing", kind: "review", color: "#94a3b8" },
    {
      name: "External deposits of own money",
      kind: "review",
      color: "#94a3b8",
    },
    {
      name: "Household transfer — source pending",
      kind: "review",
      color: "#94a3b8",
    },
    { name: "Internal transfer clearing", kind: "review", color: "#94a3b8" },
    {
      name: "Partial loan repayment — principal pending",
      kind: "review",
      color: "#94a3b8",
    },
    { name: "Pending reconciliation", kind: "review", color: "#94a3b8" },
    { name: "Realized investment loss", kind: "review", color: "#94a3b8" },
    { name: "Reconciliation adjustment", kind: "review", color: "#94a3b8" },
    { name: "Rent payment clearing", kind: "review", color: "#94a3b8" },
  ];
  const refinedExpenses = [
    ["Groceries", "#6aab85"],
    ["Household Supplies", "#88b5a1"],
    ["Mixed / Unspecified", "#9aaca3"],
    ["Gas & Fuel", "#7796bd"],
    ["Uber / Lyft & Rideshare", "#a28dbd"],
    ["Other Transportation", "#8c98b8"],
    ["Gifts & Family Support Given", "#b69b77"],
  ];
  const refinedIncome = "Gifts & Family Support Received";
  const groceryName = "Groceries & Household Supplies";
  const groceryAliases = new Set([
    "Groceries",
    "Household Supplies",
    "Mixed / Unspecified",
    groceryName,
  ]);
  const legacyCombined = { Transportation: "Transportation" };
  const refinedRegistry = [
    ...refinedExpenses.map(([name, color]) => ({
      name,
      color,
      kind: "expense",
    })),
    ...refinedExpenses.map(([name, color]) => ({
      name: "Refund / reimbursement · " + name,
      color,
      kind: "income",
    })),
    { name: refinedIncome, color: "#299e77", kind: "income" },
  ];
  const retiredCategory = new Set([
    "Groceries",
    "Household Supplies",
    "Mixed / Unspecified",
    "Transportation",
    "Gifts & Family Support",
    "Gifts & Family Support received",
    ...[
      "Groceries",
      "Household Supplies",
      "Mixed / Unspecified",
      "Transportation",
      "Gifts & Family Support",
    ].map((x) => "Refund / reimbursement · " + x),
  ]);
  const categoryListCache = new WeakMap();
  const categoryList = (s) => {
    if (v82Hierarchy(s)) return s.categories || [];
    const base = s.categories || DEFAULT_CATEGORIES,
      hit = categoryListCache.get(base);
    if (hit && hit.hasMetadata === !!s.classificationMetadata) return hit.list;
    const existing = s.classificationMetadata
      ? [...base]
      : [
          ...base,
          ...RECON_CATEGORIES.filter(
            (x) => !base.some((y) => y.name === x.name),
          ),
          ...MIGRATION_CATEGORIES.filter(
            (x) =>
              !base.some((y) => y.name === x.name) &&
              !RECON_CATEGORIES.some((y) => y.name === x.name),
          ),
        ];
    const initial = [
      ...existing,
      ...refinedRegistry.filter(
        (x) => !existing.some((y) => y.name === x.name),
      ),
    ];
    const list = [
      ...initial,
      ...initial
        .filter(
          (c) =>
            c.kind === "expense" &&
            !initial.some(
              (r) => r.name === "Refund / reimbursement · " + c.name,
            ),
        )
        .map((c) => ({
          name: "Refund / reimbursement · " + c.name,
          kind: "income",
          color: c.color,
          archived: !!c.archived,
          ...(c.mergedInto
            ? { mergedInto: "Refund / reimbursement · " + c.mergedInto }
            : {}),
        })),
    ].map((c) => (retiredCategory.has(c.name) ? { ...c, archived: true } : c));
    categoryListCache.set(base, {
      hasMetadata: !!s.classificationMetadata,
      list,
    });
    return list;
  };
  const reimbursementMap = {
    "Groceries reimbursement": "Groceries",
    Care: "Healthcare",
    "Housing reimbursement": "Housing",
    "Travel reimbursement": "Travel",
    "Tax reimbursement": "Taxes & Fees",
    "General reimbursement": null,
  };
  Object.assign(reimbursementMap, {
    "Refund / reimbursement · Housing": "Housing",
    "Refund / reimbursement · Utilities & Communications":
      "Utilities & Communications",
    "Refund / reimbursement · Groceries & Household Supplies":
      "Groceries & Household Supplies",
    "Refund / reimbursement · Dining & Social": "Dining & Social",
    "Refund / reimbursement · Transportation": "Transportation",
    "Refund / reimbursement · Home & Furniture": "Home & Furniture",
    "Refund / reimbursement · Personal Shopping & Care":
      "Personal Shopping & Care",
    "Refund / reimbursement · Health & Fitness": "Health & Fitness",
    "Refund / reimbursement · Travel": "Travel",
    "Refund / reimbursement · Education & Career": "Education & Career",
    "Refund / reimbursement · Entertainment & Hobbies":
      "Entertainment & Hobbies",
    "Refund / reimbursement · Subscriptions & Software":
      "Subscriptions & Software",
    "Refund / reimbursement · Gifts & Family Support": "Gifts & Family Support",
    "Refund / reimbursement · Taxes & Financial Fees": "Taxes & Financial Fees",
    "Refund / reimbursement · Other & Unclassified": "Other & Unclassified",
  });
  for (const [name] of refinedExpenses)
    reimbursementMap["Refund / reimbursement · " + name] = name;
  const refundPrefix = "Refund / reimbursement · ";
  const isRecovery = (c) =>
    typeof c === "string" &&
    (Object.prototype.hasOwnProperty.call(reimbursementMap, c) ||
      c.startsWith(refundPrefix));
  const recoveryTarget = (c) =>
    Object.prototype.hasOwnProperty.call(reimbursementMap, c)
      ? reimbursementMap[c]
      : c.startsWith(refundPrefix)
        ? c.slice(refundPrefix.length)
        : null;
  // Infer only within the previously confirmed broad category. Explicit new selections take precedence.

  const budgetKey = (c) =>
    groceryAliases.has(c)
      ? groceryName
      : c === "Gifts & Family Support"
        ? "Gifts & Family Support Given"
        : oldNames[c] || c;

  const nonOperating = new Set([
    "Deposit of own money",
    "Account verification",
    "External deposits of own money",
    "Internal transfer clearing",
    "Rent payment clearing",
    "Currency conversion clearing",
    "Reconciliation adjustment",
    "Closed investment purchases",
    "Closed investment proceeds",
    "Realized investment loss",
  ]);
  const loanAccount = (a) =>
    /^Loan (receivable|payable) · /.test(a?.name || "");

  const realAccounts = (s) => s.accounts.filter((a) => !loanAccount(a));
  const loanIds = (s) =>
    new Set(s.accounts.filter(loanAccount).map((a) => a.id));
  const isPersonalLoanMovement = (t, ids) =>
    ids.has(t.account) ||
    ids.has(t.to) ||
    /^(Loan (given|received|repayment (received|made))|Partial loan repayment|.*original loan unlinked)/i.test(
      t.category || "",
    );
  const matchesDisplayAccount = (t, a) =>
    !!a &&
    (a.virtualLending
      ? t.symbol === lendingSymbol &&
        (t.account === a.parent || t.to === a.parent)
      : (t.account === a.id || t.to === a.id) &&
        !/^view:/.test(a.id) &&
        !(
          a.type === "Crypto" &&
          t.symbol === lendingSymbol &&
          / — Crypto$/.test(a.name)
        ));

  // Presentation-only category hierarchy. Never rewrite detailed transaction categories.
  const expenseGroups = [
    [
      "Housing & Bills",
      "#6486B8",
      [
        "Housing",
        "Utilities & Communications",
        "Home & Furniture",
        "Utilities",
        "Household",
        "Home Insurance",
        "Home Additional",
      ],
    ],
    [
      "Groceries & Household",
      "#6AAB85",
      [
        "Groceries & Household Supplies",
        "Groceries",
        "Household Supplies",
        "Mixed / Unspecified",
      ],
    ],
    [
      "Lifestyle",
      "#D5A35A",
      [
        "Dining & Social",
        "Entertainment & Hobbies",
        "Subscriptions & Software",
        "Dining",
        "Entertainment",
        "Subscriptions",
        "Lifestyle",
      ],
    ],
    [
      "Transportation",
      "#8C98B8",
      [
        "Transportation",
        "Transport",
        "Gas & Fuel",
        "Uber / Lyft & Rideshare",
        "Other Transportation",
      ],
    ],
    [
      "Health & Personal",
      "#C87F98",
      [
        "Health & Fitness",
        "Personal Shopping & Care",
        "Healthcare",
        "Health",
        "Shopping",
      ],
    ],
    ["Travel", "#52A9AB", ["Travel"]],
    ["Education & Career", "#A096C6", ["Education & Career"]],
    [
      "Other & Obligations",
      "#9CA3AF",
      [
        "Gifts & Family Support",
        "Gifts & Family Support Given",
        "Taxes & Financial Fees",
        "Other & Unclassified",
        "Gifts & Family",
        "Taxes & Fees",
        "Other",
        "General reimbursement",
      ],
    ],
  ];
  const incomeGroups = [
    [
      "Employment",
      "#6486B8",
      [
        "Employment",
        "Secondary Employment",
        "Salary",
        "Bonus",
        "Primary Income",
        "Secondary Income",
      ],
    ],
    [
      "Investments & Interest",
      "#6AAB85",
      ["Interest", "Dividends", "Investment Rewards", "Dividend"],
    ],
    ["Rewards", "#D5A35A", ["Cashback & Rewards", "Rewards"]],
    [
      "Other Income",
      "#9CA3AF",
      [
        "Scholarships & Grants",
        "Gifts & Family Support received",
        "Gifts & Family Support Received",
        "Other Income",
        "Other income",
        "Scholarships",
      ],
    ],
  ];

  // Monthly expense series: use the same classified net-spending calculation as Budget.

  const activityDefaults = {
    restore18: null,
    activityChartLevel: "type",
    activityChartPeriod: "",
    activityChartPath: [],
    activityChartPick: "",
    activityChartCount: 20,
    activityView: "list",
    activityFiltersOpen: false,
    activityCalendarDay: "",
    activityAdvanced: false,
    activityAccountDrill: false,
    activityMonth: null,
    activityYear: null,
    activitySubcategory: null,
    activityExpenseNet: false,
    activityGroupKind: "",
    activityIncomeDetail: false,
    activityBudgetNet: false,
    activityFrom: "",
    activityTo: "",
    activityAccount: "",
    activitySearch: "",
    activityPage: 0,
    activityCategory: "",
    activityType: "",
    activityOwner: "",
    activityReview: false,
    activityMin: "",
    activityMax: "",
    activitySort: "date",
    activitySelected: [],
    activityBulk: false,
    activityInvestment: false,
    activityQuick: "",
  };
  const accountHistoryCache = new WeakMap();

  const loanLabel = (s, from, to) => {
    let a = s.accounts.find((x) => x.id === from),
      b = s.accounts.find((x) => x.id === to);
    if (loanAccount(a) && loanAccount(b)) return "Transfer";
    if (loanAccount(a))
      return a.name.startsWith("Loan payable")
        ? "Loan received"
        : "Loan repayment received";
    if (loanAccount(b))
      return b.name.startsWith("Loan payable")
        ? "Loan repayment made"
        : "Loan given";
    return "Transfer";
  };
  const oldNames = {
    Transport: "Transportation",
    Health: "Healthcare",
    Fees: "Taxes & Fees",
    Salary: "Employment",
    Bonus: "Employment",
    Dividend: "Dividends",
    "Personal item sale": "Other income",
    "Primary Income": "Employment",
    "Secondary Income": "Other income",
    "Additional Income": "Other income",
    Revenue: "Investment cash inflow - review",
    "Investment inflow - review": "Investment cash inflow - review",
  };

  const accountOwner = (a) =>
    a?.owner ||
    (a?.name?.startsWith("S-")
      ? "Sebastian"
      : a?.name?.startsWith("C-")
        ? "Claudia"
        : "Unassigned");
  const reviewed = (t) =>
    /review|unmatched|ambiguous|unlinked|pending reconciliation|source pending|principal pending|counterpart pending/i.test(
      t.category,
    );

  // A settlement component keeps its posting key for linked earnings, imports and reconciliation.

  const empty = () => ({
    version: 2,
    demo: false,
    accounts: [],
    transactions: [],
    holdings: [],
    targets: [],
    budgets: [],
    goals: [],
    plan: { initial: null, monthly: 500, years: 20, rate: 6, inflation: 2.5 },
  });
  function demo() {
    let s = empty();
    s.demo = true;
    s.accounts = [
      { id: "a", name: "Everyday checking", type: "Checking", opening: 3200 },
      { id: "b", name: "Emergency savings", type: "HYSA", opening: 15000 },
      { id: "c", name: "ETF portfolio", type: "Brokerage", opening: 24000 },
      { id: "d", name: "Digital assets", type: "Crypto", opening: 2000 },
      { id: "e", name: "Credit card", type: "Credit card", opening: -450 },
    ];
    s.transactions = [
      {
        id: "t1",
        date: daysAgo(2),
        type: "income",
        account: "a",
        amount: 2500,
        category: "Salary",
        note: "Example paycheck",
      },
      {
        id: "t2",
        date: daysAgo(1),
        type: "expense",
        account: "a",
        amount: 120,
        category: "Groceries",
        note: "Example groceries",
      },
      {
        id: "t3",
        date: iso(),
        type: "expense",
        account: "e",
        amount: 54,
        category: "Dining",
        note: "Example dining",
      },
      {
        id: "t4",
        date: iso(),
        type: "transfer",
        account: "a",
        to: "b",
        amount: 350,
        category: "Transfer",
        note: "Example savings transfer",
      },
    ];
    s.transactions.push(
      ...[
        ["VTI", 40, 220, 240],
        ["SPMO", 80, 80, 90],
        ["VXUS", 80, 57, 60],
        ["JEPI", 20, 58, 60],
        ["SPHY", 48, 24, 25],
      ].flatMap(([symbol, units, cost, price], i) => [
        {
          id: "buy" + i,
          date: daysAgo(30),
          type: "buy",
          account: "c",
          symbol,
          units,
          price: cost,
          fee: 0,
          amount: money(units * cost),
          category: "Investment purchase",
          note: "",
        },
        {
          id: "price" + i,
          date: iso(),
          type: "price",
          account: "c",
          symbol,
          units: 0,
          price,
          fee: 0,
          amount: 0,
          category: "Price update",
          note: "",
        },
      ]),
    );
    s.accounts.find((a) => a.id === "c").opening = 22072;
    s.targets = symbols.map((symbol, i) => ({
      symbol,
      weight: [40, 30, 20, 5, 5][i],
    }));
    s.budgets = [
      { category: "Groceries", limit: 450 },
      { category: "Dining", limit: 200 },
      { category: "Housing", limit: 2000 },
      { category: "Transport", limit: 200 },
    ];
    s.goals = [
      { id: "g1", name: "Emergency fund", target: 15000, saved: 15000 },
      { id: "g2", name: "Home down payment", target: 40000, saved: 2500 },
    ];
    return s;
  }

  function load() {
    return window.FolioVault.data;
  }
  const {
    isDailyQuote,
    chronological,
    trade,
    receiptDate,
    validPostingDate,
    accountPostingDate,
    dateMatches,
    postingDays48,
    dayShift,
    axis20Ordered,
    axis20Transfers,
    derived341,
    axis140MarkRevision,
    axis140ViewRevision,
    axis140FindTransaction,
    v7Cached,
    money,
    posKey,
    lendingSymbol,
    latestSavedPrices,
    scopedTransit,
    ledgerTotal,
    ledger,
    axis96LedgerSeries,
    balances,
    net,
    history,
    historyCompute,
    v91MovementValue,
    axis12Rate,
    reportTotals47,
    quantityAtoms,
    atomQuantity,
    axis96Replay,
  } = (window.AxisLedger || require("./ledger.js")).createEngine({
    iso,
    daysAgo,
    n,
  });
  const displayQuantity = (v) =>
    v > 0 && v < 0.0000005
      ? "<0.000001"
      : axis80Format({ maximumFractionDigits: 6, useGrouping: false }).format(
          v,
        );

  const displayPrice = (v) =>
    axis80Format({
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 12,
    }).format(v);

  const labels = {
    income: "Income / sale",
    expense: "Expense / purchase",
    transfer: "Transfer / card payment",
    buy: "Buy",
    sell: "Sell",
    price: "Price update",
    asset_transfer: "Asset transfer",
  };
  // Active prices are a derived view; closed assets remain in the original ledger.

  const dateLabel = (t) =>
    t.type === "transfer" && receiptDate(t) !== t.date
      ? t.date + " sent · " + receiptDate(t) + " received"
      : t.date;
  const sig3 = (v) =>
    axis80Format({ maximumSignificantDigits: 3, useGrouping: false }).format(v);

  // Market quotes are valuation events, not trades or cash movements.
  const quoteCrypto = new Set([
    "BTC",
    "ETH",
    "SOL",
    "ATOM",
    "MORPHO",
    "CBETH",
    "USDC",
    "USDT",
    "ADA",
    "AVAX",
    "LINK",
    "DOGE",
    "XRP",
    "LTC",
    "BCH",
    "UNI",
    "AAVE",
    "ALGO",
    "ETC",
    "XLM",
    "NEAR",
    "FIL",
    "SUI",
    "APT",
    "HBAR",
    "ARB",
    "OP",
  ]);
  const quoteStockTypes = new Set([
    "Brokerage",
    "401(k)",
    "IRA",
    "Roth IRA",
    "HSA",
  ]);

  // Reserve Twelve Data requests across refreshes, the daily sweep and manual previews.
  // Foreground quotes may wait for a slot. The sweep simply continues on the next tick.
  const calls66 = [];

  // Store one automatic valuation per symbol and observation date. Never create missing daily prices.
  const dailyQuoteId = (symbol, date) =>
    "daily-quote-v1:" + date + ":" + symbol;
  const quoteTime = (t) =>
    Date.parse((t?.note || "").match(/Quote time UTC: ([^ |]+)/)?.[1] || "") ||
    0;

  // Calendar history is derived from recorded transactions; absent quotes are null, not synthetic prices.

  const perfCache = new WeakMap();

  // One reporting account. Preserve the posting IDs and existing virtual lending routes.

  // Account-local allocation and average-cost trading performance, using the same ledger as Invest.

  // Lifetime gains stay cumulative even when the visible range starts after a payout.

  const gainModes58 = [
    ["total", "Total"],
    ["realized", "Realized"],
    ["unrealized", "Unrealized"],
  ];
  const gainRanges58 = [
    [7, "7D"],
    [30, "30D"],
    [90, "90D"],
    [365, "1Y"],
    ["all", "All"],
  ];

  const AXIS_RELEASE='{{release}}';
  const UX =
    window.AxisNavigation ||
    (typeof require === "function" ? require("./navigation.js") : null);

  const pages = [
    ["overview", "Dashboard"],
    ["accounts", "Accounts"],
    ["transactions", "Activity"],
    ["budget", "Budget"],
    ["more", "Settings"],
    ["planning", "Planning"],
    ["investments", "Investments"],
    ["valuations", "Asset prices"],
    ["analytics", "Reports"],
    ["plan", "Savings goals"],
    ["strategy", "Investment strategy"],
    ["cashflow", "Cash flow"],
    ["settings", "Settings"],
    ["appearance", "Appearance"],
    ["sync", "Synchronization"],
    ["exchangePage", "Import & export"],
    ["accountTools", "Account tools"],
    ["categoryTools", "Categories & rules"],
    ["review", "Reconciliation"],
    ["loans", "Loans & receivables"],
    ["backupTools", "Vault & backups"],
    ["customize", "Customize Dashboard"],
    ["accountDetail", "Account detail"],
    ["loanDetail", "Loan detail"],
    ["assetDetail", "Asset detail"],
    ["health", "Financial health"],
    ["dataHealth", "Database health"],
    ["overviewTools", "Net worth analysis"],
    ["portfolioTools", "Portfolio tools"],
  ];
  const mainPages = [
      ["overview", "Dashboard"],
      ["transactions", "Activity"],
      ["accounts", "Accounts"],
      ["investments", "Investments"],
      ["planning", "Planning"],
    ],
    iconPaths = {
      pencil: ["M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1z", "M14 6l4 4"],
      overview: ["M3 10 12 3l9 7", "M5 9v12h14V9", "M9 21v-7h6v7"],
      accounts: ["M3 6h18v14H3z", "M3 10h18", "M15 15h3"],
      transactions: ["M4 7h16l-4-4", "M20 17H4l4 4", "M20 7l-4 4", "M4 17l4-4"],
      budget: ["M11 3a9 9 0 1 0 10 10H11z", "M14 3v7h7a8 8 0 0 0-7-7z"],
      more: ["M5 12h.01", "M12 12h.01", "M19 12h.01"],
      investments: ["M3 19h18", "M4 15l6-6 4 4 6-8", "M15 5h5v5"],
      analytics: ["M4 20V10", "M10 20V4", "M16 20v-7", "M22 20H2"],
      plan: [
        "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
        "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10",
        "M12 12h.01",
      ],
      settings: [
        "M4 7h16",
        "M4 12h16",
        "M4 17h16",
        "M8 5v4",
        "M16 10v4",
        "M10 15v4",
      ],
      sync: [
        "M20 8a8 8 0 0 0-13-3L4 8",
        "M4 3v5h5",
        "M4 16a8 8 0 0 0 13 3l3-3",
        "M20 21v-5h-5",
      ],
      exchangePage: ["M12 3v13", "M5 9l7 7 7-7", "M4 17v4h16v-4"],
      accountTools: ["M3 6h18v14H3z", "M3 10h18", "M15 15h3"],
      categoryTools: ["M3 3h9l9 9-9 9-9-9z", "M7 7h.01"],
      review: ["M4 3h16v18H4z", "M8 8h8", "M8 12h8", "M8 16h5"],
      backupTools: ["M5 10h14v11H5z", "M8 10V7a4 4 0 0 1 8 0v3", "M12 14v3"],
      customize: [
        "M3 3h8v8H3z",
        "M13 3h8v5h-8z",
        "M13 10h8v11h-8z",
        "M3 13h8v8H3z",
      ],
      expense: ["M12 4v16", "M5 13l7 7 7-7"],
      income: ["M12 20V4", "M5 11l7-7 7 7"],
      add: ["M12 5v14", "M5 12h14"],
    };
  const navIcon = (key) =>
    $(
      "span",
      { className: "nav-icon", "aria-hidden": true },
      $(
        "svg",
        { viewBox: "0 0 24 24" },
        (iconPaths[key] || iconPaths.settings).map((d, i) =>
          $("path", { d, key: i }),
        ),
      ),
    );
  const ui = window.AxisComponents || require("./components.js");
  const { button, fold } = ui.controls({ $ });
  // Keep a hidden manual amount mounted so linking a goal never discards an earlier value.

  const field = (label, name, opts = {}) =>
    $(
      "label",
      { className: "field", key: name },
      $("span", null, label),
      opts.options
        ? $(
            "select",
            {
              name,
              onChange: opts.onChange,
              defaultValue: opts.value ?? opts.options[0]?.value,
              required: opts.required !== false,
            },
            opts.groupKind
              ? categorySelectOptions(opts.options, opts.groupKind, opts.data)
              : opts.options.map((o) =>
                  $(
                    "option",
                    { key: o.value ?? o, value: o.value ?? o },
                    o.label ?? o,
                  ),
                ),
          )
        : $("input", {
            name,
            type: opts.type || "text",
            defaultValue: opts.value ?? "",
            required: opts.required !== false,
            placeholder: opts.placeholder,
            min: opts.min,
            max: opts.max,
            step: opts.step,
            maxLength: opts.maxLength || 100,
            autoComplete: "off",
          }),
    );

  const num = (
    label,
    name,
    value = 0,
    min = 0,
    max = undefined,
    step = "any",
  ) => field(label, name, { type: "number", value, min, max, step });
  const card = (title, sub, ...children) =>
    $(
      "section",
      { className: "card" },
      $(
        "div",
        { className: "card-head" },
        $(
          "div",
          null,
          $("h2", null, title),
          sub && $("p", { className: "muted" }, sub),
        ),
      ),
      ...children,
    );
  const metric = (label, value, sub, cls = "") =>
    $(
      "div",
      { className: "metric" },
      $("span", { className: "eyebrow" }, label),
      $("strong", { className: cls }, value),
      $("small", null, sub),
    );

  const axisMoney = (v) => {
    let a = Math.abs(v),
      digits = a >= 1 ? 2 : 4,
      format = axis80Format({ maximumFractionDigits: digits });
    return (
      (v < 0 ? "−" : "") +
      "$" +
      (a >= 1e6
        ? format.format(a / 1e6) + "m"
        : a >= 1000
          ? format.format(a / 1000) + "k"
          : format.format(a))
    );
  };
  const chartDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  const exchangeFields = [
    "id",
    "date",
    "destinationDate",
    "type",
    "account",
    "to",
    "amount",
    "symbol",
    "units",
    "price",
    "fee",
    "category",
    "note",
  ];

  const fingerprint = (t) =>
    JSON.stringify(exchangeFields.slice(1).map((k) => t[k] ?? ""));

  // exchange preserves original IDs, category definitions and audit metadata.

  const hasExchangeChanges = (p) =>
    !!(
      p &&
      (p.added.length ||
        p.updated?.length ||
        p.newAccounts?.length ||
        p.categoryChanges ||
        p.metadataChanges ||
        p.auditChanges)
    );

  function downloadReport(headers, rows, name) {
    const cell = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    downloadText(
      [headers, ...rows].map((r) => r.map(cell).join(",")).join("\r\n"),
      name + ".csv",
      "text/csv",
    );
  }
  function downloadText(text, name, type) {
    const url = URL.createObjectURL(new Blob([text], { type })),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  // History lives in this unlocked app instance. Keep component selections and
  // disclosure paths, never DOM nodes, file contents, form values or credentials.
  function landmarks52() {
    const result = new Map(),
      seen = new Map();
    if (typeof document === "undefined") return result;
    for (const node of document.querySelectorAll(
      "main .content details, main .content [data-memory52]",
    )) {
      const parts = [];
      for (
        let el = node;
        el && !el.classList.contains("content");
        el = el.parentElement
      ) {
        if (el.tagName === "DETAILS")
          parts.unshift(el.querySelector("summary")?.textContent || "");
        else if (
          el.hasAttribute("aria-label") &&
          ["SECTION", "ARTICLE", "DIV"].includes(el.tagName)
        )
          parts.unshift(el.getAttribute("aria-label"));
      }
      const path = JSON.stringify([node.dataset.memory52 || "fold", ...parts]);
      const i = seen.get(path) || 0;
      seen.set(path, i + 1);
      result.set(path + i, node);
    }
    return result;
  }
  function capture52() {
    const map = new Map();
    for (const [k, node] of landmarks52()) {
      if (node.tagName === "DETAILS") {
        if (node.open) map.set(k, true);
      } else if (node.read52) map.set(k, node.read52());
    }
    return map;
  }
  function restore52(app, token, scroll, memory) {
    const done = new WeakSet();
    function pass(index) {
      if (app.routeToken !== token || app.alive === false) return;
      if (memory?.size) {
        for (const [k, node] of landmarks52()) {
          if (done.has(node) || !memory.has(k)) continue;
          done.add(node);
          if (node.tagName === "DETAILS") node.open = true;
          else node.restore52?.(memory.get(k));
        }
      }
      window.scrollTo(0, scroll);
      // Nested lazy sections mount after their parent's toggle.
      if (
        index < (memory?.size ? 3 : 1) &&
        typeof requestAnimationFrame === "function"
      )
        requestAnimationFrame(() => pass(index + 1));
    }
    pass(0);
  }

  class App extends R.Component {
    constructor(p) {
      super(p);
      this.state = {
        data: load(),
        page:
          p?.start27 === "join"
            ? "sync"
            : p?.start27 === "restore"
              ? "backupTools"
              : "overview",
        axis65BackupTab: p?.start27 === "restore" ? "restore" : "backup",
        activityView: axis21ActivityView(),
        accountExpanded: {},
        dashboardAccountExpanded: {},
        period: 30,
        historyFrom: "",
        historyTo: "",
        activityFrom: "",
        activityTo: "",
        activityAccount: "",
        activitySearch: "",
        activityPage: 0,
        selectedMonth: month(),
        modal: null,
        txType: "expense",
        toast: "",
        cloud: null,
        config: { url: "", key: "" },
        busy: false,
        saveStatus: "Saved",
        activityBulk: false,
        categoryPresentation: categoryPresentation(),
        v6HomeExtras: displayPrefs.homeExtras(),
      };
      if (p?.start27 === "join") this.syncDraft = { mode: "join" };
      this.file = { current: null };
      this.backStack = [];
      this.forwardStack = [];
      this.syncTimer = null;
      this.marketKey = window.FolioVault.marketPrefs?.().key || "";
      this.autoPrices = window.FolioVault.marketPrefs?.().auto !== false;
      this.lastQuoteAttempt =
        window.FolioVault.marketPrefs?.().lastAttempt || 0;
    }
    componentDidUpdate(_, prev) {
      observe49(this, prev);
      if (
        prev.page !== "overview" &&
        this.state.page === "overview" &&
        this.state.quick49 &&
        this.state.week49 !== UX.week()
      ) {
        this.setState({
          quick49: this.tally49 || this.state.quick49,
          week49: UX.week(),
          start49: 0,
        });
      }
    }
    componentDidMount() {
      this.alive = true;
      load49(this);
      this.startupNotBefore = Date.now() + 1800;
      this.syncTick = () => this.startupPrices();
      this.startupTimer = setTimeout(this.syncTick, 1800);
      this.syncTimer = setInterval(this.syncTick, 30000);
      window.addEventListener("online", this.syncTick);
      window.addEventListener("focus", this.syncTick);
      document.addEventListener("visibilitychange", this.syncTick);
    }
    componentWillUnmount() {
      this.alive = false;
      this.quoteController66?.abort();
      this.fillController66?.abort();
      this.marketKey = "";
      clearInterval(this.syncTimer);
      clearTimeout(this.startupTimer);
      clearTimeout(this.timer);
      window.removeEventListener("online", this.syncTick);
      window.removeEventListener("focus", this.syncTick);
      document.removeEventListener("visibilitychange", this.syncTick);
    }

    notify(msg) {
      this.setState({ toast: msg });
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.setState({ toast: "" }), 4500);
    }
    async save(data, options) {
      if (this.saving) throw Error("A save is in progress. Please wait.");
      data = v106Migrate(data);
      data =
        options?.forceRecovery && options?.requireUnlinked
          ? window.AxisActivityAudit.compact(data)
          : window.AxisActivityAudit.record(this.state.data, data, {
              at: new Date().toISOString(),
              makeId: () => crypto.randomUUID(),
              source: options?.auditSource || "local",
            });
      validate(data);
      this.saving = true;
      let committed = false;
      this.setState({ busy: true, saveStatus: "Saving encrypted records…" });
      try {
        await window.FolioVault.save(data, options);
        committed = true;
      } catch (err) {
        throw Error(
          "Could not save: " +
            (err.name === "QuotaExceededError"
              ? "Device storage is full."
              : err.message) +
            ". Records were not confirmed.",
        );
      } finally {
        this.saving = false;
        // React 16 renders each post-await update synchronously. Publish one
        // consistent result after the guarded write has settled.
        const result = committed
          ? { data, saveStatus: "Saved" }
          : { saveStatus: "Save failed — records not committed" };
        if (
          committed &&
          window.FolioVault.linked() &&
          !String(this.state.syncStatus || "").startsWith("Sync paused")
        )
          result.syncStatus = "Sync pending · saved on device";
        this.setState({ ...result, busy: false });
      }
    }
    change(k, arr) {
      return this.save({ ...this.state.data, [k]: arr });
    }
    routeSnapshot() {
      const z = this.state,
        keys = [
          "page",
          "panel181",
          "start49",
          "axis57Holding",
          "axis163Sort",
          "axis163Direction",
          "axis163HistoricalSort",
          "axis163HistoricalDirection",
          "view33",
          "period41",
          "incomePick182",
          "incomeYear182",
          "quarter182",
          "analysisMonth26",
          "compare41",
          "percent41",
          "trading41",
          "left41",
          "right41",
          "tool41",
          "reportPeriod",
          "axis46InsightsView",
          "date18",
          "axis63ReconcileArchived",
          "flow181",
          "incomeView82",
          "strategy82",
          "calendarEstimates74",
          "include83",
          "find85",
          "edit181",
          "restore18",
          "dashboardChart",
          "dashboardAccountExpanded",
          "accountExpanded",
          "accountSearch",
          "householdOwner",
          "detailAccount",
          "detailPeriod",
          "detailHistoryPage",
          "detailGainPeriod",
          "detailGainMode",
          "detailChartTab",
          "detailAssetTab",
          "detailAssetSort",
          "detailHoldingAccount",
          "detailHoldingSelected",
          "detailOrigin",
          "detailAnalysisMonth",
          "detailAnalysisYear",
          "detailAnalysisLevel",
          "detailAnalysisSelection",
          "assetRange",
          "assetGainMode",
          "assetChartTab",
          "loanId",
          "accountOwner",
          "showArchived",
          "period",
          "historyFrom",
          "historyTo",
          "selectedMonth",
          ...Object.keys(z).filter((k) =>
            /^(activity|perf|valuation|analytics|expenseTimeline|v6BudgetTab|budgetPeriod|intel|cashflow|autoTab|v6TrendKind|v82Timeline|v7Comparison|v7Compare|v7Attribution|planTab|reconcileAccount|axis65HealthTab|axis65BackupTab|axis65SyncTab|axis65ExchangeTab|axis45Month|axis46InsightsView|axis43GoalMonths|axis48TravelFrom|axis48TravelTo|axis48TripFilter|axis48TravelSelected|travelTile25|historyPeriod25|axis49CashOwner|axis50IncomeCategory|axis50IncomeSub|axis50ExpenseCategory|axis50ExpenseSub)/.test(
              k,
            ),
          ),
        ];
      return {
        values: Object.fromEntries([...new Set(keys)].map((k) => [k, z[k]])),
        scroll: window.scrollY || 0,
        memory: capture52(),
      };
    }
    navigateRoute(values, scroll = 0, memory = null) {
      const token = (this.routeToken = (this.routeToken || 0) + 1);
      this.replaying52 = memory !== null;
      this.setState(
        {
          ...activityDefaults,
          edit49: false,
          panel181: false,
          status18: false,
          find85: "",
          flow181: this.state.flow181 || "forecast",
          edit181: false,
          sort181: false,
          histSort181: false,
          detailAccount: "",
          detailPeriod: 30,
          detailGainPeriod: 30,
          detailGainMode: "total",
          detailChartTab: "balance",
          detailAssetTab: "holdings",
          detailAssetSort: "allocation",
          detailHoldingAccount: "",
          detailHoldingSelected: "",
          detailAnalysisMonth: "all",
          detailAnalysisYear: iso().slice(0, 4),
          detailAnalysisLevel: "category",
          detailAnalysisSelection: {},
          assetRange: 30,
          assetGainMode: "total",
          assetChartTab: "value",
          detailHistoryPage: 0,
          loanId: "",
          dashboardAccountExpanded: {},
          accountExpanded: {},
          accountSearch: "",
          ...values,
          modal: null,
          quotePreview: null,
          exportFilters: {},
          accountReview: null,
          exchangePreview: null,
        },
        () => {
          this.replaying52 = false;
          restore52(this, token, scroll, memory);
        },
      );
    }
    go(page, extra = {}) {
      if (page === "budget" && extra.v6BudgetTab === "health") page = "health";
      if (page === "cashflow" && extra.flow181 === undefined)
        extra = {
          ...extra,
          flow181: extra.cashflowCalendarDay
            ? "calendar"
            : this.state.flow181 || "forecast",
        };
      if (page === "plan" && extra.planTab === "cashflow") {
        page = "cashflow";
        extra = {
          flow181: extra.cashflowCalendarDay ? "calendar" : "forecast",
          ...extra,
        };
      }
      if (this.state.page === page && !Object.keys(extra).length) return;
      this.backStack.push(this.routeSnapshot());
      if (this.backStack.length > 100) this.backStack.shift();
      this.forwardStack = [];
      this.navigateRoute({
        page,
        ...(page === "transactions" && !Object.keys(extra).length
          ? { activityView: axis21ActivityView() }
          : {}),
        ...extra,
      });
    }
    goBack() {
      if (this.state.modal) {
        this.close();
        return;
      }
      if (!this.backStack.length) return;
      this.forwardStack.push(this.routeSnapshot());
      let prev = this.backStack.pop();
      this.navigateRoute(prev.values, prev.scroll, prev.memory);
    }
    goForward() {
      if (!this.forwardStack.length) return;
      this.backStack.push(this.routeSnapshot());
      let next = this.forwardStack.pop();
      this.navigateRoute(next.values, next.scroll, next.memory);
    }
    openAccount(a) {
      this.go("accountDetail", {
        detailAccount: a.id,
        detailPeriod: 30,
        detailHistoryPage: 0,
        detailOrigin:
          this.state.page === "investments" ||
          this.state.page === "portfolioTools"
            ? "investments"
            : this.state.page === "accounts"
              ? "accounts"
              : "overview",
      });
    }
    openActivity(a) {
      this.go("transactions", {
        ...activityDefaults,
        activityAccount: a.id,
        activityYear: "all",
        activityMonth: "all",
      });
    }

    open(kind, item = null, draft = null) {
      if (this.saving) return this.notify("Sync in progress. Try again.");
      this.setState({
        modal: { kind, item, draft },
        txType:
          item?.type === "income" && isRecovery(item.category)
            ? "reimbursement"
            : item?.type || draft?.type || "expense",
      });
    }
    close() {
      this.setState({ modal: null });
    }
  }
  // view composition. Existing ledger, import, vault and sync contracts remain intact.
  const F6 = window.FolioFinance,
    F7 = window.FolioV7;
  // Keep everyday filters focused on actual account owners; loan-only placeholders remain accessible under All owners and Loans.
  const v6OwnerOptions = (s, page, selected = "") => {
    const eligible = s.accounts.filter(
      (a) => !loanAccount(a) || ["loans", "loanDetail"].includes(page),
    );
    const owners = new Set(eligible.map(accountOwner));
    if (selected) owners.add(selected);
    return ["", ...[...owners].filter(Boolean).sort()];
  };
  const v6Owner = (z) =>
    [
      "budget",
      "analytics",
      "health",
      "plan",
      "review",
      "accountTools",
      "categoryTools",
      "dataHealth",
    ].includes(z.page)
      ? ""
      : z.householdOwner || "";
  const v6OwnerMatch = (a, z) => !v6Owner(z) || accountOwner(a) === v6Owner(z);
  const v6Rows = (s, z) => {
    if (!v6Owner(z)) return s.transactions;
    const ids = new Set(
      s.accounts.filter((a) => v6OwnerMatch(a, z)).map((a) => a.id),
    );
    return s.transactions.filter((t) => ids.has(t.account));
  };
  const v6Sign = (v) => (v > 0 ? "+" : "") + usd(v);
  const v6Row = (title, subtitle, value, action, icon) =>
    $(
      "button",
      { type: "button", className: "v6-row", onClick: action },
      icon && navIcon(icon),
      $(
        "span",
        { className: "v6-row-main" },
        $("b", null, title),
        subtitle && $("small", null, subtitle),
      ),
      $("span", { className: "v6-row-value" }, value),
      $("span", { "aria-hidden": true, className: "v6-chevron" }, "›"),
    );
  const v6Scope = (s, z) =>
    new Set(s.accounts.filter((a) => v6OwnerMatch(a, z)).map((a) => a.id));
  const v6HistoryCache = new WeakMap();

  // attribute income to its economic source, independently of its posting account.
  const v102LendingPrefix = "view:coinbase-lending:",
    v102Kinds = new Set(["interest", "dividend", "staking", "lending"]),
    v102Fields = [
      "earningsSourceAccount",
      "earningsKind",
      "earningsAttribution",
    ];
  const v102Parent = (x) =>
    typeof x === "string" && x.startsWith(v102LendingPrefix)
      ? x.slice(v102LendingPrefix.length)
      : x;
  const v102Strip = (t) => {
    const x = { ...t };
    for (const k of v102Fields) delete x[k];
    return x;
  };
  const v102Meta = (t) =>
    Object.fromEntries(
      v102Fields.filter((k) => t[k] !== undefined).map((k) => [k, t[k]]),
    );

  // adds compact read-only sections to existing screens; no navigation or vault migration.
  const v7API = {
    reportingCash: combinedBalances341,
    marketHolding: (h) => !isYield40(h.symbol),
    priceObservation: observation34,
    ledger,
    breakdown,
    chronological,
    reviewed,
    duplicates: F6.duplicates,
  };
  // Separate bounded view caches, never serialized or used by validation, import or sync.
  const axis80ViewCache = new WeakMap();

  const v7Line = (label, value) =>
    $(
      "div",
      { className: "cash-row" },
      $("span", null, label),
      $("b", null, value),
    );

  // reuse existing compact transaction row style
  const v7Row = v6Row;

  // compact first-level screens; optional legacy tools keep their existing functionality.

  function v8PeriodComparison(s, end = iso()) {
    const accounts = portfolioAccounts(s),
      one = performanceData(s, 1, end),
      week = performanceData(s, 7, end),
      drows = lendingPerformanceRows(s, one.rows),
      wrows = lendingPerformanceRows(s, week.rows),
      l = totals29(s, lendingView(s, ledger(s, end)));
    // Index each period once. Income-only rows never count as positions.
    function byAccount(rows) {
      const groups = new Map();
      for (const r of rows)
        if (r.position) {
          if (!groups.has(r.account)) groups.set(r.account, []);
          groups.get(r.account).push(r);
        }
      return groups;
    }
    const daily = byAccount(drows),
      weekly = byAccount(wrows);
    const summarize = (rows, id, cutoff) => {
      const positions = rows.get(id) || [];
      const priced = positions.filter((r) => !r.stale && !r.openingStale);
      return {
        gain: priced.length
          ? money(priced.reduce((n, r) => n + r.values.at(-1) - r.income, 0))
          : null,
        has: priced.length > 0,
        carried: priced.length < positions.length,
        included: priced.length,
        count: positions.length,
        missingCurrent: positions.filter((r) => r.stale).map((r) => r.symbol),
        missingOpening: positions
          .filter((r) => r.openingStale)
          .map((r) => r.symbol),
        quotes: positions
          .filter((r) => r.stale || r.openingStale)
          .map((r) => ({
            symbol: r.symbol,
            last: r.lastPrice,
            opening: r.openingQuote,
            missing: !!r.openingStale,
            stale: r.stale,
          })),
        earlier: [
          ...new Set(
            priced.map((r) => r.openingQuote).filter((d) => d && d < cutoff),
          ),
        ].sort(),
      };
    };
    return accounts.map((a) => ({
      a,
      value: l.balances[a.id] || 0,
      daily: summarize(daily, a.id, one.dates[0]),
      weekly: summarize(weekly, a.id, week.dates[0]),
    }));
  }

  // Retain original account editor/activity content, but put it behind optional folds.
  // one chart viewport per detail page, with a shared time range.

  // metadata-driven approved category taxonomy. No change to the cash/trade ledger.

  const v82MetaCache = new WeakMap();

  // direct dashboard, activity list, and transaction detail. Advanced screens remain intact.

  // optional signed balance distribution, using the same display ledger as account rows.

  // Area-preserving binary treemap, splitting the longest side near half its weight.
  // Coordinates are normalized to a 100 × 70 layout; every nonzero account gets a tile.

  const v89LoanFilter = "view:all-loans";

  // classify Activity by the approved hierarchy, not the sign of cash movement.

  const v109ContextCache = new WeakMap();

  // Index both posting months. The existing account and date filters decide
  // which leg belongs in a given view, including delayed and lending transfers.

  // Activity-only category map. Use the same filtered rows as Activity,
  // except for category/subcategory selection, so the full context stays visible.

  // Share the Activity date fields with List. Chart navigation never changes a saved record.
  const levels59 = [
    ["type", "Type"],
    ["category", "Category"],
    ["subcategory", "Subcategory"],
  ];
  const parentCount59 = (level) =>
    Math.max(
      0,
      levels59.findIndex(([key]) => key === level),
    );
  const periods59 = [
    ["week", "Week"],
    ["month", "Month"],
    ["year", "Year"],
    ["all", "All"],
    ["custom", "Custom"],
  ];

  // A loan already in progress needs an opening principal, never a fictitious bank deposit.
  // OnePay contributions instead track the refundable net amount in restricted savings.
  const loanOps54 = {
    repay: "Repayment made",
    received: "Repayment received",
    borrowed: "Money borrowed",
    lent: "Money lent",
    builder: "OnePay Credit Builder payment",
    balancePayment: "Payment from Credit Builder balance",
    release: "Credit Builder savings returned",
  };
  const builder54 = (a) =>
    !!a &&
    (a.creditBuilder54 === true || /credit[ -]?builder/i.test(a.name)) &&
    !loanAccount(a) &&
    !debt(a.type);
  const active54 = (a) =>
    !!a && !a.archived && !a.closed && owned40(accountOwner(a));
  const builderAccount54 = (a) =>
    builder54(a) &&
    active54(a) &&
    !a.virtualLending &&
    ["Savings", "HYSA", "Other", "Cash", "Checking"].includes(a.type);
  const builderSavings54 = (a) => builderAccount54(a) && !cashChoice27(a);
  const bank54 = (a, builder) =>
    active54(a) &&
    !a.virtualLending &&
    !loanAccount(a) &&
    (!builder ||
      (!builder54(a) &&
        !debt(a.type) &&
        ["Savings", "HYSA", "Cash", "Checking"].includes(a.type)));
  const loanMatches54 = (a, borrow) =>
    active54(a) &&
    loanAccount(a) &&
    a.name.startsWith(borrow ? "Loan payable" : "Loan receivable");
  // A historic one-account debit is different from a bank contribution. Allow
  // this path only on Credit Builder accounts with an actual prior principal debit.

  // financial classification is independent of the ledger operation.

  // Guarded V5 -> V6 migration; no change to IDs, financial values, or accounts.

  // Transaction entry uses the same account display names and group rules as Accounts.
  // Show the brokerage once, while posting to the correct ledger for this operation.

  // read-only recent entry shortcuts and an explicit possible-duplicate check.

  // transaction shortcuts: named encrypted device-local templates, never ledger entries.

  // Reuse dependent selectors in split and bulk edits. No implicit subcategory guesses.

  // V7.0 classification and account organization. Existing ledger and Dashboard render unchanged.

  // The subledger uses the original posting IDs. Keep exact source decimals apart
  // from cent-denominated cash postings and never credit a conversion twice.

  // A transactions export is not a backup. Apply only reviewed lending fields
  // against matching originals, never replace vault preferences or unrelated rows.

  // exact V7.1 travel migration and optional reports; no Dashboard changes.

  // account-local gross income/expense analysis and shared page history.

  // non-destructive earnings attribution and single-entry events.
  const v106Extra = [
    "earningsSourceAsset",
    "linkedEventId",
    "earningsEventRole",
    "earningsEventMode",
  ];
  const v106Meta = (t) =>
    Object.fromEntries(
      v106Extra.filter((k) => t[k] !== undefined).map((k) => [k, t[k]]),
    );

  const dividendLabel57 = "Dividends included";

  // Asset entry policy: purchases may introduce symbols; disposals require recorded units.

  // Purchases accept either statement cash (fee included) or an execution price.
  // Only the existing units, price, net trade amount and fee go into the ledger.

  // One user-facing account may have a settlement account, a legacy vault, and
  // several products. Resolve the posting IDs here, never from form destinations.

  // Keep the earning at its original settlement account. All subsequent legs
  // belong to the same event, including partial distributions and deductions.

  const clearMove67 = { moveTo: "", portion: "", sent: "", arrival: "" };
  const clearCosts67 = {
    withheld: "",
    charge: "",
    chargePath: "",
    withholdingPath: "",
  };

  // Compatibility editor for older cross-account, partial and in-kind receipts.

  const {
    v110ChartFormat,
    v110SetChartFormat,
    axis164PieLines,
    axis164PieName,
    axis164PieCaption,
    v110Chart,
  } = ui.distribution({
    $, usd, colors, v81Children,
    storage: () => ({
      getItem: displayPrefs.preference,
      setItem: displayPrefs.savePreference,
    }),
  });

  // presentation preferences and explicit account lifecycle metadata.
  const v111LiabilityColors = [
    "#914c50",
    "#a96160",
    "#b57466",
    "#936c83",
    "#aa8271",
    "#876b68",
    "#846d91",
    "#777e88",
  ];

  const assetPalette = [
    "#5058B4",
    "#376A88",
    "#397457",
    "#785A90",
    "#92662D",
    "#875156",
    "#3B6972",
    "#617544",
    "#815C45",
    "#625997",
    "#536B87",
    "#286A69",
    "#885773",
  ];

  const v111Prefs = { period: "year", hideZero: false };

  // restore V10.1 earnings + trading P/L semantics; use a common period cutoff.

  const v111QuoteCache = new WeakMap();

  // Recovery and diagnostics are deliberately outside the Dashboard.

  // one canonical location for each tool; retain all existing routes.
  // separate everyday financial decisions from workspace administration.

  // deterministic, local-only insights. No recommendations change ledger data.

  // read-only intelligence over the existing ledger and classifications.
  const axis12FmtRate = (x) => (x === null ? "—" : x.toFixed(1) + "%");

  // A calendar selection and the visible history are deliberately separate.
  // Scope and day are part of the cache key. v7Cached is bounded per data revision.

  const trendMetrics47 = [
    ["income", "Income"],
    ["expense", "Net expenses"],
    ["savings", "Net savings"],
    ["rate", "Savings rate"],
  ];

  const trendLabel47 = (r) =>
    /^\d{4}-\d\d$/.test(r.key)
      ? fmt181(r.from, { month: "short", year: "numeric" })
      : r.key.replace(/^(\d{4}) (Q\d)$/, "$2 $1");
  const span47 = (r) =>
    fmt181(
      r.from,
      r.from.slice(0, 4) === r.to.slice(0, 4)
        ? { month: "short", day: "numeric" }
        : { month: "short", day: "numeric", year: "numeric" },
    ) +
    " – " +
    fmt181(r.to, { month: "short", day: "numeric", year: "numeric" });
  const trendValue47 = (kind, x) =>
    kind === "rate" ? axis12FmtRate(x) : usd(x);

  const detail47 = (title, content) =>
    $(TrendDetail47, { key: title, title, content });

  // budget presentation and cash-health summaries (no ledger migration).
  const warningRatio34 = 0.9;

  // distinguish recorded lending positions from settled cash.

  // investment-account boundary, separate from Dashboard growth.

  // A report-only flag keeps settlement cash in performance. Existing flow logic
  // treats purchases and redemptions across the lending boundary as transfers.

  const axis13Pct = (v) => (Number.isFinite(v) ? rate341(v * 100, true) : "—");

  const date341 = (d) =>
    /^\d{4}-\d{2}-\d{2}$/.test(d)
      ? fmt181(d, { month: "short", day: "numeric", year: "numeric" })
      : d;

  // Keep saved routes and deep links compatible with earlier releases.

  // planning records live in the encrypted vault, never in the transaction list.

  // One cash balance per reporting account. Keep posting IDs intact for audit.

  // Forecast, calendar and management use the same cash IDs. Only editing
  // uses the original record. A missing account stays visible in All accounts.

  // calendar and review-only automation, no new persistent schema.

  // Draw actual signed cash flows around zero. Refunds may exceed gross expenses.

  // Checklist and database health previously ran independent searches. Keep both
  // matchers and present each set once. Import and statement warnings stay independent.

  const days21 = (a, b) =>
    Math.round((Date.parse(a) - Date.parse(b)) / 86400000);

  // Activity calendar is a read-only projection of the existing filtered activity list.

  // One magnitude scale for both signs within the visible, filtered month.

  // audit: diagnostics only; never repair, overwrite, or publish financial records.

  // explicit cloud encoding upgrade; local vault and backups remain compatible.

  // read-only strategy, scenario modelling and review automation.

  const riskCache341 = new WeakMap();

  // financial independence projection. Scenario only; no ledger writes.
  const axis130Example = Object.freeze({
    start: 25000,
    monthly: 1500,
    spending: 3000,
    rate: 7,
    inflation: 2.5,
    years: 20,
  });

  // Keep one scroll position per card. A horizontal gesture commits one step,
  // while native vertical scrolling and form controls keep their usual behavior.

  // meaningful chart labels and single-source compact insight drilldowns.
  // calendar quarters and metadata-only trip management.

  // one selectable budget legend, with on-demand category details.

  const axis42Levels = {
    focused: { label: "Focused", budget: 1, change: 100, unusual: 100 },
    balanced: {
      label: "Balanced",
      budget: warningRatio34,
      change: 50,
      unusual: 0,
    },
    detailed: { label: "Detailed", budget: 0.8, change: 25, unusual: 0 },
  };

  // read-only goal scenarios. No goal schema changes.
  // compact completed-month review; only classified recorded activity.

  const axis111Tasks = [
    [
      "reconcile",
      "Reconcile all active accounts",
      "review",
      { autoTab: "balance" },
    ],
    [
      "prices",
      "Update investment prices",
      "valuations",
      { valuationCoverage: "scoped", valuationCoverageAccount: "" },
    ],
    [
      "reimburse",
      "Review pending reimbursements",
      "review",
      { autoTab: "suggestions" },
    ],
    ["budget", "Review budget performance", "budget", {}],
    [
      "plan",
      "Confirm next month’s planned expenses",
      "cashflow",
      { cashflowHorizon: 30, cashflowAccount: "" },
    ],
  ];

  // classify existing income once, using the performance report's source rules.

  // sort the existing read-only asset metrics, never the allocation geometry or ledger.

  /* V6.0 — read-only financial intelligence extensions. */

  // scenario assumptions are view state only; confirmed schedule values remain untouched.

  const axis63Missing = "Missing category",
    axis65MissingSub = "Missing subcategory";

  // A path is always within one accounting type. An empty parent means top level.
  const editable56 = (type, c) =>
    ["Expense", "Income"].includes(type) &&
    !(type === "Income" && c === "Investments");
  const label56 = (x) => x.category + (x.sub ? " / " + x.sub : "");

  // Translate an exact path. For a parent rename, keep each original detail.

  // The encrypted preference slots are local only. Undo rewrites just the rows
  // still matching this edit. Never overwrite a template the user changed later.

  const axis66BackupLimit = 100000000;

  // device-local encrypted preferences and explicit, revision-bound sync review.

  window.FolioApp = App;
  window.FolioDemo = demo;
  window.FolioEmpty = empty;
  // retain existing vault trades and ordinary cash-transfer rows. The optional
  // deterministic route ID links the two without a schema migration or custom account ID.
  const axis87RoutePrefix = "axis87-lending-route:";

  // conservative household spending headroom. No changes to ledger or saved plans.

  // a read-only household briefing. Existing detail views remain canonical.

  // reviewed transaction operations. Reuse ordinary ledger records and classifications.

  // annual recorded investment activity for statement comparison, not a tax calculation.

  const axis140TaxKinds = [
    ["interest", "Interest"],
    ["dividend", "Dividends"],
    ["staking", "Staking rewards"],
    ["lending", "Lending rewards"],
    ["other", "Other investment income"],
  ];

  // The manual range preview and the automatic sweep share the completed-day cutoff.
  const axis160Today = () =>
    [
      iso(),
      new Date().toISOString().slice(0, 10),
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/New_York",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    ]
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort()[0];

  const months18 =
    "January February March April May June July August September October November December".split(
      " ",
    );
  // screen components. Drafts belong to the view, never the ledger.
  const A18 =
    window.Axis18 ||
    (typeof require === "function" ? require("./axis18.js") : null);

  const hint18 = (t) => $("small", { className: "fine" }, t),
    stack18 = (...kids) => $("div", { className: "stack a18" }, ...kids);

  // Reserve outstanding card debt once, after scheduled card transfers from this scope.

  const summary24 = [
    "Available to spend",
    "Monthly savings",
    "Upcoming payments",
    "Investment performance",
    "Financial runway",
  ];

  const homeOptions23 = [
    ["budget", "Monthly budget"],
    ["balances", "Account balances"],
    ["summary", "Financial summary"],
    ["distribution", "Distribution"],
  ];

  // Only explicit screen changes contribute to the tally. No account, search,
  // amount, transaction, scroll position or other route state goes to storage.



  // Cash and reinvested income, counted once by source. Principal and trading proceeds stay out.
  const sources182 = [
    ["hysa", "HYSA interest", "#267EA1"],
    ["interest", "Other interest", "#7987C5"],
    ["dividend", "Dividends", "#16816C"],
    ["staking", "Staking", "#9965AE"],
    ["lending", "Lending", "#C6882B"],
    ["promo", "Bonuses & promotions", "#C35C76"],
    ["other", "Other investment income", "#78818A"],
  ];
  const incomeTabs182 = [
    ["month", "Month"],
    ["quarter", "Quarter"],
    ["year", "Year"],
    ["all", "All"],
  ];

  // One replay for all month ends. Use the same cash eligibility and
  // expense baseline for each point so a change in scope cannot mimic growth.

  function metric18(x, mode) {
    if (mode === "weight") return x.weight;
    if (x.isCash) return null;
    if (mode === "total") return x.total;
    if (mode === "lifetime") return x.lifetimeRate;
    if (mode === "return")
      return x.basis > 0 ? (100 * x.unrealized) / x.basis : null;
    if (mode === "income")
      return Object.values(x.income || {}).reduce((a, b) => a + b, 0);
    if (mode === "drift") return x.drift;
  }

  function range18(z, key) {
    if (
      !z.activityFrom &&
      !z.activityTo &&
      z.activityMonth !== "all" &&
      z.activityYear !== "all"
    )
      return null;
    return {
      key,
      range: {
        activityYear: z.activityYear,
        activityMonth: z.activityMonth,
        activityFrom: z.activityFrom,
        activityTo: z.activityTo,
        activityChartPeriod: z.activityChartPeriod,
      },
    };
  }

  // Compact cards for the mobile roadmap. All amounts are computed from the active view.
  const deck = (...c) => $("div", { className: "deck181" }, ...c);
  const box = (title, ...c) =>
    $("section", { className: "box181" }, title && $("h2", null, title), ...c);
  const hero = (...c) => $("section", { className: "box181 hero181" }, ...c);
  const sub = (t) => $("small", { className: "sub181" }, t),
    big181 = (label, value, detail) =>
      $(
        "div",
        { className: "big181" },
        $("span", null, label),
        $("strong", null, value),
        detail && sub(detail),
      );
  const pair = (a, b, cls = "") =>
    $(
      "div",
      { className: "pair181 " + cls },
      $("span", null, a),
      $("b", null, b),
    );
  const note = (t) => $("div", { className: "note181" }, t);
  const color181 = (n) => (n > 0 ? "positive" : n < 0 ? "negative" : "");
  const amt181 = (x, sign = false) =>
    Number.isFinite(x) ? (sign ? v6Sign(x) : usd(x)) : "—";

  const dot181 = (c, label) =>
    $(
      "span",
      null,
      $("i", { className: "dot181", style: { background: c } }),
      label,
    );

  const periods181 = [
    ["month", "Month"],
    ["quarter", "Quarter"],
    ["year", "YTD"],
    ["all", "All"],
  ];
  const fmt181 = (date, opts = { month: "short", day: "numeric" }) =>
    new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
      timeZone: "UTC",
      ...opts,
    });

  const metrics181 = {
    value: "Current value",
    weight: "Portfolio allocation",
    day: "Daily gain/loss ($)",
    percent: "Daily change (%)",
    total: "Lifetime gain/loss ($)",
    lifetime: "Total return on purchases (%)",
    return: "Open position return (%)",
    income: "Passive income YTD",
    drift: "Distance from target",
  };

  // Build a fresh draft using only fields accepted by the destination editor.
  // Linked earnings are repeated as a whole, never as one side of a posting.

  const loanRoute54 = {
    "Money Lent": "lent",
    "Money Borrowed": "borrowed",
    "Repayment Received": "received",
    "Repayment Made": "repay",
  };

  const statusLabels182 = {
    local: "Saved on this device · sync off",
    ok: "Saved and synced",
    wait: "Saving, syncing or waiting to sync",
    error: "Save or sync needs attention",
  };

  // Use the same spending and reimbursement rules as Budget, including older category groups.

  // Only the configured Chicago minute is eligible. Never catch up on launch.
  const clock183 = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  // Screenshot import. Images and extracted text live only in the open review.
  // Import drafts are local. Resolve assets against the selected investment account only.
  const earning67 = (k) => k === "dividend" || k === "staking";

  // Use only paths in this ledger. Avoid guessing between similarly named categories.

  const shotKinds20 = [
    ["buy", "Buy"],
    ["sell", "Sell"],
    ["dividend", "Dividend"],
    ["staking", "Staking reward"],
    ["expense", "Expense"],
    ["income", "Income"],
    ["refund", "Reimbursement"],
    ["out", "Transfer out"],
    ["in", "Transfer in"],
  ];
  const norm20 = (x) =>
    String(x || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();

  // Some bank layouts put descriptions and values in separate OCR blocks.
  // Join only non-overlapping columns sharing a baseline, retaining the lower confidence.

  const unposted48 = (text) =>
    /\b(?:pending|processing|declined|void(?:ed)?|cancell?ed|reversed)\b/i.test(
      text,
    );

  // Scoped to an immutable ledger revision. Never keep OCR input in this index.

  // Strip payment processor text and long authorization IDs, preserving store numbers.

  // Integer cents keep the $2 and 2% boundaries identical in both directions.

  // Convert common USD bank CSV layouts to editable drafts. Never trust supplied account IDs.

  // Propose pairs only. Review remains explicit, including both source lines.

  const pick20 = (label, value, items, change) =>
    $(
      "label",
      { className: "field" },
      $("span", null, label),
      $(
        "select",
        { "aria-label": label, value, onChange: (e) => change(e.target.value) },
        ...items.map(([v, l]) => $("option", { key: v, value: v }, l)),
      ),
    );
  const input20 = (label, type, value, change, extra = {}) =>
    $(
      "label",
      { className: "field" },
      $("span", null, label),
      $("input", {
        type,
        value,
        onChange: (e) => change(e.target.value),
        ...extra,
      }),
    );

  // Household and account capabilities. These are optional for pre-V40 records.
  const owned40 = (name) =>
    typeof name === "string" && !!name.trim() && name !== "Unassigned";

  const presets40 = {
    "Standard bank": ["Checking", "cash"],
    Savings: ["HYSA", "cash", "interest"],
    Brokerage: ["Brokerage", "cash", "market"],
    "Crypto exchange": ["Crypto", "cash", "market", "staking", "lending"],
    Coinbase: ["Crypto", "cash", "market", "staking", "lending"],
    Retirement: ["IRA", "market"],
    "Lending platform": ["Other", "cash", "lending"],
    Custom: ["Other", "cash"],
  };

  // New lending positions use unique ledger symbols and ordinary priced units.
  // Preserve the original posting IDs and the dedicated historical USDC reader.
  const productSymbol40 = (x) =>
    typeof x === "string" && /^AXL[0-9A-Z]{16}$/.test(x);
  const isYield40 = (x) => x === lendingSymbol || productSymbol40(x);

  // Period reports share one scope, flow classification and valuation engine across screens.
  const periods41 = [
    ["1", "1D"],
    ["7", "7D"],
    ["30", "30D"],
    ["90", "90D"],
    ["year", "YTD"],
    ["365", "1Y"],
    ["all", "All"],
  ];
  const label41 = (k) =>
    ({ custom: "Custom", calendar: "Calendar" })[k] ||
    periods41.find(([key]) => key === k)?.[1] ||
    "YTD";

  // Investment reporting shares the same inclusive range across tabs. A saved
  // rolling window stays relative to today. Calendar dates are session-only.

  const trade69 = (k) => k === "buy" || k === "sell";

  const headers69 = [
    "Date",
    "Description",
    "Amount",
    "Debit",
    "Credit",
    "Transaction Type",
    "Symbol",
    "Quantity",
    "Fees",
    "Currency",
    "Status",
    "Category",
    "Subcategory",
  ];

  // Wire domain modules once, after all application adapters are available.
  const {
    isDistribution65,
    incomeRows57,
    payouts57,
    assetResult57,
    payout67,
    incomeRecords182: buildIncome87,
  } = (window.AxisEarnings || require("./earnings.js"))({
    money,
    usd,
    iso,
    derived341,
    v102Context,
    axis20Ordered,
    v102Effective,
    validPostingDate,
    destinations67,
    posting331,
    axis80Format,
    v6OwnerMatch,
    axis44Income,
    v90Hierarchy,
    v90Activity,
    catName,
    sources182,
    receipt19,
  });
  const {
    axis163DailyPct,
    axis163SortAssets,
    assetBook65,
    assetReport65,
    performancePath65,
    risk65,
  } = (window.AxisPerformance || require("./performance.js"))({
    money,
    metric18,
    scope29,
    derived341,
    isYield40,
    axis20Ordered,
    posKey,
    axis13Observation,
    incomeRows57,
    isDistribution65,
    axis44Income,
    dayShift,
    investmentSnapshots341,
  });
  const { earningsIntent77, earningPhrase75, phrase68 } = (
    window.AxisEntry || require("./entry.js")
  )({
    iso,
    usd,
    norm20,
    date20,
    validPostingDate,
    earningKinds40,
    sources412,
    assets412,
    source412,
    destinations67,
    earning67,
    clearMove67,
    clearCosts67,
    active54,
    loanAccount,
    v6OwnerMatch,
    posting331,
    history68,
    merchant26,
    category67,
    options20,
  });
  const {
    ended78,
    preview83,
    expected74,
    median70,
    cadence70,
    outlook70,
    daily73,
  } = (window.AxisForecasts || require("./forecasts.js"))({
    iso,
    dayShift,
    days21,
    money,
    ledger,
    isYield40,
    axis96LedgerSeries,
    norm20,
    liquidity341,
  });
  const { statement69, reconcile69, review69, inferTrade69 } = (
    window.AxisImports || require("./imports.js")
  )({ accounts20, norm20, money, earning67, trade69, options20, flagged27 });
  const { info79, Find80, searchable80, tabs181 } = ui({ R, $, button, sub });

  /* AXIS_FACTORY_BINDINGS */
  window.FolioLedgerTest = {
    displayQuantity,
    preview83,
    ended78,
    earningPhrase75,
    expected74,
    daily73,
    patterns72,
    issues71,
    outlook70,
    contributions70,
    cadence70,
    statement69,
    reconcile69,
    postTrade69,
    review69,
    phrase68,
    payout67,
    method67,
    group67,
    matches67,
    ungroup67,
    frequent67,
    fetchQuote,
    matched65,
    targetAssets65,
    window65,
    report65,
    assetBook65,
    assetReport65,
    performancePath65,
    comparison65,
    risk65,
    incomeScope65,
    axis79AllocationView,
    v103AccountAnalysis,
    travelMap27,
    chartGroups59,
    chartDates59,
    chartPeriod59,
    v111Pref,
    v111SetPref,
    editCategory56,
    preferences56,
    travel56,
    purchase55,
    purchaseAssets55,
    purchaseNumbers55,
    principal54,
    duplicateGroups54,
    changeDuplicate54,
    repeat54,
    trendModel47,
    sources412,
    earnings412,
    draft412,
    assets412,
    result41,
    timeline41,
    section41,
    productYield41,
    earningKinds40,
    household40,
    post40,
    balance40,
    products40,
    addProduct40,
    features40,
    configure40,
    forecastHistory35,
    duration35,
    investmentView35,
    budgetPct341,
    rate341,
    priceChange341,
    date341,
    liquidity341,
    combinedBalances341,
    v7API,
    importAccounts34,
    budgetStatus34,
    marketSnapshot34,
    coverage27,
    planningCash34,
    reward332,
    holdings33,
    growth33,
    defaults183,
    posting331,
    v105AccountGroups,
    indicators32,
    spendingIssue32,
    tileBox22,
    budgetGuide31,
    savingsChange31,
    history295,
    coinbase29,
    slide181,
    managed294,
    groups29,
    totals29,
    trading27,
    overdue27,
    flagged27,
    classify27,
    targetKey26,
    targetsFor26,
    analysisDates26,
    scheduleList26,
    merchant26,
    cashRows25,
    visibleCards24,
    unpaidCards23,
    safeCash23,
    spending24,
    homeLayout23,
    accountOverlap23,
    yield23,
    savingsYield23,
    orderedAccounts22,
    monthlyCash22,
    similar21,
    lines21,
    statementReview21,
    csv28,
    pdfRows28,
    pdfLines28,
    parse20,
    prepare20,
    suggest20,
    duplicates20,
    balanceDot192,
    accountViews192,
    savings191,
    lending19,
    preview19,
    batch183,
    lend183,
    slot183,
    incomeRecords182,
    incomeRange182,
    incomeSeries182,
    budgetSeries182,
    statusKind182,
    axis164PieLines,
    axis164PieName,
    axis164PieCaption,
    v110Chart,
    axis140TaxYear,
    axis140TaxScope,
    axis140TaxComparison,
    axis140MarkRevision,
    axis140ComputeActivityRows,
    axis130Projection,
    axis130RecordedInputs,
    axis120Split,
    axis120Bulk,
    axis120Import,
    axis120Reimbursements,
    axis120MarkExpected,
    axis120SubscriptionHistory,
    axis120MatchChange,
    axis120ScheduleFingerprint,
    axis111MonthlyReport,
    axis111ChecklistChange,
    axis110CashBase,
    axis110Spend,
    axis110Wealth,
    axis96LedgerSeries,
    axis95TemplateValid,
    axis95ChangeTemplates,
    axis95DescriptionSuggestion,
    axis95TransferMatches,
    axis95RecentChoices,
    axis95Duplicate,
    axis93ReturnParts,
    axis92LendingLiquidity,
    axis91ForecastScenario,
    axis90Brief,
    axis87SaveLending,
    axis87Draft,
    axis87Route,
    axis87RouteTrade,
    AXIS_RELEASE,
    axis80DashboardModel,
    axis80DistributionDetails,
    axis80BalanceSlide,
    axis80Snapshot,
    axis80Memo,
    historyCompute,
    history,
    v6NetHistory,
    axis79Tab,
    axis79ScopeId,
    axis79Items,
    axis79AssetCards,
    axis163SortAssets,
    axis163DailyPct,
    axis79AssetSlide,
    Axis79Carousel,
    Axis58Carousel,
    v88DistributionMap,
    axis78ImportAudit,
    axis78ReimbursementRows,
    axis78LinkReimbursement,
    axis77DuplicateDraft,
    axis77BudgetHistory,
    axis77EssentialSummary,
    axis77InvestmentBridge,
    axis65DeleteSubcategory,
    axis65MissingClassification,
    axis64Rename,
    axis64IdentityFields,
    axis64StatementLabel,
    axis63CategoryChange,
    axis63MissingRows,
    axis62EarningAssets,
    axis81SaleAssets,
    axis81TargetAssets,
    axis81RequireExisting,
    axis81TradeField,
    axis60BudgetPace,
    axis60Rebalance,
    axis60Overlap,
    axis51BudgetItems,
    axis50CategorySeries,
    axis50Color,
    Axis50Ring,
    axis48PeriodKey,
    axis48PeriodRange,
    axis48TravelRows,
    axis48AssignTrip,
    axis45MonthlySummary,
    axis43GoalRows,
    axis44Income,
    axis42Level,
    axis42Levels,
    axis41MonthProgress,
    axis41Signals,
    axis40ActivityTotals,
    axis40AccountMatches,
    axis40FilterCaption,
    axis34QuoteOutcomes,
    axis34PriceHeader,
    axis32AssetCards,
    axis32SortAssets,
    axis32Legend,
    axis32AccountInvestments,
    Axis32Carousel,
    axis31Validation,
    axis30ReportConsistency,
    axis25BarChart,
    axis25Lines,
    axis23Risk,
    axis24Simulate,
    axis24CashScenario,
    axis25ScheduleReview,
    axis22Insights,
    axis20Audit,
    axis20Ordered,
    axis20Transfers,
    axis151Month,
    axis151ActivityCalendar,
    axis15ReviewRows,
    axis15Suggestions,
    axis15Apply,
    axis15Duplicates,
    axis15StatementLedger,
    axis14Eligible,
    axis14Scope,
    axis14Projection,
    axis14Candidates,
    axis13Scope,
    axis13Range,
    axis13Flows,
    axis13Snapshots,
    axis13Report,
    axis121BudgetRange,
    axis121BudgetSummary,
    axis121HealthSummary,
    axis12Periods,
    axis12Rate,
    axis12WealthParts,
    axis12ComparableRanges,
    v113DashboardReturns,
    v111Growth,
    v111Status,
    v111AccountStatus,
    v111Reconcile,
    v111AssetColor,
    v111QuoteInfo,
    v109EarningsSource,
    v109ActivityAccountMatch,
    v89AccountLabel,
    v107Purpose,
    v107Owner,
    v107RecordOptions,
    v107EarningKind,
    v107EarningSub,
    v106Migrate,
    v106Event,
    v106EventDraft,
    v106AssetPerformance,
    v106SameFullExport,
    v105FundPurchase,
    v103AccountRows,
    v102Migrate,
    v102Context,
    v102Effective,
    v102Rewards,
    v101AccountGrowth,
    v93Migration,
    v93ExpenseReport,
    v93PeriodTotals,
    v93TripTotals,
    v93SavingsReport,
    v92LendingMovement,
    v92Fingerprint,
    v92Enabled,
    v92LendingSummary,
    v92Migration,
    v91ActivityDistribution,
    v91MovementValue,
    v90Activity,
    v90Valid,
    v90Match,
    v90Categories,
    v90Subs,
    v90Hierarchy,
    v90Record,
    v891OrdinaryCategories,
    v891EditorOptions,
    v891ActivityCategories,
    v89QuickMatch,
    v89LoanFilter,
    v89IsLoan,
    v89Category,
    v89Subcategory,
    v89AccountOptions,
    v89Description,
    v89PostingDate,
    v89Amount,
    v88Treemap,
    v86Distribution,
    v6OwnerOptions,
    v83Cumulative,
    v83DateRange,
    v83ActivityRows,
    v82Hierarchy,
    v82Subcategory,
    v82SubOptions,
    v82CategoryTotals,
    v82RecordEdit,
    v82CheckMigration,
    v8PeriodComparison,
    v8AssetHistory,
    accountGainHistory,
    accountInvestmentSummary,
    receiptDate,
    accountPostingDate,
    dateMatches,
    ledgerTotal,
    scopedTransit,
    deleteCategory,
    normalizedBudgets,
    refineBroadCategory,
    budgetSpending,
    effectiveBudgets,
    categoryList,
    monthlyExpenseHistory,
    monthlyExpenseValue,
    isClassifiedExpense,
    categoryGroup,
    categoryItems,
    groupCategoryItems,
    groupedCategoryMatch,
    incomeCategoryMatch,
    loanDisplayTitle,
    budgetCategoryMatch,
    budgetDateRange,
    deleteTransactionRecords,
    balanceCorrectionPreview,
    clearPortfolioData,
    realAccounts,
    loanIds,
    isPersonalLoanMovement,
    matchesDisplayAccount,
    accountBalanceHistory,
    reconciliationPreview,
    ledger,
    validate,
    net,
    flow,
    money,
    importPreview,
    exchangeRows,
    exchangeCSV,
    mergeAccounts,
    changeCategory,
    breakdown,
    catName,
    categoryColor,
    canonical,
    accountReview,
    prepareAccounts,
    exchangeAccounts,
    performanceData,
    combinePerformance,
    performanceBuckets,
    portfolioAccounts,
    portfolioScope,
    lendingView,
    lendingAccounts,
    displayAccounts,
    lendingPerformanceRows,
    quoteTargets,
    applyQuoteRows,
    dailyObservations,
    quoteDate,
    dailyAssetHistory,
    latestSavedPrices,
    activePriceRows,
    portableExport,
    portableImport,
    chronological,
    reviewed,
  };
})();
