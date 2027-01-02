"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const imports = require("../src/services/imports.cjs");

test("review index derives reference and store keys from one normalization per posting", () => {
  let reads = 0;
  const revision = {};
  const { history21 } = imports({
    norm20: (value) => {
      reads++;
      return value
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
    },
    axis140ViewRevision: () => revision,
    axis87Draft: (_, row) => row,
    receiptDate: (row) => row.destinationDate || row.date,
  });
  const first = {
    id: "a",
    type: "expense",
    date: "2026-12-01",
    note: "POS Café 17 REF 67890",
  };
  const second = {
    id: "b",
    type: "expense",
    date: first.date,
    note: "Visa Café 17 xx1234",
  };
  const transfer = {
    id: "c",
    type: "transfer",
    date: first.date,
    destinationDate: "2026-12-05",
    note: "Transfer",
  };
  const data = { transactions: [first, second, transfer, { type: "price" }] };
  const index = history21(data);
  assert.deepEqual(index.notes.get("pos café 17 ref 67890"), [first]);
  assert.deepEqual(index.merchants.get("pos café 17"), [first]);
  assert.deepEqual(index.stores.get("café 17"), [first, second]);
  assert.equal(index.stores.has("transfer"), false);
  assert.deepEqual(index.postings.get(transfer.date), [
    first,
    second,
    transfer,
  ]);
  assert.deepEqual(index.postings.get(transfer.destinationDate), [transfer]);
  assert.equal(history21(data), index);
  assert.equal(reads, 3);
});
