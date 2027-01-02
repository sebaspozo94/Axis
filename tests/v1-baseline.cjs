"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const f = require("../finance.js");
test("V89 static shell includes every script offline in dependency order", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const worker = fs.readFileSync("sw.js", "utf8");
  const scripts = Array.from(
    html.matchAll(/<script[^>]* src="([^"]+)"/g),
    (m) => m[1],
  );
  const names = scripts.map((s) => s.split("?")[0]);
  assert.equal(new Set(names).size, names.length);
  for (const path of scripts) {
    assert.ok(fs.existsSync(path.split("?")[0]), path);
    assert.ok(worker.includes("'./" + path + "'"), path);
  }
  const app = names.indexOf("app.js");
  for (const name of [
    "finance",
    "ledger",
    "earnings",
    "performance",
    "components",
    "navigation",
  ]) {
    const i = names.indexOf(name + ".js");
    assert.ok(i >= 0 && i < app, name);
  }
  for (const name of ["compression", "sync", "reliability"]) {
    const i = names.indexOf(name + ".js");
    assert.ok(app < i && i < names.indexOf("vault.js"), name);
  }
});
test("V89 crossing month boundary preserves legs, identity and settlement", () => {
  const rows = [
    Object.freeze({
      id: "fixture",
      type: "transfer",
      account: "a",
      to: "b",
      date: "2025-01-31",
      destinationDate: "2025-02-02",
      amount: 10.11,
    }),
  ];
  assert.deepEqual(f.cashMovements(rows, null, "", "2025-02-01"), {
    a: -10.11,
  });
  assert.deepEqual(f.cashFunding(rows, new Set(["b"]), "2025-02-02"), {
    inflow: 10.11,
    outflow: 0,
    net: 10.11,
  });
  assert.equal(f.pendingTransfers(rows, "2025-02-01")[0].id, "fixture");
  assert.deepEqual(f.pendingTransfers(rows, "2025-02-02"), []);
  assert.equal(f.cashFunding(rows, new Set(["a", "b"])).net, 0);
});
