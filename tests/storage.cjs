const { test } = require("node:test");
const assert = require("node:assert/strict");
const createStore = require("../src/storage/local.cjs");

test("a missing device lock falls back to the same operation exactly once", async () => {
  let calls = 0;
  const local = createStore({ navigator: {} });
  assert.equal(await local.deviceLock(async () => ++calls), 1);
  assert.equal(calls, 1);
});

test("storage checks the current revision and reopens after a version change", async () => {
  let opens = 0,
    closed = 0;
  let row = {
    version: 1,
    iterations: 1,
    salt: [1],
    iv: [2],
    cipher: "fixture",
  };
  const db = {
    close() {
      closed++;
    },
    transaction(name, mode) {
      assert.equal(name, "vault");
      assert.equal(mode, "readonly");
      const tx = {
        objectStore: () => ({
          get(slot) {
            assert.equal(slot, "fixture");
            queueMicrotask(() => tx.oncomplete());
            return { result: structuredClone(row) };
          },
        }),
      };
      return tx;
    },
  };
  const platform = {
    indexedDB: {
      open(name, version) {
        assert.equal(name, "folio-private-ledger-storage");
        assert.equal(version, 1);
        opens++;
        const request = { result: db };
        queueMicrotask(() => request.onsuccess());
        return request;
      },
    },
  };
  const a = createStore({ storage: "fixture", platform });
  assert.deepEqual(await a.read(), row);
  await a.assertCurrent();
  assert.equal(opens, 1);
  db.onversionchange();
  assert.equal(closed, 1);
  row = { ...row, cipher: "different fixture" };
  await assert.rejects(a.assertCurrent(), /another tab/);
  assert.equal(opens, 2);
  assert.equal(a.expectedRecord.cipher, "fixture");
  const b = createStore({ storage: "fixture", platform });
  await b.read();
  await b.assertCurrent();
  await assert.rejects(a.assertCurrent(), /another tab/);
});
