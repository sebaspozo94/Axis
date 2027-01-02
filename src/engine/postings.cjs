"use strict";
module.exports = function postings({ iso }) {
  const isDailyQuote = (t) =>
    t?.type === "price" && String(t.id).startsWith("daily-quote-v1:");
  const chronological = (a, b) =>
    a.date.localeCompare(b.date) ||
    Number(isDailyQuote(a)) - Number(isDailyQuote(b));
  const trade = (t) => ["buy", "sell", "price", "asset_transfer"].includes(t);
  const receiptDate = (t) =>
    t.type === "transfer" ? t.destinationDate || t.date : t.date;
  const validPostingDate = (d) =>
    typeof d === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d &&
    d <= iso();
  const accountPostingDate = (t, account) =>
    t.type === "transfer" && account === t.to ? receiptDate(t) : t.date;
  const dateMatches = (t, from, to, account) => {
    const inRange = (d) => (!from || d >= from) && (!to || d <= to);
    return t.type === "transfer" && !account
      ? inRange(t.date) || inRange(receiptDate(t))
      : inRange(accountPostingDate(t, account));
  };
  // A transfer can affect two different reports. Use each in-scope posting
  // once, preferring the send date if the same view contains both legs.
  function postingDays48(t, scope) {
    const sent = !scope || scope.has(t.account);
    if (t.type !== "transfer")
      return sent || (t.type === "asset_transfer" && scope.has(t.to))
        ? [t.date]
        : [];
    const received = !scope || scope.has(t.to);
    const date = receiptDate(t);
    if (!sent) return received ? [date] : [];
    return received && date !== t.date ? [t.date, date] : [t.date];
  }
  const dayShift = (d, n) =>
    new Date(Date.parse(d + "T00:00:00Z") + n * 86400000)
      .toISOString()
      .slice(0, 10);
  return {
    isDailyQuote,
    chronological,
    trade,
    receiptDate,
    validPostingDate,
    accountPostingDate,
    dateMatches,
    postingDays48,
    dayShift,
  };
};
