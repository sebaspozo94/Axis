"use strict";
module.exports = function localStore({
  storage,
  platform,
  navigator,
  compact,
  decode,
}) {
  let dbPromise,
    expectedRecord = null;
  const deviceLock = (fn) =>
    navigator.locks?.request
      ? navigator.locks.request(
          "axis-local-vault-write-v1",
          { mode: "exclusive" },
          fn,
        )
      : fn();
  const sameRecord = (a, b) =>
    a === b ||
    (!!a &&
      !!b &&
      a.version === b.version &&
      a.iterations === b.iterations &&
      JSON.stringify(a.salt) === JSON.stringify(b.salt) &&
      JSON.stringify(a.iv) === JSON.stringify(b.iv) &&
      (typeof a.cipher === "string" && typeof b.cipher === "string"
        ? a.cipher === b.cipher
        : JSON.stringify(a.cipher) === JSON.stringify(b.cipher)));
  const stale = () =>
    Error(
      "Local vault changed in another tab. Reload AXIS before editing again.",
    );
  async function assertCurrent() {
    if (!sameRecord(await readDB(), expectedRecord)) throw stale();
  }
  function db() {
    if (!dbPromise)
      dbPromise = new Promise((resolve, reject) => {
        const req = platform.indexedDB.open("folio-private-ledger-storage", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("vault");
        req.onsuccess = () => {
          const d = req.result;
          d.onversionchange = () => {
            d.close();
            dbPromise = null;
          };
          resolve(d);
        };
        req.onerror = () => reject(req.error);
        req.onblocked = () => reject(Error("Close other AXIS tabs and retry."));
      }).catch((e) => {
        dbPromise = null;
        throw e;
      });
    return dbPromise;
  }
  async function readDB() {
    const d = await db();
    return new Promise((resolve, reject) => {
      const tx = d.transaction("vault", "readonly"),
        r = tx.objectStore("vault").get(storage);
      tx.oncomplete = () => resolve(r.result || null);
      tx.onabort = tx.onerror = () =>
        reject(tx.error || Error("Storage read failed"));
    });
  }
  async function writeDB(record, writes = []) {
    const d = await db(),
      expected = expectedRecord;
    await new Promise((resolve, reject) => {
      const tx = d.transaction("vault", "readwrite"),
        o = tx.objectStore("vault"),
        r = o.get(storage);
      let failure = null;
      r.onsuccess = () => {
        if (!sameRecord(r.result || null, expected)) {
          failure = stale();
          tx.abort();
          return;
        }
        for (const { slot, before, after } of writes) {
          const read = o.get(slot);
          read.onsuccess = () => {
            if (!sameRecord(read.result, before)) {
              failure = stale();
              tx.abort();
              return;
            }
            o.put(after, slot);
          };
        }
        o.put(record, storage);
        const check = o.get(storage);
        check.onsuccess = () => {
          if (!sameRecord(check.result, record)) {
            failure = Error("Storage verification failed");
            tx.abort();
          }
        };
      };
      tx.oncomplete = () => resolve();
      tx.onabort = tx.onerror = () =>
        reject(failure || tx.error || Error("Storage write failed"));
    });
    expectedRecord = record;
  }
  function legacy() {
    return JSON.parse(platform.localStorage.getItem(storage) || "null");
  }
  async function read() {
    expectedRecord = await readDB();
    return expectedRecord || legacy();
  }
  async function migrate(record) {
    if (!record) return;
    if (expectedRecord) {
      await assertCurrent();
      return;
    }
    const converted = { ...record, cipher: compact(decode(record.cipher)) };
    await writeDB(converted);
    try {
      platform.localStorage.removeItem(storage);
    } catch (e) {
      console.warn("Legacy copy retained", e);
    }
  }
  async function sessionStore(mode, operation) {
    const d = await db();
    return new Promise((resolve, reject) => {
      const tx = d.transaction("vault", mode),
        req = operation(tx.objectStore("vault"));
      tx.oncomplete = () => resolve(req?.result);
      tx.onerror = tx.onabort = () =>
        reject(tx.error || Error("Trusted session storage failed"));
    });
  }

  return {
    deviceLock,
    sameRecord,
    assertCurrent,
    db,
    readDB,
    writeDB,
    read,
    migrate,
    sessionStore,
    get expectedRecord() {
      return expectedRecord;
    },
  };
};
