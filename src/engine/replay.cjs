"use strict";
module.exports = function ({
  money,
  lendingSymbol,
  posKey,
  axis20Ordered,
  axis20Transfers,
  receiptDate,
  trade,
}) {
  // Store position quantities in decimal atoms while calculating the ledger. The
  // persisted transaction schema and original units/prices remain unchanged.
  const QUANTITY_SCALE = 24,
    DUST_TOLERANCE = 1e-5;
  function quantityAtoms(value) {
    const [mantissa, exponent = "0"] = String(value).toLowerCase().split("e");
    const [whole, fraction = ""] = mantissa.split(".");
    const digits = BigInt(whole + fraction),
      shift = QUANTITY_SCALE + Number(exponent) - fraction.length;
    if (shift >= 0) return digits * 10n ** BigInt(shift);
    const divisor = 10n ** BigInt(-shift);
    return (digits + divisor / 2n) / divisor;
  }
  const atomQuantity = (atoms) =>
    Number(atoms.toString() + "e-" + QUANTITY_SCALE);
  const negligiblePosition = (shares, price) =>
    shares < DUST_TOLERANCE && shares * price < DUST_TOLERANCE;

  function axis96Replay(s, dates, ordered, incremental, onSale = null) {
    const quoteKey = (x) =>
      x.symbol === lendingSymbol ? posKey(x.account, x.symbol) : x.symbol;
    const cash = Object.fromEntries(
        s.accounts.map((a) => [a.id, money(a.opening)]),
      ),
      positions = new Map(),
      quotes = new Map(),
      unitAtoms = new Map(),
      realizedByAccount = {},
      realizedByPosition = {};
    let realized = 0;
    const get = (account, symbol) => {
      const k = JSON.stringify([account, symbol]);
      if (!positions.has(k))
        positions.set(k, { account, symbol, shares: 0, basis: 0 });
      const p = positions.get(k);
      if (!unitAtoms.has(p)) unitAtoms.set(p, 0n);
      return p;
    };
    const setUnits = (p, atoms) => {
      unitAtoms.set(p, atoms);
      p.shares = atomQuantity(atoms);
    };
    const move = (a, v) => {
      cash[a] = money(cash[a] + v);
    };
    const rows = ordered || axis20Ordered(s),
      transfers = axis20Transfers(rows),
      out = [];
    let cursor = 0,
      transferCursor = 0;
    // Keep only transfers with exactly one posted leg between snapshots.
    // Index order preserves the single-date ledger's transfer ordering.
    const legs = [],
      pending = new Set();
    if (incremental) {
      for (let i = 0; i < transfers.length; i++) {
        const t = transfers[i];
        legs.push(
          { date: t.date, account: t.account, amount: -t.amount, i },
          { date: receiptDate(t), account: t.to, amount: t.amount, i },
        );
      }
      legs.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    }
    for (const until of dates) {
      const inTransit = [];
      if (incremental) {
        while (
          transferCursor < legs.length &&
          legs[transferCursor].date <= until
        ) {
          const leg = legs[transferCursor++];
          move(leg.account, leg.amount);
          if (!pending.delete(leg.i)) pending.add(leg.i);
        }
      }
      const unsettled = incremental
        ? [...pending].sort((a, b) => a - b).map((i) => transfers[i])
        : transfers;
      for (const t of unsettled) {
        const sent = t.date <= until,
          received = receiptDate(t) <= until;
        if (!incremental) {
          if (sent) move(t.account, -t.amount);
          if (received) move(t.to, t.amount);
        }
        if (sent !== received)
          inTransit.push({
            id: t.id,
            account: t.account,
            to: t.to,
            sourceDate: t.date,
            destinationDate: receiptDate(t),
            amount: t.amount,
            adjustment: sent ? t.amount : -t.amount,
          });
      }
      for (; cursor < rows.length; cursor++) {
        const t = rows[cursor];
        if (t.date > until) break;
        if (t.type === "income") move(t.account, t.amount);
        if (t.type === "expense") move(t.account, -t.amount);
        if (!trade(t.type)) continue;
        if (t.type === "price") {
          quotes.set(quoteKey(t), t.price);
          continue;
        }
        const p = get(t.account, t.symbol);
        if (t.type === "buy") {
          move(t.account, -t.amount - t.fee);
          setUnits(p, unitAtoms.get(p) + quantityAtoms(t.units));
          p.basis += t.amount + t.fee;
          quotes.set(quoteKey(t), t.price);
          continue;
        }
        if (
          p.shares <= 0 ||
          t.units > p.shares + Math.max(1e-15, p.shares * 1e-12)
        )
          throw Error(
            `Not enough ${t.symbol} units in the source account on ${t.date}. Check the transaction history.`,
          );
        const available = unitAtoms.get(p),
          requested = quantityAtoms(t.units),
          taken = requested > available ? available : requested;
        const basis =
          taken === available
            ? p.basis
            : p.basis * (Number(taken) / Number(available));
        setUnits(p, available - taken);
        p.basis -= basis;
        if (unitAtoms.get(p) === 0n) {
          p.basis = 0;
        }
        if (t.type === "sell") {
          move(t.account, t.amount - t.fee);
          const gain = t.amount - t.fee - basis;
          if (onSale) onSale(t, basis, gain);
          realized += gain;
          realizedByAccount[t.account] =
            (realizedByAccount[t.account] || 0) + gain;
          const k = JSON.stringify([t.account, t.symbol]);
          realizedByPosition[k] = (realizedByPosition[k] || 0) + gain;
          quotes.set(quoteKey(t), t.price);
        }
        if (t.type === "asset_transfer") {
          const dest = get(t.to, t.symbol);
          setUnits(dest, unitAtoms.get(dest) + taken);
          dest.basis += basis;
        }
      }
      const holdings = [...positions.values()]
        .filter(
          (p) =>
            p.shares > 0 &&
            !negligiblePosition(p.shares, quotes.get(quoteKey(p)) || 0),
        )
        .map((p) => ({
          ...p,
          price: quotes.get(quoteKey(p)) || 0,
          cost: p.basis / p.shares,
          value: money(p.shares * (quotes.get(quoteKey(p)) || 0)),
        }));
      const balances = { ...cash };
      for (const p of holdings)
        balances[p.account] = money(balances[p.account] + p.value);
      out.push({
        cash: { ...cash },
        holdings,
        balances,
        inTransit,
        realized: money(realized),
        realizedByAccount: { ...realizedByAccount },
        realizedByPosition: { ...realizedByPosition },
      });
    }
    return out;
  }

  return {
    quantityAtoms,
    atomQuantity,
    negligiblePosition,
    DUST_TOLERANCE,
    axis96Replay,
  };
};
