"use strict";
module.exports = function createHoldings({
  $,
  Axis79Carousel,
  accountInvestmentSummary,
  activePriceRows,
  allocation181,
  amount41,
  axis101AssetColor,
  axis13Scope,
  axis163SortAssets,
  axis20Ordered,
  axis23RiskPanel,
  axis34PriceHeader,
  axis40InvestmentCoverage,
  axis79AssetCards,
  axis79Items,
  axis79ScopeId,
  axis80Snapshot,
  big181,
  box,
  button,
  card,
  chart,
  clearPortfolioData,
  color181,
  dailyObservations,
  date341,
  deck,
  displayAccounts,
  displayPrice,
  displayQuantity,
  dot181,
  features40,
  fold,
  groups29,
  growth33,
  hero,
  history25,
  holdings33,
  id,
  income65,
  info79,
  investmentView35,
  isYield40,
  iso,
  ledger,
  lending19,
  lendingSymbol,
  lendingView,
  market33,
  money,
  pair,
  pct,
  performance65,
  periodBar41,
  planningAccounts34,
  portfolioAccounts,
  portfolioScope,
  portfolioView40,
  pref18,
  pref181,
  prices65,
  productPanel40,
  productSymbol40,
  products40,
  quality41,
  report65,
  result41,
  scopeBar41,
  slide181,
  store18,
  sub,
  tabs181,
  targets18,
  tileBox22,
  tileLabel22,
  totals29,
  trade,
  trend41,
  usd,
  v106PerformanceCard,
  v110Chart,
  v110ChartFormat,
  v111PriceBadge,
  v6OwnerMatch,
  v6Row,
  v6Sign,
  v81HistoryPanel,
  v88Treemap,
  v92Enabled,
  window65,
}) {
  function holdingsTable65(cards, chosen, pick, app, rows, tabs, weightsInfo) {
    const pie = v110ChartFormat() === "pie";
    const swatches = new Map(
      rows.map((r, i) => [
        r.symbol,
        pie && r.color ? r.color : pref181(i, r.color),
      ]),
    );
    const defaults = ["Units", "Value", "Weight", "Daily", "Total return"];
    const fields = [
      "Units",
      "Unit price",
      "Value",
      "Weight",
      "Avg cost",
      "Daily",
      "Total return",
      "Earnings",
    ];
    let visible = app.state.columns81;
    if (!visible)
      try {
        visible = JSON.parse(localStorage.getItem("axis-holdings-columns"));
      } catch {}
    if (!Array.isArray(visible) || !visible.includes("Value"))
      visible = defaults;
    const update = (list) => {
      app.setState({ columns81: list });
      try {
        localStorage.setItem("axis-holdings-columns", JSON.stringify(list));
      } catch {}
    };
    const columns = fields.filter((k) => k !== "Units" && visible.includes(k));
    const fmt = (v, f) => (Number.isFinite(v) ? f(v) : "—");
    return deck(
      $(
        "div",
        { className: "compare-tools89" },
        tabs,
        fold(
          "Columns",
          $(
            "div",
            { className: "columns81" },
            fields.map((k) =>
              $(
                "label",
                { key: k },
                $("input", {
                  type: "checkbox",
                  checked: visible.includes(k),
                  disabled: k === "Value",
                  onChange: (e) =>
                    update(
                      e.target.checked
                        ? [...visible, k]
                        : visible.filter((v) => v !== k),
                    ),
                }),
                k,
              ),
            ),
          ),
          button("Reset columns", () => update(defaults), "text"),
        ),
      ),
      $(
        "div",
        {
          className: "grid62",
          role: "region",
          "aria-label": "Compare holdings",
          tabIndex: 0,
        },
        $(
          "table",
          null,
          $(
            "thead",
            null,
            $(
              "tr",
              null,
              ...[
                visible.includes("Units") ? "Asset / Units" : "Asset",
                ...columns,
              ].map((c) => $("th", { scope: "col", key: c }, c)),
            ),
          ),
          $(
            "tbody",
            null,
            ...cards.map((x, i) => {
              const quantityId = "holding-quantity-" + i,
                units =
                  visible.includes("Units") && holdingUnits76(x, quantityId);
              const market = !x.isCash && !isYield40(x.symbol),
                selected = chosen?.symbol === x.symbol;
              const label =
                x.symbol === lendingSymbol
                  ? "USDC Lending"
                  : x.name || x.symbol;
              const values = {
                Value: usd(x.value) + (market && x.age > 0 ? "*" : ""),
                Weight: pct(x.weight),
              };
              if (market)
                Object.assign(values, {
                  "Unit price": fmt(x.price, displayPrice),
                  "Avg cost":
                    x.shares > 0 ? fmt(x.basis / x.shares, displayPrice) : "—",
                  Daily: fmt(x.day, v6Sign),
                  "Total return": fmt(x.lifetimeRate, pct),
                  Earnings: fmt(x.earnings, usd),
                });
              return $(
                "tr",
                { key: x.symbol, className: selected ? "selected62" : "" },
                $(
                  "th",
                  { scope: "row" },
                  button(
                    $(
                      "span",
                      {
                        className: "ticker89",
                        style: { "--swatch": swatches.get(x.symbol) },
                      },
                      label,
                      units,
                    ),
                    () => pick(x),
                    "text",
                    {
                      "aria-pressed": selected,
                      "aria-label": "Highlight " + label,
                      "aria-describedby": units ? quantityId : undefined,
                    },
                  ),
                ),
                ...columns.map((k) =>
                  $(
                    "td",
                    {
                      key: k,
                      className:
                        k === "Value"
                          ? "value89"
                          : market && ["Daily", "Total return"].includes(k)
                            ? color181(k === "Daily" ? x.day : x.lifetimeRate)
                            : "",
                    },
                    values[k] ?? "—",
                  ),
                ),
              );
            }),
          ),
        ),
      ),
      $(
        "div",
        { className: "holding-notes" },
        info79(
          "How returns are calculated",
          sub(
            "Daily shows trading gain in dollars. Lifetime return includes dividends and staking, divided by purchases. * Older price.",
          ),
        ),
        weightsInfo,
      ),
    );
  }
  function holdingsHeader41(app, scoped, view) {
    const z = app.state,
      s = z.data,
      totals = totals29(s, axis80Snapshot(s).l),
      all = axis79Items(s, scoped, iso(), true);
    const sum = (f) =>
      usd(money(all.filter(f).reduce((v, h) => v + h.value, 0)));
    const yieldEnabled = scoped.some(
      (a) =>
        a.features40?.lending ||
        a.products40?.length ||
        groups29(s).some((g) => g.v && g.a.id === a.id),
    );
    const market =
      scoped.some((a) => features40(a).market) ||
      all.some((h) => !isYield40(h.symbol) && h.symbol !== "Cash");
    const options = [
      ...(market ? [["market", "Market investments"]] : []),
      ...(yieldEnabled ? [["yield", "Lending"]] : []),
      ["cash", "Cash"],
    ];
    const pick = (view33) =>
      app.setState({
        view33,
        axis57Holding: "",
        intelAllocationSelected: "",
        intelAllocationDate: "",
      });
    return box(
      null,
      $(
        "div",
        { className: "parts41" },
        ...options.map(([k, label]) =>
          button(
            $(
              "span",
              null,
              $("small", null, k === "market" ? "Market" : label),
              $(
                "b",
                null,
                k === "cash"
                  ? usd(
                      scoped.reduce((n, a) => n + (totals.cash[a.id] || 0), 0),
                    )
                  : sum(
                      (h) =>
                        h.symbol !== "Cash" &&
                        isYield40(h.symbol) === (k === "yield"),
                    ),
              ),
            ),
            () => pick(k),
            view === k ? "selected" : "text",
            { "aria-label": label, "aria-pressed": view === k, key: k },
          ),
        ),
        button(
          "All holdings",
          () => pick("all"),
          view === "all" ? "selected" : "text",
          {
            "aria-pressed": view === "all",
            className: "btn all41 " + (view === "all" ? "selected" : "text"),
          },
        ),
      ),
      view === "all" && sub("All holdings · chart includes positive cash."),
    );
  }
  function holdingUnits76(x, quantityId) {
    if (x.isCash || isYield40(x.symbol) || !Number.isFinite(x.shares))
      return null;
    return $(
      "span",
      { className: "holding-units76", id: quantityId },
      displayQuantity(x.shares) +
        (quantityId ? "" : x.shares === 1 ? " unit" : " units"),
    );
  }
  function portfolio181(app, accounts, account) {
    const s = app.state.data,
      z = app.state,
      scoped = axis13Scope(s, z, account),
      custom = products40(s).filter((p) =>
        scoped.some((a) => a.id === p.parent),
      ),
      view = portfolioView40(s, z, account),
      items = holdings33(axis79Items(s, scoped, iso(), view === "all"), view),
      chosen = items.find((x) => x.symbol === z.axis57Holding),
      value = items.reduce((n, x) => n + x.value, 0);
    const l = totals29(s, axis80Snapshot(s).l),
      groups = groups29(s).filter(
        (g) => g.v && scoped.some((a) => a.id === g.a.id),
      );
    const tabs = holdingsHeader41(app, scoped, view);
    if (view === "cash") {
      const eligible = planningAccounts34(s);
      return deck(
        tabs,
        box(
          "Brokerage cash",
          ...scoped.map((a) => {
            const use = eligible.some((v) => (v.brokerage34 || v.id) === a.id);
            return v6Row(
              a.name,
              use ? "Eligible for spending" : "Outside spending forecast",
              usd(l.cash[a.id] || 0),
              () => app.openAccount(a),
              "accounts",
            );
          }),
          sub(
            "Cash balances include linked settlement accounts. Lending is shown separately.",
          ),
        ),
      );
    }
    if (view === "yield")
      return deck(
        tabs,
        !groups.length &&
          !custom.length &&
          box("Lending", sub("No lending history for this selection.")),
        custom.length > 1
          ? $(Axis79Carousel, {
              rows: custom.map((p) => ({ ...p, label: p.name })),
              region: "Lending products",
              unit: "product",
              renderCard: (p) =>
                $(
                  "article",
                  { className: "axis32-slide", key: p.id },
                  productPanel40(app, p),
                ),
            })
          : custom.length
            ? productPanel40(app, custom[0])
            : null,
        ...groups.map((g, i) =>
          $(
            "section",
            { key: g.a.id },
            groups.length > 1 && $("h3", null, g.a.name),
            slide181(
              {
                symbol: lendingSymbol,
                value: lending19(s, g.v).value,
                weight: value ? (100 * lending19(s, g.v).value) / value : 0,
                standalone: true,
              },
              app,
              g.a.id,
              false,
              i,
              groups.length,
            ),
          ),
        ),
        button("Manage lending products", () => app.open("catalog40"), "text"),
      );
    const t =
      view === "all" && (groups.length || custom.length)
        ? growth33(s, scoped, groups, iso())
        : null;
    const pick = (x) =>
      app.setState({
        axis57Holding: chosen?.symbol === x.symbol ? "" : x.symbol,
      });
    return deck(
      tabs,
      items.length
        ? axis57Holdings(app, items, chosen, pick, account)
        : box("Holdings", sub("No open positions.")),
      t &&
        fold(
          "Combined growth · YTD",
          pair("Market gain after fees", t.invalid ? "—" : v6Sign(t.gain)),
          pair("Dividends", usd(t.div)),
          pair("Staking", usd(t.staking)),
          t.other !== 0 && pair("Other income", usd(t.other)),
          pair("Lending · estimated", v6Sign(t.lending)),
          pair("Total growth · estimated", t.invalid ? "—" : v6Sign(t.total)),
          !!(t.invalid || t.stale) &&
            sub("Check missing or older recorded prices."),
        ),
      fold(
        "Gains and account details",
        pair(
          "Unrealized gain / loss",
          v6Sign(
            items.reduce(
              (n, x) => n + (isYield40(x.symbol) ? 0 : x.value - x.basis),
              0,
            ),
          ),
        ),
        pair(
          "Realized trading gain / loss",
          v6Sign(
            scoped.reduce((n, a) => n + (l.realizedByAccount[a.id] || 0), 0),
          ),
        ),
        account && pair("Cash", usd(l.cash[account])),
        account && pair("Total", usd(l.balances[account])),
        axis40InvestmentCoverage(app, account),
        button(
          "Price coverage",
          () =>
            app.go("valuations", {
              valuationSymbol: "",
              valuationCoverage: "scoped",
              valuationCoverageAccount: account,
            }),
          "text",
        ),
      ),
      scoped.some((a) => features40(a).market) &&
        button(
          "+ Buy / sell",
          () =>
            app.open("transactions", null, {
              type: "buy",
              account: account || undefined,
            }),
          "secondary",
        ),
    );
  }
  function axis57Holdings(app, items, chosen, pick, account) {
    const accounts = axis13Scope(app.state.data, app.state, account);
    return axis79AllocationView(app, items, chosen, pick, accounts, iso(), {
      onSelect: (symbol) => app.setState({ axis57Holding: symbol }),
    });
  }
  function axis79AllocationView(
    app,
    items,
    chosen,
    pick,
    accounts,
    end,
    { historical = false, region, onSelect } = {},
  ) {
    const rows = v88Treemap(items.filter((x) => x.value > 0)),
      map = $(
        "div",
        {
          className: "v91-map v110-holdings-map",
          role: "group",
          "aria-label": historical
            ? "Historical allocation treemap"
            : "Portfolio allocation treemap",
        },
        ...rows.map((r, i) =>
          $(
            "button",
            {
              type: "button",
              key: r.symbol,
              className:
                "v91-tile v110-holding-tile" +
                (chosen && chosen.symbol !== r.symbol ? " v91-dim" : "") +
                (chosen?.symbol === r.symbol ? " v91-active" : ""),
              "aria-label":
                (productSymbol40(r.symbol) ? r.name : r.symbol) +
                " " +
                pct(r.weight),
              "aria-pressed": chosen?.symbol === r.symbol,
              style: tileBox22(r, pref181(i, r.color)),
              onClick: () => pick(r),
            },
            tileLabel22(
              r,
              r.symbol === lendingSymbol
                ? "USDC Lending"
                : productSymbol40(r.symbol)
                  ? r.name
                  : r.symbol,
              r.weight,
            ),
          ),
        ),
      ),
      raw = targets18(
        app,
        axis79AssetCards(app.state.data, accounts, items, end),
      ),
      sortKey = historical ? "axis163HistoricalSort" : "axis163Sort",
      dirKey = historical ? "axis163HistoricalDirection" : "axis163Direction",
      selectKey = historical ? "intelAllocationSelected" : "axis57Holding",
      stored = app.state[sortKey] || pref18(sortKey),
      mode = [
        "value",
        "day",
        "percent",
        "total",
        "lifetime",
        "return",
        "weight",
        "income",
        "drift",
      ].includes(stored)
        ? stored
        : "value",
      direction =
        (app.state[dirKey] || pref18(dirKey)) === "asc" ? "asc" : "desc",
      cards = axis163SortAssets(raw, mode, direction),
      change = (nextMode, nextDirection) => {
        store18(sortKey, nextMode);
        store18(dirKey, nextDirection);
        const first = axis163SortAssets(raw, nextMode, nextDirection)[0];
        app.setState({
          [sortKey]: nextMode,
          [dirKey]: nextDirection,
          [selectKey]: first?.symbol || "",
        });
      },
      account = axis79ScopeId(
        axis13Scope(app.state.data, app.state),
        app.state,
      );
    return allocation181(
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
    );
  }
  function overview41(app, accounts, account, w) {
    const z = app.state,
      s = z.data,
      r = report65(s, accounts, w),
      today = iso(),
      daily = result41(s, accounts, "1", today, true);
    const last = r.snapshots.at(-1),
      market = last.holdings.reduce(
        (v, h) => v + (!isYield40(h.symbol) ? h.value : 0),
        0,
      );
    const parts = [
      ["Market", market, "var(--accent)"],
      [
        "Lending",
        last.holdings.reduce(
          (v, h) => v + (isYield40(h.symbol) ? h.value : 0),
          0,
        ),
        "#298879",
      ],
      ["Cash", last.cash, "#ac7135"],
      ["In transit", last.transit, "#8274ad"],
    ].map(([name, value, color]) => ({ name, value: money(value), color }));
    const open = () =>
      app.setState({
        intelTab: "performance",
        intelAnalysisTab: "performance",
        intelAsset65: "",
        trading41: false,
        compare41: false,
      });
    return deck(
      hero(
        big181(
          account ? "Account value" : "Total investment value",
          usd(r.end),
          r.to === today ? "As of today" : date341(r.to),
        ),
        $(
          "div",
          { className: "gain41" },
          $("b", { className: color181(r.gain) }, amount41(r)),
          $("span", null, "Net growth · " + w.label),
          $("b", { className: color181(r.rate) }, amount41(r, true)),
        ),
        pair(
          "Trading today · " + date341(today),
          amount41(daily),
          color181(daily.gain),
        ),
        (quality41(r) || quality41(daily)) &&
          sub(
            [quality41(r), quality41(daily) && "Today · " + quality41(daily)]
              .filter(Boolean)
              .join(" · "),
          ),
        periodBar41(app, w, "overview"),
        $("h3", null, "Value history"),
        trend41(s, r, true),
        info79("Net growth", sub("Excludes deposits and withdrawals.")),
        button("View performance ›", open, "secondary"),
        prices65(app, account),
      ),
      box(
        accounts.length > 1 ? "Account performance" : null,
        accounts.length > 1 &&
          $(
            "div",
            { className: "table41" },
            $(
              "div",
              { className: "columns41" },
              $("span", null, "Account / balance"),
              $("span", null, w.label + " · growth"),
            ),
            ...accounts.map((a) => {
              const v = report65(s, [a], w);
              return $(
                "button",
                {
                  key: a.id,
                  type: "button",
                  className: "row41",
                  "aria-label": "Open " + a.name,
                  onClick: () => app.openAccount(a),
                },
                $(
                  "span",
                  null,
                  $("b", null, a.name),
                  $("small", null, usd(v.end)),
                ),
                $(
                  "span",
                  null,
                  $("b", { className: color181(v.gain) }, amount41(v)),
                  $("small", null, amount41(v, true)),
                ),
              );
            }),
          ),
        button(
          "Compare periods",
          () =>
            app.setState({
              intelTab: "performance",
              intelAnalysisTab: "performance",
              intelAsset65: "",
              compare41: true,
              trading41: false,
            }),
          "text",
        ),
      ),
      box(
        "Portfolio mix",
        sub(date341(r.to)),
        allocation65(app, parts, "Portfolio mix", "intelMix65"),
      ),
    );
  }
  function workspace41(app, forced) {
    const z = app.state,
      s = z.data,
      accounts = axis13Scope(s, z),
      account = axis79ScopeId(accounts, z),
      scoped = axis13Scope(s, z, account),
      section = forced === "portfolio" ? "portfolio" : section41(z);
    const choose = (k) => {
      const next =
        k === "overview" || k === "portfolio" || k === "performance"
          ? { intelTab: k }
          : { intelTab: "analysis", intelAnalysisTab: "income" };
      if (forced) app.go("investments", next);
      else app.setState(next);
    };
    const w = window65(z),
      historical =
        z.intelTab === "allocation" || z.intelHistoricalOpen === true;
    const main = () => {
      if (section === "income") return income65(app, w);
      if (!accounts.length)
        return box(
          "Investments",
          sub(
            "Enable investments or lending on an account to see its performance.",
          ),
          button("View accounts", () => app.go("accounts"), "secondary"),
        );
      if (section === "strategy")
        return axis23RiskPanel(app, market33(scoped), account);
      if (section === "portfolio")
        return deck(
          portfolio181(app, accounts, account),
          !["cash", "yield"].includes(portfolioView40(s, z, account)) &&
            box(
              "Allocation history",
              button(
                historical
                  ? "Hide historical allocation"
                  : "Show historical allocation",
                () =>
                  app.setState({
                    intelTab: "portfolio",
                    intelHistoricalOpen: !historical,
                  }),
                "secondary",
                { "aria-expanded": historical },
              ),
              historical && history25(app, account),
            ),
        );
      return section === "performance"
        ? performance65(app, scoped, account, w)
        : overview41(app, scoped, account, w);
    };
    return $(
      "div",
      { className: "stack invest41" },
      z.page !== "investments" && axis34PriceHeader(app),
      tabs181(
        "Investment section",
        [
          ["overview", "Overview"],
          ["portfolio", "Holdings"],
          ["performance", "Performance"],
          ["income", "Income"],
        ],
        section,
        choose,
      ),
      section !== "income" && accounts.length > 0 && scopeBar41(app, account),
      $("div", { key: section, className: "stack" }, main()),
    );
  }
  function section41(z) {
    if (["income", "strategy", "performance"].includes(z.intelTab))
      return z.intelTab;
    if (!z.intelTab || z.intelTab === "accounts" || z.intelTab === "overview")
      return "overview";
    const v = investmentView35(z);
    return v.section === "portfolio"
      ? "portfolio"
      : v.section === "strategy"
        ? "strategy"
        : v.sub === "income"
          ? "income"
          : "performance";
  }
  function allocation65(app, rows, label, key) {
    const valid = rows.filter((x) => x.value > 0),
      total = valid.reduce((v, x) => v + x.value, 0);
    if (!total) return null;
    const tiles = v88Treemap(valid),
      pick = app.state[key],
      toggle = (x) => app.setState({ [key]: x.name === pick ? "" : x.name });
    const map = $(
      "div",
      {
        className: "v91-map v110-holdings-map",
        role: "group",
        "aria-label": label + " treemap",
      },
      ...tiles.map((x) =>
        $(
          "button",
          {
            type: "button",
            key: x.name,
            style: tileBox22(x, x.color),
            className:
              "v91-tile v110-holding-tile" +
              (x.name === pick ? " v91-active" : ""),
            "aria-pressed": x.name === pick,
            "aria-label": x.name + " " + pct((100 * x.value) / total),
            onClick: () => toggle(x),
          },
          tileLabel22(x, x.name, (100 * x.value) / total),
        ),
      ),
    );
    return $(
      "div",
      { className: "mix65" },
      v110Chart(tiles, map, "Total"),
      $(
        "div",
        null,
        ...rows
          .filter((x) => x.value !== 0)
          .map((x) =>
            button(
              [dot181(x.color, x.name), $("b", null, usd(x.value))],
              () => toggle(x),
              "text",
              {
                className: "btn text mix-row65",
                key: x.name,
                "aria-pressed": pick === x.name,
              },
            ),
          ),
      ),
      rows.some((x) => x.value < 0) &&
        sub("Only positive balances occupy chart space."),
    );
  }
  function v110HoldingsChart(positive, app, a, selected = "", pick = null) {
    const sum = positive.reduce((v, h) => v + h.value, 0);
    if (!sum) return null;
    const rows = v88Treemap(
      positive.map((r, i) => ({
        ...r,
        name: r.symbol,
        color: axis101AssetColor(r.symbol),
        share: (r.value / sum) * 100,
      })),
    );
    const map = $(
      "div",
      {
        className: "v91-map v110-holdings-map",
        role: "group",
        "aria-label": "Holdings treemap",
      },
      ...rows.map((r, i) =>
        $(
          "button",
          {
            type: "button",
            className:
              "v91-tile v110-holding-tile" +
              (selected === r.symbol
                ? " v91-active"
                : selected
                  ? " v91-dim"
                  : ""),
            key: r.symbol,
            "aria-pressed": selected === r.symbol,
            "aria-label":
              (pick ? "Select " : "Open ") +
              r.symbol +
              " " +
              usd(r.value) +
              " " +
              pct(r.share),
            title: r.symbol + " · " + usd(r.value) + " · " + pct(r.share),
            style: tileBox22(r, pref181(i, r.color)),
            onClick: () =>
              pick
                ? pick(r.symbol)
                : app.go("assetDetail", {
                    perfAccount: a.id,
                    perfSelected: r.symbol,
                    assetRange: 30,
                  }),
          },
          tileLabel22(r, r.symbol, r.share),
        ),
      ),
    );
    return $(
      "div",
      { className: "v110-holdings-chart" },
      $(
        "div",
        { className: "v103-flow-heading" },
        $("small", null, "Holdings"),
        $("b", null, usd(sum)),
      ),
      v110Chart(rows, map, "HOLDINGS"),
    );
  }
  return {
    helpers: {
      holdingsTable65,
      holdingUnits76,
      axis79AllocationView,
      section41,
      allocation65,
      v110HoldingsChart,
    },
    enumerable: [
      "positionOverview",
      "positionWithHistory",
      "positionWithEarnings",
      "assetDetail",
      "investments",
      "portfolioTools",
    ],
    methods: {
      positionOverview: function () {
        const s = this.state.data,
          z = this.state,
          sym = z.perfSelected || "",
          a = portfolioScope(s, z.perfAccount),
          ids = new Set(
            portfolioAccounts(s)
              .filter((x) => v6OwnerMatch(x, z))
              .map((x) => x.id),
          ),
          l = lendingView(s, ledger(s, iso())),
          hs = l.holdings.filter(
            (x) =>
              x.symbol === sym && ids.has(x.account) && (!a || x.account === a),
          );
        return $(
          "div",
          { className: "stack" },
          card(
            sym || "Asset",
            "Recorded positions",
            ...hs.map((h) =>
              v6Row(
                displayAccounts(s).find((x) => x.id === h.account)?.name ||
                  s.accounts.find((x) => x.id === h.account)?.name ||
                  h.account,
                displayQuantity(h.shares) + " units · " + displayPrice(h.price),
                usd(h.value),
                () => this.go("accountDetail", { detailAccount: h.account }),
              ),
            ),
            activePriceRows(s).some((r) => r.symbol === sym) &&
              button("Latest saved price", () =>
                this.go("valuations", { valuationSymbol: sym }),
              ),
          ),
          this.performancePanel(),
          (() => {
            let obs = new Map();
            for (const t of axis20Ordered(s))
              if (t.symbol === sym && t.price > 0 && t.date <= iso())
                obs.set(t.date, t.price);
            let dates = [...obs.keys()];
            return dates.length
              ? card(
                  "Recorded unit prices",
                  "Trade prices and saved market observations; gaps are not filled.",
                  chart(
                    dates.map((d) => obs.get(d)),
                    [
                      dates[0],
                      dates[Math.floor(dates.length / 2)],
                      dates.at(-1),
                    ],
                    dates,
                  ),
                )
              : null;
          })(),
        );
      },
      positionWithHistory: function () {
        const z = this.state,
          s = z.data,
          sym = z.perfSelected,
          accounts = axis13Scope(s, z, z.perfAccount);
        if (!sym || !accounts.length) return this.positionOverview();
        const a = accounts[0],
          single = accounts.length === 1,
          observations = dailyObservations(s, sym).filter(
            (o) => o.date <= iso(),
          ),
          last = observations.at(-1);
        const h =
          single &&
          accountInvestmentSummary(s, a).holdings.find((h) => h.symbol === sym);
        const summary = single
          ? card(
              sym,
              a.name + (h ? " · Active position" : " · Closed position"),
              $("div", { className: "account-value" }, usd(h?.value || 0)),
              pair("Units", displayQuantity(h?.shares || 0)),
              h && pair("Remaining cost basis", usd(h.basis)),
              last
                ? $(
                    "div",
                    { className: "cash-row v81-latest-quote" },
                    $(
                      "div",
                      null,
                      $("b", null, "Latest unit price"),
                      $("small", null, last.date + " · " + last.source),
                    ),
                    $("b", null, displayPrice(last.price)),
                  )
                : $("p", { className: "muted" }, "No recorded price."),
            )
          : null;
        return $(
          "div",
          { className: "stack v8-asset-detail" },
          summary,
          v81HistoryPanel(this, s, accounts, sym, observations),
          single
            ? fold(
                "More asset information",
                v6Row("All recorded prices", "", "", () =>
                  this.go("valuations", { valuationSymbol: sym }),
                ),
                v6Row("Portfolio tools", "", "", () =>
                  this.go("portfolioTools", {
                    perfAccount: a.id,
                    perfSelected: sym,
                  }),
                ),
              )
            : fold("Positions and performance tools", this.positionOverview()),
        );
      },
      positionWithEarnings: function () {
        const s = this.state.data,
          z = this.state,
          sym = z.perfSelected,
          ids = portfolioAccounts(s)
            .filter(
              (a) =>
                v6OwnerMatch(a, z) &&
                (!z.perfAccount || a.id === z.perfAccount),
            )
            .map((a) => a.id),
          original = this.positionWithHistory();
        return sym
          ? $(
              "div",
              { className: "stack" },
              v106PerformanceCard(s, sym, ids, this),
              original,
            )
          : original;
      },
      assetDetail: function () {
        const base = this.positionWithEarnings(),
          sym = this.state.perfSelected;
        return sym
          ? $(
              "div",
              { className: "stack" },
              card(
                "Price freshness",
                "Latest recorded trade or valuation price",
                v111PriceBadge(this.state.data, sym),
                $(
                  "p",
                  { className: "fine" },
                  "Prices older than 7 calendar days are flagged; market closures may affect freshness.",
                ),
              ),
              base,
            )
          : base;
      },
      investments: function (forced) {
        return workspace41(this, forced);
      },
      portfolioTools: function () {
        return this.investments("portfolio");
      },
      assetGroupEditor() {
        let s = this.state.data,
          groups = s.assetGroups || [],
          editing = groups.find((g) => g.id === this.state.editGroup),
          symbols = [
            ...new Set([
              ...s.transactions
                .filter((t) => trade(t.type) && t.symbol)
                .map((t) => t.symbol),
              ...(editing?.symbols || []),
            ]),
          ].sort(),
          chosen = this.state.groupSymbols || [],
          name = this.state.groupName || "";
        return $(
          "div",
          { className: "stack" },
          ...groups.map((g) =>
            $(
              "div",
              { className: "list-row", key: g.id },
              $(
                "div",
                null,
                $("b", null, g.name),
                $("small", null, g.symbols.join(", ")),
              ),
              $(
                "div",
                { className: "actions" },
                button(
                  "Edit",
                  () =>
                    this.setState({
                      editGroup: g.id,
                      groupName: g.name,
                      groupSymbols: g.symbols.slice(),
                    }),
                  "text",
                ),
                button(
                  "Delete",
                  async () => {
                    if (
                      !confirm(
                        "Delete this asset group? Holdings are unchanged.",
                      )
                    )
                      return;
                    try {
                      await this.save({
                        ...this.state.data,
                        assetGroups: (this.state.data.assetGroups || []).filter(
                          (x) => x.id !== g.id,
                        ),
                      });
                      this.setState({
                        perfSelected: "",
                        editGroup: null,
                        groupName: "",
                        groupSymbols: [],
                      });
                    } catch (e) {
                      this.notify(e.message);
                    }
                  },
                  "danger text",
                ),
              ),
            ),
          ),
          button(
            "+ New group",
            () =>
              this.setState({
                editGroup: "new",
                groupName: "",
                groupSymbols: [],
              }),
            "secondary",
          ),
          this.state.editGroup &&
            $(
              "form",
              {
                onSubmit: async (e) => {
                  e.preventDefault();
                  let n = name.trim();
                  if (!n || !chosen.length)
                    return this.notify("Enter a name and select assets.");
                  try {
                    let current = this.state.data,
                      list = current.assetGroups || [],
                      g = {
                        id: editing?.id || id(),
                        name: n,
                        symbols: chosen.slice().sort(),
                      };
                    if (
                      list.some(
                        (x) =>
                          x.id !== g.id &&
                          x.name.toLowerCase() === n.toLowerCase(),
                      )
                    )
                      return this.notify("Group name already exists.");
                    await this.save({
                      ...current,
                      assetGroups: [...list.filter((x) => x.id !== g.id), g],
                    });
                    this.setState({
                      editGroup: null,
                      groupName: "",
                      groupSymbols: [],
                      perfMode: "group",
                      perfSelected: g.id,
                    });
                  } catch (err) {
                    this.notify(err.message);
                  }
                },
              },
              $(
                "label",
                { className: "field" },
                $("span", null, "Group name"),
                $("input", {
                  value: name,
                  maxLength: 80,
                  required: true,
                  onChange: (e) => this.setState({ groupName: e.target.value }),
                  placeholder: "e.g. Broad market ETFs",
                }),
              ),
              $("small", null, chosen.length + " selected"),
              $(
                "div",
                { className: "group-picker" },
                symbols.map((sym) =>
                  $(
                    "label",
                    { className: "check-label", key: sym },
                    $("input", {
                      type: "checkbox",
                      checked: chosen.includes(sym),
                      onChange: (e) =>
                        this.setState({
                          groupSymbols: e.target.checked
                            ? [...chosen, sym]
                            : chosen.filter((x) => x !== sym),
                        }),
                    }),
                    sym,
                  ),
                ),
              ),
              $(
                "div",
                { className: "page-actions" },
                $(
                  "button",
                  {
                    className: "btn primary",
                    type: "submit",
                    disabled: this.state.busy,
                  },
                  "Save group",
                ),
                button(
                  "Cancel",
                  () =>
                    this.setState({
                      editGroup: null,
                      groupName: "",
                      groupSymbols: [],
                    }),
                  "text",
                ),
              ),
            ),
        );
      },
      async clearPortfolio() {
        if (this.saving || this.quoteBusy || this.state.busy)
          return this.notify("Finish the current save or price update first.");
        const s = this.state.data,
          count = s.transactions.filter(
            (t) =>
              trade(t.type) &&
              !productSymbol40(t.symbol) &&
              (!v92Enabled(s) || t.symbol !== lendingSymbol),
          ).length;
        if (!count && !s.holdings.length)
          return this.notify("The portfolio is already empty.");
        const msg =
          "Are you sure you want to clear the entire portfolio?\n\nThis removes " +
          count +
          " investment trades, asset transfers and price observations across investment accounts" +
          (v92Enabled(s) ? " (stablecoin lending is retained)" : "") +
          ", plus opening holdings. Bank transactions, cash transfers, dividends, loans, accounts and allocation targets are kept. Brokerage cash balances, net worth and historical returns may be inaccurate until investment history is reimported. If linked, deletion will sync to other devices.\n\nAn encrypted backup will be exported first. Cancel to keep your portfolio.";
        if (!confirm(msg)) return;
        try {
          const next = clearPortfolioData(s);
          await window.FolioVault.backup();
          if (this.state.data !== s || this.saving || this.quoteBusy)
            throw Error(
              "Data changed while preparing the backup. Nothing was cleared; try again.",
            );
          if (
            !confirm(
              "Encrypted backup export started. Have you saved the backup safely? Select OK to permanently clear the portfolio, or Cancel to keep it.",
            )
          )
            return;
          await this.save(next);
          this.setState({
            perfAccount: "",
            perfSelected: "",
            quotePreview: null,
            quoteStatus: "",
          });
          this.notify(
            "Portfolio cleared. Reimport investment history to restore balances.",
          );
        } catch (err) {
          this.notify("Portfolio not cleared: " + err.message);
        }
      },
    },
  };
};
