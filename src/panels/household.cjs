"use strict";
module.exports = function createHousehold({
  $,
  accountOwner,
  addProduct40,
  axis121HealthSummary,
  axis77EssentialSummary,
  axis80Memo,
  balance40,
  big181,
  button,
  card,
  date341,
  debt,
  deck,
  deleteTransactionRecords,
  draft412,
  field,
  fold,
  grouped29,
  id,
  isYield40,
  iso,
  loanAccount,
  money,
  owned40,
  pair,
  pct,
  planningAccounts34,
  portfolioAccounts,
  post40,
  posting331,
  presets40,
  products40,
  quoteStockTypes,
  rewardModes40,
  sub,
  trade,
  usd,
  v106EventRows,
  v6OwnerMatch,
  v6Sign,
  validate,
}) {
  function members40(s) {
    const list = [...(s.household40?.members || [])];
    for (const a of s.accounts)
      if (
        owned40(accountOwner(a)) &&
        !list.some((m) => m.name === accountOwner(a))
      )
        list.push({
          id: a.ownerId40 || "existing:" + a.id,
          name: accountOwner(a),
        });
    return list;
  }
  function starter40(simple) {
    const Expense = simple
      ? {
          Home: ["Rent", "Utilities"],
          Food: ["Groceries", "Dining"],
          Other: ["General"],
        }
      : {
          Home: ["Rent", "Utilities", "Household"],
          Food: ["Groceries", "Dining"],
          Transportation: ["Transit", "Fuel", "Maintenance"],
          Health: ["Medical", "Dental", "Insurance"],
          Travel: ["Flights", "Accommodation", "Other"],
          Shopping: ["Personal", "Clothing"],
          Entertainment: ["Subscriptions", "Dining out"],
          "Financial fees": ["Fees"],
          Other: ["General"],
        };
    const Income = {
      Employment: ["Salary", "Other"],
      Investments: [
        "Interest",
        "Dividends",
        "Lending",
        "Staking",
        "Promotional rewards",
      ],
      Other: ["General"],
    };
    const H = {
      Income,
      Expense,
      "Other Movement": {
        "Internal Transfer": ["Between Accounts", "External Money"],
        Investments: ["Buy", "Sell"],
        Reimbursements: Object.keys(Expense),
        Reconciling: ["Reconciliation Adjustment"],
        Loans: [
          "Money Lent",
          "Money Borrowed",
          "Repayment Received",
          "Repayment Made",
          "Repayment Reversal",
        ],
      },
    };
    return {
      schema: "folio-category-metadata-v1",
      activity_hierarchy: H,
      category_hierarchy: { income: Income, expense: Expense },
      records: [],
      v7_0_reorganization: { starter40: true },
    };
  }
  function household40(s, f) {
    const old = members40(s),
      members = old.map((m, i) => ({
        ...m,
        name: (f["person" + i] ?? m.name).trim(),
      }));
    for (const name of [f.person, f.mode === "shared" ? f.partner : ""])
      if (name?.trim()) members.push({ id: id(), name: name.trim() });
    if (
      !members.length ||
      members.some(
        (m) =>
          !owned40(m.name) ||
          m.name.length > 60 ||
          /^(unassigned|all owners|__proto__|constructor|prototype)$/i.test(
            m.name,
          ),
      ) ||
      new Set(members.map((m) => m.name.toLowerCase())).size !== members.length
    )
      throw Error("Enter distinct names of up to 60 characters.");
    if (
      f.mode === "shared" &&
      !members.some((m) => m.name.toLowerCase() === "joint")
    )
      members.push({ id: id(), name: "Joint" });
    const map = new Map(old.map((m, i) => [m.name, members[i]])),
      accounts = s.accounts.map((a) => {
        const m = map.get(accountOwner(a));
        return m ? { ...a, owner: m.name, ownerId40: m.id } : a;
      });
    const h = {
      members,
      mode: f.mode || "individual",
      currency: "USD",
      simple: f.interface === "simple",
    };
    const meta = s.classificationMetadata;
    const next = { ...s, accounts, household40: h };
    if (meta?.records)
      next.classificationMetadata = {
        ...meta,
        records: meta.records.map((r) =>
          map.has(r.account_owner)
            ? { ...r, account_owner: map.get(r.account_owner).name }
            : r,
        ),
      };
    if (!meta && !s.accounts.length && !s.transactions.length)
      next.classificationMetadata = starter40(f.categories === "simple");
    validate(next);
    return next;
  }
  function features40(a) {
    const inv = quoteStockTypes.has(a.type) || a.type === "Crypto";
    return (
      a.features40 || {
        cash: !debt(a.type) && !["Real estate", "Vehicle"].includes(a.type),
        market: inv,
        staking: a.type === "Crypto",
        lending: !!a.products40?.length,
        interest: ["HYSA", "Savings", "CD", "Checking"].includes(a.type),
      }
    );
  }
  function choices40(a) {
    return $(
      "details",
      { className: "collapse features40" },
      $("summary", null, "Account features"),
      $(
        "div",
        { className: "stack" },
        field("Apply preset", "preset40", {
          required: false,
          options: [
            { value: "", label: "Use account type" },
            ...Object.keys(presets40),
          ],
          onChange: (e) => {
            const form = e.target.form,
              p = presets40[e.target.value];
            if (!p) return;
            if (form.elements.type) form.elements.type.value = p[0];
            for (const k of [
              "cash",
              "market",
              "staking",
              "lending",
              "interest",
            ])
              form.elements["cap" + k].value = p.includes(k) ? "on" : "off";
          },
        }),
        ...Object.entries({
          cash: "Cash balance",
          market: "Market investments",
          lending: "Lending",
          staking: "Staking",
          interest: "Earns interest",
        }).map(([k, label]) =>
          field(label, "cap" + k, {
            value: a.features40 ? (a.features40[k] ? "on" : "off") : "auto",
            options: [
              { value: "auto", label: "Use account type" },
              { value: "on", label: "Enabled" },
              { value: "off", label: "Disabled" },
            ],
          }),
        ),
        sub(
          "Spending eligibility is separate. A restricted account still contributes to net worth.",
        ),
      ),
    );
  }
  function configure40(s, a, f) {
    const m = members40(s).find((x) => x.name === a.owner),
      out = { ...a, ...(m ? { ownerId40: m.id } : { ownerId40: undefined }) };
    if (!f.capcash) return out;
    const features = { ...features40({ ...a, features40: null }) };
    for (const k of Object.keys(features))
      if (["on", "off"].includes(f["cap" + k]))
        features[k] = f["cap" + k] === "on";
    if (
      (features.lending || features.market || features.staking) &&
      (debt(a.type) || loanAccount(a))
    )
      throw Error("Choose an asset account for investment features.");
    if (!features.lending && a.products40?.length)
      throw Error("Keep lending enabled while products are linked.");
    if (features.staking && !features.market)
      throw Error("Staking needs investment holdings.");
    if (features.lending && !features.cash)
      throw Error("Enable settlement cash for lending.");
    if (
      !features.market &&
      s.transactions.some(
        (t) => t.account === a.id && trade(t.type) && !isYield40(t.symbol),
      )
    )
      throw Error(
        "Keep market investments enabled for this account’s history.",
      );
    return { ...out, features40: features };
  }
  function simple40(s) {
    return !!s.household40?.simple && !portfolioAccounts(s).length;
  }
  function setup40(app) {
    const s = app.state.data,
      people = members40(s),
      first = !s.accounts.length && !s.household40,
      mode =
        s.household40?.mode || (people.length > 1 ? "shared" : "individual");
    return $(
      "form",
      {
        className: "stack",
        onSubmit: async (e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget));
          try {
            const next = household40(s, f);
            await app.save(next);
            app.setState({ householdOwner: "", modal: null });
            if (!s.accounts.length) app.open("accounts");
            else app.notify("Household saved.");
          } catch (err) {
            app.notify(err.message);
          }
        },
      },
      sub(
        first
          ? "Set up your private USD ledger. You can add another member later."
          : "Renaming a member keeps their account links. Joint accounts count once.",
      ),
      field("Workspace", "mode", {
        value: mode,
        onChange: (e) => {
          const slot = e.target.form.querySelector("[data-partner]");
          if (slot) slot.hidden = e.target.value !== "shared";
        },
        options: [
          { value: "individual", label: "Individual" },
          { value: "shared", label: "Household • include Joint" },
        ],
      }),
      ...people.map((m, i) =>
        field("Member " + (i + 1), "person" + i, {
          value: m.name,
          maxLength: 60,
        }),
      ),
      field(people.length ? "Add member (optional)" : "Your name", "person", {
        required: !people.length,
        maxLength: 60,
      }),
      !people.length &&
        $(
          "div",
          { "data-partner": true, hidden: mode !== "shared" },
          field("Second member (optional)", "partner", {
            required: false,
            maxLength: 60,
          }),
        ),
      first &&
        field("Starter categories", "categories", {
          options: [
            { value: "standard", label: "Everyday categories" },
            { value: "simple", label: "Essentials only" },
          ],
        }),
      field("Navigation", "interface", {
        value: s.household40?.simple === false ? "full" : "simple",
        options: [
          { value: "simple", label: "Show relevant tools" },
          { value: "full", label: "Show all tools" },
        ],
      }),
      $(
        "button",
        { className: "btn primary", type: "submit" },
        first ? "Continue to first account" : "Save household",
      ),
    );
  }
  function dialog40(app, title, body) {
    return $(
      "div",
      { className: "overlay" },
      $(
        "section",
        {
          className: "modal form40",
          role: "dialog",
          "aria-modal": true,
          "aria-label": title,
        },
        $(
          "div",
          { className: "modal-head" },
          $("h2", null, title),
          button("✕", () => app.close(), "text", {
            "aria-label": "Close dialog",
          }),
        ),
        body,
      ),
    );
  }
  function start40(app) {
    const s = app.state.data;
    return card(
      "Welcome to AXIS",
      "Private • USD",
      !s.household40
        ? button("Set up household", () => app.open("house40"), "primary")
        : button(
            "Add your first account",
            () => app.open("accounts"),
            "primary",
          ),
      sub(
        "Choose an account type or preset, enter its opening balance, then check it against your statement.",
      ),
      button(
        "Import existing records",
        () => app.go("exchangePage"),
        "secondary",
      ),
      button("Vault & backups", () => app.go("backupTools"), "text"),
    );
  }
  function form40(app, s, action, label, content) {
    return $(
      "form",
      {
        className: "stack",
        onSubmit: async (e) => {
          e.preventDefault();
          if (app.saving) return;
          try {
            if (app.state.data !== s)
              throw Error("Records changed. Reopen this form.");
            const f = Object.fromEntries(new FormData(e.currentTarget)),
              next = action(f);
            if (
              f.op &&
              !confirm(
                label +
                  " · " +
                  usd(+f.amount) +
                  " · " +
                  f.date +
                  "? This only records the activity in AXIS.",
              )
            )
              return;
            await app.save(next);
            app.structuralUndo = { before: s, after: app.state.data };
            app.close();
            app.notify("Saved. Undo available.");
          } catch (err) {
            app.notify(err.message);
          }
        },
      },
      content,
      $(
        "div",
        { className: "form-actions" },
        button("Cancel", () => app.close()),
        $("button", { className: "btn primary", type: "submit" }, label),
      ),
    );
  }
  function productEditor40(app, m) {
    const s = app.state.data,
      a = s.accounts.find((x) => x.id === m.account),
      p = a.products40?.find((v) => v.id === m.pid);
    return dialog40(
      app,
      p ? "Edit lending product" : "Add lending product",
      form40(
        app,
        s,
        (f) => addProduct40(s, a.id, f, m.pid),
        p ? "Save product" : "Add product",
        [
          sub(a.name + " · Settlement in this account’s cash · USD"),
          field("Product name", "product", {
            value: p?.name,
            placeholder: "USDC lending",
            maxLength: 60,
          }),
          field("Provider", "provider", {
            value: p?.provider || a.institution || a.name,
            maxLength: 60,
          }),
          p
            ? pair("Underlying asset", p.asset)
            : field("Underlying asset", "asset", {
                value: "USD",
                maxLength: 20,
              }),
          p
            ? pair("Valuation", p.method)
            : field("Valuation", "method", {
                options: [
                  {
                    value: "balance",
                    label: "Balance • statement total in USD",
                  },
                  { value: "shares", label: "Vault shares • USD per share" },
                  { value: "token", label: "Tokens • USD per token" },
                ],
              }),
          field("Default reward method", "receive", {
            value: p?.receive === "reinvest" ? "asset" : p?.receive,
            options: rewardModes40(a),
          }),
          field("Withdrawals", "access", {
            value: p?.access,
            options: [
              { value: "unknown", label: "Unknown" },
              { value: "available", label: "On demand" },
              { value: "locked", label: "Locked or delayed" },
            ],
          }),
          field("Advertised APY (%)", "apy", {
            value: p?.apy,
            type: "number",
            min: 0,
            step: "any",
            required: false,
          }),
          sub(
            "Only on-demand products enter potential liquidity. No lending counts as spendable cash.",
          ),
        ],
      ),
    );
  }
  function entry40(app, m) {
    const s = app.state.data,
      p = products40(s).find((x) => x.id === m.pid),
      op = m.op,
      mark = op === "mark";
    if (!p) return null;
    const title = { lend: "Lend", withdraw: "Withdraw", mark: "Update value" }[
      op
    ];
    return dialog40(
      app,
      m.draft ? "Repeat " + title.toLowerCase() : title,
      form40(
        app,
        s,
        (f) => post40(s, p.id, f),
        {
          lend: "Record deposit",
          withdraw: "Record withdrawal",
          mark: "Save valuation",
        }[op],
        [
          sub(p.account.name + " · " + p.name + " · " + p.asset),
          $("input", { type: "hidden", name: "op", value: op }),
          field("Posting date", "date", {
            type: "date",
            value: iso(),
            max: iso(),
          }),
          field(
            mark
              ? p.method === "balance"
                ? "Total balance ($)"
                : p.method === "shares"
                  ? "USD per share"
                  : "USD per token"
              : "Amount ($)",
            "amount",
            {
              type: "number",
              value: m.draft?.amount ?? "",
              min: mark && p.method !== "balance" ? "0.000000000001" : 0.01,
              step: mark && p.method !== "balance" ? "any" : 0.01,
            },
          ),
          !mark &&
            p.method !== "balance" &&
            field(
              p.method === "shares" ? "Vault shares" : "Token quantity",
              "units",
              { type: "number", step: "any", min: 0 },
            ),
          field("Note", "note", {
            required: false,
            value: m.draft?.note || "",
          }),
          sub(
            mark
              ? "Updates the valuation only. Use Register reward for separately paid income."
              : "This transfers value between this account’s cash and lending. No funds move outside AXIS.",
          ),
        ],
      ),
    );
  }
  function productPanel40(app, p) {
    const s = app.state.data,
      q = balance40(s, p),
      act = (op, title) =>
        button(
          title,
          () => app.setState({ modal: { kind: "post40", pid: p.id, op } }),
          "secondary",
        );
    return $(
      "section",
      { className: "card product40", key: p.id },
      $("h3", null, p.name),
      sub([...new Set([p.account.name, p.provider, p.asset])].join(" · ")),
      big181(
        "Recorded value",
        usd(q.value),
        q.last ? "Last valuation " + date341(q.last) : "Awaiting first deposit",
      ),
      pair("Net deposits", usd(q.net)),
      pair("Value change", v6Sign(q.change)),
      pair("Rewards received", usd(q.rewards)),
      pair("Total growth", v6Sign(q.total)),
      fold(
        "Product details",
        pair(
          "Access",
          {
            available: "On demand",
            locked: "Locked or delayed",
            unknown: "Unknown",
          }[p.access],
        ),
        pair("Valuation method", p.method),
        p.method !== "balance" && pair("Units", String(q.units)),
        p.apy != null && pair("Advertised APY", pct(p.apy)),
        sub(
          "Growth includes valuation changes and separate rewards. Advertised APY is informational.",
        ),
        !p.account.closed &&
          !p.account.archived &&
          button(
            "Edit product",
            () =>
              app.setState({
                modal: { kind: "product40", account: p.parent, pid: p.id },
              }),
            "text",
          ),
      ),
      !p.account.closed &&
        !p.account.archived &&
        $(
          "div",
          { className: "controls295" },
          act("lend", "Lend"),
          q.value > 0 && act("withdraw", "Withdraw"),
          act("reward", "Register reward"),
          q.units > 0 && act("mark", "Update value"),
        ),
    );
  }
  function breakdown40(s, a, l) {
    if (!a.products40?.length) return null;
    const lending = money(
      products40(s)
        .filter((p) => p.parent === a.id)
        .reduce((sum, p) => sum + balance40(s, p).value, 0),
    );
    const market = money(
      l.holdings
        .filter((h) => h.account === a.id && !isYield40(h.symbol))
        .reduce((sum, h) => sum + h.value, 0),
    );
    return $(
      "div",
      null,
      (features40(a).market || market !== 0) &&
        pair("Market investments", usd(market)),
      pair("Lending", usd(lending)),
      sub(
        planningAccounts34(s).some((v) => v.id === a.id)
          ? "Only cash enters the spending forecast."
          : "This balance is outside the spending forecast.",
      ),
    );
  }
  function shortcuts40(editor, app, h) {
    const set = (category, subcategory) =>
      editor.setState({
        category,
        subcategory,
        direction: category === "Internal Transfer" ? "transfer" : "expense",
        detail: "",
        funding: "",
        purchaseLink: "",
        tradeSymbol: "",
        to: "",
      });
    const list = h["Other Movement"] || {};
    return [
      list["Internal Transfer"]?.includes("Between Accounts") &&
        button(
          "Transfer",
          () => set("Internal Transfer", "Between Accounts"),
          "text",
        ),
      app.state.data.accounts.some(
        (a) =>
          !a.archived &&
          !a.closed &&
          features40(a).market &&
          (!editor.state.account ||
            posting331(app.state.data, editor.state.account, "investment") ===
              a.id),
      ) &&
        ["Buy", "Sell"].map(
          (v) =>
            list.Investments?.includes(v) &&
            button(v, () => set("Investments", v), "text"),
        ),
      products40(app.state.data).length > 0 &&
        button("Lending", () => app.open("catalog40"), "text"),
      list.Loans &&
        button(
          "Loan payment",
          () =>
            app.setState({
              modal: {
                kind: "v89Loan",
                operation: "repay",
                bank: editor.state.account,
              },
            }),
          "text",
        ),
      list["Internal Transfer"]?.includes("Between Accounts") &&
        button(
          "Credit Builder",
          () =>
            app.setState({
              modal: {
                kind: "v89Loan",
                operation: "builder",
                bank: editor.state.account,
              },
            }),
          "text",
        ),
    ];
  }
  function catalogBody40(app, reward = false) {
    const s = app.state.data,
      ps = products40(s).filter(
        (p) =>
          !p.account.archived &&
          !p.account.closed &&
          v6OwnerMatch(p.account, app.state),
      );
    return $(
      "div",
      { className: "stack" },
      ...ps.map((p) =>
        reward
          ? button(
              p.account.name + " · " + p.name,
              () =>
                app.setState({
                  modal: { kind: "post40", op: "reward", pid: p.id },
                }),
              "secondary",
            )
          : productPanel40(app, p),
      ),
      !ps.length &&
        sub(
          "Add a product to track deposits, valuations and rewards separately from market holdings.",
        ),
      fold(
        "Add lending product",
        ...grouped29(s)
          .filter(
            (a) =>
              !loanAccount(a) &&
              !a.archived &&
              !a.closed &&
              !debt(a.type) &&
              owned40(accountOwner(a)) &&
              v6OwnerMatch(a, app.state),
          )
          .map((a) =>
            button(
              a.name,
              () =>
                app.setState({ modal: { kind: "product40", account: a.id } }),
              "secondary",
            ),
          ),
      ),
    );
  }
  function catalog40(app, m) {
    return dialog40(
      app,
      m.reward ? "Choose a product" : "Lending products",
      catalogBody40(app, m.reward),
    );
  }
  function productReview40(app, t) {
    const s = app.state.data,
      p = products40(s).find((x) => x.id === t.product40),
      editable = t.linkedEventId && draft412(s, t.linkedEventId);
    return dialog40(
      app,
      "Lending record",
      deck(
        pair("Product", p.name),
        pair("Date", date341(t.date)),
        pair("Amount", usd(t.amount)),
        !editable &&
          sub(
            "To correct this record, remove the complete event and enter the replacement from the product.",
          ),
        editable &&
          button(
            "Edit earnings",
            () =>
              app.setState({
                modal: { kind: "earnings106", event: t.linkedEventId },
              }),
            "secondary",
          ),
        button(
          "Remove event",
          async () => {
            if (
              !confirm(
                "Remove this complete lending event including any linked acquisition?",
              )
            )
              return;
            try {
              const rows = t.linkedEventId
                  ? v106EventRows(s, t.linkedEventId)
                  : [t],
                next = deleteTransactionRecords(
                  s,
                  rows.map((x) => x.id),
                );
              await app.save(next);
              app.structuralUndo = { before: s, after: app.state.data };
              app.close();
              app.notify("Removed. Undo available.");
            } catch (err) {
              app.notify(err.message);
            }
          },
          "danger",
        ),
      ),
    );
  }
  function householdHealth32(s, asOf) {
    return axis80Memo(s, ["household-health", asOf], () => {
      const h = axis121HealthSummary(s, {}, asOf);
      return { h, e: axis77EssentialSummary(s, {}, h) };
    });
  }
  return {
    members40,
    household40,
    features40,
    choices40,
    configure40,
    simple40,
    setup40,
    dialog40,
    start40,
    productEditor40,
    entry40,
    productPanel40,
    breakdown40,
    shortcuts40,
    catalogBody40,
    catalog40,
    productReview40,
    householdHealth32,
  };
};
