"use strict";
module.exports = function createReports({
  $,
  Axis111MonthChecklist,
  Axis120PaymentReview,
  Axis140TaxCenter,
  Axis47ExpenseCarousel,
  Axis50Ring,
  Axis79Carousel,
  F6,
  F7,
  ValueChart,
  accountOwner,
  activityDefaults,
  axis110Wealth,
  axis110WealthSummary,
  axis111MonthShift,
  axis121BudgetSummary,
  axis121HealthSummary,
  axis12ComparableRanges,
  axis12FmtRate,
  axis12Periods,
  axis12Rate,
  axis12WealthParts,
  axis13Scope,
  axis13Snapshots,
  axis14Candidates,
  axis14Projection,
  axis15Alerts,
  axis15Duplicates,
  axis15Suggestions,
  axis15SuggestionsPanel,
  axis22Insights,
  axis25BarChart,
  axis25ScheduleReview,
  axis30ReportConsistency,
  axis41ProgressPanel,
  axis45MonthlySummary,
  axis47Changes,
  axis47Legend,
  axis47Spending,
  axis48AssignTrip,
  axis48CompareChanges,
  axis48CompareSummary,
  axis48PeriodRange,
  axis48TravelRows,
  axis49CashMovements,
  axis49Checklist,
  axis50CategorySeries,
  axis50Color,
  axis77EssentialSummary,
  axis80Memo,
  axisWealthReport,
  breakdown,
  budgetStatus34,
  button,
  card,
  categoryAmount47,
  categoryGroup,
  categoryItems,
  categoryRing,
  dayShift,
  detail47,
  downloadReport,
  expenseGroups,
  fmt181,
  fold,
  groupCategoryItems,
  hint18,
  iso,
  market33,
  metric,
  money,
  month,
  monthGesture22,
  monthlyExpenseHistory,
  monthlyExpenseValue,
  observations25,
  periodRows47,
  reviewBudget25,
  savingsExplanation31,
  span47,
  stack18,
  tabs181,
  travel25,
  trendCSV47,
  trendDelta47,
  trendLabel47,
  trendMetrics47,
  trendModel47,
  trendValue47,
  txPrimary,
  usd,
  v6Owner,
  v6OwnerOptions,
  v6Row,
  v6Rows,
  v6Scope,
  v6Sign,
  v7API,
  v7Cached,
  v7Line,
  v82CategoryTotals,
  v82Drill,
  v82Hierarchy,
  v82MetaIndex,
  v82Rows,
  v82SubOptions,
  v90Hierarchy,
  v93PeriodTotals,
  v93SavingsReport,
  v93TripTotals,
  validPostingDate,
}) {
  function axis12TrendReport(app) {
    const state = app.state,
      s = state.data,
      today = iso(),
      owners = v6OwnerOptions(s, "accounts"),
      owner = owners.includes(state.analyticsOwner47)
        ? state.analyticsOwner47
        : "";
    const z = { ...state, page: "trends", householdOwner: owner },
      kind = trendMetrics47.some(([k]) => k === z.v6TrendKind)
        ? z.v6TrendKind
        : "expense";
    let model;
    try {
      model = trendModel47(s, z, today);
    } catch (e) {
      return $(
        "div",
        { className: "stack" },
        trendDates47(app, z.analyticsFrequency, today),
        card("Trends", e.message),
      );
    }
    const { rows, current: r, index, mode, unit, custom } = model,
      { from, to } = r,
      choose = (row) =>
        app.setState({ analyticsFrequency: unit, analyticsAnchor: row.to });
    const filtered = () =>
      v7Cached(s, JSON.stringify(["trendTx47", owner, from, to]), () =>
        v6Rows(s, z).filter(
          (t) => t.date >= from && t.date <= to && t.type !== "price",
        ),
      );
    const category = (k) =>
      detail47(
        k === "income" ? "Income by category" : "Expenses by category",
        () => {
          const ts = filtered(),
            range = {
              activityFrom: from,
              activityTo: to,
              activityOwner: owner,
            };
          return stack18(
            $("small", null, span47(r)),
            v82Hierarchy(s)
              ? axis50CategoryReport(
                  app,
                  s,
                  z,
                  ts,
                  custom ? rows : [r],
                  k,
                  from,
                  to,
                  unit,
                )
              : k === "income"
                ? app.categoryDistribution(s, ts, k, range)
                : app.expenseTimeline(s, ts, from, to, owner),
          );
        },
      );
    const navigate = (step, label) =>
      button(
        step < 0 ? "‹" : "›",
        () => choose(rows[index + step]),
        "secondary",
        { "aria-label": label, disabled: !rows[index + step] },
      );
    const scope = owner || "All household accounts";
    return $(
      "div",
      { className: "stack trends47" },
      trendDates47(app, mode, today, r),
      $(
        "section",
        { className: "card trendMain47", "aria-label": "Selected period" },
        !custom &&
          $(
            "div",
            { className: "trendJump47" },
            navigate(-1, "Previous period"),
            $(
              "select",
              {
                "aria-label": "Jump to period",
                value: r.key,
                onChange: (e) =>
                  choose(rows.find((x) => x.key === e.target.value)),
              },
              ...rows
                .slice()
                .reverse()
                .map((x) =>
                  $("option", { value: x.key, key: x.key }, trendLabel47(x)),
                ),
            ),
            navigate(1, "Next period"),
          ),
        $(
          "div",
          { className: "trendDates47" },
          $("b", null, span47(r)),
          r.partial ? " · Partial" : "",
          owners.length > 1
            ? $(
                "select",
                {
                  "aria-label": "Report owner",
                  value: owner,
                  onChange: (e) =>
                    app.setState({ analyticsOwner47: e.target.value }),
                },
                ...owners.map((o) =>
                  $(
                    "option",
                    { key: o, value: o },
                    o || "All household accounts",
                  ),
                ),
              )
            : $("small", null, scope),
        ),
        $(
          "div",
          {
            className: "trendCards47",
            role: "group",
            "aria-label": "Trend measure",
          },
          ...trendMetrics47.map(([k, label]) =>
            $(
              "button",
              {
                key: k,
                type: "button",
                "aria-pressed": kind === k,
                onClick: () => app.setState({ v6TrendKind: k }),
              },
              $("span", null, label),
              $(
                "strong",
                {
                  className: trendValue47(k, r[k]).length >= 11 ? "long47" : "",
                },
                trendValue47(k, r[k]),
              ),
            ),
          ),
        ),
        $(
          "div",
          { className: "fine", "aria-live": "polite" },
          trendDelta47(model, kind),
        ),
        trendBars47(model, kind, choose),
      ),
      category("expense"),
      category("income"),
      detail47("Net cash movements", () => axis49CashMovements(from, to, z)),
      v90Hierarchy(s) &&
        detail47("Savings earnings by account", () =>
          stack18(
            $("small", null, span47(r)),
            ...v7Cached(
              s,
              JSON.stringify(["earnings47", owner, from, to]),
              () => v93SavingsReport(s, z, from, to),
            ).map((x) => v7Line(x.name, v6Sign(x.earnings))),
            $("small", null, "Interest and estimated vault earnings."),
          ),
        ),
      detail47("Period details", () =>
        stack18(
          $("small", null, span47(r) + " · " + scope),
          ...trendMetrics47.map(([k, label]) =>
            v7Line(label, trendValue47(k, r[k])),
          ),
          button(
            "Download selected period (CSV)",
            () => trendCSV47([r], "selected-period"),
            "secondary",
          ),
          button(
            "View activity",
            () =>
              app.go("transactions", {
                ...activityDefaults,
                activityOwner: owner,
                activityFrom: from,
                activityTo: to,
              }),
            "text",
          ),
          $(
            "small",
            { className: "fine" },
            "Savings equal income less expenses after reimbursements. Transfers and purchases affect cash separately. Savings rate uses total income.",
          ),
          detail47("Period history", () =>
            stack18(
              button(
                "Download period history (CSV)",
                () => trendCSV47(rows, "period-history"),
                "text",
              ),
              ...rows
                .slice()
                .reverse()
                .map((x) =>
                  v7Line(
                    trendLabel47(x) + (x.partial ? " · partial" : ""),
                    trendValue47(kind, x[kind]),
                  ),
                ),
            ),
          ),
          !custom &&
            v82Hierarchy(s) &&
            detail47("Category history", () => {
              const k = kind === "income" ? "income" : "expense",
                a = rows[0].from,
                b = rows.at(-1).to;
              return stack18(
                $(
                  "small",
                  null,
                  (k === "income" ? "Income" : "Expenses") +
                    " · " +
                    span47({ from: a, to: b }),
                ),
                axis50CategoryReport(
                  app,
                  s,
                  z,
                  v6Rows(s, z).filter(
                    (t) => t.date >= a && t.date <= b && t.type !== "price",
                  ),
                  rows,
                  k,
                  a,
                  b,
                  unit,
                ),
              );
            }),
        ),
      ),
    );
  }
  function axis12CompareReport(app) {
    const s = app.state.data,
      z = app.state,
      mode = ["year", "quarter", "month"].includes(z.v7ComparisonMode)
        ? z.v7ComparisonMode
        : "year",
      rows = periodRows47(s, z, mode, "", iso()),
      keys = rows.map((r) => r.key),
      ka = keys.includes(z.v7CompareA) ? z.v7CompareA : keys.at(-1),
      kb = keys.includes(z.v7CompareB)
        ? z.v7CompareB
        : keys.at(-2) || keys.at(-1);
    if (!ka || !kb) return card("Compare periods", "No recorded periods.");
    const originalA = rows.find((r) => r.key === ka),
      originalB = rows.find((r) => r.key === kb),
      match = z.analyticsMatchDays !== false,
      [a, b] = axis12ComparableRanges(originalA, originalB, match),
      scope = v6Scope(s, z),
      stat = (r) =>
        v7Cached(
          s,
          JSON.stringify(["axis45-compare", v6Owner(z), r.from, r.to]),
          () => ({
            ...F7.compare(s, r.from, r.to, v7API, scope),
            ...v93PeriodTotals(s, z, r.from, r.to),
          }),
        ),
      fa = stat(a),
      fb = stat(b),
      ar = axis12Rate(fa.income, fa.surplus),
      br = axis12Rate(fb.income, fb.surplus);
    const items = [
      ["Income", fa.income, fb.income],
      ["Net expenses", fa.expense, fb.expense],
      ["Everyday expenses (excl. travel)", fa.everyday, fb.everyday],
      ["Net travel expenses", fa.travel, fb.travel],
      ["Net savings", fa.surplus, fb.surplus],
      ["Reimbursements", fa.reimbursements, fb.reimbursements],
      ["Non-operating net", fa.nonOperating, fb.nonOperating],
      ["Review net", fa.review, fb.review],
    ];
    const select = (label, value, field) =>
      $(
        "label",
        { className: "field" },
        $("span", null, label),
        $(
          "select",
          {
            "aria-label": label,
            value,
            onChange: (e) => app.setState({ [field]: e.target.value }),
          },
          keys
            .slice()
            .reverse()
            .map((k) => $("option", { key: k, value: k }, k)),
        ),
      );
    const row = (name, x, y, rate = false) =>
      $(
        "div",
        { className: "v7-compare", key: name },
        $("b", null, name),
        $(
          "div",
          { className: "v7-compare-values" },
          $(
            "div",
            null,
            $("small", null, ka),
            $("strong", null, rate ? axis12FmtRate(x) : usd(x)),
          ),
          $(
            "div",
            null,
            $("small", null, kb),
            $("strong", null, rate ? axis12FmtRate(y) : usd(y)),
          ),
          $(
            "div",
            null,
            $("small", null, "A − B"),
            $(
              "strong",
              null,
              x === null || y === null
                ? "—"
                : rate
                  ? (x - y > 0 ? "+" : "") + (x - y).toFixed(1) + " pp"
                  : v6Sign(money(x - y)),
            ),
          ),
        ),
      );
    const ca = breakdown(
        s,
        v6Rows(s, z).filter((t) => t.date >= a.from && t.date <= a.to),
      ).spent,
      cb = breakdown(
        s,
        v6Rows(s, z).filter((t) => t.date >= b.from && t.date <= b.to),
      ).spent,
      changes = [...new Set([...Object.keys(ca), ...Object.keys(cb)])]
        .map((name) => ({
          name,
          x: money(ca[name] || 0),
          y: money(cb[name] || 0),
        }))
        .map((r) => ({ ...r, value: money(r.x - r.y) }))
        .sort((x, y) => Math.abs(y.value) - Math.abs(x.value));
    const owners = [...new Set(s.accounts.map(accountOwner))]
        .filter(Boolean)
        .sort(),
      ownerRows = owners.map((owner) => {
        const q = v7Cached(
          s,
          JSON.stringify(["axis45-owner-compare", owner, a.from, a.to]),
          () =>
            F7.compare(
              s,
              a.from,
              a.to,
              v7API,
              v6Scope(s, { householdOwner: owner }),
            ),
        );
        return { owner, ...q, rate: axis12Rate(q.income, q.surplus) };
      });
    return $(
      "div",
      { className: "stack" },
      card(
        "Compare periods",
        v6Owner(z) || "All household accounts",
        tabs181(
          "Compare by",
          [
            ["year", "Year"],
            ["quarter", "Quarter"],
            ["month", "Month"],
          ],
          mode,
          (k) =>
            app.setState({
              v7ComparisonMode: k,
              v7CompareA: "",
              v7CompareB: "",
            }),
        ),
        $(
          "div",
          { className: "filter-grid" },
          select("Period A", ka, "v7CompareA"),
          select("Period B", kb, "v7CompareB"),
        ),
        button(
          "Swap periods",
          () => app.setState({ v7CompareA: kb, v7CompareB: ka }),
          "text",
          { disabled: ka === kb },
        ),
        ka === kb
          ? $(
              "p",
              { className: "fine" },
              keys.length > 1
                ? "Choose two different periods to see changes."
                : "Only one period has been recorded.",
            )
          : null,
        (originalA.partial || originalB.partial) &&
          $(
            "label",
            { className: "check-label" },
            $("input", {
              type: "checkbox",
              checked: match,
              onChange: (e) =>
                app.setState({ analyticsMatchDays: e.target.checked }),
            }),
            "Match elapsed calendar days for partial periods",
          ),
        $(
          "p",
          { className: "fine" },
          a.from +
            " → " +
            a.to +
            " versus " +
            b.from +
            " → " +
            b.to +
            (originalA.partial || originalB.partial
              ? match
                ? " · Equal elapsed calendar days; raw totals."
                : " · Partial periods; raw totals, not annualized."
              : ""),
        ),
        ka !== kb && axis48CompareSummary(ka, kb, fa, fb, ar, br),
        fold(
          "Other financial movements",
          ...items
            .filter(
              ([name]) =>
                !["Income", "Net expenses", "Net savings"].includes(name),
            )
            .map(([name, x, y]) => row(name, x, y)),
        ),
        button(
          "Download comparison (CSV)",
          () =>
            downloadReport(
              ["Metric", ka, kb, "Difference"],
              [
                ...items.map(([name, x, y]) => [name, x, y, money(x - y)]),
                [
                  "Savings rate (%)",
                  ar ?? "",
                  br ?? "",
                  ar === null || br === null ? "" : ar - br,
                ],
              ],
              "axis-period-comparison",
            ),
          "text",
        ),
      ),
      ka !== kb &&
        card(
          "Spending changes",
          ka + " versus " + kb,
          axis47Legend([
            ["var(--positive)", "Spent less"],
            ["var(--danger)", "Spent more"],
          ]),
          axis48CompareChanges(changes, ka, kb, app, a, z),
        ),
      !v6Owner(z) &&
        fold(
          "Household owner comparison · Period A",
          ...ownerRows.map((r) =>
            $(
              "div",
              { className: "v7-note", key: r.owner },
              $("b", null, r.owner),
              v7Line("Income", usd(r.income)),
              v7Line("Net expenses", usd(r.expense)),
              v7Line("Net savings", usd(r.surplus)),
              v7Line("Savings rate", axis12FmtRate(r.rate)),
            ),
          ),
          $(
            "p",
            { className: "fine" },
            "Uses posting-account ownership, not presumed shared spending. The household total uses all owners.",
          ),
        ),
    );
  }
  function axis12AttributionCard(app) {
    const s = app.state.data,
      z = app.state,
      first = s.transactions.reduce((d, t) => (t.date < d ? t.date : d), iso()),
      mode = ["month", "quarter"].includes(z.analyticsAttributionMode)
        ? z.analyticsAttributionMode
        : "year",
      keys = axis12Periods(s, {}, mode, "", iso()).map((r) => r.key),
      key = keys.includes(z.v7Attribution) ? z.v7Attribution : "all",
      range =
        key === "all"
          ? { from: first, to: iso() }
          : axis48PeriodRange(key, iso()),
      a = v7Cached(s, "axis12-attribution-" + range.from + "-" + range.to, () =>
        axis12WealthParts(s, range.from, range.to),
      ),
      max = Math.max(1, ...a.parts.map(([, v]) => Math.abs(v)));
    return card(
      "What changed your wealth?",
      "Household-wide recorded ledger",
      $(
        "div",
        { className: "segmented" },
        ...["year", "quarter", "month"].map((k) =>
          button(
            k === "year" ? "Annual" : k === "quarter" ? "Quarterly" : "Monthly",
            () =>
              app.setState({
                analyticsAttributionMode: k,
                v7Attribution: "all",
              }),
            mode === k ? "selected" : "text",
          ),
        ),
      ),
      $(
        "label",
        { className: "field" },
        $("span", null, "Period"),
        $(
          "select",
          {
            value: key,
            onChange: (e) => app.setState({ v7Attribution: e.target.value }),
          },
          $("option", { value: "all" }, "All history"),
          ...keys
            .slice()
            .reverse()
            .map((k) => $("option", { key: k, value: k }, k)),
        ),
      ),
      $(
        "div",
        { className: "big " + (a.change >= 0 ? "positive" : "negative") },
        v6Sign(a.change),
      ),
      $("small", null, a.from + " → " + a.to),
      axis110WealthSummary(a),
      v7Line("Opening net worth", usd(a.start)),
      ...a.parts.map(([label, value]) =>
        $(
          "div",
          { key: label, className: "v7-attribution-row" },
          v7Line(label, v6Sign(value)),
          $(
            "div",
            { className: "v7-bridge-track", "aria-hidden": true },
            $(
              "div",
              { className: "v7-bridge-half negative" },
              value < 0 &&
                $("i", {
                  style: { width: (Math.abs(value) / max) * 100 + "%" },
                }),
            ),
            $(
              "div",
              { className: "v7-bridge-half positive" },
              value >= 0 &&
                $("i", {
                  style: { width: (Math.abs(value) / max) * 100 + "%" },
                }),
            ),
          ),
        ),
      ),
      v7Line("Closing net worth", usd(a.end)),
      v7Line(
        "Breakdown arithmetic check",
        Math.abs(a.check) < 0.005 ? "Balanced" : usd(a.check),
      ),
      $(
        "p",
        { className: "fine" },
        "The residual is shown explicitly, never silently assigned. Trade fees are already included in recorded trading and valuation change; only separately posted financial fees appear on their own line. Support includes scholarships. Internal transfers cancel at household level. This is not investment return.",
      ),
      button(
        "Download attribution (CSV)",
        () =>
          downloadReport(
            ["From", "To", "Component", "Amount"],
            [
              ["Opening net worth", a.start],
              ...a.parts,
              ["Closing net worth", a.end],
              ["Arithmetic check", a.check],
            ].map(([k, v]) => [a.from, a.to, k, v]),
            "axis-wealth-attribution",
          ),
        "text",
      ),
    );
  }
  function axis48Travel(app) {
    const s = app.state.data,
      z = app.state,
      rows = axis48TravelRows(s, z),
      idx = v82MetaIndex(s),
      trips = v93TripTotals(s, rows),
      labels = trips
        .filter((r) => r.label !== "Unassigned trip")
        .map((r) => r.label)
        .sort(),
      first = rows.at(-1)?.date || iso(),
      from = z.axis48TravelFrom || first,
      to = z.axis48TravelTo || iso(),
      candidates = from <= to ? axis48TravelRows(s, z, from, to) : [],
      candidateIds = new Set(candidates.map((t) => t.id)),
      selected = new Set(
        (z.axis48TravelSelected || []).filter((k) => candidateIds.has(k)),
      ),
      names = new Map(s.accounts.map((a) => [a.id, a.name])),
      trip = z.axis48TripFilter || "",
      shown = trip
        ? rows.filter(
            (t) =>
              (String(idx.get(t.id)?.trip_label || "").trim() ||
                "Unassigned trip") === trip,
          )
        : [],
      toggle = (k) =>
        app.setState({
          axis48TravelSelected: selected.has(k)
            ? [...selected].filter((x) => x !== k)
            : [...selected, k],
        });
    const save = (e) => {
      e.preventDefault();
      if (app.saving) return;
      try {
        const f = Object.fromEntries(new FormData(e.currentTarget)),
          label = String(f.trip || "").trim(),
          next = axis48AssignTrip(s, [...selected], label, z, from, to);
        if (
          !confirm(
            (label ? "Assign" : "Unassign") +
              " " +
              selected.size +
              " selected travel records" +
              (label ? " to " + label : "") +
              "? Amounts and balances remain unchanged.",
          )
        )
          return;
        app.structure(next, "Trip labels updated. Undo available.");
        app.setState({ axis48TravelSelected: [] });
      } catch (err) {
        app.notify(err.message);
      }
    };
    const total = trips.reduce((n, r) => n + r.net, 0),
      selectedNet = money(
        candidates
          .filter((t) => selected.has(t.id))
          .reduce(
            (n, t) => n + (t.type === "income" ? -t.amount : t.amount),
            0,
          ),
      ),
      row = (t) =>
        v6Row(
          t.note || "Travel movement",
          t.date +
            " · " +
            (names.get(t.account) || "") +
            " · " +
            (idx.get(t.id)?.trip_label || "Unassigned"),
          txPrimary(t),
          () => app.setState({ modal: { kind: "transactionDetail", item: t } }),
          "transactions",
        );
    return $(
      "div",
      { className: "stack" },
      card(
        "Travel",
        "All recorded trips · " + (v6Owner(z) || "All owners"),
        $("div", { className: "eyebrow" }, "Net travel spending"),
        $("div", { className: "big" }, usd(money(total))),
        travel25(app, trips),
        ...trips.map((r) =>
          v6Row(
            r.label,
            r.count +
              " movements · gross " +
              usd(r.gross) +
              " · reimbursed " +
              usd(r.recovery),
            usd(r.net),
            () =>
              app.setState({
                axis48TripFilter: trip === r.label ? "" : r.label,
              }),
            "transactions",
          ),
        ),
        !trips.length &&
          $("p", { className: "fine" }, "No travel records in this scope."),
        trip &&
          card(
            trip,
            "All assigned expenses and reimbursements",
            ...shown.map(row),
          ),
      ),
      fold(
        "Assign travel expenses",
        $(
          "p",
          { className: "fine" },
          "Select a date range, then choose individual records. Include reimbursements even if posted after travel.",
        ),
        $(
          "form",
          { onSubmit: save, className: "stack" },
          $(
            "div",
            { className: "filter-grid" },
            ...[
              [from, "From", "axis48TravelFrom"],
              [to, "To", "axis48TravelTo"],
            ].map(([value, label, key]) =>
              $(
                "label",
                { className: "field" },
                $("span", null, label),
                $("input", {
                  type: "date",
                  value,
                  max: iso(),
                  onChange: (e) =>
                    app.setState({
                      [key]: e.target.value,
                      axis48TravelSelected: [],
                    }),
                }),
              ),
            ),
          ),
          $(
            "div",
            { className: "page-actions" },
            button(
              "Select unassigned",
              () =>
                app.setState({
                  axis48TravelSelected: candidates
                    .filter(
                      (t) => !String(idx.get(t.id)?.trip_label || "").trim(),
                    )
                    .map((t) => t.id),
                }),
              "text",
            ),
            button(
              "Clear selection",
              () => app.setState({ axis48TravelSelected: [] }),
              "text",
            ),
          ),
          $(
            "small",
            null,
            selected.size +
              " selected / " +
              candidates.length +
              " eligible · net " +
              usd(selectedNet),
          ),
          $(
            "div",
            { className: "axis48-trip-list" },
            ...candidates.map((t) =>
              $(
                "label",
                { className: "axis48-trip-row", key: t.id },
                $("input", {
                  type: "checkbox",
                  checked: selected.has(t.id),
                  onChange: () => toggle(t.id),
                  "aria-label": "Select " + (t.note || t.id) + " " + t.date,
                }),
                $(
                  "span",
                  null,
                  $("b", null, t.note || "Travel movement"),
                  $(
                    "small",
                    null,
                    t.date +
                      " · " +
                      (idx.get(t.id)?.trip_label || "Unassigned"),
                  ),
                ),
                $("strong", null, txPrimary(t)),
              ),
            ),
          ),
          $(
            "label",
            { className: "field" },
            $("span", null, "Trip name (new or existing; blank to unassign)"),
            $("input", {
              name: "trip",
              list: "axis48-trip-names",
              maxLength: 100,
              placeholder: "e.g. Chicago weekend",
            }),
            $(
              "datalist",
              { id: "axis48-trip-names" },
              ...labels.map((x) => $("option", { key: x, value: x })),
            ),
          ),
          $(
            "button",
            {
              type: "submit",
              className: "btn primary",
              disabled: !selected.size || !!z.busy,
            },
            "Save trip assignment",
          ),
        ),
        $(
          "small",
          { className: "fine" },
          "Only trip labels change. Each transaction belongs to one trip. Select a wider range for flights booked in advance or later refunds.",
        ),
      ),
    );
  }
  function axis50CategoryReport(app, s, z, ts, rows, kind, from, to, mode) {
    const groups = v7Cached(
        s,
        JSON.stringify(["category47", v6Owner(z), kind, from, to]),
        () => v82CategoryTotals(s, ts, kind),
      ),
      key = "axis50" + (kind === "income" ? "Income" : "Expense"),
      category = groups.some((g) => g.name === z[key + "Category"])
        ? z[key + "Category"]
        : "",
      g = groups.find((g) => g.name === category),
      subs = g?.rows || [],
      sub = subs.some((r) => r.key === z[key + "Sub"]) ? z[key + "Sub"] : null,
      items = groups
        .filter((g) => Math.abs(g.value) > 0.005)
        .map((g) => ({
          name: g.name,
          value: g.value,
          color: axis50Color(s, kind, g.name),
        })),
      series = v7Cached(
        s,
        JSON.stringify([
          "axis50-category",
          v6Owner(z),
          kind,
          from,
          to,
          mode,
          category,
          sub,
        ]),
        () =>
          rows.length === 1
            ? [{ ...rows[0], value: categoryAmount47(groups, category, sub) }]
            : axis50CategorySeries(s, ts, rows, kind, category, sub),
      ),
      included = series.filter((r) => z.v6CompleteOnly === false || !r.partial),
      average = included.length
        ? money(included.reduce((n, r) => n + r.value, 0) / included.length)
        : null,
      unit =
        mode === "year"
          ? "annual"
          : mode === "quarter"
            ? "quarterly"
            : "monthly",
      labels = series.map((r) => r.key + (r.partial ? "*" : "")),
      range = { activityFrom: from, activityTo: to, activityOwner: v6Owner(z) },
      choose = (c) =>
        app.setState({ [key + "Category"]: c, [key + "Sub"]: null }),
      drill = (c, sb, r = range) => v82Drill(app, kind, r, c, sb);
    return $(
      "div",
      { className: "stack" },
      items.length
        ? $(Axis50Ring, {
            key: key + "|" + v6Owner(z) + "|" + from + "|" + to,
            items,
            label:
              kind === "income" ? "Income categories" : "Expense categories",
            selected: category,
            onSelect: choose,
            onInspect: (x) => drill(x.name, null),
          })
        : $("small", null, "No category amounts in this period."),
      $(
        "div",
        { className: "filter-grid" },
        $(
          "label",
          { className: "field" },
          $("span", null, "Category"),
          $(
            "select",
            { value: category, onChange: (e) => choose(e.target.value) },
            $("option", { value: "" }, "All categories"),
            ...groups.map((g) =>
              $("option", { key: g.name, value: g.name }, g.name),
            ),
          ),
        ),
        category &&
          $(
            "label",
            { className: "field" },
            $("span", null, "Subcategory"),
            $(
              "select",
              {
                value: sub === null ? "__all" : sub,
                onChange: (e) =>
                  app.setState({
                    [key + "Sub"]:
                      e.target.value === "__all" ? null : e.target.value,
                  }),
              },
              $("option", { value: "__all" }, "All subcategories"),
              ...subs.map((r) =>
                $("option", { key: r.key, value: r.key }, r.name),
              ),
            ),
          ),
      ),
      series.length === 1
        ? button(
            "View transactions · " + usd(series[0].value),
            () => drill(category, sub),
            "text",
          )
        : $(
            "div",
            { className: "metrics" },
            metric(
              kind === "income" ? "TOTAL INCOME" : "NET SPENDING",
              usd(money(series.reduce((n, r) => n + r.value, 0))),
            ),
            metric(
              unit.toUpperCase() + " AVERAGE",
              average === null ? "—" : usd(average),
              included.length + " included periods",
            ),
          ),
      series.length > 1 &&
        $(
          "div",
          { className: "chart-frame" },
          $(ValueChart, {
            key:
              key +
              "|" +
              category +
              "|" +
              sub +
              "|" +
              mode +
              "|" +
              from +
              "|" +
              to,
            values: series.map((r) => r.value),
            dates: labels,
            labels,
            color: category ? axis50Color(s, kind, category) : "var(--accent)",
            onInspect: (i) =>
              drill(category, sub, {
                activityFrom: series[i].from,
                activityTo: series[i].to,
                activityOwner: v6Owner(z),
              }),
          }),
        ),
      series.length > 1 &&
        $(
          "label",
          { className: "check-label" },
          $("input", {
            type: "checkbox",
            checked: z.v6CompleteOnly !== false,
            onChange: (e) => app.setState({ v6CompleteOnly: e.target.checked }),
          }),
          "Exclude partial periods from average",
        ),
      button(
        "Download category trend (CSV)",
        () =>
          downloadReport(
            [
              "Period",
              "From",
              "To",
              "Category",
              "Subcategory",
              "Amount",
              "Partial",
            ],
            series.map((r) => [
              r.key,
              r.from,
              r.to,
              category || "All",
              sub ?? "All",
              r.value,
              r.partial,
            ]),
            "axis-category-trend",
          ),
        "text",
      ),
      kind === "expense" &&
        fold(
          "Gross, reimbursements and net by category",
          ...groups.map((g) =>
            $(
              "div",
              { key: g.name, className: "cash-row" },
              $(
                "div",
                null,
                $("b", null, g.name),
                $(
                  "small",
                  null,
                  "Gross " + usd(g.gross) + " · reimbursed " + usd(g.recovered),
                ),
              ),
              $("b", null, usd(g.value)),
            ),
          ),
          button(
            "Download category totals (CSV)",
            () =>
              downloadReport(
                ["Category", "Gross", "Reimbursements", "Net"],
                groups.map((g) => [g.name, g.gross, g.recovered, g.value]),
                "axis-net-expenses",
              ),
            "text",
          ),
        ),
    );
  }
  function axis111MonthlyReport(s, z = {}, asOf = iso(), selected = "") {
    const q = axis45MonthlySummary(s, z, asOf, selected),
      owner = v6Owner(z),
      rows = v6Rows(s, z).filter(
        (t) =>
          t.type !== "price" && t.date >= q.range.from && t.date <= q.range.to,
      ),
      f = breakdown(s, rows),
      budget = axis121BudgetSummary(s, z, "month", q.key, asOf),
      limits = budget.limits.filter((x) => x.limit > 0),
      over = limits
        .filter((x) => x.spent > x.limit)
        .sort(
          (a, b) =>
            b.spent - b.limit - (a.spent - a.limit) ||
            a.category.localeCompare(b.category),
        ),
      near = limits.filter((x) => budgetStatus34(x) === "near"),
      w =
        !owner && q.a.count
          ? axis12WealthParts(s, q.range.from, q.range.to)
          : null,
      wealth = w ? axis110Wealth(w) : null;
    const priorWealth =
        !owner && q.b ? axis12WealthParts(s, q.prior.from, q.prior.to) : null,
      priorInvestment = priorWealth ? axis110Wealth(priorWealth) : null;
    const coverage =
      !owner && q.a.count && window.AxisInvestment
        ? axis13Snapshots(s, market33(axis13Scope(s, z)), [
            dayShift(q.range.from, -1),
            q.range.to,
          ]).map((x) => x.coverage)
        : null;
    const valuationIssues = coverage
      ? coverage.reduce((n, x) => n + x.stale + x.missing, 0)
      : null;
    const consistency = axis30ReportConsistency(
        s,
        z,
        q.range.to,
        q.range.from,
        rows,
      ),
      issues =
        consistency.unknown ||
        Math.abs(consistency.categoryResidual) > 0.005 ||
        (consistency.detailResidual !== null &&
          Math.abs(consistency.detailResidual) > 0.005);
    const health =
        !owner && q.a.count ? axis121HealthSummary(s, {}, q.range.to) : null,
      essential = health ? axis77EssentialSummary(s, {}, health) : null,
      reserve =
        health &&
        health.months.length === 3 &&
        essential &&
        essential.runway !== null &&
        essential.avg > 0
          ? {
              cash: health.available,
              target: money(3 * essential.avg),
              months: essential.runway,
            }
          : null;
    const notes = [],
      add = (id, level, title, detail, value, page, extra = {}) =>
        notes.push({ id, level, title, detail, value, page, extra });
    if (q.a.count) {
      if (issues)
        add(
          "quality",
          "warning",
          "Review report completeness",
          "Missing classification or inconsistent category totals.",
          "Review",
          "dataHealth",
        );
      if (valuationIssues > 0)
        add(
          "prices",
          "warning",
          "Historical market valuations need review",
          "Stale or missing prices at one or both month boundaries.",
          String(valuationIssues),
          "valuations",
          { valuationCoverage: "scoped", valuationCoverageAccount: "" },
        );
      if (over.length)
        add(
          "budget",
          "warning",
          over.length +
            (over.length === 1 ? " category" : " categories") +
            " over budget",
          over[0].category +
            " exceeded its current monthly limit by " +
            usd(money(over[0].spent - over[0].limit)) +
            ".",
          usd(money(over.reduce((n, x) => n + x.spent - x.limit, 0))),
          "budget",
          { budgetPeriod: "month", selectedMonth: q.key },
        );
      else if (near.length)
        add(
          "budget",
          "warning",
          "Budget limits nearly reached",
          near.length + " category(s) at 90–100% of today’s monthly limits.",
          near.length + " categories",
          "budget",
          { budgetPeriod: "month", selectedMonth: q.key },
        );
      else if (limits.length)
        add(
          "budget",
          "positive",
          "Tracked categories within limits",
          "Based on today’s monthly limits; unbudgeted spending is separate.",
          usd(budget.tracked),
          "budget",
          { budgetPeriod: "month", selectedMonth: q.key },
        );
      if (q.b && q.a.expense !== q.b.expense) {
        const d = money(q.a.expense - q.b.expense);
        add(
          "spending",
          d < 0 ? "positive" : "warning",
          d < 0 ? "Net spending decreased" : "Net spending increased",
          "Compared with the prior completed month.",
          v6Sign(d),
          "analytics",
          {
            analyticsTab: "compare",
            v7ComparisonMode: "month",
            v7CompareA: q.key,
            v7CompareB: q.prior.from.slice(0, 7),
            analyticsMatchDays: false,
          },
        );
      }
      if (q.a.savings < 0)
        add(
          "savings",
          "warning",
          "Net spending exceeded income",
          "Recorded income less net expenses, not total wealth movement.",
          v6Sign(q.a.savings),
          "transactions",
          {
            ...activityDefaults,
            activityFrom: q.range.from,
            activityTo: q.range.to,
            activityOwner: owner,
          },
        );
      else if (q.a.savings > 0)
        add(
          "savings",
          "positive",
          "Positive monthly savings",
          "Recorded income less net expenses; includes recorded investment income.",
          v6Sign(q.a.savings),
          "transactions",
          {
            ...activityDefaults,
            activityFrom: q.range.from,
            activityTo: q.range.to,
            activityOwner: owner,
          },
        );
      if (reserve)
        add(
          "reserve",
          reserve.cash >= reserve.target ? "positive" : "warning",
          reserve.cash >= reserve.target
            ? "Month-end reserve benchmark met"
            : "Month-end reserve benchmark below target",
          "Recorded cash after card debt and overdrafts vs three months of preceding classified essentials. Not your manual reserve target.",
          reserve.months.toFixed(1) + " months",
          "health",
        );
      if (w && Math.abs(w.residual) > 0.005)
        add(
          "residual",
          "warning",
          "Wealth attribution needs review",
          "Unexplained difference remains in the recorded wealth calculation.",
          v6Sign(w.residual),
          "analytics",
          {
            analyticsTab: "wealth",
            analyticsShowAttribution: true,
            analyticsAttributionMode: "month",
            v7Attribution: q.key,
          },
        );
    }
    notes.sort(
      (a, b) => Number(b.level === "warning") - Number(a.level === "warning"),
    );
    return {
      ...q,
      owner,
      gross: money(f.expense + f.reimbursements),
      reimbursements: money(f.reimbursements),
      budget: {
        limits,
        limit: budget.limit,
        tracked: budget.tracked,
        unlimited: budget.unlimitedSpending,
        over,
        near,
        configured: limits.length,
      },
      wealth,
      wealthChange: w?.change ?? null,
      priorWealthChange: priorWealth?.change ?? null,
      priorReturns: priorInvestment?.returns ?? null,
      valuationIssues,
      reserve,
      notes,
      issues,
    };
  }
  function axis45MonthlyReview(app) {
    const s = app.state.data,
      z = app.state,
      selected = z.axis45Month || "",
      q = axis80Memo(s, ["axis111-month", v6Owner(z), selected, iso()], () =>
        axis111MonthlyReport(s, z, iso(), selected),
      ),
      scope = q.owner,
      move = (n) => {
        const k = axis111MonthShift(q.key, n);
        if (k >= "1900-01" && k <= q.last) app.setState({ axis45Month: k });
      },
      delta = (k) =>
        q.b
          ? v6Sign(money(q.a[k] - q.b[k])) + " vs prior month"
          : "Prior month unavailable",
      pctChange =
        q.b && q.b.expense > 0
          ? (100 * (q.a.expense - q.b.expense)) / q.b.expense
          : null,
      rateChange =
        q.b && q.a.rate !== null && q.b.rate !== null
          ? q.a.rate - q.b.rate
          : null,
      signed = (n) => (n === null ? "—" : v6Sign(n)),
      drill = (category = "") =>
        app.go("transactions", {
          ...activityDefaults,
          activityFrom: q.range.from,
          activityTo: q.range.to,
          activityOwner: scope,
          ...(category
            ? { activityCategory: category, activityBudgetNet: true }
            : {}),
        });
    return $(
      "div",
      { className: "stack" },
      $(
        "section",
        {
          className: "axis111-review month22",
          role: "region",
          "aria-roledescription": "carousel",
          "aria-label": "Monthly review",
          ...monthGesture22(move),
        },
        card(
          "Monthly review",
          "Completed calendar months · " + (scope || "Household"),
          $(
            "div",
            { className: "axis111-month-selector" },
            button("‹", () => move(-1), "secondary", {
              "aria-label": "Previous review month",
              disabled: q.key <= "1900-01",
            }),
            $(
              "label",
              { className: "field" },
              $("input", {
                type: "month",
                "aria-label": "Review month",
                min: "1900-01",
                max: q.last,
                value: q.key,
                onChange: (e) => {
                  if (
                    /^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value) &&
                    e.target.value >= "1900-01" &&
                    e.target.value <= q.last
                  )
                    app.setState({ axis45Month: e.target.value });
                },
              }),
            ),
            button("›", () => move(1), "secondary", {
              "aria-label": "Next review month",
              disabled: q.key >= q.last,
            }),
          ),
          q.a.count
            ? $(
                "div",
                {
                  className: "stack reveal22",
                  key: q.key,
                  role: "group",
                  "aria-roledescription": "slide",
                  "aria-label": q.key,
                  "aria-live": "polite",
                },
                $(
                  "div",
                  { className: "summary22" },
                  $("small", null, "Net savings"),
                  $(
                    "strong",
                    { className: q.a.savings < 0 ? "negative" : "positive" },
                    v6Sign(q.a.savings),
                  ),
                  $("small", null, delta("savings")),
                ),
                $(
                  "div",
                  {
                    onTouchStart: (e) => e.stopPropagation(),
                    onTouchEnd: (e) => e.stopPropagation(),
                  },
                  $(Axis79Carousel, {
                    key: q.key,
                    region: "Monthly review details",
                    unit: "review card",
                    rows: [
                      {
                        name: "Cash flow",
                        content: stack18(
                          savingsExplanation31(q),
                          v7Line("Income", usd(q.a.income)),
                          v7Line("Gross expenses", usd(q.gross)),
                          v7Line("Reimbursements", usd(q.reimbursements)),
                          $(
                            "div",
                            { className: "metrics axis111-metrics" },
                            metric(
                              "NET EXPENSES",
                              usd(q.a.expense),
                              pctChange === null
                                ? delta("expense")
                                : (pctChange >= 0 ? "+" : "") +
                                    pctChange.toFixed(1) +
                                    "% vs prior month",
                            ),
                            metric(
                              "SAVINGS RATE",
                              axis12FmtRate(q.a.rate),
                              rateChange === null
                                ? "Income less net spending"
                                : (rateChange >= 0 ? "+" : "") +
                                    rateChange.toFixed(1) +
                                    " pp vs prior month",
                            ),
                          ),
                        ),
                      },
                      ...(q.wealth
                        ? [
                            {
                              name: "Wealth",
                              content: stack18(
                                $(
                                  "div",
                                  { className: "metrics axis111-metrics" },
                                  metric(
                                    "NET WORTH CHANGE",
                                    signed(q.wealthChange),
                                    scope
                                      ? "Household view only"
                                      : q.priorWealthChange === null
                                        ? "Recorded change"
                                        : v6Sign(
                                            money(
                                              q.wealthChange -
                                                q.priorWealthChange,
                                            ),
                                          ) + " vs prior month",
                                    q.wealthChange === null
                                      ? ""
                                      : q.wealthChange < 0
                                        ? "negative"
                                        : "positive",
                                  ),
                                  metric(
                                    "INVESTMENT CONTRIBUTION",
                                    q.wealth ? signed(q.wealth.returns) : "—",
                                    scope
                                      ? "Household view only"
                                      : q.priorReturns === null
                                        ? "Valuation + recorded earnings"
                                        : v6Sign(
                                            money(
                                              q.wealth.returns - q.priorReturns,
                                            ),
                                          ) + " vs prior month",
                                    q.wealth
                                      ? q.wealth.returns < 0
                                        ? "negative"
                                        : "positive"
                                      : "",
                                  ),
                                ),
                                v7Line(
                                  "Trading & valuation change",
                                  v6Sign(q.wealth.valuation),
                                ),
                                v7Line(
                                  "Recorded investment income",
                                  v6Sign(q.wealth.income),
                                ),
                                v7Line(
                                  "Other wealth movements",
                                  v6Sign(q.wealth.other),
                                ),
                                hint18(
                                  "Investment contribution includes earnings that may already appear in net savings.",
                                ),
                              ),
                            },
                          ]
                        : []),
                      ...(q.b
                        ? [
                            {
                              name: "Prior month",
                              content: stack18(
                                axis25BarChart(
                                  ["income", "expense", "savings"].map(
                                    (k, i) => ({
                                      label: ["Income", "Expenses", "Savings"][
                                        i
                                      ],
                                      values: [q.a[k], q.b[k]],
                                    }),
                                  ),
                                  { label: "Monthly review comparison" },
                                ),
                                axis47Legend([
                                  ["var(--accent)", "Selected month"],
                                  ["var(--muted)", "Prior month"],
                                ]),
                              ),
                            },
                          ]
                        : []),
                    ],
                    renderCard: (x, i, current) =>
                      $(
                        "article",
                        {
                          key: x.name,
                          className: "axis32-slide review25",
                          "aria-hidden": i !== current,
                        },
                        x.content,
                      ),
                  }),
                ),
                $(
                  "p",
                  { className: "fine" },
                  q.a.count +
                    " recorded movements · " +
                    (q.b
                      ? "Compared with " + q.prior.from.slice(0, 7)
                      : "Prior-month comparison unavailable") +
                    (q.limited ? " · History begins after month start." : "") +
                    ". Recorded history is not proof of completeness.",
                ),
                q.valuationIssues > 0 &&
                  $(
                    "p",
                    { className: "warning" },
                    "Historical prices may be incomplete or stale; net worth and investment figures are estimates.",
                  ),
              )
            : $(
                "p",
                { className: "fine" },
                "No recorded movements for this completed month and owner. No financial conclusions are generated.",
              ),
          $(
            "div",
            { className: "page-actions" },
            button("Review activity", () => drill(), "text"),
            button(
              "Compare months",
              () =>
                app.setState({
                  analyticsTab: "compare",
                  v7ComparisonMode: "month",
                  v7CompareA: q.key,
                  v7CompareB: q.prior.from.slice(0, 7),
                  analyticsMatchDays: false,
                }),
              "text",
              { disabled: !q.b },
            ),
          ),
        ),
      ),
      !!q.a.count &&
        card(
          "Monthly observations",
          "",
          q.notes.length
            ? observations25(app, q)
            : $("p", { className: "fine" }, "No qualifying observations."),
          !scope &&
            !q.reserve &&
            $(
              "small",
              { className: "fine" },
              "Reserve benchmark unavailable without three preceding fully purpose-classified months.",
            ),
        ),
      !!q.a.count &&
        card(
          "Budget review",
          "Current household limits applied to this month",
          q.budget.configured
            ? reviewBudget25(q, drill)
            : $("small", null, "No positive monthly limits configured."),
          v7Line(
            "Net spending outside tracked limits",
            usd(q.budget.unlimited),
          ),
          scope &&
            $(
              "small",
              { className: "fine" },
              "Owner spending is compared with shared household limits.",
            ),
          button(
            "Open monthly budget",
            () =>
              app.go("budget", {
                budgetPeriod: "month",
                selectedMonth: q.key,
                householdOwner: scope,
              }),
            "text",
          ),
          q.changes.length > 0 &&
            fold(
              "Category spending changes",
              ...q.changes.map((x) =>
                $(
                  "div",
                  { className: "cash-row", key: x.category },
                  button(x.category, () => drill(x.category), "text"),
                  $(
                    "strong",
                    { className: x.delta < 0 ? "positive" : "negative" },
                    v6Sign(x.delta),
                  ),
                ),
              ),
            ),
        ),
      !scope
        ? $(Axis111MonthChecklist, { key: q.key, app, month: q.key })
        : card(
            "Month-end checklist",
            "Household review only",
            button(
              "Open household review",
              () => app.setState({ householdOwner: "" }),
              "secondary",
            ),
          ),
    );
  }
  function axis25ReviewCenter(app) {
    const s = app.state.data,
      z = app.state,
      owner = v6Owner(z),
      r = v7Cached(s, "axis25-review-" + owner, () => ({
        suggestions: v7Cached(s, "axis15-suggestions-" + owner, () =>
          axis15Suggestions(s, z),
        ),
        duplicates: v7Cached(s, "axis15-duplicates-" + owner, () =>
          axis15Duplicates(s, z),
        ),
        recurring: v7Cached(s, "axis14-candidates-" + owner, () =>
          axis14Candidates(s, z),
        ),
        schedules: axis25ScheduleReview(s, z),
        insights: v7Cached(s, "axis22-insights-" + owner, () =>
          axis22Insights(s, z),
        ),
        budget: axis121BudgetSummary(s, z, "month", month()),
        cash: axis14Projection(s, {
          ...z,
          cashflowAccount: "",
          cashflowHorizon: 30,
        }),
      })),
      unmatched = r.schedules.filter((x) => x.status !== "candidate"),
      candidate = r.schedules.filter((x) => x.status === "candidate"),
      over = r.budget.limits.filter((x) => x.limit > 0 && x.spent > x.limit),
      upcoming = r.cash.events.filter((x) => x.date <= dayShift(iso(), 7)),
      status = (x) =>
        x.status === "candidate"
          ? "Possible match"
          : x.status === "ambiguous"
            ? "Multiple candidates"
            : "No matching record";
    const eventRow = (x) =>
      $(
        "div",
        { className: "budget-row", key: x.id + x.date },
        v7Line(x.name, usd(x.amount)),
        $("small", null, x.date + " · " + status(x)),
        x.transactionId
          ? button(
              "Review matching transaction",
              () => {
                const t = app.state.data.transactions.find(
                  (t) => t.id === x.transactionId,
                );
                if (t)
                  app.setState({
                    modal: { kind: "transactionDetail", item: t },
                  });
              },
              "text",
            )
          : button(
              "Review schedule",
              () =>
                app.go("plan", {
                  planTab: "cashflow",
                  flow181: "calendar",
                  cashflowCalendarMonth: x.date.slice(0, 7),
                  cashflowCalendarDay: x.date,
                }),
              "text",
            ),
      );
    return $(
      "div",
      { className: "stack" },
      card(
        "Financial checklist",
        (owner || "All owners") + " · Current recorded-data checks",
        axis49Checklist(app, r, over, upcoming, unmatched),
      ),
      $(
        "div",
        { id: "axis49-scheduled-review" },
        card(
          "Scheduled movement review",
          "Last 30 days · exact amount, same account/direction, within 3 days",
          v7Line("Needs review", String(unmatched.length)),
          v7Line("Possible unique matches", String(candidate.length)),
          ...unmatched.slice(0, 15).map(eventRow),
          unmatched.length > 15 &&
            fold(
              "Other unresolved schedules",
              ...unmatched.slice(15).map(eventRow),
            ),
          fold(
            "Possible matches",
            $(Axis120PaymentReview, { app, s, candidates: candidate }),
            candidate.length > 30 && $("small", null, "First 30 shown."),
          ),
          !r.schedules.length &&
            $(
              "p",
              { className: "fine" },
              "No past occurrences from current active schedules in this window.",
            ),
          $(
            "p",
            { className: "fine" },
            "A candidate is not proof of payment. One transaction may not match multiple occurrences. Current schedule settings are applied retrospectively; edits, paused schedules or changed amounts may affect the results. Nothing is posted or marked paid automatically; unique matches can be explicitly confirmed.",
          ),
        ),
      ),
    );
  }
  function axis22Panel(app) {
    const s = app.state.data,
      z = app.state,
      r = v7Cached(s, "axis22-insights-" + v6Owner(z), () =>
        axis22Insights(s, z),
      ),
      delta = (k) => (r.avg ? v6Sign(money(r.now[k] - r.avg[k])) : "—");
    const drill = (category) =>
      app.go("transactions", {
        ...activityDefaults,
        activityFrom: r.from,
        activityTo: r.to,
        activityOwner: v6Owner(z),
        activityCategory: category,
        activityBudgetNet: true,
      });

    const view = ["mtd", "month"].includes(z.axis46InsightsView)
        ? z.axis46InsightsView
        : "recent",
      selector = tabs181(
        "Insight period",
        [
          ["recent", "Last 30 days"],
          ["mtd", "Month to date"],
          ["month", "Past months"],
        ],
        view,
        (k) => app.setState({ axis46InsightsView: k }),
      );
    if (view !== "recent")
      return $(
        "div",
        { className: "stack" },
        selector,
        view === "mtd" ? axis41ProgressPanel(app) : axis45MonthlyReview(app),
      );
    return $(
      "div",
      { className: "stack" },
      selector,
      card(
        "Financial pulse",
        r.from + " → " + r.to + " · " + (v6Owner(z) || "All owners"),
        $(
          "div",
          { className: "metrics" },
          metric(
            "INCOME",
            usd(r.now.income),
            r.avg ? delta("income") + " vs typical" : "",
          ),
          metric(
            "NET SPENDING",
            usd(r.now.expense),
            r.avg ? delta("expense") + " vs typical" : "",
          ),
          metric(
            "NET SAVINGS",
            usd(r.now.savings),
            r.avg ? delta("savings") + " vs typical" : "",
          ),
          metric(
            "SAVINGS RATE",
            axis12FmtRate(axis12Rate(r.now.income, r.now.savings)),
          ),
        ),
        $(
          "p",
          { className: "fine" },
          "Typical 30 days = average of the preceding 90 days. Today excluded.",
        ),
        axis25BarChart(
          [
            { label: "Income", values: [r.now.income, r.avg?.income] },
            { label: "Net expenses", values: [r.now.expense, r.avg?.expense] },
            { label: "Net savings", values: [r.now.savings, r.avg?.savings] },
          ],
          { label: "Recent versus usual financial activity" },
        ),
        r.avg &&
          axis47Legend([
            ["var(--accent)", "Last 30 days"],
            ["var(--muted)", "Typical 30 days"],
          ]),
        Math.abs(r.detailResidual) > 0.005 &&
          $(
            "p",
            { className: "fine" },
            "Category details differ from summary net spending by " +
              usd(r.detailResidual) +
              ". Review Database health → Report consistency. Existing summary definitions remain unchanged.",
          ),
        !r.avg &&
          $(
            "p",
            { className: "fine" },
            "Not enough recorded history across all three baseline windows for a comparison.",
          ),
      ),
      card(
        "What changed?",
        "Net spending vs typical 30 days",
        r.ready
          ? r.changes.length
            ? $(
                "div",
                { className: "stack" },
                axis47Legend([
                  ["var(--positive)", "Spent less"],
                  ["var(--danger)", "Spent more"],
                ]),
                $(
                  "small",
                  { className: "fine" },
                  "Last 30 days / typical 30 days · tap a category to inspect",
                ),
                axis47Changes(r.changes.slice(0, 5), drill, r.changes),
                r.changes.length > 5 &&
                  fold(
                    "More categories (" + (r.changes.length - 5) + ")",
                    axis47Changes(r.changes.slice(5), drill, r.changes),
                  ),
              )
            : $("p", { className: "fine" }, "No net category changes.")
          : $(
              "p",
              { className: "fine" },
              "Comparison unavailable for this scope.",
            ),
      ),
      card(
        "Spending concentration",
        "Largest positive net expense categories",
        r.top.length
          ? axis47Spending(s, r, drill, () =>
              app.go("transactions", {
                ...activityDefaults,
                activityFrom: r.from,
                activityTo: r.to,
                activityOwner: v6Owner(z),
                activityBudgetNet: true,
              }),
            )
          : $(
              "p",
              { className: "fine" },
              "No positive net category expenses in the period.",
            ),
        $(
          "small",
          { className: "fine" },
          "Shares exclude categories with net refunds. Tap a segment or category to inspect it.",
        ),
      ),
      card(
        "Unusual expenses",
        "Larger than typical purchases",
        r.unusual.length
          ? $(Axis47ExpenseCarousel, {
              key: r.from + "|" + r.to + "|" + v6Owner(z),
              rows: r.unusual,
              app,
            })
          : $(
              "p",
              { className: "fine" },
              "No qualifying unusually large expenses; limited samples may hide changes.",
            ),
        fold(
          "How expenses are flagged",
          $(
            "p",
            { className: "fine" },
            "Gross expenses at least twice the prior 90-day category/subcategory median and at least $50 higher, with 5 or more prior observations. These are not fraud alerts.",
          ),
        ),
      ),
      fold(
        "How to use insights",
        $(
          "p",
          { className: "fine" },
          "These are recorded-data observations, not proof that the ledger is complete or predictions. No automatic transactions, external AI requests or new stored data. Use Trends for custom dates or Compare for two calendar periods.",
        ),
      ),
    );
  }
  function trendBars47(model, kind, choose) {
    const { rows, index, custom, unit } = model,
      n = custom
        ? rows.length
        : Math.min(
            rows.length,
            unit === "month" ? 6 : unit === "quarter" ? 4 : 5,
          );
    const start = custom
        ? 0
        : Math.min(rows.length - n, Math.max(0, index - Math.floor(n / 2))),
      view = rows.slice(start, start + n);
    const values = view.map((r) => r[kind]),
      hi = Math.max(...values, 0),
      lo = Math.min(...values, 0),
      scale = 96 / (hi - lo || 1),
      zero = hi * scale + 8;
    const short = (r) =>
      unit === "month"
        ? fmt181(r.from, { month: "short" })
        : unit === "quarter"
          ? r.key.slice(-2)
          : r.key;
    return $(
      "div",
      { className: "trendPlot47" },
      $(
        "div",
        { className: "trendRow47" },
        $("b", null, trendMetrics47.find(([k]) => k === kind)[1]),
        $(
          "small",
          null,
          custom
            ? "Monthly history"
            : trendLabel47(view[0]) +
                (n > 1 ? " – " + trendLabel47(view.at(-1)) : ""),
        ),
      ),
      $(
        "div",
        { className: "trendStrip47" },
        $(
          "div",
          {
            className: "trendBars47",
            role: "group",
            "aria-label": "Chart periods",
            style: {
              gridTemplateColumns: "repeat(" + n + ",minmax(0,1fr))",
              minWidth: n * 43 + "px",
              "--zero47": zero + "px",
            },
          },
          ...view.map((r, i) => {
            const value = values[i],
              label =
                trendLabel47(r) +
                (r.partial ? " · partial" : "") +
                " · " +
                (value === null
                  ? "Rate unavailable"
                  : trendValue47(kind, value));
            return $(
              "button",
              {
                type: "button",
                key: r.key,
                "aria-label": label,
                title: label,
                "aria-pressed": index === start + i,
                onClick: () => choose(r),
              },
              value === null
                ? $("b", null, "—")
                : $("i", {
                    style: {
                      top: zero - Math.max(0, value) * scale,
                      height: Math.max(2, Math.abs(value) * scale),
                    },
                  }),
              $(
                "span",
                null,
                short(r) + (r.partial ? "*" : ""),
                custom && $("small", null, r.key.slice(0, 4)),
              ),
            );
          }),
        ),
      ),
      $(
        "small",
        { className: "fine" },
        custom
          ? "Tap a bar to open that month."
          : "Tap a total to chart it or a bar to change period.",
        view.some((r) => r.partial) ? " * Partial period." : "",
        values.includes(null) ? " — No positive income." : "",
      ),
    );
  }
  function trendDates47(app, mode, today, applied) {
    const z = app.state;
    return $(
      "div",
      { className: "stack" },
      tabs181(
        "Trend period",
        [
          ["month", "Month"],
          ["quarter", "Quarter"],
          ["year", "Year"],
          ["custom", "Custom"],
        ],
        mode,
        (k) => app.setState({ analyticsFrequency: k, analyticsError47: "" }),
      ),
      mode === "custom" &&
        $(
          "form",
          {
            key: JSON.stringify([
              z.analyticsFrom,
              z.analyticsTo,
              z.analyticsReset47,
            ]),
            className: "stack",
            onSubmit: (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget),
                a = data.get("from"),
                b = data.get("to");
              if (!validPostingDate(a) || !validPostingDate(b) || a > b)
                return app.setState({
                  analyticsError47:
                    "Choose a valid range. The last applied dates are still shown.",
                });
              app.setState({
                analyticsFrom: a,
                analyticsTo: b,
                analyticsAnchor: b,
                analyticsError47: "",
              });
            },
          },
          $(
            "div",
            { className: "filter-grid" },
            ...["from", "to"].map((k) =>
              $(
                "label",
                { className: "field", key: k },
                $("span", null, k === "from" ? "From" : "To"),
                $("input", {
                  name: k,
                  type: "date",
                  required: true,
                  max: today,
                  defaultValue:
                    k === "from"
                      ? z.analyticsFrom ||
                        applied?.from ||
                        today.slice(0, 7) + "-01"
                      : z.analyticsTo || today,
                }),
              ),
            ),
          ),
          $(
            "div",
            { className: "trendActions47" },
            $(
              "button",
              { type: "submit", className: "btn primary" },
              "Apply dates",
            ),
            button(
              "All time",
              () =>
                app.setState({
                  analyticsFrom: "",
                  analyticsTo: "",
                  analyticsAnchor: today,
                  analyticsError47: "",
                  analyticsReset47: (z.analyticsReset47 || 0) + 1,
                }),
              "text",
            ),
          ),
          z.analyticsError47 &&
            $("small", { role: "alert" }, z.analyticsError47),
        ),
    );
  }
  return {
    helpers: { axis12AttributionCard, axis111MonthlyReport },
    enumerable: [
      "categoryDistribution",
      "expenseTimeline",
      "analytics",
      "review",
    ],
    methods: {
      categoryDistribution: function (s, ts, kind, range) {
        if (!v82Hierarchy(s))
          return this.basicCategoryDistribution(s, ts, kind, range);
        const groups = v82CategoryTotals(s, ts, kind);
        return card(
          kind === "income" ? "Income breakdown" : "Spending breakdown",
          kind === "income" ? "Classified income" : "Net of reimbursements",
          categoryRing(groups, kind),
          v82Rows(this, groups, kind, range),
        );
      },
      expenseTimeline: function (s, ts, from, to, owner) {
        if (!v82Hierarchy(s))
          return this.basicExpenseTimeline(s, ts, from, to, owner);
        const h = v82Hierarchy(s),
          z = this.state,
          cat = Object.keys(h.expense).includes(z.v82TimelineCategory)
            ? z.v82TimelineCategory
            : "",
          sub =
            cat &&
            (z.v82TimelineSub === "" ||
              v82SubOptions(s, cat).includes(z.v82TimelineSub))
              ? z.v82TimelineSub
              : null,
          rows = monthlyExpenseHistory(s, ts, from, to),
          byMonth = new Map();
        for (const t of ts) {
          const k = t.date.slice(0, 7);
          if (!byMonth.has(k)) byMonth.set(k, []);
          byMonth.get(k).push(t);
        }
        const values = rows.map((r) => {
          if (!cat) return r.total;
          const g = v82CategoryTotals(
            s,
            byMonth.get(r.month) || [],
            "expense",
          ).find((g) => g.name === cat);
          return sub == null
            ? g?.value || 0
            : g?.rows.find((x) => x.key === sub)?.value || 0;
        });
        const stats = F6.monthStats(
          rows.map((r, i) => ({
            ...r,
            total: values[i],
            partial:
              r.from !== r.month + "-01" ||
              r.to !==
                new Date(
                  Date.UTC(+r.month.slice(0, 4), +r.month.slice(5, 7), 0),
                )
                  .toISOString()
                  .slice(0, 10),
          })),
          z.v6CompleteOnly !== false,
        );
        return card(
          "Monthly expense timeline",
          "Net expenses per calendar month",
          $(
            "div",
            { className: "filter-grid" },
            $(
              "label",
              { className: "field" },
              $("span", null, "Category"),
              $(
                "select",
                {
                  value: cat,
                  onChange: (e) =>
                    this.setState({
                      v82TimelineCategory: e.target.value,
                      v82TimelineSub: null,
                    }),
                },
                $("option", { value: "" }, "All expenses"),
                ...Object.keys(h.expense).map((c) =>
                  $("option", { key: c, value: c }, c),
                ),
              ),
            ),
            cat &&
              $(
                "label",
                { className: "field" },
                $("span", null, "Subcategory"),
                $(
                  "select",
                  {
                    value: sub == null ? "__all" : sub,
                    onChange: (e) =>
                      this.setState({
                        v82TimelineSub:
                          e.target.value === "__all" ? null : e.target.value,
                      }),
                  },
                  $("option", { value: "__all" }, "All subcategories"),
                  $("option", { value: "" }, "Unspecified"),
                  ...v82SubOptions(s, cat).map((c) =>
                    $("option", { key: c, value: c }, c),
                  ),
                ),
              ),
          ),
          rows.length
            ? $(
                "div",
                { className: "stack" },
                $(
                  "div",
                  { className: "metrics" },
                  metric(
                    "NET SPENDING",
                    usd(values.reduce((a, b) => a + b, 0)),
                  ),
                  metric(
                    "MONTHLY AVERAGE",
                    stats.average === null ? "—" : usd(stats.average),
                    stats.count + " included months",
                  ),
                ),
                $(
                  "div",
                  { className: "chart-frame", key: cat + "|" + sub },
                  $(ValueChart, {
                    values,
                    dates: rows.map((r) => r.month),
                    labels: rows.map((r) => r.month),
                    onInspect: (i) =>
                      cat
                        ? v82Drill(
                            this,
                            "expense",
                            {
                              activityFrom: rows[i].from,
                              activityTo: rows[i].to,
                              activityOwner: owner,
                            },
                            cat,
                            sub,
                          )
                        : this.go("transactions", {
                            ...activityDefaults,
                            activityFrom: rows[i].from,
                            activityTo: rows[i].to,
                            activityOwner: owner,
                            activityExpenseNet: true,
                          }),
                  }),
                ),
                $(
                  "label",
                  { className: "check-label" },
                  $("input", {
                    type: "checkbox",
                    checked: z.v6CompleteOnly !== false,
                    onChange: (e) =>
                      this.setState({ v6CompleteOnly: e.target.checked }),
                  }),
                  "Exclude partial months from average",
                ),
                values.length > 1 &&
                  $(
                    "div",
                    { className: "cash-row" },
                    $(
                      "small",
                      null,
                      "Latest vs previous month (may be partial)",
                    ),
                    $("b", null, v6Sign(values.at(-1) - values.at(-2))),
                  ),
                button("Download monthly values (CSV)", () =>
                  downloadReport(
                    ["Month", "Net expenses"],
                    rows.map((r, i) => [r.month, values[i].toFixed(2)]),
                    "axis-monthly-expenses",
                  ),
                ),
              )
            : $("p", { className: "empty" }, "No months in this date range."),
        );
      },
      analytics: function () {
        const s = this.state.data,
          z = this.state,
          tabs = [
            ["insights", "Insights"],
            ["trends", "Trends"],
            ...(v90Hierarchy(s) ? [["spending", "Travel"]] : []),
            ["compare", "Compare"],
            ["tax", "Tax"],
          ],
          active =
            z.analyticsTab === "wealth"
              ? "wealth"
              : tabs.some((t) => t[0] === z.analyticsTab)
                ? z.analyticsTab
                : "insights";
        return $(
          "div",
          { className: "stack" },
          tabs181("Report section", tabs, active, (k) =>
            this.setState({ analyticsTab: k }),
          ),
          active === "wealth"
            ? axisWealthReport(this)
            : active === "insights"
              ? axis22Panel(this)
              : active === "spending"
                ? axis48Travel(this)
                : active === "compare"
                  ? axis12CompareReport(this)
                  : active === "tax"
                    ? $(Axis140TaxCenter, { key: "tax-center", app: this, s })
                    : axis12TrendReport(this),
        );
      },
      review: function () {
        const tab = ["suggestions", "alerts", "center"].includes(
          this.state.autoTab,
        )
          ? this.state.autoTab
          : "balance";
        return $(
          "div",
          { className: "stack" },
          tabs181(
            "Reconciliation tools",
            [
              ["balance", "Reconcile"],
              ["suggestions", "Suggestions"],
              ["alerts", "Alerts"],
              ["center", "Checklist"],
            ],
            tab,
            (k) => this.setState({ autoTab: k }),
          ),
          tab === "suggestions"
            ? axis15SuggestionsPanel(this)
            : tab === "alerts"
              ? axis15Alerts(this)
              : tab === "center"
                ? axis25ReviewCenter(this)
                : this.statementReview(),
        );
      },
      basicCategoryDistribution(s, ts, kind, range) {
        const items = categoryItems(s, ts, kind),
          simple = this.state.categoryPresentation !== "detail",
          groups = groupCategoryItems(items, kind),
          rows = simple ? groups : items,
          link = (x, group) =>
            button(
              "View transactions",
              () =>
                this.go("transactions", {
                  ...activityDefaults,
                  ...range,
                  activityCategory: x.name,
                  activityGroupKind: group ? kind : "",
                  activityIncomeDetail: !group && kind === "income",
                  activityBudgetNet: kind === "expense",
                }),
              "text",
              { "aria-label": "View transactions for " + x.name },
            );
        return card(
          kind === "income" ? "Income breakdown" : "Spending breakdown",
          kind === "income"
            ? "Classified income only."
            : "Net spending after reimbursements.",
          this.categoryMode(),
          categoryRing(rows, kind),
          $(
            "div",
            { className: "category-list" },
            ...rows
              .filter((x) =>
                simple ? x.rows.length : Math.abs(x.value) > 1e-9,
              )
              .map((x) =>
                simple
                  ? $(
                      "details",
                      { className: "category-group-row", key: x.name },
                      $(
                        "summary",
                        null,
                        this.categoryLine(x),
                        $(
                          "span",
                          {
                            className: "category-chevron",
                            "aria-hidden": true,
                          },
                          "›",
                        ),
                      ),
                      $(
                        "div",
                        { className: "category-children" },
                        link(x, true),
                        ...x.rows.map((y) =>
                          $(
                            "div",
                            { className: "category-sub-row", key: y.name },
                            this.categoryLine(y),
                            link(y, false),
                          ),
                        ),
                      ),
                    )
                  : $(
                      "div",
                      { className: "category-sub-row", key: x.name },
                      this.categoryLine(x),
                      link(x, false),
                    ),
              ),
          ),
        );
      },
      basicExpenseTimeline(s, ts, from, to, owner) {
        const z = this.state,
          group = z.expenseTimelineGroup || "",
          allItems = categoryItems(s, ts, "expense", true),
          subOptions = allItems
            .filter((x) => !group || categoryGroup(x.name, "expense") === group)
            .sort((a, b) => a.name.localeCompare(b.name)),
          sub = subOptions.some((x) => x.name === z.expenseTimelineSub)
            ? z.expenseTimelineSub
            : "",
          label = sub || group || "All expenses";
        let rows;
        try {
          rows = monthlyExpenseHistory(s, ts, from, to);
        } catch (e) {
          return card(
            "Monthly expense timeline",
            "",
            $("p", { className: "fine" }, e.message),
          );
        }
        const values = rows.map((r) => monthlyExpenseValue(r, group, sub)),
          dates = rows.map((r) =>
            new Intl.DateTimeFormat("en-US", {
              month: "short",
              year: "numeric",
              timeZone: "UTC",
            }).format(new Date(r.month + "-01T00:00:00Z")),
          ),
          total = money(values.reduce((a, b) => a + b, 0)),
          selectedStats = F6.monthStats(
            rows.map((r, i) => ({
              ...r,
              total: values[i],
              partial:
                r.from !== r.month + "-01" ||
                r.to !==
                  new Date(
                    Date.UTC(+r.month.slice(0, 4), +r.month.slice(5, 7), 0),
                  )
                    .toISOString()
                    .slice(0, 10),
            })),
            z.v6CompleteOnly !== false,
          ),
          avg = selectedStats.average,
          go = (r) =>
            this.go("transactions", {
              ...activityDefaults,
              activityFrom: r.from,
              activityTo: r.to,
              activityOwner: owner,
              activityCategory: sub || group,
              activityGroupKind: group && !sub ? "expense" : "",
              activityBudgetNet: !!sub,
              activityExpenseNet: !sub && !group,
            });
        return card(
          "Monthly expense timeline",
          "Net expenses per calendar month, not cumulative. Uses Analytics date and owner filters.",
          $(
            "div",
            { className: "filter-grid" },
            $(
              "label",
              { className: "field" },
              $("span", null, "Category"),
              $(
                "select",
                {
                  value: group,
                  onChange: (e) =>
                    this.setState({
                      expenseTimelineGroup: e.target.value,
                      expenseTimelineSub: "",
                    }),
                },
                $("option", { value: "" }, "All expenses"),
                expenseGroups.map((g) =>
                  $("option", { key: g[0], value: g[0] }, g[0]),
                ),
              ),
            ),
            $(
              "label",
              { className: "field" },
              $("span", null, "Subcategory"),
              $(
                "select",
                {
                  value: sub,
                  onChange: (e) =>
                    this.setState({ expenseTimelineSub: e.target.value }),
                },
                $("option", { value: "" }, "All subcategories"),
                subOptions.map((x) =>
                  $("option", { key: x.name, value: x.name }, x.name),
                ),
              ),
            ),
          ),
          rows.length
            ? $(
                "div",
                { className: "stack" },
                $(
                  "div",
                  { className: "metrics" },
                  metric("NET SPENDING", usd(total), label),
                  metric(
                    "MONTHLY AVERAGE",
                    avg === null ? "—" : usd(avg),
                    selectedStats.count + " included months",
                  ),
                ),
                $(
                  "div",
                  {
                    key: JSON.stringify([label, from, to, owner, dates]),
                    className: "chart-frame",
                  },
                  $(ValueChart, {
                    values,
                    dates,
                    labels: dates,
                    onInspect: (i) => go(rows[i]),
                  }),
                ),
                $(
                  "p",
                  { className: "fine" },
                  "Tap or slide to inspect each month. Partial months are shown.",
                ),
                $(
                  "label",
                  { className: "check-label" },
                  $("input", {
                    type: "checkbox",
                    checked: z.v6CompleteOnly !== false,
                    onChange: (e) =>
                      this.setState({ v6CompleteOnly: e.target.checked }),
                  }),
                  "Exclude partial months from average",
                ),
                rows.length > 1 &&
                  $(
                    "div",
                    { className: "cash-row" },
                    $(
                      "small",
                      null,
                      "Latest vs previous month (may be partial)",
                    ),
                    $("b", null, v6Sign(values.at(-1) - values.at(-2))),
                  ),
                $(
                  "div",
                  { className: "page-actions" },
                  button("Download monthly values (CSV)", () =>
                    downloadReport(
                      ["Month", "Net expenses"],
                      rows.map((r, i) => [r.month, values[i].toFixed(2)]),
                      "axis-monthly-expenses",
                    ),
                  ),
                  button("Download category comparison (CSV)", () =>
                    downloadReport(
                      [
                        "Month",
                        ...(group
                          ? subOptions.map((x) => x.name)
                          : expenseGroups.map((g) => g[0])),
                      ],
                      rows.map((r) => [
                        r.month,
                        ...(group
                          ? subOptions.map((x) =>
                              monthlyExpenseValue(r, group, x.name),
                            )
                          : expenseGroups.map((g) =>
                              monthlyExpenseValue(r, g[0], ""),
                            )
                        ).map((v) => v.toFixed(2)),
                      ]),
                      "axis-monthly-category-comparison",
                    ),
                  ),
                ),
              )
            : $("p", { className: "empty" }, "No months in this date range."),
        );
      },
    },
  };
};
