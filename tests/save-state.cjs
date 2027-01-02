const { test } = require("node:test"),
  assert = require("node:assert/strict");
global.window = {
  AxisInvestment: require("../investment.js"),
  React: { createElement: () => {}, Component: class {} },
  FolioFinance: require("../finance.js"),
  FolioV7: require("../v7.js"),
  AxisActivityAudit: require("../activity-audit.js"),
};
require("../app.js");
test("save publishes one settled update, protects paused sync and retains data on failure", async () => {
  for (const mode of ["local", "linked", "paused", "failure"]) {
    const app = Object.create(window.FolioApp.prototype),
      base = window.FolioEmpty(),
      updates = [];
    app.state = {
      data: base,
      syncStatus: mode === "paused" ? "Sync paused · conflict" : "",
    };
    app.setState = (patch) => {
      updates.push(patch);
      Object.assign(app.state, patch);
    };
    let settle;
    window.FolioVault = {
      linked: () => mode !== "local",
      save: () =>
        new Promise((resolve, reject) => {
          settle = mode === "failure" ? () => reject(Error("stale")) : resolve;
        }),
    };
    const pending = app.save(window.FolioEmpty());
    assert.equal(app.state.busy, true);
    await assert.rejects(app.save(window.FolioEmpty()), /in progress/);
    assert.equal(app.state.data, base);
    settle();
    if (mode === "failure") {
      await assert.rejects(pending, /stale/);
      assert.equal(app.state.data, base);
      assert.match(app.state.saveStatus, /failed/);
    } else {
      await pending;
      assert.equal(app.state.saveStatus, "Saved");
      assert.notEqual(app.state.data, base);
    }
    assert.equal(updates.length, 2);
    assert.equal(app.state.busy, false);
    assert.equal(app.saving, false);
    assert.equal(
      app.state.syncStatus,
      mode === "linked"
        ? "Sync pending · saved on device"
        : mode === "paused"
          ? "Sync paused · conflict"
          : "",
    );
  }
});
