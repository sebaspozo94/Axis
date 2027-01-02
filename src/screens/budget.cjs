"use strict";
module.exports = function createBudget({
  $,
  A18,
  activityDefaults,
  amt181,
  axis110SpendCard,
  axis121BudgetSummary,
  axis121HealthSummary,
  axis12FmtRate,
  axis13Scope,
  axis15Duplicates,
  axis43GoalRows,
  axis50Color,
  axis51BudgetRing,
  axis77BudgetHistory,
  axis79Items,
  axis80Memo,
  big181,
  box,
  breakdown,
  budgetKey,
  budgetPct341,
  budgetSeries182,
  budgetSpending,
  budgetStatus34,
  button,
  card,
  categoryColor,
  categoryGroup,
  categoryItems,
  categoryRing,
  color181,
  deck,
  duplicatePanel54,
  duration35,
  fixed18,
  fmt181,
  fold,
  hero,
  hint18,
  holdings33,
  householdHealth32,
  input18,
  iso,
  lazy18,
  legacyCombined,
  meter181,
  money,
  month,
  monthlyCash22,
  note,
  pace18,
  pair,
  pct,
  progress,
  sub,
  tabs181,
  trends32,
  usd,
  v6Owner,
  v6Row,
  v7Cached,
  v7Line,
  v82CategoryTotals,
  v82Drill,
  v82Hierarchy,
}) {
  function budgetDashboard182(app) {
    const s = app.state.data,
      today = iso(),
      m = today.slice(0, 7);
    // Budget is always household-wide.
    const { b, days, points } = budgetSeries182(s, { page: "budget" }, today);
    const amount = points.at(-1),
      limited = b.limits.length > 0,
      over = limited && b.remaining < 0;
    const top = Math.max(1, b.limit, ...points),
      bottom = Math.min(0, ...points);
    const x = (i) => 6 + (308 * i) / days,
      y = (n) => 95 - (86 * (n - bottom)) / (top - bottom),
      c = over ? "var(--danger)" : "var(--accent)";
    const path = [0, ...points]
      .map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v))
      .join(" ");
    const line = (a, b, color, dash) =>
      $("line", {
        x1: x(0),
        x2: x(days),
        y1: y(a),
        y2: y(b),
        stroke: color,
        strokeWidth: 1.5,
        strokeDasharray: dash,
      });
    const ratio = (r) =>
      r.limit > 0 ? r.spent / r.limit : r.spent > 0 ? Infinity : 0;
    const sorted = b.limits
      .slice()
      .sort((a, b) => ratio(b) - ratio(a) || b.spent - a.spent);
    const bar = (r, main = false) => {
      const used = ratio(r),
        status = budgetStatus34(r),
        high = status === "over",
        color = high
          ? "var(--danger)"
          : status === "near"
            ? "var(--warning)"
            : "var(--accent)";
      return $(
        "div",
        {
          key: r.category,
          className: main ? "meter191 overall191" : "meter191",
        },
        !main &&
          $(
            "div",
            { className: "labels191" },
            $("span", null, r.category),
            $(
              "b",
              { style: { color: status !== "ok" ? color : undefined } },
              usd(r.spent) + " / " + usd(r.limit),
              high &&
                $(
                  "small",
                  { className: "over312" },
                  usd(money(r.spent - r.limit)) + " over",
                ),
            ),
          ),
        $(
          "div",
          {
            className: "rail191",
            role: "img",
            "aria-label":
              r.category + " · " + usd(r.spent) + " spent of " + usd(r.limit),
          },
          $("i", {
            style: {
              width: Math.min(100, Math.max(0, used * 100)) + "%",
              background: color,
            },
          }),
        ),
      );
    };
    const name = fmt181(today, { month: "long" }),
      caption = limited
        ? usd(amount) + " of " + usd(b.limit)
        : usd(amount) + " net spending";
    return $(
      "section",
      { className: "box181 dashbudget182", "aria-label": "Monthly budget" },
      $(
        "div",
        { className: "line181" },
        $("h2", null, name + " budget"),
        button(
          "View budget ›",
          () => app.go("budget", { budgetPeriod: "month", selectedMonth: m }),
          "text",
        ),
      ),
      $(
        "div",
        { className: "budget-amount" },
        limited
          ? [$("b", { key: "amount" }, usd(amount)), " of " + usd(b.limit)]
          : caption,
      ),
      limited &&
        bar({ category: "Household", spent: amount, limit: b.limit }, true),
      $(
        "div",
        { className: "line181 budget-scope" },
        sub("Household budget · all owners"),
        limited &&
          $(
            "b",
            { className: over ? "negative" : "" },
            usd(Math.abs(b.remaining)) + (over ? " over" : " left"),
          ),
      ),
      ...sorted.slice(0, 3).map((r) => bar(r)),
      sorted.length > 3 &&
        fold(
          "More categories (" + (sorted.length - 3) + ")",
          ...sorted.slice(3).map((r) => bar(r)),
        ),
      limited &&
        b.unlimitedSpending !== 0 &&
        sub(usd(b.unlimitedSpending) + " outside category limits"),
      fold(
        "Spending trend",
        $(
          "svg",
          {
            viewBox: "0 0 320 102",
            role: "img",
            "aria-label":
              "Cumulative spending through " + fmt181(today) + " · " + caption,
          },
          line(0, 0, "var(--line)"),
          limited && line(b.limit, b.limit, "var(--muted)", "4 4"),
          limited && line(0, b.limit, "var(--muted)", "2 4"),
          $("path", {
            d: path + "L" + x(points.length) + " " + y(0) + "L6 " + y(0) + "Z",
            fill: c,
            opacity: 0.09,
          }),
          $("path", {
            d: path,
            stroke: c,
            strokeWidth: 2.6,
            fill: "none",
            strokeLinejoin: "round",
          }),
          $("circle", { cx: x(points.length), cy: y(amount), r: 4, fill: c }),
        ),
        $(
          "div",
          { className: "line181" },
          sub(fmt181(m + "-01")),
          sub("Through " + fmt181(today)),
          sub(fmt181(m + "-" + days)),
        ),
        sub(
          limited
            ? "Household spending against daily pace and the monthly limit."
            : "Net household spending.",
        ),
      ),
      !limited && sub("Set limits in Budget to see category progress."),
    );
  }
  function budgetGuide31(rows, daysLeft) {
    if (!rows.length || daysLeft < 1) return null;
    const remaining = money(rows.reduce((v, x) => v + x.limit - x.spent, 0));
    const daily =
      Math.floor(Math.max(0, Math.round(remaining * 100)) / daysLeft) / 100;
    let risk = null;
    for (const x of rows) {
      const over = money(x.forecast - x.limit);
      if (over > 0 && (!risk || over > risk.over))
        risk = {
          category: x.category,
          over,
          already: money(Math.max(0, x.spent - x.limit)),
        };
    }
    return { daily, risk };
  }
  function budgetView181(app, b) {
    const z = app.state,
      s = z.data,
      current = b.month === month() && b.multiplier === 1,
      days = +iso().slice(-2),
      total = new Date(
        Date.UTC(+month().slice(0, 4), +month().slice(5), 0),
      ).getUTCDate();
    const rows = b.limits
      .map((x) => ({
        ...x,
        forecast: current
          ? pace18(s, b, x.category, x.spent, days, total)
          : x.spent,
      }))
      .sort(
        (a, b) =>
          b.spent / Math.max(b.limit, 1) - a.spent / Math.max(a.limit, 1),
      );
    const guide =
      current && !v6Owner(z) && budgetGuide31(rows, total - days + 1);
    const risks = guide
      ? rows
          .filter((x) => x.forecast > x.limit && x.spent <= x.limit)
          .sort((a, b) => b.forecast - b.limit - (a.forecast - a.limit))
      : [];
    const sum = money(rows.reduce((v, r) => v + r.forecast, 0)),
      extra = current
        ? [...fixed18(s, b)]
            .filter(([k]) => !rows.some((x) => x.category === k))
            .reduce((n, x) => n + x[1], 0)
        : 0;
    const renderRow = (x) => {
      const over = money(x.forecast - x.limit),
        status = budgetStatus34(x),
        c =
          status === "over"
            ? "var(--danger)"
            : status === "near" || over > 0
              ? "var(--warning)"
              : "var(--positive)";
      return $(
        "div",
        { key: x.category, className: "budget181" },
        pair($("b", null, x.category), usd(x.spent) + " / " + usd(x.limit)),
        meter181(x.spent, x.limit, x.forecast, c),
        $(
          "div",
          { className: "line181" },
          sub(
            current ? "Forecast " + usd(x.forecast) : "Spent " + usd(x.spent),
          ),
          $(
            "b",
            { style: { color: c } },
            (current ? "Projected " : "") +
              usd(Math.abs(over)) +
              (over > 0 ? " over" : " left"),
          ),
        ),
      );
    };
    return deck(
      hero(
        big181(
          !rows.length
            ? "Net spending"
            : b.remaining < 0
              ? "Over budget"
              : "Remaining budget",
          usd(rows.length ? Math.abs(b.remaining) : b.spent),
          rows.length
            ? "Spent " +
                usd(b.tracked) +
                " of " +
                usd(b.limit) +
                " across " +
                rows.length +
                (rows.length === 1 ? " category" : " categories")
            : "No category limits yet",
        ),
        rows.length > 0 &&
          meter181(
            b.tracked,
            b.limit,
            b.tracked,
            b.remaining < 0
              ? "var(--danger)"
              : budgetStatus34({ spent: b.tracked, limit: b.limit }) === "near"
                ? "var(--warning)"
                : "var(--accent)",
          ),
        pair("Outside the budget", usd(b.unlimitedSpending)),
        pair("Total net spending", usd(b.spent)),
        guide &&
          $(
            "section",
            { className: "guide31", "aria-label": "Monthly budget guide" },
            b.limit > 0 &&
              $(
                "div",
                { className: "pace32" },
                pair("Budget used", budgetPct341(b.tracked, b.limit)),
                pair("Month elapsed", pct((100 * days) / total)),
                $(
                  "div",
                  { className: "track32", "aria-hidden": true },
                  $("i", {
                    style: {
                      width:
                        Math.max(
                          0,
                          Math.min(100, (100 * b.tracked) / b.limit),
                        ) + "%",
                      background:
                        b.tracked > b.limit
                          ? "var(--danger)"
                          : b.tracked / b.limit > days / total
                            ? "var(--warning)"
                            : "var(--accent)",
                    },
                  }),
                  $("b", { style: { left: (100 * days) / total + "%" } }),
                ),
              ),
            pair("Daily budget left", usd(guide.daily)),
            risks.length > 0 &&
              fold(
                "At risk by month end · " + risks.length,
                ...risks.map((x) =>
                  v6Row(
                    x.category,
                    usd(x.spent) + " / " + usd(x.limit),
                    usd(x.forecast - x.limit) + " over",
                    () =>
                      v82Drill(
                        app,
                        "expense",
                        {
                          activityFrom: b.from,
                          activityTo: b.to,
                          activityOwner: "",
                        },
                        x.category,
                      ),
                  ),
                ),
              ),
            sub(
              "Across categories with limits through month end, including today. Future bills are excluded.",
            ),
            guide.risk &&
              $(
                "p",
                { className: "warning" },
                guide.risk.category +
                  " · " +
                  (guide.risk.already > 0
                    ? usd(guide.risk.already) + " over today. "
                    : "") +
                  usd(guide.risk.over) +
                  " over at month end if this pace continues.",
              ),
            guide.risk &&
              button(
                "Review " + guide.risk.category,
                () =>
                  v82Drill(
                    app,
                    "expense",
                    {
                      activityFrom: b.from,
                      activityTo: b.to,
                      activityOwner: "",
                    },
                    guide.risk.category,
                  ),
                "secondary",
              ),
          ),
      ),
      rows.length > 0 &&
        box(
          current ? "Month-end estimates" : "Category limits",
          ...rows.slice(0, 5).map(renderRow),
          rows.length > 5 &&
            fold(
              "All other categories · " + (rows.length - 5),
              ...rows.slice(5).map(renderRow),
            ),
          current &&
            note(
              "Budgeted categories · projected " +
                usd(sum) +
                " · " +
                usd(Math.abs(sum - b.limit)) +
                (sum > b.limit ? " over budget." : " remaining."),
            ),
          current &&
            Math.abs(b.unlimitedSpending) > 0.004 &&
            pair(
              "All spending projected",
              usd(sum + A18.estimate(b.unlimitedSpending, extra, days, total)),
            ),
          current &&
            fold(
              "Forecast details",
              pair(
                "Outside budget estimate",
                usd(A18.estimate(b.unlimitedSpending, extra, days, total)),
              ),
              pair(
                "Surplus at income received",
                usd(
                  breakdown(s, b.rows).income -
                    sum -
                    A18.estimate(b.unlimitedSpending, extra, days, total),
                ),
              ),
              sub(
                "Recorded fixed essentials count once. Other net spending follows the daily pace. Future income and bills are excluded.",
              ),
            ),
        ),
      v6Owner(z) &&
        sub(v6Owner(z) + " spending against shared household limits."),
      sub(
        b.label +
          " · " +
          b.from +
          " → " +
          b.to +
          (b.multiplier > 1
            ? " · " + b.multiplier + " full monthly limits, not prorated"
            : ""),
      ),
    );
  }
  function health181(app, h, e, top, goal, amount, months, run) {
    const valid = +months >= 1 && +months <= 120,
      need =
        valid && run !== null
          ? Math.max(0, amount * +months - h.available)
          : null;
    const goalLine = (label, caption, value, cls = "") =>
      pair([label, sub(caption)], value, cls);
    return deck(
      hero(
        big181(
          e?.coverage >= 0.999999 && e.avg > 0
            ? "Essential spending coverage"
            : "Emergency coverage",
          duration35(run),
          "Household · " +
            usd(h.available) +
            " available · " +
            amt181(amount) +
            (e?.coverage >= 0.999999 && e.avg > 0
              ? " monthly essentials"
              : " monthly net expenses"),
        ),
        e?.coverage >= 0.999999 &&
          e.avg > 0 &&
          pair("Runway at all net expenses", duration35(h.runway)),
        run !== null && valid && meter181(run, +months, run, "var(--positive)"),
        $(
          "div",
          { className: "line181" },
          "Goal (months)",
          input18("Months", months, (v) => app.setState({ runway18: v }), {
            min: 1,
            max: 120,
            step: 1,
          }),
        ),
        need === 0
          ? pair(
              "Goal status",
              run > +months ? "Goal exceeded" : "Goal reached",
              "positive",
            )
          : pair("Still needed", amt181(need), "accent181"),
        button(
          "Review savings plan",
          () => app.go("plan", { planTab: "goals" }),
          "primary",
        ),
      ),
      trends32(app.state.data, h, amount),
      fold(
        "Other indicators",
        goalLine(
          "Savings rate",
          h.months.length + " complete months",
          h.savingsRate == null ? "—" : pct(h.savingsRate),
          color181(h.savingsRate),
        ),
        goalLine(
          "Outstanding debt",
          "Credit cards and other debt",
          usd(h.cardDebt + h.otherDebt),
        ),
        goalLine(
          "Largest holding",
          top ? top.symbol : "No holdings",
          top ? pct(top.weight) : "—",
        ),
        goalLine(
          goal?.g.name || "Savings goal",
          goal ? "Goal " + usd(goal.g.target) : "No active goal",
          goal && goal.g.target ? pct((100 * goal.saved) / goal.g.target) : "—",
        ),
      ),
    );
  }
  function health18(app) {
    const s = app.state.data,
      z = app.state;
    const { h, e, top, goal } = axis80Memo(s, ["health18", iso()], () => {
      const { h, e } = householdHealth32(s, iso()),
        top = holdings33(axis79Items(s, axis13Scope(s, {})), "market")[0],
        goal = axis43GoalRows(s).find((x) => !x.complete && x.saved !== null);
      return { h, e, top, goal };
    });
    const amount = e?.coverage >= 0.999999 && e.avg > 0 ? e.avg : h.avgExpense,
      months = z.runway18 ?? "6",
      run = amount > 0 ? Math.max(0, h.available) / amount : null;
    return health181(app, h, e, top, goal, amount, months, run);
  }
  function axis121BudgetLegacy(app, s, result, range) {
    const items = categoryItems(s, result.rows, "expense", true),
      parents = result.budgets.filter(
        (b) => legacyCombined[budgetKey(b.category)],
      ),
      parentFor = (g) =>
        parents.find(
          (b) =>
            legacyCombined[budgetKey(b.category)] ===
            categoryGroup(g.name, "expense"),
        ),
      row = (g, b, group = false) =>
        $(
          "details",
          {
            key: (group ? "group:" : "category:") + g.name,
            className: "category-group-row",
          },
          $(
            "summary",
            null,
            app.categoryLine(
              g,
              " / " +
                (b ? usd(money(b.limit * result.multiplier)) : "No limit set"),
            ),
            $("span", { className: "category-chevron" }, "›"),
          ),
          $(
            "div",
            { className: "category-children" },
            b &&
              b.limit > 0 &&
              progress(
                g.value,
                b.limit * result.multiplier,
                g.value > b.limit * result.multiplier ? "#b65b5b" : g.color,
              ),
            button(
              "View transactions",
              () =>
                app.go("transactions", {
                  ...activityDefaults,
                  ...range,
                  activityCategory: group
                    ? legacyCombined[budgetKey(b.category)]
                    : g.name,
                  activityGroupKind: group ? "expense" : "",
                  activityBudgetNet: true,
                }),
              "text",
            ),
            button(
              b ? "Edit monthly limit" : "Set monthly limit",
              () => app.open("budgets", b || { category: g.name }),
              "text",
            ),
            b && button("Remove limit", () => app.remove("budgets", b), "text"),
          ),
        );
    return $(
      "div",
      { className: "category-list" },
      ...parents.map((b) => {
        const g = legacyCombined[budgetKey(b.category)];
        return row(
          {
            name: g,
            value: budgetSpending(breakdown(s, result.rows).spent, b.category),
            color: categoryColor(s, b.category),
          },
          b,
          true,
        );
      }),
      ...items
        .filter((g) => !parentFor(g))
        .map((g) =>
          row(
            g,
            result.budgets.find((b) => budgetKey(b.category) === g.name),
          ),
        ),
    );
  }
  function axis77BudgetHistoryPanel(app, s, z) {
    const rows = v7Cached(s, "budget-history-" + v6Owner(z), () =>
      axis77BudgetHistory(s, z),
    );
    return fold(
      "Historical budget comparison",
      $(
        "p",
        { className: "fine" },
        "Last six completed months with recorded activity, compared against today’s monthly limits. Earlier budget settings are not reconstructed; months without recorded coverage are omitted.",
      ),
      ...rows.map((r) =>
        v6Row(
          r.month,
          r.over + " categories over current limit",
          usd(r.tracked) + " / " + usd(r.limit),
          () => app.setState({ budgetPeriod: "month", selectedMonth: r.month }),
          "budget",
        ),
      ),
      !rows.length &&
        $(
          "p",
          { className: "fine" },
          "No completed months with applicable limits and recorded activity.",
        ),
    );
  }
  return {
    helpers: { budgetDashboard182, budgetGuide31 },
    enumerable: ["budget", "financialHealthDetails", "health"],
    methods: {
      budget: function () {
        const s = this.state.data,
          z = this.state,
          period = ["month", "quarter", "365", "ytd"].includes(z.budgetPeriod)
            ? z.budgetPeriod
            : "month";
        const b = axis121BudgetSummary(s, z, period, z.selectedMonth),
          range = {
            activityFrom: b.from,
            activityTo: b.to,
            activityOwner: v6Owner(z),
          },
          groups = v82Hierarchy(s)
            ? v82CategoryTotals(s, b.rows, "expense", true)
            : categoryItems(s, b.rows, "expense", true),
          legacy = v82Hierarchy(s)
            ? s.budgets.filter((x) => !b.budgets.includes(x))
            : [];
        return $(
          "div",
          { className: "stack" },
          tabs181(
            "Budget period",
            [
              ["month", "Month"],
              ["quarter", "Quarter"],
              ["365", "365 days"],
              ["ytd", "YTD"],
            ],
            period,
            (k) => this.setState({ budgetPeriod: k }),
          ),
          period === "ytd" &&
            sub("Year-to-date spending against the full annual budget."),
          budgetView181(this, b),

          fold(
            "Spending breakdown",
            hint18(
              "Net spending / " +
                (period === "month"
                  ? "monthly"
                  : period === "quarter"
                    ? "quarterly"
                    : "12-month") +
                " limit",
            ),
            v82Hierarchy(s)
              ? axis51BudgetRing(this, s, groups, b, range)
              : $(
                  "div",
                  { className: "stack" },
                  categoryRing(
                    groups.map((g) => ({
                      ...g,
                      color: axis50Color(s, "expense", g.name),
                    })),
                    "expense",
                  ),
                  axis121BudgetLegacy(this, s, b, range),
                ),
            $(
              "p",
              { className: "fine" },
              "Reimbursements reduce spending. All edits change the underlying monthly limit, not a separate annual budget.",
            ),
          ),
          legacy.length > 0 &&
            fold(
              "Legacy limits · review before replacing",
              ...legacy.map((x) =>
                $(
                  "div",
                  { className: "cash-row" },
                  $("span", null, x.category),
                  $("b", null, usd(x.limit)),
                  button("Remove", () => this.remove("budgets", x), "text"),
                ),
              ),
            ),
          axis77BudgetHistoryPanel(this, s, z),
          button(
            "Manage categories & rules",
            () => this.go("categoryTools"),
            "text",
          ),
        );
      },
      financialHealthDetails: function () {
        const s = this.state.data,
          z = this.state,
          h = v7Cached(s, "axis121-health-" + v6Owner(z), () =>
            axis121HealthSummary(s, z),
          ),
          format = (v) => (v === null ? "—" : usd(v));
        return $(
          "div",
          { className: "stack" },
          card(
            "Cash available",
            v6Owner(z) || "All household accounts",
            $(
              "div",
              { className: "big " + (h.available < 0 ? "negative" : "") },
              usd(h.available),
            ),
            $(
              "p",
              { className: "fine" },
              "Eligible cash and savings after card balances and overdrafts.",
            ),
            v7Line("Cash & savings", usd(h.cash)),
            v7Line("Redeemable lending (recorded)", usd(h.lending.value)),
            v7Line("Potential total liquidity", usd(h.potentialLiquidity)),
            v7Line("Credit card debt", usd(h.cardDebt)),
            h.overdrafts > 0 && v7Line("Overdrafts", usd(h.overdrafts)),
            h.otherDebt > 0 &&
              v7Line("Other debt (not deducted here)", usd(h.otherDebt)),
            $(
              "div",
              { className: "axis100-liquidity" },
              $("small", null, "Available after lending withdrawal"),
              $(
                "strong",
                { className: h.netLiquidity < 0 ? "negative" : "" },
                usd(h.netLiquidity),
              ),
              $(
                "small",
                null,
                "Conditional on full recorded lending redemption",
              ),
            ),
            h.lending.accounts.length > 0 &&
              fold(
                "Lending account details",
                ...h.lending.accounts.map((a) =>
                  $(
                    "div",
                    { key: a.id, className: "v7-note" },
                    v7Line(a.name, usd(a.value)),
                    $(
                      "small",
                      { className: a.stale ? "warning" : "fine" },
                      a.observed
                        ? (a.stale
                            ? "Stale recorded valuation · "
                            : "Recorded valuation · ") + a.observed
                        : "No recorded valuation date",
                    ),
                  ),
                ),
                $(
                  "p",
                  { className: "fine" },
                  "USDC Lending is not insured cash. Redemption depends on availability and risks; recorded value is not a guaranteed withdrawal amount.",
                ),
              ),
            $(
              "p",
              { className: "fine" },
              "This estimate deducts card balances and overdrafts. It excludes other investments.",
            ),
            fold(
              "Cash account details",
              ...h.cashAccounts.map((a) => v7Line(a.name, usd(a.value))),
              $(
                "p",
                { className: "fine" },
                "Includes eligible bank, wallet and brokerage cash. Excludes lending, market holdings, CDs and restricted or inactive accounts. Adjust cash availability under Edit account identity.",
              ),
            ),
          ),
          card(
            "Monthly cash flow",
            h.months.length
              ? "Select a completed month"
              : "Not enough completed history",
            monthlyCash22(this, h),
            h.months.length > 0 &&
              fold(
                "Average over " +
                  h.months.length +
                  " completed " +
                  (h.months.length === 1 ? "month" : "months"),
                v7Line("Income", format(h.avgIncome)),
                v7Line("Net expenses", format(h.avgExpense)),
                v7Line("Net savings", format(h.avgSavings)),
                v7Line("Savings rate", axis12FmtRate(h.savingsRate)),
              ),
            button(
              "View income & spending reports",
              () => this.go("analytics", { analyticsTab: "trends" }),
              "text",
            ),
          ),
          null,
        );
      },
      health: function () {
        return $(
          "div",
          { className: "stack" },
          health18(this),
          lazy18(
            "Possible duplicates · " +
              axis15Duplicates(this.state.data, this.state).length +
              " to review",
            () => duplicatePanel54(this),
          ),
          axis110SpendCard(this),
          this.financialHealthDetails(),
        );
      },
    },
  };
};
