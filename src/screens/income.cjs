"use strict";
module.exports = function createIncome({
  $,
  allocation65,
  axis13Scope,
  axis140FindTransaction,
  axis44Income,
  axis79ScopeUpdate,
  axis80Memo,
  big181,
  box,
  button,
  card,
  deck,
  derived341,
  downloadReport,
  fmt181,
  fold,
  hero,
  incomeScope65,
  incomeSeries182,
  iso,
  lazy18,
  lending19,
  lendingAccounts,
  lendingCard19,
  lendingSymbol,
  money,
  note,
  pair,
  panel70,
  pct,
  periodBar41,
  pick18,
  productYield41,
  products40,
  savingsYield23,
  scope29,
  sources182,
  sub,
  tabs181,
  usd,
  v6Owner,
  v6OwnerMatch,
  v7Cached,
  v7Line,
  yieldView23,
}) {
  function income65(app, w) {
    const z = app.state,
      scope = incomeScope65(z.data, z),
      view = z.incomeView82 || "received";
    const setAccount = (id) => {
      const invest = !id || axis13Scope(z.data, z).some((a) => a.id === id);
      app.setState({
        ...(invest && scope.source !== "savings" ? axis79ScopeUpdate(id) : {}),
        intelIncomeAccount65: id,
        incomePick182: "",
      });
    };
    return deck(
      $(
        "div",
        { className: "scope41 stack" },
        pick18(
          "Income scope",
          scope.source,
          [
            ["all", "All passive income"],
            ["investments", "Investments only"],
            ["savings", "Savings only"],
          ],
          (intelSource65) =>
            app.setState({
              intelSource65,
              intelIncomeAccount65: undefined,
              incomePick182: "",
            }),
        ),
        pick18(
          "Account",
          scope.account,
          [["", "All accounts"], ...scope.options.map((a) => [a.id, a.name])],
          setAccount,
        ),
      ),
      tabs181(
        "Income view",
        [
          ["received", "Received"],
          ["expected", "Expected"],
          ["analysis", "Analysis"],
        ],
        view,
        (incomeView82) => app.setState({ incomeView82 }),
      ),
      view === "expected"
        ? scope.source === "savings"
          ? sub(
              "Choose Investments or All passive income for dividend and staking estimates.",
            )
          : box("Expected income", panel70(app, scope))
        : deck(periodBar41(app, w, "income"), passive18(app, scope, w)),
    );
  }
  function incomeDetail41(s, detail, account, z, options) {
    const byAccount = new Map(),
      byAsset = new Map();
    const { events, legs } = derived341(s, ["receipt-legs87"], () => {
      const events = new Map(),
        legs = new Map();
      for (const t of s.transactions) {
        if (!t.linkedEventId) continue;
        if (t.earningsEventRole === "acquisition")
          events.set(t.linkedEventId, t);
        if (!legs.has(t.linkedEventId)) legs.set(t.linkedEventId, []);
        legs.get(t.linkedEventId).push(t);
      }
      return { events, legs };
    });
    const add = (map, k, v) => map.set(k, money((map.get(k) || 0) + v));
    const products = new Map(products40(s).map((p) => [p.id, p.name]));
    let cash = 0,
      asset = 0,
      reinvest = 0,
      unknown = 0,
      moved = 0,
      deductions = 0;
    const seen = new Set(
      detail.records
        .map((x) => axis140FindTransaction(s, x.id)?.linkedEventId)
        .filter(Boolean),
    );
    for (const id of seen)
      for (const t of legs.get(id) || []) {
        if (t.earningsEventRole === "payout") moved += t.amount;
        if (["withholding", "charge"].includes(t.earningsEventRole))
          deductions += t.amount;
      }
    for (const x of detail.records) {
      const t = axis140FindTransaction(s, x.id),
        b = events.get(t?.linkedEventId);
      add(byAccount, x.account, x.amount);
      add(
        byAsset,
        products.get(t?.product40) ||
          (x.symbol === lendingSymbol ? "USDC Lending" : x.symbol) ||
          sources182.find(([k]) => k === x.kind)?.[1] ||
          "Other",
        x.amount,
      );
      if (t?.earningsEventMode === "direct") asset += x.amount;
      else if (
        !b &&
        t?.earningsKind === "interest" &&
        t.earningsEventMode === "reinvest"
      )
        reinvest += x.amount;
      else if (b && t.earningsEventMode === "reinvest") {
        const used = Math.max(0, Math.min(x.amount, b.amount + (b.fee || 0)));
        reinvest += used;
        cash += x.amount - used;
      } else if (t?.earningsEventMode === "cash") cash += x.amount;
      else unknown += x.amount;
    }
    const lines = (map) =>
      [...map].sort((a, b) => b[1] - a[1]).map(([k, v]) => pair(k, usd(v)));
    return deck(
      fold("By account", ...lines(byAccount)),
      fold("By asset or product", ...lines(byAsset)),
      fold(
        "Received and reinvested",
        pair("Cash retained", usd(money(cash - moved - deductions))),
        moved > 0 && pair("Transferred", usd(moved)),
        deductions > 0 && pair("Tax and fees", usd(deductions)),
        asset > 0 && pair("Received in kind", usd(asset)),
        pair("Reinvested", usd(reinvest)),
        detail.total > 0 &&
          pair(
            "Reinvested share",
            unknown > 0 ? "—" : pct((100 * reinvest) / detail.total),
          ),
        unknown > 0 && pair("Method unrecorded", usd(unknown)),
        sub("Based on linked receipts and purchases."),
      ),
      lazy18("Effective yield", () => {
        const savings = options.filter(
          (a) =>
            !a.archived &&
            v6OwnerMatch(a, z) &&
            (!account || a.id === account) &&
            ["HYSA", "Savings", "CD"].includes(a.type),
        );
        const vaults = lendingAccounts(s).filter(
          (a) =>
            options.some((o) => o.id === a.parent) &&
            !a.archived &&
            v6OwnerMatch(a, z) &&
            (!account || a.parent === account),
        );
        const products = products40(s).filter(
          (p) =>
            options.some((o) => o.id === p.parent) &&
            !p.account.archived &&
            v6OwnerMatch(p.account, z) &&
            (!account || p.parent === account),
        );
        return deck(
          sub(
            "Estimates use funded days outside the selected receipt filter. Savings use the last three complete months. Lending uses recorded history.",
          ),
          ...savings.map((a) =>
            deck($("b", null, a.name), yieldView23(savingsYield23(s, a))),
          ),
          ...vaults.map((a) =>
            deck($("b", null, a.name), yieldView23(lending19(s, a).apy, true)),
          ),
          ...products.map((p) =>
            deck(
              $("b", null, p.account.name + " · " + p.name),
              yieldView23(productYield41(s, p), true),
            ),
          ),
          !savings.length &&
            !vaults.length &&
            !products.length &&
            sub("Add a savings or lending balance to estimate yield."),
        );
      }),
    );
  }
  function axis44IncomePanel(app, r) {
    const s = app.state.data,
      q = v7Cached(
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
      names = new Map(r.accounts.map((a) => [a.id, a.name])),
      labels = {
        interest: "Interest",
        dividend: "Dividends",
        staking: "Staking",
        lending: "Lending",
        unclassified: "Other / unclassified",
      },
      ordered = Object.entries(q.byMonth).sort(([a], [b]) =>
        a.localeCompare(b),
      );
    return card(
      "Investment income",
      r.from + " → " + r.to,
      $("div", { className: "big" }, usd(q.total)),
      $(
        "small",
        null,
        q.count + " recorded income movements · excludes trading gains",
      ),
      q.count
        ? $(
            "div",
            { className: "stack" },
            ...Object.entries(q.byKind)
              .sort((a, b) => b[1] - a[1])
              .map(([k, v]) => v7Line(labels[k] || k, usd(v))),
            fold(
              "Income by source account",
              ...Object.entries(q.byAccount)
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) =>
                  v7Line(names.get(k) || "Unavailable account", usd(v)),
                ),
            ),
            fold(
              "Monthly income",
              ...ordered
                .slice(-12)
                .reverse()
                .map(([k, v]) => v7Line(k, usd(v))),
              ordered.length > 12 &&
                $(
                  "small",
                  null,
                  "Most recent 12 months with recorded income. Download for full selected period.",
                ),
            ),
            button(
              "Download income breakdown (CSV)",
              () =>
                downloadReport(
                  ["Date", "Source account", "Income type", "Amount"],
                  q.rows.map((t) => [
                    t.date,
                    names.get(t.source) || t.source,
                    labels[t.kind] || t.kind,
                    t.amount,
                  ]),
                  "axis-investment-income",
                ),
              "text",
            ),
          )
        : $(
            "p",
            { className: "fine" },
            "No investment income recorded in this scope.",
          ),
      v7Line("Separately posted financial fees", usd(r.earnings.fees)),
      q.unattributed > 0 &&
        $(
          "small",
          { className: "fine" },
          q.unattributed +
            " movements use their posting account because source attribution is absent.",
        ),
      Math.abs(q.total - r.earnings.income) > 0.005 &&
        $(
          "p",
          { className: "fine" },
          "Income breakdown differs from the performance report. Review recorded classifications.",
        ),
      $(
        "small",
        { className: "fine" },
        "Recorded receipts only, including income paid into another account when source attribution exists. Not a yield or forecast. Investment gains already include applicable income; do not add it again.",
      ),
    );
  }
  function passive18(app, scope, r) {
    const z = app.state,
      today = iso(),
      owner = v6Owner(z),
      { account, source, rows } = scope;
    const captionAccount = account
      ? scope.options.find((a) => a.id === account).name
      : source === "savings"
        ? "Savings"
        : source === "investments"
          ? "Investments"
          : owner || "All accounts";
    const { period, year, unit } = r;
    const { groups, all } = axis80Memo(
      z.data,
      ["income-series182", owner, source, account, r.from, r.to, r.end, unit],
      () => incomeSeries182(rows, r),
    );
    const selected = groups.find((x) => x.key === z.incomePick182 && !x.future),
      detail = selected || all;
    const change = (state) => app.setState({ incomePick182: "", ...state });
    const choose = (x) =>
      unit === "year"
        ? change({
            intelWindow65: "year",
            intelPeriod: "year",
            intelEdit65: false,
            incomeYear182: x.key,
            quarter182: null,
          })
        : change({ incomePick182: selected === x ? "" : x.key });
    const max = Math.max(0.01, ...groups.map((g) => g.total)),
      n = groups.length;
    const format = (d) =>
      fmt181(d, { month: "short", day: "numeric", year: "numeric" });
    const caption =
      unit === "year"
        ? "Tap a year to see its months."
        : unit === "day"
          ? "Tap a day for its income."
          : "Tap a month for its income.";
    const bars = $(
      "div",
      {
        className:
          "income182 " +
          (unit === "year" ? "years182" : unit === "day" ? "days26" : ""),
        role: "group",
        "aria-label": "Income by " + unit,
      },
      ...groups.map((g) => {
        const short =
          unit === "year"
            ? g.key
            : unit === "day"
              ? g.key.slice(-2)
              : fmt181(g.key + "-01", { month: n > 6 ? "narrow" : "short" });
        return $(
          "button",
          {
            key: g.key,
            type: "button",
            disabled: g.future,
            onClick: () => choose(g),
            "aria-pressed": g === selected,
            "aria-label":
              g.label + " · " + (g.future ? "Future" : usd(g.total)),
            title: g.label + " · " + usd(g.total),
          },
          $(
            "span",
            {
              className: "bar182",
              style: {
                height:
                  Math.max(
                    g.total > 0 ? 3 : 1,
                    Math.round((112 * g.total) / max),
                  ) + "px",
              },
            },
            ...sources182
              .filter(([k]) => g.parts[k] > 0)
              .map(([k, label, c]) =>
                $("i", { key: k, style: { background: c, flex: g.parts[k] } }),
              ),
          ),
          $("span", null, short),
        );
      }),
    );
    const show = sources182.filter(([k]) => detail.parts[k]);
    const elapsed = 1 + (Date.parse(today) - Date.parse(r.from)) / 86400000;
    if (z.incomeView82 === "analysis")
      return box(
        "Income analysis",
        selected &&
          button(selected.label + " · Clear", () => change({}), "text"),
        detail.records.length
          ? pair("Income", usd(detail.total))
          : sub("No receipts for this period."),
        incomeDetail41(z.data, detail, account, z, scope.options),
      );
    return deck(
      hero(
        big181(
          captionAccount +
            " · " +
            (selected
              ? unit === "day"
                ? format(selected.key)
                : selected.label
              : period === "quarter"
                ? "Q" + r.q + " " + year
                : period === "year"
                  ? year
                  : r.label),
          usd(detail.total),
          selected
            ? "Period total " +
                usd(all.total) +
                " · " +
                format(r.from) +
                " – " +
                format(r.to)
            : format(r.from) + " – " + format(r.to),
        ),
        all.records.length
          ? [
              bars,
              sub(
                selected
                  ? "Tap the selected bar again to see the period total."
                  : caption,
              ),
            ]
          : sub("No income recorded for this period."),
      ),
      all.records.length > 0 &&
        box(
          "Income sources",
          selected &&
            $(
              "div",
              { className: "line181" },
              $("b", null, selected.label + " · " + usd(selected.total)),
              button("Clear", () => change({}), "text"),
            ),
          allocation65(
            app,
            show.map(([k, name, color]) => ({
              name,
              color,
              value: detail.parts[k],
            })),
            "Income sources",
            "intelIncomeMix65",
          ),
          !detail.records.length && sub("No income recorded for this period."),

          detail.records.length > 0 &&
            lazy18("Receipts · " + detail.records.length, () =>
              detail.records
                .slice()
                .reverse()
                .map((x) =>
                  pair(
                    [
                      x.account +
                        (x.symbol
                          ? " · " +
                            (x.symbol === lendingSymbol
                              ? "USDC Lending"
                              : x.symbol)
                          : ""),
                      sub(
                        format(x.date) +
                          " · " +
                          sources182.find(([k]) => k === x.kind)[1],
                      ),
                    ],
                    usd(x.amount),
                  ),
                ),
            ),
        ),
      all.records.length > 0 &&
        period === "year" &&
        year === today.slice(0, 4) &&
        !selected &&
        note(
          "At this pace, estimated full-year income is " +
            usd(
              (all.total *
                ((Date.parse(+today.slice(0, 4) + 1 + "-01-01") -
                  Date.parse(r.from)) /
                  86400000)) /
                elapsed,
            ) +
            ". Partial history and one-time rewards affect this estimate.",
        ),
      sub("Recorded receipts only. Income follows the source account."),
      ...lendingAccounts(z.data)
        .filter(
          (a) =>
            scope.options.some((o) => o.id === a.parent) &&
            !a.closed &&
            !a.archived &&
            v6OwnerMatch(a, z) &&
            (!account || a.parent === account),
        )
        .map((a) =>
          lazy18("Lifetime lending · " + a.name, () =>
            lendingCard19(z.data, a, true),
          ),
        ),
    );
  }
  return {
    helpers: { income65, axis44IncomePanel },
    enumerable: [],
    methods: {},
  };
};
