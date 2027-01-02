"use strict";
module.exports = function createAccounts({
  F6,
  accountHistoryCache,
  accountOwner,
  accountPostingDate,
  axis13Flows,
  axis13Range,
  axis13Snapshots,
  axis140ViewRevision,
  axis20Ordered,
  axis64IdentityFields,
  axis80Memo,
  axis96LedgerSeries,
  axis96Replay,
  cashChoice27,
  dayShift,
  daysAgo,
  debt,
  derived341,
  features40,
  incomeRows57,
  isDistribution65,
  iso,
  ledger,
  ledgerTotal,
  lendingSymbol,
  loanAccount,
  matchesDisplayAccount,
  members40,
  money,
  net,
  posKey,
  posting331,
  productSymbol40,
  products40,
  receipt19,
  savings191,
  trade,
  usd,
  v101AccountGrowth,
  v102LendingPrefix,
  v102Parent,
  v111Pref,
  v6Owner,
  v6OwnerMatch,
  v6Scope,
  v7Cached,
  v82MetaIndex,
  v92Enabled,
  validPostingDate,
  validate,
}) {
  function accountBalanceHistory(s, a, period) {
    let cache = accountHistoryCache.get(s);
    if (!cache) {
      cache = new Map();
      accountHistoryCache.set(s, cache);
    }
    const key = JSON.stringify([a.id, period, iso()]);
    if (cache.has(key)) return cache.get(key);
    const ordered = axis20Ordered(s),
      first = ordered
        .filter((t) => matchesDisplayAccount(t, a))
        .reduce((d, t) => {
          const v = accountPostingDate(t, a.id);
          return v < d ? v : d;
        }, iso()),
      end = iso(),
      start = period === "all" ? first : daysAgo(period),
      span = Math.max(
        0,
        Math.round((Date.parse(end) - Date.parse(start)) / 86400000),
      ),
      steps = Math.min(span, 90),
      dates = Array.from({ length: steps + 1 }, (_, i) =>
        new Date(
          Date.parse(start) +
            Math.round((span * i) / Math.max(1, steps)) * 86400000,
        )
          .toISOString()
          .slice(0, 10),
      );
    if (dates.length === 1) dates.push(dates[0]);
    const vals = axis96LedgerSeries(s, dates, ordered).map((l) => {
      if (a.virtualLending)
        return money(
          l.holdings
            .filter((h) => h.account === a.parent && h.symbol === lendingSymbol)
            .reduce((x, h) => x + h.value, 0),
        );
      let v = l.balances[a.id] || 0;
      if (a.type === "Crypto" && / — Crypto$/.test(a.name))
        v -= l.holdings
          .filter((h) => h.account === a.id && h.symbol === lendingSymbol)
          .reduce((x, h) => x + h.value, 0);
      return money(v);
    });
    const result = { dates, vals };
    cache.set(key, result);
    return result;
  }
  function loanDisplayTitle(s, a) {
    const payable = a.name.startsWith("Loan payable"),
      raw = a.name.replace(/^Loan (receivable|payable) · /, "").trim(),
      person = raw.replace(/\s*\([^)]*\)\s*$/, "").trim(),
      known =
        person &&
        !/^(?:(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+)?(?:19|20)\d{2}$/i.test(
          person,
        ),
      name = known ? person : payable ? "Unknown lender" : "Unknown borrower",
      moves = s.transactions
        .filter(
          (t) =>
            t.type === "transfer" &&
            (payable ? t.account === a.id : t.to === a.id),
        )
        .sort((x, y) => x.date.localeCompare(y.date)),
      date = moves[0]?.date,
      year = date
        ? new Intl.DateTimeFormat("en-US", {
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(date + "T00:00:00Z"))
        : raw.match(/(?:19|20)\d{2}/)?.[0] || "Year unknown",
      opening = Math.abs(Number(a.opening) || 0),
      principal = money(moves.reduce((sum, t) => sum + t.amount, opening));
    return (
      name +
      " · " +
      year +
      " · " +
      (moves.length || opening ? usd(principal) : "Principal unknown")
    );
  }
  function managed294(s) {
    const children = new Set(
      groups29(s)
        .filter((g) => g.cash?.coinbaseParent === g.a.id)
        .map((g) => g.cash.id),
    );
    return s.accounts.filter((a) => !loanAccount(a) && !children.has(a.id));
  }
  function mergeAccounts(s, sourceIds, destId) {
    const g = groups29(s).find(
      (x) =>
        x.a.id === destId &&
        x.cash &&
        sourceIds.length === 1 &&
        sourceIds[0] === x.cash.id,
    );
    if (g) {
      const { a, cash } = g;
      if (
        cash.coinbaseParent ||
        accountOwner(a) === "Unassigned" ||
        !["Crypto", "Investment", "Brokerage"].includes(a.type) ||
        s.targets.some((t) => t.account === cash.id) ||
        s.transactions.some(
          (t) => trade(t.type) && (t.account === cash.id || t.to === cash.id),
        )
      )
        throw Error(
          "Review Coinbase ownership, cash positions and allocation targets before merging.",
        );
      const fields = axis64IdentityFields(
        s,
        cash,
        a.name + " · Cash",
        cash.statementName || cash.name,
        cash.accountLast4,
      );
      const next = {
        ...s,
        accounts: s.accounts.map((x) =>
          x.id === cash.id
            ? {
                ...x,
                ...fields,
                owner: accountOwner(x),
                cashEligible: cashChoice27(x),
                coinbaseParent: a.id,
              }
            : x,
        ),
      };
      validate(next);
      if (
        !groups29(next).some(
          (x) => x.a.id === a.id && x.cash?.id === cash.id,
        ) ||
        net(s) !== net(next)
      )
        throw Error("Coinbase balances could not be verified.");
      return next;
    }
    if (
      s.accounts.some(
        (a) =>
          a.coinbaseParent &&
          (sourceIds.includes(a.id) ||
            a.id === destId ||
            sourceIds.includes(a.coinbaseParent)),
      )
    )
      throw Error("This cash balance already belongs to Coinbase.");
    let source = new Set(sourceIds),
      dest = s.accounts.find((a) => a.id === destId);
    if (!dest || source.has(destId) || !source.size)
      throw Error("Choose a destination and source accounts.");
    let old = s.accounts.filter((a) => source.has(a.id));
    if (
      old.length !== source.size ||
      old.some((a) => debt(a.type) !== debt(dest.type))
    )
      throw Error("Merge only accounts on the same asset/liability side.");
    if (s.targets.some((t) => source.has(t.account)))
      throw Error(
        "Remove allocation targets from source accounts before merging.",
      );
    let involved = new Set([...source, destId]);
    if (
      s.transactions.some(
        (t) => trade(t.type) && (involved.has(t.account) || involved.has(t.to)),
      )
    )
      throw Error(
        "Investment account merges require separate position reconciliation.",
      );
    const map = (x) => (source.has(x) ? destId : x);
    let next = {
      ...s,
      accounts: s.accounts
        .filter((a) => !source.has(a.id))
        .map((a) =>
          a.id === destId
            ? {
                ...a,
                opening: money(
                  a.opening + old.reduce((v, b) => v + b.opening, 0),
                ),
                aliases: [
                  ...new Set([
                    ...(a.aliases || []),
                    ...old.flatMap((b) => [b.name, ...(b.aliases || [])]),
                  ]),
                ],
              }
            : a,
        ),
      transactions: s.transactions
        .map((t) => ({
          ...t,
          account: map(t.account),
          ...(t.to ? { to: map(t.to) } : {}),
          ...(t.earningsSourceAccount
            ? {
                earningsSourceAccount:
                  (t.earningsSourceAccount.startsWith(v102LendingPrefix)
                    ? v102LendingPrefix
                    : "") + map(v102Parent(t.earningsSourceAccount)),
              }
            : {}),
        }))
        .filter((t) => !(t.type === "transfer" && t.account === t.to)),
    };
    next.goals = s.goals.map((g) =>
      g.linkedAccount && source.has(g.linkedAccount)
        ? { ...g, linkedAccount: destId }
        : g,
    );
    delete next.lastImport;
    validate(next);
    if (net(s) !== net(next)) throw Error("Merge would change net worth.");
    return next;
  }
  function coinbaseName31(a) {
    return [a.name, ...(a.aliases || [])].some((name) =>
      /^(?:[SCI][- ]+)?Coinbase$/i.test(name.trim()),
    );
  }
  function groups29(s) {
    return v7Cached(s, "groups29", () => {
      if (!v92Enabled(s)) return [];
      const vaults = new Map(lendingAccounts(s).map((v) => [v.parent, v])),
        out = [];
      const parents = s.accounts.filter(
        (a) =>
          vaults.has(a.id) ||
          (["Crypto", "Investment", "Brokerage"].includes(a.type) &&
            coinbaseName31(a)),
      );
      for (const a of parents) {
        const v = vaults.get(a.id);
        const owner = accountOwner(a),
          link = s.classificationMetadata?.coinbase29;
        const candidates = s.accounts.filter(
          (x) =>
            x.id !== a.id &&
            accountOwner(x) === owner &&
            ["Cash", "Checking", "Digital wallet"].includes(x.type) &&
            !x.closed &&
            !x.archived &&
            (!x.coinbaseParent || x.coinbaseParent === a.id) &&
            (x.coinbaseParent === a.id ||
              [x.name, ...(x.aliases || [])].some((n) =>
                /^(?:[CSI][- ]+)?Coinbase(?: ·)? Cash$/i.test(n.trim()),
              )),
        );
        const linked =
          link &&
          [a.name, ...(a.aliases || [])].includes(link.parent) &&
          candidates.find((x) =>
            [x.name, ...(x.aliases || [])].includes(link.cash),
          );
        const cash =
          candidates.find((x) => x.coinbaseParent === a.id) ||
          linked ||
          (candidates.length === 1 &&
          owner !== "Unassigned" &&
          parents.filter((y) => accountOwner(y) === owner).length === 1
            ? candidates[0]
            : null);
        if (v || cash) out.push({ a, v, cash });
      }
      return out;
    });
  }
  function scope29(s, accounts) {
    const ids = new Set(accounts.map((a) => a.id)),
      all = [...accounts],
      market = accounts.some((a) => a.marketOnly);
    for (const { a, v, cash } of groups29(s))
      if (ids.has(a.id))
        for (const x of market ? [cash] : [v, cash])
          if (x && !ids.has(x.id)) {
            ids.add(x.id);
            all.push(x);
          }
    return all;
  }
  function grouped29(s) {
    const children = new Set(groups29(s).flatMap((g) => [g.v?.id, g.cash?.id]));
    return displayAccounts(s)
      .filter((x) => !children.has(x.id))
      .map((x) => {
        const g = groups29(s).find((g) => g.a.id === x.id);
        return g
          ? {
              ...g.a,
              aliases: [
                ...(g.a.aliases || []),
                g.v?.name || "",
                g.cash?.name || "",
                g.v ? "Crypto USDC lending" : "",
              ],
            }
          : x;
      });
  }
  function totals29(s, l) {
    const balances = { ...l.balances },
      cash = { ...l.cash };
    for (const g of groups29(s)) {
      const id = g.a.id;
      balances[id] = money(
        (balances[id] || 0) +
          (balances[g.v?.id] || 0) +
          (balances[g.cash?.id] || 0),
      );
      cash[id] = money((cash[id] || 0) + (cash[g.cash?.id] || 0));
    }
    return { ...l, balances, cash };
  }
  function provisional29(s, t) {
    return !!v82MetaIndex(s).get(t.id)?.provisional_quantity_or_proceeds;
  }
  function history295(s, g, period, end = iso()) {
    return axis80Memo(s, ["coinbase-history", g.a.id, period, end], () => {
      const accounts = [g.a],
        start =
          period === "all"
            ? dayShift(axis13Range(s, accounts, "all", end).from, -1)
            : dayShift(end, -Number(period));
      const span = Math.round((Date.parse(end) - Date.parse(start)) / 86400000),
        steps = Math.max(1, Math.min(span, 90));
      const dates = Array.from({ length: steps + 1 }, (_, i) =>
        dayShift(start, Math.round((i * span) / steps)),
      );
      const rows = axis13Snapshots(s, accounts, dates),
        f = axis13Flows(s, accounts, dayShift(start, 1), end);
      const flows = f.flows.sort((a, b) => a.date.localeCompare(b.date));
      let k = 0,
        net = 0;
      return {
        dates,
        rows,
        invalid:
          f.counts.missingTransfer || rows.some((r) => r.coverage.missing),
        gain: rows.map((r) => {
          while (k < flows.length && flows[k].date <= r.date)
            net += flows[k++].amount;
          return money(r.value - rows[0].value - net);
        }),
      };
    });
  }
  function lendingAccounts(s) {
    const r = axis140ViewRevision(s);
    if (r?.lending) return r.lending.map((a) => ({ ...a }));
    const sources = new Set(
      s.transactions
        .filter(
          (t) =>
            t.symbol === lendingSymbol &&
            ["buy", "sell", "asset_transfer"].includes(t.type),
        )
        .flatMap((t) => [t.account, t.to])
        .filter(Boolean),
    );
    const rows = s.accounts
      .filter((a) => sources.has(a.id) && coinbaseName31(a))
      .map((a) => ({
        ...a,
        id: "view:coinbase-lending:" + a.id,
        parent: a.id,
        name: v92Enabled(s) ? a.name + " Lending" : a.name + " — High Yield",
        type: "DeFi lending",
        group: "USDC Lending",
        opening: 0,
        virtualLending: true,
      }));
    if (r) r.lending = rows;
    return r ? rows.map((a) => ({ ...a })) : rows;
  }
  function componentStatus341(s, a) {
    const parent = groups29(s).find((g) => g.cash?.id === a.id)?.a;
    return parent && (parent.archived || parent.closed)
      ? { ...a, archived: true, closed: !!parent.closed }
      : a;
  }
  function displayAccounts(s) {
    let extras = lendingAccounts(s),
      byParent = new Map(extras.map((a) => [a.parent, a]));
    return s.accounts.flatMap((a) =>
      byParent.has(a.id)
        ? [{ ...a, name: a.name + " — Crypto" }, byParent.get(a.id)]
        : [componentStatus341(s, a)],
    );
  }
  function lendingView(s, l) {
    let cash = { ...l.cash },
      balances = { ...l.balances },
      realizedByAccount = { ...l.realizedByAccount },
      map = new Map(lendingAccounts(s).map((a) => [a.parent, a.id]));
    let holdings = l.holdings.map((h) =>
      map.has(h.account) && h.symbol === lendingSymbol
        ? { ...h, account: map.get(h.account) }
        : h,
    );
    for (const [parent, child] of map) {
      let value = money(
        holdings
          .filter((h) => h.account === child)
          .reduce((sum, h) => sum + h.value, 0),
      );
      cash[child] = 0;
      balances[child] = value;
      balances[parent] = money(balances[parent] - value);
      let gain =
        l.realizedByPosition[JSON.stringify([parent, lendingSymbol])] || 0;
      realizedByAccount[child] = gain;
      realizedByAccount[parent] = (realizedByAccount[parent] || 0) - gain;
    }
    for (const p of products40(s))
      realizedByAccount[p.parent] =
        (realizedByAccount[p.parent] || 0) -
        (l.realizedByPosition[posKey(p.parent, p.id)] || 0);
    return { ...l, cash, balances, holdings, realizedByAccount };
  }
  function lendingPerformanceRows(s, rows) {
    let map = new Map(lendingAccounts(s).map((a) => [a.parent, a.id]));
    return rows
      .filter((r) => !productSymbol40(r.symbol))
      .map((r) =>
        map.has(r.account) && r.symbol === lendingSymbol
          ? {
              ...r,
              account: map.get(r.account),
              key: JSON.stringify([map.get(r.account), r.symbol]),
            }
          : r,
      );
  }
  function portfolioAccounts(s) {
    let ids = new Set();
    for (const t of s.transactions) {
      if (["buy", "sell", "asset_transfer"].includes(t.type)) {
        ids.add(t.account);
        if (t.to) ids.add(t.to);
      }
    }
    return grouped29(s).filter(
      (a) =>
        !loanAccount(a) &&
        !(v92Enabled(s) && a.virtualLending) &&
        (a.virtualLending ||
          features40(a).market ||
          a.products40?.length ||
          features40(a).lending ||
          ids.has(a.id)),
    );
  }
  function accountInvestmentSummary(
    s,
    a,
    l = lendingView(s, ledger(s, iso())),
  ) {
    const holdings = l.holdings
      .filter((h) => h.account === a.id && !productSymbol40(h.symbol))
      .slice()
      .sort((x, y) => y.value - x.value || x.symbol.localeCompare(y.symbol));
    const split =
        !a.virtualLending && lendingAccounts(s).some((x) => x.parent === a.id),
      source = a.virtualLending ? a.parent : a.id,
      realizedBySymbol = new Map();
    for (const [key, gain] of Object.entries(l.realizedByPosition)) {
      const [id, symbol] = JSON.parse(key);
      if (
        productSymbol40(symbol) ||
        id !== source ||
        (a.virtualLending && symbol !== lendingSymbol) ||
        (split && symbol === lendingSymbol)
      )
        continue;
      realizedBySymbol.set(symbol, gain);
    }
    const value = money(holdings.reduce((v, h) => v + h.value, 0)),
      basis = holdings.reduce((v, h) => v + h.basis, 0),
      realized = money(l.realizedByAccount[a.id] || 0),
      unrealized = money(value - basis);
    const held = new Set(holdings.map((h) => h.symbol));
    return {
      value,
      basis,
      realized,
      unrealized,
      total: money(value - basis + (l.realizedByAccount[a.id] || 0)),
      holdings: holdings.map((h) => ({
        ...h,
        weight: value ? (h.value / value) * 100 : 0,
        unrealized: money(h.value - h.basis),
        realized: money(realizedBySymbol.get(h.symbol) || 0),
      })),
      closed: [...realizedBySymbol]
        .filter(([symbol]) => !held.has(symbol))
        .map(([symbol, gain]) => ({ symbol, realized: money(gain) }))
        .sort((x, y) => Math.abs(y.realized) - Math.abs(x.realized)),
    };
  }
  function accountGainHistory(s, a, period = 30, end = iso()) {
    return derived341(s, ["account-gains", a.id, period, end], () => {
      const source = a.virtualLending ? a.parent : a.id,
        split =
          !a.virtualLending &&
          lendingAccounts(s).some((x) => x.parent === a.id);
      const matches = (sym) =>
        a.virtualLending
          ? sym === lendingSymbol
          : !productSymbol40(sym) && (!split || sym !== lendingSymbol);
      const rows = axis20Ordered(s).filter(
        (t) => t.date <= end && trade(t.type) && matches(t.symbol),
      );
      const trades = rows.filter(
        (t) => t.type !== "price" && (t.account === source || t.to === source),
      );
      // Replay other accounts' trades in these symbols too, to carry transfer basis and quotes.
      const symbols = new Set(trades.map((t) => t.symbol)),
        events = rows.filter((t) => symbols.has(t.symbol));
      const ids = new Set(scope29(s, [a]).map((x) => x.id));
      const payouts = incomeRows57(s).filter(
        (p) =>
          ids.has(p.account) &&
          p.row.date <= end &&
          (a.virtualLending ? p.kind === "lending" : isDistribution65(p)),
      );
      const first =
        [trades[0]?.date, payouts[0]?.row.date].filter(Boolean).sort()[0] ||
        null;
      const start =
        period === "all"
          ? first
            ? dayShift(first, -1)
            : end
          : dayShift(end, -Number(period));
      const dates = [],
        total = [],
        withoutDividends = [],
        realized = [],
        unrealized = [],
        dividends = [],
        staking = [];
      for (let d = start; d <= end; d = dayShift(d, 1)) dates.push(d);
      let cursor = 0,
        paid = 0,
        staked = 0;
      axis96Replay(s, dates, events, true).forEach((l, i) => {
        while (
          cursor < payouts.length &&
          payouts[cursor].row.date <= dates[i]
        ) {
          const { row: t, kind } = payouts[cursor++];
          if (kind === "staking") staked += t.amount;
          else paid += a.virtualLending ? receipt19(s, t) : t.amount;
        }
        const hs = l.holdings.filter((h) => h.account === source);
        const value = money(hs.reduce((v, h) => v + h.value, 0)),
          basis = hs.reduce((v, h) => v + h.basis, 0);
        const gain = l.realizedByAccount[source] || 0;
        realized.push(money(gain));
        unrealized.push(money(value - basis));
        dividends.push(a.virtualLending ? 0 : money(paid));
        staking.push(money(staked));
        withoutDividends.push(
          money(value - basis + gain + (a.virtualLending ? money(paid) : 0)),
        );
        total.push(money(withoutDividends[i] + dividends[i] + staking[i]));
      });
      return {
        dates,
        total,
        withoutDividends,
        realized,
        unrealized,
        dividends,
        staking,
        first,
      };
    });
  }
  function portfolioScope(s, selected) {
    return portfolioAccounts(s).some((a) => a.id === selected) ? selected : "";
  }
  function accountCaption84(s, z, a) {
    const owner = accountOwner(a);
    return (
      (members40(s).length > 1 && owner !== v6Owner(z) ? owner + " · " : "") +
      a.type
    );
  }
  function v105AccountGroups(s, include = [], mode = "all", exclude = "") {
    const inv = new Set(portfolioAccounts(s).map((a) => a.id)),
      keep = new Set(include),
      groups = [
        ["Checking", []],
        ["Savings & HYSA", []],
        ["Credit cards", []],
        ["Investments", []],
        ["Other accounts", []],
      ];
    for (const a of displayAccounts(s)) {
      if (
        (a.virtualLending && mode !== "lendingTransfer") ||
        a.id === exclude ||
        ((a.archived || loanAccount(a)) && !keep.has(a.id))
      )
        continue;
      const g = groups29(s).find((x) => x.cash?.id === a.id || x.a.id === a.id);
      if (
        mode === "funding" &&
        g?.cash?.id !== a.id &&
        !keep.has(a.id) &&
        (a.archived ||
          loanAccount(a) ||
          debt(a.type) ||
          !(
            a.features40?.cash ??
            [
              "Checking",
              "Savings",
              "HYSA",
              "CD",
              "Cash",
              "Brokerage",
              "Crypto",
              "401(k)",
              "IRA",
              "Roth IRA",
              "HSA",
            ].includes(a.type)
          ))
      )
        continue;
      if (
        mode === "investment" &&
        a.features40 &&
        !a.features40.market &&
        !keep.has(a.id)
      )
        continue;
      if (
        mode === "investment" &&
        (!inv.has(a.id) || a.type === "Credit card") &&
        !keep.has(a.id)
      )
        continue;
      if (g && posting331(s, a.id, mode, include[0]) !== a.id) continue;
      const label = g ? g.a.name : a.name;
      const group =
        a.archived || loanAccount(a)
          ? 4
          : a.type === "Credit card"
            ? 2
            : g || inv.has(a.id)
              ? 3
              : a.type === "Checking"
                ? 0
                : ["Savings", "HYSA", "CD"].includes(a.type)
                  ? 1
                  : 4;
      groups[group][1].push({
        value: a.id,
        label: label + (a.archived ? " · " + v111StatusLabel(a) : ""),
      });
    }
    return groups.filter((g) => g[1].length);
  }
  function v111HideZero() {
    return v111Pref("hideZero");
  }
  function v111Growth(
    s,
    z,
    raw = ledger(s, iso()),
    period = v111Pref("period"),
    until = iso(),
  ) {
    const cutoff =
        period === "year"
          ? String(Number(until.slice(0, 4)) - 1) + "-12-31"
          : "0000-00-00",
      before = ledger(s, cutoff),
      start = lendingView(s, before),
      end = lendingView(s, raw),
      ids = v6Scope(s, z),
      accounts = new Map(
        displayAccounts(s)
          .filter((a) => v6OwnerMatch(a, z))
          .map((a) => [
            a.id,
            money((end.balances[a.id] || 0) - (start.balances[a.id] || 0)),
          ]),
      );
    return {
      period,
      cutoff,
      label: period === "year" ? "YTD" : "Lifetime",
      net: money(ledgerTotal(raw, ids) - ledgerTotal(before, ids)),
      accounts,
    };
  }
  function v113DashboardReturns(
    s,
    rows,
    l,
    inv,
    period = v111Pref("period"),
    until = iso(),
  ) {
    const current = v101AccountGrowth(s, rows, l, inv, until);
    if (period !== "year") return current;
    const cutoff = String(Number(until.slice(0, 4)) - 1) + "-12-31";
    const prior = v101AccountGrowth(
      s,
      rows,
      lendingView(s, ledger(s, cutoff)),
      inv,
      cutoff,
    );
    return new Map(
      [...current].map(([id, value]) => [
        id,
        money(value - (prior.get(id) || 0)),
      ]),
    );
  }
  function v111Status(a) {
    return a.closed === true ? "closed" : a.archived ? "archived" : "active";
  }
  function v111StatusLabel(a) {
    const x = v111Status(a);
    return x[0].toUpperCase() + x.slice(1);
  }
  function v111AccountStatus(s, a, status, closedOn = "", until = iso()) {
    if (!["active", "archived", "closed"].includes(status))
      throw Error("Invalid account status.");
    if (
      status === "closed" &&
      closedOn &&
      (!validPostingDate(closedOn) || closedOn > until)
    )
      throw Error("Enter a valid closing date no later than today.");
    const next = {
      ...a,
      archived: status !== "active",
      closed: status === "closed",
    };
    delete next.closedOn;
    if (status === "closed" && closedOn) next.closedOn = closedOn;
    return next;
  }
  function v111Reconcile(s, a, date, observed, until = iso()) {
    if (
      !validPostingDate(date) ||
      date > until ||
      !Number.isFinite(observed) ||
      (a.reconciledOn && date < a.reconciledOn)
    )
      throw Error(
        "Enter a valid statement date (not earlier than the last reconciliation) and balance.",
      );
    const computed = ledger(s, date).balances[a.id] || 0;
    if (Math.abs(computed - observed) > 0.005)
      throw Error(
        "Statement balance differs from recorded balance (" +
          usd(computed) +
          "). No reconciliation saved.",
      );
    return F6.recordStatement(
      a,
      date,
      money(observed),
      new Date().toISOString(),
    );
  }
  function orderedAccounts22(s, ids) {
    const byId = new Map(managed294(s).map((a) => [a.id, a]));
    if (
      ids.length !== byId.size ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !byId.has(id))
    )
      throw Error("Account list changed. Reopen account order.");
    let i = 0;
    return {
      ...s,
      accounts: s.accounts.map((a) =>
        !byId.has(a.id) ? a : byId.get(ids[i++]),
      ),
    };
  }
  function accountOverlap23(holdings, accounts) {
    const buckets = new Map(
      accounts.map((a) => [a.id, { a, total: 0, values: new Map() }]),
    );
    for (const h of holdings) {
      const b = buckets.get(h.account);
      if (!b || !(h.value > 0) || !h.symbol) continue;
      b.total += h.value;
      b.values.set(h.symbol, (b.values.get(h.symbol) || 0) + h.value);
    }
    const rows = [...buckets.values()].filter((x) => x.total > 0),
      pairs = [];
    for (const [i, a] of rows.entries())
      for (const b of rows.slice(i + 1)) {
        const shared = [];
        for (const [symbol, v] of a.values)
          if (b.values.has(symbol))
            shared.push({
              symbol,
              weight: Math.min(v / a.total, b.values.get(symbol) / b.total),
            });
        shared.sort((x, y) => y.weight - x.weight);
        pairs.push({
          a: a.a,
          b: b.a,
          shared,
          weight: shared.reduce((n, x) => n + x.weight, 0),
        });
      }
    return pairs.sort((x, y) => y.weight - x.weight);
  }
  function yield23(earned, exposure, days) {
    if (
      !Number.isInteger(days) ||
      days < 30 ||
      !(exposure > 0) ||
      !Number.isFinite(exposure) ||
      !Number.isFinite(earned) ||
      earned <= -exposure
    )
      return null;
    const rate = Math.expm1(365 * Math.log1p(earned / exposure));
    return Number.isFinite(rate)
      ? { earned, average: exposure / days, days, rate }
      : null;
  }
  function savingsYield23(s, a, today = iso()) {
    return axis80Memo(s, ["yield23", a.id, today], () => {
      const end = dayShift(today.slice(0, 7) + "-01", -1),
        month = new Date(today.slice(0, 7) + "-01T00:00:00Z");
      month.setUTCMonth(month.getUTCMonth() - 3);
      const from = month.toISOString().slice(0, 10),
        dates = [];
      for (let d = from; d <= end; d = dayShift(d, 1)) dates.push(d);
      const earnings = savings191(s, a, end).series;
      if (!earnings.some((x) => x.date >= from)) return null;
      const earned = money(
        earnings.at(-1).value -
          (earnings.filter((x) => x.date < from).at(-1)?.value || 0),
      );
      // Use prior close so interest credits start compounding on the following day.
      const balances = axis96LedgerSeries(
        s,
        dates.map((d) => dayShift(d, -1)),
      ).map((x) => x.cash[a.id]);
      // Interest received before any measured principal cannot be attributed to this window.
      const firstFunded = balances.findIndex((x) => x > 0);
      if (
        firstFunded < 0 ||
        balances.some((x) => !Number.isFinite(x) || x < 0) ||
        ledger(s, end).cash[a.id] < 0 ||
        earnings.some((x) => x.date >= from && x.date < dates[firstFunded])
      )
        return null;
      const q = yield23(
        earned,
        balances.reduce((sum, x) => sum + x, 0),
        balances.filter((v) => v > 0).length,
      );
      return q && { ...q, from, end };
    });
  }
  return {
    accountBalanceHistory,
    loanDisplayTitle,
    managed294,
    mergeAccounts,
    coinbaseName31,
    groups29,
    scope29,
    grouped29,
    totals29,
    provisional29,
    history295,
    lendingAccounts,
    displayAccounts,
    lendingView,
    lendingPerformanceRows,
    portfolioAccounts,
    accountInvestmentSummary,
    accountGainHistory,
    portfolioScope,
    accountCaption84,
    v105AccountGroups,
    v111HideZero,
    v111Growth,
    v113DashboardReturns,
    v111Status,
    v111StatusLabel,
    v111AccountStatus,
    v111Reconcile,
    orderedAccounts22,
    accountOverlap23,
    yield23,
    savingsYield23,
  };
};
