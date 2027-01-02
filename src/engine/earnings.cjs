"use strict";
module.exports = function createEarnings({
  accountOwner,
  active54,
  axis80Memo,
  axis81TargetAssets,
  debt,
  derived341,
  earning67,
  evidence19,
  groups29,
  isYield40,
  iso,
  ledger,
  lend183,
  lendingAccounts,
  lendingSymbol,
  loanAccount,
  money,
  owned40,
  payout67,
  post40,
  posting331,
  productSymbol40,
  products40,
  receiptDate,
  v102Kinds,
  v102Parent,
  v105AccountGroups,
  v106SourceGroups,
  v107EarningSub,
  v6OwnerMatch,
  v82MetaIndex,
  v90Activity,
  v90Hierarchy,
  v90Record,
  validPostingDate,
  validate,
}) {
  function validatePayouts67(s) {
    const groups = new Map();
    for (const t of s.transactions)
      if (
        t.linkedEventId &&
        ["payout", "withholding", "charge"].includes(t.earningsEventRole)
      )
        groups.set(t.linkedEventId, []);
    if (!groups.size) return;
    for (const t of s.transactions) groups.get(t.linkedEventId)?.push(t);
    for (const rows of groups.values()) {
      const income = rows.find((t) => t.earningsEventRole === "income");
      const linked = rows.filter((t) =>
        ["payout", "withholding", "charge"].includes(t.earningsEventRole),
      );
      const purchase = rows.find((t) => t.earningsEventRole === "acquisition");
      const used = linked.reduce(
        (n, t) => n + t.amount,
        (purchase?.amount || 0) + (purchase?.fee || 0),
      );
      if (
        !income ||
        !["dividend", "staking"].includes(income.earningsKind) ||
        new Set(rows.map((t) => t.earningsEventRole)).size !== rows.length ||
        money(used) > income.amount ||
        linked.some(
          (t) =>
            t.account !== income.account ||
            t.earningsEventMode !== income.earningsEventMode ||
            !(t.amount > 0) ||
            (t.earningsEventRole === "payout"
              ? purchase ||
                t.date < income.date ||
                receiptDate(t) < t.date ||
                t.to === income.account
              : t.date !== income.date),
        )
      )
        throw Error(
          "Keep earnings, transfers and deductions together within the gross payment.",
        );
    }
  }
  function axis62EarningAssets(s, source) {
    if (!source) return [];
    const account = v102Parent(source),
      symbols = new Set(),
      add = (v) => {
        if (!productSymbol40(v) && typeof v === "string" && v.trim())
          symbols.add(v.trim().toUpperCase());
      };
    for (const t of s.transactions || []) {
      if (
        ["buy", "sell", "asset_transfer"].includes(t.type) &&
        (t.account === account ||
          (t.type === "asset_transfer" && t.to === account))
      )
        add(t.symbol);
    }
    for (const h of s.holdings || []) if (h.account === account) add(h.symbol);
    return [...symbols].sort((a, b) => a.localeCompare(b));
  }
  function v106Event(
    s,
    f,
    eventId,
    previousAcquisition = null,
    allowNewToken = false,
  ) {
    const kind = String(f.kind),
      method = String(f.method),
      source = String(f.source),
      date = String(f.date),
      symbol = String(f.sourceAsset || "")
        .trim()
        .toUpperCase(),
      asset = String(f.targetAsset || "")
        .trim()
        .toUpperCase(),
      destination = String(f.destination || ""),
      target = String(f.target || ""),
      purchaseDate =
        method === "reinvest" ? String(f.purchaseDate || date) : date;
    const num = (x) => Number(x),
      amount =
        method === "direct"
          ? money(num(f.units) * num(f.unitPrice))
          : money(num(f.amount)),
      fee = method === "reinvest" ? money(num(f.fee || 0)) : 0,
      units =
        method === "direct"
          ? num(f.units)
          : method === "reinvest"
            ? num(f.buyUnits)
            : 0,
      price =
        method === "direct"
          ? num(f.unitPrice)
          : method === "reinvest"
            ? num(f.buyPrice)
            : 0;
    const allowed = (groups, x) =>
      groups.some((g) => g[1].some((o) => o.value === x));
    if (
      !v102Kinds.has(kind) ||
      !["cash", "direct", "reinvest"].includes(method) ||
      !allowed(v106SourceGroups(s, kind), source)
    )
      throw Error("Select the account generating the earnings.");
    if (
      [
        v102Parent(source),
        ...(method === "direct"
          ? [target]
          : method === "reinvest"
            ? [destination, target]
            : [destination]),
      ].some((a) => !owned40(accountOwner(s.accounts.find((x) => x.id === a))))
    )
      throw Error(
        "Choose source and receiving accounts with an assigned owner.",
      );
    if (
      !validPostingDate(date) ||
      date > iso() ||
      !validPostingDate(purchaseDate) ||
      purchaseDate < date ||
      purchaseDate > iso()
    )
      throw Error("Enter valid earnings and purchase dates.");
    if (!Number.isFinite(amount) || amount <= 0)
      throw Error("Earnings must be at least $0.01 at recorded precision.");
    if (["dividend", "staking"].includes(kind) && !symbol)
      throw Error("Select the asset generating the earnings.");
    if (
      kind !== "lending" &&
      symbol &&
      !axis62EarningAssets(s, source).includes(symbol)
    )
      throw Error("Select a recorded asset belonging to the source account.");
    if (symbol.length > 100 || asset.length > 100)
      throw Error("Asset symbol is too long.");
    // A market-only account can settle its own earnings on its internal cash ledger.
    const ownSettlement =
      ["dividend", "staking"].includes(kind) &&
      destination === posting331(s, source, "funding");
    if (
      method !== "direct" &&
      !ownSettlement &&
      !allowed(
        v105AccountGroups(s, f.external34 ? [destination] : [], "funding"),
        destination,
      )
    )
      throw Error("Select the receiving cash account.");
    if (
      method !== "cash" &&
      (!allowed(v105AccountGroups(s, [], "investment"), target) ||
        !asset ||
        !Number.isFinite(units) ||
        units <= 0 ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isFinite(fee) ||
        fee < 0)
    )
      throw Error(
        "Enter a valid acquisition account, asset, units, price and fee.",
      );
    if (
      method !== "cash" &&
      !axis81TargetAssets(s, target, previousAcquisition).includes(asset) &&
      !(
        allowNewToken &&
        kind === "lending" &&
        asset !== lendingSymbol &&
        /^[A-Z0-9][A-Z0-9._-]{0,29}$/.test(asset)
      )
    )
      throw Error(
        "Select a recorded asset in the receiving investment account. Use Buy to add a new asset.",
      );
    const cost = method === "cash" ? 0 : money(units * price);
    if (method !== "cash" && cost <= 0)
      throw Error("Acquisition value must be at least $0.01.");
    if (method === "reinvest" && money(cost + fee) > amount)
      throw Error(
        "Reinvestment including fees exceeds the earnings. Use a separate purchase for extra contributions.",
      );
    const note = String(f.note || "")
        .trim()
        .slice(0, 380),
      records = [],
      meta = {
        linkedEventId: eventId,
        earningsEventMode:
          kind === "interest" && method === "cash" && f.compound
            ? "reinvest"
            : method,
      },
      srcAsset = kind === "lending" ? lendingSymbol : symbol;
    const income = {
      ...meta,
      earningsEventRole: "income",
      id: eventId + ":income",
      date,
      type: "income",
      account: method === "direct" ? target : destination,
      amount,
      category: "Investments",
      note:
        note ||
        "Investment earnings · " + kind + (srcAsset ? " · " + srcAsset : ""),
      earningsSourceAccount: source,
      earningsKind: kind,
      earningsAttribution: "explicit",
      ...(srcAsset ? { earningsSourceAsset: srcAsset } : {}),
    };
    records.push([
      income,
      {
        type: "Income",
        category: "Investments",
        subcategory: v107EarningSub(s, kind),
      },
    ]);
    if (method === "reinvest" && destination !== target)
      records.push([
        {
          ...meta,
          earningsEventRole: "funding",
          id: eventId + ":funding",
          date: purchaseDate,
          type: "transfer",
          account: destination,
          to: target,
          amount: money(cost + fee),
          category: "Internal transfers",
          note: "Reinvestment funding · " + asset,
        },
        {
          type: "Other Movement",
          category: "Internal Transfer",
          subcategory: "Between Accounts",
        },
      ]);
    if (method !== "cash")
      records.push([
        {
          ...meta,
          earningsEventRole: "acquisition",
          id: eventId + ":acquisition",
          date: purchaseDate,
          type: "buy",
          account: target,
          symbol: asset,
          units,
          price,
          fee,
          amount: cost,
          category: "Investment purchases",
          note:
            method === "direct"
              ? "In-kind earnings acquisition · " + asset
              : "Reinvested earnings · " + asset,
        },
        { type: "Other Movement", category: "Investments", subcategory: "Buy" },
      ]);
    if (
      records.some(([t]) =>
        s.transactions.some(
          (x) => x.id === t.id || x.linkedEventId === eventId,
        ),
      )
    )
      throw Error("This earnings event already exists.");
    let next = s;
    for (const [t, a] of records) {
      next = { ...next, transactions: [...next.transactions, t] };
      if (v90Hierarchy(next)) next = v90Record(next, t, a, null);
    }
    if (kind === "lending" && next.classificationMetadata && f.rewardSource) {
      const m = next.classificationMetadata,
        usd = method === "direct" ? String(units * price) : String(f.amount);
      next = {
        ...next,
        classificationMetadata: {
          ...m,
          records: m.records.map((r) =>
            r.transaction_id === income.id
              ? { ...r, lending19: { kind: f.rewardSource, usd, date, amount } }
              : r,
          ),
        },
      };
    }
    const prior = f.vault34,
      acq = records.find(([t]) => t.earningsEventRole === "acquisition")?.[0];
    if (prior && acq?.symbol === lendingSymbol && next.classificationMetadata) {
      const same =
        prior.account === acq.account &&
        prior.date === acq.date &&
        prior.amount === acq.amount &&
        prior.units === acq.units &&
        prior.price === acq.price;
      const m = next.classificationMetadata;
      next = {
        ...next,
        classificationMetadata: {
          ...m,
          records: m.records.map((r) =>
            r.transaction_id !== acq.id
              ? r
              : {
                  ...r,
                  provisional_quantity_or_proceeds: prior.estimated,
                  ...(same && prior.basis
                    ? { classification_basis: prior.basis }
                    : {}),
                  ...(same && prior.deposit
                    ? { lending19: prior.deposit }
                    : {}),
                },
          ),
        },
      };
    }
    validate(next);
    ledger(next);
    return {
      next,
      records: records.map(([t]) => t),
      amount,
      cost,
      fee,
      leftover:
        method === "reinvest"
          ? money(amount - cost - fee)
          : method === "cash"
            ? amount
            : 0,
    };
  }
  function v106EventRows(s, event) {
    return s.transactions.filter((t) => t.linkedEventId === event);
  }
  function v106EventDraft(s, event) {
    const rows = v106EventRows(s, event),
      i = rows.find((t) => t.earningsEventRole === "income"),
      b = rows.find((t) => t.earningsEventRole === "acquisition");
    if (!i || i.earningsEventMode === "historical")
      throw Error(
        "Historical linked receipts cannot be rebuilt automatically.",
      );
    const vault = b?.symbol === lendingSymbol,
      meta = vault ? v82MetaIndex(s).get(b.id) : null;
    const group =
      i.earningsKind === "lending" &&
      groups29(s).find((g) => g.v?.id === i.earningsSourceAccount);
    const internal =
      group &&
      (i.earningsEventMode === "direct"
        ? i.account === group.a.id
        : i.account === (group.cash || group.a).id) &&
      (!b || b.account === group.a.id);
    const full =
      !vault ||
      (i.earningsEventMode === "reinvest" &&
        b.date === i.date &&
        b.amount === i.amount &&
        !b.fee);
    return {
      external34: !!(i.earningsKind === "lending" && (!internal || !full)),
      shares: vault && !meta?.provisional_quantity_or_proceeds ? b.units : "",
      vault34: vault
        ? {
            estimated: !!meta?.provisional_quantity_or_proceeds,
            basis: meta?.classification_basis,
            deposit: meta?.lending19,
            amount: b.amount,
            date: b.date,
            units: b.units,
            price: b.price,
            account: b.account,
          }
        : null,
      rewardSource: evidence19(s, i)?.kind || "",
      kind: i.earningsKind,
      method: i.earningsEventMode,
      source: i.earningsSourceAccount,
      sourceAsset: i.earningsSourceAsset || "",
      date: i.date,
      destination: i.account,
      target: b?.account || "",
      targetAsset: b?.symbol || "",
      units: b?.units || "",
      unitPrice: b?.price || "",
      amount: evidence19(s, i)?.usd || i.amount,
      buyUnits: b?.units || "",
      buyPrice: b?.price || "",
      fee: b?.fee || 0,
      purchaseDate: b?.date || i.date,
      note: i.note,
    };
  }
  function reward332(s, z, eventId, previous = null) {
    const g = groups29(s).find((x) => x.v && x.v.id === z.source);
    if (!g || g.a.archived || g.a.closed || g.v.archived || g.v.closed)
      throw Error("Choose an active lending account.");
    const destination = (g.cash || g.a).id;
    const targetAsset =
      z.targetAsset === ":other"
        ? String(z.ticker || "")
            .trim()
            .toUpperCase()
        : z.targetAsset;
    const fields = {
      ...z,
      kind: "lending",
      rewardSource: z.rewardSource ?? "claim",
      destination,
      target: g.a.id,
      targetAsset,
    };
    const old = z.vault34;
    if (
      old &&
      previous &&
      z.method === "reinvest" &&
      targetAsset === lendingSymbol &&
      old.account === g.a.id &&
      old.date === z.date &&
      Number(z.amount) === Number(old.amount) &&
      (old.estimated ? !z.shares : Number(z.shares) === old.units)
    ) {
      return v106Event(
        s,
        {
          ...fields,
          buyUnits: old.units,
          buyPrice: old.price,
          fee: 0,
          purchaseDate: old.date,
        },
        eventId,
        previous,
      );
    }
    if (z.method === "reinvest" && z.targetAsset === lendingSymbol)
      return lend183(s, fields, eventId);
    if (
      z.method !== "cash" &&
      z.targetAsset === ":other" &&
      !/^[A-Z0-9][A-Z0-9._-]{0,29}$/.test(targetAsset)
    )
      throw Error("Enter a valid asset symbol.");
    if (
      z.method !== "cash" &&
      (!targetAsset || targetAsset.toUpperCase() === lendingSymbol)
    )
      throw Error("Choose a destination asset.");
    return v106Event(s, fields, eventId, previous, true);
  }
  function earningKinds40(s, event = false) {
    const kinds = [
      ["dividend", "Dividend"],
      ["staking", "Staking"],
      ["lending", "Lending"],
      ["interest", "Interest"],
    ];
    if (event || !s.household40?.simple) return kinds;
    return kinds.filter(([kind]) =>
      kind === "lending"
        ? lendingAccounts(s).some((a) => !a.closed && !a.archived) ||
          products40(s).some((p) => !p.account.closed && !p.account.archived)
        : v106SourceGroups(s, kind).length > 0,
    );
  }
  function lendingSources412(s, scope = {}) {
    const byAccount = new Map();
    const add = (a, route) => {
      if (
        !a ||
        a.archived ||
        a.closed ||
        loanAccount(a) ||
        debt(a.type) ||
        !owned40(accountOwner(a)) ||
        !v6OwnerMatch(a, scope)
      )
        return;
      if (!byAccount.has(a.id))
        byAccount.set(a.id, { id: a.id, name: a.name, account: a, routes: [] });
      byAccount.get(a.id).routes.push(route);
    };
    for (const g of groups29(s))
      if (g.v && !g.v.closed && !g.v.archived)
        add(g.a, { id: g.v.id, name: "USDC Lending", vault: true });
    for (const p of products40(s)) add(p.account, p);
    return [...byAccount.values()];
  }
  function sources412(s, kind, scope = {}) {
    if (kind === "lending") return lendingSources412(s, scope);
    const eligible = new Set(
      v106SourceGroups(s, kind).flatMap(([, options]) =>
        options.map((o) => o.value),
      ),
    );
    return s.accounts
      .filter(
        (a) =>
          eligible.has(a.id) &&
          !a.closed &&
          !a.archived &&
          owned40(accountOwner(a)) &&
          v6OwnerMatch(a, scope),
      )
      .map((a) => ({
        id: a.id,
        name: groups29(s).find((g) => g.cash?.id === a.id)?.a.name || a.name,
        account: a,
        routes: [],
      }));
  }
  function assets412(s, row, date) {
    if (
      !row ||
      row.account.features40?.market === false ||
      !validPostingDate(date)
    )
      return [];
    return derived341(s, ["earnings-assets", row.id, date], () =>
      axis62EarningAssets(
        { ...s, transactions: s.transactions.filter((t) => t.date <= date) },
        row.id,
      ).filter((symbol) => !isYield40(symbol) && symbol !== "CASH"),
    );
  }
  function source412(rows, source = "", product = "") {
    const row =
      rows.find(
        (x) =>
          x.id === source ||
          x.routes.some((p) => p.id === source || p.id === product),
      ) || (!source && !product && rows.length === 1 ? rows[0] : null);
    const p =
      row?.routes.find((x) => x.id === product || x.id === source) ||
      (row?.routes.length === 1 ? row.routes[0] : null);
    return {
      source: row?.id || "",
      product: p?.id || "",
      receive:
        p?.receive === "product"
          ? "product"
          : ["asset", "reinvest"].includes(p?.receive)
            ? "asset"
            : "cash",
      sourceAsset: "",
      targetAsset: "",
      buyUnits: "",
      shares: "",
    };
  }
  function destinations67(s, source, scope = {}) {
    const settlement = posting331(s, source, "funding");
    const allowed = new Set(
      v105AccountGroups(s, [], "funding", settlement).flatMap(([, opts]) =>
        opts.map((x) => x.value),
      ),
    );
    return s.accounts.filter(
      (a) =>
        a.id !== source &&
        a.id !== settlement &&
        allowed.has(a.id) &&
        active54(a) &&
        v6OwnerMatch(a, scope),
    );
  }
  function expensePath67(s, role, selection) {
    const h = v90Hierarchy(s)?.Expense;
    if (!h)
      return {
        type: "Expense",
        category: role === "withholding" ? "Taxes & Fees" : "Financial Fees",
        subcategory: "",
      };
    const paths = Object.entries(h).flatMap(([category, subs]) =>
      subs.map((subcategory) => ({ type: "Expense", category, subcategory })),
    );
    const test = role === "withholding" ? /tax|withhold/i : /fee|commission/i;
    return (
      paths.find(
        (a) => JSON.stringify([a.category, a.subcategory]) === selection,
      ) ||
      paths.find((a) => test.test(a.subcategory)) ||
      paths.find(
        (a) =>
          test.test(a.category) &&
          !(/fee/i.test(a.subcategory) && role === "withholding"),
      ) ||
      paths.find((a) => a.category === "Other" && a.subcategory === "General")
    );
  }
  function append67(s, event, key, z, plan) {
    const { settlement, sent, arrival, used, tax, fee, leftover } = plan;
    let next = event.next;
    const records = event.records.slice();
    function add(role, t, a) {
      const item = {
        ...t,
        id: key + ":" + role,
        account: settlement,
        linkedEventId: key,
        earningsEventMode: records[0].earningsEventMode,
        earningsEventRole: role,
      };
      if (next.transactions.some((x) => x.id === item.id))
        throw Error("This payment already exists.");
      next = { ...next, transactions: [...next.transactions, item] };
      if (v90Hierarchy(s)) next = v90Record(next, item, a, null);
      records.push(item);
    }
    for (const [role, value, label] of [
      ["withholding", tax, "Tax withheld"],
      ["charge", fee, "Investment fee"],
    ]) {
      if (!value) continue;
      const a = expensePath67(s, role, z[role + "Path"]);
      if (
        !a ||
        (z[role + "Path"] &&
          v90Hierarchy(s) &&
          JSON.stringify([a.category, a.subcategory]) !== z[role + "Path"])
      )
        throw Error(
          "Choose an expense category for " + label.toLowerCase() + ".",
        );
      add(
        role,
        {
          type: "expense",
          category: a.category,
          date: z.date,
          amount: value,
          note: label + " · " + z.sourceAsset,
        },
        a,
      );
    }
    if (z.receive === "transfer")
      add(
        "payout",
        {
          type: "transfer",
          date: sent,
          to: z.moveTo,
          ...(sent === arrival ? {} : { destinationDate: arrival }),
          amount: used,
          category: "Internal transfers",
          note:
            (z.kind === "staking" ? "Staking" : "Dividend") +
            " transfer · " +
            z.sourceAsset,
        },
        {
          type: "Other Movement",
          category: "Internal Transfer",
          subcategory: "Between Accounts",
        },
      );
    if (records.length !== event.records.length) validate(next);
    return { ...event, next, records, leftover };
  }
  function method67(s, z, scope = {}) {
    if (!earning67(z.kind) || !z.sourceAsset || !z.source) return null;
    const history = axis80Memo(s, ["receiptMethods67"], () => {
      const byAsset = new Map(),
        payouts = new Map();
      for (const t of s.transactions) {
        if (!t.linkedEventId) continue;
        if (t.earningsEventRole === "payout") payouts.set(t.linkedEventId, t);
        if (
          t.type !== "income" ||
          !earning67(t.earningsKind) ||
          !["cash", "reinvest"].includes(t.earningsEventMode)
        )
          continue;
        const k = JSON.stringify([
          t.earningsSourceAccount,
          t.earningsSourceAsset,
          t.earningsKind,
        ]);
        if (!byAsset.has(k)) byAsset.set(k, []);
        byAsset.get(k).push(t);
      }
      for (const list of byAsset.values())
        list.reverse().sort((a, b) => b.date.localeCompare(a.date));
      return { byAsset, payouts };
    });
    const last = history.byAsset
      .get(JSON.stringify([z.source, z.sourceAsset, z.kind]))
      ?.find((t) => t.date <= z.date);
    if (!last) return null;
    const move = history.payouts.get(last.linkedEventId);
    const dest =
      move && destinations67(s, z.source, scope).find((a) => a.id === move.to);
    if (move && !dest) return null;
    const receive = dest ? "transfer" : last.earningsEventMode;
    return {
      receive,
      moveTo: dest?.id || "",
      label: dest
        ? "Transfer to " + dest.name
        : receive === "cash"
          ? "Cash"
          : "Reinvest",
    };
  }
  function earnings412(s, z, key, scope = {}, previous = null) {
    const { kind, source, date, receive } = z,
      lending = kind === "lending",
      amount = money(Number(z.amount));
    const row = sources412(s, kind, scope).find((a) => a.id === source),
      product = row?.routes.find((p) => p.id === z.product);
    if (!row || (lending && !product))
      throw Error("Choose an active account and its lending product.");
    if (
      !(
        lending
          ? ["cash", "asset", "product"]
          : earning67(kind)
            ? ["cash", "reinvest", "transfer"]
            : ["cash", "reinvest"]
      ).includes(receive)
    )
      throw Error("Choose a receiving method.");
    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !validPostingDate(date) ||
      date > iso()
    )
      throw Error("Enter a positive amount and a valid earnings date.");
    if (s.transactions.some((t) => t.linkedEventId === key))
      throw Error("This earnings event already exists.");
    if (!["dividend", "staking", "interest", "lending"].includes(kind))
      throw Error("Choose an earnings type.");
    const sourceAsset = lending || kind === "interest" ? "" : z.sourceAsset;
    const buy =
      receive === "asset" || (receive === "reinvest" && kind !== "interest");
    const symbol = buy ? (lending ? z.targetAsset : sourceAsset) : "";
    if (
      (buy || ["dividend", "staking"].includes(kind)) &&
      !assets412(s, row, date).includes(symbol || sourceAsset)
    )
      throw Error(
        "Choose an asset recorded in this account by the earnings date.",
      );
    const units = Number(z.buyUnits);
    if (buy && (!Number.isFinite(units) || units <= 0))
      throw Error("Enter the number of units received.");
    if (lending && !product.vault) {
      const next = post40(
        s,
        product.id,
        {
          op: "reward",
          date,
          amount,
          note: z.note,
          receive: buy ? "reinvest" : receive,
          ticker: symbol,
          units: buy ? units : z.shares,
        },
        key,
      );
      return { next, records: v106EventRows(next, key), amount };
    }
    const plan = earning67(kind) ? payout67(s, z, scope) : null;
    const fields = {
      kind,
      date,
      amount: z.amount,
      note: z.note,
      sourceAsset,
      source: lending ? product.id : source,
      destination: posting331(s, source, "funding"),
      target: source,
      targetAsset: receive === "product" ? lendingSymbol : symbol,
      method: buy || receive === "product" ? "reinvest" : "cash",
      buyUnits: buy ? units : 0,
      buyPrice: buy ? (plan ? plan.used : amount) / units : 0,
      purchaseDate: date,
      fee: 0,
    };
    if (lending)
      return reward332(
        s,
        {
          ...fields,
          shares: z.shares,
          rewardSource: z.rewardSource || "",
          vault34: z.vault34,
        },
        key,
        previous,
      );
    // Account interest compounds in cash. A second posting would double the balance.
    const event = v106Event(
      s,
      { ...fields, compound: kind === "interest" && receive === "reinvest" },
      key,
      previous,
    );
    return plan ? append67(s, event, key, z, plan) : event;
  }
  function draft412(s, event) {
    const rows = v106EventRows(s, event),
      i = rows.find((t) => t.earningsEventRole === "income"),
      b = rows.find((t) => t.earningsEventRole === "acquisition");
    if (
      !i ||
      !["cash", "reinvest"].includes(i.earningsEventMode) ||
      (b &&
        (b.fee ||
          b.date !== i.date ||
          (b.amount !== i.amount && !earning67(i.earningsKind))))
    )
      return null;
    const leg = (k) => rows.find((t) => t.earningsEventRole === k),
      move = leg("payout"),
      tax = leg("withholding"),
      fee = leg("charge");
    const path = (t) => {
      if (!t) return "";
      const a = v90Activity(s, t);
      return JSON.stringify([a.category, a.subcategory]);
    };
    const net = money(i.amount - (tax?.amount || 0) - (fee?.amount || 0)),
      used = move?.amount ?? b?.amount;
    const kind = i.earningsKind,
      lending = kind === "lending",
      source = v102Parent(i.earningsSourceAccount);
    const product = lending ? i.product40 || i.earningsSourceAccount : "";
    // Keep original cross-account, partial, deferred and direct receipts editable
    // through their original editor. Never silently relocate a historical posting.
    if (
      i.account !== (i.product40 ? source : posting331(s, source, "funding")) ||
      (b && b.account !== source) ||
      (kind === "interest" && (i.earningsSourceAsset || b)) ||
      (!lending && b && b.symbol !== i.earningsSourceAsset)
    )
      return null;
    const row = sources412(s, kind).find((r) => r.id === source),
      route = row?.routes.find((p) => p.id === product);
    if (!row || (lending && !route)) return null;
    const lend = lending && b && b.symbol === (i.product40 || lendingSymbol);
    const receive = lend
      ? "product"
      : lending && b
        ? "asset"
        : i.earningsEventMode;
    if (
      b &&
      !lend &&
      !assets412(
        {
          ...s,
          transactions: s.transactions.filter((t) => t.linkedEventId !== event),
        },
        row,
        i.date,
      ).includes(b.symbol)
    )
      return null;
    const legacy = route?.vault ? v106EventDraft(s, event) : null;
    return {
      kind,
      source,
      product,
      receive: move ? "transfer" : receive,
      date: i.date,
      amount: legacy?.amount ?? i.amount,
      note: i.note,
      ...(earning67(kind)
        ? {
            moveTo: move?.to || "",
            sent: move?.date || "",
            arrival: move ? receiptDate(move) : "",
            portion: used && used !== net ? used : "",
            withheld: tax?.amount || "",
            charge: fee?.amount || "",
            withholdingPath: path(tax),
            chargePath: path(fee),
          }
        : {}),
      sourceAsset: lending ? "" : i.earningsSourceAsset || "",
      targetAsset: receive === "asset" ? b.symbol : "",
      buyUnits: b && !lend ? b.units : "",
      shares: legacy?.shares ?? (lend ? b.units : ""),
      rewardSource: legacy?.rewardSource,
      vault34: legacy?.vault34,
    };
  }
  function v106CanAttribute(s, t) {
    if (!t || t.type !== "income") return false;
    const a = v90Hierarchy(s) ? v90Activity(s, t) : null;
    return !!(
      a &&
      a.type === "Income" &&
      a.category === "Investments" &&
      !a.excluded
    );
  }
  return {
    validatePayouts67,
    axis62EarningAssets,
    v106Event,
    v106EventRows,
    v106EventDraft,
    reward332,
    earningKinds40,
    sources412,
    assets412,
    source412,
    destinations67,
    expensePath67,
    method67,
    earnings412,
    draft412,
    v106CanAttribute,
  };
};
