"use strict";
module.exports = function createRecords({
  catName,
  categoryList,
  fingerprint,
  importPreview,
  isRecovery,
  ledger,
  lendingSymbol,
  loanIds,
  money,
  nonOperating,
  productSymbol40,
  recoveryTarget,
  targetKey26,
  trade,
  types,
  usd,
  v102Fields,
  v102Kinds,
  v102Parent,
  v90Activity,
  v90Hierarchy,
  v92Enabled,
  validPostingDate,
  validate40,
  validatePayouts67,
}) {
  function breakdown(s, ts) {
    const hierarchy = v90Hierarchy(s),
      ids = hierarchy ? loanIds(s) : null;
    const v = {
      income: 0,
      expense: 0,
      reviewIn: 0,
      reviewOut: 0,
      refund: 0,
      reimbursements: 0,
      nonOperatingIn: 0,
      nonOperatingOut: 0,
      investmentSettlement: 0,
      investmentPerformance: 0,
      spent: {},
    };
    for (const t of ts) {
      if (hierarchy) {
        const a = v90Activity(s, t, ids);
        if (a.type === "Income") {
          v.income += t.amount;
          continue;
        }
        if (a.type === "Expense") {
          v.expense += t.amount;
          v.spent[a.category] = (v.spent[a.category] || 0) + t.amount;
          continue;
        }
        if (a.category === "Reimbursements") {
          const x = (t.type === "income" ? 1 : -1) * t.amount;
          v.reimbursements += x;
          v.expense -= x;
          v.spent[a.subcategory] = (v.spent[a.subcategory] || 0) - x;
          continue;
        }
        if (
          a.type === "Other Movement" &&
          ["income", "expense"].includes(t.type)
        ) {
          if (a.category === "Investments")
            v.investmentSettlement += (t.type === "income" ? 1 : -1) * t.amount;
          if (t.type === "income") v.nonOperatingIn += t.amount;
          else v.nonOperatingOut += t.amount;
        }
        continue;
      }
      const c = catName(s, t);
      if (nonOperating.has(c)) {
        if (
          c === "Closed investment purchases" ||
          c === "Closed investment proceeds"
        )
          v.investmentSettlement += (t.type === "income" ? 1 : -1) * t.amount;
        if (c === "Realized investment loss")
          v.investmentPerformance -= t.amount;
        if (t.type === "income") v.nonOperatingIn += t.amount;
        if (t.type === "expense") v.nonOperatingOut += t.amount;
        continue;
      }
      if (t.type === "income") {
        if (isRecovery(c)) {
          v.reimbursements += t.amount;
          v.expense -= t.amount;
          let k = recoveryTarget(c) || "General reimbursement";
          v.spent[k] = (v.spent[k] || 0) - t.amount;
        } else if (c === "Refund / reimbursement - review")
          v.refund += t.amount;
        else if (categoryList(s).find((x) => x.name === c)?.kind === "review")
          v.reviewIn += t.amount;
        else v.income += t.amount;
      }
      if (t.type === "expense") {
        if (categoryList(s).find((x) => x.name === c)?.kind === "review")
          v.reviewOut += t.amount;
        else {
          v.expense += t.amount;
          v.spent[c] = (v.spent[c] || 0) + t.amount;
        }
      }
    }
    return v;
  }
  function validate(s) {
    if (
      s?.duplicateReviews54 !== undefined &&
      (!Array.isArray(s.duplicateReviews54) ||
        s.duplicateReviews54.length > 50000 ||
        new Set(s.duplicateReviews54).size !== s.duplicateReviews54.length ||
        s.duplicateReviews54.some(
          (k) =>
            typeof k !== "string" ||
            !/^\d{1,10}:[a-f0-9]{1,8}:[a-f0-9]{1,8}$/.test(k),
        ))
    )
      throw Error("Invalid duplicate review markers.");
    if (
      s?.accounts?.some?.(
        (a) =>
          a?.cashEligible !== undefined && typeof a.cashEligible !== "boolean",
      )
    )
      throw Error("Invalid cash eligibility.");
    if (s?.activityAudit !== undefined)
      window.AxisActivityAudit.validate(s.activityAudit);
    if (s?.cashFlowSchedules !== undefined)
      window.AxisCashFlow.validate(s.cashFlowSchedules);
    if (
      s?.assetGroups !== undefined &&
      (!Array.isArray(s.assetGroups) ||
        s.assetGroups.length > 100 ||
        s.assetGroups.some(
          (g) =>
            !g ||
            typeof g.id !== "string" ||
            typeof g.name !== "string" ||
            !g.name.trim() ||
            g.name.length > 80 ||
            !Array.isArray(g.symbols) ||
            !g.symbols.length ||
            g.symbols.length > 500 ||
            g.symbols.some(
              (x) => typeof x !== "string" || !x.trim() || x.length > 100,
            ) ||
            new Set(g.symbols).size !== g.symbols.length,
        ) ||
        new Set(s.assetGroups.map((g) => g.id)).size !== s.assetGroups.length)
    )
      throw Error("Invalid asset groups.");
    if (
      s?.rules &&
      (!Array.isArray(s.rules) ||
        s.rules.some(
          (r) =>
            !r ||
            typeof r.id !== "string" ||
            typeof r.match !== "string" ||
            !r.match.trim() ||
            !["income", "expense"].includes(r.kind) ||
            typeof r.category !== "string",
        ))
    )
      throw Error("Invalid categorization rules.");
    if (
      s?.categories &&
      (!Array.isArray(s.categories) ||
        s.categories.some(
          (c) =>
            !c ||
            typeof c.name !== "string" ||
            !c.name.trim() ||
            c.name.length > 100 ||
            !/^#[0-9a-f]{6}$/i.test(c.color) ||
            !["income", "expense", "review"].includes(c.kind),
        ) ||
        new Set(s.categories.map((c) => c.name)).size !== s.categories.length)
    )
      throw Error("Invalid category registry.");
    if (
      !s ||
      s.version !== 2 ||
      ![
        "accounts",
        "transactions",
        "holdings",
        "targets",
        "budgets",
        "goals",
      ].every((k) => Array.isArray(s[k])) ||
      !s.plan
    )
      throw Error("Invalid or unsupported backup.");
    const valid = (x) => typeof x === "number" && Number.isFinite(x),
      str = (x) => typeof x === "string" && x.length <= 500,
      unique = (arr, key) =>
        new Set(arr.map((x) => x[key])).size === arr.length;
    if (
      !unique(s.accounts, "id") ||
      !unique(s.transactions, "id") ||
      !unique(s.holdings, "id") ||
      !unique(s.goals, "id") ||
      new Set(s.targets.map(targetKey26)).size !== s.targets.length ||
      !unique(s.budgets, "category")
    )
      throw Error("Duplicate records in backup.");
    for (const a of s.accounts)
      if (
        !a ||
        !str(a.id) ||
        !str(a.name) ||
        !types.includes(a.type) ||
        !valid(a.opening)
      )
        throw Error("Invalid account.");
    for (const a of s.accounts) {
      if (
        (a.statementName !== undefined &&
          (typeof a.statementName !== "string" ||
            a.statementName.length > 100)) ||
        (a.accountLast4 !== undefined &&
          (typeof a.accountLast4 !== "string" ||
            (a.accountLast4 !== "" && !/^[0-9]{4}$/.test(a.accountLast4))))
      )
        throw Error("Invalid account statement identity.");
      if (
        (a.closed !== undefined && typeof a.closed !== "boolean") ||
        (a.closed === true && !a.archived) ||
        (a.closedOn !== undefined &&
          (!a.closed || !validPostingDate(a.closedOn))) ||
        (a.reconciledOn !== undefined &&
          (!validPostingDate(a.reconciledOn) || !valid(a.reconciledBalance)))
      )
        throw Error("Invalid account lifecycle metadata.");
      if (
        a.reconciliationHistory !== undefined &&
        (!Array.isArray(a.reconciliationHistory) ||
          a.reconciliationHistory.length > 10000 ||
          a.reconciliationHistory.some(
            (r) =>
              !r ||
              !validPostingDate(r.date) ||
              !valid(r.balance) ||
              (r.verifiedAt !== undefined &&
                (typeof r.verifiedAt !== "string" ||
                  !Number.isFinite(Date.parse(r.verifiedAt)))),
          ))
      )
        throw Error("Invalid statement verification history.");
    }
    const ids = new Set(s.accounts.map((a) => a.id));
    for (const t of s.transactions)
      if (
        !t ||
        !str(t.id) ||
        !str(t.note) ||
        !str(t.category) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(t.date) ||
        ![
          "income",
          "expense",
          "transfer",
          "buy",
          "sell",
          "price",
          "asset_transfer",
        ].includes(t.type) ||
        !ids.has(t.account) ||
        !valid(t.amount) ||
        (["price", "asset_transfer"].includes(t.type)
          ? t.amount !== 0
          : t.amount <= 0) ||
        (["transfer", "asset_transfer"].includes(t.type) &&
          (!ids.has(t.to) || t.to === t.account)) ||
        (["buy", "sell", "price", "asset_transfer"].includes(t.type) &&
          (!str(t.symbol) ||
            !t.symbol.trim() ||
            !valid(t.units) ||
            !valid(t.price) ||
            !valid(t.fee) ||
            t.fee < 0 ||
            (t.type === "price"
              ? t.price <= 0 || t.units !== 0
              : t.units <= 0) ||
            (["buy", "sell"].includes(t.type) &&
              (t.price <= 0 ||
                t.amount !== money(t.units * t.price) ||
                (t.type === "sell" && t.fee > t.amount)))))
      )
        throw Error("Invalid transaction.");
    for (const t of s.transactions)
      if (
        v102Fields.some((k) => t[k] !== undefined) &&
        (t.type !== "income" ||
          typeof t.earningsSourceAccount !== "string" ||
          !ids.has(v102Parent(t.earningsSourceAccount)) ||
          !v102Kinds.has(t.earningsKind) ||
          (t.earningsAttribution !== undefined &&
            !["auto-v1", "explicit"].includes(t.earningsAttribution)))
      )
        throw Error("Invalid earnings source metadata.");
    for (const t of s.transactions) {
      if (
        t.earningsSourceAsset !== undefined &&
        (t.type !== "income" ||
          !t.earningsSourceAccount ||
          typeof t.earningsSourceAsset !== "string" ||
          !t.earningsSourceAsset.trim() ||
          t.earningsSourceAsset.length > 100)
      )
        throw Error("Invalid earnings source asset.");
      if (
        t.linkedEventId !== undefined &&
        (typeof t.linkedEventId !== "string" ||
          !t.linkedEventId ||
          t.linkedEventId.length > 500 ||
          ![
            "income",
            "acquisition",
            "funding",
            "payout",
            "withholding",
            "charge",
          ].includes(t.earningsEventRole) ||
          !["cash", "direct", "reinvest", "historical"].includes(
            t.earningsEventMode,
          ) ||
          {
            income: "income",
            acquisition: "buy",
            funding: "transfer",
            payout: "transfer",
            withholding: "expense",
            charge: "expense",
          }[t.earningsEventRole] !== t.type)
      )
        throw Error("Invalid linked earnings record.");
    }
    for (const t of s.transactions)
      if (
        t.destinationDate !== undefined &&
        (t.type !== "transfer" || !validPostingDate(t.destinationDate))
      )
        throw Error("Invalid transfer receipt date.");
    for (const x of s.holdings)
      if (
        !x ||
        !str(x.id) ||
        !str(x.symbol) ||
        ![x.shares, x.price, x.cost].every((v) => valid(v) && v >= 0)
      )
        throw Error("Invalid holding.");
    for (const x of s.targets)
      if (
        (x.account !== undefined && (!str(x.account) || !x.account)) ||
        !str(x.symbol) ||
        !valid(x.weight) ||
        x.weight < 0 ||
        x.weight > 100
      )
        throw Error("Invalid target.");
    for (const x of s.budgets)
      if (!str(x.category) || !valid(x.limit) || x.limit <= 0)
        throw Error("Invalid budget.");
    for (const x of s.goals)
      if (
        !str(x.id) ||
        !str(x.name) ||
        !valid(x.target) ||
        x.target <= 0 ||
        !valid(x.saved) ||
        x.saved < 0
      )
        throw Error("Invalid goal.");
    if (
      !(
        s.plan.initial === null ||
        (valid(s.plan.initial) && s.plan.initial >= 0)
      ) ||
      !valid(s.plan.monthly) ||
      s.plan.monthly < 0 ||
      !valid(s.plan.years) ||
      s.plan.years < 1 ||
      s.plan.years > 60 ||
      !valid(s.plan.rate) ||
      s.plan.rate <= -100 ||
      s.plan.rate > 100 ||
      !valid(s.plan.inflation) ||
      s.plan.inflation <= -100 ||
      s.plan.inflation > 100
    )
      throw Error("Invalid projection settings.");
    validatePayouts67(s);
    validate40(s);
    ledger(s);
    return s;
  }
  function deleteTransactionRecords(s, ids) {
    const removed = new Set(ids);
    if (
      !removed.size ||
      [...removed].some((id) => !s.transactions.some((t) => t.id === id))
    )
      throw Error("Selection changed. Select the records again.");
    const next = {
      ...s,
      transactions: s.transactions.filter((t) => !removed.has(t.id)),
    };
    if (s.classificationMetadata) {
      const m = s.classificationMetadata;
      next.classificationMetadata = {
        ...m,
        records: (m.records || [])
          .filter((r) => !removed.has(r.transaction_id))
          .map((r) =>
            removed.has(r.linked_purchase_id)
              ? {
                  ...r,
                  linked_purchase_id: "",
                  review_note: (
                    (r.review_note || "") + " | Linked transaction deleted."
                  ).trim(),
                }
              : r,
          ),
        ...(Array.isArray(m.pending_financial_record_ids)
          ? {
              pending_financial_record_ids:
                m.pending_financial_record_ids.filter((id) => !removed.has(id)),
            }
          : {}),
        ...(Array.isArray(m.accepted_financial_exceptions)
          ? {
              accepted_financial_exceptions:
                m.accepted_financial_exceptions.filter(
                  (r) => !removed.has(r.transaction_id),
                ),
            }
          : {}),
      };
    }
    delete next.lastImport;
    validate(next);
    return next;
  }
  function balanceCorrectionPreview(s, p) {
    if (
      !Array.isArray(p.originals) ||
      !p.originals.length ||
      !p.addition ||
      !p.metadata ||
      !Number.isFinite(p.expected_balance) ||
      typeof p.as_of !== "string"
    )
      throw Error("Invalid balance correction.");
    const a = s.accounts.find((a) => a.name === p.account),
      names = new Map(s.accounts.map((a) => [a.id, a.name]));
    if (!a) throw Error("Correction account not found.");
    const named = (t) => ({
        ...t,
        account: names.get(t.account),
        ...(t.to ? { to: names.get(t.to) } : {}),
      }),
      orig = new Map(p.originals.map((t) => [t.id, t])),
      current = new Map(s.transactions.map((t) => [t.id, t]));
    if (
      orig.size !== p.originals.length ||
      orig.has(p.addition.id) ||
      p.addition.account !== p.account ||
      p.addition.category !== "Reconciliation adjustment" ||
      !["expense", "income"].includes(p.addition.type) ||
      p.metadata.transaction_id !== p.addition.id ||
      p.addition.date !== p.as_of ||
      p.originals.some((t) => t.account !== p.account || t.type !== "expense")
    )
      throw Error("Invalid correction records.");
    let remove = [];
    for (const [id, t] of orig) {
      const existing = current.get(id);
      if (existing) {
        if (fingerprint(named(existing)) !== fingerprint(t))
          throw Error("Original differs: " + id + ". No changes made.");
        remove.push(id);
      }
    }
    const existing = current.get(p.addition.id);
    if (existing && fingerprint(named(existing)) !== fingerprint(p.addition))
      throw Error("Existing adjustment differs. No changes made.");
    if (!remove.length && existing)
      return { next: s, already: true, count: 0, newAccounts: 0 };
    let next = remove.length ? deleteTransactionRecords(s, remove) : s;
    if (!existing) {
      const result = importPreview(
        { ...next, autoRules: false },
        JSON.stringify([p.addition]),
        true,
      );
      if (result.added.length !== 1)
        throw Error("Adjustment was not added. No changes made.");
      next = { ...result.next };
      if (s.autoRules === undefined) delete next.autoRules;
      else next.autoRules = s.autoRules;
      if (next.classificationMetadata)
        next.classificationMetadata = {
          ...next.classificationMetadata,
          records: [...(next.classificationMetadata.records || []), p.metadata],
        };
    }
    const b = ledger(next, p.as_of).balances[a.id];
    if (money(b) !== money(p.expected_balance))
      throw Error(
        "Corrected balance would be " +
          usd(b) +
          " instead of " +
          usd(p.expected_balance) +
          ". Review newer records before applying. No changes made.",
      );
    const before = ledger(s),
      after = ledger(next);
    for (const k of Object.keys(before.balances))
      if (k !== a.id && before.balances[k] !== after.balances[k])
        throw Error("Other account would change.");
    if (
      JSON.stringify(before.holdings) !== JSON.stringify(after.holdings) ||
      before.realized !== after.realized
    )
      throw Error("Investment records would change.");
    validate(next);
    return {
      next,
      already: false,
      count: remove.length + Number(!existing),
      newAccounts: 0,
      balanceCorrection: true,
      message:
        "Remove " +
        remove.length +
        " duplicate records and " +
        (existing ? "retain" : "add") +
        " the documented " +
        usd(p.addition.amount) +
        " balance-only adjustment? " +
        p.account +
        " balance as of " +
        p.as_of +
        ": " +
        usd(ledger(s, p.as_of).balances[a.id]) +
        " → " +
        usd(b) +
        ". Other accounts and investments are unchanged. This change may synchronize to your other devices.",
    };
  }
  function clearPortfolioData(s) {
    if (
      s.transactions.some(
        (t) => t.product40 && t.type === "buy" && t.symbol !== t.product40,
      )
    )
      throw Error(
        "Review linked lending rewards before clearing market investments.",
      );
    const removed = new Set(
      s.transactions
        .filter(
          (t) =>
            trade(t.type) &&
            !productSymbol40(t.symbol) &&
            (!v92Enabled(s) || t.symbol !== lendingSymbol),
        )
        .map((t) => t.id),
    );
    let next = {
      ...s,
      transactions: s.transactions.filter((t) => !removed.has(t.id)),
      holdings: [],
    };
    if (s.classificationMetadata) {
      const m = s.classificationMetadata;
      next.classificationMetadata = {
        ...m,
        records: (m.records || []).filter(
          (r) => !removed.has(r.transaction_id),
        ),
        ...(Array.isArray(m.pending_financial_record_ids)
          ? {
              pending_financial_record_ids:
                m.pending_financial_record_ids.filter((id) => !removed.has(id)),
            }
          : {}),
      };
    }
    delete next.lastImport;
    validate(next);
    return next;
  }
  return {
    breakdown,
    validate,
    deleteTransactionRecords,
    balanceCorrectionPreview,
    clearPortfolioData,
  };
};
