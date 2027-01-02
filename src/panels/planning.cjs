"use strict";
module.exports = function createPlanning({
  $,
  A18,
  Axis130Independence,
  F6,
  accountOverlap23,
  activityDefaults,
  axis101AssetColor,
  axis110SpendCard,
  axis110Wealth,
  axis111MonthShift,
  axis120SubscriptionHistory,
  axis12FmtRate,
  axis12Rate,
  axis13Scope,
  axis14Eligible,
  axis14Projection,
  axis25BarChart,
  axis25Lines,
  axis41MonthProgress,
  axis43GoalRows,
  axis47Legend,
  axis60BudgetPace,
  axis60OverlapPanel,
  axis79ScopeId,
  axis80Memo,
  balance40,
  button,
  card,
  coinbaseName31,
  daily73,
  date341,
  dayShift,
  deck,
  derived341,
  downloadReport,
  fmt181,
  fold,
  forecastHistory35,
  hint18,
  holdings33,
  info79,
  isYield40,
  iso,
  issues71,
  lazy18,
  ledger,
  lending19,
  lendingAccounts,
  lendingSymbol,
  lendingView,
  loanAccount,
  metric,
  money,
  outlook70,
  pair,
  pct,
  preview83,
  products40,
  progress,
  rate341,
  receiptDate,
  scope29,
  span47,
  spending24,
  spendingIssue32,
  stack18,
  strategyTool41,
  sub,
  swipe22,
  tabs181,
  targetsFor26,
  totals29,
  usd,
  v111QuoteInfo,
  v6Owner,
  v6OwnerMatch,
  v6Row,
  v6Scope,
  v6Sign,
  v7Cached,
  v7Line,
  v81Children,
  v82MetaIndex,
  v90Activity,
  v90Hierarchy,
}) {
  function axis92LendingLiquidity(s, z, asOf = iso(), raw = null) {
    const l = raw || ledger(s, asOf),
      view = lendingView(s, l),
      quote = v111QuoteInfo(s, lendingSymbol, asOf),
      accounts = lendingAccounts(s)
        .filter((a) => !a.closed && !a.archived && v6OwnerMatch(a, z))
        .map((a) => ({
          id: a.id,
          name: a.name,
          value: money(view.balances[a.id] || 0),
          observed: lending19(s, a, asOf).observed,
          stale:
            !lending19(s, a, asOf).observed ||
            lending19(s, a, asOf).observed < dayShift(asOf, -7),
        }))
        .filter((a) => a.value > 0);
    for (const p of products40(s)) {
      if (
        p.access !== "available" ||
        p.account.archived ||
        p.account.closed ||
        !v6OwnerMatch(p.account, z)
      )
        continue;
      const q = balance40(s, p, asOf);
      if (q.value > 0)
        accounts.push({
          id: p.id,
          name: p.name,
          value: q.value,
          observed: q.last,
          stale: q.last < dayShift(asOf, -7),
        });
    }
    return {
      accounts,
      value: money(accounts.reduce((n, a) => n + a.value, 0)),
      stale: accounts.some((a) => a.stale),
    };
  }
  function cashChoice27(a) {
    return typeof a?.cashEligible === "boolean"
      ? a.cashEligible
      : !/credit[\s-]*(builder|building)|secured[\s-]*savings|restricted[\s-]*(cash|savings)/i.test(
          a?.name || "",
        );
  }
  function cashSettings27(a, f) {
    if (f.cashEligible === "yes" || f.cashEligible === "no")
      return { cashEligible: f.cashEligible === "yes" };
    return a?.id ? { cashEligible: cashChoice27(a) } : {};
  }
  function monthlyCash22(app, h) {
    const rows = h.months;
    if (!rows.length) return null;
    const chosen =
      rows.find((m) => m.from === app.state.cashMonth22) || rows.at(-1);
    const values = rows.flatMap((m) => [m.income, m.expense]),
      hi = Math.max(0, ...values),
      lo = Math.min(0, ...values),
      scale = 112 / (hi - lo || 1);
    const bar = (v, color) =>
      $("i", {
        style: {
          height: Math.abs(v) * scale + "px",
          bottom: (Math.min(0, v) - lo) * scale + "px",
          background: color,
        },
      });
    const label = (m) => fmt181(m.from, { month: "short", year: "numeric" });
    return $(
      "div",
      { className: "stack" },
      $(
        "div",
        {
          className: "income182 cash22",
          role: "group",
          "aria-label": "Monthly cash flow chart",
        },
        ...rows.map((m) =>
          $(
            "button",
            {
              type: "button",
              key: m.from,
              "aria-pressed": chosen === m,
              "aria-label":
                label(m) +
                " · Income " +
                usd(m.income) +
                " · Net expenses " +
                usd(m.expense),
              onClick: () => app.setState({ cashMonth22: m.from }),
            },
            $(
              "span",
              { className: "pair22", "aria-hidden": true },
              $("i", {
                className: "zero22",
                style: { bottom: -lo * scale + "px" },
              }),
              bar(m.income, "var(--positive)"),
              bar(m.expense, "var(--danger)"),
            ),
            label(m),
          ),
        ),
      ),
      $(
        "div",
        { className: "cash-row" },
        $("b", { className: "positive" }, "Income"),
        $("b", null, usd(chosen.income)),
      ),
      $(
        "div",
        { className: "cash-row" },
        $("b", { className: "negative" }, "Net expenses"),
        $("b", null, usd(chosen.expense)),
      ),
      v7Line("Net savings", v6Sign(chosen.savings)),
      v7Line(
        "Savings rate",
        axis12FmtRate(axis12Rate(chosen.income, chosen.savings)),
      ),
    );
  }
  function monthGesture22(move) {
    return {
      ...swipe22(move),
      tabIndex: 0,
      onKeyDown: (e) => {
        if (
          e.target !== e.currentTarget ||
          !["ArrowLeft", "ArrowRight"].includes(e.key)
        )
          return;
        e.preventDefault();
        move(e.key === "ArrowLeft" ? -1 : 1);
      },
    };
  }
  function axis24Panel(app) {
    return $(Axis130Independence, {
      key: "financial-independence",
      app,
      s: app.state.data,
      z: app.state,
    });
  }
  function meter25(value, max, color) {
    return $(
      "div",
      { className: "meter25", "aria-hidden": true },
      $("i", {
        style: {
          background: color,
          width: Math.min(100, (100 * Math.max(0, value)) / (max || 1)) + "%",
        },
      }),
    );
  }
  function cashRows25(s, z, from, to) {
    const names = new Map(
      s.accounts.filter((a) => !loanAccount(a)).map((a) => [a.id, a.name]),
    );
    return Object.entries(
      F6.cashMovements(s.transactions, v6Scope(s, z), from, to),
    )
      .filter(([id]) => names.has(id))
      .map(([id, value]) => ({ id, name: names.get(id), value }))
      .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  }
  function axis49CashMovements(from, to, z) {
    const owner = v6Owner(z),
      rows = v7Cached(z.data, JSON.stringify(["cash47", owner, from, to]), () =>
        cashRows25(z.data, z, from, to),
      ),
      sum = money(rows.reduce((n, x) => n + x.value, 0));
    const group = (up) => {
      const list = rows.filter((x) => (up ? x.value > 0 : x.value < 0));
      return (
        list.length > 0 &&
        $(
          "section",
          { className: "stack" },
          v7Line(
            up ? "Accounts up" : "Accounts down",
            v6Sign(money(list.reduce((n, x) => n + x.value, 0))),
          ),
          ...list.map((x) =>
            $(
              "div",
              { key: x.id },
              v7Line(x.name, v6Sign(x.value)),
              meter25(
                Math.abs(x.value),
                Math.abs(rows[0].value),
                up ? "var(--positive)" : "var(--danger)",
              ),
            ),
          ),
        )
      );
    };
    return stack18(
      $(
        "small",
        null,
        span47({ from, to }) + " · " + (owner || "All household accounts"),
      ),
      $(
        "div",
        { className: "summary22" },
        $("small", null, "Net across accounts"),
        $("strong", null, v6Sign(sum)),
      ),
      $(
        "small",
        { className: "fine" },
        "Includes transfers, trades and fees. Transfers cancel when both postings are in scope. Loan accounts are excluded.",
      ),
      group(true),
      group(false),
      !rows.some((x) => x.value) && $("small", null, "No net account changes."),
      button(
        "Download cash movements (CSV)",
        () =>
          downloadReport(
            ["Account", "Net cash movement"],
            rows.map((r) => [r.name, r.value]),
            "axis-account-cash-movements",
          ),
        "text",
      ),
    );
  }
  function axis41ProgressPanel(app) {
    const s = app.state.data,
      z = app.state,
      p = v7Cached(s, "axis41-progress-" + v6Owner(z), () =>
        axis41MonthProgress(s, z),
      ),
      fmt = (k) => (p.prior ? v6Sign(money(p.current[k] - p.prior[k])) : "—");
    return card(
      "Month-to-date progress",
      "Equal completed days · " + (v6Owner(z) || "All owners"),
      p.days > 0
        ? $(
            "div",
            { className: "stack" },
            $(
              "small",
              null,
              p.from + " → " + p.to + " vs " + p.priorFrom + " → " + p.priorTo,
            ),
            $(
              "div",
              { className: "metrics" },
              metric(
                "INCOME",
                usd(p.current.income),
                p.ready ? fmt("income") + " vs prior" : "",
              ),
              metric(
                "NET SPENDING",
                usd(p.current.expense),
                p.ready ? fmt("expense") + " vs prior" : "",
              ),
              metric(
                "NET SAVINGS",
                usd(p.current.savings),
                p.ready ? fmt("savings") + " vs prior" : "",
              ),
            ),
            p.ready &&
              axis25BarChart(
                [
                  {
                    label: "Income",
                    values: [p.current.income, p.prior.income],
                  },
                  {
                    label: "Net spending",
                    values: [p.current.expense, p.prior.expense],
                  },
                  {
                    label: "Net savings",
                    values: [p.current.savings, p.prior.savings],
                  },
                ],
                { label: "Matched month-to-date comparison" },
              ),
            p.ready
              ? axis47Legend([
                  ["var(--accent)", "This month"],
                  ["var(--muted)", "Previous month"],
                ])
              : $(
                  "p",
                  { className: "fine" },
                  "Not enough recorded history in both matching windows for a comparison.",
                ),
            button(
              "View current movements",
              () =>
                app.go("transactions", {
                  ...activityDefaults,
                  activityFrom: p.from,
                  activityTo: p.to,
                  activityOwner: v6Owner(z),
                }),
              "text",
            ),
            button(
              "Compare other periods",
              () =>
                app.setState({
                  analyticsTab: "compare",
                  v7ComparisonMode: "month",
                  v7CompareA: p.from.slice(0, 7),
                  v7CompareB: p.priorFrom.slice(0, 7),
                  analyticsMatchDays: true,
                }),
              "text",
            ),
          )
        : $("p", { className: "fine" }, "No completed days in this month yet."),
      $(
        "small",
        { className: "fine" },
        "Excludes today and uses only the number of days present in both months. Recorded movements, not a forecast. A comparison does not prove complete coverage.",
      ),
    );
  }
  function axis43GoalPanel(app) {
    const s = app.state.data,
      z = app.state,
      months = [3, 6, 12, 24].includes(z.axis43GoalMonths)
        ? z.axis43GoalMonths
        : 12,
      rows = v7Cached(s, "axis43-goals-" + months, () =>
        axis43GoalRows(s, iso(), months),
      ),
      open = rows.filter((x) => !x.complete),
      done = rows.filter((x) => x.complete);
    const row = (x) =>
      $(
        "div",
        { className: "budget-row", key: x.g.id },
        $(
          "div",
          { className: "cash-row" },
          $("b", null, x.g.name),
          $(
            "span",
            null,
            x.saved === null
              ? "— / " + usd(x.g.target)
              : usd(x.saved) + " / " + usd(x.g.target),
          ),
        ),
        $(
          "small",
          null,
          x.g.linkedAccount
            ? x.a
              ? "Linked to " + x.a.name + (x.a.archived ? " · archived" : "")
              : "Linked account unavailable — edit goal"
            : "Manual amount",
        ),
        x.saved !== null &&
          progress(
            x.saved,
            x.g.target,
            x.complete ? "var(--positive)" : undefined,
          ),
        x.complete
          ? $("small", { className: "positive" }, "Target reached")
          : x.gap !== null
            ? v7Line("Remaining", usd(x.gap))
            : null,
        !x.complete &&
          x.monthly !== null &&
          v7Line("Monthly amount for " + months + " months", usd(x.monthly)),
        x.overlap &&
          $(
            "small",
            { className: "fine" },
            "Shares an account with another goal; money may overlap.",
          ),
        x.a &&
          !axis14Eligible(x.a) &&
          $(
            "small",
            { className: "fine" },
            coinbaseName31(x.a)
              ? "Progress includes the full brokerage balance. Only eligible cash counts toward spending reserves."
              : "Linked value may not be available as liquid cash.",
          ),
        $(
          "div",
          { className: "page-actions" },
          ...v81Children(app.editActions("goals", x.g)),
        ),
      );
    return $(
      "div",
      { className: "stack" },
      button("+ Financial goal", () => app.open("goals"), "primary"),
      card(
        "Financial goals",
        "All recorded goals · " +
          open.length +
          " active · " +
          done.length +
          " reached",
        rows.length
          ? $(
              "div",
              { className: "stack" },
              $("small", null, "Plan to reach each target in:"),
              tabs181(
                "Goal planning horizon",
                [3, 6, 12, 24].map((n) => [n, n + " mo"]),
                months,
                (n) => app.setState({ axis43GoalMonths: n }),
              ),
              ...open.map(row),
              done.length > 0 &&
                fold("Reached goals (" + done.length + ")", ...done.map(row)),
              $(
                "p",
                { className: "fine" },
                "Monthly amounts are simple remaining balances divided over the selected horizon, rounded up to cents. No interest or investment return assumed; not a forecast or combined savings allocation. Linked and manual goals can overlap.",
              ),
            )
          : $(
              "p",
              { className: "empty" },
              "Add a goal to track your progress.",
            ),
      ),
      button(
        "Review cash flow",
        () => app.go("cashflow", { flow181: "forecast" }),
        "text",
      ),
    );
  }
  function axis60BudgetDetail(s, z, x, b) {
    const q = axis60BudgetPace(s, z, x, b);
    if (!q) return null;
    return $(
      "div",
      { className: "v7-note" },
      $("small", null, "Spending pace · current month"),
      v7Line("Month elapsed", pct((100 * q.days) / q.total)),
      q.perDay !== null && v7Line("Per day after today", usd(q.perDay)),
      v7Line("Projected month-end spending", usd(q.projected)),
      q.projected > x.limit &&
        $(
          "b",
          { className: "negative" },
          "Projected over limit " + usd(q.projected - x.limit),
        ),
      q.history !== null &&
        v7Line("Previous 3 complete months · average", usd(q.history)),
      $(
        "small",
        { className: "fine" },
        "Fixed essentials count once. Remaining net spending follows daily pace. Irregular bills and refunds can change the result.",
      ),
    );
  }
  function axis91ForecastPanel(app, p) {
    const z = app.state,
      s = z.data,
      history = forecastHistory35(s, p);
    const spending = !p.account && !v6Owner(z) ? spending24(s, z) : null,
      lending = axis80Memo(
        s,
        ["axis92-forecast-lending", v6Owner(z), p.points[0].date],
        () => axis92LendingLiquidity(s, z, p.points[0].date),
      );
    return $(
      "div",
      { className: "stack axis91-forecast" },
      spending && !p.estimates
        ? $(
            "div",
            { className: "stack spend32" },
            $("h3", null, "Available to spend"),
            spending.m.ready
              ? $("strong", { className: "big" }, usd(spending.m.available))
              : spendAction32(app, spending.b, spending.m),
            fold("Spending calculation", axis110SpendCard(app, true)),
          )
        : hint18(
            "Select all owners and all cash accounts for household spending capacity.",
          ),
      $("h3", null, "Projected cash balance"),
      lending.value > 0 &&
        $(
          "div",
          { className: "v7-note" },
          v7Line(
            "Redeemable lending outside cash forecast",
            usd(lending.value),
          ),
          $(
            "small",
            { className: "fine" },
            "Owner-scope recorded lending is separate from forecast starting cash. Redeem first and record the withdrawal to an eligible cash account. " +
              (lending.stale ? "Recorded lending valuation is stale." : ""),
          ),
        ),
      axis25Lines(
        [
          {
            label: p.estimates ? "Estimated balance" : "Scheduled balance",
            values: p.points.map((x) => x.value),
            color: "var(--accent)",
          },
        ],
        p.points.map((x) => x.date),
        "Projected cash after scheduled transactions",
      ),
      fold(
        "Cash forecast milestones",
        ...p.points
          .filter((_, i) => i % 30 === 0 && i)
          .map((x) => v7Line(fmt181(x.date), usd(x.value))),
      ),
      fold(
        "Forecast assumptions & historical reference",
        history !== null
          ? v7Line(
              "Average posted net expenses · previous 3 months",
              usd(history),
            )
          : $(
              "p",
              { className: "fine" },
              "Insufficient recorded history for a three-month spending reference.",
            ),
        $(
          "p",
          { className: "fine" },
          "Historical net expenses may already include scheduled bills and exclude spending posted outside the selected cash accounts, such as credit cards. Do not add the entire historical amount as unscheduled spending. Try additional expenses under Scenario.",
        ),
      ),
    );
  }
  function spendAction32(app, b, m) {
    const label = spendingIssue32(b, m);
    if (!label) return null;
    if (
      b.obligations === null &&
      b.eligible &&
      !b.invalid &&
      !b.accountShortfalls
    )
      return hint18(label);
    return button(
      label + " ›",
      (event) => {
        if (!b.eligible) return app.go("accountTools");
        if (b.invalid || b.accountShortfalls) {
          const selector = b.invalid ? "schedules32" : "shortfalls32";
          if (app.state.page !== "cashflow")
            app.go("cashflow", {
              householdOwner: "",
              flow181: b.invalid ? "recurring" : "forecast",
              cashflowAccount: "",
            });
          else app.setState({ flow181: b.invalid ? "recurring" : "forecast" });
          requestAnimationFrame(() => {
            const el = document.querySelector(
              '[data-action="' + selector + '"] details',
            );
            if (el) {
              el.open = true;
              el.querySelector("summary").focus();
              el.scrollIntoView({ block: "center" });
            }
          });
          return;
        }
        const root = event.currentTarget.closest(".spend32");
        const input = root?.querySelector(
          '[data-reserve="' +
            (m.reserve === null ? "axis110Reserve" : "axis110Commitments") +
            '"]',
        );
        if (!input) return;
        for (
          let el = input.parentElement;
          el && el !== root;
          el = el.parentElement
        )
          if (el.tagName === "DETAILS") el.open = true;
        input.focus();
        input.scrollIntoView({ block: "center" });
      },
      "secondary",
    );
  }
  function axis110WealthSummary(a) {
    const m = axis110Wealth(a);
    if (!m) return null;
    return $(
      "div",
      { className: "v7-note axis110-wealth" },
      $("h3", null, "Wealth creation efficiency"),
      $("small", null, "Recorded savings + investment contribution"),
      $(
        "div",
        { className: "big " + (m.created < 0 ? "negative" : "positive") },
        v6Sign(m.created),
      ),
      v7Line("Net savings from ordinary income", v6Sign(m.savings)),
      v7Line("Trading & valuation change", v6Sign(m.valuation)),
      v7Line("Recorded investment income", v6Sign(m.income)),
      m.share !== null &&
        $(
          "div",
          { className: "stack" },
          $(
            "div",
            {
              className: "bar-track",
              role: "img",
              "aria-label":
                "Share from savings " +
                m.share.toFixed(1) +
                "%, from returns " +
                (100 - m.share).toFixed(1) +
                "%",
            },
            $(
              "div",
              {
                className: "bar-fill",
                style: { width: "100%", background: "var(--positive)" },
              },
              $("div", {
                style: {
                  width: m.share + "%",
                  height: "100%",
                  background: "var(--accent)",
                },
              }),
            ),
          ),
          v7Line("From saving", m.share.toFixed(1) + "%"),
          v7Line("From investment returns", (100 - m.share).toFixed(1) + "%"),
        ),
      m.share === null &&
        $(
          "p",
          { className: "fine" },
          "Contribution shares are not meaningful when either source is negative or combined creation is zero. Signed amounts are retained.",
        ),
      v7Line("Other changes (see full breakdown)", v6Sign(m.other)),
      v7Line("Total net worth change", v6Sign(a.change)),
      $(
        "p",
        { className: "fine" },
        "Savings exclude support, investment income and separately posted financial fees. Investment contribution includes recorded income and valuation changes, net of embedded trading fees; it is not a return rate. Other changes include support, fees, external capital, adjustments and residuals. Missing or stale valuations and incomplete history can affect this calculation.",
      ),
    );
  }
  function axis120SubscriptionPanel(app) {
    const s = app.state.data,
      z = app.state,
      rows = v7Cached(s, "v12-subscriptions-" + v6Owner(z), () =>
        axis120SubscriptionHistory(s, z),
      ),
      names = new Map(s.accounts.map((a) => [a.id, a.name]));
    return card(
      "Subscription price history",
      "Recorded charges · last 365 days",
      ...rows.slice(0, 30).map((x) =>
        fold(
          x.name + " · " + usd(x.latest) + " · " + v6Sign(x.delta),
          $(
            "small",
            null,
            (names.get(x.account) || "Account") +
              " · " +
              (x.percent === null ? "—" : x.percent.toFixed(1) + "%") +
              " vs previous charge",
          ),
          ...x.rows
            .slice()
            .reverse()
            .map((r) => v7Line(r.date, usd(r.amount))),
          button(
            "View transactions",
            () =>
              app.go("transactions", {
                ...activityDefaults,
                activityAccount: x.account,
                activitySearch: x.name,
                activityYear: "all",
              }),
            "text",
          ),
        ),
      ),
      !rows.length &&
        $(
          "small",
          null,
          "No repeated classified subscription charges with distinct months.",
        ),
      rows.length > 30 && $("small", null, "First 30 groups shown."),
      $(
        "p",
        { className: "fine" },
        "Groups exact normalized descriptions, account and classification; multiple charges in the same month are excluded. Differences may reflect plan changes, taxes or discounts, not a confirmed price increase.",
      ),
    );
  }
  function overlapView23(app, r, account) {
    const p = r.snapshots.at(-1),
      pairs = accountOverlap23(p.holdings, r.accounts),
      matches = pairs.filter((x) => x.shared.length);
    return card(
      "Portfolio overlap",
      "Matching tickers across accounts · " + date341(p.date),
      p.coverage.missing
        ? hint18(
            "Missing prices prevent a reliable comparison. Review saved prices.",
          )
        : !pairs.length
          ? hint18(
              account
                ? "Choose All accounts to compare holdings."
                : "Requires two accounts with positive invested holdings.",
            )
          : !matches.length
            ? hint18("No shared tickers across these accounts.")
            : $(
                "div",
                null,
                ...matches.map(({ a, b, weight, shared }) =>
                  fold(
                    a.name + " · " + b.name + " · " + pct(weight * 100),
                    ...shared.map((x) =>
                      $(
                        "div",
                        { key: x.symbol },
                        v7Line(x.symbol, pct(x.weight * 100)),
                        progress(x.weight, 1, axis101AssetColor(x.symbol)),
                      ),
                    ),
                  ),
                ),
              ),
      p.coverage.stale > 0 && hint18("Includes prices over seven days old."),
      hint18(
        "Adds the smaller portfolio weight of each shared ticker. Cash is excluded. Different ETFs may own the same stocks. Use the manual comparison for fund holdings.",
      ),
      axis60OverlapPanel(app),
    );
  }
  function yieldView23(q, lending = false) {
    if (!q)
      return hint18(
        lending
          ? "APY needs verified funding before rewards and at least 30 funded days between valuations."
          : "APY needs 30 funded days and interest backed by a recorded balance during the last three complete months, without overdrafts.",
      );
    return $(
      "div",
      { className: "insight23" },
      pair("Estimated effective APY", rate341(q.rate * 100)),
      fold(
        "How APY is calculated",
        hint18(q.from + " → " + q.end + " · " + q.days + " funded days"),
        pair("Average funded balance", usd(q.average)),
        pair(
          lending ? "Earnings including rewards" : "Interest credited",
          usd(q.earned),
        ),
        hint18(
          "Recorded earnings divided by the sum of daily balances, compounded daily for 365 days. " +
            (lending
              ? "Uses the last recorded lending value between updates. Rewards can be irregular."
              : "Uses opening balances over three complete months. Bonuses are excluded.") +
            " This estimate can differ from an advertised rate.",
        ),
      ),
    );
  }
  function fixed18(s, b) {
    if (!b.rows || !v90Hierarchy(s)) return new Map();
    return axis80Memo(s, ["fixed18", b.owner, b.from, b.to, iso()], () => {
      const m = v82MetaIndex(s),
        out = new Map();
      for (const t of b.rows)
        if (
          t.type === "expense" &&
          m.get(t.id)?.spending_purpose === "Fixed essentials"
        ) {
          const c = v90Activity(s, t);
          if (!c.excluded && c.type === "Expense")
            out.set(c.category, (out.get(c.category) || 0) + t.amount);
        }
      return out;
    });
  }
  function pace18(s, b, name, value, days, total) {
    const fixed = fixed18(s, b).get(name) || 0;
    return A18.estimate(value, fixed, days, total);
  }
  function targets18(app, items) {
    const scope = axis79ScopeId(
      axis13Scope(app.state.data, app.state),
      app.state,
    );
    if (!scope) return items;
    const targets = new Map(
      targetsFor26(app.state.data, scope).map((t) => [t.symbol, t.weight]),
    );
    const weights = new Map(
      holdings33(items, "market").map((x) => [x.symbol, x.weight]),
    );
    return items.map((x) =>
      targets.has(x.symbol) && weights.has(x.symbol)
        ? {
            ...x,
            drift: Math.abs(weights.get(x.symbol) - targets.get(x.symbol)),
          }
        : x,
    );
  }
  function exposures40(app, s, z, account = "") {
    const l = ledger(s, iso()),
      providers = new Map(),
      institutions = new Map();
    const add = (m, k, v) => {
      if (v > 0) m.set(k, money((m.get(k) || 0) + v));
    };
    const balances = totals29(s, lendingView(s, l)).balances;
    for (const a of axis13Scope(s, z, account))
      add(institutions, a.institution || a.name, balances[a.id]);
    for (const p of products40(s))
      if ((!account || p.parent === account) && v6OwnerMatch(p.account, z))
        add(providers, p.provider, balance40(s, p).value);
    for (const a of lendingAccounts(s))
      if ((!account || a.parent === account) && v6OwnerMatch(a, z))
        add(providers, "Coinbase · USDC Lending", lending19(s, a).value);
    const panel = (label, m, k) => {
      const total = [...m.values()].reduce((a, b) => a + b, 0),
        list = [...m].sort((a, b) => b[1] - a[1]);
      return (
        total > 0 &&
        strategyTool41(
          app,
          k,
          label,
          list[0][0] + " · " + pct((list[0][1] / total) * 100),
          () =>
            deck(
              ...list.map(([name, v]) =>
                pair(name, usd(v) + " · " + pct((v / total) * 100)),
              ),
              sub(
                k === "institutions"
                  ? "Share of positive investment balances. Accounts without an institution use their own name."
                  : "Share of recorded lending by provider.",
              ),
            ),
        )
      );
    };
    return [
      panel("Institution exposure", institutions, "institutions"),
      panel("Lending exposure", providers, "providers"),
    ];
  }
  function contributions70(s, accounts, today = iso()) {
    const ids = new Set(scope29(s, accounts).map((a) => a.id));
    const months = new Map(
      Array.from({ length: 12 }, (_, i) => [
        axis111MonthShift(today.slice(0, 7), i - 11),
        { inflow: 0, outflow: 0, purchases: 0 },
      ]),
    );
    function add(date, k, n) {
      const m = date <= today && months.get(date.slice(0, 7));
      if (m) m[k] = money(m[k] + n);
    }
    for (const t of s.transactions) {
      if (t.linkedEventId || t.product40 || t.date > today) continue;
      if (t.type === "buy" && ids.has(t.account) && !isYield40(t.symbol))
        add(t.date, "purchases", t.amount + (t.fee || 0));
      if (t.type !== "transfer" || ids.has(t.account) === ids.has(t.to))
        continue;
      if (ids.has(t.to)) add(receiptDate(t), "inflow", t.amount);
      else add(t.date, "outflow", t.amount);
    }
    return [...months].reverse();
  }
  function sourceTools70(app, scope) {
    if (scope.source === "savings") return null;
    const a = axis13Scope(app.state.data, app.state, scope.account);
    if (!a.length) return null;
    return deck(
      lazy18("Last 12 months", () =>
        deck(
          info79(
            "What counts",
            sub("Excludes linked payouts and reinvestments."),
          ),
          ...contributions70(app.state.data, a).map(([date, x]) =>
            v6Row(
              date,
              "In " +
                usd(x.inflow) +
                " · Out " +
                usd(x.outflow) +
                " · Buys " +
                usd(x.purchases),
              v6Sign(x.inflow - x.outflow),
              () =>
                app.go("transactions", {
                  ...activityDefaults,
                  activityAccount: scope.account,
                  activityView: "list",
                  activityYear: date.slice(0, 4),
                  activityMonth: date.slice(5, 7),
                }),
            ),
          ),
        ),
      ),
    );
  }
  function panel70(app, scope) {
    const s = app.state.data,
      o = derived341(
        s,
        ["income-outlook87", v6Owner(app.state), scope.source, scope.account],
        () => outlook70(s, scope),
      ),
      label = (r) => r.symbol + " · " + r.account;
    const rows = o.upcoming.map((r) =>
      pair(date341(r.date) + " · " + label(r), usd(r.amount)),
    );
    return deck(
      pair("Next 365 days · estimated", usd(o.annual)),
      info79(
        "How estimates work",
        sub(
          "Gross dividends and staking from active holdings with at least three regular payments. Uses the median of up to four recent payouts.",
        ),
      ),
      fold(
        "Expected payments · next 100 days",
        ...rows,
        !rows.length && sub("No regular payout pattern found in this window."),
      ),
      fold(
        "Expected vs received",
        sub("Last payment compared with the prior pattern."),
        ...o.comparison.map((r) =>
          pair(
            label(r) + " · " + r.expectedDate + " → " + r.date,
            usd(r.expected) + " → " + usd(r.amount),
          ),
        ),
        !o.comparison.length && sub("Four payment dates needed."),
      ),
      fold(
        "Possible missing payments · " + o.missed.length,
        ...o.missed.map((r) =>
          v6Row(
            label(r),
            r.date + " · estimated " + usd(r.amount),
            "Review",
            () =>
              app.go("transactions", {
                ...activityDefaults,
                activityView: "list",
                activityAccount: r.sourceId,
                activityYear: r.date.slice(0, 4),
                activityMonth: r.date.slice(5, 7),
              }),
          ),
        ),
      ),
      fold(
        "Staking · last 90 days",
        ...o.yields.map((r) =>
          pair(
            label(r),
            usd(r.paid) +
              " · " +
              (r.rate == null ? "—" : pct(r.rate) + " est. APY"),
          ),
        ),
        sub(
          "Estimated annual yield compounds the daily reward rate on the full recorded token balance. Unstaked units and stale prices affect this estimate.",
        ),
      ),
    );
  }
  function panel71(app) {
    const z = app.state,
      s = z.data,
      groups = derived341(s, ["quality71", v6Owner(z)], () => issues71(s, z));
    return deck(
      sub(
        groups.size
          ? "Possible issues only. Review before making changes."
          : "No issues flagged by these checks.",
      ),
      ...[...groups].map(([name, rows]) =>
        lazy18(name + " · " + rows.length, () =>
          deck(
            ...rows
              .slice()
              .reverse()
              .map((r) =>
                v6Row(r.name, r.detail, "Review", () => {
                  if (r.t)
                    return app.setState({
                      modal: { kind: "transactionDetail", item: r.t },
                    });
                  if (r.prices)
                    return app.go("valuations", {
                      valuationCoverage: "scoped",
                      valuationCoverageAccount: r.account,
                    });
                  app.go("transactions", {
                    ...activityDefaults,
                    activityView: "list",
                    activityAccount: r.account,
                  });
                }),
              ),
          ),
        ),
      ),
    );
  }
  function dailyPanel73(app, p) {
    const z = app.state,
      s = z.data,
      accounts = p.eligible.filter((a) => !p.account || a.id === p.account);
    return deck(
      sub(
        p.estimates
          ? "Preview includes estimates."
          : "Recorded cash and saved schedules.",
      ),
      ...accounts.map((a) => {
        const base = p.account
          ? p
          : axis14Projection(
              s,
              { ...z, cashflowAccount: a.id },
              p.points[0].date,
            );
        const q =
          !p.account && p.estimates ? preview83(s, z, base, p.estimates) : base;
        const rows = daily73(q),
          line = (r) =>
            $(
              "div",
              { className: "v7-note", key: r.date },
              pair(
                r.date + (r.opening ? " · Today" : ""),
                usd(r.value),
                r.value < 0 ? "negative" : "",
              ),
              ...r.events.map((e) =>
                pair(
                  e.name + (e.estimate ? " · estimated" : ""),
                  v6Sign(e.delta),
                ),
              ),
            );
        const title =
          a.name +
          " · " +
          usd(q.end) +
          (q.firstShortfall ? " · Shortfall " + q.firstShortfall : "");
        return lazy18(title, () =>
          deck(
            pair(
              "Lowest · " + q.lowDate,
              usd(q.low),
              q.low < 0 ? "negative" : "",
            ),
            q.firstShortfall &&
              $(
                "b",
                { className: "negative" },
                "First negative balance · " + q.firstShortfall,
              ),
            q.invalid.length > 0 &&
              sub("Some schedules need review and may be missing here."),
            ...rows
              .filter((r) => r.opening || r.closing || r.events.length)
              .map(line),
            lazy18("Every day · " + p.horizon + " days", () =>
              deck(...rows.slice(1).map(line)),
            ),
          ),
        );
      }),
    );
  }
  return {
    axis92LendingLiquidity,
    cashChoice27,
    cashSettings27,
    monthlyCash22,
    monthGesture22,
    axis24Panel,
    meter25,
    cashRows25,
    axis49CashMovements,
    axis41ProgressPanel,
    axis43GoalPanel,
    axis60BudgetDetail,
    axis91ForecastPanel,
    spendAction32,
    axis110WealthSummary,
    axis120SubscriptionPanel,
    overlapView23,
    yieldView23,
    fixed18,
    pace18,
    targets18,
    exposures40,
    contributions70,
    sourceTools70,
    panel70,
    panel71,
    dailyPanel73,
  };
};
