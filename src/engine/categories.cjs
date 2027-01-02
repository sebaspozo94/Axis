"use strict";
module.exports = function createCategories({
  F7,
  accountOwner,
  activityDefaults,
  axis63Missing,
  axis65MissingSub,
  axis87IsLending,
  breakdown,
  budgetCategoryMatch,
  budgetKey,
  categoryList,
  expenseGroups,
  groceryAliases,
  groceryName,
  incomeGroups,
  isClassifiedExpense,
  isRecovery,
  legacyCombined,
  lendingSymbol,
  loanAccount,
  loanIds,
  loanLabel,
  money,
  nonOperating,
  oldNames,
  recoveryTarget,
  refinedIncome,
  refundPrefix,
  retiredCategory,
  sourceCategory,
  v82MetaCache,
  v89IsLoan,
  v89QuickMatch,
  v92Enabled,
  validate,
}) {
  function refineBroadCategory(t, c) {
    const refund = t.type === "income" && isRecovery(c),
      base = refund ? recoveryTarget(c) : c,
      raw = t.note || "",
      note = raw.split(" | Original category:")[0];
    let target = base;
    if (t.type === "income" && !refund)
      return c === "Gifts & Family Support received" ? refinedIncome : c;
    if (base === "Gifts & Family Support")
      target = "Gifts & Family Support Given";
    if (groceryAliases.has(base)) target = groceryName;
    if (base === "Transportation") {
      if (
        /\b(?:uber|lyft)\b/i.test(note) &&
        !/\b(?:eats|bike ride)\b/i.test(note)
      )
        target = "Uber / Lyft & Rideshare";
      else if (
        /Original category:\s*Gas\s*(?:\||$)/i.test(raw) ||
        /\b(?:fuel|gasoline|shell(?=\s*\d)|murphy\d+atwal|phillips 66)\b/i.test(
          note,
        )
      )
        target = "Gas & Fuel";
      else target = "Other Transportation";
    }
    return target !== base
      ? refund
        ? "Refund / reimbursement · " + target
        : target
      : c;
  }
  function categoryGroup(name, kind) {
    const groups = kind === "income" ? incomeGroups : expenseGroups;
    return (
      groups.find((g) => g[2].includes(name))?.[0] ||
      groups[groups.length - 1][0]
    );
  }
  function incomeCategoryMatch(s, t, name) {
    if (v90Hierarchy(s)) {
      const a = v90Activity(s, t);
      return a.type === "Income" && (name === undefined || a.category === name);
    }
    const c = catName(s, t);
    return (
      t.type === "income" &&
      !nonOperating.has(c) &&
      !isRecovery(c) &&
      c !== "Refund / reimbursement - review" &&
      categoryList(s).find((x) => x.name === c)?.kind !== "review" &&
      (name === undefined || c === name)
    );
  }
  function groupedCategoryMatch(s, t, name, kind) {
    const c = catName(s, t);
    return kind === "income"
      ? incomeCategoryMatch(s, t) && categoryGroup(c, "income") === name
      : budgetCategoryMatch(
          s,
          t,
          t.type === "income"
            ? recoveryTarget(c) || "General reimbursement"
            : c,
        ) &&
          categoryGroup(
            t.type === "income"
              ? recoveryTarget(c) || "General reimbursement"
              : c,
            "expense",
          ) === name;
  }
  function categoryItems(s, ts, kind, includeEmpty = false) {
    let values = kind === "income" ? {} : breakdown(s, ts).spent;
    if (kind === "income")
      for (const t of ts)
        if (incomeCategoryMatch(s, t)) {
          const c = catName(s, t);
          values[c] = (values[c] || 0) + t.amount;
        }
    const names = [
      ...new Set([
        ...Object.keys(values),
        ...(includeEmpty
          ? categoryList(s)
              .filter((c) => c.kind === "expense" && !c.archived)
              .map((c) => c.name)
          : []),
        ...(includeEmpty
          ? s.budgets
              .map((b) => budgetKey(b.category))
              .filter((k) => !legacyCombined[k])
          : []),
      ]),
    ];
    return names.map((name) => ({
      name,
      value: values[name] || 0,
      color: categoryColor(s, name),
    }));
  }
  function groupCategoryItems(items, kind) {
    return (kind === "income" ? incomeGroups : expenseGroups).map(
      ([name, color]) => {
        const rows = items.filter((x) => categoryGroup(x.name, kind) === name);
        return {
          name,
          color,
          rows,
          value: rows.reduce((v, x) => v + x.value, 0),
        };
      },
    );
  }
  function canonical(t) {
    const c = t.category || "",
      note = t.note || "",
      original = note.match(/Original category: (.*?) \|/)?.[1];
    if (t.type === "expense") {
      if (/\[Unmatched or ambiguous transfer/i.test(note))
        return "Unmatched transfer outflow";
      if (original === "Investments") return "Investment cash outflow - review";
      if (
        original &&
        sourceCategory[original] &&
        (c === "Other" || c === "Housing")
      )
        return sourceCategory[original];
      return oldNames[c] || c || "Other";
    }
    if (t.type === "income") {
      if (c === "Additional Income") {
        if (/interest payment|interest earned/i.test(note)) return "Interest";
        if (/cashback|cash back|reward|new checking/i.test(note))
          return "Rewards";
      }
      if (
        c === "Primary Income" &&
        /stipend|scholarship|fellowship/i.test(note)
      )
        return "Scholarships";
      return oldNames[c] || c || "Other income";
    }
    return c;
  }
  function applyRule(s, t) {
    let r = (s.rules || []).find(
      (r) =>
        r.kind === t.type &&
        (t.note || "")
          .split(" | Original category:")[0]
          .toLowerCase()
          .includes(r.match.toLowerCase()) &&
        categoryList(s).some(
          (c) => c.name === r.category && c.kind === r.kind && !c.archived,
        ),
    );
    return r ? { ...t, category: r.category } : t;
  }
  function resolveCategory(s, c) {
    let seen = new Set();
    while (!seen.has(c)) {
      seen.add(c);
      const next = categoryList(s).find((x) => x.name === c)?.mergedInto;
      if (!next) break;
      c = next;
    }
    return c;
  }
  function catName(s, t) {
    if (t.type !== "income" && t.type !== "expense") return t.category;
    if (v82Hierarchy(s)) return t.category;
    let c = refineBroadCategory(
      t,
      categoryList(s).some((c) => c.name === t.category)
        ? t.category
        : canonical(t),
    );
    if (t.type === "income" && isRecovery(c)) {
      const base = recoveryTarget(c);
      if (base) {
        const target = resolveCategory(s, base);
        if (target !== base) return refundPrefix + target;
      }
    }
    return resolveCategory(s, c);
  }
  function categoryColor(s, name) {
    return categoryList(s).find((c) => c.name === name)?.color || "#94a3b8";
  }
  function categoryOptions(s, kind, current) {
    if (v82Hierarchy(s))
      return [
        ...new Set([
          ...categoryList(s)
            .filter(
              (c) => (c.kind === kind || c.kind === "review") && !c.archived,
            )
            .map((c) => c.name),
          ...(current ? [current] : []),
        ]),
      ];
    return [
      ...new Set([
        ...categoryList(s)
          .filter(
            (c) => (c.kind === kind || c.kind === "review") && !c.archived,
          )
          .map((c) => c.name),
        ...(current ? [current] : []),
      ]),
    ];
  }
  function manageableCategory(c) {
    return (
      !!c &&
      ["expense", "income"].includes(c.kind) &&
      !isRecovery(c.name) &&
      !nonOperating.has(c.name) &&
      !retiredCategory.has(c.name) &&
      !c.mergedInto &&
      !c.deleted
    );
  }
  function v82Hierarchy(s) {
    const h = s?.classificationMetadata?.category_hierarchy;
    return h && h.expense && h.income ? h : null;
  }
  function v82MetaIndex(s) {
    const m = s.classificationMetadata;
    if (!m) return new Map();
    let idx = v82MetaCache.get(m);
    if (!idx) {
      idx = new Map((m.records || []).map((r) => [r.transaction_id, r]));
      v82MetaCache.set(m, idx);
    }
    return idx;
  }
  function v82SubOptions(s, c) {
    const h = v82Hierarchy(s);
    if (!h) return [];
    return (
      (isRecovery(c)
        ? h.expense[recoveryTarget(c)]
        : h.expense[c] || h.income[c]) || []
    );
  }
  function v82Subcategory(s, t) {
    if (!v82Hierarchy(s)) return "";
    const r = v82MetaIndex(s).get(t.id),
      opts = v82SubOptions(s, t.category);
    return r && r.category === t.category && opts.includes(r.subcategory)
      ? r.subcategory
      : "";
  }
  function v82RecordEdit(s, t, sub, old) {
    if (v90Hierarchy(s)) {
      if (t.type === "price") return s;
      const a = v90Activity(s, t),
        r = v82MetaIndex(s).get(t.id);
      if (old && old.category !== t.category) {
        const tmp = {
          ...s,
          classificationMetadata: {
            ...s.classificationMetadata,
            records: s.classificationMetadata.records.filter(
              (x) => x.transaction_id !== t.id,
            ),
          },
        };
        Object.assign(a, v90Activity(tmp, t));
      }
      if (a.category === "Reimbursements") return v90Record(s, t, a, old, sub);
      if (v90Hierarchy(s)[a.type]?.[a.category]?.includes(sub))
        a.subcategory = sub;
      return v90Record(s, t, a, old);
    }
    const m = s.classificationMetadata,
      prev = v82MetaIndex(s).get(t.id),
      opts = v82SubOptions(s, t.category);
    if (sub !== undefined && sub !== "" && !opts.includes(sub))
      throw Error("Choose a valid subcategory.");
    let val = opts.includes(sub)
      ? sub
      : sub === undefined &&
          prev?.category === t.category &&
          opts.includes(prev.subcategory)
        ? prev.subcategory
        : opts.length === 1
          ? opts[0]
          : "";
    if (
      prev &&
      prev.category === t.category &&
      prev.subcategory === val &&
      old &&
      old.date === t.date &&
      old.account === t.account &&
      old.type === t.type
    )
      return s;
    const change = {
      economic_type: prev?.economic_type || "",
      category: prev?.category ?? old?.category ?? "",
      subcategory: prev?.subcategory ?? "",
      date: prev?.date ?? old?.date ?? "",
      source_account: prev?.source_account ?? "",
      changed_at: new Date().toISOString(),
    };
    const record = {
      ...prev,
      transaction_id: t.id,
      date: t.date,
      source_account: s.accounts.find((a) => a.id === t.account)?.name || "",
      account_owner: accountOwner(s.accounts.find((a) => a.id === t.account)),
      category: t.category,
      subcategory: val,
      ...(!prev
        ? {
            classification_basis: "Manual entry",
            economic_type: isRecovery(t.category)
              ? "Reimbursement"
              : t.type === "expense"
                ? "Expense"
                : t.type === "income"
                  ? "Income"
                  : "Financial operation",
          }
        : {}),
      ...((old && old.type !== t.type) ||
      (old && isRecovery(old.category) !== isRecovery(t.category))
        ? {
            economic_type: isRecovery(t.category)
              ? "Reimbursement"
              : t.type === "expense"
                ? "Expense"
                : t.type === "income"
                  ? "Income"
                  : "Financial operation",
          }
        : {}),
      ...(prev ? { local_classification_history: [change] } : {}),
    };
    return {
      ...s,
      classificationMetadata: {
        ...m,
        records: prev
          ? m.records.map((r) => (r.transaction_id === t.id ? record : r))
          : [...(m.records || []), record],
      },
    };
  }
  function v82CheckMigration(s, next, source, doc) {
    if (
      !s.classificationMetadata ||
      !source.category_simplification ||
      s.transactions.length !== next.transactions.length ||
      next.accounts.length !== s.accounts.length
    )
      throw Error(
        "The current vault is not the exact source dataset. Import into a separate empty vault.",
      );
    const before = new Map(s.transactions.map((t) => [t.id, t])),
      oldRecords = v82MetaIndex(s),
      newRecords = new Map(source.records.map((r) => [r.transaction_id, r]));
    if (oldRecords.size !== newRecords.size)
      throw Error("Audit records differ; use a separate empty vault.");
    for (const t of next.transactions) {
      const old = before.get(t.id),
        a = oldRecords.get(t.id),
        b = newRecords.get(t.id);
      if (!old || !F7.equal({ ...old, category: t.category }, t) || !a || !b)
        throw Error(
          "Financial or audit record differs; use a separate empty vault.",
        );
      const { pre_simplification_classification: prior, ...rest } = b;
      if (prior) {
        if (
          prior.category !== a.category ||
          (prior.subcategory ?? null) !== (a.subcategory ?? null)
        )
          throw Error(
            "Existing classification differs; use a separate empty vault.",
          );
        const reverted = { ...rest, category: a.category };
        if (prior.subcategory_field_present)
          reverted.subcategory = a.subcategory;
        else delete reverted.subcategory;
        if (!F7.equal(a, reverted))
          throw Error(
            "Existing audit information differs; use a separate empty vault.",
          );
      } else if (!F7.equal(a, b))
        throw Error(
          "Existing audit information differs; use a separate empty vault.",
        );
    }
    for (const [k, v] of Object.entries(s.classificationMetadata)) {
      if (["records", "expense_categories", "income_categories"].includes(k))
        continue;
      if (!F7.equal(v, source[k]))
        throw Error("Existing audit field differs: " + k);
    }
    for (const a of s.accounts) {
      const incoming = doc.accounts.find((x) => x.name === a.name);
      if (
        !incoming ||
        incoming.opening !== a.opening ||
        incoming.type !== a.type
      )
        throw Error("Account definitions differ; use a separate empty vault.");
    }
  }
  function v82CategoryTotals(s, ts, kind, includeEmpty = false) {
    const h = v82Hierarchy(s);
    if (!h) return [];
    const map = new Map(),
      make = (c) => ({
        name: c,
        color: categoryColor(s, c),
        value: 0,
        rows: [],
        gross: 0,
        recovered: 0,
        sub: new Map(),
      });
    for (const c of Object.keys(h[kind])) map.set(c, make(c));
    for (const t of ts) {
      const c = catName(s, t),
        a = v90Hierarchy(s) ? v90Activity(s, t) : null,
        refund =
          kind === "expense" &&
          (a
            ? a.category === "Reimbursements"
            : t.type === "income" && isRecovery(c));
      if (
        kind === "income"
          ? !incomeCategoryMatch(s, t)
          : !isClassifiedExpense(s, t)
      )
        continue;
      const key = refund
        ? a
          ? a.subcategory
          : recoveryTarget(c) || "General reimbursement"
        : c;
      if (!map.has(key)) map.set(key, make(key));
      const g = map.get(key),
        sub =
          refund && a
            ? v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory || ""
            : v82Subcategory(s, t),
        v = refund ? (t.type === "income" ? -t.amount : t.amount) : t.amount;
      g.value += v;
      if (refund) g.recovered -= v;
      else g.gross += t.amount;
      g.sub.set(sub, (g.sub.get(sub) || 0) + v);
    }
    for (const g of map.values()) {
      g.value = money(g.value);
      g.gross = money(g.gross);
      g.recovered = money(g.recovered);
      g.rows = [...g.sub]
        .map(([key, value]) => ({
          name: key || "Unspecified",
          key,
          value: money(value),
          color: g.color,
        }))
        .sort((a, b) => b.value - a.value);
      delete g.sub;
    }
    return [...map.values()].filter((x) => includeEmpty || x.rows.length);
  }
  function v82Drill(app, kind, range, category, sub = null) {
    app.go("transactions", {
      ...activityDefaults,
      ...range,
      activityCategory: category,
      activitySubcategory: sub,
      activityBudgetNet: kind === "expense",
      activityIncomeDetail: kind === "income",
    });
  }
  function v89Category(s, t, ids = loanIds(s)) {
    if (v90Hierarchy(s)) return v90Activity(s, t, ids).category;
    return v89IsLoan(t, ids) ? "Loans" : catName(s, t);
  }
  function v89Subcategory(s, t, ids = loanIds(s)) {
    if (v90Hierarchy(s)) return v90Activity(s, t, ids).subcategory;
    if (!v89IsLoan(t, ids)) return v82Subcategory(s, t);
    const c = t.category || "";
    if (/^Loan repayment reversal/i.test(c)) return "Repayment reversal";
    if (/^Debt principal repayment|^Principal repayment/i.test(c))
      return "Principal repayment";
    if (/^Loan given/i.test(c)) return "Money lent";
    if (/^Loan received/i.test(c)) return "Money borrowed";
    if (/^Loan repayment received/i.test(c)) return "Repayment received";
    if (/^Loan repayment made/i.test(c)) return "Repayment made";
    const from = s.accounts.find((a) => a.id === t.account),
      to = s.accounts.find((a) => a.id === t.to);
    if (loanAccount(from) && !loanAccount(to))
      return from.name.startsWith("Loan payable")
        ? "Money borrowed"
        : "Repayment received";
    if (loanAccount(to) && !loanAccount(from))
      return to.name.startsWith("Loan payable")
        ? "Repayment made"
        : "Money lent";
    return c || "Other loan activity";
  }
  function v891OrdinaryCategories(s, kind) {
    const h = v82Hierarchy(s);
    return h
      ? Object.keys(h[kind] || {})
      : categoryList(s)
          .filter(
            (c) =>
              c.kind === kind &&
              !c.archived &&
              !c.deleted &&
              !c.mergedInto &&
              !isRecovery(c.name) &&
              !nonOperating.has(c.name),
          )
          .map((c) => c.name);
  }
  function v891EditorOptions(s, type, initial, reimbursement) {
    const h = v82Hierarchy(s);
    if (!h)
      return categoryOptions(
        s,
        type,
        initial.type === type ? initial.category : "",
      ).filter(
        (c) =>
          type !== "income" || (reimbursement ? isRecovery(c) : !isRecovery(c)),
      );
    const opts = reimbursement
      ? Object.keys(h.expense).map((c) => refundPrefix + c)
      : v891OrdinaryCategories(s, type);
    const current =
      initial.id &&
      initial.type === type &&
      (!reimbursement
        ? !isRecovery(initial.category)
        : isRecovery(initial.category)) &&
      s.transactions.some(
        (t) => t.id === initial.id && t.category === initial.category,
      )
        ? initial.category
        : "";
    return [...new Set([...opts, ...(current ? [current] : [])])];
  }
  function v891ActivityCategories(s, quick, ids = loanIds(s)) {
    if (v90Hierarchy(s)) return v90Categories(s, quick);
    if (quick === "income" || quick === "expense")
      return v891OrdinaryCategories(s, quick).sort();
    if (quick === "refund" && v82Hierarchy(s))
      return Object.keys(v82Hierarchy(s).expense)
        .map((c) => refundPrefix + c)
        .sort();
    if (quick === "loan") return ["Loans"];
    return [
      ...new Set(
        s.transactions
          .filter((t) => t.type !== "price" && v89QuickMatch(s, t, quick, ids))
          .map((t) => v89Category(s, t, ids)),
      ),
    ]
      .filter(Boolean)
      .sort();
  }
  function v90Hierarchy(s) {
    return s?.classificationMetadata?.activity_hierarchy || null;
  }
  function v90Valid(s, a) {
    return !!v90Hierarchy(s)?.[a?.type]?.[a?.category]?.includes(
      a?.subcategory,
    );
  }
  function v90Activity(s, t, ids = loanIds(s)) {
    if (t.type === "price")
      return { type: null, category: null, subcategory: null, excluded: true };
    const r = v82MetaIndex(s).get(t.id),
      h = v90Hierarchy(s),
      a = {
        type: r?.activity_type,
        category: r?.activity_category,
        subcategory: r?.activity_subcategory,
      };
    if (
      ((v92Enabled(s) && t.symbol === lendingSymbol) ||
        (t.product40 && t.symbol === t.product40)) &&
      ["buy", "sell"].includes(t.type)
    )
      return {
        type: "Other Movement",
        category: "Internal Transfer",
        subcategory: "Between Accounts",
      };
    if (
      h &&
      (v90Valid(s, a) ||
        (a.subcategory === axis65MissingSub &&
          ["Income", "Expense"].includes(a.type) &&
          Object.hasOwn(h[a.type] || {}, a.category)) ||
        (a.category === axis63Missing &&
          ["Income", "Expense"].includes(a.type)) ||
        (a.type === "Other Movement" &&
          a.category === "Reimbursements" &&
          a.subcategory === axis63Missing))
    )
      return r?.v7_0_bookkeeping_allocation ? { ...a, excluded: true } : a;
    const c = t.category || "",
      make = (type, category, subcategory) => ({ type, category, subcategory });
    if (v89IsLoan(t, ids)) {
      let sub = /reversal/i.test(c)
        ? "Repayment Reversal"
        : /principal|repayment made/i.test(c)
          ? "Repayment Made"
          : /repayment received/i.test(c)
            ? "Repayment Received"
            : /loan received/i.test(c)
              ? "Money Borrowed"
              : /loan given/i.test(c)
                ? "Money Lent"
                : null;
      if (!sub) {
        const from = s.accounts.find((a) => a.id === t.account),
          to = s.accounts.find((a) => a.id === t.to);
        sub = loanAccount(from)
          ? from.name.startsWith("Loan payable")
            ? "Money Borrowed"
            : "Repayment Received"
          : to?.name.startsWith("Loan payable")
            ? "Repayment Made"
            : "Money Lent";
      }
      return make("Other Movement", "Loans", sub);
    }
    if (isRecovery(c))
      return make("Other Movement", "Reimbursements", recoveryTarget(c));
    if (t.type === "buy" || /Closed investment purchases/i.test(c))
      return make("Other Movement", "Investments", "Buy");
    if (t.type === "sell" || /Closed investment proceeds/i.test(c))
      return make("Other Movement", "Investments", "Sell");
    if (/currency conversion/i.test(c))
      return make("Other Movement", "Reconciling", "Currency Conversion");
    if (/reconciliation adjustment/i.test(c))
      return make("Other Movement", "Reconciling", "Reconciliation Adjustment");
    if (/account verification/i.test(c))
      return make(
        "Other Movement",
        "Internal Transfer",
        "Account Verification",
      );
    if (/deposit of own money|deposits of own money/i.test(c))
      return make("Other Movement", "Internal Transfer", "External Money");
    if (
      ["transfer", "asset_transfer"].includes(t.type) ||
      /transfer clearing|rent payment clearing/i.test(c)
    )
      return make("Other Movement", "Internal Transfer", "Between Accounts");
    const type = t.type === "income" ? "Income" : "Expense",
      opts = h?.[type]?.[c] || [];
    return make(
      type,
      c,
      opts.includes(r?.subcategory)
        ? r.subcategory
        : opts.length === 1
          ? opts[0]
          : "",
    );
  }
  function v90Match(s, t, q, ids) {
    const a = v90Activity(s, t, ids);
    return (
      !a.excluded &&
      (!q ||
        (q === "income" && a.type === "Income") ||
        (q === "expense" && a.type === "Expense") ||
        (q === "other" && a.type === "Other Movement") ||
        (q === "loan" && a.category === "Loans") ||
        (q === "refund" && a.category === "Reimbursements"))
    );
  }
  function v90Categories(s, q) {
    const h = v90Hierarchy(s);
    return [
      ...new Set(
        (q === "income"
          ? [h.Income]
          : q === "expense"
            ? [h.Expense]
            : q === "other"
              ? [h["Other Movement"]]
              : q === "loan"
                ? [{ Loans: [] }]
                : q === "refund"
                  ? [{ Reimbursements: [] }]
                  : Object.values(h)
        ).flatMap(Object.keys),
      ),
    ].sort();
  }
  function v90Subs(s, q, c) {
    const h = v90Hierarchy(s);
    return [
      ...new Set(
        (q === "income"
          ? [h.Income]
          : q === "expense"
            ? [h.Expense]
            : q === "other" || q === "loan" || q === "refund"
              ? [h["Other Movement"]]
              : Object.values(h)
        ).flatMap((x) => x[c] || []),
      ),
    ];
  }
  function v107Purpose(a) {
    if (a.type !== "Expense") return "Not applicable";
    const c = a.category,
      u = a.subcategory;
    if (
      ["Rent", "Insurance", "Internet & Phone", "Vehicle Insurance"].includes(u)
    )
      return "Fixed essentials";
    if (
      c === "Groceries & Household Supplies" ||
      [
        "Utilities",
        "Medical & Dental",
        "Gas",
        "Transit",
        "Maintenance & Repairs",
      ].includes(u)
    )
      return "Variable essentials";
    if (["Furniture & Appliances", "Vehicle Purchase"].includes(u))
      return "Exceptional purchases";
    if (c === "Education & Career")
      return "Personal and professional development";
    if (
      c === "Lifestyle" ||
      c === "Travel" ||
      c === "Gifts & Support" ||
      ["Clothing", "Personal Shopping", "Electronics"].includes(u)
    )
      return "Discretionary spending";
    return "Unspecified";
  }
  function v107Owner(s, t) {
    const from = s.accounts.find((x) => x.id === t.account),
      to = s.accounts.find((x) => x.id === t.to);
    return accountOwner(
      loanAccount(from) && to && !loanAccount(to) ? to : from,
    );
  }
  function v107EarningKind(sub) {
    return (
      {
        Interest: "interest",
        Dividends: "dividend",
        Staking: "staking",
        Lending: "lending",
      }[sub] || ""
    );
  }
  function v107EarningSub(s, kind) {
    const name = {
      interest: "Interest",
      dividend: "Dividends",
      staking: "Staking",
      lending: "Lending",
    }[kind];
    return v90Hierarchy(s)?.Income?.Investments?.includes(name)
      ? name
      : kind === "staking" || kind === "lending"
        ? "Rewards"
        : name;
  }
  function v107RecordOptions(s, t, a, f) {
    const m = s.classificationMetadata,
      prev = m.records.find((r) => r.transaction_id === t.id),
      patch = {};
    if (!prev) throw Error("Missing activity classification.");
    if (a.type === "Expense" && Object.hasOwn(f, "spending_purpose")) {
      const p = String(f.spending_purpose || "");
      if (!(m.spending_purposes || ["Unspecified"]).includes(p))
        throw Error("Select a valid spending purpose.");
      patch.spending_purpose = p;
    }
    for (const k of [
      "beneficiary",
      "frequency",
      "project",
      "location",
      "life_stage",
      "reimbursable",
    ])
      if (Object.hasOwn(f, k)) {
        const v = String(f[k] || "").trim();
        if (v.length > 150) throw Error("Optional detail is too long.");
        if (v || Object.hasOwn(prev, k)) patch[k] = v;
      }
    if (
      a.category === "Reimbursements" &&
      Object.hasOwn(f, "linked_purchase_id")
    ) {
      const link = String(f.linked_purchase_id || "").trim();
      if (link && link !== prev.linked_purchase_id) {
        const purchase = s.transactions.find((x) => x.id === link),
          pa = purchase && v90Activity(s, purchase);
        if (
          !purchase ||
          purchase.id === t.id ||
          pa.type !== "Expense" ||
          pa.category !== a.subcategory ||
          purchase.date > t.date
        )
          throw Error("Select an earlier expense in the reimbursed category.");
        if (
          prev.reimbursed_expense_subcategory &&
          pa.subcategory !== prev.reimbursed_expense_subcategory
        )
          throw Error("Linked expense and reimbursement detail must match.");
        patch.reimbursed_expense_subcategory = pa.subcategory;
        patch.subcategory = pa.subcategory;
      }
      patch.linked_purchase_id = link;
    }
    return {
      ...s,
      classificationMetadata: {
        ...m,
        records: m.records.map((r) =>
          r.transaction_id === t.id ? { ...r, ...patch } : r,
        ),
      },
    };
  }
  function v90Record(s, t, a, old, detail) {
    if (
      v92Enabled(s) &&
      t.symbol === lendingSymbol &&
      ["buy", "sell"].includes(t.type)
    )
      a = {
        type: "Other Movement",
        category: "Internal Transfer",
        subcategory: "Between Accounts",
      };
    const m = s.classificationMetadata,
      prev = v82MetaIndex(s).get(t.id);
    if (!v90Valid(s, a))
      throw Error("Choose a valid activity type, category and subcategory.");
    const candidate =
      detail === undefined
        ? prev?.reimbursed_expense_subcategory || ""
        : detail;
    const legacySub =
      a.category === "Reimbursements"
        ? v90Hierarchy(s).Expense[a.subcategory]?.includes(candidate)
          ? candidate
          : ""
        : a.subcategory;
    const history = prev
      ? {
          category: prev.category,
          subcategory: prev.subcategory,
          economic_type: prev.economic_type,
          activity_type: prev.activity_type,
          activity_category: prev.activity_category,
          activity_subcategory: prev.activity_subcategory,
          changed_at: new Date().toISOString(),
        }
      : null;
    const r = {
      ...prev,
      transaction_id: t.id,
      date: t.date,
      source_account: s.accounts.find((x) => x.id === t.account)?.name || "",
      account_owner: v107Owner(s, t),
      spending_purpose:
        prev?.spending_purpose && old && v90Same(a, v90Activity(s, old))
          ? prev.spending_purpose
          : v107Purpose(a),
      category: t.category,
      subcategory: legacySub,
      activity_type: a.type,
      activity_category: a.category,
      activity_subcategory: a.subcategory,
      activity_excluded: false,
      economic_type:
        prev?.economic_type && old && v90Same(a, v90Activity(s, old))
          ? prev.economic_type
          : a.category === "Reimbursements"
            ? "Reimbursement"
            : a.type === "Other Movement"
              ? "Financial operation"
              : a.type,
      ...(!prev ? { classification_basis: "Manual entry" } : {}),
      ...(a.category === "Reimbursements"
        ? { reimbursed_expense_subcategory: legacySub }
        : {}),
      ...(history ? { local_classification_history: [history] } : {}),
    };
    return {
      ...s,
      classificationMetadata: {
        ...m,
        records: prev
          ? m.records.map((x) => (x.transaction_id === t.id ? r : x))
          : [...(m.records || []), r],
      },
    };
  }
  function v90Migration(s, next, mapped, doc, notes) {
    const src = doc.classification_metadata,
      old = s.classificationMetadata;
    if (
      !old ||
      v90Hierarchy(s) ||
      !src?.activity_hierarchy ||
      !src.v6_review_summary ||
      !src.records.every((r) => r.v6_previous_classification)
    )
      return null;
    const fail = () => {
      throw Error(
        "Classification upgrade requires the unchanged source dataset. Local records differ; keep your existing vault and export a backup. No records were overwritten.",
      );
    };
    if (
      s.transactions.length !== mapped.length ||
      s.accounts.length !== doc.accounts.length ||
      old.records.length !== src.records.length ||
      next.accounts.length !== s.accounts.length
    )
      fail();
    if (
      !F7.equal(s.categories, [
        { name: "Home", kind: "expense", color: "#6486b8" },
        { name: "Groceries", kind: "expense", color: "#6aab85" },
        { name: "Lifestyle", kind: "expense", color: "#d5a35a" },
        { name: "Transport", kind: "expense", color: "#8c98b8" },
        { name: "Personal", kind: "expense", color: "#ba83ac" },
        { name: "Travel", kind: "expense", color: "#719daf" },
        { name: "Education & Career", kind: "expense", color: "#8a83bd" },
        { name: "Gifts & Support", kind: "expense", color: "#b69b77" },
        { name: "Taxes & Fees", kind: "expense", color: "#86938f" },
        { name: "Other", kind: "expense", color: "#929292" },
        { name: "Employment", kind: "income", color: "#299e77" },
        { name: "Support", kind: "income", color: "#299e77" },
        { name: "Investments", kind: "income", color: "#299e77" },
        { name: "Cashback & Bonuses", kind: "income", color: "#299e77" },
        { name: "Other Income", kind: "income", color: "#299e77" },
        {
          name: "Refund / reimbursement · Home",
          kind: "income",
          color: "#6486b8",
        },
        {
          name: "Refund / reimbursement · Groceries",
          kind: "income",
          color: "#6aab85",
        },
        {
          name: "Refund / reimbursement · Lifestyle",
          kind: "income",
          color: "#d5a35a",
        },
        {
          name: "Refund / reimbursement · Transport",
          kind: "income",
          color: "#8c98b8",
        },
        {
          name: "Refund / reimbursement · Personal",
          kind: "income",
          color: "#ba83ac",
        },
        {
          name: "Refund / reimbursement · Travel",
          kind: "income",
          color: "#719daf",
        },
        {
          name: "Refund / reimbursement · Education & Career",
          kind: "income",
          color: "#8a83bd",
        },
        {
          name: "Refund / reimbursement · Gifts & Support",
          kind: "income",
          color: "#b69b77",
        },
        {
          name: "Refund / reimbursement · Taxes & Fees",
          kind: "income",
          color: "#86938f",
        },
        {
          name: "Refund / reimbursement · Other",
          kind: "income",
          color: "#929292",
        },
        { name: "Account verification", kind: "review", color: "#94a3b8" },
        {
          name: "Closed investment proceeds",
          kind: "review",
          color: "#94a3b8",
        },
        {
          name: "Closed investment purchases",
          kind: "review",
          color: "#94a3b8",
        },
        {
          name: "Currency conversion clearing",
          kind: "review",
          color: "#94a3b8",
        },
        {
          name: "External deposits of own money",
          kind: "review",
          color: "#94a3b8",
        },
        {
          name: "Household transfer — source pending",
          kind: "review",
          color: "#94a3b8",
        },
        {
          name: "Internal transfer clearing",
          kind: "review",
          color: "#94a3b8",
        },
        {
          name: "Partial loan repayment — principal pending",
          kind: "review",
          color: "#94a3b8",
        },
        { name: "Pending reconciliation", kind: "review", color: "#94a3b8" },
        { name: "Realized investment loss", kind: "review", color: "#94a3b8" },
        { name: "Reconciliation adjustment", kind: "review", color: "#94a3b8" },
        { name: "Rent payment clearing", kind: "review", color: "#94a3b8" },
        { name: "Debt principal repayment", kind: "review", color: "#94a3b8" },
        {
          name: "Sale of personal belongings",
          kind: "review",
          color: "#94a3b8",
        },
      ]) ||
      !F7.equal(old.category_hierarchy, {
        expense: {
          Home: [
            "Rent",
            "Insurance",
            "Utilities",
            "Internet & Phone",
            "Furniture",
            "Appliances",
          ],
          Groceries: ["Groceries & Household"],
          Lifestyle: [
            "Dining",
            "Coffee",
            "Social",
            "Entertainment",
            "Hobbies",
            "Streaming",
            "Subscriptions",
          ],
          Transport: [
            "Gas",
            "Transit",
            "Rideshare",
            "Parking & Tolls",
            "Vehicle Purchase",
            "Maintenance & Insurance",
          ],
          Personal: [
            "Clothing",
            "Personal Care",
            "Electronics",
            "Medical & Dental",
            "Pharmacy",
            "Fitness",
          ],
          Travel: ["Transportation", "Accommodation", "Other Travel"],
          "Education & Career": [
            "Education",
            "Professional",
            "Immigration & Legal",
            "Software",
          ],
          "Gifts & Support": ["Gifts & Donations", "Family Support"],
          "Taxes & Fees": ["Taxes", "Financial Fees"],
          Other: ["Other Expenses"],
        },
        income: {
          Employment: ["Main Employment", "Secondary Employment"],
          Support: ["Scholarships & Grants", "Gifts", "Family Support"],
          Investments: ["Interest", "Dividends", "Rewards"],
          "Cashback & Bonuses": ["Cashback", "Bonuses"],
          "Other Income": ["Other Income"],
        },
        reimbursements: {
          prefix: "Refund / reimbursement · ",
          targets: [
            "Home",
            "Groceries",
            "Lifestyle",
            "Transport",
            "Personal",
            "Travel",
            "Education & Career",
            "Gifts & Support",
            "Taxes & Fees",
            "Other",
          ],
          subcategories_inherit_expense: true,
        },
        internal_accounting_groups: {
          Reimbursements: "Expense recoveries; not operating income",
          Transfers: "Existing transfer and clearing labels retained",
          Loans: "Existing loan and principal labels retained",
          Trades:
            "Existing trade, valuation and investment settlement labels retained",
          Capital:
            "Existing own-money contributions and clearing labels retained",
          "Asset Sales": "Existing personal asset sale label retained",
          Adjustments:
            "Existing reconciliation and verification labels retained",
        },
      }) ||
      !F7.equal(old.expense_categories, [
        "Home",
        "Groceries",
        "Lifestyle",
        "Transport",
        "Personal",
        "Travel",
        "Education & Career",
        "Gifts & Support",
        "Taxes & Fees",
        "Other",
      ])
    )
      fail();
    const before = new Map(s.transactions.map((t) => [t.id, t])),
      meta = v82MetaIndex(s),
      incoming = new Map(src.records.map((r) => [r.transaction_id, r]));
    if (incoming.size !== mapped.length) fail();
    for (const t of mapped) {
      const prev = before.get(t.id),
        a = meta.get(t.id),
        b = incoming.get(t.id),
        prior = b?.v6_previous_classification;
      if (!prev || !a || !prior) fail();
      if (
        !F7.equal(prev, {
          ...t,
          category: prior.transaction_category,
          note: b.v6_original_note ?? t.note,
        })
      )
        fail();
      if (
        (a.category ?? null) !== (prior.category ?? null) ||
        (a.subcategory ?? null) !== (prior.subcategory ?? null) ||
        (a.economic_type ?? null) !== (prior.economic_type ?? null)
      )
        fail();
      const ignore = new Set([
        "category",
        "subcategory",
        "economic_type",
        "v6_previous_classification",
        "v6_classification_basis",
        "activity_type",
        "activity_category",
        "activity_subcategory",
        "activity_excluded",
        "reimbursed_expense_subcategory",
        "v6_original_note",
      ]);
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)]))
        if (!ignore.has(k) && !F7.equal(a[k], b[k])) fail();
      if (
        t.type === "price"
          ? !b.activity_excluded
          : !src.activity_hierarchy[b.activity_type]?.[
              b.activity_category
            ]?.includes(b.activity_subcategory)
      )
        fail();
    }
    for (const a of s.accounts) {
      const b = doc.accounts.find((x) => x.name === a.name);
      if (!b || !F7.equal(a, b)) fail();
    }
    for (const k of Object.keys(old)) {
      if (
        [
          "records",
          "category_hierarchy",
          "expense_categories",
          "audit_history",
        ].includes(k)
      )
        continue;
      if (!F7.equal(old[k], src[k])) fail();
    }
    if (!F7.equal(old.audit_history, src.audit_history?.slice(0, -1))) fail();
    // Preserve workspace settings; only replace the reviewed ledger classifications and registry.
    const updated = mapped.filter((t) => !F7.equal(t, before.get(t.id))),
      out = {
        ...s,
        transactions: mapped,
        categories: doc.categories,
        classificationMetadata: src,
      };
    validate(out);
    notes.push(
      "Classification upgrade verified against the original ledger and audit. Existing settings, budgets, goals and accounts retained.",
    );
    return {
      next: out,
      added: [],
      updated,
      skipped: mapped.filter((t) => F7.equal(t, before.get(t.id))),
      newAccounts: [],
      categoryChanges: 1,
      metadataChanges: src.records.length,
      notes,
      accountMappings: [],
    };
  }
  function v90Same(a, b) {
    return (
      a?.type === b?.type &&
      a?.category === b?.category &&
      a?.subcategory === b?.subcategory
    );
  }
  function v90Operation(s, a, old, dir) {
    if (
      axis87IsLending(s, old) &&
      a.type === "Other Movement" &&
      a.category === "Internal Transfer" &&
      a.subcategory === "Between Accounts"
    )
      return "transfer";
    if (old && v90Same(a, v90Activity(s, old))) return old.type;
    if (a.type === "Income") return "income";
    if (a.type === "Expense") return "expense";
    if (a.category === "Investments")
      return a.subcategory === "Buy" ? "buy" : "sell";
    if (
      a.category === "Internal Transfer" &&
      a.subcategory === "Between Accounts"
    )
      return dir === "asset_transfer" ? "asset_transfer" : "transfer";
    if (a.category === "Loans") return old?.type || "loan";
    return dir === "expense" ? "expense" : "income";
  }
  function v90LedgerCategory(s, a, op, t, old) {
    if (a.type === "Income" || a.type === "Expense") return a.category;
    if (a.category === "Reimbursements")
      return op === "income" ? refundPrefix + a.subcategory : a.subcategory;
    if (old && v90Same(a, v90Activity(s, old)) && op === old.type)
      return old.category;
    if (a.category === "Investments")
      return op === "buy"
        ? "Investment purchases"
        : op === "sell"
          ? "Investment sales"
          : a.subcategory === "Buy"
            ? "Closed investment purchases"
            : "Closed investment proceeds";
    if (a.category === "Internal Transfer")
      return a.subcategory === "Account Verification"
        ? "Account verification"
        : a.subcategory === "External Money"
          ? "External deposits of own money"
          : op === "transfer"
            ? "Internal transfers"
            : op === "asset_transfer"
              ? "Asset transfer"
              : "Internal transfer clearing";
    if (a.category === "Reconciling")
      return a.subcategory === "Currency Conversion"
        ? "Currency conversion clearing"
        : "Reconciliation adjustment";
    if (a.category === "Loans")
      return old?.category || loanLabel(s, t.account, t.to);
    throw Error("Invalid activity classification.");
  }
  return {
    refineBroadCategory,
    categoryGroup,
    incomeCategoryMatch,
    groupedCategoryMatch,
    categoryItems,
    groupCategoryItems,
    canonical,
    applyRule,
    catName,
    categoryColor,
    categoryOptions,
    manageableCategory,
    v82Hierarchy,
    v82MetaIndex,
    v82SubOptions,
    v82Subcategory,
    v82RecordEdit,
    v82CheckMigration,
    v82CategoryTotals,
    v82Drill,
    v89Category,
    v89Subcategory,
    v891OrdinaryCategories,
    v891EditorOptions,
    v891ActivityCategories,
    v90Hierarchy,
    v90Valid,
    v90Activity,
    v90Match,
    v90Categories,
    v90Subs,
    v107Purpose,
    v107Owner,
    v107EarningKind,
    v107EarningSub,
    v107RecordOptions,
    v90Record,
    v90Migration,
    v90Same,
    v90Operation,
    v90LedgerCategory,
  };
};
