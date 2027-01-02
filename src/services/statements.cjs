"use strict";
const { cents } = require("../engine/money.cjs");
function statementStatus(a, computed, today) {
  if (!a.reconciledOn) return { status: "Not yet verified", days: null };
  const days = Math.round(
    (Date.parse(today) - Date.parse(a.reconciledOn)) / 86400000,
  );
  if (
    !Number.isFinite(days) ||
    days < 0 ||
    !Number.isFinite(a.reconciledBalance) ||
    !Number.isFinite(computed)
  )
    return { status: "Verification needs review", days: null };
  return {
    status:
      Math.abs(cents(computed - a.reconciledBalance)) > 0.005
        ? "Changed since verification"
        : days > 45
          ? "Older verification"
          : "Verified statement",
    days,
  };
}
function statementHistory(a) {
  const rows = (a.reconciliationHistory || []).map((r) => ({ ...r }));
  if (
    a.reconciledOn &&
    Number.isFinite(a.reconciledBalance) &&
    !rows.some(
      (r) => r.date === a.reconciledOn && r.balance === a.reconciledBalance,
    )
  )
    rows.push({ date: a.reconciledOn, balance: a.reconciledBalance });
  return rows.sort(
    (x, y) =>
      y.date.localeCompare(x.date) ||
      (y.verifiedAt || "").localeCompare(x.verifiedAt || ""),
  );
}
function recordStatement(a, date, balance, verifiedAt) {
  const history = statementHistory(a);
  if (!history.some((r) => r.date === date && r.balance === balance))
    history.unshift({ date, balance, verifiedAt });
  return {
    ...a,
    reconciledOn: date,
    reconciledBalance: balance,
    reconciliationHistory: history,
  };
}
module.exports = { statementStatus, statementHistory, recordStatement };
