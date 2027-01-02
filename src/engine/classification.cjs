"use strict";
module.exports = function createClassification({
  axis50Color,
  axis63Missing,
  axis65MissingSub,
  breakdown,
  budgetKey,
  catName,
  categoryList,
  editable56,
  isRecovery,
  label56,
  loanIds,
  manageableCategory,
  money,
  nonOperating,
  normalizedBudgets,
  recoveryTarget,
  refundPrefix,
  retiredCategory,
  usd,
  v107Owner,
  v82MetaIndex,
  v89IsLoan,
  v90Activity,
  v90Hierarchy,
  v90Valid,
  validate,
}) {
  function changeCategory(s, from, to, meta = {}) {
    const list = categoryList(s),
      a = list.find((c) => c.name === from),
      b = list.find((c) => c.name === to);
    to = String(to || "").trim();
    if (
      !manageableCategory(a) ||
      !to ||
      to.length > 100 ||
      isRecovery(to) ||
      nonOperating.has(to) ||
      retiredCategory.has(to)
    )
      throw Error(
        "Choose an active spending or income category. Accounting categories are protected.",
      );
    if (
      b &&
      b.name !== from &&
      (!manageableCategory(b) || b.kind !== a.kind || b.archived)
    )
      throw Error("Merge only active categories of the same kind.");
    if (to === from)
      return {
        ...s,
        categories: list.map((c) => (c.name === from ? { ...c, ...meta } : c)),
      };
    const isExpense = a.kind === "expense",
      srcRefund = refundPrefix + from,
      dstRefund = refundPrefix + to,
      aliases = new Map([
        [from, to],
        ...(isExpense ? [[srcRefund, dstRefund]] : []),
      ]),
      nextCats = list.map((c) =>
        aliases.has(c.name)
          ? { ...c, archived: true, mergedInto: aliases.get(c.name) }
          : c,
      );
    if (!b) nextCats.push({ ...a, ...meta, name: to, archived: false });
    if (isExpense && !nextCats.some((c) => c.name === dstRefund))
      nextCats.push({
        name: dstRefund,
        kind: "income",
        color: b?.color || meta.color || a.color,
      });
    const budgets = new Map();
    for (const x of normalizedBudgets(s)) {
      const k = budgetKey(x.category) === from ? to : x.category;
      budgets.set(k, money((budgets.get(k) || 0) + x.limit));
    }
    const next = {
      ...s,
      categories: nextCats,
      budgets: [...budgets].map(([category, limit]) => ({ category, limit })),
      rules: (s.rules || []).map((r) =>
        aliases.has(r.category)
          ? { ...r, category: aliases.get(r.category) }
          : r,
      ),
    };
    delete next.lastImport;
    const before = breakdown(s, s.transactions),
      after = breakdown(next, next.transactions);
    for (const k of [
      "income",
      "expense",
      "reimbursements",
      "reviewIn",
      "reviewOut",
    ])
      if (Math.abs(before[k] - after[k]) > 0.005)
        throw Error("Category change would alter financial totals.");
    validate(next);
    return next;
  }
  function deleteCategory(s, name, destination) {
    const list = categoryList(s),
      a = list.find((c) => c.name === name);
    if (!manageableCategory(a))
      throw Error("Accounting or previously merged categories are protected.");
    const used =
      s.transactions.some(
        (t) =>
          catName(s, t) === name ||
          (t.type === "income" &&
            isRecovery(catName(s, t)) &&
            recoveryTarget(catName(s, t)) === name),
      ) ||
      normalizedBudgets(s).some((b) => budgetKey(b.category) === name) ||
      (s.rules || []).some(
        (r) => r.category === name || r.category === refundPrefix + name,
      );
    if (used) {
      if (!destination || destination === name)
        throw Error(
          "Choose where to move the transactions, reimbursements and budget.",
        );
      return changeCategory(s, name, destination);
    }
    return {
      ...s,
      categories: list.map((c) =>
        c.name === name || c.name === refundPrefix + name
          ? { ...c, archived: true, deleted: true }
          : c,
      ),
    };
  }
  function axis63MissingRows(s) {
    if (!v90Hierarchy(s)) return [];
    const ids = loanIds(s);
    return s.transactions.filter((t) => {
      if (t.type === "price") return false;
      const a = v90Activity(s, t, ids);
      return axis65MissingClassification(s, t, a);
    });
  }
  function axis63CategoryChange(s, type, name, sub, action) {
    const m = s.classificationMetadata,
      h = v90Hierarchy(s),
      kind = type === "Income" ? "income" : "expense",
      c = String(name || "").trim(),
      u = String(sub || "").trim();
    if (
      !h ||
      !["Income", "Expense"].includes(type) ||
      !c ||
      c.length > 100 ||
      [axis63Missing, "__proto__", "constructor", "prototype"].includes(c) ||
      isRecovery(c) ||
      nonOperating.has(c)
    )
      throw Error("Choose a valid income or expense category name.");
    const hh = { ...h, [type]: { ...h[type] } },
      legacy = {
        ...m.category_hierarchy,
        [kind]: { ...m.category_hierarchy[kind] },
      },
      registry = [...(s.categories || [])],
      other = { ...hh["Other Movement"] };
    let next = {
        ...s,
        classificationMetadata: {
          ...m,
          activity_hierarchy: hh,
          category_hierarchy: legacy,
        },
      },
      tx = s.transactions,
      records = m.records || [];
    if (action === "create") {
      if (
        !u ||
        u === axis65MissingSub ||
        u.length > 100 ||
        Object.keys(h[type]).some((x) => x.toLowerCase() === c.toLowerCase()) ||
        registry.some((x) => x.name.toLowerCase() === c.toLowerCase()) ||
        Object.keys(h[type === "Income" ? "Expense" : "Income"]).some(
          (x) => x.toLowerCase() === c.toLowerCase(),
        )
      )
        throw Error("Enter a new unique category and its first subcategory.");
      hh[type][c] = [u];
      legacy[kind][c] = [u];
      const color = axis50Color(s, kind, c);
      next.categories = [
        ...registry,
        { name: c, kind, color },
        ...(type === "Expense"
          ? [{ name: refundPrefix + c, kind: "income", color }]
          : []),
      ];
      if (type === "Expense") {
        other.Reimbursements = [
          ...new Set([...(other.Reimbursements || []), c]),
        ];
        hh["Other Movement"] = other;
      }
    } else if (action === "subcategory") {
      if (
        !Object.hasOwn(h[type], c) ||
        !u ||
        u === axis65MissingSub ||
        u.length > 100 ||
        h[type][c].some((x) => x.toLowerCase() === u.toLowerCase())
      )
        throw Error("Enter a unique subcategory name.");
      hh[type][c] = [...h[type][c], u];
      legacy[kind][c] = hh[type][c].slice();
    } else if (action === "delete-subcategory") {
      return axis65DeleteSubcategory(s, type, c, u);
    } else if (action === "delete") {
      if (
        !Object.hasOwn(h[type], c) ||
        (type === "Income" && c === "Investments")
      )
        throw Error("This category is protected or unavailable.");
      delete hh[type][c];
      delete legacy[kind][c];
      if (type === "Expense") {
        other.Reimbursements = (other.Reimbursements || []).filter(
          (x) => x !== c,
        );
        hh["Other Movement"] = other;
      }
      const affected = new Map(),
        ids = loanIds(s);
      for (const t of tx) {
        if (t.type === "price") continue;
        const a = v90Activity(s, t, ids);
        if (a.type === type && a.category === c)
          affected.set(t.id, { a, category: axis63Missing, sub: "" });
        else if (
          type === "Expense" &&
          a.category === "Reimbursements" &&
          a.subcategory === c
        )
          affected.set(t.id, {
            a,
            category: "Reimbursements",
            sub: axis63Missing,
          });
      }
      const recordMap = new Map(records.map((x) => [x.transaction_id, x])),
        stamp = new Date().toISOString();
      next.transactions = tx.map((t) => {
        const q = affected.get(t.id);
        return q
          ? {
              ...t,
              category:
                q.category === "Reimbursements" && t.type === "income"
                  ? refundPrefix + axis63Missing
                  : axis63Missing,
            }
          : t;
      });
      const replacement = new Map();
      for (const t of next.transactions) {
        const q = affected.get(t.id);
        if (!q) continue;
        const prev = recordMap.get(t.id) || {},
          history = {
            activity_type: q.a.type,
            activity_category: q.a.category,
            activity_subcategory: q.a.subcategory,
            category: prev.category,
            subcategory: prev.subcategory,
            changed_at: stamp,
          };
        replacement.set(t.id, {
          ...prev,
          transaction_id: t.id,
          date: t.date,
          source_account:
            s.accounts.find((a) => a.id === t.account)?.name || "",
          account_owner: v107Owner(s, t),
          category: t.category,
          subcategory: "",
          activity_type: q.a.type,
          activity_category: q.category,
          activity_subcategory: q.sub,
          ...(q.category === "Reimbursements"
            ? { reimbursed_expense_subcategory: "" }
            : {}),
          local_classification_history: [history],
        });
      }
      next.classificationMetadata = {
        ...next.classificationMetadata,
        records: [
          ...records.map((x) => replacement.get(x.transaction_id) || x),
          ...[...replacement]
            .filter(([k]) => !recordMap.has(k))
            .map(([, x]) => x),
        ],
      };
      next.categories = registry.filter(
        (x) =>
          x.name !== c && !(type === "Expense" && x.name === refundPrefix + c),
      );
      next.budgets =
        type === "Expense"
          ? s.budgets.filter((x) => x.category !== c)
          : s.budgets;
      next.rules = (s.rules || []).filter(
        (x) => x.category !== c && x.category !== refundPrefix + c,
      );
      delete next.lastImport;
    } else throw Error("Unknown category operation.");
    validate(next);
    return next;
  }
  function checkName56(value) {
    const name = String(value ?? "").trim();
    if (
      !name ||
      name.length > 100 ||
      /[\x00-\x1f]/.test(name) ||
      [
        axis63Missing,
        axis65MissingSub,
        "prototype",
        ...Object.getOwnPropertyNames(Object.prototype),
      ].some((n) => n.toLowerCase() === name.toLowerCase())
    )
      throw Error("Choose a different name of 1–100 characters.");
    return name;
  }
  function categoryPlan56(
    s,
    { type, category, sub = "", parent = "", name, first = "General" },
  ) {
    const h = v90Hierarchy(s),
      group = h?.[type],
      kind = type?.toLowerCase();
    if (
      !editable56(type, category) ||
      !group ||
      !Object.hasOwn(group, category) ||
      (sub && !group[category].includes(sub))
    )
      throw Error("This classification is protected or no longer available.");
    if (
      parent &&
      (!Object.hasOwn(group, parent) ||
        !editable56(type, parent) ||
        (!sub && parent === category))
    )
      throw Error("Select a different parent in the same group.");
    name = checkName56(name);
    const same = (x) => x.toLowerCase() === name.toLowerCase(),
      demote = !sub && !!parent,
      promote = !!sub && !parent;
    if (parent) {
      if (
        group[parent].some(
          (x) => !(parent === category && x === sub) && same(x),
        )
      )
        throw Error("This parent already has a subcategory with that name.");
    } else {
      const taken = Object.keys(group)
        .filter((c) => sub || c !== category)
        .concat(
          Object.keys(h[type === "Income" ? "Expense" : "Income"]),
          Object.keys(h["Other Movement"] || {}),
          [...nonOperating],
          "Investments",
          "Reimbursements",
          "Loans",
        );
      if (
        taken.some(same) ||
        isRecovery(name) ||
        name.toLowerCase().startsWith(refundPrefix.toLowerCase()) ||
        v89IsLoan({ category: name }, new Set()) ||
        /^(currency conversion|closed investment (purchases|proceeds)|reconciliation adjustment|account verification|external deposits of own money|internal transfer clearing|rent payment clearing)$/i.test(
          name,
        )
      )
        throw Error(
          "Choose a unique category name outside protected financial operations.",
        );
      if (type === "Expense" && (refundPrefix + name).length > 100)
        throw Error(
          "Use up to " +
            (100 - refundPrefix.length) +
            " characters for an expense category.",
        );
      const names = new Set(
        [name, ...(type === "Expense" ? [refundPrefix + name] : [])].map((x) =>
          x.toLowerCase(),
        ),
      );
      if (
        (s.categories || []).some(
          (c) =>
            !(
              !sub &&
              ((c.name === category && c.kind === kind) ||
                (type === "Expense" && c.name === refundPrefix + category))
            ) && names.has(c.name.toLowerCase()),
        ) ||
        (type === "Expense" &&
          s.budgets.some(
            (b) => (sub || b.category !== category) && same(b.category),
          ))
      )
        throw Error("A registered category or budget already uses that name.");
    }
    const target = parent || name,
      detail = parent ? name : promote ? checkName56(first) : "";
    if (name === (sub || category) && parent === (sub ? category : ""))
      throw Error("Change the name or parent group before reviewing.");
    const updated = { ...group };
    let replacement = "";
    if (sub) {
      if (parent === category)
        updated[category] = group[category].map((u) => (u === sub ? name : u));
      else {
        updated[category] = group[category].filter((u) => u !== sub);
        if (!updated[category].length) {
          replacement = sub.toLowerCase() === "general" ? "Other" : "General";
          updated[category] = [replacement];
        }
        if (promote) updated[target] = [detail];
        else updated[target] = [...group[target], detail];
      }
    } else if (demote) {
      delete updated[category];
      updated[target] = [...group[target], detail];
    } else {
      return finishPlan(
        Object.fromEntries(
          Object.entries(group).map(([c, list]) => [
            c === category ? target : c,
            list,
          ]),
        ),
      );
    }
    return finishPlan(updated);
    function finishPlan(groups) {
      return {
        type,
        kind,
        category,
        sub,
        target,
        detail,
        demote,
        promote,
        replacement,
        groups,
        to: label56({ category: target, sub: detail }),
      };
    }
  }
  function path56(p, category, sub) {
    if (category !== p.category || (p.sub && p.sub !== sub)) return null;
    return { category: p.target, sub: p.detail || sub };
  }
  function updateHierarchy56(s, p) {
    const m = s.classificationMetadata,
      h = m.activity_hierarchy,
      hh = { ...h, [p.type]: p.groups };
    const next = {
      ...m,
      activity_hierarchy: hh,
      category_hierarchy: { ...m.category_hierarchy, [p.kind]: p.groups },
    };
    if (p.type === "Expense") {
      const other = h["Other Movement"],
        choices = other.Reimbursements || [];
      hh["Other Movement"] = {
        ...other,
        Reimbursements: [
          ...new Set([
            ...choices.map((c) => (!p.sub && c === p.category ? p.target : c)),
            p.target,
          ]),
        ],
      };
      if (
        Array.isArray(m.expense_categories) &&
        m.expense_categories.every((x) => typeof x === "string")
      )
        next.expense_categories = Object.keys(p.groups);
      const travel = m.travelPath56 || { category: "Travel", sub: "" },
        moved = path56(p, travel.category, travel.sub);
      if (moved) next.travelPath56 = moved;
    }
    return next;
  }
  function updateReferences56(s, next, p, summary) {
    const expense = p.type === "Expense",
      registry = s.categories || [],
      fromRefund = refundPrefix + p.category,
      toRefund = refundPrefix + p.target;
    const renamed = (kind, name) =>
      !p.sub && kind === p.kind && name === p.category
        ? p.target
        : !p.sub && expense && kind === "income" && name === fromRefund
          ? toRefund
          : name;
    const cats = [];
    for (const c of registry) {
      const name = renamed(c.kind, c.name);
      if (p.demote && name !== c.name) continue;
      const mergedInto = renamed(c.kind, c.mergedInto);
      cats.push(
        name === c.name && mergedInto === c.mergedInto
          ? c
          : { ...c, name, ...(mergedInto ? { mergedInto } : {}) },
      );
    }
    // Starter households can have a hierarchy without a separate color registry.
    if (!p.sub || p.promote) {
      const color =
        cats.find((x) => x.name === p.target)?.color ||
        axis50Color(s, p.kind, p.promote ? p.target : p.category);
      if (!cats.some((x) => x.name === p.target))
        cats.push({ name: p.target, kind: p.kind, color });
      if (expense && !cats.some((x) => x.name === toRefund))
        cats.push({ name: toRefund, kind: "income", color });
      next.categories = cats;
    }
    if (expense) {
      const source = s.budgets.find((x) => x.category === p.category),
        dest = s.budgets.find((x) => x.category === p.target);
      if (source && !p.sub) {
        const limit = money(source.limit + (dest?.limit || 0));
        next.budgets = s.budgets
          .filter((x) => x !== dest)
          .map((x) =>
            x === source
              ? { ...source, ...dest, category: p.target, limit }
              : x,
          );
        summary.push(
          "Monthly budget for " +
            p.target +
            " will be " +
            usd(limit) +
            (dest ? " combined." : "."),
        );
      } else if (p.sub && p.target !== p.category && (source || dest))
        summary.push(
          "Monthly limits stay with their categories. No budget is split off.",
        );
    }
    if (s.rules) {
      let n = 0;
      next.rules = s.rules.map((r) => {
        const name = renamed(r.kind, r.category);
        if (name === r.category) return r;
        n++;
        return { ...r, category: name };
      });
      if (n)
        summary.push(
          n +
            " saved rule" +
            (n === 1 ? "" : "s") +
            " will follow the new category.",
        );
    }
  }
  function editCategory56(s, input) {
    const p = categoryPlan56(s, input),
      metadata = updateHierarchy56(s, p),
      next = { ...s, classificationMetadata: metadata };
    const summary = [],
      records = s.classificationMetadata.records || [],
      idx = v82MetaIndex(s),
      ids = loanIds(s),
      patch = new Map();
    if (p.demote) {
      const children = v90Hierarchy(s)[p.type][p.category];
      const names =
        children.slice(0, 4).join(", ") +
        (children.length > 4 ? " and " + (children.length - 4) + " more" : "");
      summary.push(
        children.length === 1
          ? "Activities in “" +
              children[0] +
              "” will move to “" +
              p.detail +
              "”. The old subcategory will no longer be listed separately."
          : "AXIS has two levels. These " +
              children.length +
              " subcategories will become “" +
              p.detail +
              "” — " +
              names +
              ". Move any you want to keep separately first.",
      );
    }
    if (p.replacement)
      summary.push(
        p.category +
          " will keep a new " +
          p.replacement +
          " subcategory because the last one is moving.",
      );
    updateReferences56(s, next, p, summary);
    let activities = 0,
      refunds = 0;
    const purchases = new Map();
    for (const t of s.transactions) {
      if (t.type === "price") continue;
      const a = v90Activity(s, t, ids);
      if (a.type === p.type && a.category === p.category) {
        const path = path56(p, a.category, a.subcategory);
        if (path) purchases.set(t.id, path);
      }
    }
    next.transactions = s.transactions.map((t) => {
      if (t.type === "price") return t;
      const r = idx.get(t.id),
        a = v90Activity(s, t, ids);
      let path = purchases.get(t.id),
        refund = false;
      if (
        p.type === "Expense" &&
        a.type === "Other Movement" &&
        a.category === "Reimbursements"
      ) {
        refund = true;
        const detail =
          r?.reimbursed_expense_subcategory || r?.subcategory || "";
        path =
          purchases.get(r?.linked_purchase_id) ||
          path56(p, a.subcategory, detail);
      }
      if (!path) return t;
      if (refund) refunds++;
      else activities++;
      const category =
        refund && t.type === "income"
          ? refundPrefix + path.category
          : path.category;
      const sub = path.sub || (!refund ? axis65MissingSub : "");
      const row = {
        ...(!r
          ? {
              date: t.date,
              account_owner: v107Owner(s, t),
              source_account:
                s.accounts.find((x) => x.id === t.account)?.name || "",
            }
          : r),
        transaction_id: t.id,
        category,
        subcategory: sub,
        activity_type: a.type,
        activity_category: refund ? "Reimbursements" : path.category,
        activity_subcategory: refund ? path.category : sub,
        ...(refund ? { reimbursed_expense_subcategory: sub } : {}),
      };
      patch.set(t.id, row);
      return category === t.category ? t : { ...t, category };
    });
    metadata.records = records.map((r) => patch.get(r.transaction_id) || r);
    for (const [id, r] of patch) if (!idx.has(id)) metadata.records.push(r);
    delete next.lastImport;
    validate(next);
    const before = breakdown(s, s.transactions),
      after = breakdown(next, next.transactions);
    if (
      [
        "income",
        "expense",
        "reimbursements",
        "nonOperatingIn",
        "nonOperatingOut",
      ].some((k) => before[k] !== after[k])
    )
      throw Error(
        "This change would alter financial totals. Check the classifications first.",
      );
    return { next, plan: p, activities, refunds, summary };
  }
  function travel56(s, a, detail = "") {
    const path = s.classificationMetadata?.travelPath56 || {
      category: "Travel",
    };
    const refund =
      a.type === "Other Movement" && a.category === "Reimbursements";
    return (
      (refund || a.type === "Expense") &&
      path.category === (refund ? a.subcategory : a.category) &&
      (!path.sub || path.sub === (refund ? detail : a.subcategory))
    );
  }
  function preferences56(p) {
    return (slot, row) => {
      const template = slot === "templates",
        path = row.filters?.activityChartPath;
      if (
        !template &&
        !p.sub &&
        path?.[1] === p.category &&
        (!path[0] || path[0] === p.type)
      ) {
        row = {
          ...row,
          filters: { ...row.filters, activityChartPath: [path[0], p.target] },
        };
      }
      const x = template ? row : row.filters;
      const category = template ? x.category : x.activityCategory,
        sub = template ? x.subcategory : x.activitySubcategory;
      if (
        category === "Reimbursements" &&
        p.type === "Expense" &&
        !p.sub &&
        sub === p.category
      ) {
        return template
          ? { ...row, subcategory: p.target }
          : { ...row, filters: { ...x, activitySubcategory: p.target } };
      }
      const type = template
        ? x.type
        : x.activityBudgetNet || x.activityExpenseNet
          ? "Expense"
          : x.activityIncomeDetail
            ? "Income"
            : x.activityQuick || x.activityType;
      if ((type && type.toLowerCase() !== p.kind) || x.activityGroupKind)
        return row;
      const dest = path56(p, category, sub);
      if (!dest) return row;
      return template
        ? { ...row, category: dest.category, subcategory: dest.sub }
        : {
            ...row,
            filters: {
              ...x,
              activityCategory: dest.category,
              activitySubcategory: dest.sub || "",
            },
          };
    };
  }
  function capturePrefs56(change) {
    const reverse = new Map();
    return {
      apply: (slot, row) => {
        const after = change(slot, row);
        if (after !== row) reverse.set(JSON.stringify([slot, after]), row);
        return after;
      },
      undo: (slot, row) => reverse.get(JSON.stringify([slot, row])) || row,
    };
  }
  function axis65MissingClassification(s, t, a = v90Activity(s, t)) {
    return (
      (!v90Valid(s, a) &&
        (!a.excluded ||
          a.category === axis63Missing ||
          [axis63Missing, axis65MissingSub].includes(a.subcategory))) ||
      v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory ===
        axis65MissingSub
    );
  }
  function axis65CanDeleteSub(type, c, subs, u) {
    return (
      ["Income", "Expense"].includes(type) &&
      !(type === "Income" && c === "Investments") &&
      subs.length > 1 &&
      subs.includes(u)
    );
  }
  function axis65SubcategoryAffected(s, type, c, u) {
    const ids = loanIds(s),
      meta = v82MetaIndex(s);
    return s.transactions.filter((t) => {
      if (t.type === "price") return false;
      const a = v90Activity(s, t, ids);
      return (
        (a.type === type && a.category === c && a.subcategory === u) ||
        (type === "Expense" &&
          a.category === "Reimbursements" &&
          a.subcategory === c &&
          meta.get(t.id)?.reimbursed_expense_subcategory === u)
      );
    });
  }
  function axis65DeleteSubcategory(s, type, c, u) {
    const h = v90Hierarchy(s),
      m = s.classificationMetadata,
      subs = h?.[type]?.[c] || [];
    if (!axis65CanDeleteSub(type, c, subs, u))
      throw Error(
        "Keep at least one subcategory. Core accounting classifications are protected.",
      );
    const kind = type === "Income" ? "income" : "expense",
      remaining = subs.filter((x) => x !== u),
      affected = new Set(
        axis65SubcategoryAffected(s, type, c, u).map((t) => t.id),
      ),
      meta = v82MetaIndex(s),
      tx = new Map(s.transactions.map((t) => [t.id, t])),
      stamp = new Date().toISOString(),
      ids = loanIds(s);
    const records = (m.records || []).map((r) => {
      if (!affected.has(r.transaction_id)) return r;
      const a = v90Activity(s, tx.get(r.transaction_id), ids),
        history = {
          activity_type: a.type,
          activity_category: a.category,
          activity_subcategory: a.subcategory,
          category: r.category,
          subcategory: r.subcategory,
          reimbursed_expense_subcategory: r.reimbursed_expense_subcategory,
          changed_at: stamp,
        };
      return {
        ...r,
        subcategory: axis65MissingSub,
        ...(a.category === "Reimbursements"
          ? { reimbursed_expense_subcategory: axis65MissingSub }
          : { activity_subcategory: axis65MissingSub }),
        local_classification_history: [history],
      };
    });
    const next = {
      ...s,
      classificationMetadata: {
        ...m,
        activity_hierarchy: { ...h, [type]: { ...h[type], [c]: remaining } },
        category_hierarchy: {
          ...m.category_hierarchy,
          [kind]: { ...m.category_hierarchy[kind], [c]: remaining },
        },
        records,
      },
    };
    validate(next);
    return next;
  }
  return {
    changeCategory,
    deleteCategory,
    axis63MissingRows,
    axis63CategoryChange,
    editCategory56,
    travel56,
    preferences56,
    capturePrefs56,
    axis65MissingClassification,
    axis65CanDeleteSub,
    axis65SubcategoryAffected,
    axis65DeleteSubcategory,
  };
};
