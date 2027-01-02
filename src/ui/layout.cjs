"use strict";
module.exports = function createLayout({
  $,
  R,
  amt181,
  axis13Scope,
  axis163DailyPct,
  axis79ScopeUpdate,
  box,
  button,
  chart181,
  color181,
  date341,
  dayShift,
  days21,
  displayPrice,
  dividendLabel57,
  groups29,
  holdingUnits76,
  info79,
  iso,
  lending19,
  lendingSymbol,
  money,
  pair,
  pct,
  pick18,
  priceChange341,
  productPanel40,
  productSymbol40,
  products40,
  rate341,
  sig3,
  sub,
  usd,
  v6OwnerMatch,
  v6Sign,
}) {
  function txPrimary(t) {
    if (t.type === "price") return "$" + sig3(t.price);
    if (t.type === "asset_transfer") return sig3(t.units);
    return (
      (t.type === "buy" || t.type === "expense"
        ? "-"
        : t.type === "sell" || t.type === "income"
          ? "+"
          : "") +
      usd(
        t.type === "buy"
          ? t.amount + t.fee
          : t.type === "sell"
            ? t.amount - t.fee
            : t.amount,
      )
    );
  }
  function txSecondary(t) {
    return t.type === "price"
      ? t.symbol
      : ["buy", "sell", "asset_transfer"].includes(t.type)
        ? sig3(t.units) + " " + t.symbol
        : "";
  }
  function txDisplay(t) {
    return txPrimary(t) + (txSecondary(t) ? " · " + txSecondary(t) : "");
  }
  function flow(s, m) {
    let ts = s.transactions.filter(
      (t) => t.date.slice(0, 7) === m && t.date <= iso(),
    );
    return {
      income: ts
        .filter((t) => t.type === "income")
        .reduce((a, t) => a + t.amount, 0),
      expense: ts
        .filter((t) => t.type === "expense")
        .reduce((a, t) => a + t.amount, 0),
      ts,
    };
  }
  function v81Children(e) {
    return R.Children
      ? R.Children.toArray(e.props.children).filter(Boolean)
      : (e.children || []).flat(Infinity).filter(Boolean);
  }
  function proportions181(parts) {
    const used = parts.filter(
      ([v]) => Number.isFinite(v) && Math.abs(v) > 0.001,
    );
    return used.length
      ? $(
          "div",
          { className: "parts181", "aria-hidden": true },
          ...used.map(([v, c], key) =>
            $("i", { key, style: { flex: Math.abs(v), background: c } }),
          ),
        )
      : null;
  }
  function scope181(app, account) {
    return pick18(
      "Account",
      account,
      [
        ["", "All accounts"],
        ...axis13Scope(app.state.data, app.state).map((a) => [a.id, a.name]),
      ],
      (v) => app.setState(axis79ScopeUpdate(v)),
    );
  }
  function sharedDetails88(app, key, title, ...rows) {
    const open = !!app.state[key];
    return $(
      "details",
      { className: "collapse", open },
      $(
        "summary",
        {
          onClick: (e) => {
            e.preventDefault();
            app.setState({ [key]: !open });
          },
        },
        title,
      ),
      $("div", { className: "stack" }, ...rows),
    );
  }
  function slide181(x, app, account, historical, index, count) {
    if (productSymbol40(x.symbol)) {
      const p = products40(app.state.data).find((p) => p.id === x.symbol);
      return $(
        "article",
        { className: "axis32-slide asset181", key: x.symbol },
        p &&
          (historical
            ? box(p.name, sub(date341(x.end)), usd(x.value))
            : productPanel40(app, p)),
      );
    }
    if (x.symbol === lendingSymbol) {
      const z = app.state,
        s = z.data,
        groups = groups29(s).filter(
          (g) =>
            g.v && (!account || g.a.id === account) && v6OwnerMatch(g.a, z),
        );
      const end = x.end || iso(),
        data = groups.map((g) => lending19(s, g.v, end)),
        sum = (k) => money(data.reduce((n, r) => n + r[k], 0));
      if (data.length)
        return $(
          "article",
          {
            key: x.symbol,
            className: "axis32-slide box181 hero181 asset181",
            "aria-label": "USDC Lending summary",
          },
          $(
            "div",
            { className: "line181" },
            $(
              "h2",
              null,
              x.standalone ? "USDC Lending" : "USDC Lending · " + pct(x.weight),
            ),
            !x.standalone &&
              $("span", { className: "sr181" }, index + 1 + " of " + count),
          ),
          $(
            "div",
            { className: "axis32-current big181" },
            $(
              "span",
              null,
              historical ? "Value at " + date341(end) : "Current value",
            ),
            $("strong", null, usd(x.value)),
          ),
          data.length === 1 &&
            data[0].series.length > 1 && [
              chart181(
                [
                  {
                    label: "Cumulative earnings",
                    dates: data[0].series.map((y) => y.date),
                    values: data[0].series.map((y) => y.value),
                  },
                ],
                "Estimated cumulative lending earnings",
              ),
              sub("Cumulative earnings · estimated"),
            ],
          pair("Net deposits", usd(sum("net"))),
          pair(
            "Earnings this month · est.",
            v6Sign(
              money(
                sum("total") -
                  groups.reduce(
                    (n, g) =>
                      n +
                      lending19(s, g.v, dayShift(end.slice(0, 7) + "-01", -1))
                        .total,
                    0,
                  ),
              ),
            ),
          ),
          pair(
            "Earnings YTD · est.",
            v6Sign(
              money(
                sum("total") -
                  groups.reduce(
                    (n, g) =>
                      n +
                      lending19(
                        s,
                        g.v,
                        dayShift(end.slice(0, 4) + "-01-01", -1),
                      ).total,
                    0,
                  ),
              ),
            ),
          ),
          data.length === 1 &&
            pair(
              "Earned APY",
              data[0].apy
                ? rate341(data[0].apy.rate * 100)
                : "Insufficient history",
            ),
          pair(
            "Vault yield",
            v6Sign(sum("baseEarnings")),
            color181(sum("baseEarnings")),
          ),
          pair("Rewards paid", usd(sum("rewards"))),
          pair(
            "Lifetime earnings · estimated",
            v6Sign(sum("total")),
            color181(sum("total")),
          ),
          ...data.map((q, i) =>
            pair(
              data.length === 1
                ? "Last verified rate"
                : groups[i].a.name + " · rate date",
              date341(q.observed) || "Unavailable",
            ),
          ),
          data.some(
            (q) => q.unverified || !q.observed || days21(end, q.observed) > 7,
          ) && sub("Estimated balance · verify the redeemable value."),
          sharedDetails88(
            app,
            "lendingDetails88",
            "Earnings breakdown",
            ...data.map((q, i) =>
              $(
                "div",
                { key: groups[i].v.id },
                data.length > 1 && $("h3", null, groups[i].a.name),
                pair("USDC claims", usd(q.parts.claim)),
                pair("Coinbase One payouts", usd(q.parts.payout)),
                pair("MORPHO at receipt", usd(q.parts.morpho)),
                q.parts.other
                  ? pair("Other rewards", usd(q.parts.other))
                  : null,
                data.length > 1 &&
                  q.apy &&
                  pair("Earned APY", rate341(q.apy.rate * 100)),
                q.advertised != null &&
                  pair("Advertised APY", rate341(q.advertised)),
                sub("USDC valued at $1. Reinvestments count as deposits."),
              ),
            ),
          ),
          ...groups.map((g) =>
            button(
              groups.length === 1 ? "Lending & earnings" : g.v?.name,
              () => app.openAccount(g.v),
              "secondary",
              { key: g.v?.id },
            ),
          ),
        );
    }
    const income = Object.values(x.income || {}).reduce((a, b) => a + b, 0),
      pctDay = axis163DailyPct(x),
      star = x.carried ? "*" : "";
    return $(
      "article",
      {
        key: x.symbol,
        className: "axis32-slide box181 hero181 asset181",
        "aria-label": x.symbol + " summary",
      },
      $(
        "div",
        { className: "line181" },
        $("h2", null, x.symbol + " · " + pct(x.weight)),
        $("span", { className: "sr181" }, index + 1 + " of " + count),
      ),
      !x.isCash &&
        $(
          "div",
          { className: "line181" },
          holdingUnits76(x),
          x.price > 0 &&
            $("span", null, displayPrice(x.price) + " / unit" + star),
        ),
      $(
        "div",
        { className: "axis32-current big181" },
        $(
          "span",
          null,
          historical ? "Value at " + date341(x.end) : "Current value",
        ),
        $("strong", null, usd(x.value)),
      ),
      x.isCash &&
        info79(
          "Brokerage cash",
          sub("Included in balance. Excluded from trading returns."),
        ),
      !x.isCash && [
        x.spark.length > 1
          ? chart181(
              [
                {
                  label: "Unit price",
                  dates: x.spark.map((p) => p.observed),
                  values: x.spark.map((p) => p.price),
                },
              ],
              x.symbol + " recorded unit price trend",
            )
          : sub("Waiting for a second price."),
        pair(
          "Daily gain/loss",
          $(
            "span",
            { className: "daily36" },
            amt181(x.day, true),
            pctDay != null &&
              $(
                "small",
                { "aria-label": "Daily unit price change" },
                rate341(pctDay, true) + star,
              ),
          ),
          color181(x.day),
        ),
        x.day != null &&
          x.previousQuote &&
          x.previousQuote < dayShift(x.end, -1) &&
          sub("Compared with " + date341(x.previousQuote)),
        x.day == null &&
          sub(
            x.carried
              ? "Latest price " +
                  (date341(x.quote) || "unknown") +
                  " · No daily comparison"
              : "Daily comparison unavailable",
          ),
        pair(
          "Lifetime gain/loss",
          [
            amt181(x.total, true),
            Number.isFinite(x.lifetimeRate) && " · " + pct(x.lifetimeRate),
          ],
          color181(x.total),
        ),
        x.dividends !== 0 && sub(dividendLabel57 + " · " + usd(x.dividends)),
        x.staking > 0 && sub("Staking included · " + usd(x.staking)),
        sharedDetails88(
          app,
          "holdingDetails88",
          "Price, cost basis & earnings",
          pair("Income YTD", usd(income)),
          x.carried &&
            x.prior &&
            pair(
              [
                "Unit price change",
                sub(date341(x.prior.observed) + " → " + date341(x.quote)),
              ],
              priceChange341(x.price - x.prior.price),
            ),
          sub(
            (x.quote
              ? "Recorded price at " + date341(x.quote)
              : "No recorded quote") + " · 30-day price trend",
          ),
          pair("Cost basis", usd(x.basis)),
          pair("Realized P/L", amt181(x.realized, true)),
          pair("Unrealized P/L", amt181(x.unrealized, true)),
          pair("Lifetime attributed earnings", usd(x.earnings)),
          pair(
            "Open position return",
            x.basis > 0 ? pct((100 * x.unrealized) / x.basis) : "—",
          ),
          x.drift != null &&
            pair("Distance from target", x.drift.toFixed(2) + " points"),
          ...Object.entries(x.income || {}).map(([k, v]) =>
            pair(k + " YTD", usd(v)),
          ),
        ),
        button(
          historical ? "View current asset details ›" : "Details ›",
          () =>
            app.go("assetDetail", {
              perfAccount: account,
              perfSelected: x.symbol,
              perfMode: "asset",
            }),
          "secondary",
        ),
      ],
    );
  }
  function swipe22(move) {
    let start = null;
    return {
      onTouchStart(e) {
        const p = e.touches[0];
        start =
          e.touches.length === 1 &&
          !e.target.closest(
            "input,textarea,select,[contenteditable=true],.axis32-track .axis32-track",
          )
            ? { x: p.clientX, y: p.clientY }
            : null;
      },
      onTouchCancel() {
        start = null;
      },
      onTouchEnd(e) {
        const p = e.changedTouches[0],
          a = start;
        start = null;
        if (!a || !p || e.touches.length) return;
        const dx = p.clientX - a.x;
        if (Math.abs(dx) >= Math.max(36, 1.5 * Math.abs(p.clientY - a.y))) {
          if (e.cancelable) e.preventDefault();
          move(dx < 0 ? 1 : -1);
        }
      },
    };
  }
  return {
    txPrimary,
    txDisplay,
    flow,
    v81Children,
    proportions181,
    scope181,
    slide181,
    swipe22,
  };
};
