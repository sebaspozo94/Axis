"use strict";
module.exports = function createLending({
  F7,
  accountOwner,
  axis140FindTransaction,
  axis20Ordered,
  axis80Memo,
  axis87RoutePrefix,
  chronological,
  debt,
  derived341,
  evidence19,
  features40,
  id,
  isYield40,
  iso,
  ledger,
  lendingAccounts,
  lendingSymbol,
  loanAccount,
  money,
  owned40,
  portableExport,
  productSymbol40,
  provisional29,
  receipt19,
  v102Context,
  v102Effective,
  v102LendingPrefix,
  v107EarningSub,
  v82MetaIndex,
  v90Hierarchy,
  v90Record,
  v92Enabled,
  validPostingDate,
  validate,
  yield23,
}) {
  function lending19(s, a, until = iso()) {
    return axis80Memo(s, ["lending19", a.id, until], () => {
      const ctx = v102Context(s),
        parts = { claim: 0, payout: 0, morpho: 0, other: 0 },
        days = new Map();
      let advertised = null,
        adDate = null;
      let deposits = 0,
        withdrawals = 0,
        rewards = 0,
        statement = null,
        unverified = 0;
      for (const t of s.transactions) {
        if (t.date > until) continue;
        const position = t.account === a.parent && t.symbol === lendingSymbol;
        if (!position && t.type !== "income") continue;
        const x = evidence19(s, t),
          item = days.get(t.date) || { flow: 0, paid: 0, units: 0 };
        if (position) {
          if (t.type === "price") {
            const v = v82MetaIndex(s).get(t.id)?.lending19;
            if (
              Number.isFinite(v?.advertised) &&
              (!adDate || t.date >= adDate)
            ) {
              advertised = v.advertised;
              adDate = t.date;
            }
            if (
              v?.kind === "balance" &&
              t.date === v.date &&
              Number.isFinite(v.reported) &&
              (!statement || v.date >= statement.date)
            )
              statement = v;
          } else if (["buy", "sell"].includes(t.type)) {
            const buy = t.type === "buy",
              amount =
                x?.kind === (buy ? "deposit" : "withdrawal")
                  ? +x.usd
                  : t.amount;
            if (buy) deposits += amount + t.fee;
            else withdrawals += amount - t.fee;
            item.flow += (buy ? amount : -amount) + t.fee;
            item.units += buy ? t.units : -t.units;
            if (v82MetaIndex(s).get(t.id)?.provisional_quantity_or_proceeds)
              unverified++;
          } else continue;
          if (
            !provisional29(s, t) &&
            (!item.last || chronological(item.last, t) <= 0)
          )
            item.last = t;
        } else {
          const e = v102Effective(s, t, ctx);
          if (e?.earningsKind !== "lending" || e.earningsSourceAccount !== a.id)
            continue;
          const kind = ["claim", "payout", "morpho"].includes(x?.kind)
            ? x.kind
            : /MORPHO/i.test(t.earningsSourceAsset || t.note)
              ? "morpho"
              : /Coinbase One|Reward Payout/i.test(t.note)
                ? "payout"
                : /claim/i.test(t.note)
                  ? "claim"
                  : "other";
          const paid = receipt19(s, t);
          parts[kind] += paid;
          item.paid += paid;
          rewards += paid;
        }
        days.set(t.date, item);
      }
      const h = ledger(s, until).holdings.find(
        (h) => h.account === a.parent && h.symbol === lendingSymbol,
      );
      const value = h?.value || 0,
        net = deposits - withdrawals,
        base = value - net,
        total = base + rewards;
      let shares = 0,
        rate = 0,
        earned = 0,
        observed = null,
        prior = null,
        exposure = 0,
        funded = 0,
        atMark = null,
        firstFunding = null;
      const series = [...days.keys()].sort().map((date) => {
        const d = days.get(date);
        if (prior && shares > 0 && rate > 0) {
          const span = (Date.parse(date) - Date.parse(prior)) / 86400000;
          exposure += shares * rate * span;
          funded += span;
        }
        prior = date;
        shares += d.units;
        earned += d.paid - d.flow;
        if (d.last) {
          if (!firstFunding && shares > 0) firstFunding = date;
          rate = d.last.price;
          observed = date;
          atMark = yield23(money(earned + shares * rate), exposure, funded);
        }
        return { date, value: money(earned + shares * rate) };
      });
      if (series.length) series.at(-1).value = money(total);
      const earlyReward = series.some(
        (point) => point.date < firstFunding && days.get(point.date).paid > 0,
      );
      const estimate = unverified || earlyReward ? null : atMark;
      return {
        advertised,
        adDate,
        apy: estimate && { ...estimate, from: firstFunding, end: observed },
        parts,
        series,
        statement,
        unverified,
        value,
        shares: h?.shares || 0,
        observed,
        net: money(net),
        deposited: money(deposits),
        withdrawn: money(withdrawals),
        baseEarnings: money(base),
        rewards: money(rewards),
        total: money(total),
      };
    });
  }
  function savings191(s, a, today = iso()) {
    return axis80Memo(s, ["savings191", a.id, today], () => {
      const ctx = v102Context(s),
        days = new Map(),
        months = new Map();
      for (const t of s.transactions) {
        if (t.type !== "income" || t.date > today) continue;
        const e = v102Effective(s, t, ctx);
        if (e?.earningsSourceAccount !== a.id || e.earningsKind !== "interest")
          continue;
        const m = t.date.slice(0, 7);
        days.set(t.date, money((days.get(t.date) || 0) + t.amount));
        months.set(m, money((months.get(m) || 0) + t.amount));
      }
      let total = 0;
      const series = [...days.keys()]
        .sort()
        .map((date) => ({
          date,
          value: (total = money(total + days.get(date))),
        }));
      return {
        total,
        series,
        months: [...months.keys()]
          .sort()
          .reverse()
          .map((m) => [m, months.get(m)]),
      };
    });
  }
  function preview19(s, doc) {
    const { originals, quote } = doc.axis19Migration,
      raw = new Map(doc.transactions.map((t) => [t.id, t])),
      meta = new Map(
        doc.classification_metadata.records.map((m) => [m.transaction_id, m]),
      );
    const old = new Map(originals.map((t) => [t.id, t])),
      named = new Map(portableExport(s).transactions.map((t) => [t.id, t]));
    const conflict = () => {
      throw Error(
        "Lending records changed or this file is incomplete. No changes applied. Reconcile against a fresh export.",
      );
    };
    if (
      !old.size ||
      old.size !== originals.length ||
      raw.size !== doc.transactions.length ||
      old.has(quote)
    )
      conflict();
    const q = raw.get(quote),
      a = lendingAccounts(s).find(
        (a) => s.accounts.find((b) => b.id === a.parent)?.name === q?.account,
      ),
      v = meta.get(quote)?.lending19;
    if (
      !a ||
      !q ||
      typeof quote !== "string" ||
      q.type !== "price" ||
      q.symbol !== lendingSymbol ||
      !validPostingDate(q.date) ||
      q.date > iso() ||
      v?.kind !== "balance" ||
      v.date !== q.date ||
      !Number.isFinite(v.balance) ||
      v.balance <= 0 ||
      !Number.isFinite(v.reported) ||
      q.amount !== 0 ||
      q.units !== 0 ||
      q.fee !== 0 ||
      !(q.price > 0)
    )
      conflict();
    const updated = [],
      added = [],
      changes = new Map(),
      existing = v82MetaIndex(s),
      already = named.has(quote);
    if (already && !F7.equal(named.get(quote), q)) conflict();
    for (const [id, t] of named) {
      if (
        t.date <= q.date &&
        ((t.account === q.account &&
          t.symbol === lendingSymbol &&
          t.type !== "price") ||
          (t.earningsKind === "lending" &&
            t.earningsSourceAccount === v102LendingPrefix + q.account)) &&
        !old.has(id)
      )
        conflict();
      if (
        !already &&
        t.account === q.account &&
        t.symbol === lendingSymbol &&
        t.type === "price" &&
        t.date >= q.date
      )
        conflict();
    }
    const transactions = s.transactions.map((t) => {
      if (!old.has(t.id)) return t;
      const before = old.get(t.id),
        after = raw.get(t.id),
        m = existing.get(t.id),
        x = meta.get(t.id)?.lending19;
      if (
        !after ||
        !m ||
        !x ||
        x.date !== t.date ||
        x.amount !== t.amount ||
        Math.abs(+x.usd - t.amount) > 0.005001 ||
        !(+x.usd >= 0) ||
        !F7.equal(named.get(t.id), already ? after : before)
      )
        conflict();
      let row = t,
        r = { ...m, lending19: x };
      if (t.type === "income") {
        if (
          before.earningsSourceAccount !== v102LendingPrefix + q.account ||
          before.earningsKind !== "lending" ||
          !["general", "claim", "morpho", "payout"].includes(x.kind)
        )
          conflict();
        if (x.kind === "general") {
          row = {
            ...t,
            earningsKind: "interest",
            earningsSourceAccount: t.account,
            earningsAttribution: "explicit",
            earningsSourceAsset: "USDC",
          };
          r = {
            ...r,
            subcategory: "Interest",
            activity_subcategory: "Interest",
          };
        }
      } else {
        if (
          !["buy", "sell"].includes(t.type) ||
          t.account !== a.parent ||
          t.symbol !== lendingSymbol ||
          x.kind !== (t.type === "buy" ? "deposit" : "withdrawal")
        )
          conflict();
        if (before.units !== after.units || before.price !== after.price) {
          if (
            !(after.units > 0 && after.price > 0) ||
            Math.abs(after.units / before.units - 1) > 0.05 ||
            money(after.units * after.price) !== t.amount
          )
            conflict();
          row = {
            ...t,
            units: after.units,
            price: after.price,
            note: after.note,
          };
          r = {
            ...r,
            provisional_quantity_or_proceeds: x.asset === "STEAKUSDC",
            classification_basis: "Coinbase statement " + x.ref,
          };
        }
      }
      if (
        !F7.equal(
          {
            ...row,
            account: before.account,
            ...(row.earningsSourceAccount
              ? {
                  earningsSourceAccount:
                    x.kind === "general"
                      ? before.account
                      : before.earningsSourceAccount,
                }
              : {}),
          },
          after,
        )
      )
        conflict();
      if (already && !F7.equal(m.lending19, x)) conflict();
      if (!already) {
        changes.set(t.id, r);
        if (row !== t) updated.push(row);
      }
      return row;
    });
    if ([...old.keys()].some((id) => !named.has(id))) conflict();
    if (already)
      return {
        next: s,
        skipped: s.transactions,
        updated,
        added,
        newAccounts: [],
        notes: ["Lending evidence already installed."],
      };
    const obs = {
      id: quote,
      account: a.parent,
      type: "price",
      symbol: lendingSymbol,
      units: 0,
      price: q.price,
      date: q.date,
      note: q.note,
      category: "Market price observation",
      amount: 0,
      fee: 0,
    };
    added.push(obs);
    transactions.push(obs);
    const records = s.classificationMetadata.records.map(
      (m) => changes.get(m.transaction_id) || m,
    );
    records.push({
      transaction_id: quote,
      date: q.date,
      source_account: q.account,
      account_owner: accountOwner(a),
      category: obs.category,
      subcategory: "",
      economic_type: "Valuation",
      activity_excluded: true,
      activity_type: null,
      activity_category: null,
      activity_subcategory: null,
      classification_basis: "Coinbase screenshot",
      lending19: v,
    });
    const next = {
      ...s,
      transactions,
      classificationMetadata: { ...s.classificationMetadata, records },
    };
    validate(next);
    if (lending19(next, a, q.date).value !== v.balance) conflict();
    return {
      next,
      added,
      updated,
      skipped: s.transactions.filter((t) => !changes.has(t.id)),
      metadataChanges: changes.size + 1,
      newAccounts: [],
      lending19: true,
      notes: [
        "Lending statement precision, reward sources and a balance observation. No cash added or removed.",
      ],
    };
  }
  function v92LendingSummary(s, a, until = iso()) {
    return lending19(s, a, until);
  }
  function v92LendingMovement(s, a, op, amount, unitsInput, date, recordId) {
    if (
      !["buy", "sell"].includes(op) ||
      !validPostingDate(date) ||
      date > iso() ||
      !Number.isFinite(amount) ||
      money(amount) !== amount ||
      amount <= 0
    )
      throw Error("Enter a valid date and positive USDC amount (to cents).");
    const p = ledger(s, date).holdings.find(
        (h) => h.account === a.parent && h.symbol === lendingSymbol,
      ),
      last = s.transactions
        .filter(
          (t) =>
            t.account === a.parent &&
            t.symbol === lendingSymbol &&
            t.price > 0 &&
            t.date <= date,
        )
        .slice()
        .sort(chronological)
        .at(-1),
      rate = last?.price || 0,
      actual = String(unitsInput ?? "").trim() !== "",
      units = actual ? Number(unitsInput) : rate > 0 ? amount / rate : 0;
    if (!Number.isFinite(units) || units <= 0)
      throw Error(
        "Enter the actual number of vault shares shown in the transaction, or first record a redemption valuation.",
      );
    if (
      op === "sell" &&
      (!p || units > p.shares + Math.max(1e-12, p.shares * 1e-12))
    )
      throw Error(
        "Withdrawal exceeds recorded lending holdings. Supply the exact shares redeemed.",
      );
    const t = {
      id: recordId,
      date,
      type: op,
      account: a.parent,
      amount,
      category: op === "buy" ? "Investment purchases" : "Investment sales",
      note:
        (op === "buy" ? "Lent USDC" : "Withdrew lent USDC") +
        " | USD/USDC assumed 1; " +
        (actual
          ? "Actual vault shares supplied."
          : "PROVISIONAL: Shares estimated from last recorded vault conversion rate."),
      symbol: lendingSymbol,
      units,
      price: amount / units,
      fee: 0,
    };
    let next = v90Record(
      { ...s, transactions: [...s.transactions, t] },
      t,
      {
        type: "Other Movement",
        category: "Internal Transfer",
        subcategory: "Between Accounts",
      },
      null,
    );
    const m = next.classificationMetadata;
    next = {
      ...next,
      classificationMetadata: {
        ...m,
        records: m.records.map((r) =>
          r.transaction_id === t.id
            ? {
                ...r,
                provisional_quantity_or_proceeds: !actual,
                classification_basis:
                  "Manual stablecoin lending transfer; underlying USDC amount",
              }
            : r,
        ),
      },
    };
    validate(next);
    return next;
  }
  function axis87Virtual(s, key) {
    return v92Enabled(s) && lendingAccounts(s).find((a) => a.id === key);
  }
  function axis87IsLending(s, t) {
    return !!(
      t &&
      v92Enabled(s) &&
      t.symbol === lendingSymbol &&
      ["buy", "sell"].includes(t.type) &&
      lendingAccounts(s).some((a) => a.parent === t.account)
    );
  }
  function axis87Route(s, t) {
    if (!axis87IsLending(s, t)) return undefined;
    const r = axis140FindTransaction(
      s,
      t.linkedEventId && t.earningsEventRole === "acquisition"
        ? t.linkedEventId + ":funding"
        : axis87RoutePrefix + t.id,
    );
    return r?.type === "transfer" &&
      (t.type === "buy" ? r.to === t.account : r.account === t.account)
      ? r
      : undefined;
  }
  function axis87RouteTrade(s, t) {
    if (t?.earningsEventRole === "funding" && t.linkedEventId) {
      const pair = axis140FindTransaction(s, t.linkedEventId + ":acquisition");
      return axis87Route(s, pair)?.id === t.id ? pair : undefined;
    }
    if (!t || t.type !== "transfer" || !t.id.startsWith(axis87RoutePrefix))
      return undefined;
    const trade = axis140FindTransaction(
      s,
      t.id.slice(axis87RoutePrefix.length),
    );
    return axis87Route(s, trade)?.id === t.id ? trade : undefined;
  }
  function axis87Draft(s, t) {
    if (!axis87IsLending(s, t)) return t;
    const a = lendingAccounts(s).find((a) => a.parent === t.account),
      r = axis87Route(s, t),
      buy = t.type === "buy";
    return {
      ...t,
      type: "transfer",
      account: buy ? r?.account || a.parent : a.id,
      to: buy ? a.id : r?.to || a.parent,
      date: buy ? r?.date || t.date : t.date,
      destinationDate: buy ? t.date : r?.destinationDate || t.date,
      amount: t.amount,
    };
  }
  function axis87SaveLending(s, f, old, recordId) {
    const from = axis87Virtual(s, f.account),
      to = axis87Virtual(s, f.to),
      vault = from || to,
      buy = !!to,
      other = s.accounts.find((a) => a.id === (buy ? f.account : f.to)),
      date = f.date,
      receipt = f.destinationDate || date,
      amount = Number(f.amount),
      classification = {
        type: "Other Movement",
        category: "Internal Transfer",
        subcategory: "Between Accounts",
      };
    if (
      !vault ||
      (from && to) ||
      !other ||
      other.archived ||
      loanAccount(other) ||
      debt(other.type) ||
      !owned40(accountOwner(other)) ||
      !owned40(accountOwner(vault))
    )
      throw Error(
        "Choose one lending account and an eligible owned cash account.",
      );
    if (
      !validPostingDate(date) ||
      !validPostingDate(receipt) ||
      date > iso() ||
      receipt > iso() ||
      receipt < date
    )
      throw Error(
        "Use valid posting dates, with receipt on or after withdrawal.",
      );
    if (other.id === vault.parent && date !== receipt)
      throw Error(
        "Use the same posting date for a transfer within the Coinbase parent account.",
      );
    if (old && (!axis87IsLending(s, old) || old.linkedEventId || old.fee))
      throw Error(
        "This historical movement has fees or linked earnings and requires individual reconciliation.",
      );
    const route = axis87Route(s, old),
      remove = new Set([old?.id, route?.id].filter(Boolean)),
      base = {
        ...s,
        transactions: s.transactions.filter((t) => !remove.has(t.id)),
        classificationMetadata: {
          ...s.classificationMetadata,
          records: s.classificationMetadata.records.filter(
            (r) => r.transaction_id !== route?.id,
          ),
        },
      },
      tradeDate = buy ? receipt : date;
    const retained =
      old &&
      old.type === (buy ? "buy" : "sell") &&
      old.account === vault.parent &&
      old.date === tradeDate &&
      old.amount === amount;
    const entered = String(f.vault_shares || "").trim(),
      shares = entered || (retained ? String(old.units) : "");
    let next = v92LendingMovement(
      base,
      vault,
      buy ? "buy" : "sell",
      amount,
      shares,
      tradeDate,
      recordId,
    );
    const original = next.transactions.find((t) => t.id === recordId),
      trade = {
        ...original,
        note: String(f.note || "").trim() || original.note,
      };
    // Preserve original vault-share uncertainty when just correcting a destination.
    const provisional = entered
      ? false
      : retained
        ? !!v82MetaIndex(s).get(old.id)?.provisional_quantity_or_proceeds
        : true;
    next = {
      ...next,
      transactions: next.transactions.map((t) =>
        t.id === recordId ? trade : t,
      ),
      classificationMetadata: {
        ...next.classificationMetadata,
        records: next.classificationMetadata.records.map((r) =>
          r.transaction_id === recordId
            ? { ...r, provisional_quantity_or_proceeds: provisional }
            : r,
        ),
      },
    };
    if (other.id !== vault.parent) {
      const cash = {
        id: axis87RoutePrefix + recordId,
        type: "transfer",
        account: buy ? other.id : vault.parent,
        to: buy ? vault.parent : other.id,
        date,
        amount,
        category: "Internal transfers",
        note: "Linked lending cash settlement",
      };
      if (receipt !== date) cash.destinationDate = receipt;
      next = v90Record(
        { ...next, transactions: [...next.transactions, cash] },
        cash,
        classification,
        null,
      );
    }
    validate(next);
    return next;
  }
  function products40(s) {
    return derived341(s, ["products40"], () =>
      s.accounts.flatMap((a) =>
        (a.products40 || []).map((p) => ({ ...p, parent: a.id, account: a })),
      ),
    );
  }
  function validate40(s) {
    const h = s.household40;
    if (h !== undefined) {
      const ms = h?.members;
      if (
        !Array.isArray(ms) ||
        !ms.length ||
        !["individual", "shared"].includes(h.mode) ||
        typeof h.simple !== "boolean" ||
        h.currency !== "USD" ||
        ms.some(
          (m) =>
            !owned40(m?.name) ||
            !owned40(m.id) ||
            m.name !== m.name.trim() ||
            m.name.length > 60,
        ) ||
        new Set(ms.map((m) => m.id)).size !== ms.length ||
        new Set(ms.map((m) => m.name.toLowerCase())).size !== ms.length
      )
        throw Error("Check household names, member IDs and settings.");
    }
    const refs = new Map();
    for (const a of s.accounts) {
      if (
        a.features40 !== undefined &&
        ["cash", "market", "lending", "staking", "interest"].some(
          (k) => typeof a.features40?.[k] !== "boolean",
        )
      )
        throw Error("Invalid account features.");
      if (a.products40 !== undefined && !Array.isArray(a.products40))
        throw Error("Invalid lending products.");
      for (const p of a.products40 || []) {
        if (
          !p ||
          (p.apy != null && (!Number.isFinite(p.apy) || p.apy < 0)) ||
          (p.receive != null &&
            !["cash", "asset", "reinvest", "product"].includes(p.receive)) ||
          !productSymbol40(p.id) ||
          refs.has(p.id) ||
          !p.name?.trim() ||
          !p.provider?.trim() ||
          !p.asset?.trim() ||
          !["balance", "shares", "token"].includes(p.method) ||
          !["available", "locked", "unknown"].includes(p.access) ||
          debt(a.type)
        )
          throw Error("Invalid or duplicate lending product.");
        refs.set(p.id, a.id);
      }
    }
    const events = new Map();
    for (const t of s.transactions) {
      if (productSymbol40(t.symbol) && t.product40 !== t.symbol)
        throw Error("Use the lending product to manage this position.");
      if (!t.product40) continue;
      if (
        !refs.has(t.product40) ||
        refs.get(t.product40) !== t.account ||
        !["income", "buy", "sell", "price"].includes(t.type)
      )
        throw Error("Lending record has no matching product on this account.");
      if (
        t.type === "income" &&
        (!t.linkedEventId ||
          t.earningsKind !== "lending" ||
          t.earningsSourceAccount !== t.account)
      )
        throw Error("Invalid lending reward.");
      if (t.linkedEventId) {
        if (!events.has(t.linkedEventId)) events.set(t.linkedEventId, []);
        events.get(t.linkedEventId).push(t);
      } else if (t.symbol !== t.product40)
        throw Error("Invalid lending transfer.");
    }
    for (const rows of events.values()) {
      const i = rows.find((t) => t.type === "income"),
        b = rows.find((t) => t.type === "buy");
      if (
        !i ||
        rows.length !== (i.earningsEventMode === "cash" ? 1 : 2) ||
        (rows.length === 2 &&
          (!b ||
            b.date !== i.date ||
            b.product40 !== i.product40 ||
            b.amount > i.amount))
      )
        throw Error("Keep linked lending rewards and acquisitions together.");
    }
  }
  function addProduct40(s, account, f, pid) {
    const a = s.accounts.find((x) => x.id === account);
    if (
      !a ||
      a.closed ||
      a.archived ||
      debt(a.type) ||
      loanAccount(a) ||
      !owned40(accountOwner(a))
    )
      throw Error("Choose an active asset account with an owner.");
    const old = pid && a.products40?.find((p) => p.id === pid);
    if (pid && !old) throw Error("Reopen this product.");
    const receive = f.receive || "cash";
    if (!features40(a).market && ["asset", "reinvest"].includes(receive))
      throw Error("Enable market investments to receive an asset.");
    const p = {
      id:
        old?.id || "AXL" + id().replaceAll("-", "").slice(0, 16).toUpperCase(),
      name: f.product.trim(),
      provider: f.provider.trim(),
      asset: old?.asset || f.asset.trim().toUpperCase(),
      method: old?.method || f.method,
      receive,
      access: f.access,
      apy: f.apy === "" ? null : Number(f.apy),
    };
    if (p.apy !== null && (!Number.isFinite(p.apy) || p.apy < 0))
      throw Error("Check the advertised APY.");
    if (
      a.products40?.some(
        (x) => x.id !== pid && x.name.toLowerCase() === p.name.toLowerCase(),
      )
    )
      throw Error("Use a different name on this account.");
    const accounts = s.accounts.map((x) =>
      x !== a
        ? x
        : {
            ...x,
            features40: { ...features40(x), cash: true, lending: true },
            products40: old
              ? x.products40.map((v) => (v.id === pid ? p : v))
              : [...(x.products40 || []), p],
          },
    );
    return validate({ ...s, accounts });
  }
  function balance40(s, p, date = iso()) {
    return derived341(s, ["product", p.id, date], () => {
      const h = ledger(s, date).holdings.find(
        (x) => x.account === p.parent && x.symbol === p.id,
      );
      let net = 0,
        rewards = 0,
        last = "",
        rate = null;
      for (const t of axis20Ordered(s)) {
        if (t.date > date) break;
        if (t.product40 !== p.id) continue;
        if (t.type === "income") rewards += t.amount;
        if (t.symbol === p.id) {
          net +=
            t.type === "buy" ? t.amount : t.type === "sell" ? -t.amount : 0;
          last = t.date;
          rate = t.price;
        }
      }
      const value = h?.value || 0;
      return {
        value,
        units: h?.shares || 0,
        rate,
        last,
        net: money(net),
        rewards: money(rewards),
        change: money(value - net),
        total: money(value - net + rewards),
      };
    });
  }
  function post40(s, pid, f, key = id()) {
    const p = products40(s).find((x) => x.id === pid),
      a = p?.account,
      date = f.date,
      op = f.op;
    if (
      !p ||
      a.closed ||
      a.archived ||
      !owned40(accountOwner(a)) ||
      !validPostingDate(date) ||
      date > iso()
    )
      throw Error("Choose an active product and a valid posting date.");
    const q = balance40(s, p, date),
      amount =
        op === "mark" && p?.method !== "balance" ? +f.amount : money(+f.amount),
      reward = op === "reward",
      mode = f.receive;
    if (
      !["lend", "withdraw", "mark", "reward"].includes(op) ||
      !(amount > 0 && Number.isFinite(amount))
    )
      throw Error("Enter a positive USD value.");
    const common = {
      date,
      product40: pid,
      account: a.id,
      note:
        f.note?.trim() ||
        p.name +
          " · " +
          {
            lend: "Deposit",
            withdraw: "Withdrawal",
            mark: "Valuation",
            reward: "Reward",
          }[op],
    };
    const internal = {
      type: "Other Movement",
      category: "Internal Transfer",
      subcategory: "Between Accounts",
    };
    let next = s;
    function add(t, classification) {
      const row = { ...common, ...t };
      next = { ...next, transactions: [...next.transactions, row] };
      if (v90Hierarchy(next) && classification)
        next = v90Record(next, row, classification, null);
    }
    const linked = reward
      ? {
          linkedEventId: key,
          earningsEventMode:
            mode === "cash" ? "cash" : mode === "asset" ? "direct" : "reinvest",
        }
      : {};
    if (reward) {
      if (!["cash", "asset", "product", "reinvest"].includes(mode))
        throw Error("Choose a receiving method.");
      add(
        {
          ...linked,
          id: key + ":income",
          type: "income",
          amount,
          category: "Investments",
          earningsSourceAccount: a.id,
          earningsKind: "lending",
          earningsAttribution: "explicit",
          earningsSourceAsset: p.name,
          earningsEventRole: "income",
        },
        {
          type: "Income",
          category: "Investments",
          subcategory: v107EarningSub(s, "lending"),
        },
      );
    }
    if (op === "mark") {
      if (!q.units)
        throw Error("Record the deposit before updating its value.");
      add({
        id: key,
        type: "price",
        category: "Market price observation",
        amount: 0,
        fee: 0,
        units: 0,
        symbol: pid,
        price: p.method === "balance" ? amount / q.units : amount,
      });
    } else if (!reward || mode !== "cash") {
      const other = reward && ["asset", "reinvest"].includes(mode),
        symbol = other
          ? String(f.ticker || "")
              .trim()
              .toUpperCase()
          : pid;
      if (
        other &&
        (!features40(a).market ||
          !/^[A-Z0-9][A-Z0-9._-]{0,29}$/.test(symbol) ||
          isYield40(symbol) ||
          symbol === "CASH")
      )
        throw Error("Enable holdings and choose a market asset.");
      const cost =
        other && mode === "reinvest" && f.cost ? money(+f.cost) : amount;
      if (!(cost > 0 && cost <= amount))
        throw Error("Purchase cost must fit within the reward.");
      const units =
        other || p.method !== "balance"
          ? Number(f.units)
          : cost / (q.rate || 1);
      if (!Number.isFinite(units) || units <= 0)
        throw Error("Enter the units received or redeemed.");
      if (
        op === "withdraw" &&
        (units > q.units + 1e-12 ||
          (p.method === "balance" && amount > q.value))
      )
        throw Error("Withdrawal exceeds the recorded balance.");
      add(
        {
          ...linked,
          id: reward ? key + ":acquisition" : key,
          ...(reward ? { earningsEventRole: "acquisition" } : {}),
          type: op === "withdraw" ? "sell" : "buy",
          category:
            op === "withdraw" ? "Investment sales" : "Investment purchases",
          symbol,
          units,
          price: cost / units,
          fee: 0,
          amount: cost,
        },
        other
          ? {
              type: "Other Movement",
              category: "Investments",
              subcategory: "Buy",
            }
          : internal,
      );
    }
    validate(next);
    return next;
  }
  function rewardModes40(a) {
    return [
      { value: "cash", label: "Receive as cash" },
      { value: "product", label: "Reinvest in lending" },
      ...(features40(a).market
        ? [{ value: "asset", label: "Receive as asset" }]
        : []),
    ];
  }
  return {
    lending19,
    savings191,
    preview19,
    v92LendingSummary,
    v92LendingMovement,
    axis87Virtual,
    axis87IsLending,
    axis87Route,
    axis87RouteTrade,
    axis87Draft,
    axis87SaveLending,
    products40,
    validate40,
    addProduct40,
    balance40,
    post40,
    rewardModes40,
  };
};
