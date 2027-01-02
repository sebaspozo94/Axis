"use strict";
const { cents } = require("../engine/money.cjs");
function duplicates(rows) {
  const groups = new Map();
  for (const t of rows) {
    if (t.type === "price") continue;
    const k = JSON.stringify([
      t.date,
      t.destinationDate || t.date,
      t.account,
      t.to || "",
      t.type,
      cents(t.amount),
      t.symbol || "",
      t.units || 0,
      t.price || 0,
      t.fee || 0,
      String(t.note || "")
        .trim()
        .toLowerCase(),
    ]);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(t);
  }
  return [...groups.values()].filter((g) => g.length > 1);
}
function recurring(
  rows,
  category,
  end,
  allowed = [
    "Housing",
    "Utilities & Communications",
    "Subscriptions & Software",
    "Utilities",
    "Subscriptions",
  ],
) {
  const g = new Map();
  const cutoff = new Date(end + "T00:00:00Z");
  cutoff.setUTCDate(1);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - 6);
  const start = cutoff.toISOString().slice(0, 10);
  for (const t of rows) {
    if (
      t.type !== "expense" ||
      t.date < start ||
      t.date >= end.slice(0, 7) + "-01"
    )
      continue;
    const c = category(t);
    if (!allowed.includes(c)) continue;
    let label =
        String(t.note || "")
          .trim()
          .split(/\s+\|\s+/)[0]
          .replace(/\b\d{4,}\b/g, "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 80) || c,
      k = JSON.stringify([t.account, c, label]);
    if (!g.has(k))
      g.set(k, {
        label,
        category: c,
        account: t.account,
        months: new Map(),
        last: "",
      });
    let r = g.get(k),
      m = t.date.slice(0, 7);
    r.months.set(m, (r.months.get(m) || 0) + t.amount);
    if (t.date > r.last) r.last = t.date;
  }
  return [...g.values()]
    .filter((r) => r.months.size >= 3)
    .map((r) => ({
      ...r,
      monthly: cents(
        [...r.months.values()].reduce((a, b) => a + b, 0) / r.months.size,
      ),
      count: r.months.size,
    }))
    .sort((a, b) => b.monthly - a.monthly);
}
function monthStats(rows, excludePartial) {
  const included = excludePartial ? rows.filter((x) => !x.partial) : rows;
  return {
    count: included.length,
    average: included.length
      ? cents(included.reduce((a, b) => a + b.total, 0) / included.length)
      : null,
  };
}
module.exports = { duplicates, recurring, monthStats };
