"use strict";
module.exports = function createExchange({
  F7,
  accountOwner,
  applyRule,
  balanceCorrectionPreview,
  catName,
  categoryList,
  dateMatches,
  displayAccounts,
  exchangeFields,
  fingerprint,
  id,
  isRecovery,
  iso,
  labels,
  ledger,
  lendingSymbol,
  loanIds,
  money,
  net,
  nonOperating,
  portfolioAccounts,
  preview19,
  receipt19,
  reviewed,
  trade,
  types,
  v102Fields,
  v102Kinds,
  v102LendingPrefix,
  v102Meta,
  v102Parent,
  v102Strip,
  v106Meta,
  v107EarningKind,
  v82CheckMigration,
  v82Hierarchy,
  v82MetaIndex,
  v90Activity,
  v90Hierarchy,
  v90Migration,
  v90Record,
  v90Valid,
  validPostingDate,
  validate,
}) {
  function csvCells28(text) {
    let rows = [],
      row = [],
      v = "",
      quoted = false,
      closed = false;
    for (let i = 0; i < text.length; i++) {
      let c = text[i];
      if (quoted) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            v += '"';
            i++;
          } else {
            quoted = false;
            closed = true;
          }
        } else v += c;
        continue;
      }
      if (c === '"' && !v && !closed) {
        quoted = true;
        continue;
      }
      if (c === "," || c === "\n" || c === "\r") {
        row.push(v);
        v = "";
        closed = false;
        if (c !== ",") {
          if (c === "\r" && text[i + 1] === "\n") i++;
          rows.push(row);
          row = [];
        }
        continue;
      }
      if (closed || c === '"') throw Error("Invalid CSV quoting.");
      v += c;
    }
    if (quoted) throw Error("Unclosed CSV quote.");
    if (v || row.length || closed) {
      row.push(v);
      rows.push(row);
    }
    rows = rows.filter((r) => r.some((x) => x.trim()));
    return rows;
  }
  function parseCSV(text) {
    const rows = csvCells28(text);
    let head = rows.shift()?.map((x) => x.trim());
    if (
      !head ||
      !["date", "type", "account"].every((k) => head.includes(k)) ||
      new Set(head).size !== head.length ||
      head.some((k) => !exchangeFields.includes(k))
    )
      throw Error("CSV needs date, type, account and supported column names.");
    return rows.map((r) => {
      if (r.length !== head.length) throw Error("CSV column count mismatch.");
      return Object.fromEntries(head.map((k, i) => [k, r[i]]));
    });
  }
  function parseExchange(text) {
    text = text.replace(/^\uFEFF/, "").trim();
    if (!text) throw Error("Paste or select a transaction file.");
    if (text.length > 50000000) throw Error("File too large.");
    let raw,
      meta = [];
    if (text[0] === "{" || text[0] === "[") {
      let x = JSON.parse(text);
      if (!Array.isArray(x) && (!x || x.format !== "folio-transactions-v1"))
        throw Error("Unsupported JSON transaction format.");
      raw = Array.isArray(x) ? x : x.transactions;
      meta = Array.isArray(x) ? [] : (x.accounts ?? []);
    } else raw = parseCSV(text);
    if (
      !Array.isArray(raw) ||
      (!raw.length &&
        !(meta.length && text.includes('"folio_export_version":7'))) ||
      raw.length > 50000
    )
      throw Error("Import must contain 1–50,000 transactions.");
    if (!Array.isArray(meta) || meta.length > 10000)
      throw Error("Invalid account list.");
    const norm = (x) => x.trim().toLowerCase(),
      metadata = new Map();
    for (const a of meta) {
      if (
        !a ||
        typeof a.name !== "string" ||
        !a.name.trim() ||
        a.name.length > 100 ||
        metadata.has(norm(a.name))
      )
        throw Error("Invalid or duplicate exported account name.");
      if (a.type !== undefined && !types.includes(a.type))
        throw Error("Invalid exported account type: " + a.name);
      metadata.set(norm(a.name), a);
    }
    return { raw, metadata };
  }
  function accountMatches(s, x) {
    let v = x.trim().toLowerCase();
    const exact = s.accounts.filter(
      (a) =>
        a.id === x.trim() ||
        [a.name, ...(a.aliases || [])].some(
          (n) => n.trim().toLowerCase() === v,
        ),
    );
    return exact.length
      ? exact
      : s.accounts.filter(
          (a) => a.statementName && a.statementName.trim().toLowerCase() === v,
        );
  }
  function suggestedType(name) {
    return /credit card|freedom|bilt|discover|rewards|amazon/i.test(name)
      ? "Credit card"
      : /bask|openbank|onepay.savings|hysa/i.test(name)
        ? "HYSA"
        : /saving/i.test(name)
          ? "Savings"
          : /checking|chase/i.test(name)
            ? "Checking"
            : /coinbase|crypto/i.test(name)
              ? "Crypto"
              : /brokerage|interactive brokers/i.test(name)
                ? "Brokerage"
                : "Other";
  }
  function accountReview(s, text) {
    let { raw, metadata } = parseExchange(text),
      m = new Map();
    for (const r of raw) {
      if (!r || typeof r !== "object" || Array.isArray(r))
        throw Error("Invalid transaction record.");
      for (const x of [
        ...new Set([
          r.account,
          ...(["transfer", "asset_transfer"].includes(r.type) ? [r.to] : []),
          ...(r.earningsSourceAccount
            ? [v102Parent(r.earningsSourceAccount)]
            : []),
        ]),
      ]) {
        if (typeof x !== "string" || !x.trim() || x.trim().length > 100)
          throw Error("Missing or invalid account name.");
        let name = x.trim(),
          key = name.toLowerCase(),
          row = m.get(key);
        if (row) {
          row.count++;
          continue;
        }
        let matches = accountMatches(s, name),
          a = metadata.get(key);
        m.set(key, {
          name,
          count: 1,
          matches: matches.map((x) => x.id),
          type: a?.type || suggestedType(name),
          declared: !!a?.type,
        });
      }
    }
    let doc;
    try {
      doc = JSON.parse(text);
    } catch {}
    if (doc?.folio_export_version === 7 && doc.full_history === true)
      for (const [key, a] of metadata) {
        if (!m.has(key))
          m.set(key, {
            name: a.name,
            count: 0,
            matches: accountMatches(s, a.name).map((x) => x.id),
            type: a.type || suggestedType(a.name),
            declared: !!a.type,
          });
      }
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
  }
  function axis78ImportAudit(next, doc) {
    if (doc?.activity_audit === undefined) return next;
    if (doc.full_history !== true || doc.folio_export_version !== 7)
      throw Error("Activity audit history requires a full portable export.");
    return window.AxisActivityAudit.compact({
      ...next,
      activityAudit: window.AxisActivityAudit.forLedger(
        next,
        next.activityAudit,
        doc.activity_audit,
      ),
    });
  }
  function prepareAccounts(s, text, choices) {
    let incoming92;
    try {
      incoming92 = JSON.parse(text);
    } catch {}
    if (s.transactions.length && incoming92?.axis19Migration)
      return preview19(s, incoming92);
    if (
      s.transactions.length &&
      incoming92?.full_history &&
      incoming92.classification_metadata?.v7_1_travel_review
    ) {
      const target = incoming92.classification_metadata.v7_1_travel_review;
      if (s.classificationMetadata?.v7_1_travel_review) {
        if (v106SameFullExport(portableExport(s), incoming92)) {
          const next = axis78ImportAudit(s, incoming92);
          return {
            next,
            added: [],
            updated: [],
            skipped: s.transactions,
            newAccounts: [],
            categoryChanges: 0,
            metadataChanges: 0,
            auditChanges:
              (next.activityAudit?.length || 0) -
              (s.activityAudit?.length || 0),
            notes: [
              "Matching travel review records; existing financial records unchanged.",
            ],
          };
        }
        throw Error(
          "Travel review already applied or locally edited. Full replacement blocked; preserve newer entries and reconcile separately.",
        );
      }
      if (v92Enabled(s)) return v93Migration(s, incoming92);
    }
    if (
      s.classificationMetadata?.v7_1_travel_review &&
      incoming92?.full_history &&
      !incoming92.classification_metadata?.v7_1_travel_review
    )
      throw Error(
        "This full export predates your travel review. Your current vault was preserved.",
      );
    if (
      s.transactions.length &&
      incoming92?.full_history &&
      incoming92.classification_metadata?.v7_0_reorganization &&
      !v92Enabled(s)
    )
      return v92Migration(s, incoming92);
    if (
      v92Enabled(s) &&
      incoming92?.full_history &&
      !incoming92.classification_metadata?.v7_0_reorganization
    )
      throw Error(
        "This full export predates your account reorganization. Keep your current vault.",
      );
    let review = accountReview(s, text),
      newAccounts = [],
      mapping = new Map(),
      names = new Set(
        s.accounts.flatMap((a) =>
          [a.name, ...(a.aliases || [])].map((n) => n.trim().toLowerCase()),
        ),
      ),
      { raw, metadata } = parseExchange(text),
      doc;
    try {
      doc = JSON.parse(text);
    } catch {}
    const portable = doc?.folio_export_version === 7,
      full = portable && doc.full_history === true,
      notes = [];
    if (
      full &&
      v90Hierarchy(s) &&
      !doc.classification_metadata?.activity_hierarchy
    )
      throw Error(
        "This export lacks the activity hierarchy. Keep your classified vault and import an export with the same hierarchy.",
      );
    if (
      full &&
      v82Hierarchy(s) &&
      !doc.classification_metadata?.category_hierarchy
    )
      throw Error(
        "This full export predates the current category hierarchy. Use the revised dataset or a separate vault.",
      );
    for (let i = 0; i < review.length; i++) {
      let r = review[i],
        c = choices[i],
        source = metadata.get(r.name.toLowerCase());
      if (!c || !c.target) throw Error("Choose an account for " + r.name);
      if (c.target === "create") {
        if (r.matches.length || names.has(r.name.toLowerCase()))
          throw Error("Account name already exists: " + r.name);
        if (!types.includes(c.type)) throw Error("Choose a type for " + r.name);
        let a = {
          id: id(),
          name: r.name,
          type: c.type,
          opening: 0,
          owner: accountOwner({ name: r.name }),
          aliases: [],
          archived: false,
        };
        if (full && source) {
          if (
            typeof source.opening !== "number" ||
            !Number.isFinite(source.opening)
          )
            throw Error("Invalid exported opening balance: " + r.name);
          if (
            typeof source.id === "string" &&
            !s.accounts.concat(newAccounts).some((x) => x.id === source.id)
          )
            a.id = source.id;
          a = {
            ...source,
            ...a,
            opening: source.opening,
            owner: source.owner ?? a.owner,
            aliases: source.aliases ?? [],
            archived: source.archived ?? false,
          };
          if (
            !Array.isArray(a.aliases) ||
            a.aliases.some((x) => typeof x !== "string")
          )
            throw Error("Invalid account aliases");
        }
        newAccounts.push(a);
        names.add(r.name.toLowerCase());
        mapping.set(r.name.toLowerCase(), a.id);
      } else {
        let a = s.accounts.find((a) => a.id === c.target);
        if (!a) throw Error("Invalid existing account for " + r.name);
        mapping.set(r.name.toLowerCase(), a.id);
        if (full && source && source.opening !== a.opening)
          notes.push("Existing opening balance retained: " + a.name);
      }
    }
    let mapped = raw.map((r) => ({
      ...r,
      account: mapping.get(r.account.trim().toLowerCase()),
      ...(["transfer", "asset_transfer"].includes(r.type)
        ? { to: mapping.get(r.to.trim().toLowerCase()) }
        : {}),
      ...(r.earningsSourceAccount
        ? {
            earningsSourceAccount:
              (r.earningsSourceAccount.startsWith(v102LendingPrefix)
                ? v102LendingPrefix
                : "") +
              mapping.get(
                v102Parent(r.earningsSourceAccount).trim().toLowerCase(),
              ),
          }
        : {}),
    }));
    let next = {
        ...s,
        ...(full && !s.accounts.length && !s.household40 && doc.household40
          ? { household40: doc.household40 }
          : {}),
        accounts: [...s.accounts, ...newAccounts],
      },
      categoryChanges = 0;
    if (doc?.categories !== undefined) {
      if (!Array.isArray(doc.categories))
        throw Error("Invalid imported category registry.");
      const incoming = doc.categories,
        existing =
          s.categories ||
          (s.transactions.length || s.accounts.length ? categoryList(s) : []),
        byName = new Map(existing.map((c) => [c.name, c]));
      if (new Set(incoming.map((c) => c?.name)).size !== incoming.length)
        throw Error("Duplicate imported category names.");
      for (const c of incoming) {
        if (
          !c ||
          typeof c.name !== "string" ||
          !c.name.trim() ||
          c.name.length > 100 ||
          !/^#[0-9a-f]{6}$/i.test(c.color) ||
          !["income", "expense", "review"].includes(c.kind)
        )
          throw Error("Invalid imported category definition.");
        if (!byName.has(c.name)) {
          byName.set(c.name, c);
          categoryChanges++;
        } else if (!F7.equal(byName.get(c.name), c))
          notes.push("Existing category definition retained: " + c.name);
      }
      next.categories = [...byName.values()];
    }
    const sourceMeta = doc?.classification_metadata;
    if (
      sourceMeta != null &&
      sourceMeta?.schema !== "folio-category-metadata-v1"
    )
      throw Error("Unsupported classification metadata schema.");
    // Set the registry mode before validating legacy imports, without applying stale rules.
    if (
      full &&
      sourceMeta?.activity_hierarchy &&
      s.transactions.length &&
      !v90Hierarchy(s)
    ) {
      const upgrade = v90Migration(s, next, mapped, doc, notes);
      if (upgrade) return upgrade;
      throw Error(
        "Use the original source vault or import this file into a separate empty vault.",
      );
    }
    if (sourceMeta && !next.classificationMetadata)
      next.classificationMetadata = { schema: sourceMeta.schema, records: [] };
    const useIds = portable || !!sourceMeta;
    let result = portable
      ? portableImport(next, mapped)
      : importPreview(
          useIds || v90Hierarchy(next) ? { ...next, autoRules: false } : next,
          JSON.stringify(mapped),
          useIds,
        );
    next = result.next;
    if (useIds) {
      if (s.autoRules === undefined) delete next.autoRules;
      else next.autoRules = s.autoRules;
    }
    let metadataChanges = 0;
    if (sourceMeta) {
      if (full && v82Hierarchy(s) && sourceMeta.category_hierarchy) {
        const oldById = v82MetaIndex(s),
          incomingById = new Map(
            sourceMeta.records.map((r) => [r.transaction_id, r]),
          );
        for (const t of result.updated || []) {
          const a = oldById.get(t.id),
            b = incomingById.get(t.id);
          if (a && b && !F7.equal(a, b))
            throw Error(
              "Existing classification has changed. Preserve local edits; use a separate vault for this full dataset.",
            );
        }
      }
      if (
        full &&
        sourceMeta.category_hierarchy &&
        !v82Hierarchy(s) &&
        s.transactions.length
      ) {
        v82CheckMigration(s, next, sourceMeta, doc);
        next.categories = doc.categories;
        next.classificationMetadata = sourceMeta;
        metadataChanges = sourceMeta.records.length;
        categoryChanges++;
        notes.push(
          "Approved taxonomy applied; financial records unchanged. Existing legacy budget limits are retained for review.",
        );
      } else {
        const merged = F7.mergeMetadata(s.classificationMetadata, sourceMeta);
        next.classificationMetadata = merged.value;
        metadataChanges = merged.changes;
        notes.push(...merged.notes);
      }
    }
    if (v90Hierarchy(next)) {
      for (const t of result.added || []) {
        if (t.type === "price") continue;
        const r = v82MetaIndex(next).get(t.id),
          a = v90Activity(next, t);
        if (
          (r?.activity_type &&
            !v90Valid(next, {
              type: r.activity_type,
              category: r.activity_category,
              subcategory: r.activity_subcategory,
            })) ||
          !v90Valid(next, a)
        )
          throw Error(
            "Imported activity lacks a valid classification: " +
              t.id +
              ". Supply Type, Category and Subcategory in the JSON export.",
          );
        if (!r?.activity_type) {
          next = v90Record(next, t, a, null);
          metadataChanges++;
        }
      }
    }
    next = axis78ImportAudit(next, doc);
    const auditChanges =
      (next.activityAudit?.length || 0) - (s.activityAudit?.length || 0);
    if (auditChanges)
      notes.push(
        auditChanges +
          " historical activity audit entries retained; snapshots use original record and account IDs.",
      );
    validate(next);
    return {
      ...result,
      next,
      newAccounts,
      categoryChanges,
      metadataChanges,
      auditChanges,
      notes,
      accountMappings: review.map((r) => ({
        name: r.name,
        target: next.accounts.find(
          (a) => a.id === mapping.get(r.name.toLowerCase()),
        )?.name,
        count: r.count,
      })),
    };
  }
  function portableImport(s, rows) {
    const existing = new Map(s.transactions.map((t) => [t.id, t])),
      ids = new Set(),
      added = [],
      skipped = [],
      updated = [];
    for (const t of rows) {
      if (!t || typeof t.id !== "string" || !t.id.trim() || ids.has(t.id))
        throw Error("Invalid or duplicate portable transaction ID.");
      ids.add(t.id);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(t.date) ||
        !Number.isFinite(Date.parse(t.date)) ||
        new Date(t.date).toISOString().slice(0, 10) !== t.date ||
        t.date > iso()
      )
        throw Error("Invalid portable transaction date: " + t.id);
      const prev = existing.get(t.id);
      if (prev) {
        if (F7.equal(prev, t)) {
          skipped.push(t);
          continue;
        }
        if (
          !F7.equal({ ...v102Strip(prev), category: t.category }, v102Strip(t))
        )
          throw Error(
            "Existing transaction differs: " + t.id + ". No changes made.",
          );
        const oldMeta = v102Meta(prev),
          newMeta = v102Meta(t);
        if (
          Object.keys(oldMeta).length &&
          Object.keys(newMeta).length &&
          !F7.equal(oldMeta, newMeta)
        )
          throw Error(
            "Existing earnings attribution differs: " +
              t.id +
              ". No changes made.",
          );
        const merged = { ...t, ...oldMeta };
        if (F7.equal(prev, merged)) skipped.push(prev);
        else updated.push(merged);
      } else added.push(t);
    }
    const replacements = new Map(updated.map((t) => [t.id, t]));
    const next = {
      ...s,
      transactions: [
        ...s.transactions.map((t) => replacements.get(t.id) || t),
        ...added,
      ],
    };
    validate(next);
    return { next, added, updated, skipped };
  }
  function importPreview(s, text, keepSourceIds = false) {
    let { raw } = parseExchange(text);
    let seen = new Map(s.transactions.map((t) => [t.id, t])),
      prints = new Set(s.transactions.map(fingerprint)),
      added = [],
      skipped = [],
      updated = [];
    const account = (x) => {
      if (typeof x !== "string" || !x.trim())
        throw Error("Missing account name.");
      let v = x.trim(),
        matches = s.accounts.filter((a) =>
          [a.name, ...(a.aliases || [])].some(
            (n) => n.trim().toLowerCase() === v.toLowerCase(),
          ),
        );
      let direct = s.accounts.find((a) => a.id === v);
      if (direct) return direct.id;
      if (matches.length !== 1)
        throw Error(
          "Unknown or ambiguous account: " +
            v +
            ". Create or rename the account first.",
        );
      return matches[0].id;
    };
    const number = (v, label, min = 0) => {
      if (
        v === undefined ||
        v === null ||
        v === "" ||
        !["string", "number"].includes(typeof v) ||
        !Number.isFinite(Number(v)) ||
        Number(v) < min ||
        Number(v) > 1e12
      )
        throw Error("Invalid " + label);
      return Number(v);
    };
    raw.forEach((r, i) => {
      try {
        if (!r || typeof r !== "object" || Array.isArray(r))
          throw Error("Invalid record.");
        if (Object.keys(r).some((k) => !exchangeFields.includes(k)))
          throw Error("Unknown field.");
        let type = r.type;
        if (!Object.prototype.hasOwnProperty.call(labels, type))
          throw Error("Unknown transaction type.");
        let d = r.date;
        if (
          typeof d !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
          !Number.isFinite(Date.parse(d)) ||
          new Date(d).toISOString().slice(0, 10) !== d ||
          d > iso()
        )
          throw Error("Invalid or future date.");
        let t = {
          id: r.id || id(),
          date: d,
          type,
          account: account(r.account),
          amount: 0,
          category:
            r.category ||
            { income: "Other income", expense: "Other", transfer: "Transfer" }[
              type
            ] ||
            labels[type],
          note: r.note || "",
        };
        if (
          typeof t.id !== "string" ||
          !t.id.trim() ||
          typeof t.note !== "string" ||
          typeof t.category !== "string"
        )
          throw Error("Invalid text field.");
        if (
          ["income", "expense"].includes(type) &&
          !categoryList(s).some(
            (c) =>
              c.name === t.category && (c.kind === type || c.kind === "review"),
          ) &&
          ![
            "Transport",
            "Health",
            "Fees",
            "Salary",
            "Bonus",
            "Dividend",
            "Personal item sale",
            "Primary Income",
            "Secondary Income",
            "Additional Income",
            "Revenue",
            "Investment inflow - review",
          ].includes(t.category)
        )
          throw Error("Unsupported category: " + t.category);
        if (["transfer", "asset_transfer"].includes(type)) t.to = account(r.to);
        if (r.destinationDate != null && r.destinationDate !== "") {
          if (type !== "transfer" || !validPostingDate(r.destinationDate))
            throw Error("Invalid receipt date.");
          t.destinationDate = r.destinationDate;
        }
        if (trade(type)) {
          if (typeof r.symbol !== "string" || !r.symbol.trim())
            throw Error("Missing symbol.");
          t.symbol = r.symbol.trim().toUpperCase();
          t.units = type === "price" ? 0 : number(r.units, "units", 1e-12);
          t.price =
            type === "asset_transfer" ? 0 : number(r.price, "price", 1e-12);
          t.fee = ["buy", "sell"].includes(type)
            ? money(number(r.fee === "" || r.fee == null ? 0 : r.fee, "fee"))
            : 0;
          if (["buy", "sell"].includes(type))
            t.amount = money(t.units * t.price);
        } else t.amount = money(number(r.amount, "amount", 0.01));
        if (s.autoRules) t = applyRule(s, t);
        let f = fingerprint(t);
        if (seen.has(t.id)) {
          let prev = seen.get(t.id);
          if (fingerprint(prev) !== f) {
            if (fingerprint({ ...prev, category: t.category }) !== f)
              throw Error(
                "Existing ID has different financial details. Edit the original manually.",
              );
            updated.push(t);
            seen.set(t.id, t);
            return;
          }
          skipped.push(t);
          return;
        }
        if (prints.has(f) && !(keepSourceIds && r.id)) {
          skipped.push(t);
          return;
        }
        seen.set(t.id, t);
        prints.add(f);
        added.push(t);
      } catch (e) {
        throw Error("Row " + (i + 1) + ": " + e.message);
      }
    });
    let replacements = new Map(updated.map((t) => [t.id, t]));
    let next = {
      ...s,
      transactions: [
        ...s.transactions.map((t) =>
          replacements.has(t.id)
            ? { ...t, category: replacements.get(t.id).category }
            : t,
        ),
        ...added,
      ],
    };
    validate(next);
    return { added, skipped, updated, next };
  }
  function categoryMigrationPreview(s, p) {
    if (
      !Array.isArray(p.originals) ||
      !Array.isArray(p.replacements) ||
      !Array.isArray(p.accounts) ||
      !Array.isArray(p.categories) ||
      !p.originals.length
    )
      throw Error("Invalid category migration.");
    const om = new Map(p.originals.map((t) => [t.id, t])),
      rm = new Map(p.replacements.map((t) => [t.id, t]));
    if (
      om.size !== p.originals.length ||
      rm.size !== p.replacements.length ||
      [...rm.keys()].some((k) => !om.has(k))
    )
      throw Error("Invalid migration IDs.");
    const names = new Map(s.accounts.map((a) => [a.id, a.name])),
      current = new Map(s.transactions.map((t) => [t.id, t]));
    const normalizeNamed = (t) => {
      let x = { ...t };
      if (trade(x.type)) {
        x.units = x.type === "price" ? 0 : Number(x.units);
        x.price = x.type === "asset_transfer" ? 0 : Number(x.price);
        x.fee = ["buy", "sell"].includes(x.type)
          ? money(Number(x.fee || 0))
          : 0;
        x.amount = ["buy", "sell"].includes(x.type)
          ? money(x.units * x.price)
          : 0;
      } else {
        x.amount = money(Number(x.amount));
      }
      return x;
    };
    const named = (t) =>
      normalizeNamed({
        ...t,
        account: names.get(t.account),
        ...(t.to ? { to: names.get(t.to) } : {}),
      });
    const matches = (a, b) =>
      !!a && !!b && fingerprint(named(a)) === fingerprint(normalizeNamed(b));
    if (
      [...om.keys()].every((k) =>
        rm.has(k) ? matches(current.get(k), rm.get(k)) : !current.has(k),
      )
    )
      return { next: s, already: true, count: 0, newAccounts: 0 };
    for (const [k, t] of om)
      if (!matches(current.get(k), t))
        throw Error(
          "Migration stopped: original record differs or is missing (" +
            k +
            "). No changes made.",
        );
    let accounts = s.accounts.slice(),
      byName = new Map(accounts.map((a) => [a.name, a.id])),
      newAccounts = 0;
    for (const a of p.accounts) {
      if (!byName.has(a.name)) {
        if (!/^Loan (receivable|payable) · /.test(a.name))
          throw Error("Missing existing account: " + a.name);
        let acc = {
          id: id(),
          name: a.name,
          type: a.type,
          opening: 0,
          owner: "Unassigned",
          aliases: [],
          archived: false,
        };
        accounts.push(acc);
        byName.set(a.name, acc.id);
        newAccounts++;
      }
    }
    const getAccount = (name) => {
      if (!byName.has(name)) throw Error("Unknown account " + name);
      return byName.get(name);
    };
    let transactions = s.transactions.flatMap((t) => {
      if (!om.has(t.id)) return [t];
      if (!rm.has(t.id)) return [];
      let r = normalizeNamed(rm.get(t.id));
      r.account = getAccount(r.account);
      if (r.to) r.to = getAccount(r.to);
      return [r];
    });
    const oldToNew = {
      Utilities: "Utilities & Communications",
      Groceries: "Groceries & Household Supplies",
      Dining: "Dining & Social",
      Household: "Home & Furniture",
      Healthcare: "Health & Fitness",
      Shopping: "Personal Shopping & Care",
      Entertainment: "Entertainment & Hobbies",
      Subscriptions: "Subscriptions & Software",
      "Gifts & Family": "Gifts & Family Support",
      "Taxes & Fees": "Taxes & Financial Fees",
      Other: "Other & Unclassified",
      Lifestyle: "Other & Unclassified",
      "Other income": "Other Income",
      "Additional work": "Secondary Employment",
      Scholarships: "Scholarships & Grants",
      "Gifts received": "Gifts & Family Support received",
      Rewards: "Cashback & Rewards",
    };
    const newNames = new Set(p.categories.map((c) => c.name)),
      oldUsed = new Set(
        transactions
          .filter((t) => ["income", "expense"].includes(t.type))
          .map((t) => t.category),
      );
    let categories = [
      ...p.categories,
      ...categoryList(s).filter(
        (c) => !newNames.has(c.name) && oldUsed.has(c.name),
      ),
    ];
    let budgetMap = new Map();
    for (const b of s.budgets) {
      let k = oldToNew[b.category] || b.category;
      budgetMap.set(k, (budgetMap.get(k) || 0) + b.limit);
    }
    const next = {
      ...s,
      accounts,
      transactions,
      categories,
      budgets: [...budgetMap].map(([category, limit]) => ({ category, limit })),
      classificationMetadata: p.classification_metadata || null,
    };
    // Disable stale rules; they could silently restore legacy categories. Preserve them for manual review.
    if (s.rules?.length) {
      next.preMigrationRules = s.rules;
      next.rules = [];
      next.autoRules = false;
    }
    delete next.lastImport;
    validate(next);
    const a = ledger(s),
      b = ledger(next);
    for (const k of Object.keys(a.balances))
      if (a.balances[k] !== b.balances[k])
        throw Error(
          "Migration would change an existing account balance. No changes made.",
        );
    if (net(s) !== net(next))
      throw Error("Migration would change net worth. No changes made.");
    const sortHold = (x) =>
      JSON.stringify(
        x
          .slice()
          .sort((a, b) =>
            (a.account + "|" + a.symbol).localeCompare(
              b.account + "|" + b.symbol,
            ),
          ),
      );
    if (
      sortHold(a.holdings) !== sortHold(b.holdings) ||
      a.realized !== b.realized
    )
      throw Error(
        "Migration would change investment positions. No changes made.",
      );
    return { next, already: false, count: om.size, newAccounts };
  }
  function reconciliationPreview(s, text) {
    const p = JSON.parse(text);
    if (p?.format === "folio-balance-correction-v1")
      return balanceCorrectionPreview(s, p);
    if (p?.format === "folio-category-migration-v1")
      return categoryMigrationPreview(s, p);
    if (
      p?.format !== "folio-reconciliation-patch-v1" ||
      !Array.isArray(p.originals) ||
      !Array.isArray(p.replacements) ||
      !Array.isArray(p.accounts) ||
      !p.originals.length
    )
      throw Error("Invalid reconciliation patch.");
    const map = new Map(s.transactions.map((t) => [t.id, t])),
      names = new Map(s.accounts.map((a) => [a.id, a.name])),
      orig = new Map(p.originals.map((t) => [t.id, t])),
      nextMap = new Map(p.replacements.map((t) => [t.id, t]));
    if (
      orig.size !== p.originals.length ||
      nextMap.size !== p.replacements.length ||
      [...nextMap.keys()].some((k) => !orig.has(k))
    )
      throw Error("Invalid reconciliation IDs.");
    const named = (t) => ({
      ...t,
      account: names.get(t.account),
      ...(t.to ? { to: names.get(t.to) } : {}),
    });
    const matches = (a, b) =>
      !!a && !!b && fingerprint(named(a)) === fingerprint(b);
    if (
      [...orig.keys()].every((k) =>
        nextMap.has(k) ? matches(map.get(k), nextMap.get(k)) : !map.has(k),
      )
    )
      return { next: s, already: true, count: 0 };
    for (const [k, t] of orig) {
      if (!matches(map.get(k), t))
        throw Error(
          "Patch stopped: original record differs or is missing (" +
            k +
            "). No changes made. Use the latest matching ledger or reconcile that record first.",
        );
    }
    const base = {
      ...s,
      autoRules: false,
      transactions: s.transactions.filter((t) => !orig.has(t.id)),
    };
    const payload = JSON.stringify({
      format: "folio-transactions-v1",
      accounts: p.accounts,
      transactions: p.replacements,
    });
    const rows = accountReview(base, payload),
      choices = rows.map((r) => {
        if (r.matches.length > 1) throw Error("Ambiguous account: " + r.name);
        if (!r.matches.length && !/^Loan (receivable|payable) · /.test(r.name))
          throw Error("Missing existing account: " + r.name);
        return { target: r.matches[0] || "create", type: r.type };
      });
    const result = prepareAccounts(base, payload, choices);
    if (result.added.length !== p.replacements.length)
      throw Error("Patch skipped a replacement; no changes made.");
    let next = { ...result.next };
    if (s.autoRules === undefined) delete next.autoRules;
    else next.autoRules = s.autoRules;
    delete next.lastImport;
    const a = ledger(s),
      b = ledger(next);
    for (const k of Object.keys(a.balances))
      if (a.balances[k] !== b.balances[k])
        throw Error(
          "Patch would change an existing account balance. No changes made.",
        );
    if (net(s) !== net(next))
      throw Error("Patch would change total net worth. No changes made.");
    if (
      JSON.stringify(a.holdings) !== JSON.stringify(b.holdings) ||
      a.realized !== b.realized
    )
      throw Error("Patch would change investment records. No changes made.");
    validate(next);
    return {
      next,
      already: false,
      count: p.originals.length,
      newAccounts: result.newAccounts.length,
    };
  }
  function exchangeRows(s, from, to, account) {
    const names = Object.fromEntries(s.accounts.map((a) => [a.id, a.name]));
    return s.transactions
      .filter(
        (t) =>
          dateMatches(t, from, to, account) &&
          (!account || t.account === account || t.to === account),
      )
      .map((t) => {
        let r = {};
        for (let k of exchangeFields)
          if (t[k] !== undefined)
            r[k] = k === "account" || k === "to" ? names[t[k]] : t[k];
        return r;
      });
  }
  function exchangeAccounts(s, rows) {
    let refs = new Set(rows.flatMap((r) => [r.account, r.to].filter(Boolean)));
    return s.accounts
      .filter((a) => refs.has(a.name))
      .map((a) => ({ name: a.name, type: a.type }));
  }
  function portableExport(s, from, to, account) {
    if (window.AxisActivityAudit) s = window.AxisActivityAudit.compact(s);
    const full = !from && !to && !account,
      names = new Map(s.accounts.map((a) => [a.id, a.name])),
      rows = s.transactions.filter(
        (t) =>
          dateMatches(t, from, to, account) &&
          (!account || t.account === account || t.to === account),
      ),
      refs = new Set(
        rows.flatMap((t) =>
          [t.account, t.to, v102Parent(t.earningsSourceAccount)].filter(
            Boolean,
          ),
        ),
      ),
      ids = new Set(rows.map((t) => t.id));
    return {
      format: "folio-transactions-v1",
      folio_export_version: 7,
      full_history: full,
      ...(full && s.household40 ? { household40: s.household40 } : {}),
      accounts: s.accounts
        .filter((a) => full || refs.has(a.id))
        .map((a) => (full ? { ...a } : { name: a.name, type: a.type })),
      transactions: rows.map((t) => ({
        ...t,
        account: names.get(t.account),
        ...(t.to ? { to: names.get(t.to) } : {}),
        ...(t.earningsSourceAccount
          ? {
              earningsSourceAccount:
                (t.earningsSourceAccount.startsWith(v102LendingPrefix)
                  ? v102LendingPrefix
                  : "") + names.get(v102Parent(t.earningsSourceAccount)),
            }
          : {}),
      })),
      categories: s.categories || categoryList(s),
      ...(full && s.activityAudit ? { activity_audit: s.activityAudit } : {}),
      ...(s.classificationMetadata
        ? {
            classification_metadata: F7.selectMetadata(
              s.classificationMetadata,
              ids,
              full,
            ),
          }
        : {}),
    };
  }
  function exchangeCSV(rows) {
    const cell = (x) => '"' + String(x ?? "").replace(/"/g, '""') + '"';
    return [
      exchangeFields.join(","),
      ...rows.map((r) => exchangeFields.map((k) => cell(r[k])).join(",")),
    ].join("\r\n");
  }
  function v102LegacyExport(doc) {
    return {
      ...doc,
      transactions: doc.transactions.map((t) =>
        t.earningsAttribution === "auto-v1" ? v102Strip(t) : t,
      ),
    };
  }
  function v102SameFullExport(current, incoming) {
    const byId = new Map(current.transactions.map((t) => [t.id, t]));
    const filled = {
      ...incoming,
      transactions: incoming.transactions.map((t) => {
        const prior = byId.get(t.id);
        return prior && !v102Fields.some((k) => t[k] !== undefined)
          ? { ...t, ...v102Meta(prior) }
          : t;
      }),
    };
    return v92Fingerprint(current) === v92Fingerprint(filled);
  }
  function v102Context(s) {
    const rows = displayAccounts(s);
    return {
      rows,
      accounts: new Map(rows.map((a) => [a.id, a])),
      loans: loanIds(s),
      lending: rows.filter((a) => a.virtualLending),
      investments: new Set(portfolioAccounts(s).map((a) => a.id)),
    };
  }
  function v102Infer(s, t, ctx) {
    if (t.type !== "income") return null;
    const a = v90Hierarchy(s) ? v90Activity(s, t, ctx.loans) : null,
      c = catName(s, t),
      note = (t.note || "").trim(),
      posted = ctx.accounts.get(t.account);
    if (
      !posted ||
      a?.excluded ||
      (a && a.type !== "Income") ||
      (!a && (isRecovery(c) || nonOperating.has(c) || reviewed(t)))
    )
      return null;
    const interest = a
      ? a.category === "Investments" && a.subcategory === "Interest"
      : c === "Interest";
    const dividend = a
      ? a.category === "Investments" && a.subcategory === "Dividends"
      : ["Dividend", "Dividends"].includes(c);
    const reward = a
      ? a.category === "Investments" &&
        ["Rewards", "Staking", "Lending"].includes(a.subcategory)
      : ["Rewards", "Investment Rewards"].includes(c);
    const classifiedKind =
      a?.type === "Income" && a.category === "Investments"
        ? v107EarningKind(a.subcategory)
        : "";
    if (
      classifiedKind &&
      t.earningsKind === classifiedKind &&
      t.earningsAttribution === "auto-v1" &&
      t.earningsSourceAccount
    ) {
      const source =
        ctx.accounts.get(t.earningsSourceAccount) ||
        ctx.accounts.get(v102Parent(t.earningsSourceAccount));
      if (source && accountOwner(source) === accountOwner(posted))
        return v102Meta(t);
    }
    const lending = ctx.lending.filter(
      (x) =>
        accountOwner(x) === accountOwner(posted) &&
        (x.parent === posted.id ||
          /^(?:[SC][- ]+)?Coinbase(?: ·)? Cash$/i.test(posted.name)),
    );
    const knownLending =
      /^(?:Retail Defi Lend (?:Reward Payout|Claim Rewards)|Claimed lending reward|Coinbase One lending reward|Coinbase lending reward|Lending reward)(?:\b|$)/i.test(
        note,
      );
    if (
      (reward || interest) &&
      classifiedKind !== "staking" &&
      lending.length === 1 &&
      (knownLending || classifiedKind === "lending")
    )
      return {
        earningsSourceAccount: lending[0].id,
        earningsKind: "lending",
        earningsAttribution: "auto-v1",
      };
    if (
      (reward || interest) &&
      knownLending &&
      t.earningsAttribution === "auto-v1" &&
      t.earningsKind === "lending" &&
      t.earningsSourceAccount?.startsWith(v102LendingPrefix) &&
      !ctx.accounts.has(t.earningsSourceAccount)
    ) {
      const parent = ctx.accounts.get(v102Parent(t.earningsSourceAccount));
      if (
        parent?.type === "Crypto" &&
        accountOwner(parent) === accountOwner(posted)
      )
        return v102Meta(t);
    }
    if (
      (reward || interest) &&
      classifiedKind !== "lending" &&
      (/^Staking Income(?:\b|$)/i.test(note) || classifiedKind === "staking")
    ) {
      const crypto = ctx.rows.filter(
        (x) =>
          x.type === "Crypto" &&
          accountOwner(x) === accountOwner(posted) &&
          (x.id === posted.id || lending.some((l) => l.parent === x.id)),
      );
      if (crypto.length === 1)
        return {
          earningsSourceAccount: crypto[0].id,
          earningsKind: "staking",
          earningsAttribution: "auto-v1",
        };
    }
    if (
      interest &&
      (["Savings", "HYSA", "CD"].includes(posted.type) ||
        ctx.investments.has(posted.id) ||
        /Credit[- ]Builder/i.test(posted.name))
    )
      return {
        earningsSourceAccount: posted.id,
        earningsKind: "interest",
        earningsAttribution: "auto-v1",
      };
    if (dividend && ctx.investments.has(posted.id))
      return {
        earningsSourceAccount: posted.id,
        earningsKind: "dividend",
        earningsAttribution: "auto-v1",
      };
    return null;
  }
  function v102Effective(s, t, ctx) {
    if (t.type !== "income") return null;
    // Explicit metadata imported from a reviewed source takes precedence; automatic metadata is re-evaluated after edits.
    if (t.earningsSourceAccount && t.earningsAttribution !== "auto-v1") {
      const a = v90Hierarchy(s) ? v90Activity(s, t, ctx.loans) : null,
        c = catName(s, t);
      return ctx.accounts.has(t.earningsSourceAccount) &&
        v102Kinds.has(t.earningsKind) &&
        !a?.excluded &&
        (!a || (a.type === "Income" && a.category === "Investments")) &&
        !isRecovery(c) &&
        !nonOperating.has(c)
        ? v102Meta(t)
        : null;
    }
    return v102Infer(s, t, ctx);
  }
  function v102Migrate(s) {
    const ctx = v102Context(s);
    let changed = false;
    const transactions = s.transactions.map((t) => {
      if (t.type !== "income" && v102Fields.every((k) => t[k] === undefined))
        return t;
      const inferred = v102Effective(s, t, ctx);
      const scalar = v102Fields.every(
        (k) =>
          (t[k] === undefined || typeof t[k] === "string") &&
          (inferred?.[k] === undefined || typeof inferred[k] === "string"),
      );
      if (
        scalar
          ? v102Fields.every((k) => t[k] === inferred?.[k])
          : F7.equal(v102Meta(t), inferred || {})
      )
        return t;
      if (
        t.earningsSourceAccount &&
        t.earningsAttribution !== "auto-v1" &&
        t.type === "income"
      )
        return t;
      changed = true;
      return { ...v102Strip(t), ...(inferred || {}) };
    });
    return changed ? { ...s, transactions } : s;
  }
  function v102Rewards(s, source, until = iso()) {
    const ctx = v102Context(s);
    return money(
      s.transactions.reduce((v, t) => {
        if (t.date > until || t.type !== "income") return v;
        const e = v102Effective(s, t, ctx);
        return (
          v +
          (e?.earningsSourceAccount === source && e.earningsKind === "lending"
            ? receipt19(s, t)
            : 0)
        );
      }, 0),
    );
  }
  function v106SameFullExport(current, incoming) {
    const by = new Map(current.transactions.map((t) => [t.id, t]));
    const filled = {
      ...incoming,
      transactions: incoming.transactions.map((t) => {
        const old = by.get(t.id);
        return old ? { ...v106Meta(old), ...t } : t;
      }),
    };
    return v102SameFullExport(current, filled);
  }
  function v106Migrate(input) {
    const s = v102Migrate(input),
      patches = new Map();
    let by = null;
    const patch = (t, meta) => {
      const next = { ...t, ...patches.get(t.id), ...meta };
      if (!F7.equal(next, t)) patches.set(t.id, next);
    };
    for (const t of s.transactions) {
      if (t.type !== "income" || !t.earningsKind) {
        if (t.earningsSourceAsset !== undefined) {
          const clean = { ...t };
          delete clean.earningsSourceAsset;
          patches.set(t.id, clean);
        }
        continue;
      }
      if (t.earningsAttribution === "explicit" || t.linkedEventId) continue;
      let asset = "",
        pair = null;
      if (t.earningsKind === "dividend")
        asset =
          (t.note.match(/\bDIV:([A-Z0-9.\-]+)\(/i) ||
            t.note.match(
              /^IBKR paid cash dividend\s*\|\s*([A-Z0-9.\-]+)\s*$/i,
            ) ||
            [])[1] || "";
      if (
        ["staking", "lending"].includes(t.earningsKind) &&
        t.id.endsWith("-receipt")
      ) {
        if (!by) by = new Map(s.transactions.map((t) => [t.id, t]));
        const base = t.id.slice(0, -8),
          candidate = by.get(base + "-trade") || by.get(base + "-acquisition");
        if (
          candidate?.type === "buy" &&
          candidate.account === t.account &&
          candidate.date === t.date &&
          candidate.amount === t.amount &&
          candidate.fee === 0 &&
          !candidate.linkedEventId &&
          candidate.symbol
        )
          pair = candidate;
      }
      if (t.earningsKind === "staking" && pair) asset = pair.symbol;
      if (
        t.earningsKind === "lending" &&
        t.earningsSourceAccount.startsWith(v102LendingPrefix)
      )
        asset = lendingSymbol;
      if (asset && !t.earningsSourceAsset)
        patch(t, { earningsSourceAsset: asset.toUpperCase() });
      if (pair) {
        const event = "historical-earnings:" + t.id;
        patch(t, {
          linkedEventId: event,
          earningsEventRole: "income",
          earningsEventMode: "historical",
        });
        patch(pair, {
          linkedEventId: event,
          earningsEventRole: "acquisition",
          earningsEventMode: "historical",
        });
      }
    }
    return patches.size
      ? {
          ...s,
          transactions: s.transactions.map((t) => patches.get(t.id) || t),
        }
      : s;
  }
  function v92Enabled(s) {
    return !!s?.classificationMetadata?.v7_0_reorganization;
  }
  function v92Fingerprint(doc) {
    const sort = (xs, key) =>
      (xs || [])
        .slice()
        .sort((a, b) => String(a[key]).localeCompare(String(b[key]), "en"));
    const meta = {
      ...doc.classification_metadata,
      records: sort(doc.classification_metadata?.records, "transaction_id"),
    };
    const canon = (v) =>
      Array.isArray(v)
        ? v.map(canon)
        : v && typeof v === "object"
          ? Object.fromEntries(
              Object.keys(v)
                .sort()
                .map((k) => [k, canon(v[k])]),
            )
          : v;
    const text = JSON.stringify(
      canon({
        accounts: sort(doc.accounts, "id"),
        transactions: sort(doc.transactions, "id"),
        categories: sort(doc.categories, "name"),
        classification_metadata: meta,
      }),
    );
    // Two independent 32-bit checksums guard against accidental overwrites, not authentication.
    let h1 = 2166136261,
      h2 = 0x9e3779b9;
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619);
      h2 = Math.imul(h2 ^ c, 2246822519);
      h2 ^= h2 >>> 13;
    }
    return (
      text.length +
      ":" +
      (h1 >>> 0).toString(16) +
      ":" +
      (h2 >>> 0).toString(16)
    );
  }
  function v92Migration(s, doc) {
    const fail = () => {
      throw Error(
        "Account split requires the exact reviewed source ledger. Your vault may contain newer or changed records. Nothing was overwritten. Export a backup and use a separate empty vault, or reconcile your newer data first.",
      );
    };
    const marker = doc.classification_metadata.v7_0_reorganization;
    if (
      !marker.source_fingerprint ||
      v92Fingerprint(v102LegacyExport(portableExport(s))) !==
        marker.source_fingerprint
    )
      fail();
    const names = new Map(doc.accounts.map((a) => [a.name, a.id]));
    if (names.size !== doc.accounts.length) fail();
    const mapped = doc.transactions.map((t) => ({
      ...t,
      account: names.get(t.account),
      ...(t.to ? { to: names.get(t.to) } : {}),
    }));
    const old = new Map(s.transactions.map((t) => [t.id, t])),
      oldAccounts = new Set(s.accounts.map((a) => a.id));
    const newIds = new Set(mapped.map((t) => t.id));
    if (!s.transactions.every((t) => newIds.has(t.id))) fail();
    const out = {
      ...s,
      accounts: doc.accounts,
      transactions: mapped,
      categories: doc.categories,
      classificationMetadata: doc.classification_metadata,
    };
    validate(out);
    if (net(out) !== net(s)) fail();
    for (const t of out.transactions)
      if (t.type !== "price" && !v90Valid(out, v90Activity(out, t))) fail();
    return {
      next: out,
      v92Reorganization: true,
      added: mapped.filter((t) => !old.has(t.id)),
      updated: mapped.filter(
        (t) => old.has(t.id) && !F7.equal(t, old.get(t.id)),
      ),
      skipped: mapped.filter(
        (t) => old.has(t.id) && F7.equal(t, old.get(t.id)),
      ),
      newAccounts: out.accounts.filter((a) => !oldAccounts.has(a.id)),
      categoryChanges: 2,
      metadataChanges: out.classificationMetadata.records.length,
      notes: [
        "Source verified. Travel, lending classification and statement-backed OnePay split applied; settings retained.",
      ],
      accountMappings: [],
    };
  }
  function v93Migration(s, doc) {
    const fail = () => {
      throw Error(
        "Travel review requires the exact reviewed source ledger. Your vault may contain newer or changed records. Nothing was overwritten. Export a backup and reconcile newer entries first.",
      );
    };
    const marker = doc.classification_metadata.v7_1_travel_review;
    if (
      !marker?.source_fingerprint ||
      v92Fingerprint(v102LegacyExport(portableExport(s))) !==
        marker.source_fingerprint
    )
      fail();
    const names = new Map(doc.accounts.map((a) => [a.name, a.id]));
    if (names.size !== doc.accounts.length) fail();
    const mapped = doc.transactions.map((t) => ({
      ...t,
      account: names.get(t.account),
      ...(t.to ? { to: names.get(t.to) } : {}),
    }));
    const old = new Map(s.transactions.map((t) => [t.id, t])),
      newIds = new Set(mapped.map((t) => t.id));
    if (
      newIds.size !== mapped.length ||
      !s.transactions.every((t) => newIds.has(t.id))
    )
      fail();
    const out = {
      ...s,
      accounts: doc.accounts,
      transactions: mapped,
      categories: doc.categories,
      classificationMetadata: doc.classification_metadata,
    };
    validate(out);
    const before = ledger(s),
      after = ledger(out);
    if (
      net(out) !== net(s) ||
      !F7.equal(before.balances, after.balances) ||
      !F7.equal(before.holdings, after.holdings)
    )
      fail();
    const groups = (rows) => {
      const m = new Map();
      for (const t of rows) {
        const k = JSON.stringify([
          t.date,
          t.type,
          t.account,
          t.to || "",
          t.symbol || "",
        ]);
        m.set(k, money((m.get(k) || 0) + t.amount));
      }
      return Object.fromEntries(m);
    };
    if (!F7.equal(groups(s.transactions), groups(mapped))) fail();
    for (const t of mapped)
      if (t.type !== "price" && !v90Valid(out, v90Activity(out, t))) fail();
    return {
      next: out,
      v92Reorganization: true,
      v93TravelReview: true,
      added: mapped.filter((t) => !old.has(t.id)),
      updated: mapped.filter(
        (t) => old.has(t.id) && !F7.equal(t, old.get(t.id)),
      ),
      skipped: mapped.filter(
        (t) => old.has(t.id) && F7.equal(t, old.get(t.id)),
      ),
      newAccounts: [],
      categoryChanges: 1,
      metadataChanges: out.classificationMetadata.records.length,
      notes: [
        "Source verified. Approved Travel review, one split and Health & Care added. Daily ledger balances preserved.",
      ],
    };
  }
  return {
    csvCells28,
    accountReview,
    axis78ImportAudit,
    prepareAccounts,
    portableImport,
    importPreview,
    reconciliationPreview,
    exchangeRows,
    exchangeAccounts,
    portableExport,
    exchangeCSV,
    v102Context,
    v102Effective,
    v102Migrate,
    v102Rewards,
    v106SameFullExport,
    v106Migrate,
    v92Enabled,
    v92Fingerprint,
    v92Migration,
    v93Migration,
  };
};
