"use strict";
module.exports = function preferences(session, services) {
  const {
    storage,
    sessionStore,
    unseal,
    seal,
    window,
    encode,
    db,
    sameRecord,
    deviceLock,
    assertCurrent,
    writeDB,
  } = services;
  const viewsSlot = storage + ":axis-activity-views-v1",
    templatesSlot = storage + ":axis-transaction-templates-v1",
    monthlySlot = storage + ":axis-monthly-checklist-v1",
    paymentsSlot = storage + ":axis-payment-review-v1";
  // Write renamed local templates and saved filters in the same transaction as
  // the ledger. Check all three versions before committing in a second tab.
  async function categorySlots56(change, k, s) {
    const writes = [];
    if (change)
      for (const [slot, name] of [
        [templatesSlot, "templates"],
        [viewsSlot, "views"],
      ]) {
        const before = await sessionStore("readonly", (o) => o.get(slot));
        if (!before) continue;
        const rows = await unseal(before, k),
          next = rows.map((row) => change(name, row));
        if (next.some((row, i) => row !== rows[i]))
          writes.push({ slot, before, after: await seal(next, k, s) });
      }
    return writes;
  }
  const navSlot = storage + ":axis-navigation-v1";
  let navQueue49 = Promise.resolve();
  async function navigation49() {
    const k = session.key;
    if (!k || session.locking) throw Error("Locked");
    const old = await sessionStore("readonly", (o) => o.get(navSlot));
    return window.AxisNavigation.clean(
      old && sameSalt49(old) ? await unseal(old, k) : null,
    );
  }
  function sameSalt49(record) {
    return (
      !!session.salt &&
      JSON.stringify(record.salt) === JSON.stringify(encode(session.salt))
    );
  }
  function changeNavigation49(op) {
    const k = session.key;
    if (!k || session.locking) return Promise.reject(Error("Locked"));
    const task = navQueue49.then(async () => {
      for (let retry = 0; retry < 3; retry++) {
        if (k !== session.key || !session.salt) throw Error("Locked");
        const before = await sessionStore("readonly", (o) => o.get(navSlot));
        const prefs =
          before && sameSalt49(before) ? await unseal(before, k) : null;
        const next = window.AxisNavigation.change(prefs, op);
        if (
          op.type === "visit" &&
          (!next.show || !next.learn || next.hidden.includes(op.id))
        )
          return next;
        const record = await seal(next, k, session.salt),
          d = await db();
        const saved = await new Promise((resolve, reject) => {
          const tx = d.transaction("vault", "readwrite"),
            store = tx.objectStore("vault"),
            get = store.get(navSlot);
          let ok = false;
          get.onsuccess = () => {
            if (
              k === session.key &&
              sameRecord(get.result || null, before || null)
            ) {
              store.put(record, navSlot);
              ok = true;
            }
          };
          tx.oncomplete = () => resolve(ok);
          tx.onerror = tx.onabort = () =>
            reject(tx.error || Error("Shortcut preferences unavailable."));
        });
        if (saved) return next;
      }
      throw Error("Shortcut preferences changed in another tab.");
    });
    navQueue49 = task.then(
      () => {},
      () => {},
    );
    return task;
  }
  return {
    categorySlots56,
    drain: () => navQueue49,
    api: {
      navigation49,
      changeNavigation49,
      async paymentReviews() {
        if (!session.key || session.locking) throw Error("Locked");
        const record = await sessionStore("readonly", (o) =>
          o.get(paymentsSlot),
        );
        return record ? await unseal(record, session.key) : [];
      },
      changePaymentReview(op) {
        if (!session.key || session.locking)
          return Promise.reject(Error("Locked"));
        const task = session.queue
          .catch(() => {})
          .then(() =>
            deviceLock(async () => {
              if (!session.key || session.locking) throw Error("Locked");
              await assertCurrent();
              const previous = await sessionStore("readonly", (o) =>
                  o.get(paymentsSlot),
                ),
                rows = window.FolioLedgerTest.axis120MatchChange(
                  session.vault.data,
                  previous ? await unseal(previous, session.key) : [],
                  op,
                ),
                record = await seal(rows, session.key, session.salt),
                d = await db();
              await new Promise((resolve, reject) => {
                const tx = d.transaction("vault", "readwrite"),
                  o = tx.objectStore("vault"),
                  r = o.get(paymentsSlot);
                let failure;
                r.onsuccess = () => {
                  if (!sameRecord(r.result || null, previous || null)) {
                    failure = Error(
                      "Payment review changed in another tab. Reopen the review.",
                    );
                    tx.abort();
                    return;
                  }
                  o.put(record, paymentsSlot);
                };
                tx.oncomplete = resolve;
                tx.onabort = tx.onerror = () =>
                  reject(
                    failure || tx.error || Error("Payment review save failed"),
                  );
              });
              return rows;
            }),
          );
        session.queue = task.then(
          () => {},
          () => {},
        );
        return task;
      },
      async monthlyChecklist() {
        if (!session.key || session.locking) throw Error("Locked");
        const record = await sessionStore("readonly", (o) =>
          o.get(monthlySlot),
        );
        return record ? await unseal(record, session.key) : {};
      },
      changeMonthlyChecklist(op) {
        if (!session.key || session.locking)
          return Promise.reject(Error("Locked"));
        const task = session.queue
          .catch(() => {})
          .then(() =>
            deviceLock(async () => {
              if (!session.key || session.locking) throw Error("Locked");
              await assertCurrent();
              const previous = await sessionStore("readonly", (o) =>
                  o.get(monthlySlot),
                ),
                rows = window.FolioLedgerTest.axis111ChecklistChange(
                  previous ? await unseal(previous, session.key) : {},
                  op,
                ),
                record = await seal(rows, session.key, session.salt);
              const d = await db();
              await new Promise((resolve, reject) => {
                const tx = d.transaction("vault", "readwrite"),
                  o = tx.objectStore("vault"),
                  r = o.get(monthlySlot);
                let failure;
                r.onsuccess = () => {
                  if (!sameRecord(r.result || null, previous || null)) {
                    failure = Error(
                      "Checklist changed in another tab. Reopen the review.",
                    );
                    tx.abort();
                    return;
                  }
                  o.put(record, monthlySlot);
                };
                tx.oncomplete = resolve;
                tx.onabort = tx.onerror = () =>
                  reject(failure || tx.error || Error("Checklist save failed"));
              });
              return rows;
            }),
          );
        session.queue = task.then(
          () => {},
          () => {},
        );
        return task;
      },
      async csvMaps69() {
        if (!session.key || session.locking) throw Error("Locked");
        const row = await sessionStore("readonly", (o) =>
          o.get(storage + ":csvMaps69"),
        );
        return row && sameSalt49(row) ? await unseal(row, session.key) : [];
      },
      saveCsvMap69(mapping) {
        const task = session.queue
          .catch(() => {})
          .then(() =>
            deviceLock(async () => {
              if (!session.key || session.locking) throw Error("Locked");
              await assertCurrent();
              const prior = await session.vault.csvMaps69(),
                rows = [
                  mapping,
                  ...prior.filter((x) => x.signature !== mapping.signature),
                ].slice(0, 12);
              const row = await seal(rows, session.key, session.salt);
              await sessionStore("readwrite", (o) =>
                o.put(row, storage + ":csvMaps69"),
              );
            }),
          );
        session.queue = task.catch(() => {});
        return task;
      },
      async transactionTemplates() {
        if (!session.key || session.locking) throw Error("Locked");
        const record = await sessionStore("readonly", (o) =>
          o.get(templatesSlot),
        );
        return record ? await unseal(record, session.key) : [];
      },
      changeTransactionTemplates(op) {
        if (!session.key || session.locking)
          return Promise.reject(Error("Locked"));
        const task = session.queue
          .catch(() => {})
          .then(() =>
            deviceLock(async () => {
              if (!session.key || session.locking) throw Error("Locked");
              await assertCurrent();
              const rows = window.FolioLedgerTest.axis95ChangeTemplates(
                  session.vault.data,
                  await session.vault.transactionTemplates(),
                  op,
                ),
                record = await seal(rows, session.key, session.salt);
              await sessionStore("readwrite", (o) =>
                o.put(record, templatesSlot),
              );
              return rows;
            }),
          );
        session.queue = task.then(
          () => {},
          () => {},
        );
        return task;
      },
      async activityViews() {
        if (!session.key || session.locking) throw Error("Locked");
        const record = await sessionStore("readonly", (o) => o.get(viewsSlot));
        return record ? await unseal(record, session.key) : [];
      },
      changeActivityViews(op) {
        if (!session.key || session.locking)
          return Promise.reject(Error("Locked"));
        const task = session.queue
          .catch(() => {})
          .then(() =>
            deviceLock(async () => {
              if (!session.key || session.locking) throw Error("Locked");
              const rows = window.FolioFinance.changeViews(
                await session.vault.activityViews(),
                op,
              );
              const record = await seal(rows, session.key, session.salt);
              await sessionStore("readwrite", (o) => o.put(record, viewsSlot));
              return rows;
            }),
          );
        session.queue = task.then(
          () => {},
          () => {},
        );
        return task;
      },
      marketPrefs: () => ({ ...session.market }),
      saveMarketPrefs(p) {
        if (!session.key || session.locking)
          return Promise.reject(Error("Locked"));
        const next = {
          key: String(p.key || "").slice(0, 256),
          historyKey:
            typeof p.historyKey === "string"
              ? p.historyKey.slice(0, 256)
              : session.market.historyKey || "",
          auto: p.auto !== false,
          lastAttempt: Number.isFinite(p.lastAttempt) ? p.lastAttempt : 0,
          fill66: p.fill66 ?? session.market.fill66,
        };
        const task = session.queue
          .catch(() => {})
          .then(() =>
            deviceLock(async () => {
              if (!session.key || session.locking) throw Error("Locked");
              await assertCurrent();
              await writeDB(
                await seal(
                  {
                    ...session.vault.data,
                    ...(session.meta ? { _folioSync: session.meta } : {}),
                    _folioMarket: next,
                  },
                  session.key,
                  session.salt,
                ),
              );
              session.market = next;
            }),
          );
        session.queue = task;
        return task;
      },
    },
  };
};
