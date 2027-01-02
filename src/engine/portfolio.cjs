"use strict";
module.exports = function portfolio({ iso, daysAgo, n }) {
  const money = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
  const posKey = (a, s) => JSON.stringify([a, s]);
  const lendingSymbol = "SIRLOINUSDC";

  const F6 = require("../state/cache.cjs");
  const postings = require("./postings.cjs")({ iso });
  const { chronological, trade, receiptDate, dayShift } = postings;
  const revisions = require("../state/revisions.cjs")({
    iso,
    chronological,
    F6,
  });
  const { axis20Ordered, axis20Transfers, axis140ViewRevision } = revisions;
  const replay = require("./replay.cjs")({
    money,
    lendingSymbol,
    posKey,
    axis20Ordered,
    axis20Transfers,
    receiptDate,
    trade,
  });
  const { axis96Replay } = replay;
  function latestSavedPrices(s, until = iso()) {
    const latest = new Map();
    for (const t of s.transactions
      .filter((t) => t.type === "price" && t.date <= until && t.price > 0)
      .sort(chronological))
      latest.set(t.symbol, t);
    return [...latest.values()].sort((a, b) =>
      a.symbol.localeCompare(b.symbol),
    );
  }
  function scopedTransit(l, ids) {
    return money(
      (l.inTransit || [])
        .filter((t) => !ids || (ids.has(t.account) && ids.has(t.to)))
        .reduce((v, t) => v + t.adjustment, 0),
    );
  }
  function ledgerTotal(l, ids) {
    return money(
      Object.entries(l.balances).reduce(
        (v, [k, b]) => v + (!ids || ids.has(k) ? b : 0),
        0,
      ) + scopedTransit(l, ids),
    );
  }
  function axis140LedgerCopy(x) {
    return {
      ...x,
      cash: { ...x.cash },
      balances: { ...x.balances },
      holdings: x.holdings.map((h) => ({ ...h })),
      inTransit: x.inTransit.map((t) => ({ ...t })),
      realizedByAccount: { ...x.realizedByAccount },
      realizedByPosition: { ...x.realizedByPosition },
    };
  }
  function ledger(s, until = "9999-99-99", ordered = null) {
    const r = !ordered && axis140ViewRevision(s);
    if (!r) return axis96Replay(s, [until], ordered, false)[0];
    return axis140LedgerCopy(
      F6.boundedCache(
        r.ledger,
        until,
        () => axis96Replay(s, [until], null, false)[0],
        8,
      ),
    );
  }
  // For cent-exact cash values, addition order is immaterial within this conservative bound.
  // Fractional-cent fees or unusually large totals use the original per-date replay.
  function axis96LedgerSeries(s, dates, ordered = axis20Ordered(s)) {
    if (dates.length === 1 && ordered === axis20Ordered(s))
      return [ledger(s, dates[0])];
    if (dates.length < 2 || dates.some((d, i) => i > 0 && d < dates[i - 1]))
      return dates.map((d) => ledger(s, d, ordered));
    let sum = 0;
    const safe = (v) =>
      Number.isFinite(v) && money(v) === v && (sum += Math.abs(v)) <= 1e9;
    if (
      !s.accounts.every((a) => safe(a.opening)) ||
      !ordered.every(
        (t) =>
          safe(t.amount) && (!["buy", "sell"].includes(t.type) || safe(t.fee)),
      )
    )
      return dates.map((d) => ledger(s, d, ordered));
    return axis96Replay(s, dates, ordered, true);
  }
  function balances(s, until = "9999-99-99") {
    return ledger(s, until).balances;
  }
  function net(s, until) {
    return ledgerTotal(ledger(s, until));
  }
  const historyCache = new WeakMap();
  function history(s, period, from, to) {
    const cacheKey = JSON.stringify([period, from, to, iso()]);
    let cache = historyCache.get(s);
    if (!cache) {
      cache = new Map();
      historyCache.set(s, cache);
    }
    return F6.boundedCache(
      cache,
      cacheKey,
      () => historyCompute(s, period, from, to),
      6,
    );
  }
  function historyCompute(s, period, from, to, ids) {
    const end = iso(),
      ordered = axis20Ordered(s);
    let first = end;
    if (period === "all" || (period === "custom" && !from)) {
      for (const t of ordered) {
        if (t.date < first) first = t.date;
        if (receiptDate(t) < first) first = receiptDate(t);
      }
    }
    // The first point is the closing balance before the first included day.
    const b = period === "custom" && to && to < end ? to : end;
    const startDay =
      period === "custom"
        ? from || first
        : period === "all"
          ? first
          : period === "ytd"
            ? end.slice(0, 4) + "-01-01"
            : null;
    if (startDay && startDay > b) return null;
    const a = startDay ? dayShift(startDay, -1) : daysAgo(period);
    const start = Date.parse(a + "T00:00:00Z"),
      span = (Date.parse(b + "T00:00:00Z") - start) / 86400000,
      steps = Math.min(span, 365);
    const dates = Array.from({ length: steps + 1 }, (_, i) =>
      new Date(start + Math.round((span * i) / Math.max(1, steps)) * 86400000)
        .toISOString()
        .slice(0, 10),
    );
    if (dates.length === 1) dates.push(dates[0]);
    const vals = axis96LedgerSeries(s, dates, ordered).map((l) =>
      ledgerTotal(l, ids),
    );
    return { a, b, dates, vals };
  }
  function v91MovementValue(t) {
    return Math.abs(
      t.type === "buy"
        ? n(t.amount) + n(t.fee)
        : t.type === "sell"
          ? n(t.amount) - n(t.fee)
          : n(t.amount),
    );
  }
  const axis12Rate = (income, savings) =>
    income > 0 ? (100 * savings) / income : null;
  function reportTotals47(income, expense) {
    income = money(income);
    expense = money(expense);
    const savings = money(income - expense);
    return { income, expense, savings, rate: axis12Rate(income, savings) };
  }
  return {
    ...postings,
    ...revisions,
    ...replay,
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
  };
};
