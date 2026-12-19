// V18 projections operate on derived rows only. No storage or posting API.
(function (root) {
  'use strict';
  const cents = (x) => Math.round(x * 100) / 100,
    sum = (rows, fn) => cents(rows.reduce((s, x) => s + fn(x), 0));
  function available(p, until, reserve, buffer) {
    if (
      !p ||
      !until ||
      !p.points.slice(1).some((x) => x.date === until) ||
      p.invalid.length ||
      ![reserve, buffer].every((v) => Number.isFinite(v) && v >= 0)
    )
      return null;
    const bills = p.events.filter((e) => e.date <= until && e.delta < 0),
      due = sum(bills, (e) => -e.delta);
    return { bills, due, balance: cents(p.start - due - reserve - buffer) };
  }
  function scenario(p, date, amount, buffer, mode) {
    if (
      !date ||
      !p.points.slice(1).some((x) => x.date === date) ||
      ![amount, buffer].every((x) => Number.isFinite(x) && x >= 0 && x <= 1e9) ||
      !['once', 'monthly', 'pause', 'spread'].includes(mode)
    )
      return null;
    const months = new Set(),
      day = +date.slice(8),
      removed = new Map();
    if (mode === 'pause')
      for (const e of p.events)
        if (e.kind === 'income' && e.date >= date) removed.set(e.date, (removed.get(e.date) || 0) + e.delta);
    let change = 0;
    const points = p.points.map((x) => {
      if (x.date >= date) {
        const m = x.date.slice(0, 7),
          last = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();
        if (mode === 'spread') change = amount * (1 + (Date.parse(x.date) - Date.parse(date)) / 86400000) / 30;
        else if (mode === 'pause') change += removed.get(x.date) || 0;
        else if (
          mode === 'once' ? x.date === date : !months.has(m) && +x.date.slice(8) === Math.min(day, last)
        ) {
          change += amount;
          months.add(m);
        }
      }
      return { date: x.date, value: cents(x.value - change) };
    });
    const low = points.reduce((a, b) => (b.value < a.value ? b : a));
    return {
      points,
      low,
      margin: cents(low.value - buffer),
      end: points.at(-1).value,
      breach: points.find((x) => x.value < buffer)?.date,
    };
  }
  function estimate(spent, fixed, elapsed, days) {
    return cents(spent + (Math.max(0, spent - fixed) * (days - elapsed)) / elapsed);
  }
  function search(query) {
    const terms = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .map((t) => {
        const m = /^(>=|<=|>|<|=)\$?(\d+(?:\.\d+)?)$/.exec(t);
        if (!m) return (_, hay) => hay.includes(t);
        const v = +m[2];
        return (x) => ({ '>': x > v, '<': x < v, '=': x === v, '>=': x >= v, '<=': x <= v })[m[1]];
      });
    return (amount, fields) => {
      const hay = fields.join(' ').toLowerCase();
      return terms.every((t) => t(amount, hay));
    };
  }
  function trades(q, amount, allowSales, buys) {
    if (!q.validTargets || !Number.isFinite(amount) || amount < 0 || amount > 1e9 || !buys) return null;
    const total = cents(q.invested + amount),
      ordered = q.drift.slice().sort((a, b) => a.target - b.target);
    let left = cents(amount);
    return ordered.map((x, i) => {
      const change = allowSales
        ? i === ordered.length - 1
          ? left
          : cents((total * x.target) / 100 - x.value)
        : buys.find((b) => b.symbol === x.symbol)?.add || 0;
      left = cents(left - change);
      return { ...x, change, after: (100 * (x.value + change)) / total };
    });
  }
  const api = { available, scenario, estimate, search, trades };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Axis18 = api;
})(typeof window === 'object' ? window : globalThis);
