"use strict";
module.exports = function createInvestments({
  $,
  Axis79Carousel,
  F6,
  Sort181,
  activityDefaults,
  analysisDates26,
  assetPalette,
  axis13Scope,
  axis32Spark,
  axis44Income,
  axis79AllocationView,
  box,
  button,
  card,
  cash33,
  chart,
  color181,
  colors,
  date341,
  deck,
  displayPrice,
  displayQuantity,
  dividendLabel57,
  downloadReport,
  features40,
  fold,
  groups29,
  hint18,
  holdingsTable65,
  info79,
  input18,
  input20,
  isYield40,
  iso,
  ledger,
  lendingPerformanceRows,
  lendingSymbol,
  lendingView,
  marketSnapshot34,
  metric,
  metrics181,
  money,
  pair,
  pct,
  performanceData,
  periods41,
  pick18,
  quality41,
  result41,
  scope181,
  scope29,
  slide181,
  sub,
  tabs181,
  timeline41,
  usd,
  v106AssetPerformance,
  v110Chart,
  v111Pref,
  v6Owner,
  v6Row,
  v6Sign,
  v7Cached,
  v7Line,
  validWindow65,
}) {
  function funding24(app, account) {
    const z = app.state,
      s = z.data,
      accounts = axis13Scope(s, z, account);
    const virtual = account && accounts[0]?.virtualLending;
    const fund = F6.cashFunding(
      s.transactions,
      new Set(
        scope29(s, accounts)
          .filter((a) => !a.virtualLending)
          .map((a) => a.id),
      ),
      "",
      iso(),
    );
    return fold(
      "Recorded funding & income",
      virtual
        ? hint18(
            "Lending deposits and withdrawals are recorded as token purchases and sales.",
          )
        : v7Line("Lifetime net cash transfers", usd(fund.net)),
      hint18("Transfers exclude trades and may differ from contributions."),
      v6Row(
        "Trades & dividends",
        "Investment transactions",
        "",
        () =>
          app.go("transactions", {
            ...activityDefaults,
            activityAccount: account,
            activityInvestment: true,
            activityOwner: v6Owner(z),
          }),
        "transactions",
      ),
      v6Row(
        "Asset prices",
        "Latest saved prices",
        "",
        () => app.go("valuations", { valuationSymbol: "" }),
        "investments",
      ),
    );
  }
  function targetKey26(t) {
    return JSON.stringify([
      t.account || "",
      String(t.symbol || "")
        .trim()
        .toUpperCase(),
    ]);
  }
  function targetsFor26(s, account) {
    return account
      ? (s.targets || []).filter(
          (t) => t.account === account && !isYield40(t.symbol),
        )
      : [];
  }
  function targetAssets65(s, z, account, end = iso()) {
    if (!account) return [];
    const assigned = new Set(targetsFor26(s, account).map((t) => t.symbol));
    const holdings = marketSnapshot34(s, z, end, account).holdings;
    return [
      ...new Set(
        holdings.map((h) => h.symbol).filter((sym) => sym && !isYield40(sym)),
      ),
    ]
      .sort((a, b) => a.localeCompare(b))
      .map((symbol) => ({ symbol, assigned: assigned.has(symbol) }));
  }
  function targetRow66(app, account, x, target) {
    const { symbol, actual, gap, dollars } = x;
    const delta = gap === null ? "—" : (gap > 0 ? "+" : "") + gap.toFixed(1);
    const cells = [
      $("b", null, symbol),
      $("span", null, pct(actual)),
      $(
        "span",
        { className: target ? "" : "set66" },
        target ? pct(target.weight) : "+ Set",
      ),
      $("span", null, delta),
      $("span", { className: "arrow66", "aria-hidden": true }, "›"),
      $(
        "span",
        { className: "track66", "aria-hidden": true },
        $("span", { style: { width: pct(actual) } }),
        target && $("i", { style: { left: pct(target.weight) } }),
      ),
    ];
    const label = symbol + ", actual " + pct(actual);
    if (!target)
      return $(
        "button",
        {
          key: symbol,
          type: "button",
          className: "weight66",
          "aria-label": "Set target for " + label,
          onClick: () => app.open("targets", null, { account, symbol }),
        },
        cells,
      );
    return $(
      "details",
      { key: symbol },
      $(
        "summary",
        {
          className: "weight66",
          "aria-label":
            label +
            ", target " +
            pct(target.weight) +
            ", gap " +
            delta +
            " percentage points",
        },
        cells,
      ),
      dollars !== null &&
        $(
          "div",
          { className: "adjust66" },
          "Hypothetical adjustment",
          $("b", null, v6Sign(dollars)),
        ),
      $(
        "div",
        { className: "actions66" },
        button("Edit", () => app.open("targets", target), "secondary", {
          "aria-label": "Edit " + symbol + " target",
        }),
        button("Remove", () => app.remove("targets", target), "danger text", {
          "aria-label": "Remove " + symbol + " target",
        }),
      ),
    );
  }
  function targets24(app, account, q) {
    const s = app.state.data,
      rows = targetsFor26(s, account),
      old = s.targets.filter((t) => !t.account && !isYield40(t.symbol));
    const name = axis13Scope(s, app.state, account)[0]?.name;
    const assigned = new Map(rows.map((t) => [t.symbol, t]));
    const reason =
      q.missing || q.stale
        ? "Refresh prices to see adjustments."
        : !q.invested
          ? "Adjustments need a positive invested balance."
          : q.drift.some((x) => x.target === null)
            ? "Set a target for each holding, including 0% if needed."
            : "Targets must total 100% for adjustments.";
    return $(
      "div",
      { key: account || "all", className: "targets66" },
      !account &&
        pick18(
          "Target account",
          "",
          [
            ["", "Select account"],
            ...axis13Scope(s, app.state).map((a) => [a.id, a.name]),
          ],
          (v) => app.setState(axis79ScopeUpdate(v)),
        ),
      account &&
        q.drift.length > 0 &&
        $(
          "div",
          {
            className: "weights66",
            role: "group",
            "aria-label": "Actual versus target portfolio weights",
          },
          $(
            "div",
            { className: "weight66 headings66", "aria-hidden": true },
            $("span", null, "Asset"),
            $("span", null, "Actual"),
            $("span", null, "Target"),
            $("span", null, "Gap (pp)"),
          ),
          ...q.drift.map((x) =>
            targetRow66(app, account, x, assigned.get(x.symbol)),
          ),
        ),
      account && !q.validTargets && q.drift.length > 0 && hint18(reason),
      account &&
        $(
          "div",
          { className: "actions66" },
          button(
            "+ Set target",
            () => app.open("targets", null, { account }),
            "secondary",
          ),
          button(
            "Rebalance ›",
            () => app.setState({ tool41: "rebalance" }),
            "primary",
            { "aria-label": "Rebalance account" },
          ),
        ),
      old.length > 0 &&
        !v6Owner(app.state) &&
        fold(
          "Saved portfolio weights",
          hint18(
            "Reference only. These weights do not affect account targets.",
          ),
          ...old.map((t) => v7Line(t.symbol, pct(t.weight))),
          account &&
            !rows.length &&
            button(
              "Copy to " + name,
              () => {
                if (
                  app.state.data === s &&
                  confirm("Copy these weights to " + name + "?")
                )
                  app.structure(
                    {
                      ...s,
                      targets: [
                        ...s.targets,
                        ...old.map((t) => ({ ...t, account })),
                      ],
                    },
                    "Targets copied to " + name,
                  );
              },
              "secondary",
            ),
        ),
    );
  }
  function v106PerformanceCard(s, sym, ids, app) {
    const x = v106AssetPerformance(s, sym, ids),
      other = money(x.earnings - x.dividends - x.staking);
    return card(
      "Lifetime gain/loss",
      x.staking
        ? "Includes staking rewards" + (x.dividends ? " and dividends" : "")
        : dividendLabel57,
      v7Line("Realized trading P/L", v6Sign(x.realized)),
      v7Line("Unrealized trading P/L", v6Sign(x.unrealized)),
      (!x.staking || x.dividends !== 0) &&
        v7Line("Dividends", v6Sign(x.dividends)),
      x.staking !== 0 && v7Line("Staking rewards", v6Sign(x.staking)),
      other !== 0 && v7Line("Other asset earnings", v6Sign(other)),
      v7Line("Total gain/loss", v6Sign(x.total)),
      $(
        "p",
        { className: "fine" },
        "Trading gains include trade fees. Taxes and unallocated account fees are excluded.",
      ),
      x.rows.length
        ? fold(
            "Earnings history",
            ...x.rows
              .slice()
              .reverse()
              .map((t) =>
                v6Row(t.date, t.earningsKind, usd(t.amount), () =>
                  app.setState({
                    modal: { kind: "transactionDetail", item: t },
                  }),
                ),
              ),
          )
        : $(
            "p",
            { className: "fine" },
            "No confirmed asset earnings recorded.",
          ),
      button(
        "Register earnings",
        () =>
          app.setState({
            modal: {
              kind: "earnings106",
              source: ids.length === 1 ? ids[0] : "",
              symbol: sym,
              earningKind:
                ids.length === 1 &&
                s.accounts.find((a) => a.id === ids[0])?.type === "Crypto"
                  ? "staking"
                  : "dividend",
            },
          }),
        "text",
      ),
    );
  }
  function v111AssetColor(symbol) {
    return symbolColor(symbol, colors);
  }
  function axis101AssetColor(symbol) {
    return symbolColor(symbol, assetPalette);
  }
  function symbolColor(symbol, palette) {
    let hash = 2166136261;
    for (const c of String(symbol).trim().toUpperCase())
      hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
    return palette[(hash >>> 0) % palette.length];
  }
  function axis13AllocationChart(app, items, accounts, date) {
    const chosen = items.find(
        (r) => r.symbol === app.state.intelAllocationSelected,
      ),
      pick = (r) =>
        app.setState({
          intelAllocationSelected: chosen?.symbol === r.symbol ? "" : r.symbol,
        });
    return axis79AllocationView(app, items, chosen, pick, accounts, date, {
      historical: true,
      region: "Historical allocation carousel",
      onSelect: (symbol) => app.setState({ intelAllocationSelected: symbol }),
    });
  }
  function axis13Allocation(app, r) {
    const z = app.state,
      I = window.AxisInvestment,
      snapshot =
        r.snapshots.find((p) => p.date === z.intelAllocationDate) ||
        r.snapshots.at(-1),
      market = r.accounts.some((a) => a.marketOnly),
      positive = (p) => cash33(app.state.data, r.accounts, p.cashByAccount),
      grossCash = positive(snapshot),
      allocation = (p) => I.allocation(p.holdings, market ? 0 : positive(p)),
      alloc = allocation(snapshot),
      rows = alloc.rows.map((x) => ({
        ...x,
        name: x.symbol,
        color: x.symbol === "Cash" ? "#8ca6b8" : axis101AssetColor(x.symbol),
      }));

    const cash = money(snapshot.cash),
      debt = money(Math.max(0, grossCash - cash));
    return $(
      "div",
      { className: "stack" },
      card(
        "Historical allocation",
        (r.accounts.length === 1
          ? r.accounts[0].name
          : "All investment accounts") +
          " · " +
          r.from +
          " → " +
          r.to,
        $(
          "div",
          { className: "metrics" },
          ...[r.snapshots[0], r.snapshots.at(-1)].map((p, i) =>
            metric(
              i ? "CLOSING VALUE" : "OPENING VALUE",
              p.coverage.missing ? "—" : usd(p.value),
              p.date + (p.coverage.stale ? " · stale prices" : ""),
            ),
          ),
        ),
        $(
          "small",
          { className: "fine" },
          "Account values include transfers. Pick a snapshot below to inspect holdings. This range also sets the CSV dates.",
        ),
        $(
          "label",
          { className: "field" },
          $("span", null, "Valuation date"),
          $(
            "select",
            {
              "aria-label": "Valuation date",
              value: snapshot.date,
              onChange: (e) =>
                app.setState({
                  intelAllocationDate: e.target.value,
                  intelAllocationSelected: "",
                }),
            },
            ...r.snapshots
              .slice()
              .reverse()
              .map((p) => $("option", { key: p.date, value: p.date }, p.date)),
          ),
        ),
        rows.length
          ? axis13AllocationChart(app, rows, r.accounts, snapshot.date)
          : $(
              "p",
              { className: "fine" },
              market
                ? "No market holdings on this date."
                : "No positive holdings or cash on this date.",
            ),
        v7Line("Net cash", usd(cash)),
        debt > 0 && v7Line("Negative cash / margin", usd(debt)),
        snapshot.transit !== 0 &&
          v7Line("Internal transfer clearing", usd(snapshot.transit)),
        v7Line("Net account value", usd(snapshot.value)),
        $(
          "p",
          { className: "fine" },
          market
            ? "Weights use market holdings only. Historical prices may be carried forward."
            : "Weights include positive brokerage cash. Negative cash and transfer clearing appear separately. Historical prices may be carried forward.",
        ),
        v7Line(
          "Stale / missing positions",
          snapshot.coverage.stale + " / " + snapshot.coverage.missing,
        ),
      ),
      button(
        "Download allocation history (CSV)",
        () =>
          downloadReport(
            [
              "Date",
              "Symbol",
              "Value",
              "Weight %",
              "Stale positions",
              "Missing positions",
            ],
            r.snapshots.flatMap((p) =>
              allocation(p).rows.map((x) => [
                p.date,
                x.symbol,
                x.value,
                x.weight,
                p.coverage.stale,
                p.coverage.missing,
              ]),
            ),
            "axis-allocation-history",
          ),
        "text",
      ),
    );
  }
  function axis79ScopeId(accounts, z) {
    const requested = z.perfAccount ?? z.intelAccount ?? "";
    return accounts.some((a) => a.id === requested) ? requested : "";
  }
  function axis79ScopeUpdate(account) {
    return {
      perfAccount: account,
      intelAccount: account,
      intelIncomeAccount65: undefined,
      intelAsset65: "",
      incomePick182: "",
      preview181: false,
      axis60Contribution: 0,
      perfSelected: "",
      axis57Holding: "",
      intelAllocationDate: "",
      intelAllocationSelected: "",
    };
  }
  function investmentView35(z) {
    const tab = axis79Tab(z.intelTab);
    const sub = ["risk", "performance"].includes(z.intelTab)
      ? z.intelTab
      : ["risk", "income", "rebalance"].includes(z.intelAnalysisTab)
        ? z.intelAnalysisTab
        : "performance";
    return {
      sub,
      section:
        tab !== "analysis"
          ? "portfolio"
          : ["risk", "rebalance"].includes(sub)
            ? "strategy"
            : "performance",
    };
  }
  function axis79Tab(raw) {
    return !raw || raw === "allocation" || raw === "portfolio"
      ? "portfolio"
      : ["performance", "risk", "analysis"].includes(raw)
        ? "analysis"
        : "accounts";
  }
  function axis32AssetSlide(row, app, a) {
    const val = (v) => (v === null ? "—" : v6Sign(v)),
      cls = (v) =>
        v === null
          ? "muted"
          : v < 0
            ? "negative"
            : v > 0
              ? "positive"
              : "muted",
      gain = (label, v) =>
        $(
          "div",
          null,
          $("small", null, label),
          $("b", { className: cls(v) }, val(v)),
        );
    return $(
      "article",
      {
        key: row.symbol,
        className: "axis32-slide",
        "aria-label": row.symbol + " performance card",
      },
      $(
        "div",
        { className: "axis32-asset-head" },
        $("div", null, $("small", null, "ASSET"), $("h3", null, row.symbol)),
        $("span", { className: "axis32-asset-weight" }, pct(row.weight)),
      ),
      $(
        "small",
        { className: row.age === null || row.age > 7 ? "v111-stale" : "muted" },
        row.quote
          ? (row.age > 7 ? "Stale price · " : "Price · ") + row.quote
          : "No recorded price",
      ),
      $(
        "div",
        { className: "axis32-current" },
        $("small", null, "Current value"),
        $("strong", null, usd(row.value)),
      ),
      $(
        "div",
        { className: "axis32-metrics" },
        gain("Lifetime gain/loss", row.total),
        $(
          "div",
          null,
          $("small", null, "Open position return"),
          $(
            "b",
            { className: cls(row.openReturn) },
            row.openReturn === null
              ? "—"
              : (row.openReturn > 0 ? "+" : "") + pct(row.openReturn),
          ),
        ),
      ),
      $(
        "div",
        { className: "axis32-periods" },
        ...row.periods.map((p) =>
          $(
            "div",
            { key: p.days },
            $("small", null, p.days + "D trading P/L"),
            $(
              "b",
              { className: cls(p.gain) },
              val(p.gain) + (p.gain !== null && p.carried ? "*" : ""),
            ),
          ),
        ),
      ),
      row.dividends !== 0 &&
        $(
          "small",
          { className: "fine" },
          dividendLabel57 + " · " + usd(row.dividends),
        ),
      row.staking > 0 &&
        $(
          "small",
          { className: "fine" },
          "Staking included · " + usd(row.staking),
        ),
      axis32Spark(row),
      $(
        "div",
        { className: "axis32-metrics" },
        $(
          "div",
          null,
          $("small", null, "Shares / units"),
          $("b", null, displayQuantity(row.shares)),
        ),
        $(
          "div",
          null,
          $("small", null, "Average cost"),
          $(
            "b",
            null,
            row.shares > 0 ? displayPrice(row.basis / row.shares) : "—",
          ),
        ),
        gain("Realized P/L", row.realized),
        gain("Unrealized P/L", row.unrealized),
      ),
      button(
        "Details ›",
        () =>
          app.go("assetDetail", {
            perfAccount: a.id,
            perfSelected: row.symbol,
            assetRange: 30,
          }),
        "secondary",
      ),
    );
  }
  function axis33SelectHolding(app, a, symbol) {
    app.setState((prev) => ({
      detailHoldingAccount: a.id,
      detailHoldingSelected:
        prev.detailHoldingAccount === a.id &&
        prev.detailHoldingSelected === symbol
          ? ""
          : symbol,
    }));
  }
  function axis79AssetSlide(
    x,
    app,
    account,
    historical = false,
    i = 0,
    count = 1,
  ) {
    return slide181(x, app, account, historical, i, count);
  }
  function Axis58Carousel(p) {
    return $(Axis79Carousel, {
      ...p,
      region: p.region || "Portfolio asset summary carousel",
      unit: "asset",
      renderCard: (x, i, current) => {
        return axis79AssetSlide(
          x,
          p.app,
          p.account,
          p.historical,
          i,
          p.rows.length,
        );
      },
    });
  }
  function axis60Attribution(app, r) {
    const s = app.state.data,
      ids = new Set(scope29(s, r.accounts).map((a) => a.id)),
      days = Math.round((Date.parse(r.to) - Date.parse(r.from)) / 86400000) + 1,
      p = v7Cached(
        s,
        JSON.stringify(["axis60-attribution", r.from, r.to, [...ids]]),
        () => {
          const raw = performanceData(s, days, r.to),
            m = new Map();
          for (const x of lendingPerformanceRows(s, raw.rows)) {
            if (!ids.has(x.account)) continue;
            const a = m.get(x.symbol) || {
              name: x.symbol === lendingSymbol ? "USDC Lending" : x.symbol,
              value: 0,
              income: 0,
            };
            a.value += x.values.at(-1) - x.income;
            a.income += x.income;
            m.set(x.symbol, a);
          }
          return [...m.values()]
            .map((a) => ({
              ...a,
              value: money(a.value),
              income: money(a.income),
            }))
            .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
        },
      ),
      total = money(p.reduce((n, x) => n + x.value, 0)),
      sel = app.state.axis60AttributionSymbol,
      selected = p.find((x) => x.name === sel),
      visible = p.filter((x) => Math.abs(x.value) > 0.005);
    return card(
      "Asset return contribution",
      r.from + " → " + r.to + " · trading P/L, excluding distributions",
      v7Line("Attributed trading gain / loss", v6Sign(total)),
      !r.invalid &&
        v7Line(
          "Other account return components",
          v6Sign(money(r.profit - total)),
        ),
      $(
        "small",
        { className: "fine" },
        "Cash earnings, distributions, fees, timing and valuation differences are included in other account return components; not an additional gain. Includes sold positions.",
      ),
      selected && v7Line(selected.name, v6Sign(selected.value)),
      visible.length
        ? $(
            "div",
            { className: "stack" },
            ...visible
              .slice(0, 8)
              .map((x) =>
                $(
                  "button",
                  {
                    type: "button",
                    key: x.name,
                    className: "v6-row",
                    "aria-pressed": sel === x.name,
                    onClick: () =>
                      app.setState({
                        axis60AttributionSymbol: sel === x.name ? "" : x.name,
                      }),
                  },
                  $(
                    "span",
                    { className: "v6-row-main" },
                    $("b", null, x.name),
                    $(
                      "div",
                      { className: "bar-track" },
                      $("div", {
                        className: "bar-fill",
                        style: {
                          background:
                            x.value >= 0 ? "var(--positive)" : "var(--danger)",
                          width:
                            (100 * Math.abs(x.value)) /
                              (Math.abs(visible[0].value) || 1) +
                            "%",
                        },
                      }),
                    ),
                  ),
                  $(
                    "b",
                    { className: x.value >= 0 ? "positive" : "negative" },
                    v6Sign(x.value),
                  ),
                ),
              ),
            visible.length > 8 &&
              fold(
                "Other assets",
                ...visible.slice(8).map((x) => v7Line(x.name, v6Sign(x.value))),
              ),
          )
        : $(
            "p",
            { className: "fine" },
            "No recorded trading gain or loss in this period.",
          ),
      $(
        "small",
        { className: "fine" },
        "Uses saved prices, which may be incomplete or carried forward.",
      ),
    );
  }
  function selected41(z) {
    let key = z.period41;
    if (!key)
      try {
        key = localStorage.getItem("axis-period-41");
      } catch {}
    return periods41.some(([k]) => k === key)
      ? key
      : v111Pref("period") === "lifetime"
        ? "all"
        : "year";
  }
  function periodBar41(app, w, tab) {
    const z = app.state,
      calendar = z.intelWindow65,
      today = iso(),
      r = analysisDates26({ ...z, intelPeriod: calendar || "year" });
    const change = (patch) => app.setState({ incomePick182: "", ...patch });
    const dateField = (label, key, value) =>
      input18(label, value, (v) => change({ [key]: v }), {
        type: "date",
        min: "1900-01-01",
        max: today,
      });
    const from = z.intelStart65 ?? w.from,
      to = z.intelEnd65 ?? w.to;
    const valid = validWindow65(from, to, today);
    const custom = z.intelEdit65 ?? calendar === "custom";
    return $(
      "div",
      { className: "time41 range65" },
      tabs181("Performance period", periods41, w.k, (period41) => {
        try {
          localStorage.setItem("axis-period-41", period41);
        } catch {}
        change({
          period41,
          intelWindow65: "",
          intelPeriod: period41,
          intelEdit65: false,
        });
      }),
      fold(
        calendar ? "Dates · " + w.label : "Dates",
        tabs181(
          tab === "income" ? "Income period" : "Growth period",
          [
            ["month", "Month"],
            ["quarter", "Quarter"],
            ["year", "Year"],
            ["custom", "Custom"],
          ],
          custom ? "custom" : calendar,
          (v) => {
            if (v === "custom")
              change({
                intelEdit65: true,
                intelStart65: w.from,
                intelEnd65: w.to,
              });
            else
              change({ intelWindow65: v, intelPeriod: v, intelEdit65: false });
          },
        ),
        custom
          ? deck(
              $(
                "div",
                { className: "dates65" },
                dateField("From", "intelStart65", from),
                dateField("To", "intelEnd65", to),
              ),
              !valid &&
                sub(
                  "Choose dates in order through today, spanning at most 100 years.",
                ),
              button(
                "Apply dates",
                () =>
                  change({
                    intelWindow65: "custom",
                    intelFrom65: from,
                    intelTo65: to,
                    intelPeriod: "custom",
                  }),
                "secondary",
                { disabled: !valid },
              ),
            )
          : calendar === "month"
            ? input20(
                "Analysis month",
                "month",
                r.from.slice(0, 7),
                (v) => change({ analysisMonth26: v }),
                { max: today.slice(0, 7) },
              )
            : calendar
              ? $(
                  "div",
                  { className: "dates65" },
                  pick18(
                    tab === "income" ? "Income year" : "Performance year",
                    r.year,
                    r.years.map((y) => [y, y]),
                    (v) => change({ incomeYear182: v, quarter182: null }),
                  ),
                  calendar === "quarter" &&
                    pick18(
                      "Quarter",
                      String(r.q),
                      Array.from({ length: r.maxQ }, (_, i) => [
                        String(i + 1),
                        "Q" + (i + 1),
                      ]),
                      (v) => change({ quarter182: v }),
                    ),
                )
              : sub("Select a calendar period or enter your own dates."),
      ),
    );
  }
  function trend41(s, r, balance = false) {
    if (!balance && r.gain == null)
      return sub("More prices are needed for a complete growth chart.");
    const h = timeline41(s, r),
      d = h.dates;
    return h.missing
      ? sub("Incomplete valuation history.")
      : chart(
          balance ? h.balances : h.gains,
          [d[0], d[Math.floor(d.length / 2)], d.at(-1)],
          d,
        );
  }
  function breakdown41(s, r) {
    if (r.gain == null) return sub(quality41(r));
    const income = axis44Income(s, scope29(s, r.accounts), r.from, r.to);
    const lending = r.accounts.some(
      (a) =>
        a.products40?.length || groups29(s).some((g) => g.a.id === a.id && g.v),
    );
    const market =
      lending && !r.trading ? result41(s, r.accounts, r.k, r.to, true) : null;
    const net = money(r.gain - r.earnings.income + r.earnings.fees);
    const trading = market && !market.invalid ? market.profit : net;
    const labels = {
      dividend: "Dividends",
      staking: "Staking",
      interest: "Interest",
      lending: "Lending rewards",
      unclassified: "Other income",
    };
    const row = (label, v) => pair(label, v6Sign(v), color181(v));
    return deck(
      (trading !== 0 || r.trading) &&
        row("Market gains after trading fees", trading),
      market &&
        !market.invalid &&
        row("Lending value change", money(net - trading)),
      !r.trading &&
        Object.entries(income.byKind).map(([kind, v]) =>
          row(labels[kind] || kind, v),
        ),
      !r.trading &&
        income.total !== r.earnings.income &&
        row("Other credited income", money(r.earnings.income - income.total)),
      r.earnings.fees > 0 && row("Account fees", -r.earnings.fees),
      row(r.trading ? "Trading gain / loss" : "Net growth", r.gain),
      sub(
        date341(r.from) +
          " – " +
          date341(r.to) +
          " · Returns use time-weighted estimates adjusted for cash flows.",
      ),
    );
  }
  function scopeBar41(app, account) {
    return $("div", { className: "scope41" }, scope181(app, account));
  }
  function breakdown65(s, r) {
    if (r.gain == null) return sub(quality41(r));
    const scoped = scope29(s, r.accounts),
      ids = new Set(scoped.map((a) => a.id));
    const values = (snap) => {
      const l = lendingView(s, ledger(s, snap.date));
      let realized = 0;
      for (const [key, v] of Object.entries(l.realizedByPosition || {})) {
        const [id, symbol] = JSON.parse(key);
        if (
          ids.has(id) &&
          !isYield40(symbol) &&
          (!r.symbol || symbol === r.symbol)
        )
          realized += v;
      }
      const unrealized = snap.holdings
        .filter((h) => !isYield40(h.symbol))
        .reduce((v, h) => v + h.value - h.basis, 0);
      return { realized, unrealized };
    };
    const a = values(r.snapshots[0]),
      b = values(r.snapshots.at(-1)),
      byKind = {};
    if (r.symbol) {
      for (const p of r.payouts)
        byKind[p.kind] = money((byKind[p.kind] || 0) + p.row.amount);
    } else if (!r.trading)
      Object.assign(byKind, axis44Income(s, scoped, r.from, r.to).byKind);
    const fees = r.symbol || r.trading ? 0 : r.earnings.fees;
    const rows = [
      ["Realized trading gain", money(b.realized - a.realized)],
      ["Change in unrealized gain", money(b.unrealized - a.unrealized)],
    ];
    if (!r.trading) {
      const names = {
        dividend: "Dividends",
        staking: "Staking",
        lending: "Lending rewards",
        interest: "Interest",
        unclassified: "Other earnings",
      };
      for (const [k, v] of Object.entries(byKind))
        rows.push([names[k] || k, v]);
      if (!r.symbol) {
        const market = result41(
          s,
          r.accounts,
          r.k,
          r.to,
          true,
          ["calendar", "custom"].includes(r.k) ? r.from : "",
        );
        if (!market.invalid) {
          const lending = money(
            r.gain - r.earnings.income + fees - market.profit,
          );
          if (lending) rows.push(["Lending value change", lending]);
        }
        rows.push(["Account fees", -fees]);
      }
    }
    const residual = money(r.gain - rows.reduce((n, x) => n + x[1], 0));
    if (residual) rows.push(["Transfers and other adjustments", residual]);
    rows.push([r.trading ? "Trading gain / loss" : "Net growth", r.gain]);
    return deck(
      ...rows.map(([label, value]) =>
        pair(label, v6Sign(value), color181(value)),
      ),
      info79(
        "About fees and transfers",
        sub("Trade fees are included. Transfers can change cost basis."),
      ),
    );
  }
  function portfolioView40(s, z, account) {
    if (
      ["cash", "all"].includes(z.view33) ||
      (z.view33 === "market" &&
        axis13Scope(s, z, account).some((a) => features40(a).market))
    )
      return z.view33;
    if (
      z.view33 === "yield" &&
      axis13Scope(s, z, account).some(
        (a) =>
          a.features40?.lending ||
          a.products40?.length ||
          groups29(s).some((g) => g.v && g.a.id === a.id),
      )
    )
      return "yield";
    const scoped = axis13Scope(s, z, account);
    return scoped.some((a) => a.features40?.lending) &&
      !scoped.some((a) => features40(a).market)
      ? "yield"
      : "market";
  }
  function allocation181(
    app,
    items,
    rows,
    map,
    chosen,
    pick,
    accounts,
    end,
    historical,
    region,
    onSelect,
    account,
    cards,
    mode,
    direction,
    change,
  ) {
    const z = app.state,
      open = historical ? "histSort181" : "sort181",
      toggle = (v) => app.setState({ [open]: v });
    const weightsInfo = info79(
      "Weights and prices",
      sub(
        (items.some((x) => x.symbol === "Cash")
          ? "Positive cash included. "
          : "Weights exclude cash. ") +
          "* Older quote. Daily % compares unit prices. Daily $ excludes flows and earnings.",
      ),
    );
    const displayTabs =
      !historical &&
      tabs181(
        "Holdings display",
        [
          ["cards", "Cards"],
          ["table", "Compare"],
        ],
        z.intelTable65 ? "table" : "cards",
        (v) => app.setState({ intelTable65: v === "table" }),
      );
    const val = items.reduce((a, x) => a + x.value, 0);
    return deck(
      box(
        null,
        $(
          "div",
          { className: "line181 hold181" },
          $("h2", null, historical ? "Allocation" : "Holdings"),
          $("strong", null, usd(val)),
        ),
        rows.length
          ? v110Chart(rows, map, historical ? "ALLOCATION" : "HOLDINGS")
          : null,
        cards.length > 0 &&
          $(
            "div",
            { className: "sortrow181" },
            $(
              "button",
              {
                type: "button",
                onClick: () => toggle(true),
                "aria-label": historical
                  ? "Sort historical assets"
                  : "Sort assets",
              },
              "Sort assets by",
              $("b", null, metrics181[mode]),
            ),
            button(
              direction === "asc" ? "↑" : "↓",
              () => change(mode, direction === "asc" ? "desc" : "asc"),
              "text",
              {
                "aria-label": historical
                  ? "Reverse historical asset sort"
                  : "Reverse portfolio asset sort",
              },
            ),
          ),
      ),
      z[open] &&
        $(Sort181, {
          mode,
          direction,
          apply: change,
          close: () => toggle(false),
        }),
      !z.intelTable65 && displayTabs,
      !historical && z.intelTable65
        ? holdingsTable65(
            cards,
            chosen,
            pick,
            app,
            rows,
            displayTabs,
            weightsInfo,
          )
        : $(Axis58Carousel, {
            key: [
              historical,
              end,
              accounts.map((x) => x.id),
              mode,
              direction,
              cards.map((x) => x.symbol),
            ].join("|"),
            rows: cards,
            app,
            account,
            selected: chosen?.symbol || "",
            onSelect,
            region,
            historical,
          }),
      chosen && button("Clear selection", () => pick(chosen), "text"),
      (historical || !z.intelTable65) && weightsInfo,
    );
  }
  return {
    funding24,
    targetKey26,
    targetsFor26,
    targetAssets65,
    targets24,
    v106PerformanceCard,
    v111AssetColor,
    axis101AssetColor,
    symbolColor,
    axis13Allocation,
    axis79ScopeId,
    axis79ScopeUpdate,
    investmentView35,
    axis79Tab,
    axis32AssetSlide,
    axis33SelectHolding,
    axis79AssetSlide,
    Axis58Carousel,
    axis60Attribution,
    selected41,
    periodBar41,
    trend41,
    breakdown41,
    scopeBar41,
    breakdown65,
    portfolioView40,
    allocation181,
  };
};
