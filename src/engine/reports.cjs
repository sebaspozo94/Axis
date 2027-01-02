"use strict";
module.exports = function createReports({
  F7,
  accountOwner,
  axis111Tasks,
  axis121BudgetRange,
  axis140TaxKinds,
  axis63Missing,
  axis65MissingClassification,
  axis96Replay,
  breakdown,
  catName,
  dayShift,
  displayAccounts,
  downloadReport,
  isClassifiedExpense,
  isRecovery,
  isYield40,
  iso,
  ledger,
  loanIds,
  money,
  nonOperating,
  postingDays48,
  reportTotals47,
  reviewed,
  travel56,
  v102Context,
  v102Effective,
  v102Parent,
  v107EarningKind,
  v109ActivityAccountMatch,
  v6Owner,
  v6OwnerMatch,
  v6Rows,
  v6Scope,
  v7API,
  v7Cached,
  v82CategoryTotals,
  v82MetaIndex,
  v82Subcategory,
  v90Activity,
  v90Hierarchy,
  v90Valid,
  v92LendingSummary,
  validPostingDate,
}) {
  function v93ExpenseReport(s, rows) {
    const h = v90Hierarchy(s);
    if (!h) return [];
    const totals = new Map(
        Object.keys(h.Expense).map((c) => [
          c,
          { category: c, gross: 0, recovery: 0, net: 0 },
        ]),
      ),
      ids = loanIds(s);
    for (const t of rows) {
      const a = v90Activity(s, t, ids);
      if (a.excluded) continue;
      const c =
        a.type === "Expense"
          ? a.category
          : a.category === "Reimbursements"
            ? a.subcategory
            : null;
      if (c === axis63Missing && !totals.has(c))
        totals.set(c, { category: c, gross: 0, recovery: 0, net: 0 });
      if (!totals.has(c)) continue;
      const r = totals.get(c);
      if (a.type === "Expense") r.gross += t.amount;
      else r.recovery += (t.type === "income" ? 1 : -1) * t.amount;
    }
    return [...totals.values()].map((r) => ({
      ...r,
      gross: money(r.gross),
      recovery: money(r.recovery),
      net: money(r.gross - r.recovery),
    }));
  }
  function v93PeriodTotals(s, z, from, to) {
    const rows = v6Rows(s, z).filter((t) => t.date >= from && t.date <= to);
    const total = v93ExpenseReport(s, rows).reduce((n, r) => n + r.net, 0);
    const travel = money(v93TripTotals(s, rows).reduce((n, r) => n + r.net, 0));
    return { everyday: money(total - travel), travel };
  }
  function v93TripTotals(s, rows) {
    const m = new Map(),
      meta = v82MetaIndex(s);
    for (const t of rows) {
      const a = v90Activity(s, t),
        expense = a.type === "Expense";
      if (
        a.excluded ||
        !travel56(s, a, meta.get(t.id)?.reimbursed_expense_subcategory)
      )
        continue;
      const label =
        String(meta.get(t.id)?.trip_label || "").trim() || "Unassigned trip";
      let r = m.get(label) || { label, gross: 0, recovery: 0, count: 0 };
      if (expense) r.gross += t.amount;
      else r.recovery += (t.type === "income" ? 1 : -1) * t.amount;
      r.count++;
      m.set(label, r);
    }
    return [...m.values()]
      .map((r) => ({
        ...r,
        gross: money(r.gross),
        recovery: money(r.recovery),
        net: money(r.gross - r.recovery),
      }))
      .sort((a, b) => b.gross - a.gross);
  }
  function v93SavingsReport(s, z, from, to) {
    const end = ledger(s, to),
      rows = v6Rows(s, z),
      accounts = displayAccounts(s).filter(
        (a) =>
          v6OwnerMatch(a, z) &&
          !a.archived &&
          ["Savings", "HYSA", "CD"].includes(a.type),
      );
    return accounts.map((a) => {
      if (a.virtualLending) {
        const x = v92LendingSummary(s, a, to),
          y = v92LendingSummary(s, a, dayShift(from, -1));
        return {
          name: a.name,
          balance: x.value,
          earnings: money(x.total - y.total),
          note: "Estimated vault yield plus distributed rewards",
          observed: x.observed,
        };
      }
      return {
        name: a.name,
        balance: end.balances[a.id] || 0,
        earnings: money(
          rows
            .filter(
              (t) =>
                v109ActivityAccountMatch(s, t, a) &&
                t.date >= from &&
                t.date <= to &&
                v90Activity(s, t).type === "Income" &&
                v90Activity(s, t).category === "Investments" &&
                v90Activity(s, t).subcategory === "Interest",
            )
            .reduce((v, t) => v + t.amount, 0),
        ),
        note: "Recorded interest postings",
        observed: null,
      };
    });
  }
  function axis22Insights(s, z, asOf = iso()) {
    const to = dayShift(asOf, -1),
      from = dayShift(asOf, -30),
      priorFrom = dayShift(asOf, -120),
      priorTo = dayShift(asOf, -31),
      ids = loanIds(s),
      h = v90Hierarchy(s),
      scope = v6Rows(s, z).filter((t) => t.type !== "price" && t.date <= to);
    const first = scope.reduce((d, t) => (t.date < d ? t.date : d), asOf);
    const recent = [],
      prior = [],
      coverage = [0, 0, 0];
    for (const t of scope) {
      if (t.date >= from) recent.push(t);
      else if (t.date >= priorFrom) {
        prior.push(t);
        const i = Math.floor(
          (Date.parse(t.date) - Date.parse(priorFrom)) / 86400000 / 30,
        );
        if (i >= 0 && i < 3) coverage[i]++;
      }
    }
    const ready = first <= priorFrom && coverage.every((n) => n > 0),
      current = breakdown(s, recent),
      base = breakdown(s, prior),
      summary = (f) => ({
        income: money(f.income),
        expense: money(f.expense),
        savings: money(f.income - f.expense),
      }),
      now = summary(current),
      avg = ready
        ? summary({ income: base.income / 3, expense: base.expense / 3 })
        : null;
    const categoryTotals = (rows) =>
      h
        ? Object.fromEntries(
            v93ExpenseReport(s, rows).map((r) => [r.category, r.net]),
          )
        : breakdown(s, rows).spent;
    const c = categoryTotals(recent),
      b = categoryTotals(prior),
      detailResidual = money(
        current.expense - Object.values(c).reduce((v, x) => v + x, 0),
      ),
      changes = ready
        ? Object.keys({ ...c, ...b })
            .map((category) => {
              const actual = money(c[category] || 0),
                typical = money((b[category] || 0) / 3),
                delta = money(actual - typical);
              return {
                category,
                actual,
                typical,
                delta,
                percent: typical > 0 ? (100 * delta) / typical : null,
              };
            })
            .filter((x) => Math.abs(x.delta) >= 0.01)
            .sort(
              (x, y) =>
                Math.abs(y.delta) - Math.abs(x.delta) ||
                x.category.localeCompare(y.category),
            )
        : [];
    const positive = Object.entries(c)
        .filter(([, v]) => v > 0)
        .sort((x, y) => y[1] - x[1]),
      total = positive.reduce((n, [, v]) => n + v, 0),
      top = positive
        .slice(0, 3)
        .map(([category, net]) => ({
          category,
          net: money(net),
          share: total > 0 ? (100 * net) / total : 0,
        }));
    const expense = (t) => {
      if (t.type !== "expense" || !(t.amount > 0)) return null;
      if (h) {
        const a = v90Activity(s, t, ids);
        return a.type === "Expense" && !a.excluded && v90Valid(s, a)
          ? [a.category, a.subcategory]
          : null;
      }
      return isClassifiedExpense(s, t)
        ? [catName(s, t), v82Subcategory(s, t) || ""]
        : null;
    };
    const samples = new Map();
    for (const t of prior) {
      const c = expense(t);
      if (!c) continue;
      const key = JSON.stringify(c);
      if (!samples.has(key)) samples.set(key, []);
      samples.get(key).push(t.amount);
    }
    const medians = new Map();
    for (const [k, v] of samples) {
      if (v.length < 5) continue;
      v.sort((a, b) => a - b);
      medians.set(k, {
        median:
          (v[Math.floor((v.length - 1) / 2)] +
            v[Math.ceil((v.length - 1) / 2)]) /
          2,
        count: v.length,
      });
    }
    const unusual = [];
    for (const t of recent) {
      const c = expense(t);
      if (!c) continue;
      const sample = medians.get(JSON.stringify(c));
      if (
        !sample ||
        sample.median <= 0 ||
        t.amount < 2 * sample.median ||
        t.amount - sample.median < 50
      )
        continue;
      unusual.push({
        id: t.id,
        date: t.date,
        category: c[0],
        subcategory: c[1],
        amount: t.amount,
        median: money(sample.median),
        count: sample.count,
        delta: money(t.amount - sample.median),
      });
    }
    unusual.sort((a, b) => b.delta - a.delta || a.id.localeCompare(b.id));
    return {
      from,
      to,
      priorFrom,
      priorTo,
      ready,
      coverage,
      recentCount: recent.length,
      priorCount: prior.length,
      now,
      avg,
      changes,
      top,
      positiveTotal: money(total),
      detailResidual,
      unusual,
    };
  }
  function axis12Periods(s, z, mode = "month", from = "", to = iso()) {
    const scope = v6Owner(z) ? v6Scope(s, z) : null,
      buckets = new Map();
    let first = to;
    for (const t of s.transactions) {
      if (t.type === "price") continue;
      let previous;
      for (const d of postingDays48(t, scope)) {
        if (d > to) continue;
        if (d < first) first = d;
        if (from && d < from) continue;
        const key = axis48PeriodKey(d, mode);
        if (key === previous) continue;
        previous = key;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(t);
      }
    }
    const start = from || first;
    if (!validPostingDate(start) || !validPostingDate(to) || start > to)
      throw Error("Choose a valid date range.");
    const date = new Date(
        (mode === "year"
          ? start.slice(0, 4) + "-01-01"
          : mode === "quarter"
            ? start.slice(0, 4) +
              "-" +
              String(
                Math.floor((Number(start.slice(5, 7)) - 1) / 3) * 3 + 1,
              ).padStart(2, "0") +
              "-01"
            : start.slice(0, 7) + "-01") + "T00:00:00Z",
      ),
      out = [];
    while (date.toISOString().slice(0, 10) <= to) {
      if (out.length >= 1201)
        throw Error("Select a date range of 100 years or less.");
      const key = axis48PeriodKey(date.toISOString().slice(0, 10), mode),
        r = axis48PeriodRange(key, to),
        a = r.from < start ? start : r.from,
        b = r.to,
        f = breakdown(s, buckets.get(key) || []);
      out.push({
        key,
        from: a,
        to: b,
        ...reportTotals47(f.income, f.expense),
        partial: r.partial || a !== r.from || a < first,
        count: (buckets.get(key) || []).length,
      });
      if (mode === "year") date.setUTCFullYear(date.getUTCFullYear() + 1);
      else date.setUTCMonth(date.getUTCMonth() + (mode === "quarter" ? 3 : 1));
    }
    return out;
  }
  function periodRows47(s, z, mode, from, to) {
    return v7Cached(
      s,
      JSON.stringify(["periods47", v6Owner(z), mode, from, to]),
      () => axis12Periods(s, z, mode, from, to),
    );
  }
  function trendModel47(s, z, today = iso()) {
    const mode = ["month", "quarter", "year", "custom"].includes(
        z.analyticsFrequency,
      )
        ? z.analyticsFrequency
        : "month",
      custom = mode === "custom",
      unit = custom ? "month" : mode;
    const from = custom ? z.analyticsFrom || "" : "",
      to = custom ? z.analyticsTo || today : today;
    const rows = periodRows47(s, z, unit, from, to),
      anchor = custom ? to : z.analyticsAnchor || today;
    const index = custom
      ? -1
      : anchor > to
        ? rows.length - 1
        : rows.findIndex((r) => r.to >= anchor);
    const current = custom
      ? v7Cached(s, JSON.stringify(["range47", v6Owner(z), from, to]), () => {
          const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
          // A transfer crossing a month boundary is still one activity in the range.
          const scope = v6Owner(z) ? v6Scope(s, z) : null;
          const count = s.transactions.reduce(
            (n, t) =>
              n +
              Number(
                t.type !== "price" &&
                  postingDays48(t, scope).some(
                    (d) => d >= rows[0].from && d <= to,
                  ),
              ),
            0,
          );
          return {
            key: "Custom",
            from: rows[0].from,
            to,
            count,
            ...reportTotals47(sum("income"), sum("expense")),
          };
        })
      : rows[index];
    let prior = index > 0 ? rows[index - 1] : null;
    // Never treat a truncated start of recorded history as a complete baseline.
    if (prior?.partial || !prior?.count || !current.count) prior = null;
    if (prior && current.partial) {
      const [a, b] = axis12ComparableRanges(current, prior);
      prior =
        a.to === current.to ? periodRows47(s, z, unit, b.from, b.to)[0] : null;
      if (!prior?.count) prior = null;
    }
    return { rows, index, current, prior, mode, unit, custom };
  }
  function trendCSV47(rows, name) {
    downloadReport(
      [
        "Period",
        "From",
        "To",
        "Income",
        "Net expenses",
        "Net savings",
        "Savings rate %",
        "Partial",
      ],
      rows.map((r) => [
        r.key,
        r.from,
        r.to,
        r.income,
        r.expense,
        r.savings,
        r.rate === null ? "" : r.rate.toFixed(2),
        r.partial ?? "",
      ]),
      "axis-" + name,
    );
  }
  function axis12ComparableRanges(a, b, match = true) {
    if (!match || !(a.partial || b.partial)) return [a, b];
    const duration = (r) =>
        Math.floor((Date.parse(r.to) - Date.parse(r.from)) / 86400000) + 1,
      days = Math.min(duration(a), duration(b));
    return [a, b].map((r) => ({ ...r, to: dayShift(r.from, days - 1) }));
  }
  function axis12WealthParts(s, from, to) {
    const a = F7.attribution(s, from, to, v7API),
      rows = s.transactions.filter((t) => t.date >= from && t.date <= to),
      ids = loanIds(s),
      h = v90Hierarchy(s);
    const selected = (predicate) =>
      rows.filter((t) => predicate(h ? v90Activity(s, t, ids) : null, t));
    const sumIncome = (rs) => money(breakdown(s, rs).income),
      sumNon = (rs) => {
        const f = breakdown(s, rs);
        return money(f.nonOperatingIn - f.nonOperatingOut);
      };
    const earnings = sumIncome(
      selected((c, t) =>
        c
          ? c.type === "Income" && c.category === "Investments"
          : t.type === "income" &&
            ["Interest", "Dividends"].includes(catName(s, t)),
      ),
    );
    const support = sumIncome(
      selected((c) => c?.type === "Income" && c.category === "Support"),
    );
    const fees = money(
      breakdown(
        s,
        selected((c, t) =>
          c
            ? c.type === "Expense" && c.subcategory === "Financial Fees"
            : t.type === "expense" && catName(s, t) === "Financial Fees",
        ),
      ).expense,
    );
    const external = sumNon(
      selected(
        (c) =>
          c?.category === "Internal Transfer" &&
          c.subcategory === "External Money",
      ),
    );
    const adjustment = sumNon(selected((c) => c?.category === "Reconciling"));
    const parts = [
      [
        "Savings excluding investment income, support and explicit financial fees",
        money(a.surplus - earnings - support + fees),
      ],
      ["Recorded investment income", earnings],
      ["Scholarships, gifts and family support", support],
      ["Explicit financial fees", money(-fees)],
      ["Trading & valuation change (trade fees included)", a.investments],
      ["External capital movements", external],
      ["Currency conversion & reconciliation", adjustment],
      [
        "Other non-operating cash movements",
        money(a.nonOperating - external - adjustment),
      ],
      ["Review / unclassified movements", a.review],
      ["Unexplained residual", a.residual],
    ];
    return {
      ...a,
      parts,
      check: money(a.change - parts.reduce((n, [, v]) => n + v, 0)),
    };
  }
  function axis30ReportConsistency(
    s,
    z = {},
    asOf = iso(),
    from = "",
    prepared = null,
  ) {
    const rows =
        prepared ||
        v6Rows(s, z).filter(
          (t) =>
            t.type !== "price" && t.date <= asOf && (!from || t.date >= from),
        ),
      f = breakdown(s, rows),
      h = v90Hierarchy(s),
      ids = loanIds(s),
      detailed = h ? v93ExpenseReport(s, rows) : [],
      details = h ? money(detailed.reduce((v, r) => v + r.net, 0)) : null;
    const categoryTotal = money(
      Object.values(f.spent).reduce((v, x) => v + x, 0),
    );
    let excluded = 0,
      excludedIncome = 0,
      excludedExpense = 0,
      unknown = 0;
    if (h)
      for (const t of rows) {
        const c = v90Activity(s, t, ids);
        if (c.excluded) {
          excluded++;
          if (c.type === "Income") excludedIncome += t.amount;
          else if (c.type === "Expense") excludedExpense += t.amount;
          else if (c.category === "Reimbursements")
            excludedExpense -= (t.type === "income" ? 1 : -1) * t.amount;
        }
        if (axis65MissingClassification(s, t, c)) unknown++;
      }
    return {
      from,
      to: asOf,
      count: rows.length,
      income: money(f.income),
      netExpense: money(f.expense),
      categoryTotal,
      details,
      categoryResidual: money(f.expense - categoryTotal),
      detailResidual: details === null ? null : money(f.expense - details),
      excluded,
      excludedIncome: money(excludedIncome),
      excludedExpense: money(excludedExpense),
      unknown,
    };
  }
  function axis48PeriodKey(date, mode) {
    return mode === "year"
      ? date.slice(0, 4)
      : mode === "quarter"
        ? date.slice(0, 4) + " Q" + Math.ceil(Number(date.slice(5, 7)) / 3)
        : date.slice(0, 7);
  }
  function axis48PeriodRange(key, to) {
    const m = /^(\d{4}) Q([1-4])$/.exec(key);
    if (!m) return F7.periodRange(key, to);
    const year = Number(m[1]),
      q = Number(m[2]),
      from = m[1] + "-" + String((q - 1) * 3 + 1).padStart(2, "0") + "-01",
      last = new Date(Date.UTC(year, q * 3, 0)).toISOString().slice(0, 10);
    return { from, to: to < last ? to : last, partial: to < last };
  }
  function axis48TravelEligible(s, t) {
    const a = v90Activity(s, t);
    return (
      !a.excluded &&
      ["income", "expense"].includes(t.type) &&
      travel56(s, a, v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory)
    );
  }
  function axis48TravelRows(s, z, from = "", to = iso()) {
    const idx = v82MetaIndex(s);
    return v6Rows(s, z)
      .filter(
        (t) =>
          t.date >= from &&
          t.date <= to &&
          axis48TravelEligible(s, t) &&
          idx.has(t.id),
      )
      .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  }
  function axis48AssignTrip(s, ids, label, z = {}, from = "", to = iso()) {
    const name = String(label || "").trim();
    if (name.length > 100 || name === "Unassigned trip")
      throw Error(
        "Enter a trip name of up to 100 characters, or leave blank to unassign.",
      );
    const selected = new Set(ids),
      allowed = new Set(axis48TravelRows(s, z, from, to).map((t) => t.id));
    if (!selected.size || [...selected].some((k) => !allowed.has(k)))
      throw Error("Select valid travel transactions within the current scope.");
    const m = s.classificationMetadata;
    return {
      ...s,
      classificationMetadata: {
        ...m,
        records: m.records.map((r) =>
          selected.has(r.transaction_id) ? { ...r, trip_label: name } : r,
        ),
      },
    };
  }
  function categoryAmount47(groups, category, sub) {
    const g = groups.find((g) => g.name === category);
    return money(
      !category
        ? groups.reduce((n, g) => n + g.value, 0)
        : sub === null
          ? g?.value || 0
          : g?.rows.find((x) => x.key === sub)?.value || 0,
    );
  }
  function axis50CategorySeries(s, ts, rows, kind, category = "", sub = null) {
    const buckets = new Map();
    for (const t of ts) {
      if (!rows.length || t.date < rows[0].from || t.date > rows.at(-1).to)
        continue;
      const first = rows[0].key,
        mode = first.includes(" Q")
          ? "quarter"
          : first.length === 4
            ? "year"
            : "month",
        k = axis48PeriodKey(t.date, mode);
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(t);
    }
    return rows.map((r) => ({
      ...r,
      value: categoryAmount47(
        v82CategoryTotals(s, buckets.get(r.key) || [], kind),
        category,
        sub,
      ),
    }));
  }
  function axis45MonthlySummary(s, z, asOf = iso(), selected = "") {
    const current = asOf.slice(0, 7),
      last = dayShift(current + "-01", -1).slice(0, 7),
      key =
        /^\d{4}-(0[1-9]|1[0-2])$/.test(selected) &&
        selected <= last &&
        selected >= "1900-01"
          ? selected
          : last;
    const range = axis121BudgetRange("month", key, asOf),
      prevKey = dayShift(range.from, -1).slice(0, 7),
      prior = axis121BudgetRange("month", prevKey, asOf),
      scope = v6Rows(s, z).filter(
        (t) => t.type !== "price" && t.date <= range.to,
      ),
      earliest = scope.reduce((v, t) => (t.date < v ? t.date : v), asOf);
    const calc = (r) => {
      const rows = scope.filter((t) => t.date >= r.from && t.date <= r.to),
        f = breakdown(s, rows);
      return {
        count: rows.length,
        ...reportTotals47(f.income, f.expense),
        spent: f.spent,
      };
    };
    const a = calc(range),
      b = calc(prior),
      comparable = earliest <= prior.from && a.count > 0 && b.count > 0;
    const changes = comparable
      ? [...new Set([...Object.keys(a.spent), ...Object.keys(b.spent)])]
          .map((category) => ({
            category,
            delta: money((a.spent[category] || 0) - (b.spent[category] || 0)),
          }))
          .filter((x) => Math.abs(x.delta) > 0.005)
          .sort(
            (a, b) =>
              Math.abs(b.delta) - Math.abs(a.delta) ||
              a.category.localeCompare(b.category),
          )
      : [];
    return {
      key,
      last,
      range,
      prior,
      a,
      b: comparable ? b : null,
      changes,
      comparable,
      limited: earliest > range.from,
    };
  }
  function axis111MonthShift(key, n) {
    const d = new Date(key + "-01T00:00:00Z");
    d.setUTCMonth(d.getUTCMonth() + n);
    return d.toISOString().slice(0, 7);
  }
  function axis111ChecklistChange(rows, op, asOf = iso()) {
    const valid = (k) =>
        typeof k === "string" &&
        /^\d{4}-(0[1-9]|1[0-2])$/.test(k) &&
        k >= "1900-01" &&
        k < asOf.slice(0, 7),
      ids = axis111Tasks.map((x) => x[0]);
    if (
      !rows ||
      typeof rows !== "object" ||
      Array.isArray(rows) ||
      Object.keys(rows).length > 4000 ||
      Object.entries(rows).some(
        ([k, v]) =>
          !valid(k) ||
          !Array.isArray(v) ||
          v.length > ids.length ||
          new Set(v).size !== v.length ||
          v.some((i) => !ids.includes(i)),
      )
    )
      throw Error("Monthly checklist data is invalid.");
    if (
      !op ||
      !valid(op.month) ||
      !ids.includes(op.task) ||
      typeof op.checked !== "boolean"
    )
      throw Error("Choose a completed month and a valid checklist item.");
    const next = { ...rows },
      set = new Set(next[op.month] || []);
    if (op.checked) set.add(op.task);
    else set.delete(op.task);
    if (set.size) next[op.month] = ids.filter((i) => set.has(i));
    else delete next[op.month];
    return next;
  }
  function axis140TaxYear(s, year, asOf = iso()) {
    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > Number(asOf.slice(0, 4))
    )
      throw Error("Select a valid recorded tax year.");
    const from = year + "-01-01",
      to = year === Number(asOf.slice(0, 4)) ? asOf : year + "-12-31",
      ctx = v102Context(s),
      income = [],
      sales = [],
      warnings = [],
      accounts = new Map(s.accounts.map((a) => [a.id, a])),
      h = v90Hierarchy(s);
    for (const t of s.transactions) {
      if (t.date < from || t.date > to || t.type !== "income") continue;
      const a = h ? v90Activity(s, t, ctx.loans) : null,
        c = catName(s, t),
        eligible = a
          ? a.type === "Income" && a.category === "Investments" && !a.excluded
          : [
              "Interest",
              "Dividend",
              "Dividends",
              "Investment Rewards",
              "Rewards",
            ].includes(c) &&
            !reviewed(t) &&
            !isRecovery(c) &&
            !nonOperating.has(c);
      if (!eligible) continue;
      const e = v102Effective(s, t, ctx),
        fallback = a
          ? v107EarningKind(a.subcategory)
          : c === "Interest"
            ? "interest"
            : ["Dividend", "Dividends"].includes(c)
              ? "dividend"
              : "",
        kind = axis140TaxKinds.some((x) => x[0] === e?.earningsKind)
          ? e.earningsKind
          : fallback || "other",
        source = e?.earningsSourceAccount,
        posted = accounts.get(t.account),
        src =
          source &&
          (ctx.accounts.get(source) || accounts.get(v102Parent(source))),
        sameOwner = src && accountOwner(src) === accountOwner(posted),
        account = sameOwner ? v102Parent(source) : t.account;
      income.push({
        id: t.id,
        date: t.date,
        account,
        owner: accountOwner(accounts.get(account)),
        kind,
        amount: t.amount,
        description: t.note,
        sourceUncertain: !sameOwner || kind === "other",
      });
    }
    if (
      s.transactions.some(
        (t) => t.type === "sell" && t.date >= from && t.date <= to,
      )
    )
      axis96Replay(s, [to], null, false, (t, basis, gain) => {
        if (t.date < from) return;
        sales.push({
          id: t.id,
          date: t.date,
          account: t.account,
          owner: accountOwner(accounts.get(t.account)),
          symbol: t.symbol,
          proceeds: t.amount,
          fees: t.fee,
          basis,
          gain,
          lending: isYield40(t.symbol),
        });
      });
    const first = s.transactions
      .filter((t) => t.type !== "price" && t.date <= to)
      .reduce((d, t) => (!d || t.date < d ? t.date : d), null);
    if (!first || first > from)
      warnings.push(
        "Recorded history does not establish full-year coverage. Missing statements or opening cost basis may affect the totals.",
      );
    if (year === Number(asOf.slice(0, 4)))
      warnings.push("Current year is partial through " + to + ".");
    return {
      year,
      from,
      to,
      income,
      sales,
      warnings,
      accounts: [...accounts.values()],
    };
  }
  function axis140TaxScope(r, owner = "", account = "") {
    const income = r.income.filter(
        (x) =>
          (!owner || x.owner === owner) && (!account || x.account === account),
      ),
      sales = r.sales.filter(
        (x) =>
          (!owner || x.owner === owner) && (!account || x.account === account),
      ),
      ordinary = sales.filter((x) => !x.lending),
      lending = sales.filter((x) => x.lending),
      sum = (rows, k) => money(rows.reduce((v, x) => v + x[k], 0)),
      earnings = Object.fromEntries(
        axis140TaxKinds.map(([k]) => [
          k,
          sum(
            income.filter((x) => x.kind === k),
            "amount",
          ),
        ]),
      );
    return {
      income,
      sales,
      earnings,
      total: sum(income, "amount"),
      proceeds: sum(ordinary, "proceeds"),
      fees: sum(ordinary, "fees"),
      basis: sum(ordinary, "basis"),
      gain: sum(ordinary, "gain"),
      lendingGain: sum(lending, "gain"),
      lendingProceeds: sum(lending, "proceeds"),
      uncertain: income.filter((x) => x.sourceUncertain).length,
    };
  }
  function axis140TaxComparison(value, recorded) {
    if (typeof value !== "string" || !value.trim()) return null;
    const n = Number(value);
    return /^[-+]?\d+(?:\.\d{1,2})?$/.test(value.trim()) &&
      Number.isFinite(n) &&
      Math.abs(n) <= 1e12
      ? money(recorded - n)
      : null;
  }
  function axis110Wealth(a) {
    const parts = new Map(a.parts),
      savings = parts.get(
        "Savings excluding investment income, support and explicit financial fees",
      ),
      income = parts.get("Recorded investment income"),
      valuation = parts.get("Trading & valuation change (trade fees included)");
    if (![savings, income, valuation, a.change].every(Number.isFinite))
      return null;
    const returns = money(income + valuation),
      created = money(savings + returns),
      other = money(a.change - created),
      share =
        created > 0 && savings >= 0 && returns >= 0
          ? (savings / created) * 100
          : null;
    return { savings, income, valuation, returns, created, other, share };
  }
  return {
    v93ExpenseReport,
    v93PeriodTotals,
    v93TripTotals,
    v93SavingsReport,
    axis22Insights,
    axis12Periods,
    periodRows47,
    trendModel47,
    trendCSV47,
    axis12ComparableRanges,
    axis12WealthParts,
    axis30ReportConsistency,
    axis48PeriodKey,
    axis48PeriodRange,
    axis48TravelRows,
    axis48AssignTrip,
    categoryAmount47,
    axis50CategorySeries,
    axis45MonthlySummary,
    axis111MonthShift,
    axis111ChecklistChange,
    axis140TaxYear,
    axis140TaxScope,
    axis140TaxComparison,
    axis110Wealth,
  };
};
