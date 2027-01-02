"use strict";
module.exports = function revisions({ iso, chronological, F6 }) {
  // reuse chronological order for immutable transaction arrays. All edits replace the array.
  const axis20OrderCache = new WeakMap(),
    axis20TransferCache = new WeakMap();
  function axis20Ordered(s) {
    const ts = s.transactions,
      hit = axis20OrderCache.get(ts);
    if (hit && hit.length === ts.length) return hit.rows;
    const rows = ts.slice().sort(chronological);
    axis20OrderCache.set(ts, { length: ts.length, rows });
    return rows;
  }
  function axis20Transfers(rows) {
    const hit = axis20TransferCache.get(rows);
    if (hit && hit.length === rows.length) return hit.transfers;
    const transfers = rows.filter((t) => t.type === "transfer");
    axis20TransferCache.set(rows, { length: rows.length, transfers });
    return transfers;
  }
  // read-only view revision cache. Uncommitted candidates and explicit replay orders remain uncached.
  // Computed views belong to one immutable render revision. Drafts and validation
  // use fresh results. Bound retained periods independently of the screen caches.
  function derived341(s, key, compute) {
    const rev = axis140ViewRevision(s);
    if (!rev) return compute();
    return F6.boundedCache(
      (rev.derived ??= new Map()),
      JSON.stringify([iso(), ...key]),
      compute,
      64,
    );
  }
  const axis140ViewRevisions = new WeakMap();
  function axis140MarkRevision(s) {
    const hit = axis140ViewRevisions.get(s);
    if (
      !hit ||
      hit.accounts !== s.accounts ||
      hit.transactions !== s.transactions ||
      hit.metadata !== s.classificationMetadata ||
      hit.transactionCount !== s.transactions.length ||
      hit.accountCount !== s.accounts.length
    )
      axis140ViewRevisions.set(s, {
        accounts: s.accounts,
        transactions: s.transactions,
        metadata: s.classificationMetadata,
        transactionCount: s.transactions.length,
        accountCount: s.accounts.length,
        ledger: new Map(),
        index: null,
        lending: null,
      });
  }
  function axis140ViewRevision(s) {
    const r = axis140ViewRevisions.get(s);
    return r &&
      r.accounts === s.accounts &&
      r.transactions === s.transactions &&
      r.metadata === s.classificationMetadata &&
      r.transactionCount === s.transactions.length &&
      r.accountCount === s.accounts.length
      ? r
      : null;
  }
  function axis140FindTransaction(s, key) {
    const r = axis140ViewRevision(s);
    if (!r) return s.transactions.find((t) => t.id === key);
    if (!r.index) r.index = new Map(s.transactions.map((t) => [t.id, t]));
    return r.index.get(key);
  }
  const v7Cache = new WeakMap();
  function v7Cached(s, key, make) {
    let c = v7Cache.get(s);
    if (!c) {
      c = new Map();
      v7Cache.set(s, c);
    }
    return F6.boundedCache(c, iso() + "|" + key, make);
  }
  return {
    axis20Ordered,
    axis20Transfers,
    derived341,
    axis140MarkRevision,
    axis140ViewRevision,
    axis140FindTransaction,
    v7Cached,
  };
};
