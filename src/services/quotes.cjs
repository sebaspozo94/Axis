"use strict";
module.exports = function createQuotes({
  axis13Observation,
  axis20Ordered,
  calls66,
  dailyQuoteId,
  iso,
  ledger,
  lendingSymbol,
  productSymbol40,
  provisional29,
  quoteCrypto,
  quoteStockTypes,
  quoteTime,
  v111QuoteCache,
  v92Enabled,
  validate,
}) {
  function activePriceRows(s, until = iso()) {
    const active = new Set(
        ledger(s, until)
          .holdings.filter(
            (h) =>
              !productSymbol40(h.symbol) &&
              (!v92Enabled(s) || h.symbol !== lendingSymbol),
          )
          .map((h) => h.symbol),
      ),
      latest = new Map();
    for (const t of axis20Ordered(s)) {
      if (t.date > until) break;
      if (
        active.has(t.symbol) &&
        ["buy", "sell", "price"].includes(t.type) &&
        t.price > 0
      )
        latest.set(t.symbol, t);
    }
    return [...active]
      .sort((a, b) => a.localeCompare(b))
      .map((symbol) => ({ symbol, observation: latest.get(symbol) || null }));
  }
  function quoteTargets(s, until = iso()) {
    const groups = new Map(),
      types = new Map(s.accounts.map((a) => [a.id, a.type]));
    for (const h of ledger(s, until).holdings) {
      if (
        productSymbol40(h.symbol) ||
        (v92Enabled(s) && h.symbol === lendingSymbol)
      )
        continue;
      let g = groups.get(h.symbol);
      if (!g) {
        g = {
          symbol: h.symbol,
          account: h.account,
          old: h.price,
          kinds: new Set(),
        };
        groups.set(h.symbol, g);
      }
      g.kinds.add(
        types.get(h.account) === "Crypto"
          ? "crypto"
          : quoteStockTypes.has(types.get(h.account))
            ? "stock"
            : "manual",
      );
    }
    return [...groups.values()]
      .sort((a, b) => a.symbol.localeCompare(b.symbol))
      .map((g) => ({
        ...g,
        kind:
          g.kinds.size !== 1 || (g.symbol === "ANT" && !g.kinds.has("stock"))
            ? "manual"
            : g.kinds.has("crypto")
              ? quoteCrypto.has(g.symbol)
                ? "crypto"
                : "manual"
              : g.kinds.has("stock") &&
                  /^[A-Z][A-Z0-9.\-]{0,14}$/.test(g.symbol)
                ? "stock"
                : "manual",
      }));
  }
  async function primaryQuote66(target, key, request = fetch, signal) {
    let { symbol, kind } = target;
    const fail = (reason) => ({ ...target, reason });
    if (kind === "manual") return fail("Manual price required");
    if (kind === "stock" && !key) return fail("Stock API key required");
    let ctrl = new AbortController(),
      timer = setTimeout(() => ctrl.abort(), 12000);
    const cancel = () => ctrl.abort();
    signal?.addEventListener("abort", cancel, { once: true });
    try {
      const url =
        kind === "crypto"
          ? "https://api.coinbase.com/v2/prices/" +
            encodeURIComponent(symbol) +
            "-USD/spot"
          : "https://finnhub.io/api/v1/quote?symbol=" +
            encodeURIComponent(symbol) +
            "&token=" +
            encodeURIComponent(key);
      const r = await request(url, {
        signal: ctrl.signal,
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
      });
      if (!r.ok)
        return fail(
          r.status === 429
            ? "Rate limit reached"
            : r.status === 401 || r.status === 403
              ? "Provider access denied"
              : "Quote unavailable",
        );
      const j = await r.json();
      let value, asOf, source;
      if (kind === "crypto") {
        if (j.data?.base !== symbol || j.data?.currency !== "USD")
          return fail("Currency or symbol mismatch");
        value = Number(j.data.amount);
        asOf = new Date().toISOString();
        source = "Coinbase spot";
      } else {
        value = Number(j.c);
        const ts = Number(j.t) * 1000;
        if (
          !Number.isFinite(ts) ||
          ts <= 0 ||
          ts > Date.now() + 300000 ||
          Date.now() - ts > 7 * 86400000
        )
          return fail("Missing or stale market timestamp");
        asOf = new Date(ts).toISOString();
        source = "Finnhub US quote";
      }
      if (!Number.isFinite(value) || value <= 0)
        return fail("No valid positive price");
      return { ...target, value, asOf, source };
    } catch (e) {
      return fail(
        e.name === "AbortError"
          ? "Request timed out"
          : "Network or provider error",
      );
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", cancel);
    }
  }
  function slots66() {
    while (calls66.length && Date.now() - calls66[0] >= 61000) calls66.shift();
    return 8 - calls66.length;
  }
  async function reserve66(signal, waiting) {
    while (!slots66()) {
      if (signal?.aborted) throw Error("Request cancelled");
      waiting?.();
      await new Promise((resolve) =>
        setTimeout(
          resolve,
          Math.min(1000, Math.max(1, calls66[0] + 61000 - Date.now())),
        ),
      );
    }
    if (signal?.aborted) throw Error("Request cancelled");
    calls66.push(Date.now());
  }
  async function fetchQuote(
    target,
    key,
    historyKey,
    request = fetch,
    signal,
    waiting,
  ) {
    const primary = await primaryQuote66(target, key, request, signal);
    if (
      primary.source ||
      target.kind !== "stock" ||
      !historyKey ||
      signal?.aborted
    )
      return primary;
    try {
      await reserve66(signal, waiting);
      const close = await window.AxisHistorical.lastClose(
        target.symbol,
        historyKey,
        request,
        signal,
      );
      return {
        ...target,
        value: close.price,
        observed: close.date,
        source: close.source,
      };
    } catch (e) {
      return {
        ...target,
        reason: "Finnhub · " + primary.reason + " / Twelve Data · " + e.message,
      };
    }
  }
  function validQuote66(q) {
    return (
      Number.isFinite(q.value) &&
      q.value > 0 &&
      (q.observed !== undefined
        ? q.kind === "stock" && window.AxisHistorical.dateOK(q.observed)
        : Number.isFinite(Date.parse(q.asOf)))
    );
  }
  function quoteDate(q, today) {
    if (q.observed) return q.observed;
    if (q.kind === "crypto") return today;
    let parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(q.asOf));
    let d = Object.fromEntries(parts.map((x) => [x.type, x.value]));
    return d.year + "-" + d.month + "-" + d.day;
  }
  function applyQuoteRows(s, rows, today = iso()) {
    let eligible = new Map(quoteTargets(s, today).map((x) => [x.symbol, x])),
      byId = new Map(s.transactions.map((t) => [t.id, t])),
      updates = new Map(),
      historical = new Map();
    const existing = new Set(
      s.transactions
        .filter((t) => t.type === "price")
        .map((t) => dailyQuoteId(t.symbol, t.date)),
    );
    for (const q of rows) {
      let h = eligible.get(q.symbol);
      if (!h || h.kind !== q.kind || !q.source || !validQuote66(q)) continue;
      let d = quoteDate(q, today);
      if (d > today || (q.symbol === "ANT" && d < "2026-11-19")) continue;
      // On a weekend, a stock quote may belong to a prior session; only record it if a position or trade existed then.
      if (d !== today) {
        if (!historical.has(d))
          historical.set(
            d,
            new Set(ledger(s, d).holdings.map((x) => x.symbol)),
          );
        if (
          !historical.get(d).has(q.symbol) &&
          !s.transactions.some(
            (t) =>
              t.date === d &&
              t.symbol === q.symbol &&
              ["buy", "sell"].includes(t.type),
          )
        )
          continue;
      }
      const k = dailyQuoteId(q.symbol, d),
        prev = updates.get(k) || byId.get(k);
      if (
        q.observed
          ? existing.has(k) || prev
          : prev && quoteTime(prev) >= Date.parse(q.asOf)
      )
        continue;
      const t = {
        id: k,
        date: d,
        type: "price",
        account: prev?.account || h.account,
        symbol: q.symbol,
        units: 0,
        price: q.value,
        fee: 0,
        amount: 0,
        category: "Update market price",
        note:
          q.source +
          (q.observed
            ? " | Historical close"
            : " | Quote time UTC: " + q.asOf) +
          " | Daily snapshot",
      };
      updates.set(k, t);
    }
    if (!updates.size) return { next: s, count: 0 };
    const next = {
      ...s,
      transactions: [
        ...s.transactions.map((t) => updates.get(t.id) || t),
        ...[...updates.values()].filter((t) => !byId.has(t.id)),
      ],
    };
    validate(next);
    return { next, count: updates.size };
  }
  function v111QuoteInfo(s, symbol, until = iso()) {
    let cache = v111QuoteCache.get(s);
    if (!cache || cache.until !== until) {
      const dates = new Map();
      for (const t of axis20Ordered(s))
        if (
          t.date <= until &&
          ["buy", "sell", "price"].includes(t.type) &&
          t.price > 0 &&
          !(t.symbol === lendingSymbol && provisional29(s, t))
        )
          dates.set(t.symbol, { date: axis13Observation(t), type: t.type });
      cache = { until, dates };
      v111QuoteCache.set(s, cache);
    }
    const q = cache.dates.get(symbol);
    const age = q
      ? Math.round((Date.parse(until) - Date.parse(q.date)) / 86400000)
      : null;
    return {
      date: q?.date || "",
      type: q?.type || "",
      age,
      stale: age === null || age > 7,
    };
  }
  function axis34QuoteOutcomes(base, next, rows, today = iso()) {
    const before = new Map(base.transactions.map((t) => [t.id, t])),
      after = new Map(next.transactions.map((t) => [t.id, t]));
    return rows.map((q) => {
      if (!q.source) return { ...q, outcome: q.reason || "Unavailable" };
      if (!validQuote66(q))
        return { ...q, outcome: "Not saved — invalid quote" };
      const k = dailyQuoteId(q.symbol, quoteDate(q, today)),
        old = before.get(k),
        current = after.get(k);
      const recorded = q.observed
        ? base.transactions.some(
            (t) =>
              t.type === "price" &&
              t.symbol === q.symbol &&
              t.date === q.observed,
          )
        : old && quoteTime(old) >= Date.parse(q.asOf);
      return {
        ...q,
        outcome:
          current && current !== old
            ? "Saved"
            : recorded
              ? "Already recorded"
              : "Not saved — observation not eligible",
      };
    });
  }
  return {
    activePriceRows,
    quoteTargets,
    slots66,
    reserve66,
    fetchQuote,
    quoteDate,
    applyQuoteRows,
    v111QuoteInfo,
    axis34QuoteOutcomes,
  };
};
