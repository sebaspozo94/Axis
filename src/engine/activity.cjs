"use strict";
module.exports = function createActivity({
  A18,
  F6,
  accountOwner,
  accountPostingDate,
  activityDefaults,
  axis140ViewRevision,
  axis87Draft,
  axis87IsLending,
  axis87RouteTrade,
  breakdown,
  budgetCategoryMatch,
  catName,
  dateMatches,
  dayShift,
  displayAccounts,
  groupedCategoryMatch,
  groups29,
  incomeCategoryMatch,
  isClassifiedExpense,
  isPersonalLoanMovement,
  isRecovery,
  iso,
  loanIds,
  matchesDisplayAccount,
  money,
  months18,
  n,
  parentCount59,
  postingDays48,
  receiptDate,
  reviewed,
  trade,
  v102Context,
  v102Effective,
  v109ContextCache,
  v6Owner,
  v6Scope,
  v7Cached,
  v82Hierarchy,
  v82MetaIndex,
  v82Subcategory,
  v89AccountLabel,
  v89Category,
  v89LoanFilter,
  v89Subcategory,
  v90Activity,
  v90Hierarchy,
  v90Match,
  v91MovementValue,
}) {
  function axis140ComputeActivityRows(s, z) {
    const { from, to } = v83DateRange(z),
      account = z.activityAccount || "",
      ids = loanIds(s);
    const display = displayAccounts(s),
      combined = combined295(s, account),
      a = display.find((x) => x.id === account);
    const names = new Map(display.map((a) => [a.id, a.name])),
      owner = z.activityOwner || v6Owner(z);
    const owners = new Map(s.accounts.map((a) => [a.id, accountOwner(a)]));
    const quick = z.activityQuick || "",
      c = z.activityCategory || "",
      sort = z.activitySort || "date";
    const name = (t) => v89AccountLabel(s, t, account, ids, names),
      posting = activityPosting48(s, z, ids);
    const match = z.activitySearch && A18.search(z.activitySearch);
    const matchesAccount = (t) => {
      if (!account) return true;
      if (account === v89LoanFilter) return v89IsLoan(t, ids);
      if (combined)
        return [combined.a, combined.cash, combined.v].some((x) =>
          v109ActivityAccountMatch(s, t, x),
        );
      return v109ActivityAccountMatch(s, t, a);
    };
    const inRange = (t) => {
      if (!account && t.type === "transfer") return !!posting(t);
      if (!combined && account !== v89LoanFilter)
        return dateMatches(axis87Draft(s, t), from, to, account);
      const d = posting(t);
      return (!from || d >= from) && (!to || d <= to);
    };
    const matchesOwner = (t) => {
      if (
        !owner ||
        owners.get(t.account) === owner ||
        owners.get(t.to) === owner
      )
        return true;
      if (!axis87IsLending(s, t)) return false;
      const draft = axis87Draft(s, t);
      return (
        owners.get(draft.account) === owner || owners.get(draft.to) === owner
      );
    };
    const matchesCategory = (t) => {
      if (!c) return true;
      if (z.activityGroupKind)
        return groupedCategoryMatch(s, t, c, z.activityGroupKind);
      if (z.activityIncomeDetail) return incomeCategoryMatch(s, t, c);
      if (z.activityBudgetNet) return budgetCategoryMatch(s, t, c);
      return (
        v89Category(s, t, ids) === c ||
        (!v90Hierarchy(s) && catName(s, t) === c)
      );
    };
    const subcategory = (t) => {
      if (v90Hierarchy(s) && !z.activityBudgetNet && !z.activityIncomeDetail)
        return v89Subcategory(s, t, ids);
      if (
        v90Hierarchy(s) &&
        z.activityBudgetNet &&
        v90Activity(s, t, ids).category === "Reimbursements"
      )
        return v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory || "";
      return c === "Loans" ? v89Subcategory(s, t, ids) : v82Subcategory(s, t);
    };
    const rawNames = match && new Map(s.accounts.map((a) => [a.id, a.name]));
    const rows = monthRows21(s, from, to).filter((t) => {
      if (
        t.type === "price" ||
        axis87RouteTrade(s, t) ||
        !inRange(t) ||
        !matchesAccount(t)
      )
        return false;
      if (z.activityAccountDrill) {
        const d = posting(t);
        if (
          d > iso() ||
          (z.activityYear === "all" &&
            z.activityMonth &&
            z.activityMonth !== "all" &&
            d.slice(5, 7) !== z.activityMonth)
        )
          return false;
      }
      if (
        !matchesOwner(t) ||
        !v89QuickMatch(s, t, quick, ids) ||
        !matchesCategory(t)
      )
        return false;
      if (
        z.activitySubcategory != null &&
        subcategory(t) !== z.activitySubcategory
      )
        return false;
      if (z.activityExpenseNet && !isClassifiedExpense(s, t)) return false;
      if (
        z.activityType &&
        !(v90Hierarchy(s)
          ? v90Match(s, t, z.activityType, ids)
          : t.type === z.activityType)
      )
        return false;
      if (z.activityReview && !reviewed(t)) return false;
      if (
        z.activityInvestment &&
        !trade(t.type) &&
        !(
          t.type === "income" &&
          [
            "Dividends",
            "Investment Rewards",
            "Interest",
            "Investments",
          ].includes(catName(s, t))
        )
      )
        return false;
      if (
        (z.activityMin && t.amount < n(z.activityMin)) ||
        (z.activityMax && t.amount > n(z.activityMax))
      )
        return false;
      if (!match) return true;
      const d = posting(t);
      return match(t.amount, [
        d,
        months18[+d.slice(5, 7) - 1],
        t.date,
        t.note,
        catName(s, t),
        v89Subcategory(s, t, ids),
        name(t),
        rawNames.get(t.account),
        rawNames.get(t.to),
        t.symbol,
      ]);
    });
    return rows.sort((a, b) => {
      if (sort === "amount") return b.amount - a.amount;
      if (sort === "account") return name(a).localeCompare(name(b));
      if (sort === "category")
        return v89Category(s, a, ids).localeCompare(v89Category(s, b, ids));
      return posting(b).localeCompare(posting(a));
    });
  }
  function v83ActivityRows(s, z) {
    const revision = axis140ViewRevision(s);
    if (!revision) return axis140ComputeActivityRows(s, z);
    const fields = [
      "page",
      "householdOwner",
      "activityOwner",
      "activityAccount",
      "activityQuick",
      "activityCategory",
      "activitySubcategory",
      "activityGroupKind",
      "activityIncomeDetail",
      "activityBudgetNet",
      "activityExpenseNet",
      "activityType",
      "activityReview",
      "activityInvestment",
      "activityMin",
      "activityMax",
      "activitySearch",
      "activitySort",
      "activityAccountDrill",
      "activityYear",
      "activityMonth",
      "activityFrom",
      "activityTo",
    ];
    const key = JSON.stringify([iso(), ...fields.map((k) => z[k] ?? null)]);
    if (!revision.activity) revision.activity = new Map();
    return F6.boundedCache(
      revision.activity,
      key,
      () => axis140ComputeActivityRows(s, z),
      8,
    ).slice();
  }
  function monthRows21(s, from, to) {
    const rev = axis140ViewRevision(s);
    if (!rev || !from || !to || from.slice(0, 7) !== to.slice(0, 7))
      return s.transactions;
    if (!rev.months) {
      const buckets = new Map(),
        add = (k, t) => {
          if (!buckets.has(k)) buckets.set(k, []);
          buckets.get(k).push(t);
        };
      for (const t of s.transactions) {
        if (t.type === "price") continue;
        const x = axis87Draft(s, t),
          key = x.date.slice(0, 7);
        add(key, t);
        if (x.type === "transfer") {
          const end = receiptDate(x).slice(0, 7);
          if (end !== key) add(end, t);
        }
      }
      rev.months = buckets;
    }
    return rev.months.get(from.slice(0, 7)) || [];
  }
  function activityPosting48(s, z, ids) {
    const account = z.activityAccount || "",
      owner = z.activityOwner || v6Owner(z),
      { from, to } = v83DateRange(z);
    const scope =
      !account && owner ? v6Scope(s, { householdOwner: owner }) : null;
    const dates = new Map();
    return (t) => {
      if (account || t.type !== "transfer")
        return v89PostingDate(t, account, ids, s);
      if (!dates.has(t))
        dates.set(
          t,
          postingDays48(t, scope).find(
            (d) => (!from || d >= from) && (!to || d <= to),
          ) || "",
        );
      return dates.get(t);
    };
  }
  function activityYears48(s) {
    return v7Cached(s, "activityYears48", () => {
      const years = new Set();
      for (const t of s.transactions) {
        years.add(t.date.slice(0, 4));
        if (t.type === "transfer") years.add(receiptDate(t).slice(0, 4));
      }
      return [...years];
    });
  }
  function v89PostingDate(t, account, ids, s) {
    const g = s && combined295(s, account);
    if (g) {
      const x = axis87Draft(s, t);
      return member295(g, x.to) && !member295(g, x.account)
        ? receiptDate(x)
        : x.date;
    }
    if (s && axis87IsLending(s, t))
      return accountPostingDate(axis87Draft(s, t), account);
    if (account === v89LoanFilter && ids.has(t.to)) return receiptDate(t);
    return accountPostingDate(t, account);
  }
  function v89QuickMatch(s, t, q, ids) {
    if (v90Hierarchy(s)) return v90Match(s, t, q, ids);
    const isLoan = v89IsLoan(t, ids);
    if (!q) return true;
    if (q === "loan") return isLoan;
    if (isLoan) return false;
    const c = catName(s, t);
    if (q === "refund") return t.type === "income" && isRecovery(c);
    if (q === "income" || q === "expense") {
      if (t.type !== q) return false;
      const h = v82Hierarchy(s);
      return h
        ? Object.prototype.hasOwnProperty.call(h[q], c)
        : q === "income"
          ? incomeCategoryMatch(s, t)
          : isClassifiedExpense(s, t);
    }
    return t.type === q;
  }
  function combined295(s, key) {
    return key?.startsWith("view:coinbase-all:")
      ? groups29(s).find((g) => "view:coinbase-all:" + g.a.id === key)
      : null;
  }
  function member295(g, id) {
    return !!id && (id === g.a.id || id === g.v?.id || id === g.cash?.id);
  }
  function v109Context(s) {
    let ctx = v109ContextCache.get(s);
    if (!ctx) {
      ctx = v102Context(s);
      v109ContextCache.set(s, ctx);
    }
    return ctx;
  }
  function v109EarningsSource(s, t, ctx) {
    if (t.type !== "income") return "";
    ctx = ctx || v109Context(s);
    const source = v102Effective(s, t, ctx)?.earningsSourceAccount;
    return source && ctx.accounts.has(source) ? source : "";
  }
  function v109ActivityAccountMatch(s, t, a, ctx) {
    if (!a) return false;
    if (axis87IsLending(s, t)) {
      const x = axis87Draft(s, t);
      return x.account === a.id || x.to === a.id;
    }
    const source = v109EarningsSource(s, t, ctx);
    return source ? source === a.id : matchesDisplayAccount(t, a);
  }
  function v89IsLoan(t, ids) {
    return (
      isPersonalLoanMovement(t, ids) ||
      /^(Loan repayment reversal|Debt principal repayment|Loan principal|Principal repayment)/i.test(
        t.category || "",
      )
    );
  }
  function v83DateRange(z) {
    if (
      z.activityMonth == null &&
      z.activityYear == null &&
      (z.activityFrom || z.activityTo)
    )
      return { from: z.activityFrom || "", to: z.activityTo || "" };
    const y = z.activityYear || iso().slice(0, 4),
      m = z.activityMonth ?? iso().slice(5, 7);
    if (y === "all") return { from: "", to: "" };
    if (m === "all") return { from: y + "-01-01", to: y + "-12-31" };
    return {
      from: y + "-" + m + "-01",
      to: new Date(Date.UTC(+y, +m, 0)).toISOString().slice(0, 10),
    };
  }
  function chartPeriod59(z) {
    if (z.activityYear === "all") return "all";
    if (z.activityMonth === "all") return "year";
    if (z.activityYear || z.activityMonth) return "month";
    if (z.activityChartPeriod === "custom") return "custom";
    if (z.activityFrom || z.activityTo)
      return z.activityChartPeriod === "week" ? "week" : "custom";
    return "month";
  }
  function chartDates59(mode, anchor) {
    const patch = {
      activityChartPeriod: mode,
      activityFrom: "",
      activityTo: "",
      activityYear: null,
      activityMonth: null,
    };
    if (mode === "week") {
      const monday = dayShift(
        anchor,
        -((new Date(anchor + "T00:00:00Z").getUTCDay() + 6) % 7),
      );
      return {
        ...patch,
        activityFrom: monday,
        activityTo: dayShift(monday, 6),
      };
    }
    if (mode === "all")
      return { ...patch, activityYear: "all", activityMonth: "all" };
    if (mode === "custom")
      return { ...patch, activityFrom: anchor, activityTo: anchor };
    return {
      ...patch,
      activityYear: anchor.slice(0, 4),
      activityMonth: mode === "year" ? "all" : anchor.slice(5, 7),
    };
  }
  function chartGroups59(s, z, rows, asOf = iso()) {
    const ids = loanIds(s),
      posting = activityPosting48(s, z, ids),
      groups = new Map();
    const depth = parentCount59(z.activityChartLevel) + 1;
    const scope = (z.activityChartPath || []).slice(0, depth - 1);
    const [type = "", category = ""] = scope;
    // Collect parent choices before filtering groups. The empty key means all types.
    const parents = new Map([["", new Set()]]);
    const addParent = (t, c) => {
      if (!parents.has(t)) parents.set(t, new Set());
      if (c) {
        parents.get(t).add(c);
        parents.get("").add(c);
      }
    };
    // Keep the selected scope visible even in a period with no matching entries.
    addParent(type, category);
    let total = 0,
      count = 0,
      future = 0;
    for (const t of rows) {
      const d = posting(t);
      if (!d || d > asOf) {
        future++;
        continue;
      }
      const a = v90Activity(s, t, ids);
      if (a.excluded) continue;
      const path = [
        a.type || "Unspecified",
        a.category || "Uncategorized",
        a.subcategory ||
          (!v90Hierarchy(s) && v82Subcategory(s, t)) ||
          "Unspecified",
      ].slice(0, depth);
      if (depth > 1) addParent(path[0], path[1]);
      if ((type && path[0] !== type) || (category && path[1] !== category))
        continue;
      const key = JSON.stringify(path),
        r = groups.get(key) || {
          key,
          path,
          name: path.at(-1),
          value: 0,
          records: [],
        };
      const amount = v91MovementValue(t);
      r.value += amount;
      r.records.push(t);
      groups.set(key, r);
      total += amount;
      count++;
    }
    const items = [...groups.values()]
      .map((r) => ({
        ...r,
        value: money(r.value),
        share: total ? (r.value / total) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value || a.key.localeCompare(b.key));
    return { items, total: money(total), count, depth, scope, future, parents };
  }
  function axis151Month(z) {
    const current = iso().slice(0, 7),
      year = /^\d{4}$/.test(z.activityYear || "") ? z.activityYear : "",
      m = /^(0[1-9]|1[0-2])$/.test(z.activityMonth || "")
        ? z.activityMonth
        : "",
      linked = /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(z.activityFrom || "")
        ? z.activityFrom.slice(0, 7)
        : "";
    const key = year
      ? year +
        "-" +
        (m || (year === current.slice(0, 4) ? current.slice(5, 7) : "01"))
      : linked || current;
    return key >= "1900-01" && key <= "2200-12" ? key : current;
  }
  function axis151ComputeMonth(s, z, monthKey, asOf) {
    const cal = window.AxisAutomation.calendar(monthKey),
      scope = {
        ...z,
        activityYear: monthKey.slice(0, 4),
        activityMonth: monthKey.slice(5, 7),
        activityFrom: "",
        activityTo: "",
      },
      ids = loanIds(s),
      byDate = new Map(),
      days = cal.cells.filter((c) => c.inMonth);
    // Same account-source attribution and posting dates as the existing Activity list.
    const posting = activityPosting48(s, scope, ids);
    for (const t of v83ActivityRows(s, scope)) {
      const d = posting(t);
      if (d < cal.first || d > cal.last || d > asOf) continue;
      if (!byDate.has(d)) byDate.set(d, []);
      byDate.get(d).push(t);
    }
    const totals = (rows) => {
      const f = breakdown(s, rows);
      return {
        income: money(f.income),
        expense: money(f.expense),
        grossExpense: money(f.expense + f.reimbursements),
        reimbursements: money(f.reimbursements),
        net: money(f.income - f.expense),
        count: rows.length,
      };
    };
    const all = [];
    for (const c of days) {
      const rows = byDate.get(c.date) || [];
      all.push(...rows);
      byDate.set(c.date, { date: c.date, rows, ...totals(rows) });
    }
    return { ...cal, monthKey, days: byDate, total: totals(all), asOf };
  }
  function axis151ActivityCalendar(
    s,
    z,
    monthKey = axis151Month(z),
    asOf = iso(),
  ) {
    const filters = [
      "householdOwner",
      "activityOwner",
      "activityAccount",
      "activityQuick",
      "activityCategory",
      "activitySubcategory",
      "activityGroupKind",
      "activityIncomeDetail",
      "activityBudgetNet",
      "activityExpenseNet",
      "activityType",
      "activityReview",
      "activityInvestment",
      "activityMin",
      "activityMax",
      "activitySearch",
      "activitySort",
      "activityAccountDrill",
    ];
    const key = JSON.stringify([
        "axis20-activity-calendar",
        monthKey,
        asOf,
        ...filters.map((k) => z[k] ?? null),
      ]),
      data = v7Cached(s, key, () => axis151ComputeMonth(s, z, monthKey, asOf));
    const selectedDate =
      data.days.has(z.activityCalendarDay) && z.activityCalendarDay <= asOf
        ? z.activityCalendarDay
        : asOf.slice(0, 7) === monthKey
          ? asOf
          : data.first;
    return { ...data, selected: data.days.get(selectedDate) };
  }
  function axis40ActivityTotals(s, z, rows, asOf = iso()) {
    const posting = activityPosting48(s, z, loanIds(s)),
      actual = rows.filter((t) => {
        const d = posting(t);
        return d && d <= asOf;
      }),
      f = breakdown(s, actual);
    return {
      count: rows.length,
      recorded: actual.length,
      income: money(f.income),
      expense: money(f.expense),
      net: money(f.income - f.expense),
      reimbursements: money(f.reimbursements),
    };
  }
  function axis40FilterCaption(s, z) {
    const r = v83DateRange(z),
      account = z.activityAccount || "",
      name =
        account === v89LoanFilter
          ? "Loans"
          : combined295(s, account)?.a.name ||
            displayAccounts(s).find((a) => a.id === account)?.name,
      owner = z.activityOwner || v6Owner(z),
      other = [
        z.activityQuick
          ? {
              income: "Income",
              expense: "Expenses",
              other: "Other movements",
              refund: "Reimbursements",
              loan: "Loans",
            }[z.activityQuick] || z.activityQuick
          : "",
        z.activityCategory,
        z.activitySubcategory,
        z.activityType,
        z.activityReview ? "Review only" : "",
        z.activityInvestment ? "Investment movements" : "",
        z.activityMin || z.activityMax ? "Amount range" : "",
        z.activitySearch ? "Search active" : "",
      ].filter(Boolean);
    return [
      r.from || r.to
        ? (r.from || "Beginning") + " → " + (r.to || "Today")
        : "All dates",
      owner || "All owners",
      name || "All accounts",
      ...other,
    ].join(" · ");
  }
  function axis75FilterSnapshot(z) {
    return F6.filterView({
      ...activityDefaults,
      ...z,
      householdOwner: v6Owner(z),
    });
  }
  function axis40AccountMatches(rows, query) {
    const terms = String(query || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    return terms.length
      ? rows.filter((a) =>
          terms.every((t) =>
            [
              a.name,
              a.statementName || "",
              a.accountLast4 || "",
              a.type,
              accountOwner(a),
              ...(Array.isArray(a.aliases) ? a.aliases : []),
            ]
              .join(" ")
              .toLowerCase()
              .includes(t),
          ),
        )
      : rows;
  }
  return {
    axis140ComputeActivityRows,
    v83ActivityRows,
    activityPosting48,
    activityYears48,
    v89PostingDate,
    v89QuickMatch,
    combined295,
    member295,
    v109EarningsSource,
    v109ActivityAccountMatch,
    v89IsLoan,
    v83DateRange,
    chartPeriod59,
    chartDates59,
    chartGroups59,
    axis151Month,
    axis151ActivityCalendar,
    axis40ActivityTotals,
    axis40FilterCaption,
    axis75FilterSnapshot,
    axis40AccountMatches,
  };
};
