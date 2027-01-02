"use strict";
module.exports = function createInvestments({
  F6,
  accountInvestmentSummary,
  assetResult57,
  atomQuantity,
  axis101AssetColor,
  axis140ViewRevision,
  axis20Ordered,
  axis44Income,
  axis80Memo,
  axis80Snapshot,
  axis96LedgerSeries,
  balance40,
  cash33,
  catName,
  chronological,
  combinedBalances341,
  dayShift,
  derived341,
  displayAccounts,
  displayPrice,
  features40,
  groups29,
  isDailyQuote,
  isYield40,
  iso,
  ledger,
  lending19,
  lendingAccounts,
  lendingPerformanceRows,
  lendingSymbol,
  lendingView,
  money,
  payouts57,
  perfCache,
  portfolioAccounts,
  posKey,
  postingDays48,
  productSymbol40,
  products40,
  provisional29,
  quantityAtoms,
  quoteStockTypes,
  receiptDate,
  riskCache341,
  scope29,
  scopedTransit,
  trade,
  usd,
  v102Context,
  v102Effective,
  v102Parent,
  v105AccountGroups,
  v111QuoteInfo,
  v6Owner,
  v6OwnerMatch,
  v7Cached,
  v8PeriodComparison,
  v90Activity,
  v90Hierarchy,
  validPostingDate,
}) {
  function dailyAssetHistory(s, end = iso()) {
    const ts = s.transactions
        .filter((t) => trade(t.type) && t.date <= end)
        .slice()
        .sort(chronological),
      pos = new Map(),
      last = new Map(),
      rows = [],
      counts = { recorded_valuation: 0, trade_execution: 0, missing: 0 },
      names = new Map(s.accounts.map((a) => [a.id, a.name]));
    if (!ts.length)
      return {
        format: "folio-daily-history-v1",
        as_of: end,
        currency: "USD",
        coverage: counts,
        asset_count: 0,
        rows,
      };
    let i = 0;
    const active = () =>
      new Set([...pos.values()].filter((p) => p.q > 0n).map((p) => p.symbol));
    const move = (account, symbol, delta) => {
      const k = JSON.stringify([account, symbol]);
      let p = pos.get(k) || { account, symbol, q: 0n };
      p.q += delta;
      pos.set(k, p);
    };
    for (let d = ts[0].date; d <= end; d = dayShift(d, 1)) {
      let syms = active(),
        today = new Map();
      while (i < ts.length && ts[i].date === d) {
        let t = ts[i++];
        if (t.type !== "price") {
          syms.add(t.symbol);
          let q = quantityAtoms(t.units);
          move(t.account, t.symbol, t.type === "buy" ? q : -q);
          if (t.type === "asset_transfer") move(t.to, t.symbol, q);
        }
        if (t.price > 0 && t.type !== "asset_transfer") {
          let ob = {
            date: d,
            price: t.price,
            source:
              t.type === "price" ? "recorded_valuation" : "trade_execution",
            id: t.id,
          };
          today.set(t.symbol, ob);
          last.set(t.symbol, ob);
        }
      }
      for (const symbol of active()) syms.add(symbol);
      for (const symbol of [...syms].sort()) {
        let o = today.get(symbol),
          prior = last.get(symbol),
          source = o?.source || "missing",
          units = Object.fromEntries(
            [...pos.values()]
              .filter((p) => p.symbol === symbol && p.q > 0n)
              .map((p) => [
                names.get(p.account) || p.account,
                atomQuantity(p.q),
              ]),
          );
        counts[source]++;
        rows.push({
          date: d,
          symbol,
          units_by_account: units,
          price_usd: o?.price ?? null,
          source,
          source_record_id: o?.id ?? null,
          last_known_price_usd: prior?.price ?? null,
          last_known_date: prior?.date ?? null,
        });
      }
    }
    return {
      format: "folio-daily-history-v1",
      as_of: end,
      currency: "USD",
      description:
        "Daily holding calendar. Missing prices are null; last known prices are stale reference values, not observed closes.",
      coverage: counts,
      asset_count: new Set(rows.map((r) => r.symbol)).size,
      rows,
    };
  }
  function dailyObservations(s, symbol) {
    let byDay = new Map();
    for (const t of axis20Ordered(s)) {
      if (
        t.symbol !== symbol ||
        !["buy", "sell", "price"].includes(t.type) ||
        !(t.price > 0)
      )
        continue;
      let source = isDailyQuote(t)
        ? (t.note || "").split(" | ")[0]
        : t.type === "price"
          ? "Recorded price"
          : "Trade price";
      byDay.set(t.date, { date: t.date, price: t.price, source });
    }
    return [...byDay.values()];
  }
  function performanceData(s, days = 7, end = iso()) {
    const start = dayShift(end, -days),
      key = days + "|" + end;
    let cache = perfCache.get(s);
    if (!cache) {
      cache = { short: new Map(), long: null };
      perfCache.set(s, cache);
    }
    if (days <= 90 && cache.short.has(key)) {
      const result = cache.short.get(key);
      cache.short.delete(key);
      cache.short.set(key, result);
      return result;
    }
    if (days > 90 && cache.long?.key === key) return cache.long.result;
    const ordered = axis20Ordered(s),
      investmentEvents = ordered.filter((t) => trade(t.type)),
      dates = Array.from({ length: days + 1 }, (_, i) => dayShift(start, i)),
      rows = new Map(),
      quotes = new Map(),
      lastDates = new Map(),
      flows = new Map(),
      distributions = new Map(),
      accounts = new Map(s.accounts.map((a) => [a.id, a])),
      investIds = new Set(
        s.accounts
          .filter((a) => quoteStockTypes.has(a.type) || a.type === "Crypto")
          .map((a) => a.id),
      );
    for (const t of ordered)
      if (trade(t.type)) {
        investIds.add(t.account);
        if (t.to) investIds.add(t.to);
      }
    // A stock's latest saved price marks the opening position across market closures.
    // A trade alone can stand in for a quote only back to the previous weekday.
    const savedMarks = new Set(),
      oldest =
        days === 1
          ? dayShift(end, -5)
          : days === 7
            ? dayShift(start, -5)
            : start;
    let priorWeekday = start;
    if (days === 1 || days === 7)
      while ([0, 6].includes(new Date(priorWeekday).getUTCDay()))
        priorWeekday = dayShift(priorWeekday, -1);
    const pairBuys = new Map(
      ordered
        .filter((t) => t.type === "buy" && t.id.endsWith("-trade"))
        .map((t) => [t.id.slice(0, -6), t]),
    );
    const add = (map, k, v) => map.set(k, (map.get(k) || 0) + v),
      get = (a, sym, position = true) => {
        let k = posKey(a, sym);
        if (!rows.has(k))
          rows.set(k, {
            key: k,
            account: a,
            symbol: sym,
            values: Array(days + 1).fill(0),
            marketValues: Array(days + 1).fill(0),
            basisValues: Array(days + 1).fill(0),
            income: 0,
            opening: 0,
            closing: 0,
            stale: false,
            observedDays: 0,
            missingDays: 0,
          });
        const row = rows.get(k);
        if (position) row.position = true;
        return row;
      };
    let cursor = 0;
    const consume = (t, inside) => {
      if (trade(t.type)) {
        if (t.type === "asset_transfer") {
          if (inside) {
            let v = t.units * (quotes.get(t.symbol) || 0);
            add(flows, posKey(t.account, t.symbol), v);
            add(flows, posKey(t.to, t.symbol), -v);
            get(t.account, t.symbol);
            get(t.to, t.symbol);
          }
          return;
        }
        if (t.type === "buy" || t.type === "sell") {
          if (inside) {
            get(t.account, t.symbol);
            add(
              flows,
              posKey(t.account, t.symbol),
              t.type === "buy" ? -t.amount - t.fee : t.amount - t.fee,
            );
          }
        }
        if (t.price > 0) {
          if ((days === 1 || days === 7) && !inside) {
            if (t.type === "price") savedMarks.add(t.symbol);
            else savedMarks.delete(t.symbol);
          }
          quotes.set(t.symbol, t.price);
          lastDates.set(t.symbol, axis13Observation(t));
        }
        return;
      }
      if (
        inside &&
        investIds.has(t.account) &&
        t.type === "income" &&
        ["Dividends", "Rewards", "Investment Rewards", "Interest"].includes(
          catName(s, t),
        )
      ) {
        let sym = null,
          n = t.note || "",
          m =
            /^IBKR paid cash dividend \| ([A-Z0-9.\-]+)$/.exec(n) ||
            /\bDIV:([A-Z0-9.\-]+)\(/.exec(n);
        if (m) sym = m[1];
        else if (t.id.endsWith("-receipt")) {
          let b = pairBuys.get(t.id.slice(0, -8));
          if (
            b &&
            b.account === t.account &&
            b.date === t.date &&
            Math.abs(b.amount + b.fee - t.amount) < 0.011
          )
            sym = b.symbol;
        }
        let r = get(t.account, sym || "(Unallocated income)", false);
        add(distributions, r.key, t.amount);
      }
    };
    for (let i = 0; i < dates.length; i++) {
      let d = dates[i];
      while (cursor < ordered.length && ordered[cursor].date <= d) {
        let t = ordered[cursor++];
        consume(t, t.date > start);
      }
      // Performance only reads holdings. Reuse full snapshots when available.
      let l =
          axis140ViewRevision(s)?.ledger.get(d) ||
          ledger(s, d, investmentEvents),
        hold = new Map(l.holdings.map((h) => [posKey(h.account, h.symbol), h]));
      for (const h of l.holdings) {
        let r = get(h.account, h.symbol);
        if (lastDates.get(h.symbol) === d) r.observedDays++;
        else r.missingDays++;
        if (i === 0) {
          r.opening = h.value;
          r.openingQuote = lastDates.get(h.symbol) || "";
          const stock = quoteStockTypes.has(accounts.get(h.account)?.type);
          const priorMark =
            (days === 7 || (days === 1 && stock)) &&
            (savedMarks.has(h.symbol) ||
              (stock && r.openingQuote >= priorWeekday));
          r.openingStale =
            !r.openingQuote ||
            r.openingQuote < oldest ||
            (r.openingQuote < d && !priorMark);
        }
        if (i === days) r.closing = h.value;
      }
      for (const r of rows.values()) {
        let h = hold.get(r.key);
        r.marketValues[i] = h?.value || 0;
        r.basisValues[i] = h?.basis || 0;
        r.values[i] = money(
          (h?.value || 0) -
            r.opening +
            (flows.get(r.key) || 0) +
            (distributions.get(r.key) || 0),
        );
        if (i === days) {
          r.income = money(distributions.get(r.key) || 0);
          r.stale =
            !!h && (!lastDates.get(r.symbol) || lastDates.get(r.symbol) < d);
          r.lastPrice = lastDates.get(r.symbol) || "";
        }
      }
    }
    const result = {
      dates,
      rows: [...rows.values()].filter(
        (r) =>
          r.opening ||
          r.closing ||
          r.marketValues.some((v) => v !== 0) ||
          r.values.some((v) => v !== 0) ||
          r.income,
      ),
      start,
      end,
    };
    if (days <= 90) {
      cache.short.set(key, result);
      while (cache.short.size > 4)
        cache.short.delete(cache.short.keys().next().value);
    } else cache.long = { key, result };
    return result;
  }
  function combinePerformance(rows, dates) {
    return {
      values: dates.map((_, i) =>
        money(rows.reduce((a, r) => a + r.values[i], 0)),
      ),
      marketValues: dates.map((_, i) =>
        money(rows.reduce((a, r) => a + r.marketValues[i], 0)),
      ),
      basisValues: dates.map((_, i) =>
        money(rows.reduce((a, r) => a + r.basisValues[i], 0)),
      ),
      income: money(rows.reduce((a, r) => a + r.income, 0)),
      stale: rows.filter((r) => r.stale).length,
      openingStale: rows.filter((r) => r.openingStale).length,
      missingDays: rows.reduce((a, r) => a + r.missingDays, 0),
      observedDays: rows.reduce((a, r) => a + r.observedDays, 0),
    };
  }
  function performanceBuckets(rows, mode, groups, accounts) {
    let m = new Map();
    const put = (id, name, r) => {
      if (!m.has(id)) m.set(id, { id, name, rows: [] });
      m.get(id).rows.push(r);
    };
    for (const r of rows) {
      if (mode === "account")
        put(r.account, accounts.get(r.account) || r.account, r);
      else if (mode === "asset") put(r.symbol, r.symbol, r);
      else
        for (const g of groups)
          if (g.symbols.includes(r.symbol)) put(g.id, g.name, r);
    }
    if (mode === "group")
      for (const g of groups)
        if (!m.has(g.id)) m.set(g.id, { id: g.id, name: g.name, rows: [] });
    return [...m.values()];
  }
  function v106AssetPerformance(
    s,
    symbol,
    accounts,
    until = iso(),
    l = lendingView(s, ledger(s, until)),
  ) {
    const sym = symbol.toUpperCase(),
      ids = new Set(accounts),
      hs = l.holdings.filter((h) => ids.has(h.account) && h.symbol === sym);
    const payouts = payouts57(s, ids, new Set([sym]), until).get(sym) || [];
    // Trade fees are already included in the ledger.
    const sources = new Set([...ids].map(v102Parent));
    const realized = money(
      [...sources].reduce(
        (v, id) => v + (l.realizedByPosition[posKey(id, sym)] || 0),
        0,
      ),
    );
    const unrealized = money(hs.reduce((v, h) => v + h.value - h.basis, 0));
    const result = assetResult57(realized, unrealized, payouts);
    return {
      symbol: sym,
      value: money(hs.reduce((v, h) => v + h.value, 0)),
      ...result,
      rows: payouts.map((p) => p.row),
    };
  }
  function v106SourceGroups(s, kind, include = []) {
    const groups = v105AccountGroups(
      s,
      include,
      kind === "interest" ? "funding" : "investment",
    );
    if (kind === "lending") {
      return [
        [
          "Lending",
          displayAccounts(s)
            .filter((a) => a.virtualLending)
            .map((a) => ({ value: a.id, label: a.name })),
        ],
      ].filter((g) => g[1].length);
    }
    if (kind === "interest")
      return groups
        .map(([g, opts]) => [
          g,
          opts.filter(
            (o) =>
              include.includes(o.value) ||
              s.accounts.find((a) => a.id === o.value)?.features40?.interest !==
                false,
          ),
        ])
        .filter((g) => g[1].length);
    if (kind === "staking")
      return groups
        .map(([g, opts]) => [
          g,
          opts.filter(
            (o) =>
              features40(s.accounts.find((a) => a.id === o.value) || {})
                .staking,
          ),
        ])
        .filter((g) => g[1].length);
    return groups;
  }
  function investmentFee31(s, t, activity) {
    if (t.type !== "expense") return false;
    if (activity)
      return (
        !activity.excluded &&
        activity.type === "Expense" &&
        activity.category === "Taxes & Fees" &&
        activity.subcategory === "Financial Fees"
      );
    return [
      "Financial Fees",
      "Taxes & Financial Fees",
      "Investment fees",
    ].includes(catName(s, t));
  }
  function v101AccountGrowth(s, rows, l, inv, until = iso()) {
    const settlement = new Map(
      groups29(s)
        .filter((g) => g.cash)
        .map((g) => [g.cash.id, g.a.id]),
    );
    const result = new Map(),
      ctx = v102Context(s),
      investmentIds = new Set(
        rows
          .filter(
            (a) => !a.archived && a.type !== "Credit card" && inv.has(a.id),
          )
          .map((a) => a.id),
      ),
      savingIds = new Set(
        rows
          .filter(
            (a) =>
              !a.archived &&
              !inv.has(a.id) &&
              ["Savings", "HYSA", "CD"].includes(a.type),
          )
          .map((a) => a.id),
      );
    for (const a of rows) {
      if (investmentIds.has(a.id))
        result.set(
          a.id,
          accountInvestmentSummary(s, a, l).total +
            products40(s)
              .filter((p) => p.parent === a.id)
              .reduce((n, p) => n + balance40(s, p, until).change, 0),
        );
      else if (savingIds.has(a.id)) result.set(a.id, 0);
    }
    for (const t of s.transactions) {
      if (t.date > until || !["income", "expense"].includes(t.type)) continue;
      if (t.type === "income") {
        const e = v102Effective(s, t, ctx),
          source = e?.earningsSourceAccount;
        if (result.has(source))
          result.set(source, result.get(source) + t.amount);
        continue;
      }
      const id = settlement.get(t.account) || t.account;
      if (
        investmentIds.has(id) &&
        investmentFee31(
          s,
          t,
          v90Hierarchy(s) ? v90Activity(s, t, ctx.loans) : null,
        )
      )
        result.set(id, result.get(id) - t.amount);
    }
    for (const [id, v] of result) result.set(id, money(v));
    for (const a of rows)
      if (a.virtualLending && result.has(a.id))
        result.set(a.id, lending19(s, a, until).total);
    for (const g of groups29(s))
      if (result.has(g.a.id)) {
        const q = g.v ? lending19(s, g.v, until) : { total: 0 };
        result.set(
          g.a.id,
          money(
            result.get(g.a.id) +
              q.total +
              (g.cash
                ? axis44Income(s, [g.cash], "0001-01-01", until).total
                : 0),
          ),
        );
      }
    return result;
  }
  function coverage313(p) {
    if (!p.carried) return "";
    return [
      p.included + " of " + p.count + " included",
      p.missingCurrent.length &&
        "Missing current price for " + p.missingCurrent.join(", "),
      p.missingOpening.length &&
        "Missing comparison price for " + p.missingOpening.join(", "),
    ]
      .filter(Boolean)
      .join(" · ");
  }
  function trading27(s, z, end = iso()) {
    return v7Cached(s, JSON.stringify(["trading27", v6Owner(z), end]), () => {
      const rows = v7Cached(s, "comparison27-" + end, () =>
        v8PeriodComparison(s, end),
      ).filter(
        (r) =>
          v6OwnerMatch(r.a, z) &&
          (!r.a.archived ||
            Math.abs(r.value) > 0.005 ||
            r.daily.has ||
            r.weekly.has ||
            r.daily.carried ||
            r.weekly.carried),
      );
      const sum = (k) =>
        rows.some((r) => r[k].has)
          ? money(rows.reduce((n, r) => n + (r[k].gain ?? 0), 0))
          : null;
      return { rows, day: sum("daily"), week: sum("weekly") };
    });
  }
  function axis13Scope(s, z, account = "") {
    const accounts = portfolioAccounts(s).filter((a) => v6OwnerMatch(a, z));
    return accounts.filter((a) => !account || a.id === account);
  }
  function axis13Range(s, accounts, period, end = iso()) {
    let first = end;
    if (period === "all") {
      const ids = new Set(
          scope29(s, accounts).flatMap((a) =>
            a.virtualLending ? [a.id, a.parent] : [a.id],
          ),
        ),
        ctx = v102Context(s);
      for (const t of s.transactions) {
        for (const d of postingDays48(t, ids)) if (d < first) first = d;
        // A payout can reach a bank before the first posting at the source broker.
        if (
          t.type === "income" &&
          t.date < first &&
          ids.has(v102Effective(s, t, ctx)?.earningsSourceAccount)
        )
          first = t.date;
      }
    }
    const from =
      period === "month"
        ? end.slice(0, 7) + "-01"
        : period === "quarter"
          ? end.slice(0, 4) +
            "-" +
            String(1 + 3 * Math.floor((+end.slice(5, 7) - 1) / 3)).padStart(
              2,
              "0",
            ) +
            "-01"
          : period === "all"
            ? first
            : period === "year"
              ? end.slice(0, 4) + "-01-01"
              : dayShift(
                  end,
                  -(["1", "7", "30", "90", "365"].includes(period)
                    ? Number(period) - 1
                    : 29),
                );
    return { from, to: end };
  }
  function observation34(s, t) {
    return t.symbol === lendingSymbol && provisional29(s, t)
      ? null
      : axis13Observation(t);
  }
  function axis13Observation(t) {
    const m =
      t.type === "price" &&
      /Quote time UTC: (\d{4}-\d{2}-\d{2})/.exec(t.note || "");
    return m && m[1] < t.date && validPostingDate(m[1]) ? m[1] : t.date;
  }
  function axis13Flows(s, accounts, from, to, trading = false) {
    accounts = scope29(s, accounts);
    const marketOnly = accounts.some((a) => a.marketOnly),
      ids = new Set(accounts.map((a) => a.id)),
      virtual = new Map(lendingAccounts(s).map((a) => [a.parent, a.id])),
      holdingId = (id, sym) =>
        marketOnly && isYield40(sym)
          ? null
          : sym === lendingSymbol && virtual.has(id)
            ? virtual.get(id)
            : id,
      ctx = v102Context(s),
      ordered = axis20Ordered(s),
      quotes = new Map(),
      flows = [],
      warnings = new Set(),
      counts = { missingTransfer: 0, staleTransfer: 0, unattributed: 0 },
      earnings = { income: 0, fees: 0 };
    const add = (date, amount, kind) => {
      if (date >= from && date <= to && Math.abs(amount) > 0.000001)
        flows.push({ date, amount: money(amount), kind });
    };
    for (const t of ordered) {
      if (t.type === "transfer") {
        const a = ids.has(t.account),
          b = ids.has(t.to);
        if (a !== b) {
          if (a) add(t.date, -t.amount, "Cash withdrawal");
          else add(receiptDate(t), t.amount, "Cash contribution");
        }
        continue;
      }
      if (t.date > to) continue;
      const posted = ids.has(t.account);
      if (t.type === "asset_transfer") {
        const a = ids.has(holdingId(t.account, t.symbol)),
          b = ids.has(holdingId(t.to, t.symbol));
        if (a !== b && t.date >= from) {
          const q = quotes.get(t.symbol);
          if (!q) {
            counts.missingTransfer++;
            warnings.add("Missing valuation on an in-kind transfer.");
          } else {
            if (window.AxisInvestment.days(q.date, t.date) > 7) {
              counts.staleTransfer++;
              warnings.add("An in-kind transfer uses an older recorded price.");
            }
            add(t.date, t.units * q.price * (b ? 1 : -1), "In-kind transfer");
          }
        }
        continue;
      }
      if (t.type === "buy" || t.type === "sell") {
        const held = ids.has(holdingId(t.account, t.symbol));
        if (posted !== held) {
          const amount = t.type === "buy" ? t.amount + t.fee : t.amount - t.fee;
          add(
            t.date,
            amount * (t.type === "buy" ? (held ? 1 : -1) : posted ? 1 : -1),
            "Lending boundary transfer",
          );
        }
      }
      if (["buy", "sell", "price"].includes(t.type) && t.price > 0)
        quotes.set(t.symbol, { date: axis13Observation(t), price: t.price });
      if (t.date < from || !["income", "expense"].includes(t.type)) continue;
      if (trading) {
        if (posted)
          add(
            t.date,
            t.type === "income" ? t.amount : -t.amount,
            "Non-trading movement",
          );
        continue;
      }
      const a = v90Hierarchy(s) ? v90Activity(s, t, ctx.loans) : null,
        c = catName(s, t),
        e = t.type === "income" ? v102Effective(s, t, ctx) : null;
      if (e) {
        const source =
          !(marketOnly && t.product40) && ids.has(e.earningsSourceAccount);
        if (source) earnings.income += t.amount;
        if (source !== posted)
          add(
            t.date,
            source ? -t.amount : t.amount,
            source
              ? "Distributed investment income"
              : "Income from outside scope",
          );
        continue;
      }
      if (
        t.type === "income" &&
        posted &&
        (a
          ? a.type === "Income" && a.category === "Investments" && !a.excluded
          : [
              "Interest",
              "Dividends",
              "Dividend",
              "Rewards",
              "Investment Rewards",
            ].includes(c))
      ) {
        earnings.income += t.amount;
        counts.unattributed++;
        warnings.add(
          "Some investment income uses its posting account because source attribution is absent.",
        );
        continue;
      }
      if (posted && investmentFee31(s, t, a)) {
        earnings.fees += t.amount;
        continue;
      }
      if (posted)
        add(
          t.date,
          t.type === "income" ? t.amount : -t.amount,
          "Other account cash movement",
        );
    }
    return {
      flows,
      warnings: [...warnings],
      counts,
      earnings: { income: money(earnings.income), fees: money(earnings.fees) },
    };
  }
  function axis13Snapshots(s, accounts, dates) {
    if (dates.length !== 1) return investmentSnapshots341(s, accounts, dates);
    return derived341(
      s,
      ["investment", dates[0], accounts.map((a) => [a.id, !!a.marketOnly])],
      () => investmentSnapshots341(s, accounts, dates),
    );
  }
  function investmentSnapshots341(s, accounts, dates, trackPrices = false) {
    accounts = scope29(s, accounts);
    const ids = new Set(accounts.map((a) => a.id)),
      ordered = axis20Ordered(s),
      quotes = new Map(),
      rows = [],
      snapshots = axis96LedgerSeries(s, dates, ordered);
    let cursor = 0,
      index = 0;
    for (const date of dates) {
      while (cursor < ordered.length && ordered[cursor].date <= date) {
        const t = ordered[cursor++];
        if (
          ["buy", "sell", "price"].includes(t.type) &&
          t.price > 0 &&
          !(t.symbol === lendingSymbol && provisional29(s, t))
        )
          quotes.set(
            t.symbol === lendingSymbol ? posKey(t.account, t.symbol) : t.symbol,
            axis13Observation(t),
          );
      }
      const marks = trackPrices ? [] : null;
      const l = lendingView(s, snapshots[index++]),
        market = accounts.some((a) => a.marketOnly),
        holdings = l.holdings.filter(
          (h) => ids.has(h.account) && (!market || !isYield40(h.symbol)),
        ),
        cash = money(accounts.reduce((n, a) => n + (l.cash[a.id] || 0), 0)),
        transit = scopedTransit(l, ids),
        value = money(
          accounts.reduce((n, a) => n + (l.balances[a.id] || 0), 0) +
            transit -
            (market
              ? l.holdings.reduce(
                  (n, h) =>
                    n +
                    (ids.has(h.account) && isYield40(h.symbol) ? h.value : 0),
                  0,
                )
              : 0),
        ),
        coverage = holdings.reduce(
          (a, h) => {
            const q = quotes.get(
              h.symbol === lendingSymbol
                ? posKey(v102Parent(h.account), h.symbol)
                : h.symbol,
            );
            if (marks) marks.push({ symbol: h.symbol, observed: q });
            a.positions++;
            if (!q) {
              a.missing++;
            } else if (window.AxisInvestment.days(q, date) > 7) {
              a.stale++;
              a.staleValue += h.value;
            } else {
              a.recent++;
              a.recentValue += h.value;
            }
            return a;
          },
          {
            positions: 0,
            missing: 0,
            stale: 0,
            recent: 0,
            staleValue: 0,
            recentValue: 0,
          },
        );
      rows.push({
        date,
        value,
        cash,
        transit,
        holdings,
        coverage,
        ...(marks && { marks }),
        cashByAccount: combinedBalances341(
          s,
          Object.fromEntries(accounts.map((a) => [a.id, l.cash[a.id] || 0])),
        ),
      });
    }
    return rows;
  }
  function market33(accounts) {
    return accounts
      .filter((a) => !a.virtualLending)
      .map((a) => ({ ...a, marketOnly: true }));
  }
  function axis13Report(s, z, account, period, end = iso(), market = false) {
    return report41(
      s,
      market
        ? market33(axis13Scope(s, z, account))
        : axis13Scope(s, z, account),
      period,
      end,
      false,
    );
  }
  function report41(s, accounts, period, end, trading, from = "") {
    const I = window.AxisInvestment,
      range = from ? { from, to: end } : axis13Range(s, accounts, period, end),
      dates = I.boundaries(range.from, range.to),
      f = axis13Flows(s, accounts, range.from, range.to, trading),
      snapshots = investmentSnapshots341(s, accounts, dates, true),
      quality = snapshots.reduce(
        (n, r) => ({
          positions: n.positions + r.coverage.positions,
          stale: n.stale + r.coverage.stale,
          missing: n.missing + r.coverage.missing,
          recent: n.recent + r.coverage.recent,
        }),
        { positions: 0, stale: 0, missing: 0, recent: 0 },
      ),
      invalid = !!(quality.missing || f.counts.missingTransfer),
      result = I.analyse(snapshots, f.flows, { invalid });
    return { ...result, ...range, accounts, snapshots, quality, invalid, ...f };
  }
  function rate341(points, signed = false) {
    if (!Number.isFinite(points)) return "—";
    const value = points.toFixed(2);
    return Number(value) === 0
      ? "0.00%"
      : (signed && points > 0 ? "+" : "") + value + "%";
  }
  function priceChange341(value) {
    if (!Number.isFinite(value)) return "—";
    if (Math.abs(value) < 5e-13) return usd(0);
    return (value > 0 ? "+" : "") + displayPrice(Number(value.toPrecision(12)));
  }
  function axis77InvestmentBridge(s, r) {
    if (r.invalid) return null;
    const ids = new Set(scope29(s, r.accounts).map((a) => a.id)),
      summary = (date) => {
        const l = lendingView(s, ledger(s, date));
        return {
          realized: money(
            [...ids].reduce((n, id) => n + (l.realizedByAccount[id] || 0), 0),
          ),
          unrealized: money(
            l.holdings
              .filter(
                (h) =>
                  ids.has(h.account) &&
                  (!r.accounts.some((a) => a.marketOnly) ||
                    !isYield40(h.symbol)),
              )
              .reduce((n, h) => n + h.value - h.basis, 0),
          ),
        };
      };
    return window.AxisInvestment.returnBridge(
      r.profit,
      summary(r.snapshots[0].date),
      summary(r.to),
      r.earnings.income,
      r.earnings.fees,
    );
  }
  function axis93ReturnParts(r, q, income) {
    if (r.invalid || !q) return null;
    const labels = {
        dividend: "Dividends",
        staking: "Staking",
        lending: "Lending",
        interest: "Interest",
        unclassified: "Other income",
      },
      parts = [
        ["Realized trading P/L", q.realized],
        ["Unrealized P/L change", q.unrealized],
        ...Object.entries(income.byKind).map(([k, v]) => [labels[k] || k, v]),
        ["Separately posted fees", -q.fees],
      ];
    const residual = money(r.profit - parts.reduce((n, x) => n + x[1], 0));
    parts.push(["Other / reconciliation", residual]);
    return {
      parts,
      capital: money(r.start + r.contributions - r.withdrawals),
      residual,
    };
  }
  function axis23Risk(
    snapshot,
    targets = [],
    { showTargets = false, shock = 20 } = {},
  ) {
    let cache = riskCache341.get(snapshot);
    if (!cache) riskCache341.set(snapshot, (cache = new Map()));
    return F6.boundedCache(
      cache,
      JSON.stringify([showTargets, shock, targets]),
      () => computeRisk341(snapshot, targets, showTargets, shock),
      8,
    );
  }
  function computeRisk341(snapshot, targets, showTargets, shock) {
    const rows = window.AxisInvestment.allocation(snapshot.holdings, 0).rows,
      invested = money(rows.reduce((v, r) => v + r.value, 0)),
      cash = money(snapshot.cash),
      grossCash = money(
        Object.values(snapshot.cashByAccount || {}).reduce(
          (v, x) => v + Math.max(0, x),
          0,
        ),
      ),
      margin = money(Math.max(0, grossCash - cash)),
      missing = snapshot.coverage.missing,
      stale = snapshot.coverage.stale,
      weightTotal = targets.reduce((v, t) => v + t.weight, 0),
      hhi = rows.reduce((v, r) => v + (r.weight / 100) ** 2, 0),
      targetMap = new Map(targets.map((t) => [t.symbol, t.weight])),
      actualMap = new Map(rows.map((r) => [r.symbol, r])),
      validTargets =
        showTargets &&
        Math.abs(weightTotal - 100) < 0.001 &&
        targets.length > 0 &&
        invested > 0 &&
        !missing &&
        !stale &&
        rows.every((r) => targetMap.has(r.symbol));
    const drift = showTargets
      ? [
          ...new Set([
            ...rows.map((r) => r.symbol),
            ...targets.map((t) => t.symbol),
          ]),
        ]
          .map((symbol) => {
            const actual = actualMap.get(symbol)?.weight || 0,
              target = targetMap.has(symbol) ? targetMap.get(symbol) : null;
            return {
              symbol,
              actual,
              target,
              gap: target === null ? null : actual - target,
              value: actualMap.get(symbol)?.value || 0,
              dollars:
                validTargets && target !== null
                  ? money(
                      (invested * target) / 100 -
                        (actualMap.get(symbol)?.value || 0),
                    )
                  : null,
            };
          })
          .sort(
            (a, b) =>
              Math.abs(b.gap ?? 0) - Math.abs(a.gap ?? 0) ||
              a.symbol.localeCompare(b.symbol),
          )
      : [];
    shock = Math.min(100, Math.max(0, Number(shock) || 0));
    const impact = money((-invested * shock) / 100);
    return {
      rows,
      invested,
      cash,
      margin,
      missing,
      stale,
      hhi,
      effective: hhi > 0 ? 1 / hhi : null,
      topOne: rows[0]?.weight || 0,
      topThree: rows.slice(0, 3).reduce((v, r) => v + r.weight, 0),
      drift,
      validTargets,
      weightTotal,
      shock,
      impact,
      stressValue: money(snapshot.value + impact),
      netValue: snapshot.value,
    };
  }
  function axis32AssetCards(s, a, x, end = iso()) {
    const results = v7Cached(s, "axis32-periods-" + end, () =>
        [1, 7, 30].map((days) => {
          const r = performanceData(s, days, end);
          return new Map(
            lendingPerformanceRows(s, r.rows).map((p) => [p.key, p]),
          );
        }),
      ),
      symbols = new Set(x.holdings.map((h) => h.symbol)),
      observations = new Map(),
      cut = dayShift(end, -30);
    for (const t of axis20Ordered(s)) {
      if (t.date > end) break;
      if (
        !symbols.has(t.symbol) ||
        !["buy", "sell", "price"].includes(t.type) ||
        !(t.price > 0)
      )
        continue;
      if (!observations.has(t.symbol)) observations.set(t.symbol, new Map());
      observations
        .get(t.symbol)
        .set(t.date, {
          date: t.date,
          observed: axis13Observation(t),
          price: t.price,
        });
    }
    const payouts = payouts57(s, new Set([a.id]), symbols, end);
    return x.holdings.map((h) => {
      const list = [...(observations.get(h.symbol)?.values() || [])],
        last = list.at(-1),
        age = last
          ? Math.round((Date.parse(end) - Date.parse(last.observed)) / 86400000)
          : null,
        periods = results.map((m, i) => {
          const p = m.get(posKey(a.id, h.symbol));
          return {
            days: [1, 7, 30][i],
            gain:
              p && last && !p.stale && !p.openingStale && age === 0
                ? money(p.values.at(-1) - p.income)
                : null,
            carried: !!p && (p.stale || p.openingStale || age > 0),
          };
        });
      return {
        ...h,
        ...assetResult57(h.realized, h.unrealized, payouts.get(h.symbol)),
        openReturn: h.basis > 0 && last ? (100 * h.unrealized) / h.basis : null,
        quote: last?.observed || "",
        age,
        periods,
        spark: list
          .filter((q) => q.date >= cut && q.observed >= cut)
          .filter(
            (q, i, v) => i === v.length - 1 || q.observed !== v[i + 1].observed,
          ),
      };
    });
  }
  function axis32SortAssets(rows, sort) {
    return rows
      .slice()
      .sort((a, b) =>
        sort === "gain"
          ? b.total - a.total || a.symbol.localeCompare(b.symbol)
          : sort === "name"
            ? a.symbol.localeCompare(b.symbol)
            : b.value - a.value || a.symbol.localeCompare(b.symbol),
      );
  }
  function axis79Items(s, accounts, end = iso(), allCash = false) {
    return axis80Memo(
      s,
      ["items", end, allCash, accounts.map((a) => a.id).sort()],
      () => axis80ItemsCompute(s, accounts, end, allCash),
    );
  }
  function axis80ItemsCompute(s, accounts, end, allCash) {
    const ids = new Set(scope29(s, accounts).map((a) => a.id)),
      l = axis80Snapshot(s, end).l,
      by = new Map();
    for (const h of l.holdings)
      if (ids.has(h.account)) {
        const x = by.get(h.symbol) || {
          symbol: h.symbol,
          name: products40(s).find((p) => p.id === h.symbol)?.name || h.symbol,
          value: 0,
          basis: 0,
          color: axis101AssetColor(h.symbol),
        };
        x.value += h.value;
        x.basis += h.basis;
        by.set(h.symbol, x);
      }
    if (
      allCash ||
      (accounts.length === 1 &&
        groups29(s).some((g) => g.a.id === accounts[0].id))
    ) {
      const cash = cash33(s, accounts, l.cash);
      if (cash > 0)
        by.set("Cash", {
          symbol: "Cash",
          name: "Available balance",
          value: cash,
          basis: cash,
          color: "var(--positive)",
        });
    }
    const total = [...by.values()].reduce(
      (n, h) => n + Math.max(0, h.value),
      0,
    );
    return [...by.values()]
      .map((h) => ({
        ...h,
        value: money(h.value),
        weight: total ? (100 * Math.max(0, h.value)) / total : 0,
      }))
      .sort((a, b) => b.value - a.value || a.symbol.localeCompare(b.symbol));
  }
  function axis79AssetCards(s, accounts, items, end = iso()) {
    if (!items.length) return [];
    return axis80Memo(
      s,
      ["asset-cards", end, accounts.map((a) => a.id).sort(), items],
      () => axis80AssetCardsCompute(s, accounts, items, end),
    );
  }
  function axis80AssetCardsCompute(s, accounts, items, end) {
    const ids = new Set(scope29(s, accounts).map((a) => a.id)),
      symbols = new Set(
        items.filter((x) => x.symbol !== "Cash").map((x) => x.symbol),
      ),
      l = axis80Snapshot(s, end).l,
      p = v7Cached(s, "axis79-daily-" + end, () =>
        lendingPerformanceRows(s, performanceData(s, 1, end).rows),
      ),
      daily = new Map(),
      basis = new Map(),
      purchases18 = new Map(),
      transferred18 = new Set(),
      realized = new Map(),
      prices = new Map(),
      income = new Map(),
      payouts = payouts57(s, ids, symbols, end),
      ctx = v102Context(s),
      add = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
    const units76 = new Map();
    for (const h of l.holdings)
      if (ids.has(h.account) && symbols.has(h.symbol)) {
        add(basis, h.symbol, h.basis);
        if (!isYield40(h.symbol))
          units76.set(
            h.symbol,
            (units76.get(h.symbol) || 0n) + quantityAtoms(h.shares),
          );
      }
    // Aggregate the unrounded sale results before rounding once for this scope.
    for (const [key, gain] of Object.entries(l.realizedByPosition)) {
      const [account, symbol] = JSON.parse(key);
      if (ids.has(account) && symbols.has(symbol) && !productSymbol40(symbol))
        add(realized, symbol, gain);
    }
    for (const y of p)
      if (ids.has(y.account) && symbols.has(y.symbol)) {
        const rs = daily.get(y.symbol) || [];
        rs.push(y);
        daily.set(y.symbol, rs);
      }
    for (const t of axis20Ordered(s)) {
      if (t.date > end) break;
      if (
        symbols.has(t.symbol) &&
        ["buy", "sell", "price"].includes(t.type) &&
        t.price > 0
      ) {
        if (!prices.has(t.symbol)) prices.set(t.symbol, new Map());
        prices
          .get(t.symbol)
          .set(t.date, {
            date: t.date,
            observed: axis13Observation(t),
            price: t.price,
          });
      }
      if (symbols.has(t.symbol)) {
        if (t.type === "buy" && ids.has(t.account))
          add(purchases18, t.symbol, t.amount + (t.fee || 0));
        if (t.type === "asset_transfer" && ids.has(t.account) !== ids.has(t.to))
          transferred18.add(t.symbol);
      }
      if (t.type !== "income") continue;
      const e = v102Effective(s, t, ctx);
      if (!e || !ids.has(e.earningsSourceAccount)) continue;
      const explicit = String(t.earningsSourceAsset || "").toUpperCase(),
        m =
          /^IBKR paid cash dividend \| ([A-Z0-9.\-]+)$/.exec(t.note || "") ||
          /\bDIV:([A-Z0-9.\-]+)\(/.exec(t.note || ""),
        sym = explicit || String(m?.[1] || "").toUpperCase();
      if (
        t.date >= end.slice(0, 4) + "-01-01" &&
        symbols.has(sym) &&
        ["dividend", "staking", "lending", "interest"].includes(e.earningsKind)
      ) {
        const x = income.get(sym) || {};
        x[e.earningsKind] = money((x[e.earningsKind] || 0) + t.amount);
        income.set(sym, x);
      }
    }
    return items.map((x) => {
      if (x.symbol === "Cash") return { ...x, isCash: true, end };
      const list = [...(prices.get(x.symbol)?.values() || [])],
        last = list.at(-1),
        rs = daily.get(x.symbol) || [],
        age = last
          ? Math.round((Date.parse(end) - Date.parse(last.observed)) / 86400000)
          : null,
        cost = basis.get(x.symbol) ?? x.basis ?? 0,
        real = money(realized.get(x.symbol) || 0),
        unreal = money(x.value - cost),
        result = assetResult57(real, unreal, payouts.get(x.symbol));
      return {
        ...x,
        end,
        shares: units76.has(x.symbol)
          ? atomQuantity(units76.get(x.symbol))
          : null,
        basis: cost,
        ...result,
        lifetimeRate:
          !transferred18.has(x.symbol) && purchases18.get(x.symbol) > 0
            ? (100 * result.total) / purchases18.get(x.symbol)
            : null,
        price: last?.price,
        age,
        quote: last?.observed,
        prior: list.findLast((p) => p.observed < last?.observed),
        previousQuote: rs.find((y) => y.openingQuote)?.openingQuote,
        day:
          rs.length &&
          last &&
          age === 0 &&
          !rs.some((y) => y.stale || y.openingStale)
            ? money(
                rs.reduce((n, y) => n + (y.values.at(-1) || 0) - y.income, 0),
              )
            : null,
        carried: age > 0 || rs.some((y) => y.stale || y.openingStale),
        spark: list
          .filter((q) => q.observed >= dayShift(end, -30))
          .filter(
            (q, i, v) => i === v.length - 1 || q.observed !== v[i + 1].observed,
          ),
        income: income.get(x.symbol) || {},
      };
    });
  }
  function axis60Rebalance(q, amount) {
    if (
      !q.validTargets ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      amount > 1e9
    )
      return null;
    const deficit = q.drift.map((x) => ({
        ...x,
        need: Math.max(0, ((q.invested + amount) * x.target) / 100 - x.value),
      })),
      sum = deficit.reduce((n, x) => n + x.need, 0);
    let left = money(amount);
    const positive = deficit
      .filter((x) => x.need > 0)
      .sort((a, b) => b.need - a.need);
    return positive.map((x, i) => {
      const add =
        i === positive.length - 1
          ? left
          : Math.min(left, money((amount * x.need) / sum));
      left = money(left - add);
      return {
        ...x,
        add,
        after: (100 * (x.value + add)) / (q.invested + amount),
      };
    });
  }
  function axis60Overlap(a, b) {
    const parse = (t) => {
      const m = new Map();
      for (const line of t.trim().split(/\r?\n/)) {
        if (!line.trim()) continue;
        const parts = line.trim().split(/[,;\t]+/),
          k = parts[0].trim().toUpperCase(),
          v = Number((parts[1] || "").replace("%", ""));
        if (
          parts.length !== 2 ||
          !k ||
          !Number.isFinite(v) ||
          v <= 0 ||
          v > 100 ||
          m.has(k)
        )
          throw Error(
            "Use one unique security identifier and positive weight percentage per line.",
          );
        m.set(k, v);
      }
      const sum = [...m.values()].reduce((n, v) => n + v, 0);
      if (sum > 100.1) throw Error("Holdings weights exceed 100%.");
      return { m, sum };
    };
    const x = parse(a),
      y = parse(b);
    return {
      a: x.sum,
      b: y.sum,
      rows: [...x.m]
        .filter(([k]) => y.m.has(k))
        .map(([symbol, v]) => ({ symbol, value: Math.min(v, y.m.get(symbol)) }))
        .sort((a, b) => b.value - a.value),
    };
  }
  function marketSnapshot34(s, z, date, account = "") {
    return v7Cached(
      s,
      JSON.stringify(["market-snapshot", v6Owner(z), date, account]),
      () => axis13Snapshots(s, market33(axis13Scope(s, z, account)), [date])[0],
    );
  }
  function coverage27(s, z, date, account = "") {
    return marketSnapshot34(s, z, date, account).coverage;
  }
  function priceIssues34(s, p) {
    const names = [
      ...new Set(
        p.holdings
          .filter((h) => v111QuoteInfo(s, h.symbol, p.date).stale)
          .map((h) => h.symbol),
      ),
    ];
    return (
      "Stale or missing market prices · " +
      names.slice(0, 3).join(", ") +
      (names.length > 3 ? " +" + (names.length - 3) : "")
    );
  }
  return {
    dailyAssetHistory,
    dailyObservations,
    performanceData,
    combinePerformance,
    performanceBuckets,
    v106AssetPerformance,
    v106SourceGroups,
    v101AccountGrowth,
    trading27,
    axis13Scope,
    axis13Range,
    observation34,
    axis13Observation,
    axis13Flows,
    axis13Snapshots,
    investmentSnapshots341,
    market33,
    axis13Report,
    report41,
    rate341,
    priceChange341,
    axis77InvestmentBridge,
    axis93ReturnParts,
    axis23Risk,
    axis32AssetCards,
    axis32SortAssets,
    axis79Items,
    axis79AssetCards,
    axis60Rebalance,
    axis60Overlap,
    marketSnapshot34,
    coverage27,
    priceIssues34,
  };
};
