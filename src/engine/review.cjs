"use strict";
module.exports = function createReview({
  F6,
  accountOwner,
  active54,
  axis121BudgetSummary,
  axis12Periods,
  axis12WealthParts,
  axis14Scope,
  axis20Ordered,
  axis30ReportConsistency,
  axis65MissingClassification,
  axis95TransferMatches,
  axis96LedgerSeries,
  cadence70,
  catName,
  combinedBalances341,
  dayShift,
  days21,
  debt,
  derived341,
  ended78,
  fingerprint,
  id,
  incomeRecords182,
  isRecovery,
  isYield40,
  iso,
  ledger,
  ledgerTotal,
  loanAccount,
  loanIds,
  median70,
  merchant26,
  merchant67,
  money,
  nonOperating,
  owned40,
  planningMap34,
  planningSchedules34,
  receiptDate,
  reviewed,
  scopedTransit,
  usd,
  v107RecordOptions,
  v111QuoteInfo,
  v6Owner,
  v6OwnerMatch,
  v6Rows,
  v6Scope,
  v7Cached,
  v82MetaIndex,
  v89Description,
  v90Activity,
  v90Hierarchy,
  v90LedgerCategory,
  v90Record,
  v90Same,
  v90Valid,
  v92Fingerprint,
  validPostingDate,
  validate,
}) {
  function axis15ReviewRows(s, z) {
    const loans = loanIds(s),
      names = new Map(s.accounts.map((a) => [a.id, a])),
      meta = v82MetaIndex(s);
    return v6Rows(s, z)
      .filter(
        (t) =>
          t.date <= iso() &&
          ["income", "expense"].includes(t.type) &&
          !t.linkedEventId &&
          !t.earningsSourceAccount &&
          !loanAccount(names.get(t.account)),
      )
      .flatMap((t) => {
        const a = v90Activity(s, t, loans),
          r = meta.get(t.id),
          kind = t.type === "income" ? "Income" : "Expense",
          ordinary =
            !a.excluded &&
            a.type === kind &&
            a.category !== "Investments" &&
            !isRecovery(t.category) &&
            !nonOperating.has(t.category) &&
            !r?.linked_purchase_id &&
            !r?.v7_0_bookkeeping_allocation,
          valid = v90Valid(s, a);
        if (!ordinary) return [];
        return [
          {
            id: t.id,
            account: t.account,
            kind: t.type,
            date: t.date,
            name: v89Description(t),
            amount: t.amount,
            classification: {
              type: a.type,
              category: a.category,
              subcategory: a.subcategory,
            },
            trusted: valid && !!r && !reviewed(t),
            review: !valid,
          },
        ];
      });
  }
  function axis15Suggestions(s, z) {
    return v90Hierarchy(s)
      ? window.AxisAutomation.classify(axis15ReviewRows(s, z))
      : [];
  }
  function axis15Apply(s, z, suggestion) {
    const current = axis15Suggestions(s, z).find(
        (r) =>
          r.id === suggestion.id &&
          v90Same(r.classification, suggestion.classification),
      ),
      old = s.transactions.find((t) => t.id === suggestion.id);
    if (!current || !old)
      throw Error(
        "Suggestion is no longer applicable. Review the current transaction.",
      );
    const a = current.classification,
      t = { ...old, category: a.category },
      next = v90Record(
        {
          ...s,
          transactions: s.transactions.map((x) => (x.id === t.id ? t : x)),
        },
        t,
        a,
        old,
      );
    validate(next);
    return next;
  }
  function duplicateGroups54(s, z = {}) {
    return v7Cached(s, "duplicates54-" + v6Owner(z), () => {
      const tx = v6Rows(s, z).filter(
          (t) => t.type !== "price" && t.date <= iso(),
        ),
        byId = new Map(tx.map((t) => [t.id, t]));
      const rows = tx
        .filter(
          (t) =>
            ["income", "expense", "transfer"].includes(t.type) &&
            !t.linkedEventId &&
            !t.earningsSourceAccount,
        )
        .map((t) => ({
          id: t.id,
          account: t.account,
          to: t.to,
          kind: t.type,
          date: t.date,
          received: t.type === "transfer" ? receiptDate(t) : "",
          name: v89Description(t),
          amount: t.amount,
        }));
      const groups = window.AxisAutomation.duplicates(rows).map((g) =>
        g.map((x) => byId.get(x.id)),
      );
      const membership = new Map();
      for (const g of groups) for (const t of g) membership.set(t.id, g);
      for (const g of F6.duplicates(tx)) {
        const covered = membership.get(g[0].id);
        if (!covered || !g.every((t) => membership.get(t.id) === covered))
          groups.push(g);
      }
      const known = new Set(s.duplicateReviews54 || []),
        pending = [],
        reviewed = [],
        meta = v82MetaIndex(s);
      for (const group of groups.sort((a, b) =>
        b[0].date.localeCompare(a[0].date),
      )) {
        const records = group.map((t) => meta.get(t.id)).filter(Boolean);
        const key = v92Fingerprint({
          transactions: group,
          classification_metadata: { records },
        });
        (known.has(key) ? reviewed : pending).push({ key, group });
      }
      return { pending, reviewed };
    });
  }
  function axis15Duplicates(s, z) {
    return duplicateGroups54(s, z).pending.map((x) => x.group);
  }
  function changeDuplicate54(s, key, accept) {
    const { pending, reviewed } = duplicateGroups54(s);
    if (!(accept ? pending : reviewed).some((r) => r.key === key))
      throw Error("This group changed. Review the current records.");
    const keys = reviewed.filter((r) => r.key !== key).map((r) => r.key);
    if (accept) keys.push(key);
    return { ...s, duplicateReviews54: keys.sort() };
  }
  function axis15StatementLedger(s, account, today = iso()) {
    // Apply the cutoff to the selected account's posting date, including early receipts.
    const entries = s.transactions.flatMap((t) => {
      let amount,
        date = t.date;
      if (t.type === "transfer") {
        if (t.account === account) amount = -t.amount;
        else if (t.to === account) {
          amount = t.amount;
          date = receiptDate(t);
        } else return [];
      } else if (
        t.account === account &&
        ["income", "expense"].includes(t.type)
      )
        amount = (t.type === "income" ? 1 : -1) * t.amount;
      else return [];
      return date <= today
        ? [{ id: t.id, date, amount, name: v89Description(t) || t.category }]
        : [];
    });
    const meta = v82MetaIndex(s),
      by = new Map(entries.map((t) => [t.id, t])),
      groups = new Map();
    for (const t of entries) {
      const parent = meta.get(t.id)?.split_from_transaction_id;
      if (parent && by.has(parent)) {
        if (!groups.has(parent)) groups.set(parent, []);
        groups.get(parent).push(t);
      }
    }
    const consumed = new Set(),
      merged = new Map();
    for (const [parent, children] of groups) {
      const root = by.get(parent);
      if (
        root.amount < 0 &&
        children.every(
          (x) =>
            x.amount < 0 &&
            x.date === root.date &&
            x.name === root.name &&
            !groups.has(x.id),
        )
      ) {
        children.forEach((x) => consumed.add(x.id));
        merged.set(parent, {
          ...root,
          amount: money(
            root.amount + children.reduce((n, x) => n + x.amount, 0),
          ),
          matchName: root.name,
          name: root.name + " · split purchase",
        });
      }
    }
    return entries
      .filter((t) => !consumed.has(t.id))
      .map((t) => merged.get(t.id) || t);
  }
  function axis78ReimbursementRows(s) {
    if (!v90Hierarchy(s)) return [];
    const owners = new Map(s.accounts.map((a) => [a.id, accountOwner(a)])),
      metadata = v82MetaIndex(s),
      out = [];
    for (const t of s.transactions) {
      if (!["income", "expense"].includes(t.type)) continue;
      const c = v90Activity(s, t),
        m = metadata.get(t.id),
        owner = owners.get(t.account);
      if (c.category === "Reimbursements" && m?.linked_purchase_id) {
        out.push({
          id: t.id,
          kind: "reimbursement",
          direction: t.type,
          date: t.date,
          amount: t.amount,
          owner,
          category: c.subcategory,
          subcategory: m?.reimbursed_expense_subcategory || "",
          link: m.linked_purchase_id,
        });
        continue;
      }
      if (c.excluded || !owner || owner === "Unassigned") continue;
      if (c.type === "Expense" && t.type === "expense" && v90Valid(s, c))
        out.push({
          id: t.id,
          kind: "expense",
          date: t.date,
          amount: t.amount,
          owner,
          category: c.category,
          subcategory: c.subcategory,
        });
      else if (c.category === "Reimbursements" && v90Valid(s, c))
        out.push({
          id: t.id,
          kind: "reimbursement",
          direction: t.type,
          date: t.date,
          amount: t.amount,
          owner,
          category: c.subcategory,
          subcategory: m?.reimbursed_expense_subcategory || "",
          link: m?.linked_purchase_id || "",
        });
    }
    return out;
  }
  function axis78LinkReimbursement(
    s,
    reimbursementId,
    purchaseId,
    asOf = iso(),
  ) {
    const row = window.AxisActivityAudit.matches(
      axis78ReimbursementRows(s),
      asOf,
    ).find((r) => r.id === reimbursementId);
    if (!row?.candidates.some((p) => p.id === purchaseId))
      throw Error(
        "Reimbursement suggestion is no longer applicable. Review again.",
      );
    const t = s.transactions.find((t) => t.id === reimbursementId),
      a = v90Activity(s, t);
    const next = v107RecordOptions(s, t, a, { linked_purchase_id: purchaseId });
    validate(next);
    return next;
  }
  function axis20Audit(s, asOf = iso()) {
    const tx = s.transactions,
      accounts = s.accounts,
      ids = new Set(accounts.map((a) => a.id)),
      txIds = new Set(tx.map((t) => t.id)),
      metadata = s.classificationMetadata,
      records = metadata?.records || [],
      metaIds = new Set(records.map((r) => r.transaction_id)),
      loans = loanIds(s),
      hierarchy = v90Hierarchy(s),
      owners = accounts.filter((a) => !owned40(accountOwner(a))).length;
    let unclassified = 0,
      bookkeeping = 0,
      invalidRefs = 0,
      future = 0;
    for (const t of tx) {
      if (!ids.has(t.account) || (t.to && !ids.has(t.to))) invalidRefs++;
      if (t.date > asOf) future++;
      if (t.type !== "price" && hierarchy) {
        const a = v90Activity(s, t, loans);
        if (a.excluded) bookkeeping++;
        if (axis65MissingClassification(s, t, a)) unclassified++;
      }
    }
    const missing = metadata ? tx.filter((t) => !metaIds.has(t.id)).length : 0,
      orphan = records.filter((r) => !txIds.has(r.transaction_id)).length,
      duplicateMeta = records.length - metaIds.size,
      duplicates = tx.length - txIds.size,
      accountDuplicates = accounts.length - ids.size,
      invalidSchedules = (s.cashFlowSchedules || []).filter(
        (r) =>
          !r.paused &&
          (!accounts.some(
            (a) => a.id === r.account && !a.archived && !a.closed,
          ) ||
            (r.kind === "transfer" &&
              !accounts.some(
                (a) => a.id === r.to && !a.archived && !a.closed,
              ))),
      ).length;
    const l = ledger(s, asOf),
      physical = money(Object.values(l.balances).reduce((n, v) => n + v, 0)),
      clearing = scopedTransit(l),
      total = ledgerTotal(l),
      residual = money(total - physical - clearing);
    const clean = { ...s };
    delete clean.lastImport;
    delete clean._folioSync;
    delete clean._folioMarket;
    // AES-GCM adds 16 bytes and base64 expands the ciphertext. Conservative envelope overhead.
    const plainBytes = new TextEncoder().encode(
        JSON.stringify(clean),
      ).byteLength,
      estimatedBytes = Math.ceil((plainBytes + 16) / 3) * 4 + 512,
      limit = 25 * 1024 * 1024;
    return {
      records: tx.length,
      activities: tx.filter((t) => t.type !== "price").length,
      prices: tx.filter((t) => t.type === "price").length,
      accounts: accounts.length,
      owners,
      unclassified,
      hierarchy: !!hierarchy,
      missing,
      orphan,
      duplicateMeta,
      duplicates,
      accountDuplicates,
      invalidRefs,
      invalidSchedules,
      future,
      bookkeeping,
      residual,
      plainBytes,
      estimatedBytes,
      limit,
      ratio: estimatedBytes / limit,
    };
  }
  function axis31Validation(s, asOf = iso()) {
    const rows = s.transactions.filter(
        (t) => t.type !== "price" && t.date <= asOf,
      ),
      ownerMap = new Map(
        s.accounts.map((a) => [a.id, accountOwner(a) || "Unassigned"]),
      ),
      years = new Map(),
      owners = new Map(),
      add = (m, k, t) => {
        if (!m.has(k)) m.set(k, []);
        m.get(k).push(t);
      },
      first = rows.reduce((d, t) => (t.date < d ? t.date : d), asOf);
    for (const t of rows) {
      add(years, t.date.slice(0, 4), t);
      add(owners, ownerMap.get(t.account) || "Unassigned", t);
    }
    const total = axis30ReportConsistency(s, {}, asOf, "", rows),
      yearly = [...years]
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([label, r]) => ({
          label,
          ...axis30ReportConsistency(s, {}, asOf, label + "-01-01", r),
        })),
      byOwner = [...owners]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([label, r]) => ({
          label,
          ...axis30ReportConsistency(s, {}, asOf, "", r),
        }));
    const integrity = axis20Audit(s, asOf),
      budget = ["month", "quarter", "365", "ytd"].map((k) => {
        const b = axis121BudgetSummary(s, {}, k, asOf.slice(0, 7), asOf),
          report = axis30ReportConsistency(s, {}, b.to, b.from);
        return {
          label: b.label,
          from: b.from,
          to: b.to,
          residual: money(b.spent - report.netExpense),
          allocationResidual: money(b.spent - b.tracked - b.unlimitedSpending),
          limitResidual: money(b.limit - b.tracked - b.remaining),
        };
      });
    const trend = axis12Periods(s, {}, "year", first, asOf),
      quarters = axis12Periods(s, {}, "quarter", first, asOf),
      wealth = axis12WealthParts(s, first, asOf),
      quarterExpenseResidual = money(
        total.netExpense - quarters.reduce((n, r) => n + r.expense, 0),
      ),
      quarterIncomeResidual = money(
        total.income - quarters.reduce((n, r) => n + r.income, 0),
      ),
      annualResidual = money(
        total.netExpense - trend.reduce((n, r) => n + r.expense, 0),
      ),
      ownerResidual = money(
        total.netExpense - byOwner.reduce((n, r) => n + r.netExpense, 0),
      ),
      ownerIncomeResidual = money(
        total.income - byOwner.reduce((n, r) => n + r.income, 0),
      ),
      annualIncomeResidual = money(
        total.income - trend.reduce((n, r) => n + r.income, 0),
      );
    const checks = [
      ["Account ID duplicates", integrity.accountDuplicates],
      ["Transaction ID duplicates", integrity.duplicates],
      ["Invalid account references", integrity.invalidRefs],
      ["Unassigned / unsupported owners", integrity.owners],
      ["Missing metadata", integrity.hierarchy ? integrity.missing : null],
      ["Orphan metadata", integrity.orphan],
      ["Duplicate metadata", integrity.duplicateMeta],
      [
        "Invalid classifications",
        integrity.hierarchy ? integrity.unclassified : null,
      ],
      ["Unavailable schedule accounts", integrity.invalidSchedules],
      ["Future records", integrity.future],
      ["Ledger clearing residual", integrity.residual],
      ["Annual expense residual", annualResidual],
      ["Annual income residual", annualIncomeResidual],
      ["Quarterly expense residual", quarterExpenseResidual],
      ["Quarterly income residual", quarterIncomeResidual],
      ["Wealth attribution residual", wealth.residual],
      ["Wealth attribution arithmetic", wealth.check],
      ["Owner expense residual", ownerResidual],
      ["Owner income residual", ownerIncomeResidual],
      ["Summary category residual", total.categoryResidual],
      ["Summary vs detailed expense", total.detailResidual],
      [
        "Annual periods with report differences",
        total.details === null
          ? null
          : yearly.filter(
              (r) =>
                Math.abs(r.detailResidual) > 0.005 ||
                Math.abs(r.categoryResidual) > 0.005,
            ).length,
      ],
      [
        "Owners with report differences",
        total.details === null
          ? null
          : byOwner.filter(
              (r) =>
                Math.abs(r.detailResidual) > 0.005 ||
                Math.abs(r.categoryResidual) > 0.005,
            ).length,
      ],
      ...budget.flatMap((b) => [
        [b.label + " vs summary", b.residual],
        [b.label + " spending allocation", b.allocationResidual],
        [b.label + " remaining arithmetic", b.limitResidual],
      ]),
    ];
    return {
      asOf,
      first,
      count: rows.length,
      checks,
      yearly,
      byOwner,
      budget,
      total,
      integrity,
      review: checks.filter(([, v]) => v !== null && Math.abs(v) > 0.005)
        .length,
      unassessed: checks.filter(([, v]) => v === null).length,
    };
  }
  function axis120CashAccount(a) {
    return (
      !!a &&
      !a.archived &&
      !a.closed &&
      !loanAccount(a) &&
      [
        "Cash",
        "Checking",
        "Savings",
        "HYSA",
        "Digital wallet",
        "Credit card",
        "CD",
      ].includes(a.type)
    );
  }
  function axis120Related(s, t) {
    const m = v82MetaIndex(s),
      r = m.get(t.id);
    return !!(
      t.linkedEventId ||
      t.earningsSourceAccount ||
      t.earningsKind ||
      t.earningsSourceAsset ||
      r?.linked_purchase_id ||
      r?.v7_0_bookkeeping_allocation ||
      (s.classificationMetadata?.records || []).some(
        (x) => x.linked_purchase_id === t.id,
      )
    );
  }
  function axis120Ordinary(s, t) {
    const a = v90Activity(s, t);
    return (
      ["income", "expense"].includes(t.type) &&
      !axis120Related(s, t) &&
      !a.excluded &&
      a.type === (t.type === "expense" ? "Expense" : "Income") &&
      !(a.type === "Income" && a.category === "Investments") &&
      axis120CashAccount(s.accounts.find((x) => x.id === t.account))
    );
  }
  function axis120SplitGroup(s, t) {
    return (
      v82MetaIndex(s).get(t.id)?.split_from_transaction_id ||
      ((s.classificationMetadata?.records || []).some(
        (r) => r.split_from_transaction_id === t.id,
      )
        ? t.id
        : "")
    );
  }
  function axis120Split(s, original, parts, makeId = id) {
    const t = s.transactions.find((x) => x.id === original.id),
      meta = v82MetaIndex(s).get(original.id);
    if (
      !t ||
      fingerprint(t) !== fingerprint(original) ||
      !axis120Ordinary(s, t) ||
      t.type !== "expense" ||
      axis120SplitGroup(s, t) ||
      (String(meta?.reimbursable || "").trim() &&
        !/^(no|false|0|n\/a)$/i.test(String(meta.reimbursable).trim()))
    )
      throw Error(
        "Split only an unlinked ordinary expense that has not already been split or marked reimbursable.",
      );
    if (
      !Array.isArray(parts) ||
      parts.length < 2 ||
      parts.length > 8 ||
      parts.some(
        (p) =>
          !Number.isFinite(p.amount) ||
          p.amount <= 0 ||
          money(p.amount) !== p.amount ||
          !v90Valid(s, {
            type: "Expense",
            category: p.category,
            subcategory: p.subcategory,
          }),
      ) ||
      parts.reduce((n, p) => n + Math.round(p.amount * 100), 0) !==
        Math.round(t.amount * 100)
    )
      throw Error(
        "Use 2–8 positive cent-exact portions that sum to the original amount, with valid expense classifications.",
      );
    const rows = parts.map((p, i) => ({
      ...t,
      id: i ? makeId() : t.id,
      amount: p.amount,
      category: p.category,
    }));
    let next = {
      ...s,
      transactions: s.transactions.flatMap((x) => (x.id === t.id ? rows : [x])),
    };
    for (let i = 0; i < rows.length; i++) {
      const x = rows[i],
        p = parts[i],
        a = {
          type: "Expense",
          category: p.category,
          subcategory: p.subcategory,
        };
      next = v90Record(next, x, a, i ? null : t);
      if (i) {
        const m = next.classificationMetadata;
        next = {
          ...next,
          classificationMetadata: {
            ...m,
            records: m.records.map((r) =>
              r.transaction_id === x.id
                ? {
                    ...r,
                    split_from_transaction_id: t.id,
                    ...Object.fromEntries(
                      [
                        "beneficiary",
                        "frequency",
                        "project",
                        "location",
                        "life_stage",
                        "trip_label",
                      ]
                        .filter((k) => meta?.[k] !== undefined)
                        .map((k) => [k, meta[k]]),
                    ),
                  }
                : r,
            ),
          },
        };
      }
    }
    delete next.lastImport;
    validate(next);
    return next;
  }
  function axis120Bulk(s, ids, action, a, destination) {
    const selected = new Set(ids),
      rows = s.transactions.filter((t) => selected.has(t.id));
    if (
      !rows.length ||
      rows.length !== selected.size ||
      rows.length > 500 ||
      rows.some((t) => !axis120Ordinary(s, t) || axis120SplitGroup(s, t))
    )
      throw Error(
        "Select up to 500 ordinary, unlinked, unsplit cash activities. Edit linked events, transfers and split purchases individually.",
      );
    if (
      action === "category" &&
      (!v90Valid(s, a) ||
        (a.type === "Income" && a.category === "Investments") ||
        rows.some((t) => v90Activity(s, t).type !== a.type))
    )
      throw Error(
        "Select one activity type and a valid ordinary classification.",
      );
    if (
      action === "account" &&
      (!axis120CashAccount(s.accounts.find((x) => x.id === destination)) ||
        rows.some(
          (t) =>
            accountOwner(s.accounts.find((x) => x.id === t.account)) !==
            accountOwner(s.accounts.find((x) => x.id === destination)),
        ))
    )
      throw Error(
        "Bulk moves require an active cash/card account with the same recorded owner.",
      );
    if (!["category", "account"].includes(action))
      throw Error("Unknown bulk action.");
    let next = {
      ...s,
      transactions: s.transactions.map((t) =>
        !selected.has(t.id)
          ? t
          : action === "category"
            ? { ...t, category: a.category }
            : { ...t, account: destination },
      ),
    };
    for (const t of next.transactions.filter((t) => selected.has(t.id))) {
      const old = s.transactions.find((x) => x.id === t.id);
      next = v90Record(
        next,
        t,
        action === "category" ? a : v90Activity(s, old),
        old,
      );
    }
    validate(next);
    return next;
  }
  function axis120Import(
    s,
    account,
    statement,
    chosen,
    makeId = id,
    asOf = iso(),
  ) {
    if (
      !v90Hierarchy(s) ||
      !axis120CashAccount(s.accounts.find((a) => a.id === account))
    )
      throw Error(
        "Select an active cash or credit account with a classification hierarchy.",
      );
    if (
      !Array.isArray(chosen) ||
      !chosen.length ||
      chosen.length > 100 ||
      new Set(chosen.map((x) => x.rowId)).size !== chosen.length
    )
      throw Error("Select 1–100 distinct statement rows.");
    const review = window.AxisAutomation.match(
        statement,
        axis15StatementLedger(s, account),
        3,
      ),
      by = new Map(review.rows.map((x) => [x.row.id, x])),
      seen = new Set(),
      rows = [];
    for (const choice of chosen) {
      const item = by.get(choice.rowId),
        r = item?.row,
        a = choice.classification;
      if (
        !r ||
        item.status !== "unmatched" ||
        !validPostingDate(r.date) ||
        r.date > asOf ||
        !r.name.trim() ||
        !v90Valid(s, a)
      )
        throw Error(
          "Only reviewed unmatched rows with valid classifications can be imported.",
        );
      const type = r.amount < 0 ? "expense" : "income",
        ordinary =
          a.type === (type === "expense" ? "Expense" : "Income") &&
          !(a.type === "Income" && a.category === "Investments"),
        refund =
          a.type === "Other Movement" &&
          a.category === "Reimbursements" &&
          type === "income";
      if (!ordinary && !refund)
        throw Error(
          "Import ordinary income, expenses or incoming reimbursements only. Record internal transfers and investment movements separately.",
        );
      const key = JSON.stringify([
        r.date,
        Math.round(r.amount * 100),
        window.AxisAutomation.norm(r.name),
      ]);
      if (seen.has(key))
        throw Error(
          "Identical selected statement rows require individual review.",
        );
      seen.add(key);
      const t = {
        id: makeId(),
        date: r.date,
        account,
        type,
        amount: money(Math.abs(r.amount)),
        note: r.name,
        category: "",
      };
      t.category = v90LedgerCategory(s, a, type, t, null);
      rows.push({ t, a });
    }
    let next = {
      ...s,
      transactions: [...s.transactions, ...rows.map((x) => x.t)],
    };
    for (const { t, a } of rows) next = v90Record(next, t, a, null);
    delete next.lastImport;
    validate(next);
    return next;
  }
  function axis120Reimbursements(s, z = {}, asOf = iso()) {
    const meta = v82MetaIndex(s),
      scope = v6Scope(s, z),
      rows = axis78ReimbursementRows(s),
      linked = new Map();
    for (const r of rows)
      if (r.kind === "reimbursement" && r.link && r.date <= asOf)
        linked.set(
          r.link,
          money(
            (linked.get(r.link) || 0) +
              (r.direction === "income" ? r.amount : -r.amount),
          ),
        );
    return s.transactions
      .filter(
        (t) =>
          t.date <= asOf &&
          scope.has(t.account) &&
          t.type === "expense" &&
          v90Activity(s, t).type === "Expense" &&
          !v90Activity(s, t).excluded,
      )
      .flatMap((t) => {
        const marker = String(meta.get(t.id)?.reimbursable || "").trim(),
          m = /^Expected USD: (\d+(?:\.\d{1,2})?)$/.exec(marker),
          expected = m
            ? Number(m[1])
            : /^(yes|true|y|1)$/i.test(marker)
              ? t.amount
              : null;
        if (expected === null || expected <= 0) return [];
        const received = linked.get(t.id) || 0,
          remaining = money(expected - received),
          invalid = expected > t.amount || received < 0 || received > t.amount;
        return [
          { t, expected, received, remaining: Math.max(0, remaining), invalid },
        ];
      })
      .sort(
        (a, b) =>
          Number(b.invalid) - Number(a.invalid) ||
          b.remaining - a.remaining ||
          b.t.date.localeCompare(a.t.date),
      );
  }
  function axis120MarkExpected(s, txId, value) {
    const t = s.transactions.find((t) => t.id === txId),
      a = t && v90Activity(s, t);
    if (
      !t ||
      t.type !== "expense" ||
      a.type !== "Expense" ||
      a.excluded ||
      !v90Valid(s, a) ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > t.amount ||
      money(value) !== value
    )
      throw Error(
        "Choose an ordinary expense and an expected amount between zero and the expense total.",
      );
    const next = v107RecordOptions(s, t, a, {
      reimbursable: value ? "Expected USD: " + value.toFixed(2) : "No",
    });
    validate(next);
    return next;
  }
  function axis120SubscriptionHistory(s, z = {}, asOf = iso()) {
    const groups = new Map(),
      from = dayShift(asOf, -365),
      splitIds = new Set(
        (s.classificationMetadata?.records || [])
          .filter((r) => r.split_from_transaction_id)
          .flatMap((r) => [r.transaction_id, r.split_from_transaction_id]),
      );
    for (const r of axis15ReviewRows(s, z)) {
      if (
        r.date < from ||
        r.date > asOf ||
        !r.trusted ||
        r.kind !== "expense" ||
        !r.name.trim() ||
        !/subscription|streaming|software/i.test(
          r.classification.category + " " + r.classification.subcategory,
        ) ||
        splitIds.has(r.id)
      )
        continue;
      const k = JSON.stringify([
        r.account,
        window.AxisAutomation.norm(r.name),
        r.classification.category,
        r.classification.subcategory,
      ]);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    return [...groups.values()]
      .flatMap((list) => {
        list.sort(
          (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
        );
        if (
          list.length < 2 ||
          new Set(list.map((x) => x.date.slice(0, 7))).size !== list.length
        )
          return [];
        const last = list.at(-1),
          prior = list.at(-2),
          delta = money(last.amount - prior.amount);
        return [
          {
            name: last.name,
            account: last.account,
            rows: list,
            latest: last.amount,
            delta,
            percent: prior.amount > 0 ? (100 * delta) / prior.amount : null,
          },
        ];
      })
      .sort(
        (a, b) =>
          Math.abs(b.delta) - Math.abs(a.delta) || a.name.localeCompare(b.name),
      );
  }
  function issues71(s, z, today = iso()) {
    const groups = new Map(),
      ids = loanIds(s),
      meta = v82MetaIndex(s),
      book = ledger(s, today);
    const accounts = new Map(
      s.accounts
        .filter((a) => active54(a) && v6OwnerMatch(a, z))
        .map((a) => [a.id, a]),
    );
    const add = (group, account, detail, t = null, prices = false) => {
      if (!accounts.has(account)) return;
      if (!groups.has(group)) groups.set(group, []);
      groups
        .get(group)
        .push({ account, name: accounts.get(account).name, detail, t, prices });
    };
    for (const h of book.holdings) {
      if (isYield40(h.symbol)) continue;
      const q = v111QuoteInfo(s, h.symbol, today);
      if (q.stale)
        add(
          "Missing or older prices",
          h.account,
          h.symbol +
            " · " +
            (q.date ? "Last observed " + q.date : "No price") +
            " · Update prices",
          null,
          true,
        );
    }
    const cash71 = combinedBalances341(s, book.cash);
    for (const a of accounts.values())
      if (!debt(a.type) && !loanAccount(a) && cash71[a.id] < 0)
        add(
          "Negative cash",
          a.id,
          usd(cash71[a.id]) + " · Check opening cash and transfers",
        );
    const rows = axis20Ordered(s).filter(
        (t) => t.date <= today && accounts.has(t.account),
      ),
      byId = new Map(rows.map((t) => [t.id, t]));
    const seen = new Map(),
      recent = new Map(),
      expenses = new Map(),
      buys = [],
      linked = new Set();
    for (const m of meta.values())
      if (m.linked_purchase_id) linked.add(m.linked_purchase_id);
    for (const r of incomeRecords182(s, z, today)) {
      const t = byId.get(r.id);
      if (!t) continue;
      const label =
        r.date + " · " + (r.symbol || r.kind) + " · " + usd(r.amount);
      if (r.kind === "dividend" && !r.symbol)
        add(
          "Dividends without an asset",
          r.sourceId,
          label + " · Assign the paying asset",
          t,
        );
      const k = JSON.stringify([
        r.sourceId,
        r.kind,
        r.symbol,
        r.date,
        r.amount,
      ]);
      if (seen.has(k))
        add(
          "Possible duplicate earnings",
          r.sourceId,
          label + " · Compare both receipts",
          t,
        );
      else seen.set(k, t);
    }
    const merchant = (t) =>
      merchant67(
        (t.note || "").replace(
          /\b(?:refund|returned|reimbursement|credit|purchase|refund issued)\b/gi,
          " ",
        ),
      );
    const expenseKey = (amount, category) =>
      JSON.stringify([Math.round(amount * 100), category]);
    // Reserve explicit links before attempting one-to-one matches, including same-day receipts.
    for (const t of rows) {
      if (t.type !== "expense" || linked.has(t.id) || !v90Hierarchy(s))
        continue;
      const c = v90Activity(s, t, ids);
      if (c.excluded || c.type !== "Expense") continue;
      const k = expenseKey(t.amount, c.category);
      if (!expenses.has(k)) expenses.set(k, []);
      expenses
        .get(k)
        .push({ date: t.date, name: merchant(t), sub: c.subcategory });
    }
    const matches = new Set(
      axis95TransferMatches(s, today).flatMap((m) => [
        m.out.id,
        ...m.list.map((t) => t.id),
      ]),
    );
    for (const t of rows) {
      if (
        t.type === "buy" &&
        !t.linkedEventId &&
        !linked.has(t.id) &&
        !isYield40(t.symbol)
      )
        buys.push(t);
      if (!["expense", "income"].includes(t.type) || !v90Hierarchy(s)) continue;
      const c = v90Activity(s, t, ids),
        label = t.date + " · " + usd(t.amount) + " · ";
      if (
        c.category === "Internal Transfer" &&
        !t.linkedEventId &&
        !reviewed(t) &&
        !matches.has(t.id) &&
        c.subcategory === "Between Accounts"
      )
        add(
          "Unmatched transfer entries",
          t.account,
          label + "Check the other account",
          t,
        );
      if (c.excluded) continue;
      if (c.category === "Reimbursements" && t.type === "income") {
        const m = meta.get(t.id),
          purchase = byId.get(m?.linked_purchase_id);
        if (!m?.linked_purchase_id) {
          const pool = expenses.get(expenseKey(t.amount, c.subcategory)) || [],
            who = merchant(t);
          const index = pool.findLastIndex(
            (x) =>
              x.date <= t.date &&
              days21(t.date, x.date) <= 90 &&
              who &&
              who === x.name &&
              (!m?.reimbursed_expense_subcategory ||
                m.reimbursed_expense_subcategory === x.sub),
          );
          if (index >= 0) pool.splice(index, 1);
          else
            add(
              "Reimbursements without an exact expense",
              t.account,
              label + "Check the merchant, category or split",
              t,
            );
        } else if (!purchase || purchase.type !== "expense")
          add(
            "Reimbursements without an exact expense",
            t.account,
            label + "Check the linked purchase",
            t,
          );
      }
      const name = merchant26(t.note || "");
      if (!name || !["Expense", "Income"].includes(c.type)) continue;
      const key = JSON.stringify([t.account, t.type, name]),
        prev = recent.get(key),
        path = [c.category, c.subcategory].filter(Boolean).join(" / ");
      if (prev && prev.path !== path && prev.n >= 3)
        add(
          "Classification changes",
          t.account,
          label + name + " · Previously " + prev.path + " · Now " + path,
          t,
        );
      recent.set(key, { path, n: prev?.path === path ? prev.n + 1 : 1 });
    }
    const dates = [...new Set(buys.map((t) => t.date))].sort(),
      balances = new Map();
    axis96LedgerSeries(s, dates).forEach((b, i) =>
      balances.set(dates[i], combinedBalances341(s, b.cash)),
    );
    for (const t of buys)
      if (balances.get(t.date)[t.account] < 0)
        add(
          "Check purchase funding",
          t.account,
          t.date +
            " · " +
            t.symbol +
            " · Cash ended negative. Check deposits and fees",
          t,
        );
    return groups;
  }
  function patterns72(s, z, today = iso()) {
    return derived341(s, ["recurring87", v6Owner(z), today], () =>
      recurring87(s, z, today),
    );
  }
  function recurring87(s, z, today) {
    const scope = new Set(axis14Scope(s, z).map((a) => a.id)),
      map = planningMap34(s),
      accounts = new Map(s.accounts.filter(active54).map((a) => [a.id, a]));
    const key = (r) =>
        JSON.stringify([r.kind, r.account, r.to || "", merchant26(r.name)]),
      groups = new Map(),
      plans = new Map(
        planningSchedules34(s)
          .filter((r) => !ended78(r, today))
          .map((r) => [key(r), r]),
      );
    const ids = loanIds(s),
      out = new Map(),
      linked = new Set(
        [...v82MetaIndex(s).values()]
          .map((m) => m.linked_purchase_id)
          .filter(Boolean),
      );
    for (const t of axis20Ordered(s)) {
      const account = map.get(t.account) || t.account;
      if (
        !scope.has(account) ||
        t.date > today ||
        days21(today, t.date) > 1200 ||
        !(t.amount > 0) ||
        t.linkedEventId ||
        linked.has(t.id)
      )
        continue;
      let name = (t.note || "").trim(),
        kind = t.type,
        amount = t.amount,
        to = "";
      if (kind === "transfer") {
        to = map.get(t.to) || t.to;
        const a = accounts.get(to);
        if (!a || to === account || !v6OwnerMatch(a, z)) continue;
        name =
          (a.type === "Credit card" ? "Payment · " : "Transfer · ") + a.name;
      } else if (kind === "buy" && !isYield40(t.symbol)) {
        name = "Investment · " + t.symbol;
        kind = "expense";
        amount = money(t.amount + (t.fee || 0));
      } else if (["income", "expense"].includes(kind)) {
        const c = v90Hierarchy(s) ? v90Activity(s, t, ids) : null,
          category = c?.category || catName(s, t);
        if (
          c
            ? c.excluded ||
              c.type !== (kind === "expense" ? "Expense" : "Income") ||
              category === "Investments"
            : kind === "income" &&
              (isRecovery(category) ||
                nonOperating.has(category) ||
                reviewed(t))
        )
          continue;
        if (!name)
          name = [c?.subcategory, category].find(
            (x) =>
              x &&
              /salary|payroll|rent\b|insurance|interest|subscription/i.test(x),
          );
      } else continue;
      if (!name || name.length > 100) continue;
      const item = { name, account, amount, kind, to },
        k = key(item);
      if (!groups.has(k)) groups.set(k, new Map());
      const days = groups.get(k);
      days.set(t.date, {
        ...item,
        amount: money((days.get(t.date)?.amount || 0) + amount),
      });
    }
    for (const [k, days] of groups) {
      const cadence = cadence70([...days.keys()]);
      if (!cadence || days21(today, cadence.start) > cadence.days * 1.7)
        continue;
      const list = [...days.values()].slice(-7),
        last = list.at(-1),
        base = money(median70(list.slice(0, -1).map((r) => r.amount)));
      const changed = Math.abs(last.amount - base) >= Math.max(1, base * 0.1),
        saved = plans.get(k);
      if (saved && (!changed || saved.paused)) continue;
      let n = 1;
      while (cadence.date(n) <= today) n++;
      const frequency = ["weekly", "biweekly", "monthly", "yearly"].includes(
        cadence.frequency,
      )
        ? cadence.frequency
        : "once";
      out.set(k, {
        ...last,
        frequency,
        start: cadence.date(n),
        count: list.length,
        pattern: cadence.frequency,
        last: cadence.start,
        saved,
        change: changed
          ? "Latest " + usd(last.amount) + " · Previous median " + usd(base)
          : "",
      });
    }
    return [...out.values()].sort(
      (a, b) =>
        Number(!!b.change) - Number(!!a.change) ||
        a.start.localeCompare(b.start),
    );
  }
  return {
    axis15ReviewRows,
    axis15Suggestions,
    axis15Apply,
    duplicateGroups54,
    axis15Duplicates,
    changeDuplicate54,
    axis15StatementLedger,
    axis78ReimbursementRows,
    axis78LinkReimbursement,
    axis20Audit,
    axis31Validation,
    axis120CashAccount,
    axis120Ordinary,
    axis120SplitGroup,
    axis120Split,
    axis120Bulk,
    axis120Import,
    axis120Reimbursements,
    axis120MarkExpected,
    axis120SubscriptionHistory,
    issues71,
    patterns72,
  };
};
