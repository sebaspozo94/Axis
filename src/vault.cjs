(() => {
  "use strict";
  const storage = "folio-private-ledger-v2",
    root = document.getElementById("root"),
    enc = new TextEncoder(),
    dec = new TextDecoder();
  let expiresAt = 0,
    key = null,
    salt = null,
    meta = null,
    market = { key: "", historyKey: "", auto: true, lastAttempt: 0 },
    queue = Promise.resolve(),
    timer = null,
    locking = false;
  const encode = (b) => Array.from(new Uint8Array(b));
  const decode = (b) =>
    typeof b === "string"
      ? Uint8Array.from(atob(b), (c) => c.charCodeAt(0))
      : new Uint8Array(b);
  const compact = (b) => {
    let u = new Uint8Array(b),
      parts = [];
    for (let i = 0; i < u.length; i += 32768)
      parts.push(String.fromCharCode(...u.subarray(i, i + 32768)));
    return btoa(parts.join(""));
  };
  const storeLocal = require("./storage/local.cjs")({
    storage,
    platform: window,
    navigator,
    compact,
    decode,
  });
  const {
    deviceLock,
    sameRecord,
    assertCurrent,
    db,
    readDB,
    writeDB,
    read,
    migrate,
    sessionStore,
  } = storeLocal;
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
  async function derive(password, s) {
    const material = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: s, iterations: 600000, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  }
  async function seal(data, k, s) {
    const iv = crypto.getRandomValues(new Uint8Array(12)),
      cipher = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        k,
        enc.encode(JSON.stringify(data)),
      );
    return {
      version: 1,
      iterations: 600000,
      salt: encode(s),
      iv: encode(iv),
      cipher: compact(cipher),
    };
  }
  async function unseal(record, k) {
    if (record.version !== 1 || record.iterations !== 600000)
      throw Error("Unsupported vault");
    return JSON.parse(
      dec.decode(
        await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: decode(record.iv) },
          k,
          decode(record.cipher),
        ),
      ),
    );
  }
  // Trusted device: non-extractable CryptoKey stored in origin-local IndexedDB, never the password.
  const trustedSlot = storage + ":trusted-session-v1",
    dayMs = 24 * 60 * 60 * 1000;
  const readSession = () => sessionStore("readonly", (o) => o.get(trustedSlot));
  const removeSession = () =>
    sessionStore("readwrite", (o) => o.delete(trustedSlot));
  const storeSession = () =>
    sessionStore("readwrite", (o) =>
      o.put({ key, salt: encode(salt), expiresAt }, trustedSlot),
    );
  const recoverySlot = storage + ":axis-recovery-v1",
    diagnosticSlot = storage + ":axis-sync-diagnostics-v1",
    backupSlot = storage + ":axis-backup-status-v1",
    viewsSlot = storage + ":axis-activity-views-v1",
    templatesSlot = storage + ":axis-transaction-templates-v1",
    monthlySlot = storage + ":axis-monthly-checklist-v1",
    paymentsSlot = storage + ":axis-payment-review-v1";
  async function backupStatus(field) {
    try {
      const prev =
        (await sessionStore("readonly", (o) => o.get(backupSlot))) || {};
      await sessionStore("readwrite", (o) =>
        o.put({ ...prev, [field]: Date.now() }, backupSlot),
      );
    } catch {
      /* status is advisory, never block recovery */
    }
  }
  const recoveryRead = async () =>
    (await sessionStore("readonly", (o) => o.get(recoverySlot))) || [];
  async function checkpoint(force = false) {
    if (!key || !vault.data) throw Error("Locked");
    const points = await recoveryRead(),
      now = Date.now();
    if (!force && !window.AxisReliability.due(points, now)) return;
    await assertCurrent();
    const record = await seal(vault.data, key, salt);
    const point = { id: crypto.randomUUID(), createdAt: now, record };
    await sessionStore("readwrite", (o) =>
      o.put(window.AxisReliability.append(points, point), recoverySlot),
    );
  }
  let recoveryWarning = "";
  async function autoCheckpoint() {
    try {
      await checkpoint();
      recoveryWarning = "";
    } catch {
      recoveryWarning =
        "Automatic recovery point could not be saved. Export an encrypted backup.";
    }
  }
  async function recordSync(ok, error) {
    try {
      const old = await sessionStore("readonly", (o) => o.get(diagnosticSlot));
      await sessionStore("readwrite", (o) =>
        o.put(
          window.AxisReliability.syncResult(old, ok, Date.now(), error),
          diagnosticSlot,
        ),
      );
    } catch {}
  }
  function downloadRecord(record, name) {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(record)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function touch() {
    if (!key || locking) return;
    clearTimeout(timer);
    const remaining = expiresAt - Date.now();
    if (remaining <= 0) {
      vault.lock();
      return;
    }
    timer = setTimeout(() => vault.lock(), remaining);
  }
  async function openWithKey(record) {
    vault.data = record ? await unseal(record, key) : window.FolioEmpty();
    if (record) {
      meta = vault.data._folioSync || null;
      delete vault.data._folioSync;
      const prefs = vault.data._folioMarket;
      market =
        prefs && typeof prefs.key === "string"
          ? {
              key: prefs.key,
              historyKey:
                typeof prefs.historyKey === "string"
                  ? prefs.historyKey.slice(0, 256)
                  : "",
              auto: prefs.auto !== false,
              lastAttempt: Number(prefs.lastAttempt) || 0,
              fill66: prefs.fill66,
            }
          : { key: "", historyKey: "", auto: true, lastAttempt: 0 };
      delete vault.data._folioMarket;
      window.FolioLedgerTest.validate(vault.data);
      await migrate(record);
      const migrated = window.AxisActivityAudit.compact(
        window.FolioLedgerTest.v106Migrate(vault.data),
      );
      const base = window.AxisActivityAudit.compact(meta?.base),
        pending = base !== meta?.base;
      if (pending) meta = { ...meta, base, historyPending56: true };
      if (migrated !== vault.data || pending) {
        window.FolioLedgerTest.validate(migrated);
        await vault.save(migrated);
      }
    } else await vault.save(vault.data);
  }
  function showApp(start27) {
    root.innerHTML = "";
    ReactDOM.render(React.createElement(window.FolioApp, { start27 }), root);
    touch();
  }
  function resetKey() {
    key = null;
    salt = null;
    meta = null;
    expiresAt = 0;
    market = { key: "", historyKey: "", auto: true, lastAttempt: 0 };
    vault.data = null;
  }

  async function persist(data, m) {
    await writeDB(
      await seal(
        { ...data, ...(m ? { _folioSync: m } : {}), _folioMarket: market },
        key,
        salt,
      ),
    );
    meta = m;
    vault.data = data;
  }
  // A small sidecar, outside ledger saves, recovery points, exports and sync.
  // Serialize preference edits and count increments even when two tabs are open.
  const navSlot = storage + ":axis-navigation-v1";
  let navQueue49 = Promise.resolve();
  async function navigation49() {
    const k = key;
    if (!k || locking) throw Error("Locked");
    const old = await sessionStore("readonly", (o) => o.get(navSlot));
    return window.AxisNavigation.clean(
      old && sameSalt49(old) ? await unseal(old, k) : null,
    );
  }
  function sameSalt49(record) {
    return (
      !!salt && JSON.stringify(record.salt) === JSON.stringify(encode(salt))
    );
  }
  function changeNavigation49(op) {
    const k = key;
    if (!k || locking) return Promise.reject(Error("Locked"));
    const task = navQueue49.then(async () => {
      for (let retry = 0; retry < 3; retry++) {
        if (k !== key || !salt) throw Error("Locked");
        const before = await sessionStore("readonly", (o) => o.get(navSlot));
        const prefs =
          before && sameSalt49(before) ? await unseal(before, k) : null;
        const next = window.AxisNavigation.change(prefs, op);
        if (
          op.type === "visit" &&
          (!next.show || !next.learn || next.hidden.includes(op.id))
        )
          return next;
        const record = await seal(next, k, salt),
          d = await db();
        const saved = await new Promise((resolve, reject) => {
          const tx = d.transaction("vault", "readwrite"),
            store = tx.objectStore("vault"),
            get = store.get(navSlot);
          let ok = false;
          get.onsuccess = () => {
            if (k === key && sameRecord(get.result || null, before || null)) {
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
  const vault = {
    data: null,
    navigation49,
    changeNavigation49,
    async receipt18(id, file) {
      if (!key || locking) throw Error("Locked");
      const k = key,
        slot =
          storage +
          ":receipt18:" +
          compact(
            await crypto.subtle.digest(
              "SHA-256",
              enc.encode(compact(salt) + JSON.stringify(id)),
            ),
          );
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (
              !key ||
              k !== key ||
              locking ||
              !vault.data.transactions.some((t) => t.id === id)
            )
              throw Error("Reopen this transaction.");
            const previous = await sessionStore("readonly", (o) => o.get(slot));
            if (file === undefined)
              return previous ? unseal(previous, k) : null;
            await assertCurrent();
            if (file && previous)
              throw Error("Receipt already exists. Reopen to view it.");
            if (
              file &&
              (!["image/jpeg", "image/png", "application/pdf"].includes(
                file.type,
              ) ||
                file.size > 2097152 ||
                !file.size)
            )
              throw Error("Select a JPEG, PNG or PDF up to 2 MB.");
            const data = file
                ? { type: file.type, bytes: compact(await file.arrayBuffer()) }
                : null,
              record = data ? await seal(data, k, salt) : null;
            if (k !== key || locking) throw Error("Locked");
            await sessionStore("readwrite", (o) =>
              record ? o.add(record, slot) : o.delete(slot),
            );
            return data;
          }),
        );
      queue = task.then(
        () => {},
        () => {},
      );
      return task;
    },
    async paymentReviews() {
      if (!key || locking) throw Error("Locked");
      const record = await sessionStore("readonly", (o) => o.get(paymentsSlot));
      return record ? await unseal(record, key) : [];
    },
    changePaymentReview(op) {
      if (!key || locking) return Promise.reject(Error("Locked"));
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (!key || locking) throw Error("Locked");
            await assertCurrent();
            const previous = await sessionStore("readonly", (o) =>
                o.get(paymentsSlot),
              ),
              rows = window.FolioLedgerTest.axis120MatchChange(
                vault.data,
                previous ? await unseal(previous, key) : [],
                op,
              ),
              record = await seal(rows, key, salt),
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
      queue = task.then(
        () => {},
        () => {},
      );
      return task;
    },
    async monthlyChecklist() {
      if (!key || locking) throw Error("Locked");
      const record = await sessionStore("readonly", (o) => o.get(monthlySlot));
      return record ? await unseal(record, key) : {};
    },
    changeMonthlyChecklist(op) {
      if (!key || locking) return Promise.reject(Error("Locked"));
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (!key || locking) throw Error("Locked");
            await assertCurrent();
            const previous = await sessionStore("readonly", (o) =>
                o.get(monthlySlot),
              ),
              rows = window.FolioLedgerTest.axis111ChecklistChange(
                previous ? await unseal(previous, key) : {},
                op,
              ),
              record = await seal(rows, key, salt);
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
      queue = task.then(
        () => {},
        () => {},
      );
      return task;
    },
    async csvMaps69() {
      if (!key || locking) throw Error("Locked");
      const row = await sessionStore("readonly", (o) =>
        o.get(storage + ":csvMaps69"),
      );
      return row && sameSalt49(row) ? await unseal(row, key) : [];
    },
    saveCsvMap69(mapping) {
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (!key || locking) throw Error("Locked");
            await assertCurrent();
            const prior = await vault.csvMaps69(),
              rows = [
                mapping,
                ...prior.filter((x) => x.signature !== mapping.signature),
              ].slice(0, 12);
            const row = await seal(rows, key, salt);
            await sessionStore("readwrite", (o) =>
              o.put(row, storage + ":csvMaps69"),
            );
          }),
        );
      queue = task.catch(() => {});
      return task;
    },
    async transactionTemplates() {
      if (!key || locking) throw Error("Locked");
      const record = await sessionStore("readonly", (o) =>
        o.get(templatesSlot),
      );
      return record ? await unseal(record, key) : [];
    },
    changeTransactionTemplates(op) {
      if (!key || locking) return Promise.reject(Error("Locked"));
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (!key || locking) throw Error("Locked");
            await assertCurrent();
            const rows = window.FolioLedgerTest.axis95ChangeTemplates(
                vault.data,
                await vault.transactionTemplates(),
                op,
              ),
              record = await seal(rows, key, salt);
            await sessionStore("readwrite", (o) =>
              o.put(record, templatesSlot),
            );
            return rows;
          }),
        );
      queue = task.then(
        () => {},
        () => {},
      );
      return task;
    },
    async activityViews() {
      if (!key || locking) throw Error("Locked");
      const record = await sessionStore("readonly", (o) => o.get(viewsSlot));
      return record ? await unseal(record, key) : [];
    },
    changeActivityViews(op) {
      if (!key || locking) return Promise.reject(Error("Locked"));
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (!key || locking) throw Error("Locked");
            const rows = window.FolioFinance.changeViews(
              await vault.activityViews(),
              op,
            );
            const record = await seal(rows, key, salt);
            await sessionStore("readwrite", (o) => o.put(record, viewsSlot));
            return rows;
          }),
        );
      queue = task.then(
        () => {},
        () => {},
      );
      return task;
    },
    previewConflicts(progress) {
      if (!key || locking || !meta)
        return Promise.reject(Error("Connect synchronization first."));
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (!key || locking) throw Error("Locked");
            await assertCurrent();
            return window.FolioSync.previewConflicts(
              vault.data,
              meta,
              progress,
            );
          }),
        );
      queue = task.then(
        () => {},
        () => {},
      );
      return task;
    },
    async recoveryInfo() {
      if (!key || locking) throw Error("Locked");
      return {
        points: (await recoveryRead()).map(({ id, createdAt }) => ({
          id,
          createdAt,
        })),
        warning: recoveryWarning,
        sync: await sessionStore("readonly", (o) => o.get(diagnosticSlot)),
        backup: await sessionStore("readonly", (o) => o.get(backupSlot)),
        current: sameRecord(await readDB(), storeLocal.expectedRecord),
        crossTabLock: !!navigator.locks?.request,
        pending: meta
          ? !window.FolioSync.eq(window.FolioSync.clean(vault.data), meta.base)
          : null,
      };
    },
    markBackupVerified() {
      return backupStatus("verifiedAt");
    },
    createRecovery() {
      if (!key || locking) return Promise.reject(Error("Locked"));
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            await checkpoint(true);
            recoveryWarning = "";
          }),
        );
      queue = task;
      return task;
    },
    async downloadRecovery(id) {
      if (!key || locking) throw Error("Locked");
      const point = (await recoveryRead()).find((p) => p.id === id);
      if (!point || !key || locking) throw Error("Recovery point unavailable");
      downloadRecord(
        point.record,
        "axis-recovery-" +
          new Date(point.createdAt).toISOString().replace(/[:.]/g, "-") +
          ".json",
      );
    },
    marketPrefs: () => ({ ...market }),
    saveMarketPrefs(p) {
      if (!key || locking) return Promise.reject(Error("Locked"));
      const next = {
        key: String(p.key || "").slice(0, 256),
        historyKey:
          typeof p.historyKey === "string"
            ? p.historyKey.slice(0, 256)
            : market.historyKey || "",
        auto: p.auto !== false,
        lastAttempt: Number.isFinite(p.lastAttempt) ? p.lastAttempt : 0,
        fill66: p.fill66 ?? market.fill66,
      };
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (!key || locking) throw Error("Locked");
            await assertCurrent();
            await writeDB(
              await seal(
                {
                  ...vault.data,
                  ...(meta ? { _folioSync: meta } : {}),
                  _folioMarket: next,
                },
                key,
                salt,
              ),
            );
            market = next;
          }),
        );
      queue = task;
      return task;
    },
    linked: () => !!meta,
    syncFormat: () => (meta?.format === 2 ? 2 : meta ? 1 : null),
    sync(opts, progress) {
      if (!key || locking) return Promise.reject(Error("Locked"));
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            if (!key || locking) throw Error("Locked");
            try {
              await assertCurrent();
              if (opts?.resolution) await checkpoint(true);
              else await autoCheckpoint();
              const result = opts?.resolution
                ? meta
                  ? await window.FolioSync.run(vault.data, meta, persist, {
                      resolution: opts.resolution,
                      progress,
                    })
                  : (() => {
                      throw Error("Connect synchronization first.");
                    })()
                : opts?.upgradeCompression === true
                  ? meta
                    ? await window.FolioSync.run(vault.data, meta, persist, {
                        upgrade: true,
                        progress,
                      })
                    : (() => {
                        throw Error("Connect synchronization first.");
                      })()
                  : opts
                    ? await window.FolioSync.connect(
                        opts,
                        vault.data,
                        meta,
                        persist,
                        progress,
                      )
                    : meta
                      ? await window.FolioSync.run(vault.data, meta, persist, {
                          progress,
                        })
                      : { data: vault.data };
              const migrated = window.FolioLedgerTest.v106Migrate(result.data);
              if (migrated !== result.data) {
                window.FolioLedgerTest.validate(migrated);
                await persist(migrated, meta);
              }
              if (opts || meta) await recordSync(true);
              return migrated;
            } catch (e) {
              await recordSync(false, e);
              throw e;
            }
          }),
        );
      queue = task.then(
        () => {},
        () => {},
      );
      return task;
    },
    save(
      data,
      {
        forceRecovery = false,
        requireUnlinked = false,
        changeCategoryPrefs,
        priceFill66,
      } = {},
    ) {
      if (!key || locking) return Promise.reject(Error("Locked"));
      const snapshot = JSON.parse(
          JSON.stringify(window.AxisActivityAudit.compact(data)),
        ),
        k = key,
        s = salt;
      const task = queue
        .catch(() => {})
        .then(() =>
          deviceLock(async () => {
            await assertCurrent();
            if (requireUnlinked && meta)
              throw Error(
                "Cloud synchronization connected. Replacement blocked.",
              );
            if (forceRecovery) await checkpoint(true);
            else if (storeLocal.expectedRecord) await autoCheckpoint();
            // Commit progress with the prices it describes. It remains local to this device.
            const prefs = priceFill66
              ? { ...market, fill66: priceFill66 }
              : market;
            await writeDB(
              await seal(
                {
                  ...snapshot,
                  ...(meta ? { _folioSync: meta } : {}),
                  _folioMarket: prefs,
                },
                k,
                s,
              ),
              await categorySlots56(changeCategoryPrefs, k, s),
            );
            market = prefs;
            vault.data = snapshot;
          }),
        );
      queue = task;
      return task;
    },
    async readBackup(record, password) {
      if (
        !record ||
        record.version !== 1 ||
        record.iterations !== 600000 ||
        !Array.isArray(record.salt) ||
        record.salt.length !== 16 ||
        !record.salt.every((b) => Number.isInteger(b) && b >= 0 && b <= 255) ||
        !Array.isArray(record.iv) ||
        record.iv.length !== 12 ||
        !record.iv.every((b) => Number.isInteger(b) && b >= 0 && b <= 255) ||
        !(
          (Array.isArray(record.cipher) &&
            record.cipher.length >= 16 &&
            record.cipher.length <= 100000000 &&
            record.cipher.every(
              (b) => Number.isInteger(b) && b >= 0 && b <= 255,
            )) ||
          (typeof record.cipher === "string" &&
            record.cipher.length >= 24 &&
            record.cipher.length <= 100000000)
        )
      )
        throw Error("Invalid backup file");
      const k = await derive(password, decode(record.salt));
      let data;
      try {
        data = await unseal(record, k);
      } catch {
        throw Error("Incorrect backup password or damaged file");
      }
      delete data._folioSync;
      delete data._folioMarket;
      window.FolioLedgerTest.validate(data);
      return data;
    },
    async backup() {
      await queue.catch(() => {});
      if (!key) throw Error("Locked");
      const record = await seal(vault.data, key, salt);
      const url = URL.createObjectURL(
        new Blob([JSON.stringify({ ...record, cipher: record.cipher })], {
          type: "application/json",
        }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download =
        "axis-encrypted-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      await backupStatus("preparedAt");
    },
    async lock() {
      if (locking || !key) return;
      locking = true;
      clearTimeout(timer);
      try {
        await queue;
        await navQueue49;
      } catch {
        locking = false;
        alert("Last save failed. Please retry before locking.");
        return;
      }
      try {
        await removeSession();
      } catch (e) {
        locking = false;
        alert("Could not revoke this device session. Please retry Lock vault.");
        return;
      }
      ReactDOM.unmountComponentAtNode(root);
      resetKey();
      locking = false;
      gate(false);
    },
  };
  window.FolioVault = vault;
  async function gate(allowRestore = true) {
    let record;
    root.textContent = "Opening local storage…";
    try {
      record = await read();
    } catch {
      root.textContent = "Vault storage is unavailable or corrupted.";
      return;
    }
    const exists = !!record;
    if (record && allowRestore) {
      try {
        const saved = await readSession();
        if (
          saved &&
          saved.key instanceof CryptoKey &&
          !saved.key.extractable &&
          Number.isFinite(saved.expiresAt) &&
          saved.expiresAt > Date.now() &&
          saved.expiresAt <= Date.now() + dayMs &&
          JSON.stringify(saved.salt) === JSON.stringify(record.salt)
        ) {
          key = saved.key;
          salt = decode(record.salt);
          expiresAt = saved.expiresAt;
          await openWithKey(record);
          showApp();
          return;
        }
        if (saved) await removeSession();
      } catch (e) {
        resetKey();
        try {
          await removeSession();
        } catch {}
        console.warn("Trusted session could not restore", e);
      }
    }
    root.innerHTML = `<main class="gate"><div class="card"><div class="brand-mark">A</div><h1 style="margin:20px 0">AXIS</h1><p class="muted">Your private financial workspace.</p><form id="unlock" style="display:grid;gap:16px;margin-top:24px">${exists ? "" : '<label class="field">Start on this device<select id="start27"><option value="new">Create a new vault</option><option value="restore">Restore encrypted backup</option><option value="join">Connect existing vault</option></select></label><small id="help27">Your vault is stored in this browser.</small>'}<label class="field"><span>${exists ? "Password" : "Create a password (12+ characters)"}</span><input id="pass" type="password" required ${exists ? "" : 'minlength="12"'} autocomplete="${exists ? "current-password" : "new-password"}"></label><label style="display:flex;align-items:center;gap:8px"><input id="trust24" type="checkbox"> Remember this device for 24 hours</label><p class="fine">Only use on a private device. Anyone with access to this browser can open the vault during that period. Lock vault ends this session immediately.</p><button class="btn primary" type="submit">${exists ? "Unlock" : "Create vault"}</button><p class="fine" id="status" role="status">Your password protects your vault. Keep it safe; it cannot be recovered.</p></form></div></main>`;
    const start = document.getElementById("start27");
    if (start)
      start.onchange = () => {
        document.getElementById("help27").textContent =
          start.value === "new"
            ? "Your vault is stored in this browser."
            : "Create a local password for this browser first. Then " +
              (start.value === "join"
                ? "join your private sync repository."
                : "verify and restore your encrypted backup.");
        document.querySelector("#unlock button").textContent =
          start.value === "new"
            ? "Create vault"
            : "Continue to " +
              (start.value === "join" ? "connection" : "recovery");
      };
    document.getElementById("unlock").onsubmit = async (e) => {
      e.preventDefault();
      const btn = e.currentTarget.querySelector("button"),
        status = document.getElementById("status"),
        pass = document.getElementById("pass"),
        remember = document.getElementById("trust24").checked;
      const path = start?.value;
      if (start) start.disabled = true;
      btn.disabled = true;
      status.textContent = "Opening vault…";
      try {
        if (!crypto.subtle) throw Error("Open this app over HTTPS.");
        const record = await read();
        salt = record
          ? decode(record.salt)
          : crypto.getRandomValues(new Uint8Array(16));
        key = await derive(pass.value, salt);
        expiresAt = Date.now() + (remember ? dayMs : 300000);
        await openWithKey(record);
        try {
          await removeSession();
          if (remember) await storeSession();
        } catch (e) {
          console.warn("Device cannot retain unlock across reloads", e);
          alert(
            "This browser could not remember the unlock. AXIS will remain open for this session, but may request the password after a reload.",
          );
        }
        pass.value = "";
        showApp(record ? undefined : path);
      } catch (err) {
        resetKey();
        status.textContent =
          "Could not open vault: " +
          (err.name === "OperationError"
            ? "Incorrect password or damaged data."
            : err.message);
        btn.disabled = false;
        if (start) start.disabled = false;
      }
    };
  }
  for (const ev of ["pointerdown", "keydown", "touchstart"])
    document.addEventListener(ev, touch, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) touch();
  });
  window.addEventListener("pageshow", touch);
  gate();
  if ("serviceWorker" in navigator)
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .catch((e) => console.warn("Offline installation failed", e));
})();
