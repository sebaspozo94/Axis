"use strict";
module.exports = function createAccounts({
  workspace,
  $,
  Axis32Carousel,
  Order22,
  R,
  accountBalanceHistory,
  accountCaption84,
  accountGainHistory,
  accountInvestmentSummary,
  accountOwner,
  accountPostingDate,
  amount41,
  axis32AssetCards,
  axis32Legend,
  axis32SortAssets,
  axis33SelectHolding,
  axis40AccountMatches,
  axis50Color,
  axis64StatementLabel,
  axis77TransitCard,
  axis80Snapshot,
  balances,
  box,
  breakdown40,
  breakdown41,
  button,
  capturePrefs56,
  card,
  chart,
  coinbase29,
  color181,
  date341,
  debt,
  deck,
  displayAccounts,
  features40,
  field,
  fold,
  gainModes58,
  gainPlot58,
  gainRanges58,
  grouped29,
  groups29,
  id,
  info79,
  iso,
  label41,
  labels,
  lazy18,
  ledger,
  lendingCard19,
  lendingSymbol,
  lendingView,
  loanAccount,
  loanDisplayTitle,
  loanIds,
  managed294,
  matchesDisplayAccount,
  mergeAccounts,
  metric,
  money,
  num,
  pair,
  pct,
  portfolioAccounts,
  pref181,
  productPanel40,
  products40,
  quality41,
  receipt19,
  result41,
  savingsCard191,
  sub,
  tabs181,
  tileBox22,
  tileLabel22,
  totals29,
  trend41,
  usd,
  v101GrowthValue,
  v109ActivityAccountMatch,
  v110Chart,
  v110HoldingsChart,
  v111AccountManagement,
  v111HideZero,
  v111StatusLabel,
  v6OwnerMatch,
  v6Row,
  v6Sign,
  v7Line,
  v88Treemap,
  v89Category,
  v89PostingDate,
  v89QuickMatch,
  v89Subcategory,
  v91MovementValue,
  v92Enabled,
  v92LendingSummary,
  validate,
}) {
  function accountGainCard(app, a) {
    const z = app.state,
      period = z.detailGainPeriod || 30,
      mode = z.detailGainMode || "total";
    const h = accountGainHistory(z.data, a, period);
    return $(
      "section",
      { className: "card account-gain-history" },
      $(
        "div",
        { className: "card-head" },
        $(
          "div",
          null,
          $("h2", null, "Gain / loss history"),
          $(
            "p",
            { className: "muted" },
            a.virtualLending
              ? "Total includes distributed lending rewards"
              : "Cumulative gains · this account only",
          ),
        ),
      ),
      tabs181(
        "Trading history range",
        gainRanges58,
        period,
        (detailGainPeriod) => app.setState({ detailGainPeriod }),
      ),
      tabs181("Trading gain components", gainModes58, mode, (detailGainMode) =>
        app.setState({ detailGainMode }),
      ),
      h.first
        ? gainPlot58(a.id + "-" + period, h, mode, null, !a.virtualLending)
        : $("p", { className: "empty" }, "No recorded trades or payouts yet."),
      fold(
        "Calculation details",
        $(
          "small",
          { className: "muted" },
          (a.virtualLending
            ? "Total includes distributed rewards through each date."
            : "The solid line adds dividends and staking rewards on their recorded dates, including reinvestments. The dashed line shows trading gains alone.") +
            " Realized gains include closed positions. Unrealized gains use remaining average cost. Both include trade fees and exclude payouts. Missing daily prices use the last recorded quote.",
        ),
      ),
    );
  }
  function v103AccountRows(
    s,
    a,
    m = "all",
    y = "all",
    kind = "income",
    level = "category",
  ) {
    const ids = loanIds(s),
      groups = new Map();
    let count = 0;
    for (const t of s.transactions) {
      if (
        t.type !== kind ||
        !v109ActivityAccountMatch(s, t, a) ||
        !v89QuickMatch(s, t, kind, ids)
      )
        continue;
      const d = v89PostingDate(t, a.id, ids, s);
      if (
        d > iso() ||
        (m !== "all" && d.slice(5, 7) !== m) ||
        (y !== "all" && d.slice(0, 4) !== y)
      )
        continue;
      const category = v89Category(s, t, ids) || "",
        sub = level === "subcategory" ? v89Subcategory(s, t, ids) || "" : null,
        key = JSON.stringify([category, sub]),
        r = groups.get(key) || {
          key,
          category,
          sub,
          name:
            level === "subcategory"
              ? sub || "Unspecified"
              : category || "Uncategorized",
          value: 0,
          count: 0,
        };
      r.value +=
        a.virtualLending && kind === "income"
          ? receipt19(s, t)
          : v91MovementValue(t);
      r.count++;
      count++;
      groups.set(key, r);
    }
    const items = [...groups.values()]
        .map((r) => ({ ...r, value: money(r.value) }))
        .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name)),
      total = money(items.reduce((v, r) => v + r.value, 0));
    return { items, total, count };
  }
  function v103AccountAnalysis(app, s, a) {
    const z = app.state,
      m = z.detailAnalysisMonth || "all",
      y = z.detailAnalysisYear || iso().slice(0, 4),
      level = z.detailAnalysisLevel || "category",
      ids = loanIds(s),
      years = [
        ...new Set([
          iso().slice(0, 4),
          ...s.transactions
            .filter(
              (t) => t.type !== "price" && v109ActivityAccountMatch(s, t, a),
            )
            .map((t) => v89PostingDate(t, a.id, ids, s).slice(0, 4)),
        ]),
      ]
        .sort()
        .reverse(),
      sel = (label, value, options, change) =>
        $(
          "label",
          { className: "field" },
          $("span", null, label),
          $(
            "select",
            {
              value,
              onChange: (e) => change(e.target.value),
              "aria-label": "Account analysis " + label,
            },
            ...options.map((o) =>
              $("option", { key: o.value, value: o.value }, o.label),
            ),
          ),
        ),
      months = [
        { value: "all", label: "All" },
        ...Array.from({ length: 12 }, (_, i) => ({
          value: String(i + 1).padStart(2, "0"),
          label: new Intl.DateTimeFormat("en-US", {
            month: "long",
            timeZone: "UTC",
          }).format(new Date(Date.UTC(2020, i, 1))),
        })),
      ],
      income = v103AccountRows(s, a, m, y, "income", level),
      expense = v103AccountRows(s, a, m, y, "expense", level),
      choose = (kind, r) =>
        app.setState((prev) => ({
          detailAnalysisSelection: {
            ...prev.detailAnalysisSelection,
            [kind]: prev.detailAnalysisSelection?.[kind] === r.key ? "" : r.key,
          },
        })),
      map = (kind, d) => {
        const positive = kind === "income",
          label = positive ? "Income" : "Expenses",
          palette = positive
            ? ["#26684e", "#38795e", "#4c856b", "#3b7260", "#567d6c"]
            : [
                "#934e48",
                "#ac6254",
                "#a25560",
                "#96634e",
                "#ad6658",
                "#945a70",
                "#8a5d53",
                "#96746a",
              ],
          items = d.items.map((r, i) => ({
            ...r,
            color: axis50Color(s, positive ? "income" : "expense", r.category),
            share: d.total ? (r.value / d.total) * 100 : 0,
          })),
          tiles = v88Treemap(items.filter((r) => r.value > 0)),
          selected = items.some(
            (r) => r.key === z.detailAnalysisSelection?.[kind],
          )
            ? z.detailAnalysisSelection[kind]
            : "";
        return $(
          "section",
          {
            className: "v103-flow-section",
            "aria-label": label + " account analysis",
          },
          $(
            "div",
            { className: "v103-flow-heading" },
            $("h3", null, label),
            $(
              "strong",
              {
                className: positive ? "positive" : "negative",
                "data-account-analysis-total": d.total,
              },
              (positive ? "+" : "−") + usd(d.total),
            ),
          ),
          tiles.length
            ? v110Chart(
                tiles,
                $(
                  "div",
                  {
                    className: "v91-map v110-holdings-map",
                    role: "group",
                    "aria-label": label + " treemap",
                  },
                  ...tiles.map((r, i) =>
                    $(
                      "button",
                      {
                        type: "button",
                        key: r.key,
                        className:
                          "v91-tile v110-holding-tile" +
                          (selected === r.key ? " v91-active" : "") +
                          (selected && selected !== r.key ? " v91-dim" : ""),
                        "aria-pressed": selected === r.key,
                        "aria-label":
                          r.category +
                          (r.sub !== null
                            ? " / " + (r.sub || "Unspecified")
                            : "") +
                          " " +
                          usd(r.value),
                        title:
                          r.category +
                          (r.sub !== null
                            ? " / " + (r.sub || "Unspecified")
                            : "") +
                          " · " +
                          usd(r.value) +
                          " · " +
                          pct(r.share),
                        onClick: () => choose(kind, r),
                        style: tileBox22(r, pref181(i, r.color)),
                      },
                      tileLabel22(r, r.name, r.share),
                    ),
                  ),
                ),
              )
            : $(
                "p",
                { className: "empty" },
                "No recorded " + label.toLowerCase() + " for this period.",
              ),
          items.length > 0 &&
            $(
              "div",
              { className: "v91-legend" },
              ...items.map((r) =>
                $(
                  "button",
                  {
                    type: "button",
                    key: r.key,
                    className: "v91-legend-row",
                    "aria-pressed": selected === r.key,
                    onClick: () => choose(kind, r),
                  },
                  $("i", {
                    className: "v91-swatch",
                    style: { background: r.color },
                    "aria-hidden": true,
                  }),
                  $(
                    "span",
                    { className: "v91-legend-name" },
                    level === "subcategory"
                      ? r.category + " / " + r.name
                      : r.name,
                  ),
                  $("b", null, usd(r.value)),
                  $("small", null, pct(r.share)),
                  $(
                    "span",
                    { "aria-hidden": true },
                    selected === r.key ? "✓" : "",
                  ),
                ),
              ),
            ),
        );
      };
    return $(
      "section",
      { className: "card v103-account-analysis" },
      $("div", { className: "card-head" }, $("h2", null, "Income & expenses")),
      $(
        "div",
        { className: "v83-date" },
        sel("Month", m, months, (v) =>
          app.setState({ detailAnalysisMonth: v, detailAnalysisSelection: {} }),
        ),
        sel(
          "Year",
          y,
          [
            { value: "all", label: "All years" },
            ...years.map((v) => ({ value: v, label: v })),
          ],
          (v) =>
            app.setState({
              detailAnalysisYear: v,
              detailAnalysisSelection: {},
            }),
        ),
      ),
      $(
        "div",
        { className: "segmented v103-level" },
        ...["category", "subcategory"].map((v) =>
          button(
            v === "category" ? "Category" : "Subcategory",
            () =>
              app.setState({
                detailAnalysisLevel: v,
                detailAnalysisSelection: {},
              }),
            level === v ? "selected" : "text",
            { "aria-pressed": level === v },
          ),
        ),
      ),
      map("income", income),
      map("expense", expense),
      $(
        "div",
        { className: "v103-flow-heading v103-flow-net" },
        $(
          "b",
          null,
          a.virtualLending ? "Net paid rewards" : "Net income − expenses",
        ),
        $(
          "strong",
          {
            className: income.total >= expense.total ? "positive" : "negative",
          },
          v6Sign(money(income.total - expense.total)),
        ),
      ),
      $(
        "p",
        { className: "fine" },
        "Posted income and gross expenses only. Transfers, reimbursements, investment trades and loan movements are excluded. Tap the chart or a label to highlight a group. Tap again to clear.",
      ),
    );
  }
  function axis32AccountInvestments(s, a, l, app) {
    const x = accountInvestmentSummary(s, a, l),
      z = app.state,
      tab = z.detailAssetTab === "performance" ? "performance" : "holdings",
      sort = ["gain", "name"].includes(z.detailAssetSort)
        ? z.detailAssetSort
        : "allocation",
      positive = x.holdings.filter((h) => h.value > 0),
      rows =
        tab === "performance" && x.holdings.length
          ? axis32SortAssets(axis32AssetCards(s, a, x), sort)
          : [],
      selected =
        z.detailHoldingAccount === a.id &&
        x.holdings.some((h) => h.symbol === z.detailHoldingSelected)
          ? z.detailHoldingSelected
          : "",
      pick = (symbol) => axis33SelectHolding(app, a, symbol);
    return card(
      "Holdings & performance",
      "This investment account · cash excluded from allocation",
      $(
        "div",
        {
          className: "segmented axis32-tabs",
          role: "group",
          "aria-label": "Account investment section",
        },
        ...["holdings", "performance"].map((k) =>
          button(
            k === "holdings" ? "Holdings" : "Performance",
            () => app.setState({ detailAssetTab: k }),
            tab === k ? "selected" : "secondary",
            { "aria-pressed": tab === k },
          ),
        ),
      ),
      tab === "holdings"
        ? $(
            "div",
            { className: "stack" },
            positive.length
              ? v110HoldingsChart(positive, app, a, selected, pick)
              : null,
            x.holdings.length
              ? axis32Legend(app, a, x, selected, pick)
              : $("p", { className: "empty" }, "No open positions."),
            $(
              "small",
              { className: "fine" },
              "Tap the chart or a legend entry to highlight a holding. Tap again to clear. Weights exclude cash.",
            ),
            x.holdings.length > 0 &&
              button(
                "View investment assets ›",
                () =>
                  app.go("portfolioTools", {
                    perfAccount: a.id,
                    perfSelected: "",
                  }),
                "secondary",
              ),
          )
        : $(
            "div",
            { className: "stack" },
            $(
              "div",
              { className: "axis32-summary" },
              v7Line("Lifetime trading P/L", v6Sign(x.total)),
              v7Line(
                "Realized / unrealized",
                v6Sign(x.realized) + " / " + v6Sign(x.unrealized),
              ),
            ),
            rows.length
              ? $(
                  "div",
                  { className: "stack" },
                  $(
                    "label",
                    { className: "field" },
                    $("span", null, "Sort assets by"),
                    $(
                      "select",
                      {
                        value: sort,
                        "aria-label": "Sort asset performance",
                        onChange: (e) =>
                          app.setState({ detailAssetSort: e.target.value }),
                      },
                      $("option", { value: "allocation" }, "Allocation size"),
                      $("option", { value: "gain" }, "Lifetime gain/loss"),
                      $("option", { value: "name" }, "Asset name"),
                    ),
                  ),
                  $(Axis32Carousel, {
                    key:
                      a.id +
                      "|" +
                      sort +
                      "|" +
                      rows.map((h) => h.symbol).join(","),
                    rows,
                    app,
                    account: a,
                  }),
                )
              : $("p", { className: "empty" }, "No active assets to display."),
            fold(
              "Performance definitions",
              $(
                "p",
                { className: "fine" },
                "Asset lifetime gain/loss includes attributed dividends, staking and other earnings. Account trading P/L covers realized and unrealized trading gains only. Open position return is unrealized P/L divided by remaining average-cost basis; it is not a lifetime return. 1D, 7D and 30D are calendar-day, flow-adjusted trading gains from the existing investment engine. * At least one endpoint uses a carried-forward price. Not live quotes.",
              ),
            ),
          ),
      x.closed.length > 0 &&
        fold(
          "Closed positions · realized gains",
          ...x.closed.map((h) =>
            v6Row(h.symbol, "Closed position", v6Sign(h.realized), () =>
              app.go("assetDetail", {
                perfAccount: a.id,
                perfSelected: h.symbol,
                assetRange: 30,
              }),
            ),
          ),
        ),
    );
  }
  function accountMetrics41(app, a, r) {
    return deck(
      $(
        "div",
        { className: "gain41" },
        $("b", { className: color181(r.gain) }, amount41(r)),
        $("span", null, "Net growth · " + label41(r.k)),
        $("b", { className: color181(r.rate) }, amount41(r, true)),
      ),
      quality41(r) && sub(quality41(r)),
      lazy18("Growth breakdown", () => breakdown41(app.state.data, r)),
    );
  }
  function accountHistory41(app, r, legacy = null) {
    const mode = app.state.detailChartTab === "gain" ? "gain" : "balance";
    return box(
      "History",
      tabs181(
        "Chart type",
        [
          ["balance", "Balance"],
          ["gain", "Gain / loss"],
        ],
        mode,
        (detailChartTab) => app.setState({ detailChartTab }),
      ),
      sub(
        (mode === "gain" ? "Net growth" : "Recorded balance") +
          " · " +
          label41(r.k),
      ),
      trend41(app.state.data, r, mode === "balance"),
      legacy && mode === "gain" && fold("Trading history", legacy),
    );
  }
  function accountProducts40(app, a) {
    if (
      !a ||
      loanAccount(a) ||
      debt(a.type) ||
      a.archived ||
      a.closed ||
      a.virtualLending
    )
      return null;
    const s = app.state.data;
    return $(
      "div",
      { className: "stack" },
      ...products40(s)
        .filter((p) => p.parent === a.id)
        .map((p) => productPanel40(app, p)),
      button(
        features40(a).lending
          ? "Add lending product"
          : "Enable lending and add product",
        () => app.setState({ modal: { kind: "product40", account: a.id } }),
        "secondary",
      ),
    );
  }
  return {
    helpers: {
      v103AccountRows,
      v103AccountAnalysis,
      axis32AccountInvestments,
      accountMetrics41,
      accountHistory41,
    },
    enumerable: [
      "accounts",
      "loans",
      "accountWithHistory",
      "individualAccountDetail",
      "accountDetail",
    ],
    methods: {
      accounts: function () {
        const s = this.state.data,
          z = this.state,
          loans = s.accounts.filter(
            (a) => loanAccount(a) && v6OwnerMatch(a, z),
          ),
          k = "year",
          inv = new Set(portfolioAccounts(s).map((a) => a.id)),
          l = totals29(s, axis80Snapshot(s).l),
          rows = grouped29(s).filter(
            (a) => !loanAccount(a) && v6OwnerMatch(a, z),
          ),
          query = String(z.accountSearch || ""),
          searching = !!query.trim(),
          matches = new Set(axis40AccountMatches(rows, query).map((a) => a.id)),
          real = s.accounts.filter(
            (a) =>
              !a.archived && !a.closed && !loanAccount(a) && v6OwnerMatch(a, z),
          ),
          unreconciled = real.filter((a) => !a.reconciledOn).length,
          groups = [
            [
              "Checking",
              (a) => !a.archived && !inv.has(a.id) && a.type === "Checking",
            ],
            [
              "Savings & HYSA",
              (a) =>
                !a.archived &&
                !inv.has(a.id) &&
                ["Savings", "HYSA", "CD"].includes(a.type),
            ],
            ["Credit cards", (a) => !a.archived && a.type === "Credit card"],
            [
              "Investments",
              (a) => !a.archived && a.type !== "Credit card" && inv.has(a.id),
            ],
            [
              "Other accounts",
              (a) =>
                a.archived ||
                (a.type !== "Credit card" &&
                  !inv.has(a.id) &&
                  !["Checking", "Savings", "HYSA", "CD"].includes(a.type)),
            ],
          ];
        return $(
          "div",
          { className: "stack", key: "accounts-page" },
          $(
            "section",
            { className: "card" },
            $(
              "label",
              { className: "field axis40-search" },
              $("span", null, "Find account"),
              $("input", {
                type: "search",
                "aria-label": "Find account",
                placeholder: "Name, statement name, last 4 or type",
                value: query,
                onChange: (e) =>
                  this.setState({ accountSearch: e.target.value }),
              }),
            ),
            searching &&
              $(
                "div",
                { className: "axis40-quick-links" },
                $(
                  "small",
                  null,
                  matches.size + " matches · group totals unchanged",
                ),
                button(
                  "Clear search",
                  () => this.setState({ accountSearch: "" }),
                  "text",
                ),
              ),
            ...groups.map(([label, test]) => {
              let rs = rows
                  .filter(test)
                  .sort((a, b) => Number(!!a.archived) - Number(!!b.archived)),
                expanded = searching
                  ? rs.some((a) => matches.has(a.id))
                  : !!z.accountExpanded?.[label],
                visible = rs.filter((a) =>
                  searching
                    ? matches.has(a.id)
                    : !v111HideZero() ||
                      Math.abs(l.balances[a.id] || 0) > 0.005 ||
                      a.archived,
                ),
                panel =
                  "account-group-" +
                  label.toLowerCase().replace(/[^a-z]+/g, "-");
              const showGrowth =
                  label === "Savings & HYSA" || label === "Investments",
                total = money(
                  rs.reduce((a, x) => a + (l.balances[x.id] || 0), 0),
                ),
                groupGrowth =
                  showGrowth && rs.length ? result41(s, rs, k) : null;
              if (
                !rs.length ||
                (!visible.length && (searching || !groupGrowth?.gain))
              )
                return null;
              return $(
                "section",
                { className: "v6-group", key: label },
                $(
                  "button",
                  {
                    type: "button",
                    className: "account-group-toggle",
                    "aria-label": label,
                    "aria-expanded": expanded,
                    "aria-controls": panel,
                    disabled: searching,
                    onClick: () =>
                      this.setState((prev) => ({
                        accountExpanded: {
                          ...prev.accountExpanded,
                          [label]: !prev.accountExpanded?.[label],
                        },
                      })),
                  },
                  $(
                    "span",
                    { className: "account-group-chevron", "aria-hidden": true },
                    expanded ? "⌄" : "›",
                  ),
                  $("b", null, label),
                  showGrowth
                    ? v101GrowthValue(total, groupGrowth, true)
                    : $("strong", null, usd(total)),
                ),
                $(
                  "div",
                  { id: panel, hidden: !expanded },
                  expanded &&
                    (visible.length
                      ? $(
                          "div",
                          { className: "v6-list" },
                          visible.map((a) =>
                            v6Row(
                              a.name,
                              accountCaption84(s, z, a) +
                                (a.archived ? " · " + v111StatusLabel(a) : "") +
                                (a.reconciledOn
                                  ? " · Reconciled " + date341(a.reconciledOn)
                                  : ""),
                              showGrowth
                                ? v101GrowthValue(
                                    l.balances[a.id] || 0,
                                    result41(s, [a], k),
                                  )
                                : usd(l.balances[a.id] || 0),
                              () => this.openAccount(a),
                              "accounts",
                            ),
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
            searching &&
              !matches.size &&
              $("p", { className: "empty" }, "No matching accounts."),
            rows.some(
              (a) =>
                inv.has(a.id) || ["Savings", "HYSA", "CD"].includes(a.type),
            ) &&
              info79(
                "YTD growth",
                sub(
                  "Includes earnings. Excludes deposits and withdrawals. * Older price.",
                ),
              ),
          ),
          axis77TransitCard(this, s, z),
          loans.length > 0 &&
            card(
              "Loans & receivables",
              "",
              v6Row(
                "Personal loans",
                "",
                String(loans.length),
                () => this.go("loans"),
                "loans",
              ),
            ),
          card(
            "Account review",
            "",
            !loans.length &&
              button("Set up personal loans", () => this.go("loans"), "text"),
            v6Row(
              "Statement reconciliation",
              unreconciled ? unreconciled + " without a statement check" : "",
              "",
              () => this.go("review", { autoTab: "statements" }),
              "review",
            ),
            v6Row(
              "Manage accounts",
              "Add, merge or archive",
              "",
              () => this.go("accountTools"),
              "accounts",
            ),
          ),
        );
      },
      loans: function () {
        const s = this.state.data,
          l = ledger(s, iso()),
          rows = s.accounts.filter(
            (a) => loanAccount(a) && v6OwnerMatch(a, this.state),
          ),
          open = rows.filter((a) => Math.abs(l.balances[a.id]) >= 0.005),
          closed = rows.filter((a) => Math.abs(l.balances[a.id]) < 0.005),
          item = (a) =>
            v6Row(
              loanDisplayTitle(s, a),
              a.name.startsWith("Loan payable") ? "Borrowed" : "Lent",
              usd(Math.abs(l.balances[a.id] || 0)),
              () => this.go("loanDetail", { loanId: a.id }),
              "loans",
            );
        return $(
          "div",
          { className: "stack" },
          card(
            "Outstanding loans",
            "",
            ...open.map(item),
            !open.length &&
              $("small", null, "No outstanding recorded principal."),
            $(
              "div",
              { className: "page-actions" },
              button(
                "Record repayment",
                () =>
                  this.setState({
                    modal: { kind: "v89Loan", operation: "repay" },
                  }),
                "primary",
              ),
              button("+ Money lent", () =>
                this.setState({
                  modal: { kind: "v89Loan", operation: "lent" },
                }),
              ),
              button("+ Money borrowed", () =>
                this.setState({
                  modal: { kind: "v89Loan", operation: "borrowed" },
                }),
              ),
              button(
                "OnePay Credit Builder",
                () =>
                  this.setState({
                    modal: { kind: "v89Loan", operation: "builder" },
                  }),
                "text",
              ),
            ),
          ),
          fold("Settled loans · " + closed.length, ...closed.map(item)),
          button(
            "Unlinked repayments & reconciliation",
            () => this.go("dataHealth"),
            "text",
          ),
        );
      },
      accountWithHistory: function () {
        const tree = this.accountOverview(),
          s = this.state.data,
          a = displayAccounts(s).find((x) => x.id === this.state.detailAccount);
        if (!a || (tree.type || tree.tag) !== "div") return tree;
        const childrenOf = (e) =>
            R.Children
              ? R.Children.toArray(e.props.children).filter(Boolean)
              : (e.children || []).flat(Infinity).filter(Boolean),
          cs = childrenOf(tree),
          first = cs[0],
          inv = new Set(portfolioAccounts(s).map((x) => x.id)),
          isInv = inv.has(a.id),
          kids = childrenOf(first),
          head = kids[0],
          val = kids[1],
          rest = kids.slice(2),
          l = lendingView(s, ledger(s, iso())),
          report =
            (isInv || ["HYSA", "Savings", "CD"].includes(a.type)) &&
            result41(s, [a], "year"),
          top = $(
            "section",
            { className: "card v8-account-top" },
            head,
            val,
            report && accountMetrics41(this, a, report),
            isInv && pair("Cash", usd(l.cash[a.id] || 0)),
            breakdown40(s, a, l),
            button(
              "View transactions",
              () => this.openActivity(a),
              "secondary",
            ),
            fold("Account actions & details", ...rest),
          ),
          bal = cs[1],
          gain = isInv ? cs[2] : null,
          hold = isInv ? cs[3] : null,
          manage = cs[isInv ? 4 : 2];
        return $(
          "div",
          { className: "stack v8-detail" },
          top,
          report ? accountHistory41(this, report, isInv ? gain : null) : bal,
          v103AccountAnalysis(this, s, a),
          hold,
          manage && fold("Manage account", manage),
        );
      },
      individualAccountDetail: function () {
        const s = this.state.data,
          a = displayAccounts(s).find((x) => x.id === this.state.detailAccount),
          base = this.accountWithHistory();
        if (!v92Enabled(s) || !a) return base;
        if (a.virtualLending) {
          const v = v92LendingSummary(s, a);
          return $(
            "div",
            { className: "stack" },
            lendingCard19(s, a),
            $(
              "details",
              {
                className: "collapse",
                open: this.state.update29 === a.id,
                onToggle: (e) => {
                  if (!e.currentTarget.open && this.state.update29 === a.id)
                    this.setState({ update29: null });
                },
              },
              $("summary", null, "Update valuation"),
              $(
                "p",
                { className: "fine" },
                "Use the current redeemable balance from Coinbase.",
              ),
              $(
                "form",
                {
                  onSubmit: (e) => {
                    e.preventDefault();
                    try {
                      const f = Object.fromEntries(
                          new FormData(e.currentTarget),
                        ),
                        balance = Number(f.redeemable);
                      if (
                        !Number.isFinite(balance) ||
                        balance <= 0 ||
                        v.shares <= 0
                      )
                        throw Error(
                          "Enter the positive redeemable USDC balance shown by Coinbase.",
                        );
                      const t = {
                          id: id(),
                          date: iso(),
                          type: "price",
                          account: a.parent,
                          amount: 0,
                          category: "Market price observation",
                          note: "Manual underlying USDC redemption balance from Coinbase; USD/USDC assumed 1. No cash movement.",
                          symbol: lendingSymbol,
                          units: 0,
                          price: balance / v.shares,
                          fee: 0,
                        },
                        m = s.classificationMetadata,
                        r = {
                          transaction_id: t.id,
                          date: t.date,
                          source_account: s.accounts.find(
                            (x) => x.id === a.parent,
                          )?.name,
                          account_owner: accountOwner(a),
                          category: t.category,
                          subcategory: "",
                          economic_type: "Valuation",
                          activity_excluded: true,
                          activity_type: null,
                          activity_category: null,
                          activity_subcategory: null,
                          classification_basis:
                            "User-entered redeemable USDC balance",
                        };
                      if (f.reported !== "") {
                        if (!Number.isFinite(+f.reported) || +f.reported < 0)
                          throw Error("Enter lifetime earnings in USD.");
                        r.lending19 = {
                          kind: "balance",
                          date: t.date,
                          balance,
                          reported: +f.reported,
                        };
                      }
                      if (f.advertised && Number.isFinite(+f.advertised))
                        r.lending19 = {
                          ...r.lending19,
                          advertised: +f.advertised,
                        };
                      const next = {
                        ...s,
                        transactions: [...s.transactions, t],
                        classificationMetadata: {
                          ...m,
                          records: [...m.records, r],
                        },
                      };
                      validate(next);
                      this.structure(
                        next,
                        "Lending balance observation saved.",
                      );
                    } catch (err) {
                      this.notify(err.message);
                    }
                  },
                },
                $(
                  "label",
                  { className: "field" },
                  "Advertised APY % (optional)",
                  $("input", {
                    type: "number",
                    min: 0,
                    step: "any",
                    name: "advertised",
                  }),
                ),
                num(
                  "Redeemable USDC balance",
                  "redeemable",
                  v.value,
                  0.01,
                  1e12,
                  0.01,
                ),
                $(
                  "label",
                  { className: "field" },
                  $("span", null, "Coinbase lifetime earnings (optional)"),
                  $("input", {
                    name: "reported",
                    type: "number",
                    inputMode: "decimal",
                    min: 0,
                    step: 0.01,
                    placeholder: "USD",
                  }),
                ),
                $(
                  "button",
                  {
                    type: "submit",
                    className: "btn primary",
                    disabled: v.shares <= 0,
                  },
                  "Update lending balance",
                ),
              ),
            ),
            button(
              "Record lending transfer",
              () =>
                this.open("transactions", null, {
                  type: "transfer",
                  account: a.id,
                }),
              "primary",
            ),
            base,
          );
        }
        if (a.historical_note || a.historical_evidence?.length)
          return $(
            "div",
            { className: "stack" },
            card(
              "Historical account",
              a.historical_note || "",
              a.historical_evidence?.length
                ? fold(
                    "Earlier identified deposits (included in combined history)",
                    ...a.historical_evidence.map((t) =>
                      v7Line(t.date, usd(t.amount)),
                    ),
                  )
                : null,
            ),
            base,
          );
        return base;
      },
      accountDetail: function () {
        const z = this.state,
          s = z.data,
          rows = grouped29(s).filter(
            (a) =>
              !loanAccount(a) &&
              v6OwnerMatch(a, z) &&
              (!a.archived || a.id === z.detailAccount),
          ),
          group = groups29(s).find((g) => g.a.id === z.detailAccount),
          parent = groups29(s).find(
            (g) =>
              g.cash?.id === z.detailAccount || g.v?.id === z.detailAccount,
          )?.a,
          i = rows.findIndex((a) => a.id === (parent?.id || z.detailAccount));
        const choose = (value) =>
          this.setState({
            detailAccount: value,
            detailHistoryPage: 0,
            detailChartTab: "balance",
            detailGainMode: "total",
          });
        return $(
          "div",
          { className: "stack" },
          parent &&
            button(
              "Back to " + parent.name,
              () => choose(parent.id),
              "secondary",
            ),
          i >= 0 &&
            $(
              "div",
              { className: "axis150-account-switch" },
              button("‹", () => choose(rows[i - 1].id), "secondary", {
                "aria-label": "Previous detail account",
                disabled: i === 0,
              }),
              $(
                "label",
                { className: "field" },
                $("span", null, "Account"),
                $(
                  "select",
                  {
                    "aria-label": "Select detail account",
                    value: rows[i].id,
                    onChange: (e) => choose(e.target.value),
                  },
                  ...rows.map((a) =>
                    $("option", { key: a.id, value: a.id }, a.name),
                  ),
                ),
              ),
              button("›", () => choose(rows[i + 1].id), "secondary", {
                "aria-label": "Next detail account",
                disabled: i === rows.length - 1,
              }),
            ),
          i >= 0 &&
            !rows[i].virtualLending &&
            ["Savings", "HYSA", "CD"].includes(rows[i].type) &&
            savingsCard191(s, rows[i]),
          group ? coinbase29(this, group) : this.individualAccountDetail(),
          i >= 0 && accountProducts40(this, rows[i]),
        );
      },
      accountOverview() {
        const s = this.state.data,
          a = displayAccounts(s).find(
            (x) => x.id === this.state.detailAccount && !loanAccount(x),
          );
        if (!a)
          return card(
            "Account unavailable",
            "The account may have been removed or renamed.",
            button("Accounts", () => this.go("accounts")),
          );
        const l = lendingView(s, ledger(s, iso())),
          value = l.balances[a.id] || 0,
          cash = l.cash[a.id] || 0,
          holdings = l.holdings.filter((h) => h.account === a.id),
          rows = s.transactions
            .filter((t) => t.type !== "price" && matchesDisplayAccount(t, a))
            .sort((x, y) =>
              accountPostingDate(y, a.id).localeCompare(
                accountPostingDate(x, a.id),
              ),
            ),
          hist = accountBalanceHistory(s, a, this.state.detailPeriod || 30),
          p = this.state.detailHistoryPage || 0,
          size = 40,
          pg = Math.min(p, Math.max(0, Math.ceil(rows.length / size) - 1)),
          stored = s.accounts.find((x) => x.id === a.id),
          inv = portfolioAccounts(s).some((x) => x.id === a.id),
          ids = loanIds(s);
        return $(
          "div",
          { className: "stack" },
          card(
            a.name,
            [accountOwner(a), a.type, a.institution]
              .filter(Boolean)
              .join(" · "),
            $("div", { className: "account-value" }, usd(value)),
            $(
              "div",
              { className: "metrics" },
              metric("Cash balance", usd(cash)),
              metric("Invested assets", usd(value - cash)),
              metric("Activity records", String(rows.length)),
            ),
            a.virtualLending &&
              $(
                "p",
                { className: "fine" },
                "USDC DeFi lending; not an insured savings account.",
              ),
            $(
              "div",
              { className: "page-actions" },
              !a.virtualLending &&
                !a.archived &&
                button(
                  "+ Add transaction",
                  () =>
                    this.open("transactions", null, {
                      account: a.id,
                      type: "expense",
                    }),
                  "primary",
                ),
              button(
                "Undo last change",
                () => this.undoStructure(),
                "secondary",
                { disabled: !this.structuralUndo },
              ),
              inv &&
                button(
                  "Portfolio & gains",
                  () =>
                    this.go("portfolioTools", {
                      perfAccount: a.id,
                      perfSelected: "",
                    }),
                  "secondary",
                ),
            ),
          ),
          card(
            "Balance history",
            "End-of-day balance · last recorded prices",
            $(
              "div",
              { className: "segmented" },
              [7, 30, 90, 365, "all"].map((v) =>
                button(
                  v === "all" ? "All" : v === 365 ? "1Y" : v + "D",
                  () => this.setState({ detailPeriod: v }),
                  (this.state.detailPeriod || 30) === v ? "selected" : "text",
                ),
              ),
            ),
            chart(
              hist.vals,
              [
                hist.dates[0],
                hist.dates[Math.floor(hist.dates.length / 2)],
                hist.dates.at(-1),
              ],
              hist.dates,
            ),
          ),
          inv && accountGainCard(this, a),
          inv && axis32AccountInvestments(s, a, l, this),
          stored &&
            card(
              "Account settings",
              "Opening cash: " + usd(stored.opening),
              this.editActions("accounts", stored),
              $(
                "div",
                { className: "actions" },
                v111AccountManagement(this, stored),
              ),
            ),
        );
      },
      accountTools() {
        const s = this.state.data,
          z = this.state,
          tab = z.axis63AccountTab === "merge" ? "merge" : "manage",
          opts = managed294(s).map((a) => ({ value: a.id, label: a.name }));
        return $(
          "div",
          { className: "stack" },
          $(
            "div",
            {
              className: "segmented",
              role: "group",
              "aria-label": "Account tools",
            },
            ...[
              ["manage", "Manage"],
              ["merge", "Merge"],
            ].map(([k, label]) =>
              button(
                label,
                () => this.setState({ axis63AccountTab: k }),
                tab === k ? "selected" : "text",
                { "aria-pressed": tab === k },
              ),
            ),
          ),
          tab === "manage"
            ? card(
                "Account management",
                "Manage balances, ownership and account lifecycle in Accounts.",
                v7Line(
                  "Active accounts",
                  String(
                    managed294(s).filter((a) => !a.archived && !a.closed)
                      .length,
                  ),
                ),
                v7Line(
                  "Archived / closed",
                  String(
                    managed294(s).filter((a) => a.archived || a.closed).length,
                  ),
                ),
                button("+ Add account", () => this.open("accounts"), "primary"),
                button(
                  "Manage account list ›",
                  () => this.go("accounts"),
                  "secondary",
                ),
                $(Order22, { app: this, s }),
                fold(
                  "Edit account names & identifiers",
                  ...managed294(s).map((a) =>
                    v6Row(
                      a.name,
                      axis64StatementLabel(a),
                      "",
                      () => this.open("accountIdentity64", a),
                      "accounts",
                    ),
                  ),
                ),
                button(
                  "Verify account balances ›",
                  () => this.go("review", { autoTab: "balance" }),
                  "text",
                ),
              )
            : card(
                "Merge accounts",
                "Keep one account and move its eligible history. Review carefully; investment positions cannot be merged automatically.",
                ...groups29(s)
                  .filter((g) => g.cash)
                  .map((g) =>
                    g.cash.coinbaseParent === g.a.id
                      ? $(
                          "p",
                          { key: g.a.id, className: "fine" },
                          g.a.name + " includes its cash balance.",
                        )
                      : button(
                          "Merge " + g.cash.name + " into " + g.a.name,
                          () =>
                            this.merge294({
                              source: g.cash.id,
                              destination: g.a.id,
                            }),
                          "primary",
                          { key: g.a.id },
                        ),
                  ),
                opts.length > 1
                  ? $(
                      "form",
                      { onSubmit: (e) => this.accountMerge(e) },
                      field("Account to merge", "source", { options: opts }),
                      field("Keep this account", "destination", {
                        options: opts,
                        value: opts[1]?.value,
                      }),
                      $(
                        "button",
                        { type: "submit", className: "btn secondary" },
                        "Preview / merge",
                      ),
                    )
                  : $(
                      "p",
                      { className: "fine" },
                      "At least two accounts are required.",
                    ),
                button(
                  "Encrypted backups ›",
                  () => this.go("backupTools"),
                  "text",
                ),
              ),
          button(
            "Undo last structural change",
            () => this.undoStructure(),
            "text",
          ),
        );
      },
      loanDetail() {
        let s = this.state.data,
          a = s.accounts.find(
            (x) => x.id === this.state.loanId && loanAccount(x),
          );
        if (!a)
          return card(
            "Loan unavailable",
            "",
            button("Loans & receivables", () => this.go("loans")),
          );
        let b = balances(s, iso())[a.id] || 0,
          rows = s.transactions
            .filter(
              (t) =>
                t.type !== "price" && (t.account === a.id || t.to === a.id),
            )
            .sort((x, y) => y.date.localeCompare(x.date)),
          payable = a.name.startsWith("Loan payable"),
          names = Object.fromEntries(s.accounts.map((x) => [x.id, x.name]));
        return $(
          "div",
          { className: "stack" },
          card(
            loanDisplayTitle(s, a),
            Math.abs(b) < 0.005 ? "Settled" : "Outstanding",
            $("div", { className: "account-value" }, usd(Math.abs(b))),
            $(
              "p",
              { className: "fine" },
              Math.abs(b) < 0.005
                ? "No remaining principal"
                : payable
                  ? "Amount owed by you"
                  : "Amount owed to you",
            ),
            $(
              "div",
              { className: "page-actions" },
              button(
                payable ? "Record borrowing" : "Record loan repayment received",
                () => this.loanMovement(a, true),
                "primary",
              ),
              button(
                payable ? "Record repayment made" : "Record additional lending",
                () => this.loanMovement(a, false),
                "secondary",
              ),
              button("Edit loan", () => this.open("accounts", a), "text"),
            ),
          ),
          card(
            "Loan history",
            "Principal movements only",
            ...rows.map((t) =>
              $(
                "div",
                { className: "list-row account-tx", key: t.id },
                $(
                  "div",
                  null,
                  $("b", null, t.category || labels[t.type]),
                  $(
                    "small",
                    null,
                    t.date +
                      " · " +
                      (t.account === a.id ? names[t.to] : names[t.account]),
                  ),
                  $("small", null, t.note || ""),
                ),
                $(
                  "div",
                  { className: "account-tx-right" },
                  $("b", null, usd(t.amount)),
                  button("Edit", () => this.open("transactions", t), "text"),
                ),
              ),
            ),
            !rows.length &&
              $("p", { className: "empty" }, "No loan movements yet."),
          ),
        );
      },
      accountMerge(e) {
        e.preventDefault();
        this.merge294(Object.fromEntries(new FormData(e.currentTarget)));
      },
      merge294(f) {
        const s = this.state.data;
        try {
          let next = mergeAccounts(s, [f.source], f.destination);
          const g = groups29(s).find(
            (x) => x.a.id === f.destination && x.cash?.id === f.source,
          );
          if (g) {
            const l = axis80Snapshot(s).l,
              count = s.transactions.filter(
                (t) => t.account === f.source || t.to === f.source,
              ).length;
            if (
              confirm(
                "Merge " +
                  g.cash.name +
                  " into " +
                  g.a.name +
                  "?\nCombined balance " +
                  usd(totals29(s, l).balances[g.a.id]) +
                  ". Keep all " +
                  count +
                  " cash records and existing transfers. Cash stays available under Coinbase for activity and reconciliation. Net worth stays unchanged.",
              )
            )
              this.structure(next, "Coinbase cash merged. All records kept.");
            return;
          }
          if (
            confirm(
              "Merge these accounts? " +
                (s.transactions.length - next.transactions.length) +
                " internal transfer records will be removed; net worth is unchanged. Export an encrypted backup first.",
            )
          )
            this.structure(next, "Accounts merged.");
        } catch (err) {
          this.notify(err.message);
        }
      },
      async archiveAccount(a) {
        let s = this.state.data;
        await this.structure(
          {
            ...s,
            accounts: s.accounts.map((x) =>
              x.id === a.id ? { ...x, archived: !x.archived } : x,
            ),
          },
          a.archived
            ? "Account restored."
            : "Account archived; balance and history retained.",
        );
      },
      async structure(next, msg, changePrefs) {
        if (this.saving) return false;
        try {
          const before = this.state.data,
            prefs = changePrefs && capturePrefs56(changePrefs);
          await this.save(
            next,
            prefs ? { changeCategoryPrefs: prefs.apply } : undefined,
          );
          this.structuralUndo = {
            before,
            after: this.state.data,
            changePrefs: prefs?.undo,
          };
          this.notify(msg);
          return true;
        } catch (e) {
          this.notify(e.message);
          return false;
        }
      },
      undoStructure() {
        let u = this.structuralUndo;
        if (!u || !workspace.eq(u.after, this.state.data))
          return this.notify(
            "Undo unavailable after another save or synchronization.",
          );
        if (confirm("Reverse the last structural change?"))
          this.structure(
            u.before,
            "Structural change reversed.",
            u.changePrefs,
          );
      },
    },
  };
};
