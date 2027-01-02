"use strict";
module.exports = function createBudget({
  axis12Rate,
  axis14Projection,
  axis14Scope,
  axis43GoalRows,
  axis48PeriodKey,
  axis48PeriodRange,
  axis50Color,
  axis80Memo,
  axis80Snapshot,
  axis92LendingLiquidity,
  breakdown,
  budgetKey,
  catName,
  categoryGroup,
  categoryList,
  dayShift,
  derived341,
  groceryAliases,
  groceryName,
  householdHealth32,
  isRecovery,
  iso,
  legacyCombined,
  liquidity341,
  money,
  nonOperating,
  overdue27,
  pace18,
  pct,
  rate341,
  recoveryTarget,
  v6Owner,
  v6OwnerMatch,
  v6Rows,
  v82Hierarchy,
  v82MetaIndex,
  v90Activity,
  v90Hierarchy,
  warningRatio34,
}) {
  function budgetSpending(spent, c) {
    const key = budgetKey(c);
    return legacyCombined[key]
      ? Object.entries(spent).reduce(
          (v, [k, x]) =>
            v + (categoryGroup(k, "expense") === legacyCombined[key] ? x : 0),
          0,
        )
      : spent[key] || 0;
  }
  function normalizedBudgets(s) {
    if (v82Hierarchy(s)) return s.budgets;
    const grocery = s.budgets.filter((b) => groceryAliases.has(b.category)),
      parent = grocery.find((b) => b.category === groceryName);
    return [
      ...s.budgets.filter((b) => !groceryAliases.has(b.category)),
      ...(grocery.length
        ? [
            {
              category: groceryName,
              limit: parent
                ? parent.limit
                : money(grocery.reduce((v, b) => v + b.limit, 0)),
            },
          ]
        : []),
    ];
  }
  function effectiveBudgets(s) {
    if (v82Hierarchy(s))
      return s.budgets.filter((b) =>
        categoryList(s).some(
          (c) => c.name === b.category && c.kind === "expense" && !c.archived,
        ),
      );
    const budgets = normalizedBudgets(s),
      parents = new Set(
        budgets
          .map((b) => legacyCombined[budgetKey(b.category)])
          .filter(Boolean),
      );
    return budgets.filter(
      (b) =>
        legacyCombined[budgetKey(b.category)] ||
        !parents.has(categoryGroup(budgetKey(b.category), "expense")),
    );
  }
  function budgetCategoryMatch(s, t, name) {
    if (v90Hierarchy(s)) {
      const a = v90Activity(s, t);
      return (
        (a.type === "Expense" && a.category === name) ||
        (a.category === "Reimbursements" && a.subcategory === name)
      );
    }
    const c = catName(s, t);
    return (
      !nonOperating.has(c) &&
      ((t.type === "expense" &&
        c === name &&
        categoryList(s).find((x) => x.name === c)?.kind !== "review") ||
        (t.type === "income" &&
          isRecovery(c) &&
          (recoveryTarget(c) || "General reimbursement") === name))
    );
  }
  function budgetDateRange(m) {
    const [y, mo] = m.split("-").map(Number);
    const last = new Date(Date.UTC(y, mo, 0)).toISOString().slice(0, 10);
    return { activityFrom: m + "-01", activityTo: last < iso() ? last : iso() };
  }
  function monthlyExpenseHistory(s, ts, from = "", to = "") {
    const ordered = ts
      .filter((t) => t.type !== "price")
      .map((t) => t.date)
      .sort();
    const start = from || ordered[0] || to || "",
      end = to || ordered.at(-1) || from || "";
    if (!start || !end || start > end) return [];
    const [y, m] = start.slice(0, 7).split("-").map(Number),
      [ey, em] = end.slice(0, 7).split("-").map(Number),
      first = y * 12 + m - 1,
      last = ey * 12 + em - 1;
    if (last - first > 1200)
      throw Error("Select a date range of 100 years or less.");
    const buckets = new Map();
    for (const t of ts) {
      if (t.date < start || t.date > end) continue;
      const k = t.date.slice(0, 7);
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(t);
    }
    return Array.from({ length: last - first + 1 }, (_, i) => {
      const v = first + i,
        year = Math.floor(v / 12),
        mo = (v % 12) + 1,
        key = String(year).padStart(4, "0") + "-" + String(mo).padStart(2, "0"),
        begin = key + "-01",
        finish = new Date(Date.UTC(year, mo, 0)).toISOString().slice(0, 10),
        a = breakdown(s, buckets.get(key) || []);
      return {
        month: key,
        from: begin < start ? start : begin,
        to: finish > end ? end : finish,
        total: money(a.expense),
        spent: a.spent,
      };
    });
  }
  function monthlyExpenseValue(row, group = "", subcategory = "") {
    return money(
      subcategory
        ? row.spent[subcategory] || 0
        : group
          ? Object.entries(row.spent).reduce(
              (v, [name, x]) =>
                v + (categoryGroup(name, "expense") === group ? x : 0),
              0,
            )
          : row.total,
    );
  }
  function isClassifiedExpense(s, t) {
    if (v90Hierarchy(s)) {
      const a = v90Activity(s, t);
      return a.type === "Expense" || a.category === "Reimbursements";
    }
    const c = catName(s, t);
    return budgetCategoryMatch(
      s,
      t,
      t.type === "income" ? recoveryTarget(c) || "General reimbursement" : c,
    );
  }
  function budgetStatus34(x) {
    if (x.spent > x.limit) return "over";
    return x.limit > 0 &&
      Math.round(x.spent * 100) * 100 >=
        Math.round(x.limit * 100) * Math.round(warningRatio34 * 100)
      ? "near"
      : "ok";
  }
  function axis121BudgetRange(period, m, asOf = iso()) {
    if (period === "365")
      return {
        from: dayShift(asOf, -364),
        to: asOf,
        multiplier: 12,
        label: "365-day budget",
      };
    if (period === "ytd")
      return {
        from: asOf.slice(0, 4) + "-01-01",
        to: asOf,
        multiplier: 12,
        label: "YTD budget",
      };
    const monthKey =
      /^\d{4}-(0[1-9]|1[0-2])$/.test(m || "") && m <= asOf.slice(0, 7)
        ? m
        : asOf.slice(0, 7);
    if (period === "quarter") {
      const key = axis48PeriodKey(monthKey + "-01", "quarter"),
        r = axis48PeriodRange(key, asOf);
      return {
        ...r,
        month: monthKey,
        multiplier: 3,
        label: "Quarterly budget · " + key,
      };
    }
    const [year, monthNumber] = monthKey.split("-").map(Number),
      last = new Date(Date.UTC(year, monthNumber, 0))
        .toISOString()
        .slice(0, 10);
    return {
      from: monthKey + "-01",
      to: last < asOf ? last : asOf,
      multiplier: 1,
      label: "Monthly budget",
      month: monthKey,
    };
  }
  function axis121BudgetSummary(s, z, period, m, asOf = iso()) {
    return derived341(
      s,
      ["axis121BudgetSummary", v6Owner(z), period, m || asOf.slice(0, 7), asOf],
      () => computeAxis121BudgetSummary(s, z, period, m, asOf),
    );
  }
  function computeAxis121BudgetSummary(s, z, period, m, asOf = iso()) {
    const range = axis121BudgetRange(period, m, asOf),
      rows = v6Rows(s, z).filter(
        (t) => t.date >= range.from && t.date <= range.to,
      ),
      f = breakdown(s, rows),
      budgets = effectiveBudgets(s);
    const limits = budgets.map((b) => ({
      category: b.category,
      monthly: b.limit,
      limit: money(b.limit * range.multiplier),
      spent: money(
        v82Hierarchy(s)
          ? f.spent[b.category] || 0
          : budgetSpending(f.spent, b.category),
      ),
    }));
    const limit = money(limits.reduce((n, b) => n + b.limit, 0)),
      tracked = money(limits.reduce((n, b) => n + b.spent, 0)),
      spent = money(f.expense);
    return {
      ...range,
      owner: v6Owner(z),
      rows,
      budgets,
      limits,
      limit,
      tracked,
      spent,
      remaining: money(limit - tracked),
      unlimitedSpending: money(spent - tracked),
      reimbursements: money(f.reimbursements),
    };
  }
  function axis77BudgetHistory(s, z, asOf = iso()) {
    const rows = v6Rows(s, z).filter(
        (t) => t.type !== "price" && t.date <= asOf,
      ),
      first = rows.reduce((d, t) => (t.date < d ? t.date : d), asOf),
      end = dayShift(asOf.slice(0, 7) + "-01", -1),
      out = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(end.slice(0, 7) + "-01T00:00:00Z");
      d.setUTCMonth(d.getUTCMonth() - i);
      const m = d.toISOString().slice(0, 7),
        b = axis121BudgetSummary(s, z, "month", m, asOf);
      if (b.from < first || !b.rows.some((t) => t.type !== "price") || !b.limit)
        continue;
      out.push({
        month: m,
        from: b.from,
        to: b.to,
        tracked: b.tracked,
        limit: b.limit,
        over: b.limits.filter((x) => x.spent > x.limit).length,
      });
    }
    return out;
  }
  function axis121HealthSummary(s, z, asOf = iso()) {
    return derived341(s, ["axis121HealthSummary", v6Owner(z), asOf], () =>
      computeAxis121HealthSummary(s, z, asOf),
    );
  }
  function computeAxis121HealthSummary(s, z, asOf = iso()) {
    const l = axis80Snapshot(s, asOf).raw,
      accounts = s.accounts.filter((a) => v6OwnerMatch(a, z)),
      rows = v6Rows(s, z).filter((t) => t.type !== "price" && t.date <= asOf),
      {
        accounts: cashAccounts,
        balances,
        cash,
        overdrafts,
        cardDebt,
        available,
      } = liquidity341(s, z, asOf);
    const eligibleIds = new Set(cashAccounts.map((a) => a.id)),
      eligible = (a) => eligibleIds.has(a.id),
      otherDebt = money(
        accounts
          .filter((a) => a.type !== "Credit card" && !eligible(a))
          .reduce((n, a) => n + Math.max(0, -(l.balances[a.id] || 0)), 0),
      );
    const end = dayShift(asOf.slice(0, 7) + "-01", -1),
      first = rows.reduce((d, t) => (t.date < d ? t.date : d), asOf),
      months = [];
    for (let i = 0; i < 3; i++) {
      const d = new Date(asOf.slice(0, 7) + "-01T00:00:00Z");
      d.setUTCMonth(d.getUTCMonth() - i - 1);
      const from = d.toISOString().slice(0, 10);
      d.setUTCMonth(d.getUTCMonth() + 1);
      const to = dayShift(d.toISOString().slice(0, 10), -1);
      if (from < first) continue;
      const f = breakdown(
        s,
        rows.filter((t) => t.date >= from && t.date <= to),
      );
      months.unshift({
        from,
        to,
        income: money(f.income),
        expense: money(f.expense),
        savings: money(f.income - f.expense),
      });
    }
    const avg = (k) =>
        months.length
          ? money(months.reduce((n, r) => n + r[k], 0) / months.length)
          : null,
      avgIncome = avg("income"),
      avgExpense = avg("expense"),
      avgSavings = months.length ? money(avgIncome - avgExpense) : null;
    const lending = axis92LendingLiquidity(s, z, asOf, l),
      potentialLiquidity = money(cash + lending.value),
      netLiquidity = money(available + lending.value);
    return {
      cash,
      overdrafts,
      cardDebt,
      otherDebt,
      available,
      lending,
      potentialLiquidity,
      netLiquidity,
      potentialRunway:
        avgExpense > 0 ? Math.max(0, netLiquidity) / avgExpense : null,
      cashAccounts: cashAccounts.map((a) => ({
        name: a.name,
        value: money(balances[a.id] || 0),
      })),
      months,
      from: months[0]?.from || null,
      to: months.length ? end : null,
      avgIncome,
      avgExpense,
      avgSavings,
      savingsRate: months.length ? axis12Rate(avgIncome, avgSavings) : null,
      runway: avgExpense > 0 ? Math.max(0, available) / avgExpense : null,
    };
  }
  function axis77EssentialSummary(s, z, h) {
    return derived341(
      s,
      ["essentials", v6Owner(z), h.from, h.to, h.months.length],
      () => computeEssential341(s, z, h),
    );
  }
  function computeEssential341(s, z, h) {
    if (!h.months.length || !v90Hierarchy(s)) return null;
    const m = v82MetaIndex(s),
      rows = v6Rows(s, z).filter(
        (t) => t.type === "expense" && t.date >= h.from && t.date <= h.to,
      ),
      known = new Set([
        "Fixed essentials",
        "Variable essentials",
        "Exceptional purchases",
        "Personal and professional development",
        "Discretionary spending",
      ]);
    let gross = 0,
      fixed = 0,
      variable = 0,
      classified = 0;
    for (const t of rows) {
      const c = v90Activity(s, t);
      if (c.excluded || c.type !== "Expense") continue;
      gross += t.amount;
      const p = m.get(t.id)?.spending_purpose;
      if (known.has(p)) classified += t.amount;
      if (p === "Fixed essentials") fixed += t.amount;
      if (p === "Variable essentials") variable += t.amount;
    }
    const count = h.months.length,
      avg = money((fixed + variable) / count),
      coverage = gross > 0 ? classified / gross : null;
    return {
      fixed: money(fixed / count),
      avg,
      coverage,
      runway:
        avg > 0 && coverage !== null && coverage >= 0.999999
          ? Math.max(0, h.available) / avg
          : null,
      potentialRunway:
        avg > 0 && coverage !== null && coverage >= 0.999999
          ? Math.max(0, h.netLiquidity) / avg
          : null,
      fixedRatio:
        h.avgIncome > 0 && coverage !== null && coverage >= 0.999999
          ? fixed / count / h.avgIncome
          : null,
    };
  }
  function budgetPct341(spent, limit) {
    if (!(limit > 0)) return "—";
    const points = (100 * spent) / limit;
    for (const threshold of [90, 100]) {
      if (
        Math.round(spent * 100) * 100 === Math.round(limit * 100) * threshold ||
        Number(points.toFixed(1)) !== threshold
      )
        continue;
      if (Number(points.toFixed(2)) !== threshold) return rate341(points);
      return (points < threshold ? "<" : ">") + threshold + "%";
    }
    return pct(points);
  }
  function axis51BudgetItems(s, groups, b) {
    const limits = new Map(b.limits.map((l) => [l.category, l.limit]));
    return groups
      .map((g) => ({
        ...g,
        color: axis50Color(s, "expense", g.name),
        limit: limits.has(g.name) ? limits.get(g.name) : null,
      }))
      .sort(
        (a, b) =>
          (a.limit > 0 && b.limit > 0
            ? b.value / b.limit - a.value / a.limit
            : a.limit > 0
              ? -1
              : b.limit > 0
                ? 1
                : 0) || a.name.localeCompare(b.name),
      );
  }
  function axis60BudgetPace(s, z, x, b, today = iso()) {
    if (b.month !== today.slice(0, 7) || b.multiplier !== 1 || !(x.limit > 0))
      return null;
    const days = Number(today.slice(-2)),
      total = Number(
        new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7), 0))
          .toISOString()
          .slice(8, 10),
      ),
      last = dayShift(b.from, -1),
      first = dayShift(last.slice(0, 7) + "-01", -1).slice(0, 7) + "-01",
      priorFirst = dayShift(first, -1).slice(0, 7) + "-01",
      records = v6Rows(s, z).filter(
        (t) => t.type !== "price" && t.date <= last,
      ),
      earliest = records.reduce((d, t) => (t.date < d ? t.date : d), today),
      history =
        earliest <= priorFirst
          ? breakdown(
              s,
              records.filter((t) => t.date >= priorFirst),
            ).spent[x.name] / 3
          : null;
    const projected = pace18(s, b, x.name, x.value, days, total),
      remaining = money(x.limit - x.value);
    return {
      days,
      total,
      projected,
      remaining,
      perDay:
        total > days ? money(Math.max(0, remaining) / (total - days)) : null,
      history: Number.isFinite(history)
        ? money(history)
        : earliest <= priorFirst
          ? 0
          : null,
    };
  }
  function budgetSeries182(s, z, today = iso()) {
    return axis80Memo(s, ["budget-series", v6Owner(z), today], () =>
      computeBudgetSeries31(s, z, today),
    );
  }
  function computeBudgetSeries31(s, z, today) {
    const m = today.slice(0, 7),
      b = axis121BudgetSummary(s, z, "month", m, today);
    const days = new Date(
      Date.UTC(+m.slice(0, 4), +m.slice(5), 0),
    ).getUTCDate();
    const grouped = Array.from({ length: +today.slice(8) }, () => []);
    for (const t of b.rows) grouped[+t.date.slice(8) - 1].push(t);
    let running = 0;
    const points = grouped.map((rows) => {
      if (rows.length) {
        const f = breakdown(s, rows);
        running += b.limits.length
          ? b.limits.reduce(
              (v, x) =>
                v +
                (v82Hierarchy(s)
                  ? f.spent[x.category] || 0
                  : budgetSpending(f.spent, x.category)),
              0,
            )
          : f.expense;
      }
      return money(running);
    });
    points[points.length - 1] = b.limits.length ? b.tracked : b.spent;
    return { b, days, points };
  }
  function axis110CashBase(s, asOf = iso(), horizon = 30) {
    return axis80Memo(s, ["v11-cash-base", asOf, horizon], () => {
      const z = { householdOwner: "", cashflowHorizon: horizon },
        l = axis80Snapshot(s, asOf).raw,
        accounts = s.accounts,
        eligible = axis14Scope(s, z),
        ids = new Set(eligible.map((a) => a.id)),
        cardRemaining = new Map(
          accounts
            .filter((a) => a.type === "Credit card")
            .map((a) => [a.id, money(Math.max(0, -(l.balances[a.id] || 0)))]),
        );
      const {
        balances,
        cash,
        overdrafts: overdraft,
        cardDebt,
      } = liquidity341(s, z, asOf);
      const { h, e: ess } = householdHealth32(s, asOf),
        suggestedReserve =
          h.months.length === 3 &&
          ess &&
          ess.coverage !== null &&
          ess.coverage >= 0.999999 &&
          ess.avg > 0
            ? money(3 * ess.avg)
            : null;
      const goals = (s.goals || []).length,
        goalRows = axis43GoalRows(s, asOf),
        linked = new Map();
      for (const x of goalRows)
        if (x.a && x.saved !== null) {
          const account = eligible.find(
            (a) => a.id === x.a.id || a.brokerage34 === x.a.id,
          );
          if (account)
            linked.set(
              account.id,
              Math.max(
                linked.get(account.id) || 0,
                Math.min(
                  x.saved,
                  Math.max(0, balances[account.id] || 0),
                  Math.max(0, x.g.target),
                ),
              ),
            );
        }
      const linkedGoals = money(
        [...linked.values()].reduce((n, v) => n + v, 0),
      );
      if (!window.AxisCashFlow)
        return {
          asOf,
          cash,
          overdraft,
          cardDebt,
          obligations: null,
          coveredCardPayments: 0,
          scheduled: 0,
          invalid: 0,
          eligible: eligible.length,
          suggestedReserve,
          goals,
          linkedGoals,
          accountShortfalls: 0,
        };
      const p = axis14Projection(s, z, asOf);
      let obligations = 0,
        coveredCardPayments = 0,
        scheduled = 0;
      const recent = overdue27(s, z, asOf),
        pending = recent.filter((e) => e.status !== "candidate");
      for (const e of [...pending, ...p.events]) {
        if (e.delta >= 0) continue;
        let amount = money(-e.delta);
        scheduled++;
        if (e.kind === "transfer" && cardRemaining.has(e.to)) {
          const covered = Math.min(amount, cardRemaining.get(e.to));
          cardRemaining.set(e.to, money(cardRemaining.get(e.to) - covered));
          coveredCardPayments = money(coveredCardPayments + covered);
          amount = money(amount - covered);
        }
        obligations = money(obligations + amount);
      }
      return {
        asOf,
        cash,
        overdraft,
        cardDebt,
        obligations,
        pending,
        coveredCardPayments,
        scheduled,
        invalid: p.invalid.length,
        eligible: eligible.length,
        suggestedReserve,
        goals,
        linkedGoals,
        accountShortfalls: p.accountShortfalls.length,
      };
    });
  }
  function axis110Amount(value) {
    if (value === null || value === undefined || String(value).trim() === "")
      return null;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 1e10 ? money(n) : null;
  }
  function axis110Spend(base, reserve, commitments) {
    const r = axis110Amount(reserve),
      g = axis110Amount(commitments),
      before =
        base.obligations === null
          ? null
          : money(
              base.cash - base.overdraft - base.cardDebt - base.obligations,
            );
    const ready =
      base.eligible > 0 &&
      !base.invalid &&
      before !== null &&
      r !== null &&
      g !== null;
    const headroom = ready ? money(before - r - g) : null;
    return {
      reserve: r,
      commitments: g,
      before,
      ready,
      headroom,
      available: ready ? Math.max(0, headroom) : null,
      shortfall: ready ? Math.max(0, -headroom) : null,
    };
  }
  function spendingIssue32(b, m) {
    if (!b.eligible) return "Choose a cash account";
    if (b.invalid) return "Review excluded schedules";
    if (b.accountShortfalls)
      return b.accountShortfalls === 1
        ? "One account may fall below zero"
        : b.accountShortfalls + " accounts may fall below zero";
    if (b.obligations === null) return "Forecast unavailable";
    if (m.reserve === null) return "Set emergency reserve";
    if (m.commitments === null) return "Set savings commitments";
    return "";
  }
  function spending24(s, z, asOf = iso()) {
    const horizon = [30, 60, 90].includes(+z.cashflowHorizon)
      ? +z.cashflowHorizon
      : 30;
    const b = axis110CashBase(s, asOf, horizon),
      r = z.axis110Reserve ?? b.suggestedReserve ?? "",
      g = z.axis110Commitments ?? (b.goals ? "" : "0");
    const m = axis110Spend(b, r, g);
    if (b.accountShortfalls)
      Object.assign(m, {
        ready: false,
        available: null,
        headroom: null,
        shortfall: null,
      });
    return { b, r, g, m, horizon };
  }
  return {
    budgetSpending,
    normalizedBudgets,
    effectiveBudgets,
    budgetCategoryMatch,
    budgetDateRange,
    monthlyExpenseHistory,
    monthlyExpenseValue,
    isClassifiedExpense,
    budgetStatus34,
    axis121BudgetRange,
    axis121BudgetSummary,
    axis77BudgetHistory,
    axis121HealthSummary,
    axis77EssentialSummary,
    budgetPct341,
    axis51BudgetItems,
    axis60BudgetPace,
    budgetSeries182,
    axis110CashBase,
    axis110Spend,
    spendingIssue32,
    spending24,
  };
};
