const test = require("node:test"),
  assert = require("node:assert/strict");
const preferences = require("../src/services/preferences.cjs"),
  recovery = require("../src/services/recovery.cjs");
function fixture() {
  const slots = new Map(),
    downloads = [],
    session = {
      key: {},
      salt: [2],
      market: {},
      queue: Promise.resolve(),
      vault: { data: { transactions: [] } },
    };
  let id = 0;
  const services = {
    storage: "test",
    sessionStore: async (mode, op) =>
      op({ get: (k) => slots.get(k), put: (v, k) => slots.set(k, v) }),
    window: {
      AxisReliability: require("../reliability"),
      FolioFinance: require("../finance"),
    },
    crypto: { randomUUID: () => String(++id) },
    navigator: {},
    deviceLock: (fn) => fn(),
    assertCurrent: async () => {},
    readDB: async () => null,
    storeLocal: { expectedRecord: null },
    sameRecord: Object.is,
    seal: async (data, key, salt) => ({ cipher: JSON.stringify(data), salt }),
    unseal: async (r) => JSON.parse(r.cipher),
    downloadRecord: (r) => downloads.push(r),
  };
  return { slots, downloads, session, services };
}
test("manual recovery keeps five records and exposes metadata only", async () => {
  const { slots, session, services, downloads } = fixture(),
    r = recovery(session, services);
  for (let i = 0; i < 7; i++) await r.api.createRecovery();
  await r.autoCheckpoint();
  const info = await r.api.recoveryInfo();
  assert.equal(info.points.length, 5);
  assert.deepEqual(Object.keys(info.points[0]), ["id", "createdAt"]);
  await r.api.downloadRecovery(info.points[0].id);
  assert.deepEqual(downloads[0], slots.get("test:axis-recovery-v1")[0].record);
  session.locking = true;
  await assert.rejects(r.api.downloadRecovery(info.points[0].id), /Locked/);
  assert.equal(downloads.length, 1);
});
test("stale recovery writes warn without replacing records", async () => {
  const { services, session, slots } = fixture();
  services.assertCurrent = async () => {
    throw Error("stale");
  };
  const r = recovery(session, services);
  await r.autoCheckpoint();
  assert.match((await r.api.recoveryInfo()).warning, /backup/);
  await assert.rejects(r.api.createRecovery(), /stale/);
  assert.equal(slots.size, 0);
});
test("queued local views stay separate from the ledger and check the live key", async () => {
  const { services, session, slots } = fixture();
  const p = preferences(session, services);
  Object.assign(session.vault, p.api);
  await Promise.all(
    ["A", "B"].map((name) =>
      p.api.changeActivityViews({
        kind: "save",
        name,
        filters: { activityView: "charts" },
      }),
    ),
  );
  assert.deepEqual(
    (await p.api.activityViews()).map((v) => v.name),
    ["A", "B"],
  );
  assert.deepEqual([...slots.keys()], ["test:axis-activity-views-v1"]);
  assert.deepEqual(session.vault.data, { transactions: [] });
  const pending = p.api.changeActivityViews({ kind: "remove", name: "A" });
  session.key = null;
  await assert.rejects(pending, /Locked/);
  await assert.rejects(p.api.activityViews(), /Locked/);
});
