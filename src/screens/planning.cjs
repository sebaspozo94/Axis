"use strict";
module.exports = function createPlanning({
  $,
  A18,
  CashComparison,
  F7,
  ToolFinder32,
  activityDefaults,
  axis111MonthShift,
  axis120ScheduleKey,
  axis120SubscriptionPanel,
  axis121BudgetSummary,
  axis14Projection,
  axis14Scope,
  axis15Calendar,
  axis15ReviewRows,
  axis20Ordered,
  axis24Panel,
  axis41Signals,
  axis43GoalPanel,
  axis60BudgetPace,
  axis90BriefCard,
  axis91ForecastPanel,
  big181,
  box,
  budgetStatus34,
  button,
  card,
  color181,
  coverage27,
  dailyPanel73,
  date341,
  dayShift,
  deck,
  derived341,
  dot181,
  expected74,
  field,
  fmt181,
  fold,
  forecastPayouts83,
  hero,
  info79,
  input18,
  iso,
  lazy18,
  ledger,
  lendingView,
  metric,
  month,
  note,
  observation34,
  overdue27,
  pair,
  patterns72,
  pick18,
  planningAccounts34,
  portfolioAccounts,
  preview83,
  scheduleList26,
  simple40,
  stack18,
  sub,
  tabs181,
  usd,
  v6Owner,
  v6OwnerMatch,
  v6Row,
  v6Sign,
  v7Line,
}) {
  function axis14ScheduleForm(app, projection) {
    const s = app.state.data,
      z = app.state,
      d = z.cashflowDraft;
    if (!d) return null;
    const accounts = s.accounts.filter((a) => !a.archived && !a.closed),
      cash = axis14Scope(s, z),
      kind = z.cashflowDraftKind || d.kind || "expense",
      existing = (s.cashFlowSchedules || []).find((r) => r.id === d.id),
      opts = (as) => as.map((a) => ({ value: a.id, label: a.name })),
      source = kind === "transfer" ? accounts : cash.slice();
    // Preserve a legacy parent ID when editing an existing mapped cash schedule.
    if (
      kind !== "transfer" &&
      existing &&
      cash.some(
        (a) => a.brokerage34 === existing.account && a.id !== existing.account,
      )
    ) {
      const parent = accounts.find((a) => a.id === existing.account);
      if (parent)
        source.push({ ...parent, name: parent.name + " (original posting)" });
    }
    const missing = existing && !source.some((a) => a.id === d.account);
    const submit = async (e) => {
      e.preventDefault();
      if (app.saving) return;
      try {
        const f = Object.fromEntries(new FormData(e.currentTarget)),
          current = app.state.data,
          known = current.accounts.filter((a) => !a.archived && !a.closed),
          record = {
            id: existing?.id || crypto.randomUUID(),
            name: String(f.name || "").trim(),
            kind,
            account: String(f.account || ""),
            amount: Number(f.amount),
            frequency: String(f.frequency),
            start: String(f.start),
            paused: existing?.paused || false,
            ...(f.end ? { end: String(f.end) } : {}),
            ...(kind === "transfer" ? { to: String(f.to || "") } : {}),
            ...(existing?.skip ? { skip: existing.skip } : {}),
          };
        if (
          !known.some((a) => a.id === record.account) ||
          (kind === "transfer" && !known.some((a) => a.id === record.to))
        )
          throw Error("Select existing active accounts.");
        if (
          kind !== "transfer" &&
          !planningAccounts34(current).some(
            (a) =>
              a.id === record.account ||
              (a.brokerage34 === record.account &&
                existing?.account === record.account),
          )
        )
          throw Error("Select an accessible cash account.");
        if (!existing && record.start <= iso())
          throw Error("The first scheduled date must be tomorrow or later.");
        const rows = current.cashFlowSchedules || [];
        if (d.id && (!existing || !rows.includes(existing)))
          throw Error("Schedule changed. Reopen it.");
        const next = existing
          ? rows.map((r) => (r.id === record.id ? record : r))
          : [...rows, record];
        window.AxisCashFlow.validate(next);
        await app.save({ ...current, cashFlowSchedules: next });
        app.setState({ cashflowDraft: null, cashflowDraftKind: "" });
        app.notify("Schedule saved. No actual transaction was created.");
      } catch (err) {
        app.notify(err.message);
      }
    };
    return card(
      existing ? "Edit planned movement" : "New planned movement",
      "Future estimate only",
      $(
        "form",
        {
          key: z.cashflowDraftKey || "draft",
          className: "stack",
          onSubmit: submit,
          ref: (el) => {
            if (el && !el.dataset.shown) {
              el.dataset.shown = "1";
              requestAnimationFrame(() => {
                if (el.isConnected) el.scrollIntoView({ block: "center" });
              });
            }
          },
        },
        field("Description", "name", { value: d.name || "", maxLength: 100 }),
        $(
          "label",
          { className: "field" },
          $("span", null, "Movement"),
          $(
            "select",
            {
              value: kind,
              onChange: (e) =>
                app.setState({ cashflowDraftKind: e.target.value }),
            },
            $("option", { value: "income" }, "Income"),
            $("option", { value: "expense" }, "Cash expense"),
            $(
              "option",
              { value: "transfer" },
              "Transfer / credit card payment",
            ),
          ),
        ),
        field(
          kind === "income" ? "Receiving account" : "Paying / source account",
          "account",
          {
            value: missing
              ? ""
              : source.some((a) => a.id === d.account)
                ? d.account
                : source[0]?.id,
            options: missing
              ? [
                  { value: "", label: "Choose a replacement account" },
                  ...opts(source),
                ]
              : opts(source),
          },
        ),
        kind === "transfer" &&
          field("Destination account", "to", {
            value: d.to || "",
            options: [
              { value: "", label: "Select destination" },
              ...opts(accounts),
            ],
          }),
        field("Amount (USD)", "amount", {
          type: "number",
          min: 0.01,
          step: ".01",
          value: d.amount || "",
        }),
        field("Frequency", "frequency", {
          value: d.frequency || "monthly",
          options: [
            { value: "once", label: "One time" },
            { value: "weekly", label: "Weekly" },
            { value: "biweekly", label: "Every two weeks" },
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
          ],
        }),
        field("First scheduled date", "start", {
          type: "date",
          value: d.start || projection.from,
        }),
        field("End date (optional)", "end", {
          type: "date",
          value: d.end || "",
          required: false,
        }),
        $(
          "p",
          { className: "fine" },
          "Credit card purchases are not cash outflows until paid. Use a transfer to the card for planned payments; do not schedule both the charge and payment as cash expenses. Monthly dates clamp to the last day of shorter months.",
        ),
        $(
          "div",
          { className: "page-actions" },
          $(
            "button",
            { type: "submit", className: "btn primary", disabled: z.busy },
            "Save schedule",
          ),
          button(
            "Cancel",
            () => app.setState({ cashflowDraft: null, cashflowDraftKind: "" }),
            "text",
          ),
        ),
      ),
    );
  }
  function axis14CashFlow(app) {
    const s = app.state.data,
      z = app.state,
      C = window.AxisCashFlow,
      base = axis14Projection(s, z),
      today = base.points[0].date;
    const view =
      base.eligible.length || z.flow181 === "recurring"
        ? z.flow181 || "forecast"
        : "forecast";
    const candidates =
      (view === "forecast" && !z.include83) || view === "scenario"
        ? []
        : patterns72(s, z, today).filter(
            (r) =>
              !base.account ||
              r.account === base.account ||
              r.to === base.account,
          );
    const p =
      view === "forecast" && z.include83
        ? derived341(
            s,
            ["preview87", v6Owner(z), base.account, base.from, base.to],
            () =>
              preview83(
                s,
                z,
                base,
                expected74(
                  candidates,
                  forecastPayouts83(s, z, today),
                  base,
                  base.from,
                  base.to,
                  today,
                ),
              ),
          )
        : base;
    const stored = new Map((s.cashFlowSchedules || []).map((r) => [r.id, r]));
    const names = new Map(s.accounts.map((a) => [a.id, a.name])),
      invalid = new Set(p.invalid.map((r) => r.id));
    const draft = (r = {}) => {
      const original = stored.get(r.id) || r;
      app.setState({
        cashflowDraft: {
          start: p.from,
          frequency: "monthly",
          kind: "expense",
          ...original,
        },
        cashflowDraftKind: original.kind || "expense",
        cashflowDraftKey: String(Date.now()) + Math.random(),
      });
    };
    const update = async (id, fn, notice) => {
      if (app.saving) return;
      try {
        const current = app.state.data,
          list = current.cashFlowSchedules || [];
        if (!list.some((r) => r.id === id)) throw Error("Schedule changed.");
        const next = list.flatMap((r) => (r.id === id ? fn(r) : [r]));
        C.validate(next);
        await app.save({ ...current, cashFlowSchedules: next });
        app.notify(notice);
      } catch (e) {
        app.notify(e.message);
      }
    };
    const recent =
      view === "forecast" || view === "recurring"
        ? overdue27(s, z, today).filter(
            (x) => !p.account || x.account === p.account,
          )
        : [];
    const pending = recent.filter((x) => x.status !== "candidate"),
      possible = recent.filter((x) => x.status === "candidate");
    const plans =
      view !== "recurring"
        ? []
        : scheduleList26(p.schedules, p.from, p.account).map((x) =>
            pending.some((e) => e.id === x.r.id)
              ? {
                  ...x,
                  status:
                    "Payment unresolved" + (x.next ? " · Next " + x.next : ""),
                }
              : x,
          );

    const title = (r) =>
      r.kind === "transfer"
        ? (names.get(r.account) || "Missing account") +
          " → " +
          (names.get(r.to) || "Missing account")
        : names.get(r.account) || "Missing account";
    const skip = (e) => {
      if (
        confirm(
          "Skip " +
            e.name +
            " on " +
            e.date +
            " only? Recorded transactions stay unchanged.",
        )
      )
        update(
          e.id,
          (r) => [{ ...r, skip: [...new Set([...(r.skip || []), e.date])] }],
          "Planned occurrence skipped.",
        );
    };
    const controls = deck(
      (p.eligible.length > 0 || view === "recurring") && cashTabs181(app),
      $(
        "label",
        { className: "field" },
        $("span", null, "Cash account"),
        $(
          "select",
          {
            value: p.account,
            onChange: (e) => app.setState({ cashflowAccount: e.target.value }),
          },
          $("option", { value: "" }, "All accessible cash accounts"),
          ...p.eligible.map((a) =>
            $("option", { key: a.id, value: a.id }, a.name),
          ),
        ),
      ),
    );
    if (view === "scenario") return deck(controls, flow181(app, p));
    if (view === "calendar")
      return deck(
        controls,
        axis15Calendar(app, p, draft, title, skip, candidates),
        axis14ScheduleForm(app, p),
      );
    if (view === "recurring")
      return deck(
        controls,
        button(
          "+ Recurring",
          () => draft({ account: p.account || p.eligible[0]?.id || "" }),
          "secondary",
        ),
        axis14ScheduleForm(app, p),
        $(
          "div",
          { "data-action": "schedules32" },
          fold(
            "Manage schedules · " + plans.length,
            ...plans.map(({ r, next, status }) =>
              $(
                "div",
                { className: "v7-note", key: r.id },
                v7Line(r.name, usd(r.amount)),
                $(
                  "small",
                  null,
                  title(r) + " · " + r.frequency + " · " + status,
                ),
                invalid.has(r.id) &&
                  $(
                    "p",
                    { className: "negative" },
                    "Account unavailable or restricted. Excluded from the forecast.",
                  ),
                $(
                  "div",
                  { className: "page-actions" },
                  button("Edit", () => draft(r), "text"),
                  next &&
                    r.frequency !== "once" &&
                    button(
                      "Skip next",
                      () => skip({ ...r, date: next }),
                      "text",
                    ),
                  button(
                    r.paused ? "Resume" : "Pause",
                    () =>
                      update(
                        r.id,
                        (x) => [{ ...x, paused: !x.paused }],
                        "Schedule status updated.",
                      ),
                    "text",
                  ),
                  button(
                    "Delete",
                    () => {
                      if (
                        confirm(
                          "Delete this planned schedule? Actual transactions will not be affected.",
                        )
                      )
                        update(r.id, () => [], "Schedule deleted.");
                    },
                    "danger text",
                  ),
                ),
              ),
            ),
            !plans.length &&
              $(
                "p",
                { className: "fine" },
                "No saved schedules for this selection.",
              ),
          ),
        ),
        fold(
          "Suggested payments · " + candidates.length,
          $(
            "p",
            { className: "fine" },
            "Estimated from repeated activity. Investment purchases appear as planned cash outflows only. Review and save to schedule.",
          ),
          ...candidates.map((r) =>
            $(
              "div",
              {
                className: "v7-note",
                key: JSON.stringify([r.name, r.account, r.to, r.kind]),
              },
              v7Line(r.name, usd(r.amount)),
              $(
                "small",
                null,
                title(r) +
                  " · " +
                  (r.pattern || r.frequency) +
                  " · " +
                  r.count +
                  " observations · suggested " +
                  date341(r.start) +
                  (r.frequency === "once" ? " · One occurrence only" : ""),
              ),
              r.change &&
                $("p", { className: "fine" }, "Amount changed · " + r.change),
              button(
                r.saved ? "Review existing schedule" : "Review & schedule",
                () => draft(r.saved || r),
                "secondary",
              ),
            ),
          ),
          !candidates.length &&
            $(
              "p",
              { className: "fine" },
              "No new candidates found. You can add schedules manually.",
            ),
        ),
      );
    return $(
      "div",
      { className: "stack" },
      controls,
      pending.length > 0 &&
        card(
          "Payments to check",
          "Past 30 days · reserved in household spending. Future projections below start tomorrow.",
          ...pending.map((e) =>
            $(
              "div",
              { key: axis120ScheduleKey(e) },
              pair(e.name + " · " + e.date, usd(e.amount)),
              sub(
                e.status === "different"
                  ? "Same amount, different description. Check the payment before skipping this occurrence."
                  : e.status === "ambiguous"
                    ? "Several possible matches"
                    : "No matching payment found",
              ),
              e.transactionId &&
                button(
                  "Check recorded payment",
                  () => {
                    const item = s.transactions.find(
                      (t) => t.id === e.transactionId,
                    );
                    if (item)
                      app.setState({
                        modal: { kind: "transactionDetail", item },
                      });
                  },
                  "text",
                ),
              button(
                "Review activity",
                () =>
                  app.go("transactions", {
                    ...activityDefaults,
                    activityAccount: e.account,
                    activityView: "list",
                    activityYear: e.date.slice(0, 4),
                    activityMonth: e.date.slice(5, 7),
                  }),
                "text",
              ),
              button("Skip this occurrence", () => skip(e), "text"),
            ),
          ),
        ),
      possible.length > 0 &&
        fold(
          "Matching payments · " + possible.length,
          sub(
            "A single matching posting already affects cash. Check each match in the checklist.",
          ),
          ...possible.map((e) => pair(e.date + " · " + e.name, usd(e.amount))),
          button(
            "Check matches",
            () => app.go("review", { autoTab: "center" }),
            "secondary",
          ),
        ),
      card(
        "Cash flow forecast",
        date341(p.from) + " – " + date341(p.to),
        $(
          "div",
          { className: "segmented" },
          ...[30, 60, 90].map((n) =>
            button(
              n + " days",
              () => app.setState({ cashflowHorizon: n, date18: "" }),
              p.horizon === n ? "selected" : "text",
              { "aria-pressed": p.horizon === n },
            ),
          ),
        ),
        $(
          "label",
          { className: "fine" },
          $("input", {
            type: "checkbox",
            checked: !!z.include83,
            onChange: (e) => app.setState({ include83: e.target.checked }),
          }),
          " Include estimates",
        ),
        p.estimates &&
          sub(
            "Preview only. Gross payouts count as cash where a cash account exists. Reinvestment can reduce available cash.",
          ),
        p.estimates && pair("Scheduled only", usd(base.end)),
        !p.eligible.length &&
          $(
            "p",
            { className: "fine" },
            "No eligible active cash accounts in this owner scope.",
          ),
        $(
          "div",
          { className: "metrics" },
          metric("CURRENT CASH", usd(p.start), "Recorded through today"),
          metric(
            "PROJECTED CASH",
            usd(p.end),
            "End of selected period",
            p.end < 0 ? "negative" : "positive",
          ),
        ),
        v7Line("Expected inflows", v6Sign(p.inflow)),
        v7Line("Expected outflows", v6Sign(-p.outflow)),
        v7Line("Lowest projected cash", usd(p.low) + " · " + p.lowDate),
        p.firstShortfall &&
          $(
            "p",
            { className: "negative", role: "alert" },
            "Projected cash shortfall: " + p.firstShortfall,
          ),
        !p.account &&
          p.accountShortfalls.length > 0 &&
          $(
            "div",
            { "data-action": "shortfalls32" },
            fold(
              "Individual account shortfalls · " + p.accountShortfalls.length,
              $(
                "p",
                { className: "fine" },
                "A positive combined balance can hide an individual account shortfall. Confirm scheduled payments and transfers.",
              ),
              ...p.accountShortfalls.map((x) =>
                v6Row(
                  names.get(x.account) || x.account,
                  x.firstShortfall,
                  usd(x.low),
                  () => app.setState({ cashflowAccount: x.account }),
                ),
              ),
            ),
          ),
        p.eligible.length > 0 && axis91ForecastPanel(app, p),
        p.eligible.length > 0 &&
          lazy18("Daily balances", () => dailyPanel73(app, p)),
        info79(
          "Forecast assumptions",
          sub(
            "Starts tomorrow from today’s recorded cash. Internal transfers cancel across accounts. Schedule credit card payments on their due dates.",
          ),
        ),
        p.invalid.length > 0 &&
          $(
            "p",
            { className: "negative" },
            p.invalid.length +
              " schedule(s) use unavailable or restricted accounts. Review them in Manage schedules.",
          ),
      ),
      button(
        "Manage schedules",
        () => app.setState({ flow181: "recurring" }),
        "text",
      ),
      $(
        "div",
        { className: "page-actions" },
        button("Open budget", () => app.go("budget"), "text"),
        button("Open financial health", () => app.go("health"), "text"),
      ),
    );
  }
  function flow181(app, p) {
    const z = app.state,
      mode = z.mode18 || "once",
      date = z.date18 >= p.from && z.date18 <= p.to ? z.date18 : p.from,
      amount = z.cost18 ?? "300",
      buffer = z.min18 ?? "0",
      set = (k) => (v) => app.setState({ [k]: v }),
      r = A18.scenario(
        p,
        date,
        mode === "pause" ? 0 : amount === "" ? NaN : +amount,
        buffer === "" ? NaN : +buffer,
        mode,
      );
    const kind =
        mode === "spread"
          ? "Extra expenses per 30 days"
          : mode === "pause"
            ? "Pause scheduled income"
            : mode === "monthly"
              ? "Monthly outflow"
              : "One-time expense",
      edit = !!z.edit181;
    return deck(
      hero(
        big181(
          kind,
          mode === "pause"
            ? "Income paused"
            : amount === "" || +amount < 0
              ? "—"
              : usd(+amount),
          (z.scenarioName181 ? z.scenarioName181 + " · " : "") +
            (date ? fmt181(date) : "Select a date"),
        ),
        pick18(
          "Account",
          p.account,
          [
            ["", "All accessible cash accounts"],
            ...p.eligible.map((a) => [a.id, a.name]),
          ],
          set("cashflowAccount"),
        ),
        edit &&
          stack18(
            pick18(
              "What changes?",
              mode,
              [
                ["once", "One-time expense or debt payoff"],
                ["monthly", "Additional monthly outflow"],
                ["spread", "Extra expenses spread over 30 days"],
                ["pause", "Pause scheduled income"],
              ],
              set("mode18"),
            ),
            fold(
              "Optional description",
              input18(
                "Description",
                z.scenarioName181 || "",
                set("scenarioName181"),
                { type: "text", maxLength: 60 },
              ),
            ),
            pick18(
              "Forecast horizon",
              String(p.horizon),
              [30, 60, 90].map((v) => [String(v), v + " days"]),
              (v) => app.setState({ cashflowHorizon: +v, date18: "" }),
            ),
            input18("Start date", date, set("date18"), {
              type: "date",
              min: p.from,
              max: p.to,
            }),
            mode !== "pause" &&
              input18(
                mode === "spread"
                  ? "Additional unplanned expenses per 30 days ($)"
                  : "Expense ($)",
                amount,
                set("cost18"),
              ),
            input18("Minimum desired cash balance ($)", buffer, set("min18")),
            button(
              "Show preview",
              () => app.setState({ edit181: false }),
              "primary",
              { disabled: !r },
            ),
          ),
      ),
      r
        ? box(
            "Cash balance",
            $(
              "div",
              { className: "line181" },
              dot181("var(--accent)", "Current plan"),
              dot181(
                "#338c9d",
                z.scenarioName181 ? "With " + z.scenarioName181 : "Scenario",
              ),
            ),
            $(CashComparison, {
              key: [p.account, p.to, date, mode, amount].join("|"),
              plan: p.points,
              scenario: r.points,
              start: date,
            }),
            pair(
              "Scenario low · " + fmt181(r.low.date),
              usd(r.low.value),
              r.low.value < 0 ? "negative" : "",
            ),
            pair("Minimum buffer", usd(+buffer)),
            pair(
              r.margin < 0 ? "Below buffer" : "Above buffer",
              usd(Math.abs(r.margin)),
              color181(r.margin),
            ),
          )
        : note("Choose a date within this forecast and valid amounts."),
      note("Preview only. No transaction will be recorded."),
      !edit &&
        button(
          "Change amount or date",
          () => app.setState({ edit181: true }),
          "primary",
        ),
      r &&
        box(
          "Forecast details",
          r.breach && pair("First day below buffer", fmt181(r.breach)),
          pair("Ending cash", usd(r.end)),
        ),
      sub(
        "Starts with recorded cash. Only scheduled events are included. Paying a debt here does not cancel scheduled payments.",
      ),
      p.invalid.length > 0 &&
        note("Some schedules refer to unavailable accounts and were excluded."),
    );
  }
  function cashTabs181(app) {
    return tabs181(
      "Cash flow view",
      [
        ["forecast", "Forecast"],
        ["calendar", "Calendar"],
        ["recurring", "Recurring"],
        ["scenario", "Scenario"],
      ],
      app.state.flow181 || "forecast",
      (v) => app.setState({ flow181: v, edit181: false }),
    );
  }
  function axis49Checklist(app, r, over, upcoming, unmatched) {
    const z = app.state,
      s = z.data,
      owner = v6Owner(z),
      near = r.budget.limits.filter(
        (x) => x.limit > 0 && budgetStatus34(x) !== "ok",
      ),
      signals = axis41Signals(s, z, iso(), r.insights, "balanced"),
      consistency = signals.find((x) => x.id === "consistency"),
      change = signals.find((x) => x.id === "change"),
      coverage = coverage27(s, z, iso());
    const projected = r.budget.limits.filter(
      (x) =>
        x.limit > 0 &&
        x.spent <= x.limit &&
        axis60BudgetPace(
          s,
          z,
          { name: x.category, value: x.spent, limit: x.limit },
          r.budget,
        )?.projected > x.limit,
    );
    const checks = [
      [
        "Projected budget overrun",
        projected.length,
        projected.length
          ? "Current pace would exceed " + projected.length + " monthly limits"
          : "No projected overrun below current limits",
        () =>
          app.go("budget", {
            v6BudgetTab: "month",
            budgetPeriod: "month",
            selectedMonth: month(),
          }),
      ],
      [
        "Cash shortfall",
        r.cash.accountShortfalls.length || (r.cash.firstShortfall ? 1 : 0),
        r.cash.firstShortfall ||
          (r.cash.accountShortfalls.length
            ? r.cash.accountShortfalls.length +
              " individual account(s) projected below zero"
            : "No projected shortfall in confirmed schedules"),
        () => app.go("plan", { planTab: "cashflow" }),
      ],
      [
        "Budget limits",
        near.length,
        near.length + " categories at 90% or more",
        () =>
          app.go("budget", {
            v6BudgetTab: "month",
            budgetPeriod: "month",
            selectedMonth: month(),
          }),
      ],
      [
        "Unusual expenses",
        r.insights.unusual.length,
        "Review recorded purchases against historical typical amounts",
        () =>
          app.go("analytics", {
            analyticsTab: "insights",
            axis46InsightsView: "recent",
          }),
      ],
      [
        "Spending changes",
        change ? 1 : 0,
        change ? change.detail + " · " + change.value : "No change above $50",
        () =>
          app.go("analytics", {
            analyticsTab: "insights",
            axis46InsightsView: "recent",
          }),
      ],
      [
        "Asset price coverage",
        (coverage.stale || 0) + (coverage.missing || 0),
        "Stale or missing position prices",
        () =>
          app.go("valuations", {
            valuationCoverage: "scoped",
            valuationCoverageAccount: "",
          }),
      ],
      [
        "Report consistency",
        consistency ? 1 : 0,
        consistency
          ? "Summary and detailed spending differ"
          : "No detected spending discrepancy",
        () => app.go("dataHealth"),
      ],
      [
        "Possible duplicates",
        r.duplicates.length,
        "Compare entries or confirm legitimate repeats",
        () => app.go("review", { autoTab: "suggestions" }),
      ],
      [
        "Classification suggestions",
        r.suggestions.length,
        "Explicit approval required",
        () => app.setState({ autoTab: "suggestions" }),
      ],
      [
        "Scheduled movements",
        unmatched.length,
        "Past scheduled movements without a unique match",
        () => {
          if (typeof document !== "undefined")
            document
              .getElementById("axis49-scheduled-review")
              ?.scrollIntoView({ block: "start", behavior: "smooth" });
        },
      ],
      [
        "Recurring schedule suggestions",
        r.recurring.length,
        "Patterns not yet scheduled",
        () => app.go("cashflow", { flow181: "recurring" }),
      ],
      [
        "Upcoming seven days",
        upcoming.length,
        "Confirmed planned occurrences",
        () => app.setState({ autoTab: "alerts" }),
      ],
    ];
    const row = ([label, count, detail, go]) =>
      $(
        "button",
        { type: "button", className: "axis49-check", key: label, onClick: go },
        $(
          "span",
          {
            className: "axis49-check-icon " + (count ? "warning" : "positive"),
            "aria-hidden": true,
          },
          count ? "!" : "✓",
        ),
        $("span", null, $("b", null, label), $("small", null, detail)),
        $("strong", null, String(count)),
        $("span", { "aria-hidden": true }, "›"),
      );
    return $(
      "div",
      { className: "stack" },
      $(
        "small",
        null,
        checks.filter((x) => x[1] > 0).length +
          " items to review · " +
          checks.filter((x) => !x[1]).length +
          " with no detected issue",
      ),
      ...checks.filter((x) => x[1] > 0).map(row),
      fold(
        "No detected issues (" + checks.filter((x) => !x[1]).length + ")",
        ...checks.filter((x) => !x[1]).map(row),
      ),
      button("Database validation", () => app.go("dataHealth"), "text"),
      $(
        "small",
        { className: "fine" },
        "Checks update when opened. No automatic changes or claims of complete records.",
      ),
    );
  }
  function axis15Alerts(app) {
    const s = app.state.data,
      z = app.state,
      b = axis121BudgetSummary(s, z, "month", iso().slice(0, 7)),
      p = axis14Projection(s, {
        ...z,
        cashflowAccount: "",
        cashflowHorizon: 30,
      }),
      due = p.events.filter((e) => e.date <= dayShift(iso(), 7)),
      limits = b.limits.filter(
        (x) => x.limit > 0 && budgetStatus34(x) !== "ok",
      ),
      ids = new Set(
        portfolioAccounts(s)
          .filter((a) => v6OwnerMatch(a, z))
          .map((a) => a.id),
      ),
      holdings = lendingView(s, ledger(s, iso())).holdings.filter((h) =>
        ids.has(h.account),
      ),
      prices = F7.priceCoverage(
        s.transactions,
        holdings,
        iso(),
        axis20Ordered(s),
        (t) => observation34(s, t),
      ),
      changes = window.AxisAutomation.priceChanges(
        axis15ReviewRows(s, z).filter(
          (r) =>
            r.trusted &&
            r.kind === "expense" &&
            [
              "Subscriptions",
              "Software",
              "Insurance",
              "Internet & Phone",
              "Utilities",
              "Vehicle Insurance",
            ].includes(r.classification.subcategory),
        ),
        iso(),
      );
    return $(
      "div",
      { className: "stack" },
      card(
        "Financial alerts",
        "Calculated when this screen is opened; no background notifications.",
        p.firstShortfall &&
          v6Row(
            "Projected cash shortfall",
            p.firstShortfall,
            usd(p.low),
            () => app.go("plan", { planTab: "cashflow" }),
            "plan",
          ),
        ...limits.map((x) =>
          v6Row(
            x.category,
            x.spent > x.limit
              ? "Monthly limit exceeded"
              : "At least 90% of monthly limit",
            usd(x.spent) + " / " + usd(x.limit),
            () =>
              app.go("budget", {
                v6BudgetTab: "month",
                budgetPeriod: "month",
                selectedMonth: month(),
              }),
            "budget",
          ),
        ),
        (prices.staleCount || prices.missing) > 0 &&
          v6Row(
            "Valuation coverage",
            prices.staleCount + " stale · " + prices.missing + " missing",
            "",
            () =>
              app.go("valuations", {
                valuationCoverage: "scoped",
                valuationCoverageAccount: "",
              }),
            "investments",
          ),
        p.invalid.length > 0 &&
          v6Row(
            "Schedules need review",
            p.invalid.length + " unavailable account references",
            "",
            () => app.go("plan", { planTab: "cashflow" }),
            "plan",
          ),
        !p.firstShortfall &&
          !limits.length &&
          !prices.staleCount &&
          !prices.missing &&
          !p.invalid.length &&
          $(
            "p",
            { className: "fine" },
            "No current cash, budget or valuation warnings.",
          ),
      ),
      card(
        "Upcoming seven days",
        due.length + " confirmed future movements",
        ...due.map((e) =>
          v6Row(
            e.name,
            e.date,
            e.delta === 0 ? usd(e.amount) + " · internal" : v6Sign(e.delta),
            () =>
              app.go("plan", {
                planTab: "cashflow",
                flow181: "calendar",
                cashflowCalendarMonth: e.date.slice(0, 7),
                cashflowCalendarDay: e.date,
              }),
            "plan",
          ),
        ),
        !due.length &&
          $("p", { className: "fine" }, "No confirmed upcoming movements."),
      ),
      axis120SubscriptionPanel(app),
      card(
        "Possible recurring price increases",
        "Latest recurring charge is at least $1 and 5% above two similar earlier charges.",
        ...changes.map((c) =>
          v6Row(c.name, c.date, usd(c.prior) + " → " + usd(c.amount), () =>
            app.go("transactions", {
              ...activityDefaults,
              activitySearch: c.name,
              activityAccount: c.account,
              activityYear: "all",
            }),
          ),
        ),
        !changes.length &&
          $(
            "p",
            { className: "fine" },
            "No recent recurring price increases detected.",
          ),
      ),
    );
  }
  return {
    helpers: { axis49Checklist, axis15Alerts },
    enumerable: ["planningMenu", "plan", "cashflow", "planning"],
    methods: {
      planningMenu: function () {
        const row = (label, sub, page, icon, extra) =>
          v6Row(label, sub, "", () => this.go(page, extra), icon);
        const group = (name, ...links) =>
          $(
            "section",
            { className: "plan-group51" },
            $("h2", null, name),
            $("div", null, links),
          );
        return $(
          "nav",
          { className: "plan51 planning35", "aria-label": "Planning tools" },
          group(
            "Spending & budget",
            row("Budget", "Limits and spending pace", "budget", "budget", {
              v6BudgetTab: this.state.v6BudgetTab || "month",
            }),
            row(
              "Cash flow",
              "Forecast, calendar and recurring payments",
              "cashflow",
              "transactions",
            ),
          ),
          group(
            "Financial security",
            row(
              "Financial health",
              "Emergency coverage and savings rate",
              "health",
              "plan",
            ),
            row(
              "Financial checklist & reconciliation",
              "Statements and open issues",
              "review",
              "review",
              { autoTab: "center" },
            ),
          ),
          group(
            "Goals & projections",
            row("Savings goals", "Targets and progress", "plan", "plan", {
              planTab: "goals",
            }),
            !simple40(this.state.data) &&
              row(
                "Investment strategy",
                "Allocation, diversification and risk",
                "strategy",
                "investments",
              ),
            row(
              "Independence",
              "Project future investments",
              "plan",
              "investments",
              { planTab: "projection" },
            ),
          ),
          group(
            "Reports & review",
            row("Reports", "Trends, travel and tax", "analytics", "analytics", {
              analyticsTab: this.state.analyticsTab || "insights",
              axis46InsightsView: this.state.axis46InsightsView || "recent",
            }),
            row(
              "Monthly financial review",
              "Last completed month",
              "analytics",
              "review",
              {
                householdOwner: "",
                analyticsTab: "insights",
                axis46InsightsView: "month",
                axis45Month: axis111MonthShift(iso().slice(0, 7), -1),
              },
            ),
          ),
        );
      },
      plan: function () {
        const tab = ["projection", "simulator"].includes(this.state.planTab)
          ? "projection"
          : "goals";
        const tabs = tabs181(
          "Planning section",
          [
            ["goals", "Savings goals"],
            ["projection", "Independence"],
          ],
          tab,
          (k) => this.setState({ planTab: k, cashflowDraft: null }),
        );
        return $(
          "div",
          { className: "stack" },
          tabs,
          tab === "projection" ? axis24Panel(this) : axis43GoalPanel(this),
        );
      },
      cashflow: function () {
        return axis14CashFlow(this);
      },
      planning: function () {
        return $(
          "div",
          { className: "stack" },
          this.planningMenu(),
          axis90BriefCard(this),
          lazy18("Find advanced tools", () => $(ToolFinder32, { app: this })),
        );
      },
    },
  };
};
