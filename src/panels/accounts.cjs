"use strict";
module.exports = function createAccounts({
  $,
  Axis79Carousel,
  Conditional24,
  F6,
  ValueChart,
  accountHistory41,
  accountInvestmentSummary,
  accountMetrics41,
  accountOwner,
  amount41,
  axis20Ordered,
  axis32AccountInvestments,
  axis79ScopeUpdate,
  axis80Memo,
  axis80Snapshot,
  axis96Replay,
  button,
  card,
  cashChoice27,
  cashSettings27,
  chart,
  chart181,
  color181,
  combinedBalances341,
  configure40,
  date341,
  dayShift,
  days21,
  displayAccounts,
  field,
  fmt181,
  fold,
  gainModes58,
  gainPlot58,
  gainRanges58,
  groups29,
  hint18,
  history295,
  isYield40,
  iso,
  label41,
  lazy18,
  ledger,
  lending19,
  lendingAccounts,
  loanAccount,
  money,
  pair,
  payouts57,
  pct,
  posKey,
  quality41,
  rate341,
  result41,
  savings191,
  savingsYield23,
  scope29,
  sub,
  totals29,
  trade,
  usd,
  v103AccountAnalysis,
  v111AccountStatus,
  v111Status,
  v111StatusLabel,
  v6Row,
  v6Scope,
  v6Sign,
  v7Cached,
  v7Line,
  validate,
  yieldView23,
}) {
  function coinbase29(app, g) {
    const z = app.state,
      s = z.data,
      { a, v, cash } = g,
      l = axis80Snapshot(s).l,
      b = totals29(s, l),
      q = v && lending19(s, v),
      available = b.cash[a.id] || 0,
      crypto = accountInvestmentSummary(s, a, l);
    const transfer = (buy) =>
      app.open("transactions", null, {
        type: "transfer",
        account: buy ? cash?.id || a.id : v.id,
        to: buy ? v.id : cash?.id || a.id,
        route29: {
          type: "Other Movement",
          category: "Internal Transfer",
          subcategory: "Between Accounts",
        },
      });
    const result = result41(s, [a], "year"),
      h = history295(
        s,
        g,
        window.AxisInvestment.days(result.snapshots[0].date, result.to),
      ),
      { dates, rows } = h,
      total = rows.at(-1).value,
      transit = rows.at(-1).transit;

    const detail = [
      v && {
        name: "USDC Lending",
        value: q.value,
        trend: (r) =>
          r.holdings
            .filter((x) => x.account === v.id)
            .reduce((n, x) => n + x.value, 0),
        body: [
          pair(
            "Lifetime earnings · estimated",
            v6Sign(q.total),
            color181(q.total),
          ),
          pair("Last verified rate", date341(q.observed) || "Unavailable"),
          q.unverified > 0 && sub("Estimated share quantity"),
          $(
            "div",
            { className: "controls295" },
            button("Lend", () => transfer(true)),
            button("Withdraw", () => transfer(false)),
            button("Register rewards", () =>
              app.setState({
                modal: {
                  kind: "earnings106",
                  earningKind: "lending",
                  source: v.id,
                },
              }),
            ),
            button("Update balance", () => {
              app.openAccount(v);
              app.setState({ update29: v.id });
            }),
          ),
          button("Lending & earnings", () => app.openAccount(v), "secondary"),
        ],
      },
      {
        name: "Crypto",
        value: crypto.value,
        trend: (r) =>
          r.holdings
            .filter((x) => x.account === a.id && !isYield40(x.symbol))
            .reduce((n, x) => n + x.value, 0),
        body: [
          pair("Open positions", crypto.holdings.length),
          pair("Cost basis", usd(crypto.basis)),
          pair(
            "Realized P/L",
            v6Sign(crypto.realized),
            color181(crypto.realized),
          ),
          pair(
            "Unrealized P/L",
            v6Sign(crypto.unrealized),
            color181(crypto.unrealized),
          ),
          button("Crypto transactions", () => app.openActivity(a), "secondary"),
        ],
      },
      {
        name: "Cash",
        value: available,
        trend: (r) => r.cash,
        body: [
          sub("Brokerage cash · included in the Coinbase balance"),
          transit !== 0 && pair("In transit", usd(transit)),
          cash &&
            fold(
              "Cash reconciliation",
              pair("Trading cash", usd(l.cash[a.id] || 0)),
              pair("Settlement cash", usd(l.cash[cash.id] || 0)),
              cash.coinbaseParent === a.id
                ? sub("Merged into Coinbase")
                : button(
                    "Merge Coinbase cash",
                    () => app.merge294({ source: cash.id, destination: a.id }),
                    "secondary",
                  ),
            ),
          button(
            "Transfer cash",
            () =>
              app.open("transactions", null, {
                type: "transfer",
                account: cash?.id || a.id,
                route29: {
                  type: "Other Movement",
                  category: "Internal Transfer",
                  subcategory: "Between Accounts",
                },
              }),
            "secondary",
          ),
        ],
      },
    ].filter(Boolean);
    return $(
      "div",
      { className: "stack v8-detail", key: a.id },
      $(
        "section",
        {
          className: "card v8-account-top",
          "aria-label": "Combined investment balance",
        },
        $(
          "div",
          { className: "card-head" },
          $(
            "div",
            null,
            $("h2", null, a.name),
            $(
              "p",
              { className: "muted" },
              [accountOwner(a), "Brokerage", a.institution]
                .filter(Boolean)
                .join(" · "),
            ),
          ),
        ),
        $("div", { className: "account-value" }, usd(total)),
        accountMetrics41(app, a, result),
        pair("Cash", usd(available)),
        button(
          "View transactions",
          () => app.openActivity({ id: "view:coinbase-all:" + a.id }),
          "secondary",
        ),
        fold(
          "Account actions & details",
          button(
            "Portfolio allocation",
            () =>
              app.go("investments", {
                intelTab: "portfolio",
                ...axis79ScopeUpdate(a.id),
              }),
            "secondary",
          ),
          !a.archived &&
            button(
              "+ Add transaction",
              () =>
                app.open("transactions", null, {
                  account: cash?.id || a.id,
                  type: "expense",
                }),
              "primary",
            ),
          button("Undo last change", () => app.undoStructure(), "secondary", {
            disabled: !app.structuralUndo,
          }),
          v &&
            sub(
              "Lending is excluded from spendable cash. USDC valued at $1. Lending carries protocol, credit and liquidity risk.",
            ),
        ),
      ),
      accountHistory41(app, result),
      $(Axis79Carousel, {
        rows: detail,
        region: "Coinbase breakdown",
        unit: "component",
        renderCard: (x, i) =>
          $(
            "article",
            {
              key: x.name,
              className: "axis32-slide box181 hero181 asset181",
              "aria-label": x.name + " breakdown",
            },
            $(
              "div",
              { className: "line181" },
              $(
                "h2",
                null,
                x.name +
                  (total > 0 ? " · " + pct((100 * x.value) / total) : ""),
              ),
              $("span", { className: "sr181" }, i + 1 + " of " + detail.length),
            ),
            $(
              "div",
              { className: "axis32-current big181" },
              $("span", null, "Current value"),
              $("strong", null, usd(x.value)),
            ),
            chart181(
              [{ label: x.name, dates, values: rows.map(x.trend) }],
              x.name + " balance history",
            ),
            sub(dates[0] + " – " + dates.at(-1)),
            x.body,
          ),
      }),
      lazy18("Crypto holdings & performance", () => [
        axis32AccountInvestments(s, a, l, app),
        v103AccountAnalysis(
          app,
          s,
          displayAccounts(s).find((x) => x.id === a.id),
        ),
      ]),
      fold(
        "Manage account",
        app.editActions("accounts", a),
        v111AccountManagement(app, a),
      ),
    );
  }
  function v101GrowthValue(balance, r, group = false) {
    return $(
      "span",
      { className: "v101-account-amount" },
      $(group ? "strong" : "span", { className: "v101-balance" }, usd(balance)),
      r &&
        $(
          "small",
          {
            className: "v111-growth " + color181(r.gain),
            title: quality41(r),
            "aria-label":
              (r.k === "all" ? "Lifetime" : label41(r.k)) +
              " net earnings and investment growth " +
              amount41(r),
          },
          amount41(r) + " · " + label41(r.k),
        ),
    );
  }
  function axis77TransitCard(app, s, z) {
    const rows = F6.pendingTransfers(s.transactions, iso(), v6Scope(s, z)),
      names = new Map(s.accounts.map((a) => [a.id, a.name]));
    return rows.length
      ? card(
          "Transfers in transit",
          rows.length + " incomplete posting pairs in the recorded ledger",
          ...rows.slice(0, 8).map((t) =>
            v6Row(
              names.get(t.source) + " → " + names.get(t.destination),
              t.direction + " · " + t.sourceDate + " → " + t.destinationDate,
              usd(t.amount),
              () => {
                const item = s.transactions.find((x) => x.id === t.id);
                if (item)
                  app.setState({ modal: { kind: "transactionDetail", item } });
              },
              "transactions",
            ),
          ),
          rows.length > 8 &&
            fold(
              "More transfers",
              ...rows
                .slice(8)
                .map((t) =>
                  v7Line(
                    names.get(t.source) + " → " + names.get(t.destination),
                    usd(t.amount),
                  ),
                ),
            ),
          $(
            "p",
            { className: "fine" },
            "Posting dates only. Not confirmation that funds are pending at the bank.",
          ),
        )
      : null;
  }
  function v81HistoryPanel(app, s, accounts, sym, observations) {
    const z = app.state,
      period = z.assetRange || 30,
      active = z.assetChartTab || "value",
      mode = z.assetGainMode || "total";
    const tabs = (name, css, items, current, key) =>
      $(
        "div",
        { className: css, role: "group", "aria-label": name },
        ...items.map(([value, label]) =>
          button(
            label,
            () => app.setState({ [key]: value }),
            current === value ? "selected" : "text",
            { "aria-pressed": current === value },
          ),
        ),
      );
    const labels = (d) => [d[0], d[Math.floor(d.length / 2)], d.at(-1)];
    let description, content;
    if (active === "price") {
      const prices = observations.filter(
          (o) => period === "all" || o.date >= dayShift(iso(), -Number(period)),
        ),
        dates = prices.map((p) => p.date);
      description = "Recorded unit prices only";
      content = prices.length
        ? $(
            "div",
            { className: "chart-frame" },
            $(ValueChart, {
              key: sym + "-" + period,
              values: prices.map((p) => p.price),
              labels: labels(dates),
              dates,
              priceMode: true,
            }),
          )
        : $("p", { className: "fine" }, "No recorded prices in this range.");
    } else {
      const h = v8AssetHistory(s, accounts, sym, period);
      if (active === "gain") {
        description =
          mode === "total"
            ? "Cumulative gain / loss"
            : mode === "realized"
              ? "Trading gains on sold shares"
              : "Price gains on shares still held";
        const detail = (i) => {
          const other = money(h.earnings[i] - h.dividends[i] - h.staking[i]);
          if (mode === "total" && !other) return null;
          const parts =
            mode === "total"
              ? ["Trading " + v6Sign(money(h.realized[i] + h.unrealized[i]))]
              : [
                  "Total " + v6Sign(h.total[i]),
                  "Dividends " + usd(h.dividends[i]),
                ];
          if (mode !== "total" && h.staking[i])
            parts.push("Staking " + usd(h.staking[i]));
          if (other) parts.push("Other earnings " + v6Sign(other));
          return $(
            "p",
            { className: "fine", role: "status" },
            parts.join(" · "),
          );
        };
        content = $(
          "div",
          null,
          tabs(
            "Gain components",
            "segmented-control account-gain-modes",
            gainModes58,
            mode,
            "assetGainMode",
          ),
          gainPlot58(sym + "-" + period, h, mode, detail),
        );
      } else {
        description =
          accounts.length === 1
            ? "Market value in this account"
            : "Market value across selected accounts";
        content = chart(h.values, labels(h.dates), h.dates);
      }
    }
    return $(
      "section",
      { className: "card v81-history-panel" },
      $("h2", null, "History"),
      tabs(
        "Chart type",
        "v81-chart-tabs segmented-control",
        [
          ["value", "Value"],
          ["gain", "Gain / loss"],
          ["price", "Price"],
        ],
        active,
        "assetChartTab",
      ),
      tabs(
        "Chart time range",
        "v81-chart-period segmented-control",
        gainRanges58,
        period,
        "assetRange",
      ),
      $("p", { className: "muted v81-chart-description" }, description),
      $("div", { className: "v81-chart-body", key: active }, content),
    );
  }
  function v8AssetHistory(s, account, sym, period = 30, end = iso()) {
    const accounts = Array.isArray(account) ? account : [account],
      ids = new Set(scope29(s, accounts).map((a) => a.id));
    const sources = new Set(
      accounts.map((a) => (a.virtualLending ? a.parent : a.id)),
    );
    return axis80Memo(
      s,
      ["asset-history", [...ids].sort(), sym, period, end],
      () => {
        // Replay this symbol across accounts so transfers retain basis and every
        // recorded price remains available. Scope positions and income separately.
        const events = axis20Ordered(s).filter(
          (t) => t.date <= end && trade(t.type) && t.symbol === sym,
        );
        const payouts = payouts57(s, ids, new Set([sym]), end).get(sym) || [];
        const tradeDate = events.find(
          (t) =>
            t.type !== "price" && (sources.has(t.account) || sources.has(t.to)),
        )?.date;
        const first =
          [tradeDate, payouts[0]?.row.date].filter(Boolean).sort()[0] || null;
        const start =
          period === "all"
            ? first
              ? dayShift(first, -1)
              : end
            : dayShift(end, -Number(period));
        const dates = [],
          values = [],
          realized = [],
          unrealized = [],
          total = [],
          withoutDividends = [],
          dividends = [],
          staking = [],
          earnings = [];
        for (let d = start; d <= end; d = dayShift(d, 1)) dates.push(d);
        let cursor = 0,
          paid = 0,
          staked = 0,
          earned = 0;
        const keys = [...sources].map((id) => posKey(id, sym));
        axis96Replay(s, dates, events, true).forEach((l, i) => {
          // Start with lifetime payouts, even when the chart window starts later.
          while (
            cursor < payouts.length &&
            payouts[cursor].row.date <= dates[i]
          ) {
            const p = payouts[cursor++];
            earned += p.row.amount;
            if (p.kind === "dividend") paid += p.row.amount;
            if (p.kind === "staking") staked += p.row.amount;
          }
          const hs = l.holdings.filter((h) => sources.has(h.account));
          const r = money(
            keys.reduce((n, key) => n + (l.realizedByPosition[key] || 0), 0),
          );
          const u = money(hs.reduce((n, h) => n + h.value - h.basis, 0));
          values.push(money(hs.reduce((n, h) => n + h.value, 0)));
          realized.push(r);
          unrealized.push(u);
          dividends.push(money(paid));
          staking.push(money(staked));
          earnings.push(money(earned));
          total.push(money(r + u + earnings[i]));
          withoutDividends.push(money(total[i] - dividends[i] - staking[i]));
        });
        return {
          dates,
          values,
          total,
          withoutDividends,
          realized,
          unrealized,
          dividends,
          staking,
          earnings,
          first,
        };
      },
    );
  }
  function savingsCard191(s, a) {
    const { total, series, months } = savings191(s, a);
    const label = (d) => fmt181(d, { month: "short", year: "numeric" });
    const first = series[0]?.date;
    const start = first && dayShift(first, -1),
      end = iso();
    const points = first ? [{ date: start, value: 0 }, ...series] : [];
    if (first && series.at(-1).date < end)
      points.push({ date: end, value: total });
    const path = points
      .map((p, i) =>
        i
          ? "H" +
            (4 +
              (292 * (Date.parse(p.date) - Date.parse(start))) /
                (Date.parse(end) - Date.parse(start))) +
            " V" +
            (80 - (73 * p.value) / total)
          : "M4 80",
      )
      .join(" ");
    return $(
      "section",
      {
        key: a.id,
        className: "card savings191",
        "aria-label": "Savings earnings",
      },
      $("h2", null, "Interest earned"),
      v7Line("Lifetime", usd(total)),
      yieldView23(savingsYield23(s, a)),
      total > 0
        ? $(
            "div",
            null,
            $(
              "svg",
              {
                viewBox: "0 0 300 86",
                width: "100%",
                role: "img",
                "aria-label": "Cumulative interest earned · " + usd(total),
              },
              $("path", {
                d: path + " V85 H4 Z",
                fill: "var(--accent)",
                opacity: 0.08,
              }),
              $("path", {
                d: path,
                fill: "none",
                stroke: "var(--accent)",
                strokeWidth: 2.4,
                strokeLinejoin: "round",
              }),
            ),
            $(
              "div",
              { className: "dates191" },
              label(first),
              $("span", null, "Today"),
            ),
            fold(
              "Earnings breakdown",
              ...months.map(([m, n]) => v7Line(label(m + "-01"), usd(n))),
              $(
                "p",
                { className: "fine" },
                "Interest credited to this source, including payments received in other accounts. Transfers are excluded.",
              ),
            ),
          )
        : $(
            "p",
            { className: "fine" },
            "No interest recorded for this account yet.",
          ),
    );
  }
  function lendingCard19(s, a, compact = false) {
    const v = lending19(s, a),
      p = v.parts,
      st = v.statement,
      ys = v.series.map((x) => x.value);
    const lo = Math.min(0, ...ys),
      hi = Math.max(0.01, ...ys),
      path = ys
        .map(
          (y, i) =>
            (i ? "L" : "M") +
            (4 + (292 * i) / Math.max(1, ys.length - 1)) +
            "," +
            (80 - (74 * (y - lo)) / (hi - lo)),
        )
        .join(" ");
    const line = (label, n) => v7Line(label, usd(n));
    const plot = $(
      "div",
      null,
      ys.length > 1 &&
        $(
          "svg",
          {
            viewBox: "0 0 300 86",
            width: "100%",
            role: "img",
            "aria-label":
              "Estimated cumulative earnings at recorded observations",
          },
          $("path", {
            d: path + " L296,85 L4,85 Z",
            fill: "currentColor",
            opacity: 0.05,
          }),
          $("path", {
            d: path,
            stroke: "var(--accent, #21694f)",
            strokeWidth: 2.4,
            strokeLinejoin: "round",
            fill: "none",
          }),
        ),
      ys.length > 1 && v7Line(v.series[0].date, v.series.at(-1).date),
    );
    const body = $(
      "div",
      null,
      line("Net deposits", v.net),
      line("Vault yield", v.baseEarnings),
      line("USDC claims", p.claim),
      line("Coinbase One payouts", p.payout),
      line("MORPHO at receipt", p.morpho),
      p.other ? line("Other lending rewards", p.other) : null,
      line("Total rewards paid", v.rewards),
      line("Estimated lifetime earnings", v.total),
      yieldView23(v.apy, true),
      st && line("Coinbase lifetime · " + st.date, st.reported),
      st &&
        st.date === v.observed &&
        v.value === st.balance &&
        v.series.at(-1)?.date === st.date &&
        line("Estimate minus Coinbase", money(v.total - st.reported)),
      $(
        "p",
        { className: "fine" },
        "Balance less net deposits plus rewards paid once. Reinvestments count as deposits. The chart uses available prices and transactions. Figures are rounded after summing.",
      ),
      fold(
        "Funding details",
        line("Deposited", v.deposited),
        line("Withdrawn", v.withdrawn),
        $(
          "p",
          { className: "fine" },
          "USDC valued at $1. Last valuation or trade · " +
            (v.observed || "None") +
            ". " +
            (v.unverified
              ? v.unverified + " estimated share quantities. "
              : "") +
            "Lending is not FDIC insured.",
        ),
      ),
    );
    return card(
      a.name,
      "Lifetime · estimated",
      line("Lent", v.value),
      line("Earned", v.total),
      v7Line("Last verified rate", date341(v.observed) || "Unavailable"),
      (v.unverified > 0 || !v.observed || days21(iso(), v.observed) > 7) &&
        hint18(
          "Estimated balance · check the redeemable value before relying on returns.",
        ),
      v.apy && v7Line("Earned APY", rate341(v.apy.rate * 100)),
      v.advertised != null &&
        v7Line("Advertised APY · " + date341(v.adDate), rate341(v.advertised)),
      !compact && plot,
      fold("Earnings breakdown", compact && plot, body),
    );
  }
  function v111GrowthLabel(value, label, metric = "net worth growth") {
    return $(
      "small",
      {
        className:
          "v111-growth " +
          (value > 0 ? "positive" : value < 0 ? "negative" : "muted"),
        "aria-label": label + " " + metric + " " + v6Sign(value),
      },
      v6Sign(value) + " · " + label,
    );
  }
  function axis77StatementTimeline(s, a) {
    const rows = F6.statementHistory(a);
    if (!rows.length) return null;
    return fold(
      "Statement verification history · " + rows.length,
      ...rows.slice(0, 12).map((r, i) => {
        const value =
            v7Cached(s, "statement-ledger-" + r.date, () => ledger(s, r.date))
              .balances[a.id] || 0,
          diff = money(value - r.balance);
        return $(
          "div",
          { key: r.date + "-" + i, className: "v7-note" },
          v7Line(r.date, usd(r.balance)),
          v7Line("Recorded balance now", usd(value)),
          Math.abs(diff) > 0.005
            ? $(
                "p",
                { className: "negative" },
                "Difference " + usd(diff) + " · review historical transactions",
              )
            : $("small", { className: "fine" }, "Still matches"),
          r.verifiedAt &&
            $(
              "small",
              { className: "fine" },
              "Verified " + r.verifiedAt.slice(0, 10),
            ),
        );
      }),
      rows.length > 12 &&
        fold(
          "Earlier verifications",
          ...rows.slice(12).map((r) => v7Line(r.date, usd(r.balance))),
        ),
      $(
        "p",
        { className: "fine" },
        "Includes recorded verifications only. Older statements not previously saved cannot be reconstructed.",
      ),
    );
  }
  function accountViews192(s, a) {
    const group = groups29(s).find((g) => g.a.id === a.id);
    if (group) {
      const parts = group.v
        ? a.name + " — Crypto and " + group.v.name + " together"
        : a.name;
      return sub(
        "Reconcile " +
          parts +
          " using the stored account balance." +
          (group.cash
            ? " The overview also includes " +
              group.cash.name +
              ". Reconcile that cash balance separately."
            : ""),
      );
    }
    const lending = lendingAccounts(s).find((x) => x.parent === a.id);
    if (!lending) return null;
    const crypto = displayAccounts(s).find((x) => x.id === a.id);
    return $(
      "p",
      { className: "fine" },
      "Saved as " +
        a.name +
        ". Accounts shows this record in two views, " +
        crypto.name +
        " and " +
        lending.name +
        ". Each balance is counted once.",
    );
  }
  function v111AccountManagement(app, a) {
    const s = app.state.data,
      st = v111Status(a),
      balance =
        combinedBalances341(s, ledger(s, iso()).balances)[a.id] ??
        ledger(s, iso()).balances[a.id] ??
        0;
    return $(
      "div",
      { className: "v111-manage" },
      accountViews192(s, a),
      $("p", { className: "fine" }, axis64StatementLabel(a)),
      $(
        "p",
        { className: "fine" },
        "Status: " +
          v111StatusLabel(a) +
          (a.closedOn ? " · Closed " + a.closedOn : ""),
      ),
      $(
        "form",
        {
          key: a.id + "-" + st,
          onSubmit: (e) => {
            e.preventDefault();
            try {
              const f = Object.fromEntries(new FormData(e.currentTarget)),
                next = v111AccountStatus(s, a, f.status, f.closedOn);
              if (
                f.status === "closed" &&
                Math.abs(balance) > 0.005 &&
                !confirm(
                  "This account has a recorded balance of " +
                    usd(balance) +
                    ". Closing it will NOT remove this balance from net worth. Continue?",
                )
              )
                return;
              app.structure(
                {
                  ...s,
                  accounts: s.accounts.map((x) => (x.id === a.id ? next : x)),
                },
                "Account status updated; history and balance retained.",
              );
            } catch (err) {
              app.notify(err.message);
            }
          },
        },
        $(
          Conditional24,
          {
            label: "Account status",
            name: "status",
            match: "closed",
            options: [
              { value: "active", label: "Active" },
              { value: "archived", label: "Archived" },
              { value: "closed", label: "Closed" },
            ],
            value: st,
          },
          field("Closing date", "closedOn", {
            type: "date",
            value: a.closedOn || "",
            max: iso(),
            required: false,
          }),
        ),
        $(
          "button",
          { type: "submit", className: "btn secondary" },
          "Save account status",
        ),
      ),
      $(
        "p",
        { className: "fine" },
        "Archived = hidden from normal entry. Closed = closed at the institution. Both retain history and balances. Existing archived accounts remain archived until explicitly closed.",
      ),
      $(
        "div",
        { className: "v111-reconciliation" },
        $("b", null, "Last balance reconciliation"),
        $(
          "p",
          { className: "fine" },
          a.reconciledOn
            ? a.reconciledOn + " · " + usd(a.reconciledBalance)
            : "Not recorded",
        ),
        axis77StatementTimeline(s, a),
        button(
          "Reconcile statement",
          () =>
            app.go("review", {
              autoTab: "balance",
              reconcileAccount: a.id,
              reconcileResult: null,
            }),
          "secondary",
        ),
        $(
          "p",
          { className: "fine" },
          "Enter an independently verified statement balance for the entire stored account (including any lending subaccount). This records a verification, not a transaction or adjustment.",
        ),
      ),
    );
  }
  function axis64StatementLabel(a) {
    return (
      (a?.statementName || a?.name || "Unknown account") +
      (a?.accountLast4 ? " · •••• " + a.accountLast4 : "")
    );
  }
  function axis64IdentityFields(s, old, name, statement, last4) {
    const nickname = String(name || "").trim(),
      official = String(statement || "").trim(),
      digits = String(last4 || "").trim();
    if (
      !nickname ||
      nickname.length > 100 ||
      official.length > 100 ||
      (digits && !/^[0-9]{4}$/.test(digits))
    )
      throw Error(
        "Enter a nickname, optional statement name and exactly four digits if provided.",
      );
    if (/^Loan (receivable|payable) · /.test(nickname))
      throw Error("This prefix is reserved for loan accounts.");
    if (
      s.accounts.some(
        (a) =>
          a.id !== old?.id &&
          [a.name, ...(a.aliases || [])].some(
            (x) => x.toLowerCase() === nickname.toLowerCase(),
          ),
      )
    )
      throw Error("Account name or alias already exists.");
    return {
      name: nickname,
      statementName: official,
      accountLast4: digits,
      aliases: [
        ...new Set([
          ...(old?.aliases || []),
          ...(old && old.name !== nickname ? [old.name] : []),
        ]),
      ],
    };
  }
  function axis64IdentityExtra(a) {
    return [
      $(
        "label",
        { className: "field" },
        $("span", null, "Cash availability for planning"),
        $(
          "select",
          {
            name: "cashEligible",
            defaultValue: a.id ? (cashChoice27(a) ? "yes" : "no") : "auto",
          },
          !a.id && $("option", { value: "auto" }, "Use account name initially"),
          $("option", { value: "yes" }, "Include if eligible"),
          $("option", { value: "no" }, "Restricted · exclude"),
        ),
        $(
          "small",
          null,
          "Includes eligible bank, wallet and brokerage cash. A restriction on either linked record excludes their combined cash. Holdings and lending stay outside spendable cash.",
        ),
      ),
      field("Name on statement", "statementName", {
        value: a.statementName || "",
        required: false,
        placeholder: "Official account name",
      }),
      field("Account number · last 4 digits", "accountLast4", {
        value: a.accountLast4 || "",
        required: false,
        maxLength: 4,
        placeholder: "Optional",
      }),
      $(
        "small",
        { className: "fine" },
        "Use only the final four digits, not the full account number. Nickname appears in everyday AXIS screens.",
      ),
    ];
  }
  function axis64Rename(s, accountId, f) {
    const a = s.accounts.find((x) => x.id === accountId);
    if (!a || loanAccount(a)) throw Error("Account unavailable.");
    const fields = axis64IdentityFields(
        s,
        a,
        f.name,
        f.statementName,
        f.accountLast4,
      ),
      next = {
        ...s,
        accounts: s.accounts.map((x) =>
          x.id === a.id
            ? configure40(
                s,
                {
                  ...x,
                  ...fields,
                  ...cashSettings27(a, f),
                  owner: accountOwner(x),
                },
                f,
              )
            : x,
        ),
      };
    validate(next);
    return next;
  }
  return {
    coinbase29,
    v101GrowthValue,
    axis77TransitCard,
    v81HistoryPanel,
    v8AssetHistory,
    savingsCard191,
    lendingCard19,
    v111GrowthLabel,
    axis77StatementTimeline,
    accountViews192,
    v111AccountManagement,
    axis64StatementLabel,
    axis64IdentityFields,
    axis64IdentityExtra,
    axis64Rename,
  };
};
