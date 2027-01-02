"use strict";
module.exports = function createReturns({
  analysisDates26,
  assetBook65,
  assetReport65,
  axis111MonthShift,
  axis13Observation,
  axis13Pct,
  axis13Scope,
  axis13Snapshots,
  axis20Ordered,
  axis79ScopeId,
  axis96LedgerSeries,
  balance40,
  buildIncome87,
  catName,
  date341,
  dayShift,
  derived341,
  fmt181,
  grouped29,
  incomeTabs182,
  isYield40,
  iso,
  label41,
  market33,
  money,
  performancePath65,
  report41,
  scope29,
  selected41,
  trading27,
  v102Context,
  v102Effective,
  v107EarningKind,
  v6Owner,
  v6OwnerMatch,
  v6Sign,
  v90Activity,
  v90Hierarchy,
  validPostingDate,
  yield23,
}) {
  function validWindow65(from, to, today) {
    if (
      !validPostingDate(from) ||
      !validPostingDate(to) ||
      from < "1900-01-01" ||
      from > to ||
      to > today
    )
      return false;
    return (
      (+to.slice(0, 4) - +from.slice(0, 4)) * 12 +
        +to.slice(5, 7) -
        +from.slice(5, 7) <
      1200
    );
  }
  function window65(z, today = iso()) {
    const calendar = z.intelWindow65,
      k = selected41(z);
    if (
      calendar === "custom" &&
      validWindow65(z.intelFrom65, z.intelTo65, today)
    ) {
      const from = z.intelFrom65,
        to = z.intelTo65,
        span = window.AxisInvestment.days(from, to);
      return {
        k: "custom",
        period: "custom",
        from,
        to,
        end: to,
        label: "Custom",
        unit: span < 31 ? "day" : span < 730 ? "month" : "year",
      };
    }
    if (["month", "quarter", "year"].includes(calendar)) {
      const r = analysisDates26({ ...z, intelPeriod: calendar }, today);
      return {
        ...r,
        k: "calendar",
        label:
          calendar === "year"
            ? r.year
            : calendar === "quarter"
              ? "Q" + r.q + " " + r.year
              : fmt181(r.from, { month: "short", year: "numeric" }),
      };
    }
    const all = k === "all",
      r = analysisDates26(
        { ...z, incomeYear182: "", intelPeriod: all ? "all" : "year" },
        today,
      );
    if (!all && k !== "year") {
      r.from = dayShift(today, 1 - Number(k));
      r.end = today;
      r.unit = Number(k) <= 31 ? "day" : "month";
    }
    return { ...r, k, period: k, label: label41(k) };
  }
  function report65(s, accounts, w, trading = false) {
    return result41(
      s,
      accounts,
      w.k,
      w.to,
      trading,
      ["calendar", "custom"].includes(w.k) ? w.from : "",
    );
  }
  function result41(s, rows, k, end = iso(), trading = false, from = "") {
    const accounts = trading ? market33(rows) : rows;
    return derived341(
      s,
      ["period41", accounts.map((a) => a.id).sort(), k, end, trading, from],
      () => {
        const r = report41(s, accounts, k, end, trading, from);
        const short = k === "1" || k === "7",
          key = k === "1" ? "daily" : "weekly";
        const ids = new Set(rows.map((a) => a.id));
        const checks = short
          ? trading27(s, {}, end)
              .rows.filter((x) => ids.has(x.a.id))
              .map((x) => x[key])
          : [];
        const covered = checks.reduce((n, x) => n + x.included, 0),
          positions = checks.reduce((n, x) => n + x.count, 0);
        const partial = covered < positions,
          issues = [],
          opening = r.snapshots[0].date;
        // The ledger already carries the last recorded mark forward at each boundary.
        // Keep the same flow-adjusted numerator and invested capital for both displays.
        const issue = (symbol, reason) => issues.push({ symbol, reason });
        for (const x of checks)
          for (const q of x.quotes) {
            if (q.missing)
              issue(
                q.symbol,
                q.opening
                  ? "opening price from " + date341(q.opening)
                  : "opening price missing",
              );
            if (q.stale)
              issue(
                q.symbol,
                q.last
                  ? "last price from " + date341(q.last)
                  : "closing price missing",
              );
          }
        const history = new Map();
        for (const snap of r.snapshots)
          for (const { symbol, observed } of snap.marks) {
            // Short market comparisons already account for previous trading days.
            if (
              short &&
              !isYield40(symbol) &&
              observed &&
              (snap.date === opening || snap.date === end)
            )
              continue;
            const age = observed
              ? window.AxisInvestment.days(observed, snap.date)
              : Infinity;
            if (
              age <= 7 &&
              !(snap.date === end && age > 0 && !isYield40(symbol))
            )
              continue;
            if (snap.date === opening || snap.date === end) {
              const side = snap.date === opening ? "opening" : "closing";
              issue(
                symbol,
                side +
                  (observed
                    ? " price from " + date341(observed)
                    : " price missing"),
              );
            } else history.set(symbol, observed);
          }
        for (const [symbol, observed] of history)
          issue(
            symbol,
            observed ? "older month-end prices" : "missing month-end price",
          );
        const priorDates = [
          ...new Set(checks.flatMap((x) => x.earlier)),
        ].sort();
        const estimated =
          partial || issues.length > 0 || r.counts.staleTransfer > 0;
        // A carried balance alone cannot establish a flat return. Keep actual flat
        // observations, price movements, realized results, and recorded net income.
        const noEvidence =
          !covered &&
          !r.profit &&
          !r.earnings.income &&
          !r.earnings.fees &&
          (partial ||
            (!short &&
              r.snapshots.at(-1).marks.some((x) => !isYield40(x.symbol)))) &&
          !r.snapshots.some((snap) =>
            snap.marks.some((q) => q.observed > opening),
          ) &&
          !checks.some((x) => x.quotes.some((q) => q.last > opening));
        const unavailable = r.invalid || noEvidence;
        return {
          ...r,
          k,
          trading,
          gain: unavailable ? null : r.profit,
          rate: unavailable ? null : r.twr,
          partial,
          covered,
          positions,
          earlier: priorDates.length > 0,
          priorDates,
          estimated,
          issues,
        };
      },
    );
  }
  function timeline41(s, r) {
    return derived341(
      s,
      ["trend41", r.accounts.map((a) => a.id).sort(), r.from, r.to, r.trading],
      () => {
        const first = r.snapshots[0].date,
          span = window.AxisInvestment.days(first, r.to),
          n = Math.max(1, Math.min(span, 90));
        const dates = Array.from({ length: n + 1 }, (_, i) =>
          dayShift(first, Math.round((i * span) / n)),
        );
        const rows = axis13Snapshots(s, r.accounts, dates),
          flows = [...r.flows].sort((a, b) => a.date.localeCompare(b.date));
        let net = 0,
          j = 0;
        const gains = rows.map((x) => {
          while (j < flows.length && flows[j].date <= x.date)
            net += flows[j++].amount;
          return money(x.value - r.start - net);
        });
        return {
          dates,
          balances: rows.map((x) => x.value),
          gains,
          missing: rows.some((x) => x.coverage.missing),
        };
      },
    );
  }
  function quality41(r) {
    if (r.invalid) return "Missing valuation or transfer price";
    if (r.gain == null) return "No comparable prices in this period";
    if (r.estimated) return "* Estimated with older prices";
    return r.earlier ? "Uses previous available close" : "";
  }
  function amount41(r, percent = false) {
    if (!Number.isFinite(percent ? r.rate : r.gain)) return "—";
    return (
      (percent ? axis13Pct(r.rate) : v6Sign(r.gain)) + (r.estimated ? "*" : "")
    );
  }
  function benchmarkQuotes65(s, symbol, end) {
    return derived341(s, ["reference-prices", symbol, end], () => {
      // Prefer a closing mark over a trade on the same day. Repeated saves of
      // one observation must never turn it into two different prices.
      const byDate = new Map();
      for (const t of axis20Ordered(s)) {
        if (t.date > end) break;
        if (
          t.symbol !== symbol ||
          !["buy", "sell", "price"].includes(t.type) ||
          !(t.price > 0)
        )
          continue;
        const date = axis13Observation(t);
        if (t.type === "price" || byDate.get(date)?.type !== "price")
          byDate.set(date, { symbol, date, price: t.price, type: t.type });
      }
      return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
    });
  }
  function comparison65(s, benchmark, points, quotes) {
    if (!benchmark || !points.length) return null;
    const b = window.AxisInvestment.benchmark(
      quotes || benchmarkQuotes65(s, benchmark, points.at(-1).date),
      benchmark,
      points.map((x) => x.date),
    );
    if (b.points[0].observed === b.points.at(-1).observed) return null;
    return b;
  }
  function matched65(s, r, symbol) {
    if (!symbol) return null;
    return derived341(
      s,
      [
        "matched65",
        r.accounts.map((a) => a.id),
        r.trading,
        r.symbol,
        r.from,
        r.to,
        symbol,
      ],
      () => {
        const I = window.AxisInvestment,
          quotes = benchmarkQuotes65(s, symbol, r.to);
        const first = r.fundedFrom,
          last = r.fundedTo;
        const available = quotes.filter((q) => q.date <= last);
        const prior = available.findLast((q) => q.date <= first),
          recent = prior && I.days(prior.date, first) <= 7;
        const opening = recent
            ? first
            : available.find((q) => q.date >= first)?.date,
          end = available.at(-1)?.date;
        if (!opening || !end || opening >= end)
          return {
            missing: true,
            first: quotes[0]?.date,
            last: quotes.at(-1)?.date,
          };
        // Recalculate flows and capital between the two shared valuation dates.
        let selected = r;
        if (opening !== r.snapshots[0].date || end !== r.to) {
          selected = result41(
            s,
            r.accounts,
            "custom",
            end,
            r.trading,
            I.shift(opening, 1),
          );
          if (r.symbol) {
            const position = assetBook65(s, selected).get(r.symbol);
            selected = position ? assetReport65(s, selected, position) : null;
          }
        }
        const aligned =
          selected &&
          selected.fundedFrom === opening &&
          selected.fundedTo === end;
        const rate = aligned ? selected.rate : null;
        const path = rate != null ? performancePath65(s, selected) : [];
        const points = path.length ? path : [{ date: opening }, { date: end }];
        const ref = comparison65(s, symbol, points, available);
        if (ref?.return == null)
          return {
            missing: true,
            first: quotes[0]?.date,
            last: quotes.at(-1)?.date,
          };
        const series =
          path.length && path.every((p) => Number.isFinite(p.rate))
            ? path
            : null;
        return {
          opening,
          end,
          partial: opening !== first || end !== last,
          price: ref.return,
          rate,
          observed: ref.points[0].observed,
          estimated: !!selected?.estimated,
          series,
          tradePrice: available.some(
            (q) =>
              (q.date === ref.points[0].observed || q.date === end) &&
              q.type !== "price",
          ),
          benchmark: ref.points.map((p) =>
            p.return == null ? null : 100 * p.return,
          ),
        };
      },
    );
  }
  function productYield41(s, p) {
    return derived341(s, ["product-yield41", p.id], () => {
      const dates = [
        ...new Set(
          axis20Ordered(s)
            .filter((t) => t.product40 === p.id && t.date <= iso())
            .map((t) => t.date),
        ),
      ];
      if (dates.length < 2) return null;
      const snapshots = axis96LedgerSeries(s, dates);
      let days = 0,
        exposure = 0;
      for (let i = 1; i < dates.length; i++) {
        const value =
          snapshots[i - 1].holdings.find((h) => h.symbol === p.id)?.value || 0;
        if (value > 0) {
          const n = window.AxisInvestment.days(dates[i - 1], dates[i]);
          days += n;
          exposure += value * n;
        }
      }
      const first = balance40(s, p, dates[0]),
        q = yield23(money(balance40(s, p).total - first.total), exposure, days);
      return q && { ...q, from: dates[0], end: dates.at(-1) };
    });
  }
  function incomeRange182(rows, z, today = iso()) {
    const now = today.slice(0, 4),
      first = rows[0]?.date.slice(0, 4) || now;
    const years = Array.from({ length: +now - +first + 1 }, (_, i) =>
      String(+now - i),
    );
    const period = incomeTabs182.some(([k]) => k === z.intelPeriod)
      ? z.intelPeriod
      : "year";
    const year = years.includes(z.incomeYear182) ? z.incomeYear182 : now;
    const qNow = Math.ceil(+today.slice(5, 7) / 3),
      maxQ = year === now ? qNow : 4;
    const q = Math.min(maxQ, +z.quarter182 || maxQ);
    let from = now + "-01-01",
      to = today,
      unit = "month",
      end = today;
    if (period === "month") {
      const month =
        validPostingDate(z.analysisMonth26 + "-01") &&
        z.analysisMonth26 <= today.slice(0, 7)
          ? z.analysisMonth26
          : today.slice(0, 7);
      from = month + "-01";
      end = dayShift(axis111MonthShift(month, 1) + "-01", -1);
      unit = "day";
    }
    if (period === "year") {
      from = year + "-01-01";
      end = year + "-12-31";
    }
    if (period === "quarter") {
      from = year + "-" + String(q * 3 - 2).padStart(2, "0") + "-01";
      end = dayShift(axis111MonthShift(from.slice(0, 7), 3) + "-01", -1);
    }
    if (period === "all") {
      from = first + "-01-01";
      unit = first === now ? "month" : "year";
    }
    if (end < to) to = end;
    return { period, year, years, q, maxQ, from, to, end, unit };
  }
  function incomeSeries182(rows, r) {
    const { unit, from, to, end } = r,
      groups = [],
      size = unit === "year" ? 4 : unit === "month" ? 7 : 10;
    const totals = () => ({ total: 0, parts: {}, records: [] }),
      all = totals();
    const add = (g, x) => {
      g.total = money(g.total + x.amount);
      g.parts[x.kind] = money((g.parts[x.kind] || 0) + x.amount);
      g.records.push(x);
    };
    for (
      let key = from.slice(0, size);
      key <= end.slice(0, size);
      key =
        unit === "month"
          ? axis111MonthShift(key, 1)
          : unit === "year"
            ? String(+key + 1)
            : dayShift(key, 1)
    ) {
      const label =
        unit === "year"
          ? key
          : unit === "day"
            ? fmt181(key)
            : fmt181(key + "-01", { month: "long", year: "numeric" });
      groups.push({ ...totals(), key, label, future: key > to.slice(0, size) });
    }
    const byKey = new Map(groups.map((g) => [g.key, g]));
    for (const x of rows)
      if (x.date >= from && x.date <= to) {
        add(byKey.get(x.date.slice(0, size)), x);
        add(all, x);
      }
    return { groups, all };
  }
  function incomeScope65(s, z, today = iso()) {
    const owner = v6Owner(z),
      source = z.intelSource65 || "all";
    const receipts = incomeRecords182(s, z, today);
    const accounts = axis13Scope(s, z),
      investments = new Set(accounts.map((a) => a.id));
    const byId = new Map();
    for (const a of grouped29(s).filter((a) => v6OwnerMatch(a, z)))
      for (const component of scope29(s, [a])) byId.set(component.id, a);
    const savings = (a) => ["Savings", "HYSA", "CD"].includes(a.type);
    const allowed = (a) =>
      source === "savings"
        ? savings(a)
        : source === "investments"
          ? investments.has(a.id)
          : true;
    const recorded = new Set(receipts.map((x) => byId.get(x.sourceId)?.id));
    const options = [...new Set(byId.values())].filter(
      (a) =>
        allowed(a) &&
        (savings(a) || investments.has(a.id) || recorded.has(a.id)),
    );
    const requested = z.intelIncomeAccount65 ?? axis79ScopeId(accounts, z);
    const account = options.find((a) => a.id === requested);
    const rows = receipts.filter((x) => {
      const a = byId.get(x.sourceId);
      return a && allowed(a) && (!account || account.id === a.id);
    });
    return { source, options, account: account?.id || "", rows };
  }
  function axis44Income(s, accounts, from, to) {
    return derived341(
      s,
      [
        "axis44Income",
        accounts.map((a) => [a.id, !!a.marketOnly]).sort(),
        from,
        to,
      ],
      () => computeAxis44Income(s, accounts, from, to),
    );
  }
  function incomeRecords182(s, z, today = iso()) {
    return derived341(s, ["income-records87", v6Owner(z), today], () =>
      buildIncome87(s, z, today),
    );
  }
  function computeAxis44Income(s, accounts, from, to) {
    const ids = new Set(accounts.map((a) => a.id)),
      ctx = v102Context(s),
      byKind = {},
      byAccount = {},
      byMonth = {},
      rows = [];
    let unattributed = 0;
    const marketOnly = accounts.some((a) => a.marketOnly);
    const income = derived341(s, ["income-only87"], () =>
      s.transactions.filter((t) => t.type === "income"),
    );
    for (const t of income) {
      if ((t.product40 && marketOnly) || t.date < from || t.date > to) continue;
      const e = v102Effective(s, t, ctx),
        a = v90Hierarchy(s) ? v90Activity(s, t, ctx.loans) : null,
        c = catName(s, t),
        posted = ids.has(t.account),
        fallback = a
          ? a.type === "Income" && a.category === "Investments" && !a.excluded
          : [
              "Interest",
              "Dividends",
              "Dividend",
              "Rewards",
              "Investment Rewards",
            ].includes(c);
      if (e ? !ids.has(e.earningsSourceAccount) : !(posted && fallback))
        continue;
      const kind =
          e?.earningsKind ||
          (a
            ? v107EarningKind(a.subcategory)
            : {
                Interest: "interest",
                Dividend: "dividend",
                Dividends: "dividend",
              }[c]) ||
          "unclassified",
        source = e?.earningsSourceAccount || t.account;
      if (!e) unattributed++;
      const month = t.date.slice(0, 7);
      byKind[kind] = (byKind[kind] || 0) + t.amount;
      byAccount[source] = (byAccount[source] || 0) + t.amount;
      byMonth[month] = (byMonth[month] || 0) + t.amount;
      rows.push({ id: t.id, amount: t.amount, date: t.date, kind, source });
    }
    const rounded = (o) =>
      Object.fromEntries(Object.entries(o).map(([k, v]) => [k, money(v)]));
    return {
      total: money(rows.reduce((n, t) => n + t.amount, 0)),
      count: rows.length,
      unattributed,
      byKind: rounded(byKind),
      byAccount: rounded(byAccount),
      byMonth: rounded(byMonth),
      rows,
    };
  }
  return {
    validWindow65,
    window65,
    report65,
    result41,
    timeline41,
    quality41,
    amount41,
    comparison65,
    matched65,
    productYield41,
    incomeRange182,
    incomeSeries182,
    incomeScope65,
    axis44Income,
    incomeRecords182,
  };
};
