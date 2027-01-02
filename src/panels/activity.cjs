"use strict";
module.exports = function createActivity({
  $,
  Axis76SavedViews,
  F7,
  axis111MonthShift,
  axis120ReimbursementPanel,
  axis140FindTransaction,
  axis15Apply,
  axis15Suggestions,
  axis40ActivityTotals,
  axis40FilterCaption,
  axis75FilterSnapshot,
  axis78LinkReimbursement,
  axis78ReimbursementRows,
  axis87Draft,
  axis87IsLending,
  axis95TransferReview,
  breakdown,
  button,
  calendar22,
  card,
  changeDuplicate54,
  chartDates59,
  chartPeriod59,
  chronological,
  color181,
  combined295,
  date341,
  dayShift,
  displayAccounts,
  downloadReport,
  duplicateGroups54,
  fmt181,
  fold,
  groups29,
  iso,
  lazy18,
  lendingAccounts,
  lendingSymbol,
  loanAccount,
  loanIds,
  member295,
  metric,
  money,
  monthGesture22,
  pair,
  periods59,
  progress,
  repeat54,
  sub,
  tabs181,
  txPrimary,
  usd,
  v109EarningsSource,
  v111StatusLabel,
  v6Owner,
  v6OwnerMatch,
  v6Row,
  v6Rows,
  v6Sign,
  v7Cached,
  v7Line,
  v82Drill,
  v83DateRange,
  v89IsLoan,
  v89LoanFilter,
  v89Subcategory,
  v92Enabled,
}) {
  function v82Rows(
    app,
    groups,
    kind,
    range,
    budgets = null,
    limitMultiplier = 1,
  ) {
    return $(
      "div",
      { className: "category-list" },
      ...groups.map((g) => {
        const b = budgets?.find((b) => b.category === g.name),
          suffix = budgets
            ? " / " +
              (b ? usd(money(b.limit * limitMultiplier)) : "No limit set")
            : "";
        return $(
          "details",
          { className: "category-group-row", key: g.name },
          $(
            "summary",
            null,
            app.categoryLine(g, suffix),
            $(
              "span",
              { className: "category-chevron", "aria-hidden": true },
              "›",
            ),
          ),
          $(
            "div",
            { className: "category-children" },
            b &&
              b.limit > 0 &&
              progress(
                g.value,
                b.limit * limitMultiplier,
                g.value > b.limit * limitMultiplier ? "#b65b5b" : g.color,
              ),
            g.recovered > 0 &&
              $(
                "p",
                { className: "fine" },
                "Reimbursements: " + usd(g.recovered),
              ),
            button(
              "View transactions",
              () => v82Drill(app, kind, range, g.name),
              "text",
            ),
            ...(budgets
              ? [
                  button(
                    b ? "Edit monthly limit" : "Set monthly limit",
                    () => app.open("budgets", b || { category: g.name }),
                    "text",
                  ),
                  b &&
                    button(
                      "Remove limit",
                      () => app.remove("budgets", b),
                      "text",
                    ),
                ]
              : []),
            ...g.rows.map((r) =>
              $(
                "div",
                { className: "category-sub-row", key: r.key },
                app.categoryLine(r),
                button(
                  "View transactions",
                  () => v82Drill(app, kind, range, g.name, r.key),
                  "text",
                ),
              ),
            ),
          ),
        );
      }),
    );
  }
  function v83Cumulative(s, z, dates) {
    const rows = v6Rows(s, z)
      .filter((t) => t.date <= iso())
      .slice()
      .sort(chronological);
    let i = 0,
      inc = 0,
      exp = 0;
    const income = [],
      expenses = [];
    for (const d of dates) {
      while (i < rows.length && rows[i].date <= d) {
        const f = breakdown(s, [rows[i++]]);
        inc += Math.round(f.income * 100);
        exp += Math.round(f.expense * 100);
      }
      income.push(inc / 100);
      expenses.push(exp / 100);
    }
    return { income, expenses };
  }
  function v89AccountOptions(s, z) {
    const groups = groups29(s).filter((g) => v6OwnerMatch(g.a, z));
    const rows = displayAccounts(s).filter(
      (a) =>
        !loanAccount(a) &&
        v6OwnerMatch(a, z) &&
        (z.activityAdvanced ||
          z.activityAccount === a.id ||
          !groups.some((g) => member295(g, a.id))),
    );
    return [
      ...groups.map((g) => ({
        value: "view:coinbase-all:" + g.a.id,
        label: g.a.name + (z.activityAdvanced ? " · All" : ""),
      })),
      ...rows.map((a) => ({
        value: a.id,
        label:
          a.name +
          (groups.some((g) => g.a.id === a.id && !g.v) ? " · Trading" : "") +
          (a.archived ? " · " + v111StatusLabel(a) : ""),
      })),
      { value: v89LoanFilter, label: "Loans" },
    ];
  }
  function v89AccountLabel(
    s,
    t,
    account,
    ids = loanIds(s),
    names = new Map(displayAccounts(s).map((a) => [a.id, a.name])),
  ) {
    if (axis87IsLending(s, t)) {
      const x = axis87Draft(s, t);
      return [names.get(x.account), names.get(x.to)]
        .filter(Boolean)
        .join(" → ");
    }
    const source = v109EarningsSource(s, t);
    if (source && names.has(source)) return names.get(source);
    if (
      v92Enabled(s) &&
      t.symbol === lendingSymbol &&
      ["buy", "sell"].includes(t.type)
    ) {
      const a = lendingAccounts(s).find((a) => a.parent === t.account);
      if (a)
        return t.type === "buy"
          ? names.get(t.account) + " → " + a.name
          : a.name + " → " + names.get(t.account);
    }
    const name = (id) => (ids.has(id) ? "Loans" : names.get(id) || "");
    return [name(t.account), name(t.to)]
      .filter(Boolean)
      .filter((x, i, a) => i === 0 || x !== a[i - 1])
      .join(" → ");
  }
  function v89Description(t) {
    if (t.category === "Reconciliation adjustment") return "Statement rounding";
    const raw = String(t.note || "")
      .split(/\s*\|\s*|\r?\n/)[0]
      .trim();
    return (
      raw
        .replace(/\s*\(in-kind receipt; no net cash movement\)\s*$/i, "")
        .replace(
          /\s*;\s*(?:source|owner|statement|audit|original|matched|pending|verified|reconciliation)\b.*$/i,
          "",
        )
        .slice(0, 100) ||
      t.symbol ||
      ""
    );
  }
  function v89Amount(t, account, ids, s) {
    const g = s && combined295(s, account);
    if (g) {
      const x = axis87Draft(s, t);
      account =
        member295(g, x.account) && member295(g, x.to)
          ? ""
          : member295(g, x.to)
            ? x.to
            : x.account;
    }
    if (s && axis87IsLending(s, t)) {
      const x = axis87Draft(s, t);
      return (
        (account === x.account ? "−" : account === x.to ? "+" : "") +
        usd(t.amount)
      );
    }
    if (
      account &&
      account.startsWith("view:coinbase-lending:") &&
      t.symbol === lendingSymbol &&
      ["buy", "sell"].includes(t.type)
    )
      return (t.type === "buy" ? "+" : "−") + usd(t.amount);
    if (t.type !== "transfer") return txPrimary(t);
    if (account === v89LoanFilter) {
      if (ids.has(t.to) && !ids.has(t.account)) return "+" + usd(t.amount);
      if (ids.has(t.account) && !ids.has(t.to)) return "−" + usd(t.amount);
    } else if (account) {
      if (t.to === account) return "+" + usd(t.amount);
      if (t.account === account) return "−" + usd(t.amount);
    }
    if (v89IsLoan(t, ids)) {
      if (ids.has(t.account) && !ids.has(t.to)) return "+" + usd(t.amount);
      if (ids.has(t.to) && !ids.has(t.account)) return "−" + usd(t.amount);
    }
    return txPrimary(t);
  }
  function chartRange59(z, set) {
    const mode = chartPeriod59(z),
      today = iso(),
      { from, to } = v83DateRange(z);
    const within = (d) => d && (!from || d >= from) && (!to || d <= to);
    const anchor = within(z.activityCalendarDay)
      ? z.activityCalendarDay
      : within(today)
        ? today
        : from || to || today;
    const change = (k) => {
      if (k === mode) return;
      const patch = chartDates59(k, anchor);
      if (k === "custom")
        Object.assign(patch, {
          activityFrom: from || anchor.slice(0, 7) + "-01",
          activityTo: to || today,
        });
      set(patch);
    };
    const move = (n) =>
      mode === "week"
        ? dayShift(from, 7 * n)
        : axis111MonthShift(from.slice(0, 7), n * (mode === "month" ? 1 : 12)) +
          "-01";
    const step = (n) => {
      const d = move(n),
        label = (n < 0 ? "Previous" : "Next") + " activity " + mode;
      return button(
        n < 0 ? "‹" : "›",
        () => set(chartDates59(mode, d)),
        "text",
        { "aria-label": label, disabled: d < "1900-01-01" || d > today },
      );
    };
    const date = (label, key) =>
      $(
        "label",
        { className: "field" },
        $("span", null, label),
        $("input", {
          type: "date",
          min: "1900-01-01",
          max: "2200-12-31",
          value: z[key] || "",
          "aria-label": label,
          onChange: (e) =>
            set({ [key]: e.target.value, activityChartPeriod: "custom" }),
        }),
      );
    const caption =
      mode === "week"
        ? fmt181(from, {
            month: "short",
            day: "numeric",
            ...(from.slice(0, 4) !== to.slice(0, 4) ? { year: "numeric" } : {}),
          }) +
          " – " +
          date341(to)
        : mode === "year"
          ? from.slice(0, 4)
          : mode === "month"
            ? fmt181(from, { month: "long", year: "numeric" })
            : "";
    return $(
      "div",
      { className: "period59" },
      tabs181("Activity chart period", periods59, mode, change),
      mode === "custom"
        ? $(
            "div",
            { className: "v83-date" },
            date("From", "activityFrom"),
            date("To", "activityTo"),
          )
        : mode === "all"
          ? null
          : $(
              "div",
              { className: "step59" },
              step(-1),
              $("b", { "aria-live": "polite" }, caption),
              step(1),
            ),
    );
  }
  function axis85DayHeading(app, data) {
    const day = data.selected.date;
    const adjacent = (n) => {
      const d = new Date(day + "T12:00:00Z");
      d.setUTCDate(d.getUTCDate() + n);
      return d.toISOString().slice(0, 10);
    };
    const prev = adjacent(-1),
      next = adjacent(1),
      allowed = (d) => d >= "1900-01-01" && d <= data.asOf;
    const jump = (d) => {
      if (allowed(d))
        app.setState({
          activityYear: d.slice(0, 4),
          activityMonth: d.slice(5, 7),
          activityFrom: "",
          activityTo: "",
          activityCalendarDay: d,
          activityPage: 0,
          activitySelected: [],
        });
    };
    return $(
      "span",
      { className: "axis85-day-heading" },
      $(
        "span",
        { className: "axis85-day-title" },
        $("span", { className: "sr181" }, "Transactions · " + day),
        fmt181(day, { weekday: "long", month: "short", day: "numeric" }),
      ),
      $(
        "span",
        {
          className: "axis85-day-arrows",
          role: "group",
          "aria-label": "Activity day navigation",
        },
        button("‹", () => jump(prev), "secondary", {
          "aria-label": "Previous activity day",
          title: "Previous day",
          disabled: !allowed(prev),
        }),
        button("›", () => jump(next), "secondary", {
          "aria-label": "Next activity day",
          title: "Next day",
          disabled: !allowed(next),
        }),
      ),
    );
  }
  function balanceDot192(d, peak) {
    if (!d?.count) return null;
    const net = d.net;
    const size =
      net && peak ? 4 + 8 * Math.sqrt(Math.min(1, Math.abs(net) / peak)) : 4;
    return {
      width: size + "px",
      height: size + "px",
      background:
        net > 0
          ? "var(--positive)"
          : net < 0
            ? "var(--danger)"
            : "var(--muted)",
    };
  }
  function axis151CalendarPanel(app, data, set) {
    const { monthKey, days, selected, total, asOf } = data,
      jump = (key) => {
        if (
          /^\d{4}-(0[1-9]|1[0-2])$/.test(key) &&
          key >= "1900-01" &&
          key <= "2200-12"
        )
          set({
            activityYear: key.slice(0, 4),
            activityMonth: key.slice(5, 7),
            activityFrom: "",
            activityTo: "",
            activityCalendarDay: "",
          });
      },
      move = (n) => {
        const d = new Date(data.first + "T12:00:00Z");
        d.setUTCMonth(d.getUTCMonth() + n);
        jump(d.toISOString().slice(0, 7));
      };
    const pick = (d) => set({ activityCalendarDay: d });
    const short = (v) => {
      const a = Math.abs(v),
        sign = v > 0 ? "+" : v < 0 ? "−" : "";
      return (
        sign +
        "$" +
        (a >= 1000000
          ? (a / 1000000).toFixed(a >= 10000000 ? 0 : 1) + "m"
          : a >= 1000
            ? (a / 1000).toFixed(a >= 10000 ? 0 : 1) + "k"
            : a >= 100
              ? Math.round(a).toString()
              : a.toFixed(2).replace(/\.00$/, ""))
      );
    };
    return $(
      "section",
      {
        className: "card axis83-calendar-card month22",
        ...monthGesture22(move),
      },
      $("h2", { className: "sr181" }, "Activity calendar"),
      calendar22(app, data, selected.date, pick, jump, move, false),
      pair(
        fmt181(selected.date) + " · Day balance",
        v6Sign(selected.net),
        color181(selected.net),
      ),
      fold(
        "Daily & monthly details",
        $(
          "div",
          { className: "v7-note axis86-day-summary axis100-day-summary" },
          $(
            "div",
            { className: "axis100-day-metrics" },
            ...[
              ["Income", selected.income, usd(selected.income), "positive"],
              [
                "Expenses",
                selected.grossExpense,
                usd(selected.grossExpense),
                "",
              ],
              [
                "Reimbursements",
                selected.reimbursements,
                usd(selected.reimbursements),
                "positive",
              ],
            ].map(([label, value, formatted, cls]) =>
              $(
                "div",
                {
                  key: label,
                  className: label === "Day balance" ? "axis100-day-net" : "",
                },
                $("small", null, label),
                $("b", { className: value === 0 ? "" : cls }, formatted),
              ),
            ),
          ),
        ),
        $(
          "div",
          { className: "axis83-calendar-totals" },
          $(
            "div",
            null,
            $("small", null, "Month income"),
            $("b", null, usd(total.income)),
          ),
          $(
            "div",
            null,
            $("small", null, "Net expenses"),
            $("b", null, usd(total.expense)),
          ),
          $(
            "div",
            null,
            $("small", null, "Net balance"),
            $(
              "b",
              { className: total.net < 0 ? "negative" : "positive" },
              v6Sign(total.net),
            ),
          ),
        ),
        fold(
          "Calendar key",
          sub(
            "Green means a positive day balance, red means negative and gray means zero. Larger dots show larger balances in either direction for this month and these filters. Transfers, trades and loan principal are excluded from the day balance. Reimbursements reduce expenses.",
          ),
        ),
      ),
    );
  }
  function axis40ActivitySummary(app, s, z, rows) {
    const f = axis40ActivityTotals(s, z, rows),
      scope = axis40FilterCaption(s, z);
    return fold(
      "Activity at a glance",
      $("small", { className: "fine" }, scope),
      $(
        "div",
        { className: "metrics axis40-quick-metrics" },
        metric("INCOME", usd(f.income)),
        metric("NET SPENDING", usd(f.expense)),
        metric(
          "NET BALANCE",
          v6Sign(f.net),
          "",
          f.net < 0 ? "negative" : "positive",
        ),
      ),
      $(
        "small",
        { className: "fine" },
        f.recorded +
          " recorded movements" +
          (f.count !== f.recorded
            ? " · " +
              (f.count - f.recorded) +
              " future records excluded from totals"
            : "") +
          " · Matching filters, not account balance change. Reimbursements reduce spending when included.",
      ),
      null,
    );
  }
  function axis83SavedFilters(app, z) {
    return fold(
      "Saved views",
      $(Axis76SavedViews, { app, filters: axis75FilterSnapshot(z) }),
    );
  }
  function startRepeat54(app, t) {
    const s = app.state.data,
      now = axis140FindTransaction(s, t.id);
    if (app.saving || !now || !F7.equal(t, now))
      return app.notify("Activity changed. Reopen the saved record.");
    const m = repeat54(s, now);
    if (!m) return app.notify("This record needs a new manual entry.");
    if (m.kind === "transactions") app.open("transactions", null, m.draft);
    else app.setState({ modal: m });
  }
  function axis78ReimbursementPanel(app) {
    const s = app.state.data,
      items = v7Cached(s, "axis78-reimbursements", () =>
        window.AxisActivityAudit.matches(axis78ReimbursementRows(s), iso()),
      ),
      tx = new Map(s.transactions.map((t) => [t.id, t])),
      names = new Map(s.accounts.map((a) => [a.id, a.name])),
      matched = items.filter((r) => r.candidates.length);
    return card(
      "Reimbursement matching",
      matched.length + " unlinked reimbursements with possible expenses",
      $(
        "p",
        { className: "fine" },
        "Same recorded owner and expense category, matching expense detail when present, within 180 days. Partial reimbursements are supported; existing linked reimbursements reduce the available amount. Suggestions are not proof of a match.",
      ),
      ...matched.slice(0, 25).map((r) => {
        const t = tx.get(r.id);
        return fold(
          t.date + " · " + (t.note || t.category) + " · " + usd(t.amount),
          ...r.candidates.slice(0, 10).map((p) => {
            const original = tx.get(p.id);
            return $(
              "div",
              { className: "v7-note", key: p.id },
              v7Line(original.note || original.category, usd(p.amount)),
              $(
                "small",
                null,
                p.date +
                  " · " +
                  (names.get(original.account) || "Account") +
                  " · " +
                  (p.exact
                    ? "Exact remaining amount"
                    : "Partial reimbursement") +
                  " · " +
                  usd(p.remaining) +
                  " available",
              ),
              button(
                "Inspect expense",
                () =>
                  app.setState({
                    modal: { kind: "transactionDetail", item: original },
                  }),
                "text",
              ),
              button(
                "Link this expense",
                async () => {
                  if (app.saving || app.state.data !== s)
                    return app.notify("Records changed. Review again.");
                  if (
                    !confirm(
                      "Link this reimbursement to the selected expense? No transaction amount, date or account changes.",
                    )
                  )
                    return;
                  try {
                    await app.structure(
                      axis78LinkReimbursement(s, r.id, p.id),
                      "Reimbursement linked. Undo available.",
                    );
                  } catch (e) {
                    app.notify(e.message);
                  }
                },
                "secondary",
                { disabled: app.state.busy },
              ),
            );
          }),
          r.candidates.length > 10 &&
            $(
              "p",
              { className: "fine" },
              "First 10 candidates shown; use transaction editing for others.",
            ),
          button(
            "Review reimbursement",
            () => app.open("transactions", t),
            "text",
          ),
        );
      }),
      matched.length > 25 &&
        $("p", { className: "fine" }, "First 25 reimbursements shown."),
      !matched.length &&
        $(
          "p",
          { className: "fine" },
          "No eligible matches found. You can still link manually.",
        ),
      v7Line(
        "Unlinked reimbursements without candidates",
        String(items.length - matched.length),
      ),
    );
  }
  function axis15SuggestionsPanel(app) {
    const s = app.state.data,
      z = app.state,
      items = v7Cached(s, "axis15-suggestions-" + v6Owner(z), () =>
        axis15Suggestions(s, z),
      ),
      tx = new Map(s.transactions.map((t) => [t.id, t])),
      names = new Map(s.accounts.map((a) => [a.id, a.name]));
    return $(
      "div",
      { className: "stack" },
      duplicatePanel54(app),
      axis120ReimbursementPanel(app),
      axis78ReimbursementPanel(app),
      axis95TransferReview(app),
      card(
        "Classification suggestions",
        items.length +
          " unresolved ordinary activities with consistent history",
        $(
          "p",
          { className: "fine" },
          "Uses at least three earlier classified records with the same account, direction and normalized description. All must agree. Valid existing classifications, reimbursements, investments, loans and linked events are not changed.",
        ),
        ...items.slice(0, 100).map((x) => {
          const t = tx.get(x.id);
          return $(
            "div",
            { className: "v7-note", key: x.id },
            v7Line(
              v89Description(t),
              v6Sign(t.type === "expense" ? -t.amount : t.amount),
            ),
            $("small", null, t.date + " · " + names.get(t.account)),
            $(
              "p",
              null,
              x.classification.category +
                " / " +
                x.classification.subcategory +
                " · " +
                x.count +
                " prior records",
            ),
            $(
              "div",
              { className: "page-actions" },
              button(
                "Review transaction",
                () => app.open("transactions", t),
                "text",
              ),
              button(
                "Apply suggestion",
                async () => {
                  if (
                    app.saving ||
                    !confirm(
                      "Apply this classification only? Amount, date and account stay unchanged.",
                    )
                  )
                    return;
                  try {
                    const current = app.state.data,
                      next = axis15Apply(current, app.state, x);
                    await app.structure(
                      next,
                      "Classification suggestion applied.",
                    );
                  } catch (e) {
                    app.notify(e.message);
                  }
                },
                "secondary",
              ),
            ),
          );
        }),
        !items.length &&
          $(
            "p",
            { className: "fine" },
            "No unresolved activities with a consistent suggestion.",
          ),
        items.length > 100 &&
          $("p", { className: "fine" }, "First 100 suggestions shown."),
      ),
    );
  }
  function duplicatePanel54(app) {
    const s = app.state.data,
      { pending, reviewed } = duplicateGroups54(s, app.state),
      names = new Map(s.accounts.map((a) => [a.id, a.name]));
    const change = async (key, accept) => {
      if (app.saving || app.state.data !== s) return;
      try {
        if (
          accept &&
          !confirm(
            "Keep every transaction in this group and remove the warning? You can reopen the review later.",
          )
        )
          return;
        await app.save(changeDuplicate54(s, key, accept));
        app.notify(
          accept
            ? "Kept all transactions. Warning cleared."
            : "Duplicate review reopened.",
        );
      } catch (e) {
        app.notify(e.message);
      }
    };
    const show = ({ key, group }, accepted) => {
      const t = group[0],
        label =
          t.date +
          " · " +
          (v89Description(t) || t.category) +
          " · " +
          txPrimary(t) +
          " × " +
          group.length;
      return $(
        "details",
        { key, className: "collapse review54" },
        $("summary", null, label),
        $(
          "div",
          { className: "stack" },
          group.map((r, i) =>
            v6Row(
              i +
                1 +
                ". " +
                names.get(r.account) +
                (r.to ? " → " + names.get(r.to) : ""),
              [
                r.note || r.category,
                v89Subcategory(s, r),
                r.symbol,
                "ID …" + r.id.slice(-8),
              ]
                .filter(Boolean)
                .join(" · "),
              txPrimary(r),
              () => app.open("transactionDetail", r),
            ),
          ),
          button(
            accepted ? "Reopen review" : "Mark all as legitimate",
            () => change(key, !accepted),
            accepted ? "secondary" : "primary",
            { disabled: app.saving },
          ),
        ),
      );
    };
    const list = (entries, accepted) => [
      ...entries.slice(0, 20).map((x) => show(x, accepted)),
      entries.length > 20 &&
        lazy18("More groups (" + (entries.length - 20) + ")", () =>
          entries.slice(20).map((x) => show(x, accepted)),
        ),
    ];
    return card(
      "Possible duplicates",
      pending.length +
        (pending.length === 1 ? " group" : " groups") +
        " to review",
      pending.length
        ? sub(
            "Open each entry to compare the details. If all are real, keep them and clear only this warning.",
          )
        : sub("No same-day duplicate candidates."),
      list(pending, false),
      reviewed.length > 0 &&
        lazy18("Marked legitimate (" + reviewed.length + ")", () =>
          list(reviewed, true),
        ),
      pending.length > 0 &&
        button(
          "Download duplicate review (CSV)",
          () =>
            downloadReport(
              ["Group", "ID", "Date", "Account", "Description", "Amount"],
              pending.flatMap(({ group }, i) =>
                group.map((t) => [
                  i + 1,
                  t.id,
                  t.date,
                  names.get(t.account),
                  t.note,
                  t.amount,
                ]),
              ),
              "axis-duplicate-review",
            ),
          "text",
        ),
    );
  }
  function statementReview21(result, group, balance) {
    const exact = [],
      likely = [],
      uncertain = [],
      missing = [];
    for (const x of result.rows)
      (x.exact
        ? exact
        : x.status === "candidate"
          ? likely
          : x.status === "ambiguous"
            ? uncertain
            : missing
      ).push(x);
    const sum = (xs) => money(xs.reduce((n, x) => n + x.row.amount, 0));
    const candidates = balance?.diff
      ? missing.filter(
          (x) =>
            x.row.date <= balance.date && money(x.row.amount) === balance.diff,
        )
      : [];
    const extra = balance?.diff
      ? result.unmatchedLedger.filter(
          (t) => t.date <= balance.date && money(-t.amount) === balance.diff,
        )
      : [];
    const hint =
      candidates.length + extra.length === 1 &&
      (candidates[0]?.row || extra[0]);
    return [
      v7Line(
        "Statement activity",
        result.rows.length + " rows · " + v6Sign(sum(result.rows)),
      ),
      missing.length > 0 &&
        v7Line("Unmatched statement total", v6Sign(sum(missing))),
      hint &&
        $(
          "p",
          { className: "fine" },
          (candidates.length ? "Missing from AXIS? " : "Extra in AXIS? ") +
            hint.date +
            " · " +
            hint.name +
            " · " +
            v6Sign(hint.amount) +
            " could explain the balance difference. Check the original statement.",
        ),
      group("No AXIS entry found", missing),
      group("Conflicting matches", uncertain),
      group("Check date or description", likely),
      group("Same date, description and amount", exact),
    ];
  }
  return {
    v82Rows,
    v83Cumulative,
    v89AccountOptions,
    v89AccountLabel,
    v89Description,
    v89Amount,
    chartRange59,
    axis85DayHeading,
    balanceDot192,
    axis151CalendarPanel,
    axis40ActivitySummary,
    axis83SavedFilters,
    startRepeat54,
    axis15SuggestionsPanel,
    duplicatePanel54,
    statementReview21,
  };
};
