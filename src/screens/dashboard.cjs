"use strict";
module.exports = function createDashboard({
  $,
  A18,
  Axis79Carousel,
  Daily18,
  accountCaption84,
  amt181,
  axis101Icon,
  axis121BudgetSummary,
  axis121HealthSummary,
  axis12Rate,
  axis14Projection,
  axis14Scope,
  axis22Insights,
  axis23Risk,
  axis43GoalRows,
  axis44Income,
  axis63MissingRows,
  axis77EssentialSummary,
  axis79ScopeUpdate,
  axis80DashboardModel,
  axis80Memo,
  axis96LedgerSeries,
  axisWealthReport,
  box,
  breakdown,
  budgetDashboard182,
  budgetStatus34,
  button,
  card,
  changeCards24,
  chart,
  dayShift,
  duration35,
  fmt181,
  fold,
  growth18,
  hint18,
  home23,
  homeLayout23,
  homeLayoutKey23,
  homeOptions23,
  homeOrder23,
  input18,
  iso,
  layout50,
  lazy18,
  ledgerTotal,
  marketSnapshot34,
  members40,
  money,
  overdue27,
  pct,
  pick18,
  planningAccounts34,
  planningCash34,
  portfolioAccounts,
  pref18,
  preferences49,
  priceIssues34,
  scope29,
  spendAction32,
  spending24,
  spendingIssue32,
  stack18,
  store18,
  sub,
  summary24,
  usd,
  v111GrowthLabel,
  v111HideZero,
  v6NetHistory,
  v6Owner,
  v6Row,
  v6Rows,
  v6Sign,
  v7Line,
  v82MetaIndex,
  v86DistributionPanel,
  v90Activity,
  v90Hierarchy,
  visibleCards24,
}) {
  function dashboard18(app) {
    if (!window.AxisCashFlow) return null;
    const z = app.state,
      s = z.data,
      day = iso(),
      owner = v6Owner(z),
      { b, m, horizon } = spending24(s, z);
    const summary = axis80Memo(s, ["v18-brief", owner, day], () => {
      const f = breakdown(
          s,
          v6Rows(s, z).filter(
            (t) => t.date >= day.slice(0, 7) + "-01" && t.date <= day,
          ),
        ),
        h = axis121HealthSummary(s, z),
        p = axis14Projection(s, {
          ...z,
          cashflowHorizon: 30,
          cashflowAccount: "",
        }),
        due = p.events.filter((e) => e.delta < 0 && e.date <= dayShift(day, 7));
      return {
        f,
        h,
        due,
        alerts: p.invalid.length + p.accountShortfalls.length,
      };
    });
    const { f, h, due, alerts } = summary,
      scope84 = members40(s).length > 1 ? (owner || "Household") + " · " : "";
    const open = (page, extra) =>
      button("View details ›", () => app.go(page, extra), "text");
    const slides = [
      [
        "Available to spend",
        m.ready ? usd(m.available) : spendingIssue32(b, m),
        "Household · " +
          horizon +
          " days" +
          (m.shortfall ? " · " + usd(m.shortfall) + " shortfall" : ""),
        () =>
          fold(
            "See calculation & adjust",
            axis110SpendCard(app, true),
            lazy18("Checking through payday", () =>
              spendView18(app, spend18(s, z)),
            ),
          ),
      ],
      [
        "Monthly savings",
        usd(f.income - f.expense),
        scope84 +
          (f.income > 0
            ? pct((100 * (f.income - f.expense)) / f.income) +
              " of income · month to date"
            : "Month to date"),
        () => open("analytics"),
      ],
      [
        "Upcoming payments",
        usd(due.reduce((n, e) => n - e.delta, 0)),
        scope84 +
          due.length +
          " scheduled · 7 days" +
          (alerts ? " · " + alerts + " alerts in 30 days" : ""),
        () =>
          fold(
            "Payment details",
            ...due.map((e) => v7Line(e.date + " · " + e.name, usd(-e.delta))),
            open("cashflow", {
              flow181: "forecast",
              cashflowHorizon: 30,
              cashflowAccount: "",
            }),
          ),
      ],
      [
        "Investment performance",
        null,
        scope84 + "Trading today",
        () =>
          open("investments", {
            intelTab: "overview",
            trading41: true,
            compare41: true,
            left41: "1",
            right41: "7",
            ...axis79ScopeUpdate(""),
          }),
      ],
      [
        "Financial runway",
        duration35(h.runway),
        scope84 + amt181(h.avgExpense) + " per month",
        () =>
          button(
            "Household emergency coverage ›",
            () => app.go("health"),
            "text",
          ),
      ],
    ]
      .map(([label, value, note, action]) => ({
        label,
        value,
        note,
        action,
        symbol: label,
      }))
      .filter((x) => visibleCards24(z).includes(x.label));
    return $(Axis79Carousel, {
      key: slides.map((x) => x.label).join("|"),
      rows: slides,
      app,
      unit: "summary",
      region: "Financial summary",
      renderCard: (x, index, current) =>
        $(
          "article",
          {
            className: "axis32-slide",
            hidden: index !== current,
            key: x.label,
          },
          $("div", { className: "eyebrow" }, x.label),
          x.value === null
            ? index === current
              ? $(Daily18, { s, z })
              : null
            : $("strong", { className: "a18-big" }, x.value),
          hint18(x.note),
          x.action(),
        ),
    });
  }
  function spend18(s, z) {
    const today = iso(),
      options = axis14Scope(s, z).filter((a) => a.type === "Checking"),
      account = options.find((a) => a.id === z.spendAccount18) || options[0];
    if (!account) return { options };
    const p = axis14Projection(
        s,
        { ...z, cashflowAccount: account.id, cashflowHorizon: 90 },
        today,
      ),
      incomes = p.events.filter((e) => e.kind === "income" && e.delta > 0),
      pay = z.pay18 || incomes[0]?.date || "",
      reserve = z.reserve18 ?? "0",
      buffer = z.buffer18 ?? "0",
      calc = A18.available(
        p,
        pay,
        reserve === "" ? NaN : +reserve,
        buffer === "" ? NaN : +buffer,
      );
    return { options, account, p, incomes, pay, reserve, buffer, calc };
  }
  function spendView18(app, q) {
    if (
      q.account &&
      overdue27(app.state.data, app.state).some(
        (e) => e.account === q.account.id && e.status !== "candidate",
      )
    )
      return button(
        "Review outstanding payments first",
        () =>
          app.go("cashflow", {
            cashflowAccount: q.account.id,
            flow181: "forecast",
          }),
        "secondary",
      );
    if (!q.account)
      return hint18("Add an active checking account to estimate spending.");
    const { options, account, p, pay, reserve, buffer, calc } = q,
      update = (k) => (v) => app.setState({ [k]: v });
    return stack18(
      pick18(
        "Checking account",
        account.id,
        options.map((a) => [a.id, a.name]),
        (id) =>
          app.setState({
            spendAccount18: id,
            pay18: "",
            reserve18: "0",
            buffer18: "0",
          }),
      ),
      input18("Next payday", pay, update("pay18"), {
        type: "date",
        min: p.from,
        max: p.to,
      }),
      hint18(
        "Defaults to the next scheduled income. Confirm the date and reserves. Includes scheduled outflows through payday and excludes incoming money.",
      ),
      input18("Savings set aside ($)", reserve, update("reserve18")),
      input18("Minimum cash buffer ($)", buffer, update("buffer18")),
      v7Line("Checking now", usd(p.start)),
      calc
        ? stack18(
            ...calc.bills.map((e) =>
              v7Line(e.date + " · " + e.name, usd(e.delta)),
            ),
            v7Line("Scheduled outflows", usd(calc.due)),
            v7Line(
              calc.balance < 0 ? "Shortfall" : "Available",
              usd(Math.abs(calc.balance)),
            ),
            calc.balance > 0 &&
              v7Line(
                "Daily guide through payday",
                usd(
                  Math.floor(
                    (calc.balance * 100) /
                      (1 + (Date.parse(pay) - Date.parse(iso())) / 86400000),
                  ) / 100,
                ),
              ),
            hint18(
              "Check for missing or already paid bills. Unscheduled card balances are excluded.",
            ),
          )
        : hint18(
            p.invalid.length
              ? "Resolve invalid schedules before using this estimate."
              : "Choose a date in the next 90 days and enter nonnegative reserves.",
          ),
      button(
        "Manage schedules ›",
        () =>
          app.go("cashflow", {
            flow181: "forecast",
            cashflowAccount: account.id,
          }),
        "text",
      ),
    );
  }
  function compact50(app) {
    return (app.state.layout50 || pref18("dashboard50")) === "compact";
  }
  function axis90Brief(s, asOf = iso(), settings = {}) {
    return axis80Memo(
      s,
      [
        "briefing",
        asOf,
        settings.axis110Reserve,
        settings.axis110Commitments,
        settings.cashflowHorizon,
      ],
      () => {
        const z = { householdOwner: "" },
          items = [],
          gaps = [],
          add = (id, priority, title, detail, value, page, extra = {}) =>
            items.push({ id, priority, title, detail, value, page, extra });
        const month = asOf.slice(0, 7),
          from = month + "-01",
          budget = axis121BudgetSummary(s, z, "month", month, asOf),
          recent = axis22Insights(s, z, asOf),
          health = axis121HealthSummary(s, z, asOf),
          ess = axis77EssentialSummary(s, z, health);
        const recorded = s.transactions.filter(
          (t) => t.type !== "price" && t.date <= asOf,
        );
        const hasHistory = recorded.some((t) => t.date < from);
        if (!recorded.length)
          gaps.push("No recorded activity through this date.");
        if (!hasHistory)
          gaps.push(
            "Opening history is insufficient for a monthly wealth comparison.",
          );
        if (!recent.ready)
          gaps.push(
            "Spending comparisons require four recorded 30-day windows.",
          );
        if (!budget.limits.some((x) => x.limit > 0))
          gaps.push("No positive monthly budget limits are configured.");
        if (window.AxisCashFlow) {
          const p = axis14Projection(
              s,
              { ...z, cashflowAccount: "", cashflowHorizon: 30 },
              asOf,
            ),
            route = {
              householdOwner: "",
              cashflowAccount: "",
              cashflowHorizon: 30,
            };
          if (p.eligible.length && p.firstShortfall)
            add(
              "cash",
              0,
              "Projected cash shortfall",
              p.firstShortfall +
                " · recorded cash and confirmed schedules only",
              usd(p.low),
              "cashflow",
              route,
            );
          else if (p.accountShortfalls.length) {
            const x = p.accountShortfalls
              .slice()
              .sort((a, b) => a.low - b.low)[0];
            add(
              "cash",
              x.low >= -1 ? 3 : 0,
              x.low >= -1
                ? "Minor balance discrepancy"
                : "Individual account shortfall",
              (p.eligible.find((a) => a.id === x.account)?.name ||
                "Cash account") +
                " · " +
                x.firstShortfall,
              usd(x.low),
              "cashflow",
              { ...route, cashflowAccount: x.account },
            );
          }
          const pending = overdue27(s, z, asOf).filter(
            (e) => e.status !== "candidate",
          );
          if (pending.length)
            add(
              "unpaid",
              0,
              "Payments to check",
              pending.length + " unresolved in the last 30 days",
              usd(pending.reduce((n, e) => n + e.amount, 0)),
              "cashflow",
              { ...route, flow181: "forecast" },
            );
          const due = p.events.filter(
            (e) => e.date <= dayShift(asOf, 7) && e.delta < 0,
          );
          if (due.length)
            add(
              "due",
              1,
              "Upcoming planned cash outflows",
              due.length +
                " occurrence(s) in the next 7 days · confirmed schedules, not verified bills",
              usd(money(-due.reduce((n, e) => n + e.delta, 0))),
              "cashflow",
              route,
            );
          if (p.invalid.length)
            add(
              "schedule",
              1,
              "Excluded schedules",
              "Inactive or unavailable accounts; forecast excludes these schedules",
              String(p.invalid.length),
              "cashflow",
              route,
            );
          if (!p.eligible.length)
            gaps.push("No active accessible cash accounts for forecasting.");
          if (!p.events.length)
            gaps.push(
              "No confirmed scheduled movements in the next 30 days; unscheduled spending is not projected.",
            );
        }
        if (window.AxisCashFlow) {
          const { b, m, horizon } = spending24(s, settings, asOf);
          if (b.eligible && !b.invalid && m.before !== null && m.before < 0)
            add(
              "spend-headroom",
              0,
              "Cash not sufficient for recorded obligations",
              "Review confirmed " +
                horizon +
                "-day outflows and recorded card debt; future income is excluded",
              usd(-m.before),
              "health",
            );
          else if (m.ready && m.shortfall > 0)
            add(
              "spend-headroom",
              1,
              "Reserve coverage needs review",
              "Recorded cash after obligations is below your reserves",
              usd(m.shortfall),
              "health",
            );
          else if (b.eligible && !b.invalid && !b.accountShortfalls && !m.ready)
            add(
              "spend-headroom",
              3,
              "Set spending reserve assumptions",
              "Enter an emergency reserve and non-overlapping savings commitments to estimate available cash",
              "Review",
              "health",
            );
        }
        const limits = budget.limits
          .filter((x) => x.limit > 0 && budgetStatus34(x) !== "ok")
          .sort(
            (a, b) =>
              b.spent / b.limit - a.spent / a.limit ||
              a.category.localeCompare(b.category),
          );
        if (limits.length) {
          const x = limits[0];
          add(
            "budget",
            x.spent > x.limit ? 0 : 1,
            x.spent > x.limit
              ? "Monthly budget exceeded"
              : x.spent === x.limit
                ? "Monthly budget limit reached"
                : "Monthly budget nearing limit",
            limits.length === 1
              ? "Net spending this month"
              : limits.length +
                  " categories at 90% or more · net spending this month",
            usd(x.spent) + " / " + usd(x.limit),
            "budget",
            { budgetPeriod: "month", selectedMonth: month },
          );
          Object.assign(items.at(-1), {
            spent: x.spent,
            limit: x.limit,
            category: x.category,
          });
        }
        if (recent.recentCount && recent.now.savings < 0)
          add(
            "cashflow",
            1,
            "Spending exceeds income",
            "Recorded net cash-flow activity · " +
              recent.from +
              " to " +
              recent.to,
            usd(recent.now.savings),
            "analytics",
            { analyticsTab: "insights", axis46InsightsView: "recent" },
          );
        else if (recent.recentCount && recent.now.savings > 0)
          add(
            "cashflow",
            2,
            "Positive recorded surplus",
            "Income less net expenses · last 30 completed days",
            v6Sign(recent.now.savings),
            "analytics",
            { analyticsTab: "insights", axis46InsightsView: "recent" },
          );
        if (recent.unusual.length) {
          const x = recent.unusual[0];
          add(
            "unusual",
            1,
            "Unusual expenses",
            recent.unusual.length +
              " recorded expense(s) differ from historical samples; largest: " +
              x.category,
            usd(x.amount),
            "analytics",
            { analyticsTab: "insights", axis46InsightsView: "recent" },
          );
        }
        if (ess && ess.runway !== null)
          add(
            "reserves",
            ess.runway < 3 ? 1 : 2,
            "Essential spending coverage",
            "Cash only, after card debt and overdrafts; classified completed months" +
              (health.lending.value > 0
                ? " · potential coverage if redeemed: " +
                  duration35(ess.potentialRunway)
                : ""),
            duration35(ess.runway),
            "health",
          );
        else
          gaps.push(
            "Essential spending coverage unavailable: complete spending-purpose classification and completed months are required.",
          );
        if (health.lending.value > 0)
          add(
            "lending",
            health.lending.stale ? 1 : 3,
            "Redeemable lending",
            "Recorded lending is separate from cash; redemption is not guaranteed" +
              (health.lending.stale ? " · stale valuation" : ""),
            usd(health.lending.value),
            "health",
          );
        if (window.AxisInvestment) {
          const snapshot = marketSnapshot34(s, z, asOf),
            risk = axis23Risk(snapshot);
          if (risk.stale || risk.missing) {
            add(
              "prices",
              1,
              "Market prices need review",
              priceIssues34(s, snapshot),
              String(risk.stale + risk.missing),
              "valuations",
              {
                householdOwner: "",
                valuationCoverage: "scoped",
                valuationCoverageAccount: "",
              },
            );
            gaps.push("Market holdings have stale or missing prices.");
          } else if (risk.topOne >= 40 && risk.invested > 0)
            add(
              "concentration",
              1,
              "Largest market position · " + risk.rows[0].symbol,
              "Household market holdings · 40% review threshold. Excludes cash and USDC Lending.",
              risk.topOne.toFixed(1) + "%",
              "strategy",
              {
                householdOwner: "",
                strategy82: "diversity",
                tool41: "risk",
                ...axis79ScopeUpdate(""),
              },
            );
        }
        const missing = axis63MissingRows(s).filter(
          (t) => t.date <= asOf,
        ).length;
        if (missing)
          add(
            "classification",
            1,
            "Missing classifications",
            "Review before relying on category-based spending summaries",
            String(missing),
            "dataHealth",
          );
        if (Math.abs(recent.detailResidual) > 0.005)
          add(
            "consistency",
            0,
            "Report totals differ",
            "Summary versus category detail · review recorded classifications",
            usd(recent.detailResidual),
            "dataHealth",
          );
        const goals = axis43GoalRows(s, asOf);
        if (goals.some((x) => x.overlap || x.saved === null))
          add(
            "goal-review",
            1,
            "Savings goal links need review",
            "Missing account or overlapping linked savings",
            String(goals.filter((x) => x.overlap || x.saved === null).length),
            "plan",
            { planTab: "goals" },
          );
        else if (goals.length) {
          const complete = goals.filter((x) => x.complete).length;
          add(
            "goals",
            complete ? 2 : 3,
            "Savings goal progress",
            "Recorded progress, not a prediction of completion dates",
            complete + " / " + goals.length + " complete",
            "plan",
            { planTab: "goals" },
          );
        }
        const active = s.accounts.filter((a) => !a.archived && !a.closed),
          unverified = active.filter((a) => !a.reconciledOn).length;
        if (unverified)
          add(
            "reconcile",
            3,
            "Statement verification",
            "Active accounts without a saved reconciliation date",
            String(unverified),
            "review",
            { autoTab: "center" },
          );
        items.sort(
          (a, b) => a.priority - b.priority || a.id.localeCompare(b.id),
        );
        return {
          asOf,
          items,
          gaps,
          review: items.filter((x) => x.priority <= 1).length,
        };
      },
    );
  }
  function axis110SpendCard(app, compact = false) {
    const z = app.state,
      { b, r, g, m, horizon } = spending24(z.data, z);
    const field = (label, value, key) =>
      $(
        "label",
        { className: "field" },
        $("span", null, label),
        $("input", {
          "data-reserve": key,
          type: "number",
          inputMode: "decimal",
          min: 0,
          max: 1e10,
          step: "0.01",
          value,
          onChange: (e) => app.setState({ [key]: e.target.value }),
        }),
      );
    return $(
      "div",
      { className: compact ? "stack spend32" : "card stack spend32" },
      !compact && $("h2", null, "Available to spend"),
      !compact &&
        hint18(
          "Household · next " + horizon + " days · excludes future income",
        ),
      z.page !== "cashflow" &&
        pick18(
          "Spending horizon",
          String(horizon),
          [30, 60, 90].map((n) => [String(n), n + " days"]),
          (v) => app.setState({ cashflowHorizon: +v, date18: "" }),
        ),
      !compact &&
        m.ready &&
        $(
          "div",
          { className: "big " + (m.shortfall > 0 ? "negative" : "positive") },
          usd(m.available),
        ),
      !m.ready &&
        (!compact || z.page !== "cashflow") &&
        spendAction32(app, b, m),
      m.ready &&
        v7Line(
          "Daily guide · " + horizon + " days",
          usd(Math.floor(Math.round(m.available * 100) / horizon) / 100),
        ),
      m.shortfall > 0 &&
        $(
          "p",
          { className: "negative" },
          "Reserve / obligations shortfall: " + usd(m.shortfall),
        ),
      v7Line("Active accessible cash & savings", usd(b.cash)),
      b.overdraft > 0 && v7Line("Overdrafts", usd(b.overdraft)),
      v7Line("Credit card balance", usd(b.cardDebt)),
      b.pending?.length > 0 &&
        $(
          "p",
          { className: "warning" },
          b.pending.length +
            " unresolved payment(s) from the past 30 days included in reserves. Review Cash flow.",
        ),
      v7Line(
        "Upcoming payments after card adjustments",
        b.obligations === null ? "—" : usd(b.obligations),
      ),
      v7Line(
        "Emergency reserve",
        m.reserve === null ? "Not set" : usd(m.reserve),
      ),
      v7Line(
        "Additional savings commitments",
        m.commitments === null ? "Not set" : usd(m.commitments),
      ),
      fold(
        "Reserve assumptions & calculation",
        field("Emergency reserve ($)", r, "axis110Reserve"),
        $(
          "p",
          { className: "fine" },
          b.suggestedReserve === null
            ? "No automatic reserve estimate: three complete months with fully classified spending purposes are required. Enter your own amount."
            : "Suggested reserve: three months of recorded gross essential spending (" +
                usd(b.suggestedReserve) +
                "). Edit if needed.",
        ),
        field("Additional savings commitments ($)", g, "axis110Commitments"),
        $(
          "p",
          { className: "fine" },
          b.goals
            ? b.goals +
                " recorded goal(s); " +
                usd(b.linkedGoals) +
                " in linked active cash accounts toward targets, counted once per account. Enter only commitments not already covered by emergency reserve or scheduled outflows, including any manual goals. No automatic earmarking."
            : "No recorded goals. Enter any additional cash commitments not already reserved or scheduled.",
        ),
        v7Line(
          "Scheduled card payments already covered by card debt",
          usd(b.coveredCardPayments),
        ),
        v7Line("Confirmed outgoing occurrences", String(b.scheduled)),
        $(
          "p",
          { className: "fine" },
          "Includes eligible brokerage cash. Market holdings, lending, restricted accounts and future receipts are excluded. Current card debt is reserved in full; scheduled payments to that card consume the same reserve before adding further outflows. Transfers between eligible accounts do not reduce household cash. Unscheduled future expenses and unknown restrictions are not included. Assumptions are session-only and never change financial records.",
        ),
        button(
          "Reset assumptions",
          () =>
            app.setState({
              axis110Reserve: undefined,
              axis110Commitments: undefined,
            }),
          "text",
        ),
      ),
      z.page !== "cashflow" &&
        button(
          "Review cash flow",
          () =>
            app.go("cashflow", {
              flow181: "forecast",
              householdOwner: "",
              cashflowAccount: "",
              cashflowHorizon: horizon,
            }),
          "text",
        ),
    );
  }
  function indicators32(s, h, amount) {
    if (!h.months.length) return [];
    const snapshots = axis96LedgerSeries(
        s,
        h.months.map((m) => m.to),
      ),
      cash = planningAccounts34(s),
      cards = s.accounts.filter((a) => a.type === "Credit card");
    const earnings = axis44Income(
      s,
      scope29(s, portfolioAccounts(s)),
      h.from,
      h.to,
    ).byMonth;
    const purposes = v90Hierarchy(s) ? v82MetaIndex(s) : null;
    const fixed = new Map();
    for (const t of s.transactions) {
      if (t.type !== "expense" || t.date < h.from || t.date > h.to) continue;
      const key = t.date.slice(0, 7),
        p = purposes?.get(t.id)?.spending_purpose;
      if (purposes) {
        const a = v90Activity(s, t);
        if (a.excluded || a.type !== "Expense") continue;
      }
      const q = fixed.get(key) || { amount: 0, known: !!purposes };
      if (
        ![
          "Fixed essentials",
          "Variable essentials",
          "Exceptional purchases",
          "Personal and professional development",
          "Discretionary spending",
        ].includes(p)
      )
        q.known = false;
      if (p === "Fixed essentials") q.amount += t.amount;
      fixed.set(key, q);
    }
    return h.months.map((m, i) => {
      const l = snapshots[i],
        key = m.from.slice(0, 7),
        f = fixed.get(key);
      const balances = planningCash34(s, l),
        available = money(
          cash.reduce((n, a) => n + (balances[a.id] || 0), 0) -
            cards.reduce(
              (n, a) => n + Math.max(0, -(l.balances[a.id] || 0)),
              0,
            ),
        );
      return {
        date: m.from,
        available,
        coverage: amount > 0 ? Math.max(0, available) / amount : null,
        savings: axis12Rate(m.income, m.savings),
        fixed: f?.known ? axis12Rate(m.income, f.amount) : null,
        investment:
          m.expense > 0 ? (100 * (earnings[key] || 0)) / m.expense : null,
      };
    });
  }
  function trends32(s, h, amount) {
    const rows = axis80Memo(s, ["health-trends", h.to, amount], () =>
      indicators32(s, h, amount),
    );
    if (!rows.length)
      return box(
        "Monthly indicators",
        sub("A complete month of activity is needed for comparisons."),
      );
    const metric = (name, key, format = pct) =>
      $(
        "tr",
        { key },
        $("th", { scope: "row" }, name),
        ...rows.map((r) =>
          $("td", { key: r.date }, r[key] == null ? "—" : format(r[key])),
        ),
      );
    return box(
      "Monthly indicators",
      sub(
        "Completed months · " +
          h.from.slice(0, 4) +
          (h.from.slice(0, 4) !== h.to.slice(0, 4)
            ? "–" + h.to.slice(0, 4)
            : ""),
      ),
      $(
        "div",
        { className: "trend32", style: { "--months": rows.length } },
        $(
          "table",
          { "aria-label": "Financial health trends" },
          $(
            "thead",
            null,
            $(
              "tr",
              null,
              $("th", { scope: "col" }, "Household"),
              ...rows.map((r) =>
                $(
                  "th",
                  { scope: "col", key: r.date },
                  fmt181(r.date, { month: "short" }),
                ),
              ),
            ),
          ),
          $(
            "tbody",
            null,
            metric("Cash after cards", "available", (v) => usd(v)),
            metric("Coverage", "coverage", duration35),
            metric("Savings rate", "savings"),
            metric("Fixed costs / income", "fixed"),
            metric("Investment income / expenses", "investment"),
          ),
        ),
      ),
      fold(
        "How to read these figures",
        sub(
          "Cash is accessible month-end cash after overdrafts and card debt. Scheduled payments and future commitments are considered in Available to spend.",
        ),
        sub(
          "Emergency coverage divides each cash balance by the monthly spending baseline above. Savings rate divides net savings by income.",
        ),
        sub(
          "Fixed essentials use gross expenses with known spending purposes. Investment income uses recorded earnings from investment accounts divided by net expenses. A dash means incomplete classifications or no positive denominator.",
        ),
      ),
    );
  }
  return {
    helpers: {
      compact50,
      axis90Brief,
      axis110SpendCard,
      indicators32,
      trends32,
    },
    enumerable: ["overview", "overviewTools", "customize"],
    methods: {
      overview: function () {
        const s = this.state.data,
          z = this.state,
          { raw, l, ids, rows, inv, d, g, returns, transit } =
            axis80DashboardModel(s, z),
          tabs = [
            [
              "checking",
              "Checking",
              (a) => !inv.has(a.id) && a.type === "Checking",
            ],
            [
              "savings",
              "Savings & HYSA",
              (a) =>
                !inv.has(a.id) && ["Savings", "HYSA", "CD"].includes(a.type),
            ],
            ["credit", "Credit cards", (a) => a.type === "Credit card"],
            [
              "investments",
              "Investments",
              (a) => a.type !== "Credit card" && inv.has(a.id),
            ],
          ],
          h = v6NetHistory(s, z),
          v = h && h.vals,
          hide = v111HideZero();
        return home23(
          this,
          $(
            "section",
            { className: "hero v8-hero v83-history axis102-net-worth" },
            $(
              "div",
              { className: "axis102-net-head" },
              $(
                "div",
                null,
                $("div", { className: "eyebrow" }, "Net worth"),
                $("div", { className: "big" }, usd(ledgerTotal(raw, ids))),
                growth18(z, h),
              ),
            ),
            h &&
              v &&
              chart(
                v,
                [
                  h.dates[0],
                  h.dates[Math.floor(h.dates.length / 2)],
                  h.dates.at(-1),
                ],
                h.dates,
                compact50(this),
                usd(ledgerTotal(raw, ids)),
              ),
            $(
              "div",
              {
                className: "segmented axis102-range segmented-control",
                role: "group",
                "aria-label": "Net worth chart range",
              },
              [7, 30, 90, "ytd", 365, "all"].map((p) =>
                button(
                  p === "all"
                    ? "All"
                    : p === "ytd"
                      ? "YTD"
                      : p === 365
                        ? "1Y"
                        : p + "D",
                  () => this.setState({ period: p }),
                  z.period === p ? "selected" : "text",
                  { "aria-pressed": z.period === p },
                ),
              ),
            ),
            $(
              "div",
              { className: "v6-pair v87-balance-totals" },
              $(
                "div",
                null,
                $("small", null, "Assets"),
                $(
                  "b",
                  { "data-balance-total": "assets" },
                  usd(d.positive.total),
                ),
              ),
              $(
                "div",
                null,
                $("small", null, "Liabilities"),
                $(
                  "b",
                  { "data-balance-total": "liabilities" },
                  usd(Math.abs(d.negative.total)),
                ),
              ),
            ),
            transit !== 0 &&
              $(
                "div",
                { className: "fine v87-transit" },
                "Transfer clearing: " +
                  usd(transit) +
                  " (included in net worth)",
              ),
          ),
          () => budgetDashboard182(this),
          () =>
            card(
              "Account balances",
              "",
              ...tabs.map(([k, label, test]) => {
                const rs = rows.filter(test),
                  expanded = !!z.dashboardAccountExpanded?.[k],
                  panel = "dashboard-group-" + k,
                  total = usd(
                    rs.reduce((n, a) => n + (l.balances[a.id] || 0), 0),
                  ),
                  visible = rs.filter(
                    (a) => !hide || Math.abs(l.balances[a.id] || 0) > 0.005,
                  ),
                  showGrowth = k === "savings" || k === "investments",
                  growth = money(
                    rs.reduce((n, a) => n + (returns.get(a.id) || 0), 0),
                  );
                if (!visible.length && !growth) return null;
                return $(
                  "section",
                  { className: "v6-group dashboard-balance-group", key: k },
                  $(
                    "button",
                    {
                      type: "button",
                      className: "account-group-toggle dashboard-group-toggle",
                      "aria-label": label,
                      "aria-expanded": expanded,
                      "aria-controls": panel,
                      onClick: () =>
                        this.setState((prev) => ({
                          dashboardAccountExpanded: {
                            ...prev.dashboardAccountExpanded,
                            [k]: !prev.dashboardAccountExpanded?.[k],
                          },
                        })),
                    },
                    $(
                      "span",
                      { className: "axis102-group-icon", "aria-hidden": true },
                      axis101Icon(k === "investments" ? "tag" : "wallet"),
                    ),
                    $(
                      "span",
                      { className: "axis102-group-name" },
                      $("b", null, label),
                      $(
                        "small",
                        null,
                        rs.length + " account" + (rs.length === 1 ? "" : "s"),
                      ),
                    ),
                    $(
                      "span",
                      {
                        className: "v101-account-amount dashboard-group-total",
                      },
                      $("strong", null, total),
                      showGrowth &&
                        v111GrowthLabel(
                          growth,
                          g.label,
                          "net earnings and investment growth",
                        ),
                    ),
                    $(
                      "span",
                      {
                        className: "account-group-chevron",
                        "aria-hidden": true,
                      },
                      expanded ? "⌄" : "›",
                    ),
                  ),
                  $(
                    "div",
                    {
                      id: panel,
                      hidden: !expanded,
                      className: "dashboard-group-content",
                    },
                    expanded &&
                      (visible.length
                        ? visible.map((a) =>
                            v6Row(
                              a.name,
                              accountCaption84(s, z, a),
                              $(
                                "span",
                                { className: "v101-account-amount" },
                                $("b", null, usd(l.balances[a.id] || 0)),
                                showGrowth &&
                                  v111GrowthLabel(
                                    returns.get(a.id) || 0,
                                    g.label,
                                    "net earnings and investment growth",
                                  ),
                              ),
                              () => this.openAccount(a),
                              "accounts",
                            ),
                          )
                        : $(
                            "p",
                            { className: "empty" },
                            "No accounts in this group.",
                          )),
                  ),
                );
              }),
              button("View all accounts", () => this.go("accounts"), "text"),
            ),
          () => dashboard18(this),
          () => v86DistributionPanel(this, s, z, l, d),
        );
      },
      overviewTools: function () {
        return axisWealthReport(this);
      },
      customize: function () {
        const order = homeOrder23(this),
          labels = new Map(homeOptions23),
          visible = visibleCards24(this.state);
        const options = [
          ...order,
          ...[...labels.keys()].filter((id) => !order.includes(id)),
        ];
        const save = (next) => {
          const layout = homeLayout23(next);
          try {
            localStorage.setItem(homeLayoutKey23, JSON.stringify(layout));
          } catch {
            this.notify("Layout applies to this session only.");
          }
          this.setState({ home23: layout });
        };
        return $(
          "div",
          { className: "stack dashboard-settings" },
          $(
            "section",
            { className: "card" },
            layout50(this),
            hint18("Changes save on this device."),
            $("h3", null, "Section order"),
            hint18(
              "Choose a position or hide a section. Net worth stays visible.",
            ),
            ...options.map((id) =>
              $(
                "div",
                { key: id, className: "line181" },
                $("span", null, labels.get(id)),
                $(
                  "select",
                  {
                    "aria-label": labels.get(id) + " position",
                    value: String(order.indexOf(id) + 1),
                    onChange: (e) => {
                      const next = order.filter((k) => k !== id),
                        position = +e.target.value;
                      if (position) next.splice(position - 1, 0, id);
                      save(next);
                    },
                  },
                  $(
                    "option",
                    {
                      value: "0",
                      disabled: order.length === 1 && order.includes(id),
                    },
                    "Hidden",
                  ),
                  ...options
                    .slice(0, order.length + Number(!order.includes(id)))
                    .map((_, i) =>
                      $(
                        "option",
                        { key: i, value: String(i + 1) },
                        "Position " + (i + 1),
                      ),
                    ),
                ),
              ),
            ),
          ),
          order.includes("summary") &&
            fold(
              "Financial summary cards",
              ...summary24.map((k) => {
                const checked = visible.includes(k);
                return $(
                  "label",
                  { className: "check-label", key: k },
                  $("input", {
                    type: "checkbox",
                    checked,
                    disabled: checked && visible.length === 1,
                    onChange: () =>
                      changeCards24(
                        this,
                        checked
                          ? visible.filter((v) => v !== k)
                          : [...visible, k],
                      ),
                  }),
                  k,
                );
              }),
            ),
          lazy18("Quick access settings", () => preferences49(this)),
          button(
            "Restore default layout",
            () => {
              save([]);
              changeCards24(this, summary24);
              store18("dashboard50", "standard");
              this.setState({ layout50: "standard" });
            },
            "secondary",
          ),
        );
      },
    },
  };
};
