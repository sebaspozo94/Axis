"use strict";
module.exports = function createInsights({
  $,
  R,
  accountOwner,
  axis111MonthShift,
  axis111Tasks,
  axis130Example,
  axis130Projection,
  axis140TaxComparison,
  axis140TaxKinds,
  axis140TaxScope,
  axis140TaxYear,
  axis25BarChart,
  axis80Memo,
  axisMoney,
  button,
  card,
  fmt181,
  iso,
  metric,
  money,
  pair,
  sub,
  usd,
  v6Row,
  v6Sign,
  v7Line,
}) {
  class TrendDetail47 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { expanded: false };
    }
    render() {
      return $(
        "details",
        {
          className: "collapse",
          onToggle: (e) => this.setState({ expanded: e.currentTarget.open }),
        },
        $("summary", null, this.props.title),
        this.state.expanded &&
          $("div", { className: "stack" }, this.props.content()),
      );
    }
  }
  class Axis130Independence extends R.Component {
    constructor(p) {
      super(p);
      this.state = { ...axis130Example, advanced: false, recorded: false };
    }
    render() {
      const { app, s, z } = this.props,
        {
          start,
          monthly,
          spending,
          rate,
          inflation,
          years,
          advanced,
          recorded,
        } = this.state;
      const change = (key, value) => this.setState({ [key]: value }),
        numInput = (label, key, value, max, min = 0) =>
          $(
            "label",
            { className: "field axis130-field" },
            $("span", null, label),
            $("input", {
              type: "number",
              inputMode: "decimal",
              min,
              max,
              step: 0.01,
              value,
              onChange: (e) =>
                change(
                  key,
                  e.target.value === "" ? "" : Number(e.target.value),
                ),
            }),
          ),
        range = (label, key, value, min, max, step, unit) =>
          $(
            "label",
            { className: "axis130-range" },
            $(
              "span",
              { className: "axis130-range-heading" },
              $("span", null, label),
              $("strong", null, String(value) + unit),
            ),
            $("input", {
              type: "range",
              min,
              max,
              step,
              value,
              "aria-label": label,
              onChange: (e) => change(key, Number(e.target.value)),
            }),
            $(
              "span",
              { className: "axis130-range-limits" },
              $("small", null, min + unit),
              $("small", null, max + unit),
            ),
          );
      let result = null,
        error = "";
      try {
        result = axis130Projection(
          start,
          monthly,
          spending,
          rate,
          inflation,
          years,
        );
      } catch (e) {
        error = e.message;
      }
      return $(
        "div",
        { className: "stack axis130" },
        card(
          "Financial independence projection",
          "Hypothetical assumptions · today’s dollars",
          $(
            "div",
            { className: "axis130-inputs" },
            numInput("Initial investments ($)", "start", start, 1e12),
            numInput("Monthly contribution ($)", "monthly", monthly, 1e8),
            numInput(
              "Desired monthly spending in today’s dollars ($)",
              "spending",
              spending,
              1e8,
              0.01,
            ),
          ),
          $(
            "div",
            { className: "axis130-sliders" },
            range("Annual return (%)", "rate", rate, 0, 12, 0.5, "%"),
            range(
              "Annual inflation (%)",
              "inflation",
              inflation,
              0,
              6,
              0.5,
              "%",
            ),
            range(
              "Investment horizon (years)",
              "years",
              years,
              5,
              40,
              1,
              " years",
            ),
          ),
          error
            ? $("p", { className: "negative", role: "alert" }, error)
            : $(
                "div",
                { className: "axis130-results", "aria-live": "polite" },
                $(
                  "div",
                  { className: "axis130-hero" },
                  $("small", null, "Projected investment value"),
                  $(
                    "strong",
                    { "data-testid": "fi-nominal" },
                    usd(result.nominal),
                  ),
                  $("small", null, "In " + years + " years · nominal dollars"),
                ),
                axis25BarChart(
                  [
                    {
                      label: "Nominal",
                      values: [result.nominal],
                      colors: ["var(--accent)"],
                    },
                    {
                      label: "Inflation-adjusted",
                      values: [result.real],
                      colors: ["var(--positive)"],
                    },
                    {
                      label: "FI target (real)",
                      values: [result.target],
                      colors: ["var(--muted)"],
                    },
                  ],
                  {
                    label: "Projected investment value comparison",
                    format: axisMoney,
                  },
                ),
                $(
                  "div",
                  { className: "axis130-summary" },
                  $(
                    "div",
                    { className: "axis130-result-box" },
                    $("span", null, "Value in today’s dollars"),
                    $("strong", { "data-testid": "fi-real" }, usd(result.real)),
                  ),
                  $(
                    "div",
                    { className: "axis130-result-box" },
                    $("span", null, "FI target at 4% withdrawal"),
                    $(
                      "strong",
                      { "data-testid": "fi-target" },
                      usd(result.target),
                    ),
                  ),
                ),
                $(
                  "div",
                  { className: "axis130-target" },
                  $(
                    "div",
                    { className: "cash-row" },
                    $("b", null, "Target achieved"),
                    $(
                      "strong",
                      { "data-testid": "fi-coverage" },
                      result.coverage.toFixed(1) + "%",
                    ),
                  ),
                  $(
                    "div",
                    {
                      className: "axis130-progress",
                      role: "progressbar",
                      "aria-label": "Target achieved",
                      "aria-valuemin": 0,
                      "aria-valuemax": 100,
                      "aria-valuenow": Math.min(100, result.coverage),
                      "aria-valuetext":
                        result.coverage.toFixed(1) + "% of target",
                    },
                    $("div", {
                      style: { width: Math.min(100, result.coverage) + "%" },
                    }),
                  ),
                  $(
                    "small",
                    null,
                    result.coverage >= 100
                      ? "Projected value meets or exceeds the illustrative target."
                      : "Projected shortfall: " +
                          usd(Math.max(0, result.target - result.real)),
                  ),
                ),
              ),
          $(
            "p",
            { className: "fine" },
            "Hypothetical constant annual effective returns, monthly compounding and end-of-month contributions. Contributions are fixed nominal dollars. Excludes taxes, fees and volatility. The 4% withdrawal rate is an illustrative assumption, not a guarantee. Only inflation-adjusted value is compared with the real target.",
          ),
          $(
            "div",
            { className: "page-actions" },
            button(
              "Reset assumptions",
              () => this.setState({ ...axis130Example }),
              "text",
            ),
          ),
        ),
      );
    }
  }
  class Axis50Changes extends R.Component {
    constructor(p) {
      super(p);
      this.state = { selected: "" };
    }
    render() {
      const { rows, drill, all, periodText } = this.props,
        scale = Math.max(1, ...all.map((x) => Math.abs(x.delta))),
        sel = rows.find((x) => x.category === this.state.selected);
      return $(
        "div",
        { className: "axis47-changes" },
        ...rows.map((x) =>
          $(
            "button",
            {
              type: "button",
              key: x.category,
              className:
                "axis47-change" +
                (sel?.category === x.category ? " axis50-selected" : ""),
              onClick: () =>
                this.setState({
                  selected: sel?.category === x.category ? "" : x.category,
                }),
              "aria-pressed": sel?.category === x.category,
              "aria-label":
                "Inspect " +
                x.category +
                " " +
                v6Sign(x.delta) +
                "; " +
                periodText +
                ": " +
                usd(x.actual) +
                " / " +
                usd(x.typical),
            },
            $(
              "span",
              { className: "axis47-change-head" },
              $("b", null, x.category),
              $(
                "b",
                { className: x.delta > 0 ? "negative" : "positive" },
                v6Sign(x.delta),
              ),
              $(
                "span",
                { "aria-hidden": true },
                sel?.category === x.category ? "✓" : "",
              ),
            ),
            $(
              "span",
              { className: "axis47-tornado", "aria-hidden": true },
              $(
                "span",
                { className: "axis47-half axis47-left" },
                x.delta < 0 &&
                  $("i", {
                    style: {
                      width: (Math.abs(x.delta) / scale) * 100 + "%",
                      background: "var(--positive)",
                    },
                  }),
              ),
              $(
                "span",
                { className: "axis47-half" },
                x.delta > 0 &&
                  $("i", {
                    style: {
                      width: (x.delta / scale) * 100 + "%",
                      background: "var(--danger)",
                    },
                  }),
              ),
            ),
            $(
              "small",
              null,
              usd(x.actual) +
                " / " +
                usd(x.typical) +
                (x.percent === null
                  ? ""
                  : " · " +
                    (x.percent > 0 ? "+" : "") +
                    x.percent.toFixed(0) +
                    "%"),
            ),
          ),
        ),
        sel &&
          $(
            "div",
            { className: "axis50-readout", "aria-live": "polite" },
            $("b", null, sel.category),
            button("View transactions", () => drill(sel.category), "text", {
              "aria-label": "View " + sel.category + " transactions",
            }),
          ),
      );
    }
  }
  class Axis111MonthChecklist extends R.Component {
    constructor(p) {
      super(p);
      this.state = {
        rows: {},
        ready: false,
        busy: false,
        pendingTask: null,
        error: "",
      };
    }
    componentDidMount() {
      this.live = true;
      this.load();
    }
    componentWillUnmount() {
      this.live = false;
    }
    async load() {
      try {
        const rows = await window.FolioVault.monthlyChecklist();
        if (this.live) this.setState({ rows, ready: true, error: "" });
      } catch (e) {
        if (this.live)
          this.setState({ error: "Checklist unavailable: " + e.message });
      }
    }
    async change(task, checked) {
      if (this.pending || !this.state.ready) return;
      this.pending = true;
      this.setState({
        busy: true,
        pendingTask: { id: task, checked },
        error: "",
      });
      try {
        const rows = await window.FolioVault.changeMonthlyChecklist({
          month: this.props.month,
          task,
          checked,
        });
        if (this.live) this.setState({ rows, busy: false, pendingTask: null });
      } catch (e) {
        if (this.live)
          this.setState({ busy: false, pendingTask: null, error: e.message });
      } finally {
        this.pending = false;
      }
    }
    render() {
      const { app, month } = this.props,
        { rows, ready, busy, pendingTask, error } = this.state,
        done = rows[month] || [],
        next = axis111MonthShift(month, 1);
      return card(
        "Month-end checklist",
        "Manual review progress",
        $(
          "div",
          { className: "cash-row" },
          $(
            "b",
            null,
            ready
              ? done.length + " / " + axis111Tasks.length + " completed"
              : "Loading checklist…",
          ),
          ready &&
            done.length === axis111Tasks.length &&
            $("span", { className: "positive" }, "Review complete"),
        ),
        $(
          "div",
          {
            className: "bar-track",
            role: "progressbar",
            "aria-label": "Month-end checklist completion",
            "aria-valuemin": 0,
            "aria-valuemax": 5,
            "aria-valuenow": done.length,
          },
          $("div", {
            className: "bar-fill",
            style: {
              width: (done.length / 5) * 100 + "%",
              background: "var(--positive)",
            },
          }),
        ),
        ...axis111Tasks.map(([id, label, page, extra]) =>
          $(
            "div",
            { className: "axis111-check-row", key: id },
            $(
              "label",
              null,
              $("input", {
                type: "checkbox",
                checked:
                  pendingTask?.id === id
                    ? pendingTask.checked
                    : done.includes(id),
                disabled: !ready || busy,
                onChange: (e) => this.change(id, e.target.checked),
              }),
              $("span", null, label),
            ),
            button(
              "Open ›",
              () =>
                app.go(page, {
                  householdOwner: "",
                  ...extra,
                  ...(id === "budget"
                    ? { budgetPeriod: "month", selectedMonth: month }
                    : id === "plan"
                      ? {
                          flow181: "calendar",
                          cashflowCalendarMonth: next,
                          cashflowCalendarDay: next + "-01",
                        }
                      : {}),
                }),
              "text",
              { "aria-label": "Open " + label },
            ),
          ),
        ),
        busy &&
          $(
            "small",
            { role: "status", className: "fine" },
            "Saving checklist…",
          ),
        error && $("p", { className: "negative", role: "alert" }, error),
        !ready && error && button("Retry", () => this.load(), "secondary"),
        $(
          "p",
          { className: "fine" },
          "Checking an item records that you reviewed it; it does not verify, post, reconcile or change any financial record. Progress is encrypted on this device only, separate from the ledger, and is not synced or backed up.",
        ),
      );
    }
  }
  class Axis140TaxCenter extends R.Component {
    constructor(p) {
      super(p);
      this.state = {
        year: Number(iso().slice(0, 4)),
        owner: "",
        account: "",
        documents: {},
        details: false,
        showIncome: false,
        showSales: false,
      };
    }
    change(extra) {
      this.setState({
        ...extra,
        documents: {},
        details: false,
        showIncome: false,
        showSales: false,
      });
    }
    render() {
      const { s, app } = this.props,
        { year, owner, account, documents, details, showIncome, showSales } =
          this.state,
        years = [
          ...new Set([
            Number(iso().slice(0, 4)),
            ...s.transactions
              .filter((t) => t.type !== "price" && t.date <= iso())
              .map((t) => Number(t.date.slice(0, 4)))
              .filter((y) => y >= 1900),
          ]),
        ].sort((a, b) => b - a),
        r = axis80Memo(s, ["tax-year", year, iso()], () =>
          axis140TaxYear(s, year),
        ),
        owners = [...new Set(r.accounts.map(accountOwner))].sort(),
        accounts = r.accounts.filter(
          (a) => !owner || accountOwner(a) === owner,
        ),
        scope = axis140TaxScope(r, owner, account),
        names = new Map(r.accounts.map((a) => [a.id, a.name])),
        selected = accounts.find((a) => a.id === account),
        metrics = [
          ...axis140TaxKinds.map(([key, label]) => ({
            key,
            label,
            value: scope.earnings[key],
          })),
          {
            key: "gain",
            label: "Realized gain / loss (ledger)",
            value: scope.gain,
          },
        ],
        scopeLabel = selected ? selected.name : owner || "All recorded owners";
      const row = (label, value) => v7Line(label, usd(value)),
        open = (t) => {
          const x = s.transactions.find((x) => x.id === t.id);
          if (x)
            app.setState({ modal: { kind: "transactionDetail", item: x } });
        };
      const choose = (label, value, options, fn) =>
        $(
          "label",
          { className: "field" },
          $("span", null, label),
          $(
            "select",
            { "aria-label": label, value, onChange: (e) => fn(e.target.value) },
            ...options.map((o) =>
              $("option", { key: String(o.value), value: o.value }, o.label),
            ),
          ),
        );
      return $(
        "div",
        { className: "stack axis140-tax" },
        card(
          "Tax center",
          r.year + " · Recorded investment activity in USD",
          $(
            "div",
            { className: "axis140-tax-filters" },
            choose(
              "Tax year",
              year,
              years.map((y) => ({ value: y, label: String(y) })),
              (v) => this.change({ year: Number(v) }),
            ),
            choose(
              "Recorded owner",
              owner,
              [
                { value: "", label: "All owners" },
                ...owners.map((o) => ({ value: o, label: o })),
              ],
              (v) => this.change({ owner: v, account: "" }),
            ),
            choose(
              "Account",
              account,
              [
                { value: "", label: "All accounts" },
                ...accounts.map((a) => ({
                  value: a.id,
                  label: a.name + " · " + a.type,
                })),
              ],
              (v) => this.change({ account: v }),
            ),
          ),
          $(
            "small",
            { className: "fine" },
            scopeLabel + " · " + r.from + " to " + r.to,
          ),
          $(
            "div",
            { className: "axis140-tax-metrics" },
            metric(
              "RECORDED INVESTMENT INCOME",
              usd(scope.total),
              "Interest, dividends & rewards",
            ),
            metric(
              "REALIZED GAIN / LOSS",
              v6Sign(scope.gain),
              "Recorded average-cost disposals",
              "" +
                (scope.gain < 0
                  ? "negative"
                  : scope.gain > 0
                    ? "positive"
                    : ""),
            ),
          ),
          ...axis140TaxKinds.map(([k, label]) => row(label, scope.earnings[k])),
          $(
            "p",
            { className: "fine" },
            "Amounts are recorded ledger activity, not taxable amounts. Current account ownership and type are used; retirement and other special accounts require separate review. Reinvested earnings are counted as income once.",
          ),
          ...r.warnings.map((w, i) =>
            $("p", { className: "warning", key: i }, w),
          ),
          scope.uncertain > 0 &&
            $(
              "p",
              { className: "warning" },
              scope.uncertain +
                " income record(s) have uncertain source attribution or an unspecified investment-income kind. Verify against statements.",
            ),
        ),
        card(
          "Recorded disposals",
          "Separate ledger gains from receipts",
          row("Gross sale proceeds", scope.proceeds),
          row("Trade fees", scope.fees),
          row("Recorded cost basis", scope.basis),
          row("Realized gain / loss", scope.gain),
          row("Lending redemption proceeds (separate)", scope.lendingProceeds),
          row("Lending redemption gain / loss (separate)", scope.lendingGain),
          $(
            "p",
            { className: "fine" },
            "Realized gain is calculated by the existing average-cost ledger engine. This is not a tax-lot calculation; no holding-period, wash-sale, tax-basis, eligibility or jurisdiction determination. Lending redemptions are shown separately; their tax treatment is not inferred. Unrealized gains, transfers and acquisition legs are not included.",
          ),
        ),
        card(
          "Compare with tax documents",
          "Manual comparison · session only",
          $(
            "p",
            { className: "fine" },
            "Choose one account or recorded owner. Enter comparable institution-reported figures in USD for the same period; differences are ledger minus document. Do not combine documents with overlapping totals. A zero difference is not tax verification.",
          ),
          button(
            details ? "Hide document comparison" : "Compare document totals",
            () => this.setState({ details: !details }),
            "secondary",
            { "aria-expanded": details },
          ),
          details &&
            $(
              "div",
              { className: "stack" },
              ...metrics.map((m) => {
                const raw = documents[m.key] || "",
                  diff = axis140TaxComparison(raw, m.value);
                return $(
                  "div",
                  { className: "v7-note", key: m.key },
                  row(m.label, m.value),
                  $(
                    "label",
                    { className: "field" },
                    $("span", null, "Document " + m.label + " ($)"),
                    $("input", {
                      type: "number",
                      step: 0.01,
                      value: raw,
                      onChange: (e) => {
                        const value = e.target.value;
                        this.setState((prev) => ({
                          documents: { ...prev.documents, [m.key]: value },
                        }));
                      },
                    }),
                  ),
                  $(
                    "div",
                    { className: "cash-row" },
                    $("span", null, "Difference"),
                    $(
                      "b",
                      {
                        "data-testid": "tax-difference-" + m.key,
                        "aria-live": "polite",
                      },
                      raw.trim()
                        ? diff === null
                          ? "Invalid amount"
                          : v6Sign(diff)
                        : "—",
                    ),
                  ),
                );
              }),
              button(
                "Clear document figures",
                () => this.setState({ documents: {} }),
                "text",
              ),
            ),
        ),
        card(
          "Supporting records",
          scope.income.length +
            " income · " +
            scope.sales.length +
            " disposals",
          button(
            showIncome ? "Hide income records" : "Show income records",
            () => this.setState({ showIncome: !showIncome }),
            "text",
            { "aria-expanded": showIncome },
          ),
          showIncome &&
            $(
              "div",
              { className: "stack" },
              ...scope.income
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 100)
                .map((t) =>
                  v6Row(
                    t.description ||
                      axis140TaxKinds.find((x) => x[0] === t.kind)?.[1],
                    t.date +
                      " · " +
                      (names.get(t.account) || "Account") +
                      " · " +
                      t.kind,
                    usd(t.amount),
                    () => open(t),
                  ),
                ),
              scope.income.length > 100 &&
                $(
                  "small",
                  null,
                  "First 100 records shown; export the complete report.",
                ),
            ),
          button(
            showSales ? "Hide disposal records" : "Show disposal records",
            () => this.setState({ showSales: !showSales }),
            "text",
            { "aria-expanded": showSales },
          ),
          showSales &&
            $(
              "div",
              { className: "stack" },
              ...scope.sales
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 100)
                .map((t) =>
                  v6Row(
                    t.symbol,
                    t.date +
                      " · " +
                      (names.get(t.account) || "Account") +
                      (t.lending ? " · Lending redemption" : ""),
                    v6Sign(t.gain),
                    () => open(t),
                  ),
                ),
              scope.sales.length > 100 &&
                $(
                  "small",
                  null,
                  "First 100 records shown; export the complete report.",
                ),
            ),
          $(
            "small",
            { className: "fine" },
            "Export contains private ledger details; keep it secure. No documents are uploaded or parsed. Tax center does not replace tax software or professional tax advice.",
          ),
        ),
      );
    }
  }
  class CashComparison extends R.Component {
    state = { day: null };
    render() {
      const { plan, scenario, start } = this.props,
        last = plan.length - 1;
      const i = this.state.day ?? plan.findIndex((p) => p.date === start),
        a = plan[i],
        b = scenario[i];
      const all = [...plan, ...scenario].map((p) => p.value),
        min = Math.min(...all),
        max = Math.max(...all);
      const lo = min === max ? min - 1 : min,
        hi = min === max ? max + 1 : max;
      const ticks = [hi, (lo + hi) / 2, lo].map((v) =>
        v.toLocaleString("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: hi - lo < 10 ? 2 : 0,
          minimumFractionDigits: 0,
        }),
      );
      const left = Math.max(...ticks.map((t) => t.length)) * 7 + 8,
        right = 310,
        x = (j) => left + ((right - left) * j) / last,
        y = (v) => 12 + (106 * (hi - v)) / (hi - lo);
      const choose = (day) =>
        this.setState({ day: Math.min(last, Math.max(0, day)) });
      const date = fmt181(a.date, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      return $(
        "div",
        null,
        sub(
          "Projected daily cash after scheduled transactions. Tap a date to compare.",
        ),
        $(
          "div",
          {
            style: { cursor: "pointer" },
            role: "slider",
            tabIndex: 0,
            "aria-label": "Projected cash by date",
            "aria-valuemin": 0,
            "aria-valuemax": last,
            "aria-valuenow": i,
            "aria-valuetext":
              date +
              ", current plan " +
              usd(a.value) +
              ", scenario " +
              usd(b.value),
            onClick: (e) => {
              const el = e.currentTarget.querySelector("svg"),
                pt = el.createSVGPoint();
              pt.x = e.clientX;
              pt.y = e.clientY;
              choose(
                Math.round(
                  ((pt.matrixTransform(el.getScreenCTM().inverse()).x - left) *
                    last) /
                    (right - left),
                ),
              );
            },
            onKeyDown: (e) => {
              const target = {
                ArrowLeft: i - 1,
                ArrowRight: i + 1,
                ArrowUp: i + 1,
                ArrowDown: i - 1,
                Home: 0,
                End: last,
              }[e.key];
              if (Number.isFinite(target)) {
                e.preventDefault();
                choose(target);
              }
            },
          },
          $(
            "svg",
            {
              viewBox: "0 0 320 148",
              style: { display: "block", width: "100%" },
              "aria-hidden": true,
            },
            ...ticks.map((t, j) =>
              $(
                "g",
                { key: j },
                $(
                  "text",
                  {
                    x: left - 6,
                    y: 16 + j * 53,
                    textAnchor: "end",
                    fontSize: 11,
                    fill: "var(--muted)",
                  },
                  t,
                ),
                $("path", {
                  d: "M" + left + " " + (12 + j * 53) + " H" + right,
                  stroke: "var(--line)",
                  strokeDasharray: "4 3",
                }),
              ),
            ),
            ...[0, Math.floor(last / 2), last].map((j, k) =>
              $(
                "text",
                {
                  key: "d" + j,
                  x: x(j),
                  y: 140,
                  textAnchor: ["start", "middle", "end"][k],
                  fontSize: 11,
                  fill: "var(--muted)",
                },
                fmt181(plan[j].date),
              ),
            ),
            $("path", {
              d: "M" + x(i) + " 8 V122",
              stroke: "var(--muted)",
              strokeDasharray: "3 3",
            }),
            ...[plan, scenario].map((points, k) => {
              const color = k ? "#338c9d" : "var(--accent)";
              return $(
                "g",
                { key: "p" + k },
                $("path", {
                  d: points
                    .map(
                      (p, j) =>
                        (j ? "H" + x(j) + " V" : "M" + left + " ") + y(p.value),
                    )
                    .join(" "),
                  stroke: color,
                  strokeWidth: k ? 2 : 2.6,
                  strokeDasharray: k ? "5 3" : undefined,
                  fill: "none",
                }),
                $("circle", {
                  cx: x(i),
                  cy: y(points[i].value),
                  r: k ? 3 : 4.5,
                  fill: color,
                  stroke: "var(--surface)",
                }),
              );
            }),
          ),
        ),
        $(
          "div",
          { "aria-live": "polite" },
          $("strong", null, date),
          pair("Current plan", usd(a.value)),
          pair("Scenario", usd(b.value)),
          pair("Difference", v6Sign(money(b.value - a.value))),
        ),
      );
    }
  }
  return {
    TrendDetail47,
    Axis130Independence,
    Axis50Changes,
    Axis111MonthChecklist,
    Axis140TaxCenter,
    CashComparison,
  };
};
