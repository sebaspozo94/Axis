"use strict";
module.exports = function createEntry({
  $,
  accountOwner,
  axis120Bulk,
  axis80Memo,
  axis87RoutePrefix,
  axis95TransferMatches,
  button,
  chronological,
  clearMove67,
  clock183,
  syncHours,
  deleteTransactionRecords,
  destinations67,
  displayAccounts,
  expensePath67,
  fold,
  groups29,
  input20,
  iso,
  ledger,
  lendingAccounts,
  lendingSymbol,
  loanAccount,
  method67,
  pair,
  payout67,
  pick20,
  provisional29,
  sub,
  usd,
  v106Event,
  v6Row,
  v6Sign,
  v82MetaIndex,
  v90Activity,
  v90Hierarchy,
  validPostingDate,
  validate,
}) {
  function axis95TransferReview(app) {
    const s = app.state.data,
      rows = axis80Memo(s, ["axis95-transfer-review"], () =>
        axis95TransferMatches(s),
      ),
      names = new Map(s.accounts.map((a) => [a.id, a.name])),
      line = (t) =>
        v6Row(
          names.get(t.account) || t.account,
          t.date + " · " + (t.note || ""),
          v6Sign(t.type === "expense" ? -t.amount : t.amount),
          () => app.setState({ modal: { kind: "transactionDetail", item: t } }),
        );
    return fold(
      "Possible transfer matches · " + rows.length,
      $(
        "p",
        { className: "fine" },
        "Last 90 days: opposite cash directions, equal amount, different active accounts, within 3 days. Only explicit internal-transfer classifications are considered. Verify both statements before correcting. No records are merged or changed automatically.",
      ),
      ...rows
        .slice(0, 30)
        .map(({ out, list, status }) =>
          $(
            "div",
            { className: "v7-note", key: out.id },
            $("b", null, status + " · " + usd(out.amount)),
            line(out),
            ...list.slice(0, 5).map(line),
            list.length > 5 &&
              $(
                "small",
                null,
                "More candidates exist; review the account statements.",
              ),
          ),
        ),
      !rows.length &&
        $("small", null, "No possible transfer pairs in this window."),
      rows.length > 30 && $("small", null, "First 30 groups shown."),
    );
  }
  function transferPreview67(s, from, to, amount, date, arrival) {
    if (!from || !to || !(Number(amount) > 0)) return null;
    const name = (id) =>
      displayAccounts(s).find((a) => a.id === id)?.name || "Account";
    return $(
      "div",
      { className: "preview55", role: "status" },
      pair(name(from), "−" + usd(+amount)),
      pair(name(to), "+" + usd(+amount)),
      pair("Net worth", usd(0)),
      arrival && arrival !== date && sub(date + " → " + arrival),
    );
  }
  function evidence19(s, t) {
    const x = v82MetaIndex(s).get(t.id)?.lending19;
    return x &&
      x.date === t.date &&
      x.amount === t.amount &&
      Number.isFinite(+x.usd) &&
      +x.usd >= 0 &&
      Math.abs(+x.usd - t.amount) <= 0.005001
      ? x
      : null;
  }
  function receipt19(s, t) {
    const x = evidence19(s, t);
    return ["payout", "claim", "morpho"].includes(x?.kind) ? +x.usd : t.amount;
  }
  function extras67(s, z, change, scope = {}, note = null) {
    const move = z.receive === "transfer",
      buy = z.receive === "reinvest",
      to = move ? destinations67(s, z.source, scope) : [];
    const number = (label, k, placeholder = "0.00") =>
      input20(label, "number", z[k] ?? "", (v) => change({ [k]: v }), {
        min: 0,
        step: 0.01,
        inputMode: "decimal",
        placeholder,
      });
    const path = (role, amount) => {
      const h = v90Hierarchy(s)?.Expense;
      if (!h || !(+amount > 0)) return null;
      const selected = expensePath67(s, role, z[role + "Path"]);
      return pick20(
        role === "charge" ? "Fee category" : "Tax category",
        selected
          ? JSON.stringify([selected.category, selected.subcategory])
          : "",
        [
          ["", "Choose category"],
          ...Object.entries(h).flatMap(([c, subs]) =>
            subs.map((v) => [JSON.stringify([c, v]), c + " / " + v]),
          ),
        ],
        (v) => change({ [role + "Path"]: v }),
      );
    };
    const hint = method67(s, z, scope);
    let preview;
    if (z.source && z.sourceAsset && z.receive && +z.amount > 0)
      try {
        const p = payout67(s, z, scope);
        preview = $(
          "div",
          { className: "preview55", role: "status" },
          ...p.lines.map(([k, v]) => pair(k, v)),
          sub(
            p.count +
              " record" +
              (p.count === 1 ? "" : "s") +
              " · 1 income event",
          ),
        );
      } catch (e) {
        preview = sub(e.message);
      }
    return [
      hint &&
        (hint.receive !== z.receive || (move && hint.moveTo !== z.moveTo)) &&
        button(
          "Use last method · " + hint.label,
          () =>
            change({
              ...clearMove67,
              receive: hint.receive,
              moveTo: hint.moveTo,
              buyUnits: "",
            }),
          "text",
        ),
      move &&
        pick20(
          "Transfer to",
          z.moveTo || "",
          [["", "Choose destination"], ...to.map((a) => [a.id, a.name])],
          (moveTo) => change({ moveTo }),
        ),
      $(
        "details",
        null,
        $("summary", null, "Additional details"),
        note,
        (move || buy) &&
          number(
            move ? "Transfer amount ($)" : "Reinvest amount ($)",
            "portion",
            "All after deductions",
          ),
        move &&
          input20(
            "Withdrawal date",
            "date",
            z.sent || z.date,
            (sent) => change({ sent }),
            { min: z.date, max: iso() },
          ),
        move &&
          input20(
            "Arrival date",
            "date",
            z.arrival || z.sent || z.date,
            (arrival) => change({ arrival }),
            { min: z.sent || z.date, max: iso() },
          ),
        sub(
          "Enter gross earnings above. Deductions reduce the cash available. Any unused amount stays in cash.",
        ),
        number("Tax withheld ($)", "withheld"),
        path("withholding", z.withheld),
        number("Fees ($)", "charge"),
        path("charge", z.charge),
      ),
      preview,
    ];
  }
  function slot183(now) {
    const p = Object.fromEntries(
      clock183.formatToParts(now).map((x) => [x.type, x.value]),
    );
    if (p.minute !== "00" || !syncHours.includes(Number(p.hour))) return "";
    const date = [p.year, p.month, p.day].join("-");
    return p.hour === "18" ? date : date + "T" + p.hour;
  }
  function claim183(app) {
    const day = slot183(Date.now()),
      key = "axis:scheduled-sync:chicago";
    if (!day || app.daily183 === day) return false;
    try {
      if (localStorage.getItem(key) === day) return false;
      localStorage.setItem(key, day);
    } catch {}
    app.daily183 = day;
    return true;
  }
  function choices183(s, source) {
    const vault = lendingAccounts(s).find((a) => a.id === source);
    if (!vault) return [];
    const g = groups29(s).find((x) => x.a.id === vault.parent),
      internal = g?.cash || g?.a;
    return s.accounts
      .filter(
        (a) =>
          !a.archived &&
          !a.closed &&
          !loanAccount(a) &&
          (a === internal ||
            ["Cash", "Checking", "Savings", "HYSA"].includes(a.type)) &&
          accountOwner(a) === accountOwner(vault),
      )
      .map((a) => (a === internal ? { ...a, name: g.a.name + " · Cash" } : a));
  }
  function defaults183(s, source) {
    const vaults = lendingAccounts(s).filter((a) => !a.archived && !a.closed);
    source =
      vaults.find((v) => v.id === source || v.parent === source)?.id ||
      (vaults.length === 1 ? vaults[0].id : "");
    const g = groups29(s).find((x) => x.v?.id === source);
    const internal = g?.cash || g?.a;
    return {
      source,
      destination:
        choices183(s, source).find((a) => a.id === internal?.id)?.id || "",
    };
  }
  function lend183(s, z, eventId) {
    const a = lendingAccounts(s).find(
        (a) => a.id === z.source && !a.archived && !a.closed,
      ),
      amount = Number(z.amount);
    if (!a || !choices183(s, z.source).some((x) => x.id === z.destination))
      throw Error("Choose a lending source and a matching cash account.");
    if (!Number.isFinite(amount) || amount < 0.01)
      throw Error("Enter at least 0.01 USDC.");
    const last = s.transactions
      .filter(
        (t) =>
          t.account === a.parent &&
          t.symbol === lendingSymbol &&
          t.price > 0 &&
          t.date <= z.date &&
          !provisional29(s, t),
      )
      .sort(chronological)
      .at(-1);
    const exact = String(z.shares || "").trim(),
      units = exact ? Number(exact) : amount / (last?.price || 0);
    if (!Number.isFinite(units) || units <= 0)
      throw Error(
        "Enter the vault shares received or first record a lending valuation.",
      );
    const r = v106Event(
      s,
      {
        ...z,
        kind: "lending",
        method: "reinvest",
        target: a.parent,
        targetAsset: lendingSymbol,
        purchaseDate: z.date,
        buyUnits: units,
        buyPrice: exact ? amount / units : last.price,
        fee: 0,
        note: z.note || "USDC lending reward reinvested",
      },
      eventId,
    );
    const m = r.next.classificationMetadata,
      acq = r.records.find((t) => t.type === "buy");
    r.next = {
      ...r.next,
      classificationMetadata: {
        ...m,
        records: m.records.map((t) =>
          t.transaction_id === acq.id
            ? {
                ...t,
                lending19: {
                  kind: "deposit",
                  usd: String(z.amount),
                  date: z.date,
                  amount: acq.amount,
                },
                provisional_quantity_or_proceeds: !exact,
                classification_basis: exact
                  ? "Vault shares supplied"
                  : "Estimated from lending valuation " + last.date,
              }
            : t,
        ),
      },
    };
    validate(r.next);
    return r;
  }
  function selection183(s, ids) {
    const picked = new Set(ids),
      events = new Set(),
      splits = new Set(),
      routes = new Set(),
      meta = v82MetaIndex(s);
    const split = (t) => meta.get(t.id)?.split_from_transaction_id || t.id;
    const initial = s.transactions.filter((t) => picked.has(t.id));
    if (!picked.size || initial.length !== picked.size)
      throw Error("Select current activities.");
    for (const t of initial) {
      if (t.linkedEventId) events.add(t.linkedEventId);
      splits.add(split(t));
      routes.add(
        t.id.startsWith(axis87RoutePrefix)
          ? t.id.slice(axis87RoutePrefix.length)
          : t.id,
      );
    }
    const rows = s.transactions.filter(
      (t) =>
        picked.has(t.id) ||
        events.has(t.linkedEventId) ||
        splits.has(split(t)) ||
        routes.has(t.id) ||
        (t.id.startsWith(axis87RoutePrefix) &&
          routes.has(t.id.slice(axis87RoutePrefix.length))),
    );
    if (rows.length > 500)
      throw Error("Choose up to 500 records including linked entries.");
    if (
      rows.some(
        (t) =>
          t.type === "price" ||
          t.earningsEventMode === "historical" ||
          meta.get(t.id)?.v7_0_bookkeeping_allocation,
      )
    )
      throw Error(
        "Historical links, price records and bookkeeping allocations are protected.",
      );
    return rows;
  }
  function batch183(s, ids, z) {
    const rows = selection183(s, ids),
      keys = new Set(rows.map((t) => t.id)),
      action = z.action;
    if (action === "delete") return deleteTransactionRecords(s, keys);
    if (action === "category" || action === "account")
      return axis120Bulk(
        s,
        [...keys],
        action,
        {
          type: v90Activity(s, rows[0]).type,
          category: z.cat,
          subcategory: z.sub,
        },
        z.dest,
      );
    if (action === "note" && !z.note.trim())
      throw Error("Enter a new description.");
    if (action === "date" && (!validPostingDate(z.day) || z.day > iso()))
      throw Error("Choose a valid date through today.");
    if (!["date", "note"].includes(action)) throw Error("Choose an action.");
    const changed = new Map();
    for (const t of rows) {
      const x =
        action === "note"
          ? { ...t, note: z.note.trim() }
          : { ...t, date: z.day };
      if (action === "date" && t.destinationDate) {
        x.destinationDate = new Date(
          Date.parse(z.day) +
            Date.parse(t.destinationDate) -
            Date.parse(t.date),
        )
          .toISOString()
          .slice(0, 10);
        if (x.destinationDate > iso() || !validPostingDate(x.destinationDate))
          throw Error(
            "The corresponding receipt date is invalid or in the future.",
          );
      }
      changed.set(t.id, x);
    }
    const next = {
        ...s,
        transactions: s.transactions.map((t) => changed.get(t.id) || t),
      },
      m = s.classificationMetadata;
    if (m && action === "date")
      next.classificationMetadata = {
        ...m,
        records: m.records.map((r) =>
          keys.has(r.transaction_id) ? { ...r, date: z.day } : r,
        ),
      };
    delete next.lastImport;
    validate(next);
    ledger(next);
    return next;
  }
  async function worker20(progress) {
    const local = (path) => new URL(path, location.href).href;
    if (!window.Tesseract)
      await new Promise((resolve, reject) => {
        const tag = document.createElement("script");
        tag.src = local("tesseract.min.js");
        tag.onload = resolve;
        tag.onerror = () =>
          reject(Error("Connect once to download the local reader."));
        document.head.appendChild(tag);
      });
    return window.Tesseract.createWorker("eng", 1, {
      workerPath: local("worker.min.js"),
      corePath: local("tesseract-core-lstm.js"),
      langPath: local("./"),
      workerBlobURL: false,
      cacheMethod: "none",
      logger: (m) => {
        if (m.status === "recognizing text")
          progress(Math.round(100 * m.progress));
      },
      errorHandler: () => {},
    });
  }
  async function image20(file) {
    if (
      file.size > 25000000 ||
      !/^image\/(png|jpe?g|webp|heic|heif)$/i.test(file.type)
    )
      throw Error("Choose a screenshot or photo up to 25 MB.");
    const bitmap = await createImageBitmap(file);
    const c = document.createElement("canvas"),
      scale = Math.min(2, 1600 / bitmap.width, 3600 / bitmap.height);
    c.width = Math.round(bitmap.width * scale);
    c.height = Math.round(bitmap.height * scale);
    const g = c.getContext("2d");
    g.fillStyle = "white";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bitmap, 0, 0, c.width, c.height);
    bitmap.close();
    const data = g.getImageData(0, 0, c.width, c.height),
      p = data.data;
    let sum = 0;
    for (let i = 0; i < p.length; i += 4) {
      const y = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
      sum += y;
      p[i] = p[i + 1] = p[i + 2] = y;
    }
    const dark = sum / (p.length / 4) < 120;
    for (let i = 0; i < p.length; i += 4)
      p[i] =
        p[i + 1] =
        p[i + 2] =
          ((dark ? 255 - p[i] : p[i]) - 128) * 1.25 + 128;
    g.putImageData(data, 0, 0);
    return c;
  }
  return {
    axis95TransferReview,
    transferPreview67,
    evidence19,
    receipt19,
    extras67,
    slot183,
    claim183,
    defaults183,
    lend183,
    selection183,
    batch183,
    worker20,
    image20,
  };
};
