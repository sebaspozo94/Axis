"use strict";
const viewKeys = [
  "activityView",
  "activityChartPeriod",
  "activityChartLevel",
  "activityCalendarDay",
  "activityMonth",
  "activityYear",
  "activitySubcategory",
  "activityExpenseNet",
  "activityGroupKind",
  "activityIncomeDetail",
  "activityBudgetNet",
  "activityFrom",
  "activityTo",
  "activityAccount",
  "activitySearch",
  "activityCategory",
  "activityType",
  "activityOwner",
  "activityReview",
  "activityMin",
  "activityMax",
  "activitySort",
  "activityInvestment",
  "activityQuick",
  "householdOwner",
];
function filterView(z) {
  const view = Object.fromEntries(
    viewKeys
      .filter(
        (k) =>
          Object.hasOwn(z, k) &&
          (z[k] === null ||
            typeof z[k] === "boolean" ||
            (typeof z[k] === "string" && z[k].length <= 500)),
      )
      .map((k) => [k, z[k]]),
  );
  const path = z.activityChartPath,
    limit =
      view.activityChartLevel === "subcategory"
        ? 2
        : view.activityChartLevel === "category"
          ? 1
          : 0;
  if (
    view.activityView === "charts" &&
    Array.isArray(path) &&
    path.length &&
    path.length <= limit &&
    ["", "Income", "Expense", "Other Movement"].includes(path[0]) &&
    path.every((x) => typeof x === "string" && x.length <= 500)
  ) {
    view.activityChartPath = path.slice();
  }
  return view;
}
function changeViews(rows, op) {
  if (!Array.isArray(rows) || rows.length > 5)
    throw Error("Saved views could not be read.");
  const name = String(op.name || "").trim();
  if (!name || name.length > 40)
    throw Error("Use a view name of 1–40 characters.");
  if (op.kind === "remove") return rows.filter((r) => r.name !== name);
  if (op.kind !== "save") throw Error("Unknown view operation.");
  const others = rows.filter((r) => r.name !== name);
  if (others.length >= 5)
    throw Error("Keep up to five saved views. Delete one first.");
  return [...others, { name, filters: filterView(op.filters || {}) }].sort(
    (a, b) => a.name.localeCompare(b.name),
  );
}
module.exports = { filterView, changeViews };
