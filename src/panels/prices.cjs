"use strict";
module.exports = function createPrices({
  $,
  F7,
  axis20Ordered,
  button,
  card,
  coverage27,
  date341,
  displayAccounts,
  downloadReport,
  fold,
  iso,
  label41,
  lazy18,
  ledger,
  lendingSymbol,
  lendingView,
  observation34,
  portfolioAccounts,
  products40,
  quoteTargets,
  stack18,
  sub,
  usd,
  v111QuoteInfo,
  v6OwnerMatch,
  v7Cached,
  v7Line,
}) {
  function v7PriceCard(app, all = false) {
    const s = app.state.data,
      z = app.state,
      accounts = portfolioAccounts(s).filter((a) => v6OwnerMatch(a, z)),
      account = accounts.find((a) => a.id === z.perfAccount),
      l = all ? ledger(s, iso()) : lendingView(s, ledger(s, iso())),
      ids = new Set(accounts.map((a) => a.id)),
      hs = l.holdings.filter(
        (h) =>
          h.symbol !== lendingSymbol &&
          (all ||
            (ids.has(h.account) && (!account || h.account === account.id))),
      ),
      p = F7.priceCoverage(s.transactions, hs, iso(), axis20Ordered(s), (t) =>
        observation34(s, t),
      ),
      names = new Map(displayAccounts(s).map((a) => [a.id, a.name]));
    return card(
      "Valuation coverage",
      "Latest recorded trade or price observation · as of " + iso(),
      $(
        "div",
        { className: "big" },
        p.percent === null ? "—" : p.percent.toFixed(1) + "%",
      ),
      $(
        "small",
        null,
        "Share of recorded holdings value priced within 7 calendar days (not live quotes).",
      ),
      v7Line("Recent value", usd(p.recent)),
      v7Line("Stale value", usd(p.stale)),
      v7Line("Stale / missing positions", p.staleCount + " / " + p.missing),
      (p.staleCount > 0 || p.missing > 0) &&
        fold(
          "Review stale or missing observations",
          ...p.positions
            .filter((h) => h.status !== "Recent")
            .slice(0, 30)
            .map((h) =>
              v7Line(
                h.symbol +
                  " · " +
                  (names.get(h.account) || h.account) +
                  " · " +
                  (h.observed || "No observation"),
                usd(h.value),
              ),
            ),
          button(
            "Download all coverage (CSV)",
            () =>
              downloadReport(
                [
                  "Symbol",
                  "Account",
                  "Value",
                  "Observation",
                  "Age days",
                  "Status",
                ],
                p.positions.map((h) => [
                  h.symbol,
                  names.get(h.account) || h.account,
                  h.value,
                  h.observed,
                  h.age,
                  h.status,
                ]),
                "axis-price-coverage",
              ),
            "text",
          ),
        ),
      app.state.page !== "valuations" &&
        button("Asset prices", () => app.go("valuations"), "text"),
    );
  }
  function priceCoverage32(app, details, keys) {
    const summaries = keys
      .map((k, i) => {
        const reports = details.map((d) => d.values[i]);
        const total = reports.reduce((n, r) => n + r.positions, 0),
          fresh = reports.reduce((n, r) => n + r.covered, 0);
        return total ? label41(k) + " " + fresh + "/" + total : null;
      })
      .filter(Boolean);
    const affected = details.filter((d) =>
      d.values.some(
        (r) =>
          r.issues.length || r.earlier || r.invalid || r.counts.staleTransfer,
      ),
    );
    if (!affected.length && !summaries.length) return null;
    return lazy18(["Price coverage", ...summaries].join(" · "), () => {
      const products = new Map(
        products40(app.state.data).map((p) => [p.id, p.name]),
      );
      return stack18(
        ...affected.map(({ a, values }) => {
          const bySymbol = new Map(),
            notes = [];
          for (const r of values) {
            for (const { symbol, reason } of r.issues) {
              if (!bySymbol.has(symbol)) bySymbol.set(symbol, []);
              bySymbol.get(symbol).push(label41(r.k) + " " + reason);
            }
            if (r.earlier)
              notes.push(
                label41(r.k) +
                  " · Previous close " +
                  r.priorDates.map(date341).join(", "),
              );
            if (r.counts.missingTransfer || r.counts.staleTransfer)
              notes.push(
                label41(r.k) +
                  " · " +
                  (r.counts.missingTransfer ? "Missing" : "Older") +
                  " in-kind transfer price",
              );
          }
          return $(
            "div",
            { className: "coverage32", key: a.id },
            $("b", null, a.name),
            ...[...bySymbol].map(([symbol, reasons]) =>
              $(
                "div",
                { key: symbol },
                $(
                  "strong",
                  null,
                  (products.get(symbol) ||
                    (symbol === lendingSymbol && "USDC Lending") ||
                    symbol) + " · ",
                ),
                reasons.join(" · "),
              ),
            ),
            ...notes.map((note) => sub(note)),
          );
        }),
        summaries.length > 0 &&
          sub(
            "Counts show positions with comparable prices, including closed positions. Estimates use the last saved price on or before each date.",
          ),
        button(
          "Update prices now",
          () => app.refreshPrices(false),
          "secondary",
          { disabled: !!app.state.quoteLoading || !!app.state.busy },
        ),
        button(
          "Review saved prices",
          () =>
            app.go("valuations", {
              valuationCoverage: "scoped",
              valuationCoverageAccount:
                details.length === 1 ? details[0].a.id : "",
            }),
          "text",
        ),
      );
    });
  }
  function axis34PriceHeader(app) {
    const z = app.state,
      total = v7Cached(
        z.data,
        "axis34-active-price-count",
        () => quoteTargets(z.data).length,
      ),
      q = z.quoteSummary,
      phase = q?.phase || "",
      loading = !!z.quoteLoading,
      amount =
        phase === "checking"
          ? q.checked + "/" + q.attempted
          : phase === "saving"
            ? q.checked + "/" + q.attempted
            : q
              ? q.updated + "/" + q.total
              : "—/" + total,
      label = loading
        ? phase === "saving"
          ? "Saving"
          : "Checking"
        : phase === "done"
          ? q.total === total
            ? "Updated"
            : "Last update"
          : phase === "failed"
            ? "Not saved"
            : phase === "skipped"
              ? "Skipped"
              : "Last update";
    return $(
      "div",
      { className: "axis34-price-header" },
      button(
        loading ? "Updating prices…" : "↻ Update prices",
        () => app.refreshPrices(false),
        "primary",
        {
          "aria-label": loading ? "Updating prices…" : "↻ Update prices",
          title: loading ? "Updating prices…" : "Update asset prices",
          disabled: loading || !!z.busy || !total,
        },
      ),
      $(
        "button",
        {
          type: "button",
          className: "axis83-price-details",
          "aria-label": "Asset prices",
          "aria-describedby": "price-count53",
          title: "Open saved asset prices and refresh details",
          onClick: () => app.go("valuations", { valuationSymbol: "" }),
        },
        $(
          "span",
          {
            id: "price-count53",
            className: "axis34-price-count",
            role: "status",
            "aria-live": "polite",
            "data-count": amount,
            title: label + " (" + amount + ")",
          },
          label + " (" + amount + ")",
        ),
      ),
    );
  }
  function axis40InvestmentCoverage(app, account = "") {
    const s = app.state.data,
      z = app.state,
      p = coverage27(s, z, iso(), account);
    return p.positions && (p.stale || p.missing)
      ? $(
          "small",
          { className: "fine axis40-coverage" },
          p.stale +
            " stale · " +
            p.missing +
            " missing position prices. Balances use recorded values. ",
          button(
            "Review coverage",
            () =>
              app.go("valuations", {
                valuationCoverage: "scoped",
                valuationCoverageAccount: account,
              }),
            "text",
          ),
        )
      : null;
  }
  function v111PriceBadge(s, symbol) {
    const q = v111QuoteInfo(s, symbol);
    return $(
      "small",
      {
        className: q.stale ? "v111-stale" : "muted",
        title:
          "Latest recorded trade or valuation price; stale after 7 calendar days.",
      },
      q.date
        ? (q.stale ? "Stale price · " : "Price · ") + q.date
        : "No recorded price",
    );
  }
  return {
    v7PriceCard,
    priceCoverage32,
    axis34PriceHeader,
    axis40InvestmentCoverage,
    v111PriceBadge,
  };
};
