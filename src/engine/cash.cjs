"use strict";
const { cents } = require("../engine/money.cjs");
function cashMovements(rows, scope, from = "", to = "9999-99-99") {
  const within = (d) => (!from || d >= from) && d <= to;
  const out = {};
  const add = (id, v) => {
    if (id && (!scope || scope.has(id))) out[id] = cents((out[id] || 0) + v);
  };
  for (const t of rows) {
    if (t.type === "transfer") {
      if (within(t.date)) add(t.account, -t.amount);
      if (within(t.destinationDate || t.date)) add(t.to, t.amount);
      continue;
    }
    if (!within(t.date)) continue;
    if (t.type === "income") add(t.account, t.amount);
    if (t.type === "expense") add(t.account, -t.amount);
    if (t.type === "buy") add(t.account, -t.amount - (t.fee || 0));
    if (t.type === "sell") add(t.account, t.amount - (t.fee || 0));
  }
  return out;
}
function cashFunding(rows, scope, from = "", to = "9999-99-99") {
  const within = (d) => (!from || d >= from) && d <= to;
  let inflow = 0,
    outflow = 0;
  for (const t of rows) {
    if (t.type !== "transfer") continue;
    const a = scope.has(t.account),
      b = scope.has(t.to);
    if (a === b) continue;
    if (b && within(t.destinationDate || t.date)) inflow += t.amount;
    else if (a && within(t.date)) outflow += t.amount;
  }
  return {
    inflow: cents(inflow),
    outflow: cents(outflow),
    net: cents(inflow - outflow),
  };
}
function pendingTransfers(rows, asOf, ids) {
  return rows
    .filter(
      (t) =>
        t.type === "transfer" &&
        (!ids || ids.has(t.account) || ids.has(t.to)) &&
        t.date <= asOf !== (t.destinationDate || t.date) <= asOf,
    )
    .map((t) => ({
      id: t.id,
      source: t.account,
      destination: t.to,
      sourceDate: t.date,
      destinationDate: t.destinationDate || t.date,
      amount: t.amount,
      direction:
        t.date <= asOf ? "Awaiting receipt" : "Receipt before withdrawal",
    }))
    .sort(
      (a, b) =>
        a.sourceDate.localeCompare(b.sourceDate) || a.id.localeCompare(b.id),
    );
}
module.exports = { cashMovements, cashFunding, pendingTransfers };
