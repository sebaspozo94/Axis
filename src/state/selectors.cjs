"use strict";
module.exports = function createSelectors({
  F6,
  activityDefaults,
  axis121BudgetSummary,
  axis14Projection,
  axis22Insights,
  axis42Levels,
  axis80ViewCache,
  breakdown,
  dayShift,
  grouped29,
  history,
  historyCompute,
  iso,
  ledger,
  lendingView,
  loanAccount,
  money,
  portfolioAccounts,
  scopedTransit,
  totals29,
  usd,
  v111Growth,
  v111Pref,
  v113DashboardReturns,
  v6HistoryCache,
  v6Owner,
  v6OwnerMatch,
  v6Rows,
  v6Scope,
  v6Sign,
  v86Distribution,
}) {
  function axis80Memo(s, key, make) {
    let c = axis80ViewCache.get(s);
    if (!c) {
      c = new Map();
      axis80ViewCache.set(s, c);
    }
    return F6.boundedCache(c, JSON.stringify([iso(), key]), make, 16);
  }
  function axis80Snapshot(s, end = iso()) {
    return axis80Memo(s, ["snapshot", end], () => {
      const raw = ledger(s, end);
      return { raw, l: lendingView(s, raw) };
    });
  }
  function axis80DashboardModel(s, z, end = iso()) {
    const period = v111Pref("period");
    return axis80Memo(s, ["dashboard", v6Owner(z), period, end], () => {
      const { raw, l: split } = axis80Snapshot(s, end),
        l = totals29(s, split),
        ids = v6Scope(s, z),
        rows = grouped29(s).filter(
          (a) => !a.archived && !loanAccount(a) && v6OwnerMatch(a, z),
        ),
        inv = new Set(portfolioAccounts(s).map((a) => a.id)),
        d = v86Distribution(s, z, split),
        g = v111Growth(s, z, raw, period, end),
        returns = v113DashboardReturns(s, rows, l, inv, period, end);
      return {
        raw,
        l,
        ids,
        rows,
        inv,
        d,
        g,
        returns,
        transit: scopedTransit(raw, ids),
      };
    });
  }
  function v6NetHistory(s, z) {
    if (!v6Owner(z)) return history(s, z.period, z.historyFrom, z.historyTo);
    const key = JSON.stringify([
      z.period,
      z.historyFrom,
      z.historyTo,
      v6Owner(z),
      iso(),
    ]);
    let cache = v6HistoryCache.get(s);
    if (!cache) {
      cache = new Map();
      v6HistoryCache.set(s, cache);
    }
    return F6.boundedCache(
      cache,
      key,
      () =>
        historyCompute(s, z.period, z.historyFrom, z.historyTo, v6Scope(s, z)),
      8,
    );
  }
  function axis41MonthProgress(s, z, asOf = iso()) {
    const first = asOf.slice(0, 7) + "-01",
      end = dayShift(asOf, -1),
      prevEnd = dayShift(first, -1),
      prevFirst = prevEnd.slice(0, 7) + "-01",
      days = Math.min(Number(asOf.slice(-2)) - 1, Number(prevEnd.slice(-2))),
      from = first,
      to = days > 0 ? dayShift(first, days - 1) : null,
      priorTo = days > 0 ? dayShift(prevFirst, days - 1) : null,
      rows = v6Rows(s, z).filter((t) => t.type !== "price" && t.date <= end),
      earliest = rows.reduce((v, t) => (t.date < v ? t.date : v), asOf);
    const calc = (a, b) => {
      const list = b ? rows.filter((t) => t.date >= a && t.date <= b) : [],
        f = breakdown(s, list);
      return {
        income: money(f.income),
        expense: money(f.expense),
        savings: money(f.income - f.expense),
        count: list.length,
      };
    };
    const current = calc(from, to),
      prior = calc(prevFirst, priorTo),
      ready =
        days > 0 &&
        earliest <= prevFirst &&
        current.count > 0 &&
        prior.count > 0;
    return {
      days,
      from,
      to,
      priorFrom: prevFirst,
      priorTo,
      current,
      prior: ready ? prior : null,
      ready,
    };
  }
  function axis42Level(value) {
    return Object.hasOwn(axis42Levels, value) ? value : "balanced";
  }
  function axis41Signals(
    s,
    z,
    asOf = iso(),
    insights = null,
    level = "balanced",
  ) {
    const pref = axis42Levels[axis42Level(level)],
      r = insights || axis22Insights(s, z, asOf),
      b = axis121BudgetSummary(s, z, "month", asOf.slice(0, 7), asOf),
      out = [],
      add = (id, title, detail, value, page, extra) =>
        out.push({ id, title, detail, value, page, extra });
    if (window.AxisCashFlow) {
      const p = axis14Projection(
        s,
        { ...z, cashflowAccount: "", cashflowHorizon: 30 },
        asOf,
      );
      if (p.eligible.length && p.firstShortfall)
        add(
          "cash",
          "Projected cash shortfall",
          p.firstShortfall + " · confirmed schedules only",
          usd(p.low),
          "plan",
          { planTab: "cashflow", cashflowAccount: "", cashflowHorizon: 30 },
        );
      else if (p.accountShortfalls.length) {
        const x = p.accountShortfalls[0];
        add(
          "cash",
          "Individual cash account shortfall",
          (p.eligible.find((a) => a.id === x.account)?.name || "Account") +
            " · " +
            x.firstShortfall,
          usd(x.low),
          "plan",
          {
            planTab: "cashflow",
            cashflowAccount: x.account,
            cashflowHorizon: 30,
          },
        );
      }
    }
    if (Math.abs(r.detailResidual) > 0.005)
      add(
        "consistency",
        "Report totals differ",
        "Summary vs detailed spending",
        usd(r.detailResidual),
        "dataHealth",
        {},
      );
    const limits = b.limits
      .filter((x) => x.limit > 0 && x.spent >= pref.budget * x.limit)
      .sort(
        (a, b) =>
          b.spent / b.limit - a.spent / a.limit ||
          a.category.localeCompare(b.category),
      );
    if (limits.length) {
      const x = limits[0];
      add(
        "budget",
        limits.length +
          " budget " +
          (limits.length === 1 ? "category" : "categories") +
          " at " +
          Math.round(pref.budget * 100) +
          "% or more",
        x.category + " · " + (v6Owner(z) ? "shared limit" : "monthly limit"),
        usd(x.spent) + " / " + usd(x.limit),
        "budget",
        {
          v6BudgetTab: "month",
          budgetPeriod: "month",
          selectedMonth: asOf.slice(0, 7),
        },
      );
    }
    const unusual = r.unusual.filter((x) => Math.abs(x.amount) >= pref.unusual);
    if (unusual.length) {
      const x = unusual[0];
      add(
        "unusual",
        unusual.length +
          " unusual " +
          (unusual.length === 1 ? "expense" : "expenses"),
        x.category + " · " + x.date,
        usd(x.amount),
        "transactions",
        {
          ...activityDefaults,
          activityFrom: r.from,
          activityTo: r.to,
          activityOwner: v6Owner(z),
          activityCategory: x.category,
          activityExpenseNet: true,
        },
      );
    }
    if (r.ready) {
      const x = r.changes.find((x) => Math.abs(x.delta) >= pref.change);
      if (x)
        add(
          "change",
          "Largest material spending change",
          x.category + " · versus usual 30 days",
          v6Sign(x.delta),
          "transactions",
          {
            ...activityDefaults,
            activityFrom: r.from,
            activityTo: r.to,
            activityOwner: v6Owner(z),
            activityCategory: x.category,
            activityBudgetNet: true,
          },
        );
    }
    return out;
  }
  return {
    axis80Memo,
    axis80Snapshot,
    axis80DashboardModel,
    v6NetHistory,
    axis41MonthProgress,
    axis42Level,
    axis41Signals,
  };
};
