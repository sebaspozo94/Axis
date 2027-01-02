"use strict";
module.exports = function createEntry({
  accountOwner,
  active54,
  axis20Ordered,
  axis62EarningAssets,
  axis80Memo,
  axis87Draft,
  axis87IsLending,
  axis87Virtual,
  axis96LedgerSeries,
  bank54,
  builder54,
  builderAccount54,
  builderSavings54,
  closeAmount48,
  dayShift,
  days21,
  derived341,
  displayAccounts,
  draft412,
  earning67,
  groups29,
  history21,
  id,
  isYield40,
  iso,
  ledger,
  lendingSymbol,
  loanAccount,
  loanIds,
  loanMatches54,
  loanOps54,
  loanRoute54,
  merchant26,
  money,
  owned40,
  productSymbol40,
  products40,
  receiptDate,
  reviewed,
  source412,
  sources412,
  suggest20,
  trade,
  v105AccountGroups,
  v107EarningKind,
  v6Owner,
  v6OwnerMatch,
  v7Cached,
  v82Hierarchy,
  v82MetaIndex,
  v82RecordEdit,
  v90Activity,
  v90Hierarchy,
  v90Operation,
  v90Record,
  v90Valid,
  validPostingDate,
  validate,
}) {
  function singleRepayment54(s, t, ids) {
    if (
      t.type !== "expense" ||
      t.to ||
      t.date > iso() ||
      t.symbol ||
      t.linkedEventId ||
      t.earningsSourceAccount ||
      t.product40
    )
      return false;
    const a = v90Activity(s, t, ids);
    return (
      !a.excluded &&
      a.type === "Other Movement" &&
      a.category === "Loans" &&
      a.subcategory === "Repayment Made" &&
      v90Valid(s, a)
    );
  }
  function balanceAccounts54(s) {
    return v7Cached(s, "balanceAccounts54", () => {
      const ids = loanIds(s),
        accounts = s.accounts.filter(builderAccount54);
      return accounts.filter((a) =>
        s.transactions.some(
          (t) => t.account === a.id && singleRepayment54(s, t, ids),
        ),
      );
    });
  }
  function checkPrincipal54(s, loan, amount, posting, borrow, message) {
    // A backdated payment must also fit before any later advance.
    const days = new Set([posting]);
    for (const t of s.transactions) {
      if (t.account === loan.id && t.date > posting) days.add(t.date);
      if (t.to === loan.id && receiptDate(t) > posting)
        days.add(receiptDate(t));
    }
    const balances = axis96LedgerSeries(s, [...days].sort());
    if (
      balances.some(
        (l) => amount > money((l.balances[loan.id] || 0) * (borrow ? -1 : 1)),
      )
    )
      throw Error(message);
  }
  function principal54(s, op, f) {
    if (!Object.hasOwn(loanOps54, op)) throw Error("Choose a loan activity.");
    const amount = Number(f.amount),
      date = f.date;
    if (!validPostingDate(date))
      throw Error("Check the payment date. It must be no later than today.");
    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount !== money(amount) ||
      amount > 1e12
    )
      throw Error("Enter a positive amount in dollars and cents.");
    if (op === "balancePayment") {
      const loan = balanceAccounts54(s).find((a) => a.id === f.loan);
      if (!loan || f.bank || f.destinationDate || f.opening)
        throw Error(
          "Choose an existing Credit Builder account with a previous balance payment.",
        );
      checkPrincipal54(
        s,
        loan,
        amount,
        date,
        false,
        "Payment exceeds the recorded Credit Builder balance. Check the amount and date.",
      );
      const t = {
        id: id(),
        type: "expense",
        date,
        account: loan.id,
        amount,
        category: "Debt principal repayment",
        note: String(f.note || "").trim() || "Credit Builder payment",
      };
      const next = v90Record(
        { ...s, transactions: [...s.transactions, t] },
        t,
        {
          type: "Other Movement",
          category: "Loans",
          subcategory: "Repayment Made",
        },
        null,
      );
      validate(next);
      return { next, t, loan, created: false };
    }
    const credit = op === "builder" || op === "release",
      borrow = op === "borrowed" || op === "repay",
      pay = op === "received" || op === "repay";
    const fromLoan = ["borrowed", "received", "release"].includes(op),
      bank = s.accounts.find((a) => a.id === f.bank && bank54(a, credit));
    if (!bank)
      throw Error("Select an active financial account with an assigned owner.");
    const receipt = f.destinationDate || date,
      owner = accountOwner(bank);
    if (!validPostingDate(receipt) || receipt < date)
      throw Error(
        "Check both posting dates. Receipt must be on or after withdrawal and no later than today.",
      );
    let loan = s.accounts.find((a) => a.id === f.loan),
      accounts = s.accounts;
    const create = (name, type, opening, extra = {}) => {
      if (
        accounts.some((a) => a.name.trim().toLowerCase() === name.toLowerCase())
      )
        throw Error(
          "This account already exists. Check the name and archived accounts.",
        );
      loan = {
        id: id(),
        name,
        type,
        opening,
        owner,
        ...(bank.ownerId40 ? { ownerId40: bank.ownerId40 } : {}),
        aliases: [],
        archived: false,
        ...extra,
      };
      accounts = [...accounts, loan];
    };
    if (credit) {
      if (f.loan === "__builder" && op === "builder") {
        if (s.accounts.some((a) => builder54(a) && accountOwner(a) === owner))
          throw Error(
            "A Credit Builder account already exists. Check its status and cash availability before using it.",
          );
        const name = "OnePay Credit Builder";
        create(
          s.accounts.some((a) => a.name === name) ? name + " · " + owner : name,
          "Savings",
          0,
          { cashEligible: false, creditBuilder54: true, institution: "OnePay" },
        );
      }
      if (!builderSavings54(loan) || owner !== accountOwner(loan))
        throw Error(
          "Select restricted Credit Builder savings for the same owner.",
        );
    } else {
      if (f.loan === (pay ? "__opening" : "__new")) {
        const person = String(f.counterparty || "").trim(),
          opening = pay ? Number(f.opening) : 0;
        if (!person || person.length > 100)
          throw Error("Enter a loan name or counterparty.");
        if (
          pay &&
          (!Number.isFinite(opening) ||
            opening <= 0 ||
            opening !== money(opening) ||
            opening > 1e12)
        )
          throw Error("Enter the outstanding principal before this payment.");
        create(
          (borrow ? "Loan payable · " : "Loan receivable · ") + person,
          borrow ? "Loan" : "Other",
          borrow && opening ? -opening : opening,
        );
      }
      if (!loanMatches54(loan, borrow))
        throw Error("Select a matching active loan.");
    }
    if (pay || op === "release")
      checkPrincipal54(
        { ...s, accounts },
        loan,
        amount,
        fromLoan ? date : receipt,
        borrow,
        credit
          ? "Return exceeds recorded Credit Builder savings."
          : "Payment exceeds the outstanding principal. Check the amount and posting dates.",
      );
    const category = credit
      ? "Internal transfers"
      : fromLoan
        ? borrow
          ? "Loan received"
          : "Loan repayment received"
        : borrow
          ? "Loan repayment made"
          : "Loan given";
    const t = {
      id: id(),
      type: "transfer",
      date,
      account: fromLoan ? loan.id : bank.id,
      to: fromLoan ? bank.id : loan.id,
      amount,
      category,
      note:
        String(f.note || "").trim() ||
        (credit
          ? loanOps54[op]
          : loan.name.replace(/^Loan (receivable|payable) · /, "")),
      ...(receipt !== date ? { destinationDate: receipt } : {}),
    };
    let next = { ...s, accounts, transactions: [...s.transactions, t] };
    if (v90Hierarchy(s)) next = v90Record(next, t, v90Activity(next, t), null);
    else if (v82Hierarchy(s)) next = v82RecordEdit(next, t, "", null);
    validate(next);
    return { next, t, loan, bank, created: accounts !== s.accounts, fromLoan };
  }
  function posting331(s, id, mode, original = "") {
    if (!id) return id;
    const group = groups29(s).find((g) => g.a.id === id || g.cash?.id === id);
    if (!group?.cash) return id;
    if (original === group.a.id || original === group.cash.id) return original;
    return mode === "investment" || mode === "asset"
      ? group.a.id
      : group.cash.id;
  }
  function v105FundPurchase(s, trade, source, transferId) {
    if (
      trade.type !== "buy" ||
      trade.symbol === lendingSymbol ||
      !v105AccountGroups(s, [], "funding", trade.account).some((g) =>
        g[1].some((a) => a.value === source),
      ) ||
      !v105AccountGroups(s, [], "investment").some((g) =>
        g[1].some((a) => a.value === trade.account),
      )
    )
      throw Error(
        "Choose an eligible funding account different from the investment account.",
      );
    const amount = money(trade.amount + trade.fee);
    if (!Number.isFinite(amount) || amount <= 0)
      throw Error("Enter a valid purchase amount and fee.");
    const t = {
      id: transferId,
      type: "transfer",
      date: trade.date,
      account: source,
      to: trade.account,
      amount,
      category: "Internal transfers",
      note: "Funding " + trade.symbol + " purchase · trade " + trade.id,
    };
    return v90Record(
      { ...s, transactions: [...s.transactions, t] },
      t,
      {
        type: "Other Movement",
        category: "Internal Transfer",
        subcategory: "Between Accounts",
      },
      null,
    );
  }
  function axis77DuplicateDraft(s, t, today = iso()) {
    if (
      !v90Hierarchy(s) ||
      !["income", "expense"].includes(t.type) ||
      t.linkedEventId ||
      t.earningsSourceAccount ||
      t.symbol
    )
      return null;
    const c = v90Activity(s, t),
      m = v82MetaIndex(s).get(t.id),
      account = s.accounts.find((a) => a.id === t.account);
    if (
      !v90Valid(s, c) ||
      c.excluded ||
      c.type !== (t.type === "expense" ? "Expense" : "Income") ||
      c.category === "Investments" ||
      m?.linked_purchase_id ||
      !account ||
      account.archived ||
      account.closed ||
      loanAccount(account)
    )
      return null;
    return {
      type: t.type,
      date: today,
      account: t.account,
      amount: t.amount,
      note: t.note,
      axisDuplicateClassification: {
        type: c.type,
        category: c.category,
        subcategory: c.subcategory,
      },
      axisDuplicatePurpose: m?.spending_purpose || "",
    };
  }
  function axis95RecentChoices(s, z, type, account = "", asOf = iso()) {
    if (!["Income", "Expense"].includes(type)) return [];
    const accounts = new Map(
        s.accounts
          .filter(
            (a) =>
              !a.archived &&
              !a.closed &&
              !loanAccount(a) &&
              owned40(accountOwner(a)) &&
              v6OwnerMatch(a, z) &&
              (!account || a.id === account),
          )
          .map((a) => [a.id, a]),
      ),
      seen = new Set(),
      out = [],
      ordered = axis20Ordered(s),
      kind = type === "Expense" ? "expense" : "income";
    for (let i = ordered.length - 1; i >= 0 && out.length < 3; i--) {
      const t = ordered[i];
      if (t.date > asOf || t.type !== kind || !accounts.has(t.account))
        continue;
      const draft = axis77DuplicateDraft(s, t, asOf);
      if (!draft) continue;
      const c = draft.axisDuplicateClassification,
        key = JSON.stringify([t.account, c.category, c.subcategory]);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        key,
        account: t.account,
        accountName: accounts.get(t.account).name,
        category: c.category,
        subcategory: c.subcategory,
      });
    }
    return out;
  }
  function axis95Duplicate(s, t) {
    const norm = (x) =>
      String(x || "")
        .trim()
        .replace(/\s+/g, " ")
        .toLocaleLowerCase("en-US");
    return (
      ["income", "expense"].includes(t.type) &&
      s.transactions.some(
        (x) =>
          x.id !== t.id &&
          x.type === t.type &&
          x.account === t.account &&
          x.date === t.date &&
          money(x.amount) === money(t.amount) &&
          norm(x.note) === norm(t.note),
      )
    );
  }
  function axis95TemplateValid(s, z, row, draftAccount = "") {
    if (
      !row ||
      !v90Valid(s, row) ||
      typeof row.name !== "string" ||
      !row.name.trim() ||
      row.name.length > 40 ||
      typeof row.note !== "string" ||
      row.note.length > 500
    )
      return false;
    const accounts = displayAccounts(s),
      eligible = (a) =>
        a &&
        !a.archived &&
        !a.closed &&
        !loanAccount(a) &&
        owned40(accountOwner(a)),
      a = accounts.find((a) => a.id === row.account),
      b = accounts.find((a) => a.id === row.to);
    if (
      !eligible(a) ||
      !v6OwnerMatch(a, z) ||
      (draftAccount && draftAccount !== row.account)
    )
      return false;
    if (row.type === "Other Movement") {
      if (
        row.category === "Internal Transfer" &&
        row.subcategory === "Between Accounts"
      )
        return (
          eligible(b) &&
          a.id !== b.id &&
          !(a.virtualLending && b.virtualLending) &&
          (!a.virtualLending || !!axis87Virtual(s, a.id)) &&
          (!b.virtualLending || !!axis87Virtual(s, b.id))
        );
      return (
        !a.virtualLending &&
        !row.to &&
        !["Investments", "Loans"].includes(row.category) &&
        ["income", "expense"].includes(row.direction)
      );
    }
    return (
      ["Income", "Expense"].includes(row.type) &&
      row.category !== "Investments" &&
      !a.virtualLending &&
      !row.to
    );
  }
  function axis95ChangeTemplates(s, rows, op) {
    if (!Array.isArray(rows) || rows.length > 10)
      throw Error("Invalid saved templates.");
    const name = String(op?.name || "").trim();
    if (!name || name.length > 40)
      throw Error("Enter a template name of up to 40 characters.");
    const next = rows.filter((r) => r.name !== name);
    if (op.kind === "remove") return next;
    if (op.kind !== "save") throw Error("Unknown template action.");
    const x = op.template || {},
      row = {
        name,
        ...(op.pin &&
        +x.favoriteAmount > 0 &&
        +x.favoriteAmount <= 1e12 &&
        money(+x.favoriteAmount) === +x.favoriteAmount
          ? { favoriteAmount: String(x.favoriteAmount) }
          : {}),
        type: x.type,
        category: x.category,
        subcategory: x.subcategory,
        account: x.account,
        to: x.to || "",
        note: String(x.note || "").trim(),
        ...(x.type === "Other Movement" &&
        ["income", "expense"].includes(x.direction)
          ? { direction: x.direction }
          : {}),
      };
    if (!axis95TemplateValid(s, {}, row))
      throw Error(
        "Choose valid active accounts and a supported classification.",
      );
    if (next.length >= 10)
      throw Error("Delete a template before saving another (maximum 10).");
    return [...next, row];
  }
  function axis95DescriptionSuggestion(
    s,
    z,
    type,
    account,
    note,
    asOf = iso(),
  ) {
    const normalized = merchant26,
      query = normalized(note);
    if (!account || query.length < 3 || !["Income", "Expense"].includes(type))
      return null;
    const a = s.accounts.find((a) => a.id === account);
    if (!a || a.archived || a.closed || !v6OwnerMatch(a, z)) return null;
    const matches = (history21(s).merchants.get(query) || []).filter(
      (t) =>
        t.account === account &&
        t.date <= asOf &&
        t.type === (type === "Expense" ? "expense" : "income"),
    );
    const prior = matches
      .filter((t) => !reviewed(t) && !!v82MetaIndex(s).get(t.id))
      .map((t) => axis77DuplicateDraft(s, t, asOf))
      .filter(Boolean)
      .map((x) => x.axisDuplicateClassification);
    return prior.length >= 3 &&
      new Set(prior.map((x) => JSON.stringify(x))).size === 1
      ? { ...prior[0], count: prior.length }
      : null;
  }
  function axis95TransferMatches(s, asOf = iso()) {
    // Only explicitly classified standalone transfer-like cash legs, never ordinary purchases, refunds or linked trades.
    if (!v90Hierarchy(s)) return [];
    const names = new Map(
        s.accounts
          .filter(
            (a) =>
              !a.archived &&
              !a.closed &&
              !loanAccount(a) &&
              owned40(accountOwner(a)),
          )
          .map((a) => [a.id, a.name]),
      ),
      meta = v82MetaIndex(s),
      ids = loanIds(s),
      from = dayShift(asOf, -90),
      rows = s.transactions
        .filter(
          (t) =>
            t.date >= from &&
            t.date <= asOf &&
            t.amount > 0 &&
            names.has(t.account) &&
            ["income", "expense"].includes(t.type) &&
            !t.linkedEventId &&
            !t.earningsSourceAccount &&
            !t.symbol &&
            !meta.get(t.id)?.linked_purchase_id &&
            !reviewed(t),
        )
        .filter((t) => {
          const c = v90Activity(s, t, ids);
          return (
            !c.excluded &&
            v90Valid(s, c) &&
            c.type === "Other Movement" &&
            c.category === "Internal Transfer" &&
            ["External Money", "Between Accounts"].includes(c.subcategory)
          );
        });
    const incoming = new Map(),
      outgoing = rows.filter((t) => t.type === "expense"),
      reverse = new Map(),
      candidates = [];
    for (const t of rows)
      if (t.type === "income") {
        const k = money(t.amount);
        if (!incoming.has(k)) incoming.set(k, []);
        incoming.get(k).push(t);
      }
    for (const t of outgoing) {
      const list = (incoming.get(money(t.amount)) || []).filter(
        (u) =>
          u.account !== t.account &&
          Math.abs(Date.parse(u.date) - Date.parse(t.date)) <= 3 * 86400000,
      );
      if (list.length) {
        candidates.push({ out: t, list });
        for (const u of list) reverse.set(u.id, (reverse.get(u.id) || 0) + 1);
      }
    }
    return candidates
      .sort((a, b) => b.out.date.localeCompare(a.out.date))
      .map(({ out, list }) => ({
        out,
        list,
        status:
          list.length === 1 && reverse.get(list[0].id) === 1
            ? "Possible match"
            : "Ambiguous",
      }));
  }
  function frequent67(s, from, options, asOf) {
    const allowed = new Map(
      options.flatMap(([, list]) => list.map((o) => [o.value, o.label])),
    );
    const counts = new Map();
    for (const t of s.transactions) {
      if (
        t.type !== "transfer" ||
        t.account !== from ||
        t.linkedEventId ||
        !allowed.has(t.to) ||
        t.date > asOf ||
        !active54(s.accounts.find((a) => a.id === t.to))
      )
        continue;
      counts.set(t.to, (counts.get(t.to) || 0) + 1);
    }
    const [win, next] = [...counts].sort((a, b) => b[1] - a[1]);
    return win && win[1] >= 2 && win[1] > (next?.[1] || 0)
      ? { to: win[0], name: allowed.get(win[0]) }
      : null;
  }
  function suggestEntry67(s, z, account) {
    if (
      !account ||
      !["Expense", "Income"].includes(z.type) ||
      z.note.trim().length < 3
    )
      return null;
    const r = suggest20(s, {
      kind: z.type.toLowerCase(),
      source: account,
      note: z.note,
      category: "",
      sub: "",
    });
    if (
      !r.category ||
      !r.sub ||
      !v90Valid(s, { type: z.type, category: r.category, subcategory: r.sub })
    )
      return null;
    return { category: r.category, subcategory: r.sub, label: r.suggestion };
  }
  function axis81SaleAssets(s, account, date = iso(), old = null) {
    if (!account) return [];
    const symbols = new Set(
      ledger(s, date)
        .holdings.filter(
          (h) =>
            h.account === account && h.shares > 0 && !productSymbol40(h.symbol),
        )
        .map((h) => h.symbol),
    );
    if (
      old &&
      old.account === account &&
      ["sell", "asset_transfer"].includes(old.type) &&
      old.symbol
    )
      symbols.add(old.symbol);
    return [...symbols].sort((a, b) => a.localeCompare(b));
  }
  function axis81RequireExisting(s, op, account, symbol, date, old = null) {
    if (
      ["sell", "asset_transfer"].includes(op) &&
      !axis81SaleAssets(s, account, date, old).includes(symbol)
    )
      throw Error(
        "Select an asset held in the source account on the transaction date.",
      );
  }
  function axis81TargetAssets(s, account, old = null) {
    const symbols = new Set(axis62EarningAssets(s, account));
    if (old?.account === account && old.symbol) symbols.add(old.symbol);
    return [...symbols].sort((a, b) => a.localeCompare(b));
  }
  function purchaseNumbers55(f) {
    if (f.buyMode === "units") {
      if (!(Number(f.price) > 0))
        throw Error("Enter a positive price per share.");
      const units =
        money(Number(f.totalPaid) - Number(f.fee || 0)) / Number(f.price);
      const trade = purchaseNumbers55({ ...f, units, buyMode: "total" });
      if (money(trade.units * Number(f.price)) !== trade.amount)
        throw Error("Check the calculated shares.");
      return { ...trade, price: Number(f.price) };
    }
    const units = Number(f.units),
      fee = Number(f.fee ?? 0);
    const positive = (n) => Number.isFinite(n) && n >= 1e-12 && n <= 1e12;
    if (!positive(units))
      throw Error("Enter a positive number of shares or units.");
    if (!Number.isFinite(fee) || fee < 0 || fee > 1e12 || money(fee) !== fee)
      throw Error("Enter a nonnegative fee in dollars and cents.");
    let amount, price;
    if (f.buyMode === "total") {
      const total = Number(f.totalPaid);
      if (
        !Number.isFinite(total) ||
        total <= 0 ||
        total > 1e12 ||
        money(total) !== total
      )
        throw Error("Enter the total paid in dollars and cents.");
      if (total <= fee)
        throw Error("The total paid must be greater than the fee.");
      amount = (Math.round(total * 100) - Math.round(fee * 100)) / 100;
      price = amount / units;
      if (
        !positive(price) ||
        money(units * price) !== amount ||
        money(amount + fee) !== total
      )
        throw Error(
          "Check the total, shares and fee. The unit price is out of range.",
        );
    } else if (f.buyMode === "price") {
      price = Number(f.price);
      if (!positive(price)) throw Error("Enter a positive price per share.");
      amount = money(price * units);
      if (amount < 0.01 || money(amount + fee) > 1e12)
        throw Error(
          "Check the purchase amount. The shares must cost at least $0.01.",
        );
    } else throw Error("Choose how to enter the purchase.");
    return { units, price, amount, fee };
  }
  function purchaseAssets55(s, account, date) {
    const selected = s.accounts.find((a) => a.id === account);
    if (!selected || !validPostingDate(date)) return { held: [], others: [] };
    return derived341(s, ["buy-symbols", account, date], () => {
      const owner = accountOwner(selected),
        held = new Set(),
        others = new Set();
      const allowed = new Set(
        s.accounts
          .filter(
            (a) => active54(a) && !loanAccount(a) && accountOwner(a) === owner,
          )
          .map((a) => a.id),
      );
      for (const h of ledger(s, date).holdings) {
        if (h.shares <= 0 || isYield40(h.symbol) || h.symbol === "CASH")
          continue;
        if (h.account === account) held.add(h.symbol);
        else if (allowed.has(h.account)) others.add(h.symbol);
      }
      for (const symbol of held) others.delete(symbol);
      return { held: [...held].sort(), others: [...others].sort() };
    });
  }
  function purchase55(s, f, original) {
    if (
      !validPostingDate(f.date) ||
      !s.accounts.some((a) => a.id === f.account)
    )
      throw Error("Select an account and a valid trade date.");
    const adding = f.symbol === ":new";
    const symbol = String((adding ? f.newSymbol : f.symbol) || "")
      .trim()
      .toUpperCase();
    if (
      !symbol ||
      symbol.length > 100 ||
      symbol === ":NEW" ||
      isYield40(symbol) ||
      symbol === "CASH"
    )
      throw Error(
        "Enter a market asset symbol. Cash and lending use separate entries.",
      );
    const keep =
      original?.type === "buy" &&
      original.account === f.account &&
      original.symbol === symbol;
    if (!adding && !keep) {
      const { held, others } = purchaseAssets55(s, f.account, f.date);
      if (!held.includes(symbol) && !others.includes(symbol))
        throw Error("Select a current asset or choose Add new asset.");
    }
    return { symbol, ...purchaseNumbers55(f) };
  }
  function repeat54(s, t, today = iso()) {
    if (!t || t.type === "price" || t.date > today || !v90Hierarchy(s))
      return null;
    const lookup = (k) => s.accounts.find((a) => a.id === k),
      a = v90Activity(s, t);
    if (
      a.excluded ||
      !active54(lookup(t.account)) ||
      (t.to && !active54(lookup(t.to)))
    )
      return null;
    const base = {
      date: today,
      amount: t.amount,
      note: t.note || "",
      copied181: t.date,
    };
    if (t.linkedEventId) {
      const draft = draft412(s, t.linkedEventId);
      if (!draft) return null;
      const {
        kind,
        source,
        product,
        receive,
        amount,
        note,
        sourceAsset,
        targetAsset,
        buyUnits,
      } = draft;
      return {
        kind: "earnings106",
        draft: {
          kind,
          source,
          product,
          receive,
          date: today,
          amount,
          note: note || "",
          sourceAsset,
          targetAsset,
          buyUnits,
          shares: "",
          ...(earning67(kind)
            ? {
                moveTo: draft.moveTo,
                portion: draft.portion,
                withheld: draft.withheld,
                charge: draft.charge,
                chargePath: draft.chargePath,
                withholdingPath: draft.withholdingPath,
              }
            : {}),
        },
      };
    }
    if (
      t.type === "income" &&
      (t.earningsSourceAccount ||
        (a.type === "Income" &&
          a.category === "Investments" &&
          v107EarningKind(a.subcategory)))
    ) {
      const kind = t.earningsKind || v107EarningKind(a.subcategory),
        source = t.earningsSourceAccount || t.account;
      const fields = source412(sources412(s, kind), source, t.product40);
      if (!kind || !fields.source || (!fields.product && kind === "lending"))
        return null;
      return {
        kind: "earnings106",
        draft: {
          ...fields,
          kind,
          date: today,
          amount: t.amount,
          note: t.note || "",
          receive: "cash",
          sourceAsset: kind === "lending" ? "" : t.earningsSourceAsset || "",
        },
      };
    }
    if (t.product40) {
      const p = products40(s).find((k) => k.id === t.product40);
      return p && t.symbol === p.id && ["buy", "sell"].includes(t.type)
        ? {
            kind: "post40",
            op: t.type === "buy" ? "lend" : "withdraw",
            pid: p.id,
            draft: base,
          }
        : null;
    }
    if (!v90Valid(s, a)) return null;
    const simple = axis77DuplicateDraft(s, t, today);
    if (simple)
      return { kind: "transactions", draft: { ...simple, copied181: t.date } };
    const x = axis87Draft(s, t),
      from = lookup(x.account),
      to = lookup(x.to);
    if (
      x.type === "transfer" &&
      (builderSavings54(from) || builderSavings54(to))
    ) {
      const release = builderSavings54(from),
        loan = release ? from : to,
        bank = release ? to : from;
      if (bank54(bank, true) && accountOwner(bank) === accountOwner(loan))
        return {
          kind: "v89Loan",
          operation: release ? "release" : "builder",
          bank: bank.id,
          loan: loan.id,
          draft: base,
        };
    }
    if (a.category === "Loans") {
      if (singleRepayment54(s, t)) {
        if (balanceAccounts54(s).some((k) => k.id === t.account))
          return {
            kind: "v89Loan",
            operation: "balancePayment",
            loan: t.account,
            draft: base,
          };
        // An old bank debit has no counterparty. Require an explicit loan selection.
        if (bank54(from, true))
          return {
            kind: "v89Loan",
            operation: "repay",
            bank: from.id,
            draft: base,
          };
        return null;
      }
      const operation = loanRoute54[a.subcategory],
        inbound = ["received", "borrowed"].includes(operation),
        loan = inbound ? from : to,
        bank = inbound ? to : from;
      if (
        t.type !== "transfer" ||
        !operation ||
        !loanMatches54(loan, ["borrowed", "repay"].includes(operation)) ||
        !bank54(bank, false)
      )
        return null;
      return {
        kind: "v89Loan",
        operation,
        loan: loan.id,
        bank: bank.id,
        draft: base,
      };
    }
    if (
      (t.symbol === lendingSymbol && !axis87IsLending(s, t)) ||
      loanAccount(from) ||
      loanAccount(to)
    )
      return null;
    if (
      ![
        "income",
        "expense",
        "transfer",
        "asset_transfer",
        "buy",
        "sell",
      ].includes(x.type) ||
      v90Operation(s, a, null, x.type) !== x.type
    )
      return null;
    const draft = {
      ...base,
      type: x.type,
      route29: {
        type: a.type,
        category: a.category,
        subcategory: a.subcategory,
      },
      account: x.account,
    };
    if (x.to) draft.to = x.to;
    if (trade(x.type))
      Object.assign(draft, {
        symbol: x.symbol,
        units: x.units,
        price: x.price,
        fee: x.fee,
      });
    if (a.category === "Reimbursements")
      draft.detail54 =
        v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory || "";
    return { kind: "transactions", draft };
  }
  function history68(s, scope) {
    return axis80Memo(s, ["merchants68", v6Owner(scope)], () => {
      const accounts = new Map(
        s.accounts
          .filter(
            (a) => active54(a) && !loanAccount(a) && v6OwnerMatch(a, scope),
          )
          .map((a) => [a.id, a.name]),
      );
      const map = new Map(),
        loans = loanIds(s);
      for (const t of s.transactions) {
        if (
          !accounts.has(t.account) ||
          !t.note ||
          !["expense", "income"].includes(t.type) ||
          t.date > iso() ||
          t.linkedEventId ||
          t.earningsKind ||
          reviewed(t)
        )
          continue;
        const a = v90Activity(s, t, loans);
        if (
          a.excluded ||
          a.type !== (t.type === "income" ? "Income" : "Expense") ||
          !v90Valid(s, a) ||
          a.category === "Investments"
        )
          continue;
        const name = merchant26(t.note),
          key = JSON.stringify([
            name,
            t.account,
            a.type,
            a.category,
            a.subcategory,
          ]);
        const prior = map.get(key);
        map.set(key, {
          ...a,
          name,
          account: t.account,
          label: accounts.get(t.account),
          count: (prior?.count || 0) + 1,
          note: prior && prior.date > t.date ? prior.note : t.note,
          date: prior && prior.date > t.date ? prior.date : t.date,
        });
      }
      return [...map.values()].sort(
        (a, b) => b.count - a.count || b.date.localeCompare(a.date),
      );
    });
  }
  function near68(s, t) {
    return s.transactions.find(
      (x) =>
        x.account === t.account &&
        x.type === t.type &&
        x.to === t.to &&
        x.symbol === t.symbol &&
        Math.abs(days21(x.date, t.date)) <= 7 &&
        (t.type === "transfer" ||
          trade(t) ||
          (merchant26(t.note).length >= 3 &&
            merchant26(t.note) === merchant26(x.note))) &&
        t.amount > 0 &&
        closeAmount48(Math.round(t.amount * 100), Math.round(x.amount * 100)),
    );
  }
  function postTrade69(s, r, key) {
    const symbol = (r.tradeAsset || "").trim().toUpperCase(),
      units = Number(r.tradeUnits),
      fee = Number(r.tradeFee || 0),
      sale = r.kind === "sell";
    const account = posting331(s, r.source, "investment"),
      net = +r.amount;
    if (
      !sources412(s, "dividend").some((a) => a.id === account) ||
      !symbol ||
      symbol.length > 100 ||
      isYield40(symbol) ||
      symbol === "CASH"
    )
      throw Error("Check the investment account and market symbol.");
    if (
      !Number.isFinite(units) ||
      units < 1e-12 ||
      units > 1e12 ||
      !Number.isFinite(fee) ||
      fee < 0 ||
      money(fee) !== fee
    )
      throw Error("Check units and fees.");
    const amount = money(net + (sale ? fee : -fee)),
      price = amount / units;
    if (
      !(amount > 0) ||
      price > 1e12 ||
      price < 1e-12 ||
      money(price * units) !== amount
    )
      throw Error("Check net cash, shares and fee.");
    if (sale) axis81RequireExisting(s, "sell", account, symbol, r.date, null);
    const t = {
      id: key,
      account,
      type: r.kind,
      symbol,
      amount,
      price,
      units,
      fee,
      date: r.date,
      note: r.note.trim(),
      category: sale ? "Investment sales" : "Investment purchases",
    };
    let next = { ...s, transactions: [...s.transactions, t] };
    if (v90Hierarchy(s))
      next = v90Record(
        next,
        t,
        {
          type: "Other Movement",
          category: "Investments",
          subcategory: sale ? "Sell" : "Buy",
        },
        null,
      );
    return next;
  }
  return {
    singleRepayment54,
    balanceAccounts54,
    principal54,
    posting331,
    v105FundPurchase,
    axis77DuplicateDraft,
    axis95RecentChoices,
    axis95Duplicate,
    axis95TemplateValid,
    axis95ChangeTemplates,
    axis95DescriptionSuggestion,
    axis95TransferMatches,
    frequent67,
    suggestEntry67,
    axis81SaleAssets,
    axis81RequireExisting,
    axis81TargetAssets,
    purchaseNumbers55,
    purchaseAssets55,
    purchase55,
    repeat54,
    history68,
    near68,
    postTrade69,
  };
};
