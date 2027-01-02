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
  const decode = (b) => {
    if (typeof b !== "string") return new Uint8Array(b);
    const binary = atob(b);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };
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
  // Large ciphertexts otherwise require expanding every byte into JS arguments.
  async function encodeCipher(cipher) {
    const bytes = new Uint8Array(cipher);
    if (bytes.toBase64) return bytes.toBase64();
    if (bytes.length < 262144 || typeof FileReader === "undefined")
      return compact(cipher);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(",") + 1));
      reader.onerror = () => reject(reader.error);
      reader.onabort = () => reject(Error("Cipher encoding interrupted"));
      reader.readAsDataURL(new Blob([cipher]));
    });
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
      cipher: await encodeCipher(cipher),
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
  const session = {
    get key() {
      return key;
    },
    get salt() {
      return salt;
    },
    get meta() {
      return meta;
    },
    get market() {
      return market;
    },
    set market(value) {
      market = value;
    },
    get locking() {
      return locking;
    },
    get queue() {
      return queue;
    },
    set queue(value) {
      queue = value;
    },
    get vault() {
      return vault;
    },
  };
  const preferences = require("./services/preferences.cjs")(session, {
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
  });
  const recovery = require("./services/recovery.cjs")(session, {
    storage,
    sessionStore,
    window,
    assertCurrent,
    seal,
    crypto,
    sameRecord,
    readDB,
    storeLocal,
    navigator,
    deviceLock,
    downloadRecord,
  });
  const { categorySlots56 } = preferences;
  const { backupStatus, recordSync, checkpoint, autoCheckpoint } = recovery;
  const vault = {
    data: null,
    ...preferences.api,
    ...recovery.api,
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
        await preferences.drain();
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
