"use strict";
module.exports = function createPlanning({
  axis111MonthShift,
  axis12Periods,
  axis13Flows,
  axis13Scope,
  axis13Snapshots,
  axis80Snapshot,
  breakdown,
  cashChoice27,
  coinbaseName31,
  date341,
  dayShift,
  derived341,
  ended78,
  groups29,
  incomeRecords182,
  iso,
  loanAccount,
  merchant26,
  money,
  outlook70,
  patterns72,
  v6Owner,
  v6OwnerMatch,
  v6Rows,
  v6Scope,
  v7Cached,
  v89Description,
  v92Enabled,
}) {
  function axis14Eligible(a) {
    return (
      !a.archived &&
      !a.closed &&
      ["Cash", "Checking", "Savings", "HYSA", "Digital wallet"].includes(
        a.type,
      ) &&
      cashChoice27(a)
    );
  }
  function planningAccounts34(s) {
    return v7Cached(s, "planningAccounts34", () => {
      const pairs = groups29(s),
        byParent = new Map(pairs.map((g) => [g.a.id, g])),
        byChild = new Map(
          pairs.filter((g) => g.cash).map((g) => [g.cash.id, g]),
        );
      return s.accounts.flatMap((a) => {
        if (
          a.closed ||
          a.archived ||
          !cashChoice27(a) ||
          (a.features40 && !a.features40.cash) ||
          loanAccount(a)
        )
          return [];
        const g = byChild.get(a.id);
        if (g)
          return !g.a.closed && !g.a.archived && cashChoice27(g.a)
            ? [{ ...a, type: "Cash", name: g.a.name, brokerage34: g.a.id }]
            : [];
        if (byParent.get(a.id)?.cash) return [];
        if (
          (a.features40?.cash &&
            !["IRA", "Roth IRA", "401(k)", "HSA", "CD"].includes(a.type) &&
            (a.cashEligible === true || a.features40.lending)) ||
          (v92Enabled(s) &&
            ["Crypto", "Brokerage", "Investment"].includes(a.type) &&
            coinbaseName31(a))
        )
          return [{ ...a, type: "Cash", brokerage34: a.id }];
        return axis14Eligible(a) ? [a] : [];
      });
    });
  }
  function axis14Scope(s, z) {
    return planningAccounts34(s).filter((a) => v6OwnerMatch(a, z));
  }
  function combinedBalances341(s, cash) {
    const out = { ...cash };
    for (const { a, cash: child } of groups29(s))
      if (child && Object.hasOwn(out, a.id) && Object.hasOwn(out, child.id)) {
        out[a.id] = money(out[a.id] + out[child.id]);
        delete out[child.id];
      }
    return out;
  }
  function liquidity341(s, z, date) {
    return derived341(s, ["liquidity", v6Owner(z), date], () => {
      const raw = axis80Snapshot(s, date).raw,
        accounts = axis14Scope(s, z),
        balances = planningCash34(s, raw);
      const cash = money(
        accounts.reduce((n, a) => n + Math.max(0, balances[a.id] || 0), 0),
      );
      const overdrafts = money(
        accounts.reduce((n, a) => n + Math.max(0, -(balances[a.id] || 0)), 0),
      );
      const cardDebt = money(
        s.accounts
          .filter((a) => a.type === "Credit card" && v6OwnerMatch(a, z))
          .reduce((n, a) => n + Math.max(0, -(raw.balances[a.id] || 0)), 0),
      );
      return {
        accounts,
        balances,
        cash,
        overdrafts,
        cardDebt,
        available: money(cash - cardDebt - overdrafts),
      };
    });
  }
  function planningCash34(s, ledger) {
    const cash = { ...ledger.cash };
    for (const a of planningAccounts34(s))
      if (a.brokerage34 && a.brokerage34 !== a.id) {
        cash[a.id] = money((cash[a.id] || 0) + (cash[a.brokerage34] || 0));
        cash[a.brokerage34] = 0;
      }
    return cash;
  }
  function planningMap34(s) {
    return new Map(
      planningAccounts34(s)
        .filter((a) => a.brokerage34 && a.id !== a.brokerage34)
        .map((a) => [a.brokerage34, a.id]),
    );
  }
  function planningSchedules34(s) {
    return v7Cached(s, "planningSchedules34", () => {
      const ids = planningMap34(s),
        rows = s.cashFlowSchedules || [];
      return ids.size
        ? rows.map((r) => ({
            ...r,
            account: ids.get(r.account) || r.account,
            ...(r.to ? { to: ids.get(r.to) || r.to } : {}),
          }))
        : rows;
    });
  }
  function scopedSchedules48(s, z, account) {
    const rows = planningSchedules34(s);
    if (account)
      return rows.filter((r) => r.account === account || r.to === account);
    if (!v6Owner(z)) return rows;
    const scope = v6Scope(s, z);
    return rows.filter((r) => scope.has(r.account) || scope.has(r.to));
  }
  function axis14Candidates(s, z, asOf = iso()) {
    return patterns72(s, z, asOf).filter((r) => !r.saved);
  }
  function overdue27(s, z, asOf = iso()) {
    if (!window.AxisCashFlow || !s.cashFlowSchedules?.length) return [];
    return v7Cached(s, JSON.stringify(["due27", v6Owner(z), asOf]), () => {
      const ids = new Set(axis14Scope(s, z).map((a) => a.id)),
        plans = new Map(planningSchedules34(s).map((r) => [r.id, r]));
      return axis25ScheduleReview(s, z, asOf).flatMap((e) => {
        const r = plans.get(e.id);
        if (
          !ids.has(r.account) ||
          e.kind === "income" ||
          (e.kind === "transfer" && ids.has(r.to))
        )
          return [];
        // Review confirmations are device-local. A mismatched description keeps
        // the reserve until the occurrence is explicitly skipped in the schedule.
        return [
          {
            ...e,
            status: e.differentDescription ? "different" : e.status,
            account: r.account,
            to: r.to,
            delta: -e.amount,
          },
        ];
      });
    });
  }
  function axis14Projection(s, z, asOf = iso()) {
    return v7Cached(
      s,
      JSON.stringify([
        "projection27",
        asOf,
        v6Owner(z),
        z.cashflowAccount || "",
        +z.cashflowHorizon || 30,
      ]),
      () => project27(s, z, asOf),
    );
  }
  function project27(s, z, asOf) {
    const C = window.AxisCashFlow,
      { accounts: eligible, balances } = liquidity341(s, z, asOf);
    const account =
      eligible.find(
        (a) =>
          a.id === z.cashflowAccount ||
          (z.cashflowAccount && a.brokerage34 === z.cashflowAccount),
      )?.id || "";
    const scope = eligible
      .filter((a) => !account || a.id === account)
      .map((a) => a.id);
    const horizon = [30, 60, 90].includes(Number(z.cashflowHorizon))
      ? Number(z.cashflowHorizon)
      : 30;
    const known = s.accounts
        .filter((a) => !a.archived && !a.closed)
        .map((a) => a.id),
      from = C.shift(asOf, 1),
      to = C.shift(asOf, horizon);
    const schedules = scopedSchedules48(s, z, account);
    const forecast = C.forecast(schedules, balances, from, to, scope, known);
    // A formerly spendable account can still be active. Its bill needs review.
    // Transfers can legitimately reference other active accounts such as cards.
    for (const r of schedules)
      if (
        r.kind !== "transfer" &&
        !scope.includes(r.account) &&
        known.includes(r.account) &&
        C.expand(r, from, to).length
      )
        forecast.invalid.push(r);
    return {
      ...forecast,
      accountShortfalls: C.accountShortfalls(
        schedules,
        balances,
        from,
        to,
        scope,
        known,
      ),
      eligible,
      account,
      horizon,
      from,
      to,
      schedules,
    };
  }
  function scheduleList26(rows, from, account) {
    const C = window.AxisCashFlow,
      to = C.shift(from, 366);
    return rows
      .filter((x) => !account || x.account === account || x.to === account)
      .map((r) => {
        const next = r.paused ? "" : C.expand(r, from, to)[0]?.date || "";
        const done = ended78(r, from);
        const status = done
          ? "Schedule ended"
          : r.paused
            ? "Paused"
            : next
              ? "Next " + date341(next)
              : "No payment in the next year";
        return {
          r,
          next,
          status,
          rank: r.paused ? 2 : next ? 0 : done ? 3 : 1,
        };
      })
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          a.next.localeCompare(b.next) ||
          a.r.name.localeCompare(b.r.name),
      );
  }
  function forecastPayouts83(s, z, today) {
    return derived341(s, ["calendar74", v6Owner(z), today], () => {
      const rows = incomeRecords182(s, z, today).filter(
        (r) => ["staking", "dividend"].includes(r.kind) && r.symbol,
      );
      return rows.length ? outlook70(s, { rows }, today, true).upcoming : [];
    });
  }
  function axis24Simulate(start, monthly, years, rates) {
    if (
      !Number.isFinite(start) ||
      start < 0 ||
      start > 1e12 ||
      !Number.isFinite(monthly) ||
      monthly < 0 ||
      monthly > 1e8 ||
      !Number.isInteger(years) ||
      years < 1 ||
      years > 40 ||
      rates.some((r) => !Number.isFinite(r) || r <= -100 || r > 100)
    )
      throw Error(
        "Use starting balances of $0–1 trillion, monthly contributions of $0–100 million, 1–40 years and annual returns above −100% up to 100%.",
      );
    const months = years * 12,
      series = rates.map((rate) => {
        const m = Math.pow(1 + rate / 100, 1 / 12) - 1,
          values = [money(start)];
        let value = start;
        for (let i = 1; i <= months; i++) {
          value = value * (1 + m) + monthly;
          if (i % 12 === 0) values.push(money(value));
        }
        return {
          rate,
          values,
          end: values.at(-1),
          growth: money(value - start - months * monthly),
        };
      });
    return {
      start,
      monthly,
      years,
      contributions: money(monthly * months),
      series,
    };
  }
  function axis24CashScenario(points, adjustment) {
    if (!Number.isFinite(adjustment) || Math.abs(adjustment) > 1e7)
      throw Error("Monthly adjustment is out of range.");
    return points.map((p, i) => ({
      date: p.date,
      value: money(p.value + (adjustment * i) / 30),
    }));
  }
  function axis130Projection(start, monthly, spending, rate, inflation, years) {
    if (
      ![start, monthly, spending, rate, inflation, years].every(
        (x) => typeof x === "number" && Number.isFinite(x),
      ) ||
      start < 0 ||
      start > 1e12 ||
      monthly < 0 ||
      monthly > 1e8 ||
      spending <= 0 ||
      spending > 1e8 ||
      rate < 0 ||
      rate > 12 ||
      inflation < 0 ||
      inflation > 6 ||
      !Number.isInteger(years) ||
      years < 5 ||
      years > 40
    )
      throw Error(
        "Enter valid nonnegative investment amounts, positive monthly spending, return 0–12%, inflation 0–6%, and 5–40 years.",
      );
    const m = Math.pow(1 + rate / 100, 1 / 12) - 1,
      months = years * 12,
      discount = Math.pow(1 + inflation / 100, years),
      target = (spending * 12) / 0.04;
    let nominal = start;
    for (let i = 0; i < months; i++) nominal = nominal * (1 + m) + monthly;
    const real = nominal / discount,
      coverage = (100 * real) / target;
    return {
      nominal,
      real,
      target,
      coverage,
      contributions: start + months * monthly,
      withdrawalReal: (real * 0.04) / 12,
    };
  }
  function axis130RecordedInputs(s, z = {}, asOf = iso()) {
    const accounts = axis13Scope(s, z),
      snapshot = axis13Snapshots(s, accounts, [asOf])[0],
      current = asOf.slice(0, 7),
      from = axis111MonthShift(current, -3) + "-01",
      to = dayShift(current + "-01", -1),
      rows = v6Rows(s, z).filter((t) => t.type !== "price" && t.date <= to),
      hasHistory = rows.some((t) => t.date <= from),
      periods = hasHistory ? axis12Periods(s, z, "month", from, to) : [],
      covered =
        periods.length === 3 && periods.every((p) => !p.partial && p.count > 0),
      spending = covered
        ? money(periods.reduce((n, p) => n + p.expense, 0) / 3)
        : null,
      flows =
        covered && accounts.length
          ? axis13Flows(s, accounts, from, to).flows.filter((f) =>
              ["Cash contribution", "Cash withdrawal"].includes(f.kind),
            )
          : [],
      net =
        covered && accounts.length
          ? money(flows.reduce((n, f) => n + f.amount, 0) / 3)
          : null;
    return {
      start:
        accounts.length &&
        snapshot.coverage.missing === 0 &&
        snapshot.value >= 0
          ? snapshot.value
          : null,
      stale: snapshot.coverage.stale,
      missing: snapshot.coverage.missing,
      spending: spending > 0 ? spending : null,
      monthly: net !== null && net >= 0 && flows.length ? net : null,
      from,
      to,
      accounts: accounts.length,
    };
  }
  function axis25ScheduleReview(s, z, asOf = iso()) {
    const settlement = planningMap34(s),
      C = window.AxisCashFlow;
    const ids = new Set(axis14Scope(s, z).map((a) => a.id));
    const known = new Set(
      s.accounts.filter((a) => !a.archived && !a.closed).map((a) => a.id),
    );
    const from = dayShift(asOf, -29),
      earliest = dayShift(from, -3);
    const schedules = planningSchedules34(s).filter(
      (r) =>
        !r.paused &&
        known.has(r.account) &&
        (r.kind !== "transfer" || known.has(r.to)) &&
        (ids.has(r.account) || (r.kind === "transfer" && ids.has(r.to))),
    );
    // Include neighbors beyond both boundaries so a payment cannot be claimed twice.
    const events = schedules.flatMap((r) =>
      C.expand(r, dayShift(from, -6), dayShift(asOf, 3)),
    );
    const links = new Map(),
      uses = new Map(),
      byKey = new Map();
    const key = (kind, account, to, amount) =>
      JSON.stringify([
        kind,
        settlement.get(account) || account,
        kind === "transfer" ? settlement.get(to) || to : "",
        Math.round(amount * 100),
      ]);
    for (const t of s.transactions) {
      if (
        t.date < earliest ||
        t.date > asOf ||
        !["income", "expense", "transfer"].includes(t.type)
      )
        continue;
      const k = key(t.type, t.account, t.to, t.amount);
      if (!byKey.has(k)) byKey.set(k, []);
      byKey.get(k).push(t);
    }
    for (const e of events) {
      const k = key(e.kind, e.account, e.to, e.amount);
      const candidates = (byKey.get(k) || []).filter(
        (t) =>
          Math.abs(t.amount - e.amount) < 0.005 &&
          Math.abs(C.days(e.date, t.date)) <= 3,
      );
      links.set(e, candidates);
      for (const t of candidates) uses.set(t.id, (uses.get(t.id) || 0) + 1);
    }
    return events
      .filter((e) => e.date >= from && e.date <= asOf)
      .map((e) => {
        const list = links.get(e),
          match =
            list.length === 1 && uses.get(list[0].id) === 1 ? list[0] : null;
        // Matching cents alone must not release an unrelated household bill.
        // For transfers the destination already identifies the other account.
        const label = merchant26(e.name);
        const different =
          match &&
          e.kind === "expense" &&
          (!label || label !== merchant26(v89Description(match)));
        const status = match
          ? "candidate"
          : list.length
            ? "ambiguous"
            : "unmatched";
        return {
          id: e.id,
          date: e.date,
          name: e.name,
          amount: e.amount,
          kind: e.kind,
          status,
          transactionId: match?.id || null,
          ...(different ? { differentDescription: true } : {}),
        };
      })
      .sort(
        (a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name),
      );
  }
  function axis43GoalRows(s, asOf = iso(), months = 12) {
    return derived341(s, ["axis43GoalRows", asOf, months], () =>
      computeAxis43GoalRows(s, asOf, months),
    );
  }
  function computeAxis43GoalRows(s, asOf = iso(), months = 12) {
    const horizon = [3, 6, 12, 24].includes(months) ? months : 12,
      balances = axis80Snapshot(s, asOf).raw.balances,
      accounts = new Map(s.accounts.map((a) => [a.id, a])),
      uses = new Map();
    const parent = new Map(
        groups29(s)
          .filter((g) => g.cash)
          .map((g) => [g.cash.id, g.a.id]),
      ),
      link = (g) => parent.get(g.linkedAccount) || g.linkedAccount;
    const combined = combinedBalances341(s, balances);
    for (const g of s.goals)
      if (g.linkedAccount) uses.set(link(g), (uses.get(link(g)) || 0) + 1);
    return s.goals
      .map((g) => {
        const a = accounts.get(link(g)),
          missing = !!g.linkedAccount && !a,
          saved = missing
            ? null
            : g.linkedAccount
              ? Math.max(0, combined[link(g)] || 0)
              : Math.max(0, g.saved || 0),
          gap = saved === null ? null : money(Math.max(0, g.target - saved)),
          complete = gap === 0;
        return {
          g,
          a,
          saved,
          gap,
          complete,
          overlap: !!g.linkedAccount && uses.get(link(g)) > 1,
          monthly:
            gap === null
              ? null
              : Math.ceil(Math.round(gap * 100) / horizon) / 100,
        };
      })
      .sort(
        (a, b) =>
          Number(a.complete) - Number(b.complete) ||
          Number(b.saved === null) - Number(a.saved === null) ||
          a.g.name.localeCompare(b.g.name),
      );
  }
  function axis91ForecastScenario(p, adjustment, buffer) {
    if (
      !Number.isFinite(adjustment) ||
      Math.abs(adjustment) > 1e7 ||
      !Number.isFinite(buffer) ||
      buffer < 0 ||
      buffer > 1e7 ||
      !p.points.length
    )
      return null;
    const points = axis24CashScenario(p.points, adjustment),
      low = points.reduce((a, x) => (x.value < a.value ? x : a), points[0]),
      first = points.find((x) => x.value < 0),
      breach = points.find((x) => x.value < buffer);
    return {
      points,
      end: points.at(-1).value,
      low: low.value,
      lowDate: low.date,
      firstShortfall: first?.date || null,
      firstBufferBreach: breach?.date || null,
      headroom: money(Math.max(0, low.value - buffer)),
      buffer,
      adjustment,
    };
  }
  function forecastHistory35(s, p) {
    const ids = new Set();
    for (const a of p.eligible) {
      if (p.account && p.account !== a.id) continue;
      ids.add(a.id);
      if (a.brokerage34) ids.add(a.brokerage34);
    }
    const asOf = p.points[0].date;
    return derived341(s, ["cash-history", asOf, [...ids].sort()], () => {
      const start = axis111MonthShift(asOf.slice(0, 7), -3) + "-01",
        end = dayShift(asOf.slice(0, 7) + "-01", -1);
      const rows = s.transactions.filter(
        (t) => ids.has(t.account) && t.type !== "price" && t.date <= end,
      );
      return rows.some((t) => t.date <= start)
        ? money(
            breakdown(
              s,
              rows.filter((t) => t.date >= start),
            ).expense / 3,
          )
        : null;
    });
  }
  function unpaidCards23(s, z, p) {
    if (p.account) return 0;
    const balances = axis80Snapshot(s, p.points[0].date).raw.balances;
    const due = new Map(
      s.accounts
        .filter((a) => a.type === "Credit card" && v6OwnerMatch(a, z))
        .map((a) => [a.id, Math.max(0, -(balances[a.id] || 0))]),
    );
    for (const e of p.events)
      if (e.kind === "transfer" && e.delta < 0 && due.has(e.to))
        due.set(e.to, Math.max(0, due.get(e.to) + e.delta));
    return money([...due.values()].reduce((a, b) => a + b, 0));
  }
  function safeCash23(p, scenario, cards = 0) {
    if (
      !scenario ||
      !p.eligible.length ||
      p.invalid.length ||
      p.accountShortfalls.length
    )
      return null;
    const extra = money((-scenario.adjustment * p.horizon) / 30);
    const left = money(p.start - p.outflow - cards - extra - scenario.buffer);
    return {
      left,
      extra,
      daily: Math.floor(Math.max(0, Math.round(left * 100)) / p.horizon) / 100,
    };
  }
  function axis120ScheduleKey(x) {
    return JSON.stringify([x.id, x.date]);
  }
  function axis120ScheduleFingerprint(s, x) {
    const t = s.transactions.find((t) => t.id === x.transactionId),
      r = (s.cashFlowSchedules || []).find((r) => r.id === x.id);
    return t && r
      ? JSON.stringify([
          r.id,
          r.kind,
          r.account,
          r.to || "",
          r.amount,
          r.frequency,
          r.start,
          r.end || "",
          r.paused,
          r.skip || [],
          t.id,
          t.type,
          t.account,
          t.to || "",
          t.date,
          t.destinationDate || "",
          t.amount,
        ])
      : null;
  }
  function axis120MatchChange(s, rows, op, asOf = iso()) {
    if (
      !Array.isArray(rows) ||
      rows.length > 5000 ||
      rows.some(
        (r) =>
          !r ||
          typeof r.key !== "string" ||
          typeof r.transactionId !== "string" ||
          typeof r.signature !== "string",
      ) ||
      new Set(rows.map((r) => r.key)).size !== rows.length
    )
      throw Error("Invalid saved payment review.");
    const key = axis120ScheduleKey(op);
    if (op.checked === false) return rows.filter((r) => r.key !== key);
    const x = axis25ScheduleReview(s, {}, asOf).find(
      (x) =>
        axis120ScheduleKey(x) === key &&
        x.status === "candidate" &&
        x.transactionId === op.transactionId,
    );
    if (!x || op.checked !== true)
      throw Error("Payment candidate changed. Review again.");
    const signature = axis120ScheduleFingerprint(s, x);
    if (
      !signature ||
      rows.some((r) => r.key !== key && r.transactionId === x.transactionId)
    )
      throw Error(
        "This recorded payment is already confirmed for another occurrence.",
      );
    const next = [
      ...rows.filter((r) => r.key !== key),
      { key, transactionId: x.transactionId, signature },
    ];
    if (next.length > 5000)
      throw Error("Payment review storage limit reached.");
    return next;
  }
  return {
    axis14Eligible,
    planningAccounts34,
    axis14Scope,
    combinedBalances341,
    liquidity341,
    planningCash34,
    planningMap34,
    planningSchedules34,
    axis14Candidates,
    overdue27,
    axis14Projection,
    scheduleList26,
    forecastPayouts83,
    axis24Simulate,
    axis24CashScenario,
    axis130Projection,
    axis130RecordedInputs,
    axis25ScheduleReview,
    axis43GoalRows,
    axis91ForecastScenario,
    forecastHistory35,
    unpaidCards23,
    safeCash23,
    axis120ScheduleKey,
    axis120ScheduleFingerprint,
    axis120MatchChange,
  };
};
