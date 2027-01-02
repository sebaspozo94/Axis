"use strict";
module.exports = function createReports({
  $,
  Axis50Changes,
  Axis50Ring,
  Axis79Carousel,
  activityDefaults,
  axis12AttributionCard,
  axis12FmtRate,
  axis13Allocation,
  axis13Report,
  axis30ReportConsistency,
  axis44Income,
  axis80Memo,
  budgetPct341,
  budgetStatus34,
  button,
  card,
  colors,
  dayShift,
  fold,
  groups29,
  incomeRange182,
  isYield40,
  iso,
  meter25,
  money,
  pair,
  pct,
  periods181,
  pref181,
  result41,
  scope29,
  span47,
  stack18,
  sub,
  tabs181,
  tileBox22,
  tileLabel22,
  usd,
  v110Chart,
  v111AssetColor,
  v6Owner,
  v6Sign,
  v7Cached,
  v7Line,
  v82Hierarchy,
  v88Treemap,
}) {
  function axisWealthReport(app) {
    const z = app.state;
    return $(
      "div",
      { className: "stack" },
      card(
        "Wealth attribution",
        "What contributed to household net worth changes?",
        z.analyticsShowAttribution
          ? axis12AttributionCard(app)
          : button(
              "Calculate wealth attribution",
              () => app.setState({ analyticsShowAttribution: true }),
              "secondary",
            ),
        $(
          "small",
          { className: "fine" },
          "Household-wide calculation. Net worth history remains on Dashboard.",
        ),
      ),
      button("View Dashboard", () => app.go("overview"), "text"),
    );
  }
  function trendDelta47({ prior, current, custom }, kind) {
    if (!current.count) return "No recorded activity in this period.";
    if (kind === "rate" && current.rate === null)
      return "Rate unavailable without positive income.";
    if (custom) return "Totals cover the selected dates.";
    if (!prior || prior[kind] === null) return "No comparable earlier period.";
    const d = money(current[kind] - prior[kind]);
    return $(
      "span",
      null,
      $(
        "b",
        {
          style: {
            color:
              d === 0
                ? "var(--muted)"
                : d > 0 === (kind !== "expense")
                  ? "var(--positive)"
                  : "var(--danger)",
          },
        },
        !d
          ? "No change"
          : kind === "rate"
            ? (d > 0 ? "+" : "") + d.toFixed(2) + " pp"
            : v6Sign(d),
      ),
      " vs " + span47(prior),
    );
  }
  function history25(app, account) {
    const z = app.state,
      k = z.historyPeriod25 || "year";
    const market = z.view33 !== "all",
      r = v7Cached(
        z.data,
        JSON.stringify([
          market ? "market33" : "axis13",
          v6Owner(z),
          account,
          k,
          iso(),
        ]),
        () => axis13Report(z.data, z, account, k, iso(), market),
      );

    return stack18(
      tabs181(
        "Allocation history range",
        [...periods181, ["30", "30D"], ["90", "90D"], ["365", "365D"]],
        k,
        (v) =>
          app.setState({
            historyPeriod25: v,
            intelAllocationDate: "",
            intelAllocationSelected: "",
          }),
      ),
      axis13Allocation(app, r),
    );
  }
  function axis30ConsistencyPanel(app) {
    const s = app.state.data,
      z = app.state,
      open = z.axis30ConsistencyOpen === true;
    return card(
      "Report consistency",
      "Read-only cross-check · all owners",
      button(
        open ? "Hide comparison" : "Check financial report totals",
        () => app.setState({ axis30ConsistencyOpen: !open }),
        "secondary",
      ),
      open &&
        (() => {
          try {
            const r = v7Cached(s, "axis30-report-check", () =>
                axis30ReportConsistency(s, {}),
              ),
              recent = v7Cached(s, "axis30-report-recent", () =>
                axis30ReportConsistency(
                  s,
                  {},
                  dayShift(iso(), -1),
                  dayShift(iso(), -30),
                ),
              ),
              line = (label, v) =>
                v7Line(label, v === null ? "Not assessed" : usd(v));
            return $(
              "div",
              { className: "stack" },
              v7Line("Non-price records checked", String(r.count)),
              line("Recorded income", r.income),
              line("Net expenses (summary)", r.netExpense),
              line("Sum of summary categories", r.categoryTotal),
              line("Detailed spending report", r.details),
              line("Summary minus category total", r.categoryResidual),
              line("Summary minus detailed spending", r.detailResidual),
              line(
                "Last 30 completed days: summary minus detail",
                recent.detailResidual,
              ),
              v7Line("Excluded bookkeeping records", String(r.excluded)),
              line("Income tagged as excluded", r.excludedIncome),
              line("Net expense tagged as excluded", r.excludedExpense),
              v7Line("Unresolved classifications", String(r.unknown)),
              ((r.detailResidual !== null &&
                Math.abs(r.detailResidual) > 0.005) ||
                Math.abs(r.categoryResidual) > 0.005) &&
                $(
                  "p",
                  { className: "negative", role: "alert" },
                  "Report totals differ. Review excluded bookkeeping allocations and category metadata before interpreting the discrepancy. No records or report definitions were changed.",
                ),
              $(
                "p",
                { className: "fine" },
                "Checks the existing summary and detailed spending paths against one another. Equal totals do not establish bank statement accuracy. Owner-filtered reports and historical statement checks remain separate.",
              ),
            );
          } catch (e) {
            return $(
              "p",
              { role: "alert", className: "negative" },
              "Consistency check could not complete. No records changed.",
            );
          }
        })(),
    );
  }
  function axis48CompareSummary(ka, kb, a, b, ar, br) {
    const rows = [
        ["Income", a.income, b.income],
        ["Net expenses", a.expense, b.expense],
        ["Net savings", a.surplus, b.surplus],
        ["Savings rate", ar, br],
      ],
      fmt = (v, r) => (r ? axis12FmtRate(v) : usd(v));
    const delta = money(a.surplus - b.surplus);
    return stack18(
      $(
        "div",
        { className: "summary22" },
        $("small", null, "Change in net savings · " + ka + " vs " + kb),
        $(
          "strong",
          { className: delta < 0 ? "negative" : delta > 0 ? "positive" : "" },
          v6Sign(delta),
        ),
        $(
          "small",
          null,
          "Income " +
            v6Sign(money(a.income - b.income)) +
            " · Net expenses " +
            v6Sign(money(a.expense - b.expense)),
        ),
      ),
      ...rows.map(([name, x, y], i) => {
        const d = x === null || y === null ? null : money(x - y),
          rate = i === 3,
          max = Math.max(Math.abs(x), Math.abs(y));
        return $(
          "div",
          { className: "compare25", key: name },
          $(
            "div",
            { className: "cash-row" },
            $("b", null, name),
            $(
              "strong",
              {
                className: !d
                  ? ""
                  : (i === 1 ? d < 0 : d > 0)
                    ? "positive"
                    : "negative",
              },
              d === null
                ? "—"
                : rate
                  ? (d > 0 ? "+" : "") + d.toFixed(1) + " pp"
                  : v6Sign(d),
            ),
          ),
          ...[x, y].map((v, j) =>
            $(
              "div",
              { className: "line25", key: j },
              $("small", null, j ? kb : ka),
              v === null
                ? $("span")
                : meter25(
                    Math.abs(v),
                    max,
                    v < 0
                      ? "var(--danger)"
                      : j
                        ? "var(--muted)"
                        : "var(--accent)",
                  ),
              $("span", null, fmt(v, rate)),
            ),
          ),
        );
      }),
    );
  }
  function axis48CompareChanges(changes, ka, kb, app, a, z) {
    const rows = changes
        .filter((r) => Math.abs(r.value) >= 0.005)
        .map((r) => ({
          category: r.name,
          actual: r.x,
          typical: r.y,
          delta: r.value,
          percent: r.y > 0 ? (100 * r.value) / r.y : null,
        })),
      drill = (category) =>
        app.go("transactions", {
          ...activityDefaults,
          activityFrom: a.from,
          activityTo: a.to,
          activityOwner: v6Owner(z),
          activityCategory: category,
          activityBudgetNet: true,
        });
    return rows.length
      ? $(
          "div",
          { className: "stack" },
          $(
            "small",
            { className: "fine" },
            ka + " / " + kb + " · tap a category to inspect",
          ),
          axis47Changes(rows.slice(0, 5), drill, rows, ka + " / " + kb),
          rows.length > 5 &&
            fold(
              "More categories (" + (rows.length - 5) + ")",
              axis47Changes(rows.slice(5), drill, rows, ka + " / " + kb),
            ),
        )
      : $("p", { className: "fine" }, "No recorded change.");
  }
  function travel25(app, trips) {
    if (trips.length === 1 && trips[0].label === "Unassigned trip")
      return stack18(
        button(
          "Assign expenses to a trip",
          (e) => {
            const details = Array.from(
              document.querySelectorAll("details"),
            ).find(
              (d) =>
                d.querySelector("summary")?.textContent ===
                "Assign travel expenses",
            );
            if (details) {
              details.open = true;
              details.scrollIntoView({ block: "start" });
            }
          },
          "secondary",
        ),
        fold("View allocation", travelMap27(app, trips)),
      );
    return travelMap27(app, trips);
  }
  function travelMap27(app, trips) {
    const positive = trips
        .filter((x) => x.net > 0)
        .sort((a, b) => b.net - a.net),
      total = positive.reduce((n, x) => n + x.net, 0);
    if (!total) return null;
    const tiles = v88Treemap(
      positive.map((x, i) => ({
        name: x.label,
        value: x.net,
        weight: (100 * x.net) / total,
        color: pref181(i, colors[i % colors.length]),
      })),
    );
    const chosen = tiles.find((x) => x.name === app.state.travelTile25);
    const map = $(
      "div",
      {
        className: "v91-map v110-holdings-map",
        role: "group",
        "aria-label": "Travel allocation treemap",
      },
      ...tiles.map((r) =>
        $(
          "button",
          {
            type: "button",
            key: r.name,
            className:
              "v91-tile v110-holding-tile" +
              (chosen === r ? " v91-active" : chosen ? " v91-dim" : ""),
            "aria-label": r.name + " " + pct(r.weight),
            "aria-pressed": chosen === r,
            style: tileBox22(r, r.color),
            onClick: () =>
              app.setState({ travelTile25: chosen === r ? "" : r.name }),
          },
          tileLabel22(r, r.name, r.weight),
        ),
      ),
    );
    return stack18(
      v110Chart(tiles, map, "TRIPS"),
      chosen &&
        v7Line(chosen.name, usd(chosen.value) + " · " + pct(chosen.weight)),
      $(
        "small",
        { className: "fine" },
        "Share of positive net spending by trip. Tap a segment to highlight it or a trip below for transactions.",
      ),
    );
  }
  function axis47Changes(
    rows,
    drill,
    all = rows,
    periodText = "last 30 days / typical 30 days",
  ) {
    return $(
      "div",
      { "aria-label": "Net expense changes by category" },
      $(Axis50Changes, { rows, drill, all, periodText }),
    );
  }
  function axis50Color(s, kind, name) {
    const keys = Object.keys(v82Hierarchy(s)?.[kind] || {}),
      i = keys.indexOf(name);
    return i < 0
      ? v111AssetColor(name)
      : [...colors, "#9b805e", "#786d9c", "#ad776c", "#50658b"][i % 12];
  }
  function axis47Spending(s, r, drill, allActivity) {
    const items = [
      ...r.top.map((x) => ({
        name: x.category,
        value: x.net,
        color: axis50Color(s, "expense", x.category),
      })),
      {
        name: "Other categories",
        value: Math.max(
          0,
          money(r.positiveTotal - r.top.reduce((v, x) => v + x.net, 0)),
        ),
        color: "#64748b",
        other: true,
      },
    ].filter((x) => x.value > 0);
    return $(Axis50Ring, {
      items,
      label: "Spending categories",
      onInspect: (x) => (x.other ? allActivity() : drill(x.name)),
    });
  }
  function axis47ExpenseSlide(x, app) {
    const t = app.state.data.transactions.find((t) => t.id === x.id),
      title = t?.note?.trim() || x.category,
      scale = Math.max(x.amount, x.median, 1);
    return $(
      "article",
      { className: "axis32-slide axis47-expense", key: x.id },
      $(
        "div",
        { className: "axis47-expense-head" },
        $(
          "small",
          null,
          x.category + (x.subcategory ? " / " + x.subcategory : ""),
        ),
        $("h3", null, title),
        $("small", null, x.date),
      ),
      ...[
        [x.amount, "Recorded expense", "var(--accent)"],
        [x.median, "Typical expense", "var(--muted)"],
      ].map(([v, label, color]) =>
        $(
          "div",
          { className: "axis47-expense-bar", key: label },
          $(
            "div",
            { className: "axis47-change-head" },
            $("span", null, label),
            $("b", null, usd(v)),
          ),
          $(
            "div",
            { className: "axis47-bar-track" },
            $("i", {
              style: { width: (v / scale) * 100 + "%", background: color },
            }),
          ),
        ),
      ),
      v7Line("Above typical", v6Sign(money(x.amount - x.median))),
      $(
        "small",
        null,
        "Typical = median of " +
          x.count +
          " prior purchases in this category/subcategory.",
      ),
      button(
        "View transaction",
        () => {
          const item = app.state.data.transactions.find((t) => t.id === x.id);
          if (item)
            app.setState({ modal: { kind: "transactionDetail", item } });
        },
        "secondary",
      ),
    );
  }
  function reviewBudget25(q, drill) {
    const b = q.budget,
      remaining = money(b.limit - b.tracked),
      rows = b.limits
        .slice()
        .sort((a, c) => c.spent / c.limit - a.spent / a.limit);
    const color = (spent, limit) =>
      spent > limit
        ? "var(--danger)"
        : budgetStatus34({ spent, limit }) === "near"
          ? "var(--warning)"
          : "var(--accent)";
    const category = (x) =>
      $(
        "div",
        { key: x.category },
        $(
          "div",
          { className: "cash-row" },
          button(x.category, () => drill(x.category), "text"),
          $("strong", null, usd(x.spent) + " / " + usd(x.limit)),
        ),
        meter25(x.spent, x.limit, color(x.spent, x.limit)),
        x.spent > x.limit &&
          $(
            "small",
            { className: "negative" },
            usd(money(x.spent - x.limit)) + " over",
          ),
      );
    return stack18(
      $(
        "div",
        { className: "summary22" },
        $(
          "small",
          null,
          remaining < 0 ? "Over budget" : "Remaining in tracked categories",
        ),
        $(
          "strong",
          { className: remaining < 0 ? "negative" : "positive" },
          usd(Math.abs(remaining)),
        ),
        meter25(b.tracked, b.limit, color(b.tracked, b.limit)),
        $(
          "small",
          null,
          usd(b.tracked) +
            " of " +
            usd(b.limit) +
            " · " +
            budgetPct341(b.tracked, b.limit),
        ),
      ),
      v7Line("Categories over limit", b.over.length + " / " + rows.length),
      ...rows.slice(0, 3).map(category),
      rows.length > 3 &&
        fold(
          "Other limits · " + (rows.length - 3),
          ...rows.slice(3).map(category),
        ),
    );
  }
  function observations25(app, q) {
    return $(Axis79Carousel, {
      key: q.key + q.owner,
      region: "Monthly observations",
      unit: "observation",
      rows: q.notes,
      renderCard: (x, i, current) =>
        $(
          "article",
          {
            className: "axis32-slide note25",
            key: x.id,
            inert: i === current ? undefined : "",
            "aria-hidden": i !== current,
          },
          $("b", null, x.title),
          $(
            "strong",
            { className: x.level === "warning" ? "negative" : x.level },
            x.value,
          ),
          $("small", null, x.detail),
          button(
            "Review ›",
            () => app.go(x.page, { householdOwner: q.owner, ...x.extra }),
            "text",
            { "aria-label": "Review " + x.title },
          ),
        ),
    });
  }
  function savingsExplanation31(q) {
    const x = savingsChange31(q.a, q.b);
    if (!x || q.limited) return null;
    return $(
      "div",
      { className: "guide31" },
      $("b", null, "Change in savings"),
      pair("Income change", v6Sign(x.income)),
      pair("Effect of net spending", v6Sign(x.spending)),
      pair("Total change", v6Sign(x.change)),
      sub(
        "Lower net spending increases savings. Compared with the prior month.",
      ),
    );
  }
  function analysisDates26(z, today = iso()) {
    const first = axis80Memo(z.data, ["analysis-start", today], () =>
      z.data.transactions.reduce((a, t) => (t.date < a ? t.date : a), today),
    );
    return incomeRange182([{ date: first }], z, today);
  }
  function cash33(s, accounts, balances) {
    const groups = groups29(s);
    return money(
      accounts.reduce((n, a) => {
        const child = groups.find((g) => g.a.id === a.id)?.cash;
        return (
          n +
          Math.max(
            0,
            (balances[a.id] || 0) + (child ? balances[child.id] || 0 : 0),
          )
        );
      }, 0),
    );
  }
  function holdings33(items, view) {
    if (view === "all") return items;
    const rows = items.filter(
      (x) => x.symbol !== "Cash" && isYield40(x.symbol) === (view === "yield"),
    );
    const total = rows.reduce((n, x) => n + Math.max(0, x.value), 0);
    return rows.map((x) => ({
      ...x,
      weight: total ? (100 * Math.max(0, x.value)) / total : 0,
    }));
  }
  function growth33(s, scoped, groups, end) {
    const r = result41(s, scoped, "year", end),
      market = result41(s, scoped, "year", end, true);
    const income = axis44Income(s, scope29(s, market.accounts), r.from, end),
      div = income.byKind.dividend || 0,
      staking = income.byKind.staking || 0;
    const gain = money(market.profit - r.earnings.fees),
      lending = money(r.profit - gain - income.total);
    return {
      div,
      staking,
      lending,
      other: money(income.total - div - staking),
      gain,
      total: r.profit,
      invalid: r.gain == null || market.invalid,
      stale: r.estimated || market.estimated,
    };
  }
  function savingsChange31(a, b) {
    if (!b) return null;
    const income = money(a.income - b.income),
      spending = money(b.expense - a.expense);
    return { income, spending, change: money(income + spending) };
  }
  function duration35(months) {
    if (!Number.isFinite(months)) return "—";
    return months >= 24
      ? (Math.round((months * 10) / 12) / 10).toFixed(1) + " years"
      : months.toFixed(1) + " months";
  }
  return {
    axisWealthReport,
    trendDelta47,
    history25,
    axis30ConsistencyPanel,
    axis48CompareSummary,
    axis48CompareChanges,
    travel25,
    travelMap27,
    axis47Changes,
    axis50Color,
    axis47Spending,
    axis47ExpenseSlide,
    reviewBudget25,
    observations25,
    savingsExplanation31,
    analysisDates26,
    cash33,
    holdings33,
    growth33,
    savingsChange31,
    duration35,
  };
};
