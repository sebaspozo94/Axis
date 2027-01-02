"use strict";
module.exports = function createPerformance({
  $,
  A18,
  Axis160History,
  ValueChart,
  amount41,
  assetBook65,
  assetReport65,
  axis101AssetColor,
  axis13Pct,
  axis13Scope,
  axis23Risk,
  axis25BarChart,
  axis44Income,
  axis44IncomePanel,
  axis60Attribution,
  axis60Overlap,
  axis60Rebalance,
  axis77InvestmentBridge,
  axis79ScopeId,
  axis80Memo,
  axis93ReturnParts,
  barPlot,
  box,
  breakdown65,
  button,
  card,
  cash33,
  chart,
  color181,
  combinePerformance,
  date341,
  deck,
  displayAccounts,
  downloadReport,
  exposures40,
  fold,
  funding24,
  groups29,
  growth181,
  hero,
  hint18,
  incomeRows57,
  isDistribution65,
  isYield40,
  iso,
  label41,
  lazy18,
  ledger,
  lending19,
  lendingPerformanceRows,
  market33,
  marketSnapshot34,
  matched65,
  metric,
  money,
  note,
  overlapView23,
  pair,
  pct,
  performanceBuckets,
  performanceData,
  performancePath65,
  periodBar41,
  periods41,
  pick18,
  portfolioAccounts,
  priceCoverage32,
  prices65,
  quality41,
  rate341,
  report41,
  report65,
  result41,
  risk65,
  scope29,
  scopeBar41,
  sourceTools70,
  sub,
  tabs181,
  targets24,
  targetsFor26,
  usd,
  v6Owner,
  v6OwnerMatch,
  v6Sign,
  v7Cached,
  v7Line,
  window65,
}) {
  function performance65(app, accounts, account, w) {
    const z = app.state,
      s = z.data,
      base = report65(s, accounts, w, !!z.trading41),
      book = assetBook65(s, base),
      entry = book.get(z.intelAsset65);
    const ids = new Set(scope29(s, accounts).map((a) => a.id));
    const symbols = new Set(book.keys());
    for (const t of s.transactions)
      if (
        t.date <= iso() &&
        t.symbol &&
        !isYield40(t.symbol) &&
        ["buy", "sell", "asset_transfer"].includes(t.type) &&
        (ids.has(t.account) || ids.has(t.to))
      )
        symbols.add(t.symbol);
    for (const p of incomeRows57(s))
      if (
        isDistribution65(p) &&
        p.row.date <= iso() &&
        ids.has(p.account) &&
        p.sym &&
        !isYield40(p.sym)
      )
        symbols.add(p.sym);
    const symbol = symbols.has(z.intelAsset65) ? z.intelAsset65 : "";
    const picker = pick18(
      "Asset",
      symbol,
      [
        ["", account ? "Entire account" : "Entire portfolio"],
        ...[...symbols].sort().map((x) => [x, x]),
      ],
      (intelAsset65) => app.setState({ intelAsset65 }),
    );
    if (symbol && !entry)
      return hero(
        picker,
        periodBar41(app, w, "performance"),
        sub(
          "No position or attributed activity for " +
            symbol +
            " in this period.",
        ),
      );
    const r = entry ? assetReport65(s, base, entry) : base;
    const options = [
      ...new Set(
        s.transactions
          .filter(
            (t) =>
              t.date <= w.to &&
              t.symbol &&
              t.price > 0 &&
              !isYield40(t.symbol) &&
              ["buy", "sell", "price"].includes(t.type),
          )
          .map((t) => t.symbol),
      ),
    ].sort();
    const points = performancePath65(s, r),
      ranked = [...book.values()]
        .filter((x) => x.gain !== null)
        .sort((a, b) => b.gain - a.gain || a.symbol.localeCompare(b.symbol));
    const assetRow = (label, x) =>
      pair(
        label + " · " + x.symbol,
        v6Sign(x.gain) + (x.older ? "*" : ""),
        color181(x.gain),
      );
    const history = () =>
      deck(
        pair("Time-weighted estimate", axis13Pct(r.rate)),
        pair(
          "Money-weighted return",
          r.gain == null || r.partial ? "—" : axis13Pct(r.periodMWR),
        ),
        sub(
          "Time-weighted estimates investment performance. Money-weighted reflects when you added or withdrew money.",
        ),
        symbol && riskPanel65(r, points),
        !symbol &&
          deck(
            $("h3", null, "Market history"),
            sub(
              "Market holdings and brokerage cash only. Includes market income and excludes lending.",
            ),
            axis13Performance(
              app,
              report41(
                s,
                market33(accounts),
                w.k,
                w.to,
                false,
                ["calendar", "custom"].includes(w.k) ? w.from : "",
              ),
            ),
            button(
              z.intelLegacyHistory
                ? "Hide detailed history"
                : "Show detailed history",
              () => app.setState({ intelLegacyHistory: !z.intelLegacyHistory }),
              "secondary",
            ),
            z.intelLegacyHistory && app.performancePanel(),
          ),
      );
    return deck(
      hero(
        picker,
        $(
          "div",
          { className: "toolbar41" },
          pick18(
            "Measure",
            r.trading ? "market" : "net",
            [
              ["net", "Net growth"],
              ["market", "Trading only"],
            ],
            (v) => app.setState({ trading41: v === "market" }),
          ),
          tabs181(
            "Display gains",
            [
              ["usd", "$"],
              ["pct", "%"],
            ],
            z.percent41 ? "pct" : "usd",
            (v) => app.setState({ percent41: v === "pct" }),
          ),
        ),
        periodBar41(app, w, "performance"),
        sub(
          date341(r.from) +
            " – " +
            date341(r.to) +
            " · " +
            (r.trading
              ? "Excludes income, lending and account fees."
              : symbol
                ? "Includes attributed asset earnings."
                : "Includes income and lending after fees."),
        ),
        quality41(r) && sub(quality41(r)),
        performanceChart65(app, r, points, options),
        prices65(app, account, r),
      ),
      box("Performance breakdown", breakdown65(s, r)),
      !symbol &&
        ranked.length > 0 &&
        box(
          "Asset performance",
          assetRow("Best", ranked[0]),
          ranked.length > 1 && assetRow("Worst", ranked.at(-1)),
          sub(
            "Ranked by dollar gain, including closed positions. * Older prices.",
          ),
          ranked.length > 2 &&
            fold("All performers", ...ranked.map((x) => assetRow("Gain", x))),
        ),
      fold(
        symbol ? "Position cash flows" : "Contributions",
        pair("Opening balance", usd(r.start)),
        pair("Inflows", usd(r.contributions)),
        pair("Outflows", usd(r.withdrawals)),
        pair("Net funding", v6Sign(r.net)),
        pair("Closing balance", usd(r.end)),
        sub(
          symbol
            ? "Buys are inflows. Sales and distributions are outflows."
            : "Includes transfers and payouts to other accounts.",
        ),
        !symbol && sourceTools70(app, { account }),
        !symbol && funding24(app, account),
      ),
      comparisonTable65(app, accounts, w, symbol),
      lazy18("Advanced", history),
    );
  }
  function performanceChart65(app, r, points, options) {
    const z = app.state,
      s = z.data,
      percent = !!z.percent41;
    // Prior to the first purchase the return is undefined. Start the rate chart
    // at the funded boundary, retaining a zero baseline only for zero P/L.
    if (percent && points.length && r.start === 0 && r.rate != null) {
      const first = points.findIndex(
        (p) => p.rate != null && p.date > r.fundedFrom,
      );
      if (
        first > 0 &&
        points
          .slice(0, first)
          .every((p) => !p.gain && !p.dividends && !p.staking)
      ) {
        points = [
          { ...points[first - 1], date: r.fundedFrom, rate: 0, withoutRate: 0 },
          ...points.slice(first),
        ];
      }
    }
    const dates = points.map((x) => x.date),
      b = options.includes(z.intelBenchmark65) ? z.intelBenchmark65 : "";
    const compare = matched65(s, r, b),
      metric = percent ? "rate" : "gain",
      counter = percent ? "withoutRate" : "without",
      scale = percent ? 100 : 1;
    const usable =
      points.length &&
      (!percent ||
        (r.rate != null &&
          points.every(
            (p) =>
              Number.isFinite(p.rate) &&
              (r.trading || Number.isFinite(p.withoutRate)),
          )));
    const overlay = !!(
      usable &&
      percent &&
      compare?.series &&
      dates.length === compare.series.length &&
      dates.every(
        (d, i) =>
          d === compare.series[i].date &&
          Math.abs(points[i].rate - compare.series[i].rate) < 1e-9,
      )
    );
    const benchmark = overlay ? compare.benchmark : null;
    const split =
      usable &&
      !r.trading &&
      points.some((p) => Math.abs(p[metric] - p[counter]) > 1e-10);
    return deck(
      usable
        ? $(
            "div",
            { className: "chart-frame" },
            $(ValueChart, {
              key: [
                r.accounts.map((a) => a.id),
                r.symbol,
                r.from,
                r.to,
                r.trading,
                percent,
              ].join("|"),
              dates,
              percent65: percent,
              benchmark65: benchmark,
              benchmarkName65: b,
              values: points.map((p) => scale * p[metric]),
              withoutDividends: split
                ? points.map((p) => scale * p[counter])
                : null,
              dividends65: points.map((p) => p.dividends),
              staking65: points.map((p) => p.staking),
            }),
          )
        : sub(
            r.gain == null
              ? quality41(r)
              : "Insufficient prices or invested capital for this series.",
          ),
      usable &&
        !split &&
        !r.trading &&
        sub("Same return with and without dividends and staking."),
      options.length > 0 &&
        pick18(
          "Compare with",
          b,
          [["", "None"], ...options.map((v) => [v, v + " · price only"])],
          (intelBenchmark65) => app.setState({ intelBenchmark65 }),
        ),
      comparisonPanel65(r, b, compare, overlay),
      compare?.missing &&
        lazy18("Fill missing prices", () =>
          $(Axis160History, { app, symbol: b }),
        ),
    );
  }
  function riskPanel65(r, points) {
    const risk = risk65(r, points);
    return deck(
      pair("Maximum drawdown", axis13Pct(risk.drawdown)),
      pair("Monthly volatility", axis13Pct(risk.volatility)),
      sub(
        date341(r.from) +
          " – " +
          date341(r.to) +
          " · " +
          (r.estimated ? "Estimated using older prices. " : "") +
          "Drawdown uses sampled, flow-adjusted returns and can miss lows between observations. Volatility is the sample standard deviation of complete funded monthly returns (" +
          risk.months +
          " months, minimum two).",
      ),
    );
  }
  function comparisonPanel65(r, b, m, overlay) {
    if (!b) return null;
    const label = r.symbol || "Selected investments";
    if (m.missing)
      return deck(
        sub(
          "A " +
            b +
            " comparison needs prices on two dates in the funded period. " +
            (m.first === m.last
              ? "One price saved on " + date341(m.first) + "."
              : "Saved dates run from " +
                date341(m.first) +
                " to " +
                date341(m.last) +
                "."),
        ),
        sub(
          "Expand the period or use Fill missing prices for recorded holding dates.",
        ),
      );
    const spread = m.rate == null ? null : (m.rate - m.price) * 100;
    const gaps = m.benchmark.some((x) => x == null);
    const chart =
      !overlay &&
      m.series &&
      $(
        "div",
        { className: "chart-frame" },
        $(ValueChart, {
          key: [
            b,
            r.symbol,
            r.accounts.map((a) => a.id),
            m.opening,
            m.end,
            r.trading,
          ].join("|"),
          dates: m.series.map((p) => p.date),
          values: m.series.map((p) => 100 * p.rate),
          percent65: true,
          benchmark65: m.benchmark,
          benchmarkName65: b,
          comparisonName65: label,
        }),
      );
    return $(
      "section",
      { className: "deck181 matched65", "aria-label": "Benchmark comparison" },
      $(
        "b",
        null,
        "Shared dates · " + date341(m.opening) + " – " + date341(m.end),
      ),
      pair(b + " · price return", axis13Pct(m.price)),
      pair(label + " · estimated return", axis13Pct(m.rate)),
      spread != null &&
        pair(
          "Difference (pp)",
          rate341(spread, true).replace("%", ""),
          color181(spread),
        ),
      sub(
        b +
          " excludes payouts." +
          (m.tradePrice
            ? " A trade price substitutes for a missing close."
            : "") +
          (m.observed !== m.opening
            ? " Opening price from " + date341(m.observed) + "."
            : "") +
          (m.estimated ? " The estimate uses older prices." : ""),
      ),
      m.rate == null
        ? sub(
            "The selected investments need prices and invested capital over these same dates.",
          )
        : !m.series
          ? sub("Only the endpoint comparison is available.")
          : deck(
              overlay
                ? sub("Dotted line above · " + b)
                : $(
                    "div",
                    { className: "lines652" },
                    $("span", null, label),
                    $("span", null, b),
                  ),
              gaps && sub("Price gaps over seven days are left blank."),
            ),
      chart,
    );
  }
  function comparisonTable65(app, accounts, w, symbol) {
    const z = app.state,
      s = z.data,
      percent = !!z.percent41,
      compare = !!z.compare41 || z.intelTab === "accounts",
      trading = !!z.trading41;
    const left = z.left41 || "1",
      right = z.right41 || "7",
      keys = compare ? [left, right] : [w.k];
    const change = (k, v) =>
      app.setState({
        [k]: v,
        ...(v === (k === "left41" ? right : left)
          ? {
              [k === "left41" ? "right41" : "left41"]:
                k === "left41" ? left : right,
            }
          : {}),
      });
    if (!compare && accounts.length === 1)
      return button(
        "Compare periods",
        () => app.setState({ compare41: true, intelTab: "performance" }),
        "secondary",
      );
    const details = accounts.map((a) => ({
      a,
      values: keys.map((k) => {
        const r = compare
          ? result41(s, [a], k, w.to, trading)
          : report65(s, [a], w, trading);
        if (!symbol) return r;
        const entry = assetBook65(s, r).get(symbol);
        return entry
          ? assetReport65(s, r, entry)
          : { ...r, end: 0, gain: null, rate: null };
      }),
    }));
    return box(
      "Account performance",
      button(
        "Compare periods",
        () => app.setState({ compare41: !compare, intelTab: "performance" }),
        compare ? "primary" : "secondary",
        { "aria-pressed": compare },
      ),
      compare &&
        deck(
          sub(
            "Both comparisons end " +
              date341(w.to) +
              ". The chart above keeps its selected dates.",
          ),
          $(
            "div",
            { className: "compare41" },
            pick18("First period", left, periods41, (v) => change("left41", v)),
            pick18("Second period", right, periods41, (v) =>
              change("right41", v),
            ),
          ),
        ),
      $(
        "div",
        { className: "table41" + (compare ? " double41" : "") },
        $(
          "div",
          { className: "columns41" },
          $("span", null, symbol || "Account / balance"),
          ...keys.map((k) =>
            $("span", { key: k }, compare ? label41(k) : w.label),
          ),
        ),
        ...details.map(({ a, values }) =>
          $(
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
              $("small", null, usd(values[0].end)),
            ),
            ...values.map((r) =>
              $(
                "span",
                { key: r.k },
                $(
                  "b",
                  { className: color181(percent ? r.rate : r.gain) },
                  amount41(r, percent),
                ),
              ),
            ),
          ),
        ),
      ),
      details.some((d) => d.values.some((r) => r.estimated)) &&
        sub("* Uses older prices. Changes may span a longer period."),
      details.some((d) =>
        d.values.some((r) => (percent ? r.rate : r.gain) == null),
      ) && sub("— No comparable prices or insufficient capital."),
      priceCoverage32(app, details, keys),
    );
  }
  function axis13Performance(app, r) {
    const z = app.state,
      limited = r.quality.stale > 0 || r.counts.staleTransfer > 0,
      coverage = r.quality.positions
        ? (100 * r.quality.recent) / r.quality.positions
        : null;
    return $(
      "div",
      { className: "stack" },
      axis93PerformanceCard(app, r),
      lazy18("Asset and income breakdown", () => [
        axis60Attribution(app, r),
        axis44IncomePanel(app, r),
      ]),
      fold(
        "Market data & return methods",
        sub(
          r.invalid
            ? "Missing required transfer or valuation data"
            : limited
              ? "Indicative estimates · incomplete price history"
              : "Based on recorded account history",
        ),
        $(
          "div",
          { className: "insight23" },
          hint18(
            r.from +
              " → " +
              r.to +
              " · " +
              (limited ? "Includes older prices." : "Selected period."),
          ),
          r.fundedDays > 0 &&
            r.fundedDays < r.duration &&
            hint18(
              "Return window · " +
                r.fundedFrom +
                " → " +
                r.fundedTo +
                " · " +
                r.fundedDays +
                " days",
            ),
          fold(
            "Return methods",
            hint18(
              "Time-weighted return links monthly Modified Dietz estimates, weighting external flows by time invested. The first deposit and final full withdrawal bound the return window when opening or closing balances are zero. Money-weighted return uses dated XIRR over that window.",
            ),
            r.fundedDays >= 365 &&
              v7Line("Annualized time-weighted", axis13Pct(r.annualTWR)),
            r.fundedDays >= 365 &&
              v7Line("Annualized money-weighted", axis13Pct(r.irr)),
            hint18(
              "A dash means missing prices, insufficient invested capital or no unambiguous rate. Trading fees and investment earnings are already reflected in portfolio value.",
            ),
          ),
        ),
        v7Line(
          "Recent valuation coverage",
          coverage === null
            ? "No holdings"
            : coverage.toFixed(1) + "% of position observations",
        ),
        v7Line(
          "Stale / missing observations",
          r.quality.stale + " / " + r.quality.missing,
        ),
        ...r.warnings.map((w) => $("p", { className: "fine", key: w }, w)),
        limited &&
          $(
            "p",
            { className: "fine" },
            "Some prices are carried forward more than 7 days. Returns and dollar gains may differ from actual market performance.",
          ),
        button(
          "Review saved prices",
          () =>
            app.go("valuations", {
              valuationSymbol: "",
              valuationCoverage: "scoped",
              valuationCoverageAccount: z.intelAccount || "",
            }),
          "text",
        ),
      ),
      fold(
        "Monthly return details",
        ...r.periods
          .slice()
          .reverse()
          .map((p) =>
            $(
              "div",
              { className: "v7-note", key: p.to },
              $("b", null, p.from + " → " + p.to),
              v7Line("Net flows", v6Sign(p.flow)),
              v7Line("Gain / loss", r.invalid ? "—" : v6Sign(p.gain)),
              v7Line("Estimated return", r.invalid ? "—" : axis13Pct(p.return)),
            ),
          ),
      ),
      button(
        "Download investment performance (CSV)",
        () =>
          downloadReport(
            [
              "From",
              "To",
              "Opening",
              "Closing",
              "Net external flows",
              "Gain",
              "Estimated return %",
            ],
            r.periods.map((p) => [
              p.from,
              p.to,
              p.opening,
              p.closing,
              p.flow,
              r.invalid ? "" : p.gain,
              r.invalid || p.return === null ? "" : p.return * 100,
            ]),
            "axis-investment-performance",
          ),
        "text",
      ),
    );
  }
  function axis93PerformanceCard(app, r) {
    const s = app.state.data,
      q = v7Cached(
        s,
        JSON.stringify([
          "return-bridge",
          r.accounts.some((a) => a.marketOnly),
          r.from,
          r.to,
          r.accounts.map((a) => a.id),
        ]),
        () => axis77InvestmentBridge(s, r),
      ),
      income = v7Cached(
        s,
        JSON.stringify([
          "axis44-income",
          r.accounts.some((a) => a.marketOnly),
          r.accounts.map((a) => a.id),
          r.from,
          r.to,
        ]),
        () => axis44Income(s, scope29(s, r.accounts), r.from, r.to),
      ),
      m = axis93ReturnParts(r, q, income);
    if (m) {
      const delta = groups29(s)
        .filter((g) => g.v && r.accounts.some((a) => a.id === g.a.id))
        .reduce(
          (n, g) =>
            n +
            lending19(s, g.v, r.to).baseEarnings -
            lending19(s, g.v, r.snapshots[0].date).baseEarnings,
          0,
        );
      if (delta && !r.accounts.some((a) => a.marketOnly)) {
        m.parts.find(([k]) => k === "Unrealized P/L change")[1] -= delta;
        m.parts.push(["Vault growth incl. redemptions", money(delta)]);
      }
    }
    return growth181(app, r, q, m);
  }
  function axis23RiskPanel(app, accounts, account) {
    const z = app.state,
      s = z.data,
      p = marketSnapshot34(s, z, iso(), account),
      q = axis23Risk(p, account ? targetsFor26(s, account) : [], {
        showTargets: !!account,
        shock: z.intelShock ?? 20,
      }),
      fmt = (v) => (v === null ? "—" : pct(v)),
      complete = !q.missing && !q.stale,
      rows = q.rows.slice(0, 8);
    const key =
      z.page === "strategy"
        ? z.tool41
        : z.intelAnalysisTab === "rebalance"
          ? "rebalance"
          : z.intelTab === "risk"
            ? "risk"
            : z.tool41;
    const view = ["risk", "overlap", "institutions", "providers"].includes(key)
      ? "diversity"
      : ["history65", "stress"].includes(key)
        ? "risk"
        : key
          ? "allocation"
          : z.strategy82 || "allocation";
    return $(
      "div",
      { className: "stack" },
      tabs181(
        "Strategy view",
        [
          ["allocation", "Allocation"],
          ["diversity", "Diversification"],
          ["risk", "Risk"],
        ],
        view,
        (strategy82) => app.setState({ strategy82, tool41: "" }),
      ),
      view === "allocation"
        ? deck(
            strategyTool41(
              app,
              "targets",
              "Allocation targets",
              account
                ? pct(q.weightTotal) + " assigned · Market assets only"
                : "Choose an account to set targets",
              () => targets24(app, account, q),
            ),
            strategyTool41(
              app,
              "rebalance",
              "Rebalance",
              account
                ? "Preview a contribution or trades"
                : "Choose one account to preview trades",
              () => rebal181(app, account),
            ),
            strategyTool41(
              app,
              "groups",
              "Asset groups",
              "Manage custom groups",
              () => app.assetGroupEditor(),
            ),
          )
        : view === "diversity"
          ? deck(
              strategyTool41(
                app,
                "risk",
                "Market concentration",
                q.invested
                  ? "Largest position · " + fmt(q.topOne)
                  : "No positive market positions",
                () =>
                  card(
                    "Portfolio risk",
                    date341(p.date) +
                      " · Ticker exposure excludes underlying fund holdings",
                    $(
                      "div",
                      { className: "metrics" },
                      metric("INVESTED ASSETS", usd(q.invested)),
                      metric("LARGEST POSITION", fmt(q.topOne)),
                      metric("TOP THREE", fmt(q.topThree)),
                      metric(
                        "EFFECTIVE POSITIONS",
                        q.effective === null ? "—" : q.effective.toFixed(1),
                      ),
                    ),
                    !complete &&
                      $(
                        "p",
                        { className: "fine" },
                        "Valuations: " +
                          q.stale +
                          " stale and " +
                          q.missing +
                          " missing positions. Concentration and stress use recorded values and may be incomplete.",
                      ),
                    rows.length
                      ? axis25BarChart(
                          rows.map((x) => ({
                            label: x.symbol,
                            values: [x.weight],
                            colors: [axis101AssetColor(x.symbol)],
                          })),
                          { label: "Portfolio ticker weights", format: pct },
                        )
                      : $(
                          "p",
                          { className: "fine" },
                          "No positive recorded holdings.",
                        ),
                    fold(
                      "Position details",
                      ...rows.map((x) =>
                        v7Line(x.symbol + " · " + pct(x.weight), usd(x.value)),
                      ),
                    ),
                    $(
                      "p",
                      { className: "fine" },
                      "Effective positions = 1 / sum of squared ticker weights. Cash is excluded. Funds may overlap; a ticker count is not a measure of underlying security diversification.",
                    ),
                  ),
              ),
              exposures40(app, s, z, account),
              strategyTool41(
                app,
                "overlap",
                "Fund overlap",
                "Shared tickers and manual fund comparisons",
                () => overlapView23(app, { accounts, snapshots: [p] }, account),
              ),
            )
          : deck(
              strategyTool41(
                app,
                "history65",
                "Drawdown & volatility",
                "Historical portfolio returns · " + window65(z).label,
                () => {
                  const w = window65(z),
                    r = report65(s, axis13Scope(s, z, account), w);
                  return deck(
                    periodBar41(app, w, "strategy"),
                    riskPanel65(r, performancePath65(s, r)),
                  );
                },
              ),
              strategyTool41(
                app,
                "stress",
                "Market stress test",
                "−" + q.shock + "% scenario · " + v6Sign(q.impact),
                () =>
                  deck(
                    $(
                      "p",
                      { className: "fine" },
                      "Uniform decline in recorded positive holdings; cash and debt unchanged",
                    ),
                    $(
                      "label",
                      { className: "field" },
                      $("span", null, "Hypothetical decline (%)"),
                      $("input", {
                        type: "range",
                        min: 0,
                        max: 60,
                        step: 5,
                        value: q.shock,
                        onChange: (e) =>
                          app.setState({ intelShock: Number(e.target.value) }),
                      }),
                    ),
                    v7Line("Market shock", "−" + q.shock + "%"),
                    v7Line("Estimated change", v6Sign(q.impact)),
                    v7Line(
                      "Current / stressed net value",
                      usd(q.netValue) + " / " + usd(q.stressValue),
                    ),
                    q.margin > 0 &&
                      v7Line("Negative cash / margin", usd(q.margin)),
                    axis25BarChart(
                      [
                        { label: "Current", values: [q.netValue] },
                        {
                          label: "Stressed",
                          values: [q.stressValue],
                          colors: ["var(--danger)"],
                        },
                      ],
                      { label: "Hypothetical market decline" },
                    ),
                    $(
                      "p",
                      { className: "fine" },
                      "Scenario, not a forecast. No leverage liquidation, correlation model or cash flow assumptions.",
                    ),
                  ),
              ),
            ),
    );
  }
  function strategyTool41(app, key, title, summary, body) {
    const z = app.state,
      open =
        (z.page === "strategy"
          ? z.tool41
          : z.intelAnalysisTab === "rebalance" && z.intelTab === "analysis"
            ? "rebalance"
            : z.intelTab === "risk"
              ? "risk"
              : z.tool41) === key;
    return $(
      "section",
      { className: "card tool41", key },
      button(
        $("span", null, $("b", null, title), $("small", null, summary)),
        () => app.setState({ tool41: open ? "" : key }),
        "text",
        { "aria-expanded": open, "aria-label": title },
      ),
      open && $("div", { className: "stack" }, body()),
    );
  }
  function axis60OverlapPanel(app) {
    const z = app.state,
      a = z.axis60OverlapA || "",
      b = z.axis60OverlapB || "",
      field = (key, label, value) =>
        $(
          "label",
          { className: "field" },
          $("span", null, label),
          $("textarea", {
            rows: 4,
            value,
            placeholder: "AAPL, 5.2",
            onChange: (e) => app.setState({ [key]: e.target.value }),
          }),
        );
    let q = null,
      error = "";
    if (a.trim() && b.trim())
      try {
        q = axis60Overlap(a, b);
      } catch (e) {
        error = e.message;
      }
    return fold(
      "ETF holdings overlap · manual comparison",
      $(
        "small",
        { className: "fine" },
        "Paste security identifiers and percentage weights from each fund issuer on the same date. Use the same identifier convention. Inputs are temporary, not saved. No fund holdings are fetched or assumed.",
      ),
      field("axis60OverlapA", "Fund A holdings", a),
      field("axis60OverlapB", "Fund B holdings", b),
      error && $("p", { className: "negative" }, error),
      q &&
        $(
          "div",
          { className: "stack" },
          v7Line("Input coverage A / B", pct(q.a) + " / " + pct(q.b)),
          v7Line(
            "Minimum observed weighted overlap",
            pct(q.rows.reduce((n, x) => n + x.value, 0)),
          ),
          ...q.rows.slice(0, 6).map((x) => v7Line(x.symbol, pct(x.value))),
          q.rows.length > 6 &&
            fold(
              "More overlapping holdings",
              ...q.rows.slice(6).map((x) => v7Line(x.symbol, pct(x.value))),
            ),
        ),
    );
  }
  function rebal181(app, account) {
    if (!account)
      return box(
        "Rebalance",
        hint18("Select one investment account to preview a contribution."),
      );
    const z = app.state,
      s = z.data,
      accounts = market33(axis13Scope(s, z, account)),
      r = axis80Memo(s, ["rebalance181", v6Owner(z), account, iso()], () =>
        axis23Risk(
          marketSnapshot34(s, z, iso(), account),
          targetsFor26(s, account),
          { showTargets: true },
        ),
      );
    const freeCash = cash33(s, accounts, ledger(s, iso()).cash);
    const amount =
        z.cashSource70 && z.cashSource70 !== account
          ? 0
          : (z.axis60Contribution ?? 0),
      sales = !!z.sales18,
      rows = A18.trades(r, amount, sales, axis60Rebalance(r, amount)),
      view = z.preview181;
    const table = (rows || r.drift).slice().sort((a, b) => b.actual - a.actual);
    const total = table.reduce((a, x) => a + (x.change || 0), 0);
    return deck(
      hero(
        $(
          "div",
          { className: "big181" },
          $("span", null, "New contribution"),
          $(
            "label",
            { className: "money181" },
            "$",
            $("input", {
              "aria-label": "Additional contribution ($)",
              value: amount,
              type: "number",
              inputMode: "decimal",
              min: 0,
              max: 1e9,
              step: 0.01,
              onChange: (e) =>
                app.setState({
                  cashSource70: account,
                  axis60Contribution:
                    e.target.value === "" ? "" : +e.target.value,
                  preview181: false,
                }),
            }),
          ),
          sub(
            "Projected value · " +
              (Number.isFinite(amount) && amount >= 0
                ? usd(r.invested + amount)
                : "—"),
          ),
        ),
        freeCash > 0 &&
          button(
            "Use recorded cash · " + usd(freeCash),
            () =>
              app.setState({
                cashSource70: account,
                axis60Contribution: freeCash,
                sales18: false,
                preview181: false,
              }),
            "secondary",
          ),
        tabs181(
          "Preview method",
          [
            ["add", "Add cash only"],
            ["sell", "Allow sales"],
          ],
          sales ? "sell" : "add",
          (v) => app.setState({ sales18: v === "sell", preview181: false }),
        ),
        sub(
          sales
            ? "Model trades to reach target weights."
            : "Split cash in proportion to target shortfalls.",
        ),
      ),
      box(
        view
          ? "Projected allocation"
          : sales
            ? "Suggested trades"
            : "Suggested purchases",
        rows &&
          table.length > 0 &&
          $(
            "table",
            { className: "table181" },
            $(
              "thead",
              null,
              $(
                "tr",
                null,
                ...[
                  "Asset",
                  "Now",
                  "Target",
                  view ? "After" : sales ? "Change" : "Buy",
                ].map((x) => $("th", { key: x }, x)),
              ),
            ),
            $(
              "tbody",
              null,
              ...table.map((x) =>
                $(
                  "tr",
                  { key: x.symbol },
                  $("th", null, x.symbol),
                  $("td", null, pct(x.actual)),
                  $("td", null, x.target == null ? "—" : pct(x.target)),
                  $(
                    "td",
                    { className: x.change < 0 ? "negative" : "accent181" },
                    view && rows
                      ? pct(x.after)
                      : x.change
                        ? usd(x.change)
                        : "—",
                  ),
                ),
              ),
            ),
          ),
        rows
          ? [
              pair("Net contribution", usd(total)),
              note(
                rows
                  .filter((x) => x.change)
                  .slice(0, 4)
                  .map((x) => x.symbol + " → " + pct(x.after))
                  .join(" · ") || "Enter an amount to preview purchases.",
              ),
            ]
          : note(
              r.stale || r.missing
                ? "Refresh prices for this account before calculating purchases."
                : !r.invested
                  ? "Add a recorded holding to this account first."
                  : !r.validTargets
                    ? "Set targets for this account · " +
                      pct(r.weightTotal) +
                      " assigned. Include every holding, even at 0%, and reach 100%."
                    : "Enter a contribution from $0 to $1 billion.",
            ),
        !rows && (r.stale || r.missing)
          ? button(
              "Review prices",
              () =>
                app.go("valuations", {
                  valuationCoverage: "scoped",
                  valuationCoverageAccount: account,
                }),
              "secondary",
            )
          : !rows &&
              !r.validTargets &&
              button(
                "Edit targets",
                () => app.setState({ tool41: "targets" }),
                "secondary",
              ),
      ),
      rows &&
        button(
          view ? "Show suggested amounts" : "Preview new allocation",
          () => app.setState({ preview181: !view }),
          "primary",
        ),
      sub(
        "Preview only. Excludes cash, fees, taxes and trading limits. No orders are placed.",
      ),
    );
  }
  return {
    helpers: {
      performance65,
      axis23RiskPanel,
      strategyTool41,
      axis60OverlapPanel,
    },
    enumerable: ["strategy"],
    methods: {
      performancePanel() {
        let s = this.state.data,
          z = this.state,
          range = z.perfRange || "all",
          mode = z.perfMode || "asset",
          groups = s.assetGroups || [],
          names = new Map(displayAccounts(s).map((a) => [a.id, a.name])),
          first = s.transactions
            .filter((t) => ["buy", "sell", "asset_transfer"].includes(t.type))
            .reduce((d, t) => (t.date < d ? t.date : d), iso()),
          days =
            range === "all"
              ? Math.max(
                  1,
                  Math.round(
                    (Date.parse(iso()) - Date.parse(first)) / 86400000,
                  ) + 1,
                )
              : Number(range),
          p = performanceData(s, days),
          eligible = new Set(
            portfolioAccounts(s)
              .filter((a) => v6OwnerMatch(a, z))
              .map((a) => a.id),
          ),
          account = eligible.has(z.perfAccount) ? z.perfAccount : "",
          rows = lendingPerformanceRows(s, p.rows).filter(
            (r) =>
              (!account || r.account === account) && eligible.has(r.account),
          ),
          buckets = performanceBuckets(rows, mode, groups, names).sort((a, b) =>
            a.name.localeCompare(b.name),
          ),
          chosen = buckets.find((b) => b.id === z.perfSelected),
          all = combinePerformance(chosen ? chosen.rows : rows, p.dates),
          last = all.values.at(-1) || 0,
          options = buckets.map((b) => ({ value: b.id, label: b.name })),
          format = (v) => (v > 0 ? "+" : "") + usd(v),
          labels = [p.start, p.dates[Math.floor(days / 2)], p.end],
          value = all.marketValues.at(-1) || 0,
          basis = all.basisValues.at(-1) || 0;
        let sel = (label, value, opts, change) =>
          $(
            "label",
            { className: "field" },
            $("span", null, label),
            $(
              "select",
              { value, onChange: (e) => change(e.target.value) },
              opts.map((o) =>
                $("option", { key: o.value, value: o.value }, o.label),
              ),
            ),
          );
        return card(
          "Investment history",
          (account
            ? names.get(account) || account
            : "All investment accounts") +
            " · Choose an asset or group. Both charts use the same dates.",
          $(
            "div",
            { className: "segmented" },
            [
              ["1", "1D"],
              ["7", "1W"],
              ["30", "1M"],
              ["90", "3M"],
              ["365", "1Y"],
              ["all", "All"],
            ].map(([d, label]) =>
              button(
                label,
                () => this.setState({ perfRange: d }),
                range === d ? "selected" : "text",
                { key: d },
              ),
            ),
          ),
          $(
            "div",
            { className: "filter-grid" },
            sel(
              "Breakdown",
              mode,
              [
                { value: "asset", label: "Assets" },
                { value: "account", label: "Accounts" },
                { value: "group", label: "Asset groups" },
              ],
              (v) => this.setState({ perfMode: v, perfSelected: "" }),
            ),
          ),
          sel(
            "View",
            chosen?.id || "",
            [{ value: "", label: "All selected investments" }, ...options],
            (v) => this.setState({ perfSelected: v }),
          ),
          $(
            "div",
            { className: "metrics" },
            (chosen || z.page === "assetDetail") &&
              metric("Holding value", usd(value), "Last recorded prices"),
            metric("Open cost basis", usd(basis), "Remaining invested cost"),
            (chosen || z.page === "assetDetail") &&
              metric(
                "Unrealized gain / loss",
                format(value - basis),
                "Current holdings vs cost",
                value >= basis ? "positive" : "negative",
              ),
            metric(
              "Period gain / loss",
              format(last),
              p.start + " → " + p.end,
              last >= 0 ? "positive" : "negative",
            ),
            metric(
              "Investment income",
              usd(all.income),
              "Paid distributions · included in period gain",
            ),
          ),
          $("h3", null, "Market value over time"),
          chart(all.marketValues, labels, p.dates),
          chosen &&
            mode === "asset" &&
            chosen.id !== "(Unallocated income)" &&
            z.page !== "assetDetail" &&
            button(
              "Unit price history · " + chosen.name,
              () =>
                this.go("assetDetail", {
                  perfAccount: account,
                  perfSelected: chosen.id,
                  perfMode: "asset",
                }),
              "text",
            ),
          $("h3", null, "Cumulative gain / loss over selected period"),
          chart(all.values, labels, p.dates),
          $(
            "small",
            { className: "muted" },
            "Gains exclude new purchases and sales cash flows; include trading fees and identifiable paid distributions. " +
              (all.missingDays
                ? all.missingDays +
                  " position-days without a new observed price; earlier prices carried forward. "
                : "") +
              (all.stale
                ? all.stale + " current position(s) have older prices. "
                : "") +
              "Estimates based on recorded prices, not guaranteed daily market closes.",
          ),
          fold(
            "Gain / loss by " + mode,
            barPlot(
              buckets.map((b) => ({
                name: b.name,
                value: combinePerformance(b.rows, p.dates).values.at(-1),
              })),
              { empty: "No recorded gains or losses." },
            ),
          ),
          fold(
            "Calculation",
            $(
              "p",
              { className: "fine" },
              "Market value is units held × last recorded price. Period gain is closing market value minus opening market value, minus purchases and incoming asset transfers, plus sales, outgoing asset transfers and identifiable cash distributions. Fees are included. All begins the day before the first recorded trade. Unallocated investment income is shown separately. Groups can overlap. Missing observations are carried forward, not invented.",
            ),
          ),
        );
      },
      strategy: function () {
        const z = this.state,
          accounts = axis13Scope(z.data, z),
          account = axis79ScopeId(accounts, z);
        if (!accounts.length)
          return box(
            "Investment strategy",
            sub("No investment accounts in this view."),
            button("View accounts", () => this.go("accounts"), "secondary"),
          );
        return $(
          "div",
          { className: "stack invest41" },
          scopeBar41(this, account),
          axis23RiskPanel(
            this,
            market33(axis13Scope(z.data, z, account)),
            account,
          ),
        );
      },
    },
  };
};
