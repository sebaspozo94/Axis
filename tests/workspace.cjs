const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const create = require("../src/services/workspace.cjs");
function fixture() {
  const x = {
    online: true,
    visible: true,
    now: Date.parse("2026-07-01T23:00:00Z"),
    vault: { linked: () => true },
    writes: [],
  };
  const entries = new Map();
  x.service = create({
    getVault: () => x.vault,
    getSync: () => ({
      eq: (a, b) => JSON.stringify(a) === JSON.stringify(b),
      clean: (a) => a,
    }),
    storage: () => ({
      getItem: (k) => entries.get(k),
      setItem: (k, v) => entries.set(k, v),
    }),
    online: () => x.online,
    visible: () => x.visible,
    now: () => x.now,
    iso: () => "2026-07-01",
    axis66BackupLimit: 100000000,
    syncHours: [18],
    clock183: new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Chicago",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }),
  });
  x.app = {
    alive: true,
    state: { data: {} },
    setState(p) {
      Object.assign(this.state, p);
    },
    save: (...args) => x.writes.push(args),
  };
  return x;
}
test("scheduled sync skips blocked work, claims once across sessions and clears busy on failure", async () => {
  const x = fixture(),
    run = () => x.service.synchronize(x.app, null, true);
  let calls = 0;
  x.vault.sync = async () => {
    calls++;
    throw Error("test conflict");
  };
  x.online = false;
  await run();
  x.online = true;
  x.visible = false;
  await run();
  x.visible = true;
  x.app.state.modal = {};
  await run();
  x.app.state.modal = null;
  assert.equal(calls, 0);
  await run();
  assert.equal(calls, 1);
  assert.match(x.app.state.syncStatus, /test conflict/);
  assert.equal(x.app.state.busy, false);
  assert.equal(x.app.saving, false);
  delete x.app.daily183;
  await run();
  assert.equal(calls, 1);
  x.now += 86400000;
  x.vault = { linked: () => true, sync: async () => ({ version: 2 }) };
  assert.equal(await run(), true);
  assert.deepEqual(x.app.state.data, { version: 2 });
});
test("restore rejects concurrent changes, keeps write guards and verifies without saving", async () => {
  const x = fixture(),
    base = x.app.state.data,
    d = { accounts: [], transactions: [{ type: "price" }, { type: "income" }] },
    file = { size: 2, text: async () => "{}" };
  x.vault = { linked: () => false, data: d, readBackup: async () => d };
  const run = () => x.service.restore(x.app, base, file, "synthetic");
  assert.deepEqual(await x.service.verify(file, "synthetic"), {
    accounts: 0,
    activities: 1,
    prices: 1,
    same: true,
    date: "2026-07-01",
  });
  await assert.rejects(x.service.verify({ size: 100000001 }, ""), /100 MB/);
  x.app.saving = true;
  await assert.rejects(run(), /changed/);
  x.app.saving = false;
  x.vault.linked = () => true;
  await assert.rejects(run(), /changed/);
  x.vault.linked = () => false;
  x.vault.readBackup = async () => {
    x.app.state.data = {};
    return d;
  };
  await assert.rejects(run(), /changed/);
  assert.equal(x.writes.length, 0);
  x.app.state.data = base;
  x.vault.readBackup = async () => d;
  await run();
  assert.deepEqual(x.writes, [
    [d, { forceRecovery: true, requireUnlinked: true }],
  ]);
});
test("screen, panel and widget sources isolate vault and storage access", () => {
  for (const dir of ["screens", "panels", "widgets"])
    for (const file of fs.readdirSync("src/" + dir))
      assert.doesNotMatch(
        fs.readFileSync("src/" + dir + "/" + file, "utf8"),
        /\b(FolioSync|FolioVault|localStorage|indexedDB|sessionStorage)\b/,
        file,
      );
});
