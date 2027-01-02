"use strict";
module.exports = function createEntry({
  workspace,
  $,
  Axis120SplitEditor,
  Conditional24,
  F6,
  Purchase55,
  Receipt18,
  Sale67,
  TargetAsset65,
  V82CategoryFields,
  V90TransactionEditor,
  accountOwner,
  axis120Bulk,
  axis120Ordinary,
  axis120SplitGroup,
  axis13Scope,
  axis62EarningAssets,
  axis64IdentityExtra,
  axis64IdentityFields,
  axis78AuditPanel,
  axis81RequireExisting,
  axis81SaleAssets,
  axis87Draft,
  axis87IsLending,
  axis87RouteTrade,
  axis87SaveLending,
  axis87Virtual,
  axis95Duplicate,
  balanceAccounts54,
  bank54,
  budgetKey,
  builderSavings54,
  button,
  card,
  cashSettings27,
  catName,
  categoryList,
  categoryOptions,
  choices40,
  configure40,
  dateLabel,
  dayShift,
  debt,
  dialog40,
  displayAccounts,
  earningPhrase75,
  earningsIntent77,
  field,
  fingerprint,
  fold,
  groups29,
  hint18,
  history68,
  id,
  input20,
  isRecovery,
  isYield40,
  iso,
  labels,
  lazy18,
  ledger,
  loanAccount,
  loanDisplayTitle,
  loanIds,
  loanLabel,
  loanMatches54,
  loanOps54,
  members40,
  money,
  n,
  near68,
  net,
  norm20,
  normalizedBudgets,
  num,
  owned40,
  pair,
  phrase68,
  principal54,
  purchase55,
  quoteTargets,
  realAccounts,
  repeat54,
  searchable80,
  singleRepayment54,
  startRepeat54,
  sub,
  targetKey26,
  trade,
  txPrimary,
  types,
  usd,
  v102Fields,
  v103BackIcon,
  v105FundPurchase,
  v107RecordOptions,
  v82Hierarchy,
  v82MetaIndex,
  v82RecordEdit,
  v82Subcategory,
  v89Category,
  v89IsLoan,
  v89Subcategory,
  v90Activity,
  v90Hierarchy,
  v90LedgerCategory,
  v90Record,
  v90Same,
  v90Valid,
  validPostingDate,
  validate,
}) {
  function axis81TradeField(s, op, account, date, value, change, old = null) {
    const options = axis81SaleAssets(s, account, date, old);
    return searchable80(
      $(
        "label",
        { className: "field", key: "symbol" },
        $("span", null, "Ticker / asset symbol"),
        $(
          "select",
          {
            name: "symbol",
            value: options.includes(value) ? value : "",
            required: true,
            onChange: (e) => change(e.target.value),
          },
          $(
            "option",
            { value: "" },
            !account
              ? "Select account first"
              : options.length
                ? "Select held asset…"
                : "No assets held on this date",
          ),
          ...options.map((v) => $("option", { key: v, value: v }, v)),
        ),
      ),
      "Assets",
      options.map((value) => ({ label: value, value })),
      change,
    );
  }
  function axis62SourceAssetField(s, source, kind, value, change) {
    const assets = axis62EarningAssets(s, source),
      selected = assets.includes(value) ? value : "";
    return $(
      "label",
      { className: "field", key: "sourceAsset" },
      $(
        "span",
        null,
        "Source asset" + (kind === "interest" ? " (optional)" : ""),
      ),
      $(
        "select",
        {
          name: "sourceAsset",
          value: selected,
          required: kind !== "interest",
          disabled: !source || !assets.length,
          onChange: (e) => change(e.target.value),
        },
        $(
          "option",
          { value: "" },
          !source
            ? "Select source account first"
            : !assets.length
              ? "No recorded assets in this account"
              : kind === "interest"
                ? "None / account interest"
                : "Select asset…",
        ),
        ...assets.map((a) => $("option", { key: a, value: a }, a)),
      ),
      value &&
        !selected &&
        $(
          "small",
          { className: "negative" },
          "Previously entered asset is not in this account. Select a recorded asset.",
        ),
      source &&
        !assets.length &&
        kind !== "interest" &&
        $(
          "small",
          { className: "fine" },
          "Record the asset acquisition or transfer first.",
        ),
    );
  }
  function activityAgain67(app, f, a, op) {
    if (f.again67 !== "on") return app.close();
    const repeat = {
      kind: "transactions",
      entryId: id(),
      draft: {
        account: f.account,
        date: f.date,
        type: op,
        route29: {
          type: a.type,
          category: a.type === "Other Movement" ? a.category : "",
          subcategory: a.type === "Other Movement" ? a.subcategory : "",
        },
      },
    };
    app.setState({ modal: repeat, txType: op });
  }
  function quick68(editor, s, app, z) {
    const line = z.quick68 || "",
      parsed = line.trim()
        ? phrase68(s, app.state, line, iso(), z.account)
        : null,
      key = norm20(z.note);
    const matches =
      key.length >= 2
        ? history68(s, app.state)
            .filter(
              (x) =>
                x.type === z.type &&
                (!z.account || z.account === x.account) &&
                x.name.includes(key),
            )
            .slice(0, 3)
        : [];
    const earning = earningsIntent77(line),
      result = earning
        ? earningPhrase75(s, app.state, line, { source: z.account })
        : null;
    const ready = earning
      ? !!result?.draft
      : parsed && validPostingDate(parsed.tradeDate);
    const apply = () => {
      if (ready && earning)
        return app.setState({
          modal: {
            kind: "earnings106",
            initial77: { ...result.draft, filled75: true },
            earningKind: result.draft.kind,
          },
        });
      if (ready)
        editor.setState({
          ...parsed,
          quick68: "",
          quickFilled74: true,
          tradeSymbol: "",
        });
    };
    const missing =
      z.quickFilled74 &&
      [
        !z.account && "account",
        z.direction === "transfer" && !z.to && "destination",
        !z.category && "category",
        z.category && !z.subcategory && "subcategory",
      ].filter(Boolean);
    return [
      fold(
        "Quick entry",
        input20(
          "Describe an expense or income, transfer or earnings",
          "text",
          line,
          (quick68) => editor.setState({ quick68, quickFilled74: false }),
          {
            placeholder: "$45 groceries at Walmart using Chase",
            maxLength: 180,
            enterKeyHint: "done",
            onKeyDown: (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                apply();
              }
            },
          },
        ),
        line.trim() &&
          sub(
            earning
              ? result?.preview ||
                  result?.error ||
                  "Include the earnings amount in dollars."
              : parsed?.direction === "transfer"
                ? [
                    "Transfer",
                    usd(+parsed.amount),
                    s.accounts.find((a) => a.id === parsed.account)?.name ||
                      "Choose source",
                    "→",
                    s.accounts.find((a) => a.id === parsed.to)?.name ||
                      "Choose destination",
                    parsed.tradeDate,
                  ].join(" ")
                : !parsed
                  ? "Enter one amount and a description, such as $25 at Target."
                  : !ready
                    ? "Use a valid date through today."
                    : [
                        parsed.type,
                        usd(+parsed.amount),
                        parsed.note,
                        s.accounts.find((a) => a.id === parsed.account)?.name ||
                          "Choose account",
                        parsed.category || "Choose category",
                        parsed.subcategory || "Choose subcategory",
                        parsed.tradeDate,
                      ].join(" · "),
          ),
        button("Fill draft", apply, "secondary", { disabled: !ready }),
      ),
      z.quickFilled74 &&
        $(
          "small",
          { role: "status" },
          missing.length
            ? "Draft filled. Choose " + missing.join(" and ") + "."
            : "Draft filled. Review and save.",
        ),
      matches.length > 0 &&
        $(
          "div",
          { className: "recent26" },
          ...matches.map((x, i) =>
            button(
              x.note + " · " + x.label + " · " + x.subcategory,
              () =>
                editor.setState({
                  note: x.note,
                  category: x.category,
                  subcategory: x.subcategory,
                  account: x.account,
                  detail: "",
                  purpose: "",
                  purchaseLink: "",
                }),
              "text",
              { key: i },
            ),
          ),
        ),
    ];
  }
  return {
    helpers: { axis81TradeField, axis62SourceAssetField, quick68 },
    enumerable: [
      "v89SaveLoan",
      "v89LoanModal",
      "loanAndActivityEditor",
      "v90SaveTransaction",
      "classifiedActivityEditor",
      "splitPanel",
      "v90BulkEdit",
    ],
    methods: {
      baseEditor() {
        let m = this.state.modal;
        if (!m) return null;
        let { kind, item: x } = m;
        x = x || m.draft || {};
        let fields = [],
          s = this.state.data,
          linkedLoan = s.accounts.find(
            (a) => loanAccount(a) && (a.id === x.account || a.id === x.to),
          ),
          loanId = m.draft?.loanId || linkedLoan?.id,
          acc = s.accounts
            .filter(
              (a) =>
                (!a.archived || a.id === x.account || a.id === x.to) &&
                (!loanAccount(a) || a.id === loanId),
            )
            .map((a) => ({ value: a.id, label: a.name })),
          sourceOpts = m.draft?.loanId
            ? acc.filter((a) =>
                m.draft.fromLoan ? a.value === loanId : a.value !== loanId,
              )
            : acc,
          destOpts = m.draft?.loanId
            ? acc.filter((a) =>
                m.draft.fromLoan ? a.value !== loanId : a.value === loanId,
              )
            : acc;
        if (kind === "accounts")
          fields = [
            field(
              loanAccount(x) || m.draft?.loanNew
                ? "Loan name"
                : "Nickname / display name",
              "name",
              { value: x.name },
            ),
            ...(!loanAccount(x) && !m.draft?.loanNew
              ? axis64IdentityExtra(x)
              : []),
            !m.draft?.loanNew && !loanAccount(x) && choices40(x),
            field("Account type", "type", { value: x.type, options: types }),
            num(
              "Opening cash ($) · enter the amount owed for debt",
              "opening",
              x.opening ?? 0,
              -1e12,
              1e12,
            ),
            field("Owner", "owner", {
              options: [
                { value: "", label: "Select owner…" },
                ...members40(s).map((m) => m.name),
              ],
              value: owned40(accountOwner(x.name ? x : null))
                ? accountOwner(x)
                : members40(s)[0]?.name || "",
            }),
            field("Institution", "institution", {
              value: x.institution,
              required: false,
            }),
            x.group
              ? field("Group / purpose", "group", {
                  value: x.group,
                  required: false,
                })
              : $("input", { type: "hidden", name: "group", value: "" }),
            field("Account color", "color", {
              type: "color",
              value: x.color || "#51d6a0",
            }),
          ];
        if (kind === "transactions") {
          let uiType = this.state.txType,
            type = uiType === "reimbursement" ? "income" : uiType,
            isTrade = trade(type),
            isTransfer = ["transfer", "asset_transfer"].includes(type),
            market = ["buy", "sell"].includes(type),
            assetAccount =
              m.assetAccount ?? x.account ?? sourceOpts[0]?.value ?? "",
            assetDate = m.assetDate ?? x.date ?? iso(),
            assetSymbol = m.assetSymbol ?? x.symbol ?? "",
            assetSet = (patch) => this.setState({ modal: { ...m, ...patch } });
          fields = [
            isTrade && type !== "price"
              ? $(
                  "label",
                  { className: "field", key: "date" },
                  $("span", null, "Date"),
                  $("input", {
                    name: "date",
                    type: "date",
                    value: assetDate,
                    max: iso(),
                    required: true,
                    onChange: (e) => assetSet({ assetDate: e.target.value }),
                  }),
                )
              : field(
                  type === "transfer" ? "Withdrawal / source date" : "Date",
                  "date",
                  { type: "date", value: x.date || iso(), max: iso() },
                ),
            type === "transfer" &&
              field(
                "Receipt / destination date (optional)",
                "destinationDate",
                {
                  type: "date",
                  value: x.destinationDate || "",
                  max: iso(),
                  required: false,
                },
              ),
            type === "transfer" &&
              $(
                "p",
                { className: "fine" },
                "Leave receipt date blank for a same-day transfer. Use the actual posting date in each account.",
              ),
            $(
              "label",
              { className: "field" },
              $("span", null, "Type"),
              $(
                "select",
                {
                  name: "type",
                  value: uiType,
                  onChange: (e) => this.setState({ txType: e.target.value }),
                },
                Object.entries({ ...labels, reimbursement: "Reimbursement" })
                  .filter(([t]) =>
                    loanId
                      ? t === "transfer"
                      : this.state.txType === "price"
                        ? t === "price"
                        : t !== "price",
                  )
                  .map(([t, label]) =>
                    $("option", { key: t, value: t }, label),
                  ),
              ),
            ),
            isTrade && type !== "price"
              ? $(
                  "label",
                  { className: "field", key: "account" },
                  $("span", null, isTransfer ? "From account" : "Account"),
                  $(
                    "select",
                    {
                      name: "account",
                      value: assetAccount,
                      required: true,
                      onChange: (e) =>
                        assetSet({
                          assetAccount: e.target.value,
                          assetSymbol: "",
                        }),
                    },
                    ...sourceOpts.map((a) =>
                      $("option", { key: a.value, value: a.value }, a.label),
                    ),
                  ),
                )
              : field(isTransfer ? "From account" : "Account", "account", {
                  options: sourceOpts,
                  value: x.account,
                }),
            isTransfer &&
              field("To account", "to", {
                options: destOpts,
                value: x.to || destOpts[1]?.value,
              }),
            type === "buy"
              ? $(Purchase55, {
                  key: "buy55",
                  s,
                  account: assetAccount,
                  date: assetDate,
                  initial: x,
                })
              : [
                  isTrade &&
                    (type === "price"
                      ? field("Ticker / asset symbol", "symbol", {
                          value: x.symbol,
                          ...(m.draft?.activePriceOnly
                            ? { options: quoteTargets(s).map((t) => t.symbol) }
                            : {}),
                        })
                      : axis81TradeField(
                          s,
                          type,
                          assetAccount,
                          assetDate,
                          assetSymbol,
                          (v) => assetSet({ assetSymbol: v }),
                          m.item,
                        )),
                  type === "sell"
                    ? $(Sale67, { x })
                    : type === "asset_transfer"
                      ? num(
                          "Shares / units",
                          "units",
                          x.units ?? "",
                          0.000000000001,
                          1e12,
                        )
                      : type === "price" &&
                        num(
                          "Current price per unit ($)",
                          "price",
                          x.price ?? "",
                          0.000000000001,
                          1e12,
                        ),
                ],
            !isTrade &&
              num("Amount ($)", "amount", x.amount ?? "", 0.01, 1e12, 0.01),
            !isTrade &&
              !isTransfer &&
              (v82Hierarchy(s)
                ? $(V82CategoryFields, {
                    key: "classification-" + uiType,
                    s,
                    type,
                    initial: x,
                    reimbursement: uiType === "reimbursement",
                  })
                : field("Category", "category", {
                    options: categoryOptions(
                      s,
                      type,
                      x.category ? catName(s, { ...x, type }) : "",
                    ).filter(
                      (c) =>
                        type !== "income" ||
                        (uiType === "reimbursement"
                          ? isRecovery(c)
                          : !isRecovery(c)),
                    ),
                    value: x.category ? catName(s, { ...x, type }) : "",
                    groupKind: type,
                    data: s,
                  })),
            field("Detail / original description", "note", {
              value: x.note,
              required: false,
              maxLength: Math.max(500, (x.note || "").length),
            }),
            isTrade &&
              $(
                "p",
                { className: "fine" },
                "Trade prices update the last recorded market price for this symbol. Use Price update for a new valuation without moving cash.",
              ),
          ];
        }
        if (kind === "holdings")
          fields = [
            field("Ticker / asset symbol", "symbol", { value: x.symbol }),
            num("Shares or units", "shares", x.shares ?? ""),
            num("Current price per unit ($)", "price", x.price ?? ""),
            num("Average cost per unit ($)", "cost", x.cost ?? ""),
          ];
        if (kind === "targets")
          fields = [
            hint18(
              axis13Scope(s, this.state, x.account)[0]?.name ||
                "Select an account",
            ),
            $(TargetAsset65, {
              key: targetKey26(x),
              s,
              z: this.state,
              account: x.account,
              symbol: x.symbol || "",
            }),
            num("Target allocation (%)", "weight", x.weight ?? "", 0, 100),
          ];
        if (kind === "budgets")
          fields = [
            field("Category", "category", {
              options: categoryOptions(s, "expense", x.category).filter(
                (c) =>
                  categoryList(s).find((a) => a.name === c)?.kind !== "review",
              ),
              value: x.category,
              groupKind: "expense",
              data: s,
            }),
            num("Monthly limit ($)", "limit", x.limit ?? "", 0.01),
          ];
        if (kind === "goals")
          fields = [
            field("Goal name", "name", { value: x.name }),
            num("Target ($)", "target", x.target ?? "", 0.01),
            $(
              Conditional24,
              {
                key: x.id || "new",
                label: "Link to account balance",
                name: "linkedAccount",
                match: "",
                value: x.linkedAccount || "",
                options: [
                  { value: "", label: "Manual amount" },
                  ...realAccounts(s)
                    .filter(
                      (a) =>
                        !debt(a.type) &&
                        (a.id === x.linkedAccount ||
                          !groups29(s).some((g) => g.cash?.id === a.id)),
                    )
                    .map((a) => ({
                      value: a.id,
                      label:
                        groups29(s).find((g) => g.cash?.id === a.id)?.a.name ||
                        a.name,
                    })),
                ],
              },
              num("Manually saved ($)", "saved", x.saved ?? 0),
            ),
          ];
        if (kind === "plan") {
          let p = s.plan;
          fields = [
            field("Starting amount ($) · blank = net worth", "initial", {
              type: "number",
              min: 0,
              step: "any",
              value: p.initial ?? "",
              required: false,
            }),
            num("Monthly contribution ($)", "monthly", p.monthly, 0, 1e9),
            num("Years", "years", p.years, 1, 60, 1),
            num("Annual effective return (%)", "rate", p.rate, -99, 100, 0.1),
            num(
              "Annual inflation (%)",
              "inflation",
              p.inflation,
              -99,
              100,
              0.1,
            ),
          ];
        }
        let names = {
          accounts: "account",
          transactions: "transaction",
          holdings: "holding",
          targets: "allocation target",
          budgets: "budget",
          goals: "goal",
          plan: "projection",
        };
        return $(
          "div",
          {
            className: "overlay",
            onClick: (e) => {
              if (e.target === e.currentTarget) this.close();
            },
          },
          $(
            "section",
            {
              className: "modal",
              role: "dialog",
              "aria-modal": "true",
              "aria-label": names[kind],
            },
            $(
              "div",
              { className: "modal-head" },
              $(
                "h2",
                null,
                `${m.item || kind === "plan" ? "Edit" : "Add"} ${names[kind]}`,
              ),
              button("✕", () => this.close(), "text", {
                "aria-label": "Close dialog",
              }),
            ),
            kind === "transactions" &&
              !m.item &&
              !v82Hierarchy(s) &&
              button(
                "Import screenshot, PDF or CSV",
                () => this.open("scan20"),
                "secondary",
              ),
            $(
              "form",
              { key: m.entryId, onSubmit: (e) => this.onSubmit(e) },
              ...fields,
              kind === "transactions" &&
                !m.item &&
                !loanId &&
                this.state.txType !== "price" &&
                $(
                  "label",
                  { className: "fine" },
                  $("input", { type: "checkbox", name: "again67" }),
                  " Save and add another",
                ),
              $(
                "div",
                { className: "form-actions" },
                kind === "transactions" &&
                  m.item &&
                  button(
                    "Delete transaction",
                    () => this.deleteTransactions([m.item.id]),
                    "danger",
                    { disabled: this.state.busy },
                  ),
                kind === "budgets" &&
                  m.item &&
                  normalizedBudgets(s).some(
                    (b) => b.category === m.item.category,
                  ) &&
                  button(
                    "Remove limit",
                    async () => {
                      await this.remove("budgets", m.item);
                      if (
                        !normalizedBudgets(this.state.data).some(
                          (b) => b.category === m.item.category,
                        )
                      )
                        this.close();
                    },
                    "danger",
                    { disabled: this.state.busy },
                  ),
                button("Cancel", () => this.close()),
                $(
                  "button",
                  { type: "submit", className: "btn primary" },
                  "Save",
                ),
              ),
            ),
          ),
        );
      },
      async onSubmit(e) {
        e.preventDefault();
        if (this.saving) return;
        let f = Object.fromEntries(new FormData(e.currentTarget)),
          { kind, item } = this.state.modal,
          s = this.state.data,
          obj;
        try {
          if (kind === "transactions" && f.type === "reimbursement")
            f.type = "income";
          if (kind === "accounts") {
            if (!members40(s).some((m) => m.name === f.owner))
              throw Error(
                "Set up a member in Settings → Household, then select an owner.",
              );
            let name = f.name.trim();
            if (
              (this.state.modal.draft?.loanNew || loanAccount(item)) &&
              (!/^Loan (receivable|payable) · .+/.test(name) ||
                f.type !== (name.startsWith("Loan payable") ? "Loan" : "Other"))
            )
              throw Error(
                "Keep the loan prefix and matching loan type, and enter a person or loan name.",
              );
            if (
              s.accounts.some(
                (a) =>
                  a.id !== item?.id &&
                  [a.name, ...(a.aliases || [])].some(
                    (x) => x.toLowerCase() === name.toLowerCase(),
                  ),
              )
            )
              throw Error("Account name or alias already exists.");
            if (
              item &&
              debt(item.type) !== debt(f.type) &&
              !confirm(
                "Change asset/liability classification? Verify the opening balance.",
              )
            )
              return;
            obj = {
              ...item,
              id: item?.id || id(),
              name,
              type: f.type,
              opening: debt(f.type) ? -Math.abs(n(f.opening)) : n(f.opening),
              owner: f.owner || "Unassigned",
              institution: f.institution.trim(),
              group: f.group.trim(),
              color: f.color,
              aliases: [
                ...new Set([
                  ...(item?.aliases || []),
                  ...(item && item.name !== name ? [item.name] : []),
                ]),
              ],
              archived: item?.archived || false,
            };
            if (!loanAccount(obj))
              obj = {
                ...obj,
                ...axis64IdentityFields(
                  s,
                  item || null,
                  name,
                  f.statementName,
                  f.accountLast4,
                ),
                ...cashSettings27(item, f),
              };
            obj = configure40(s, obj, f);
          }
          if (kind === "transactions") {
            if (
              this.state.modal.draft?.activePriceOnly &&
              (f.type !== "price" ||
                !quoteTargets(s).some(
                  (t) =>
                    t.symbol ===
                    String(f.symbol || "")
                      .trim()
                      .toUpperCase(),
                ))
            )
              throw Error("Select a currently held asset.");
            if (
              ["transfer", "asset_transfer"].includes(f.type) &&
              f.account === f.to
            )
              throw Error("Choose two different accounts.");
            if (f.date > iso())
              throw Error("Future transactions are not supported.");
            let isTrade = trade(f.type),
              market = ["buy", "sell"].includes(f.type);
            obj = {
              ...item,
              id: item?.id || id(),
              date: f.date,
              type: f.type,
              account: f.account,
              to: ["transfer", "asset_transfer"].includes(f.type)
                ? f.to
                : undefined,
              amount:
                f.type === "sell"
                  ? money(n(f.units) * n(f.price))
                  : isTrade
                    ? 0
                    : money(n(f.amount)),
              category:
                f.type === "transfer"
                  ? item?.type === "transfer" &&
                    item.account === f.account &&
                    item.to === f.to &&
                    item.category !== "Transfer"
                    ? item.category
                    : loanLabel(s, f.account, f.to)
                  : isTrade
                    ? labels[f.type]
                    : f.category,
              note: f.note.trim(),
            };
            delete obj.destinationDate;
            for (const k of ["symbol", "units", "price", "fee"]) delete obj[k];
            if (f.type === "transfer" && f.destinationDate) {
              if (!validPostingDate(f.destinationDate))
                throw Error("Invalid receipt date.");
              if (f.destinationDate !== f.date)
                obj.destinationDate = f.destinationDate;
            }
            if (f.type === "buy")
              Object.assign(
                obj,
                purchase55(s, f, item || this.state.modal.draft),
              );
            else if (isTrade) {
              Object.assign(obj, {
                symbol: String(f.symbol || "")
                  .trim()
                  .toUpperCase(),
                units: f.type === "price" ? 0 : n(f.units),
                price: f.type === "asset_transfer" ? 0 : n(f.price),
                fee: market ? money(n(f.fee)) : 0,
              });
              axis81RequireExisting(
                s,
                f.type,
                obj.account,
                obj.symbol,
                obj.date,
                item,
              );
              if (
                f.type === "sell" &&
                (!(obj.price > 0) ||
                  !(obj.units > 0) ||
                  money(obj.amount - obj.fee) !== Number(f.net) ||
                  Number(f.net) < 0)
              )
                throw Error("Check the sale proceeds and fee.");
            }
          }
          if (kind === "holdings")
            obj = {
              id: item?.id || id(),
              symbol: f.symbol.trim().toUpperCase(),
              shares: n(f.shares),
              price: n(f.price),
              cost: n(f.cost),
            };
          if (kind === "targets") {
            const account = item?.account || this.state.modal.draft?.account;
            if (!account || !axis13Scope(s, this.state, account).length)
              throw Error("Choose an investment account.");
            if (!f.weight?.trim() || !Number.isFinite(+f.weight))
              throw Error("Enter a percentage from 0 to 100.");
            obj = {
              account,
              symbol: f.symbol.trim().toUpperCase(),
              weight: +f.weight,
            };
            if (isYield40(obj.symbol))
              throw Error(
                "Lending products are excluded from market allocation targets.",
              );
          }
          if (kind === "budgets") {
            const budgets = normalizedBudgets(s),
              key = v82Hierarchy(s) ? f.category : budgetKey(f.category);
            if (
              budgets.some(
                (b) =>
                  b.category !== item?.category &&
                  (v82Hierarchy(s) ? b.category : budgetKey(b.category)) ===
                    key,
              )
            )
              throw Error("A budget already exists for this category.");
            await this.save({
              ...s,
              budgets: [
                ...budgets.filter((b) => b.category !== item?.category),
                { category: f.category, limit: n(f.limit) },
              ],
            });
            this.close();
            this.notify("Saved successfully");
            return;
          }
          if (kind === "goals")
            obj = {
              id: item?.id || id(),
              name: f.name.trim(),
              target: n(f.target),
              saved: n(f.saved),
              ...(f.linkedAccount ? { linkedAccount: f.linkedAccount } : {}),
            };
          if (kind === "plan") {
            await this.save({
              ...s,
              plan: {
                initial: f.initial === "" ? null : n(f.initial),
                monthly: n(f.monthly),
                years: n(f.years),
                rate: n(f.rate),
                inflation: n(f.inflation),
              },
            });
            this.close();
            return;
          }
          if (
            !obj ||
            ("name" in obj && !obj.name) ||
            ("symbol" in obj && !obj.symbol)
          )
            throw Error("Enter a name or symbol.");
          const key = (x) =>
            kind === "targets"
              ? targetKey26(x)
              : kind === "budgets"
                ? x.category
                : x.id;
          let next = s[kind].filter((x) => !item || key(x) !== key(item));
          if (next.some((x) => key(x) === key(obj)))
            throw Error("This record already exists. Edit it instead.");
          if (kind === "transactions") {
            const rows = item
                ? s.transactions.map((x) => (x.id === item.id ? obj : x))
                : [...next, obj],
              base = { ...s, transactions: rows },
              updated = v82Hierarchy(s)
                ? v82RecordEdit(base, obj, f.subcategory, item)
                : base;
            if (
              item &&
              !confirm(
                "Save changes to this transaction? This may change account balances and financial reports.",
              )
            )
              return;
            await this.save(updated);
            if (item)
              this.structuralUndo = { before: s, after: this.state.data };
            if (!item && f.again67 === "on")
              this.setState({
                modal: {
                  kind: "transactions",
                  entryId: id(),
                  draft: { date: f.date, account: f.account },
                },
                txType: this.state.txType,
              });
            else this.close();
            this.notify(
              item
                ? "Transaction updated. Undo available."
                : "Saved successfully",
            );
            return;
          }
          if (item && ["transactions", "accounts"].includes(kind)) {
            await this.change(
              kind,
              s[kind].map((x) => (x.id === item.id ? obj : x)),
            );
          } else await this.change(kind, [...next, obj]);
          this.close();
          this.notify("Saved successfully");
        } catch (err) {
          this.notify(err.message);
        }
      },
      loanMovement(a, fromLoan) {
        const payable = a.name.startsWith("Loan payable");
        this.setState({
          modal: {
            kind: "v89Loan",
            operation: fromLoan
              ? payable
                ? "borrowed"
                : "received"
              : payable
                ? "repay"
                : "lent",
            loan: a.id,
          },
        });
      },
      v89SaveLoan: async function (e) {
        e.preventDefault();
        if (this.saving) return;
        const s = this.state.data,
          op = this.state.modal.operation,
          f = Object.fromEntries(new FormData(e.currentTarget));
        try {
          const { next, t, loan, bank, created, fromLoan } = principal54(
            s,
            op,
            f,
          );
          const debit = op === "balancePayment";
          const possible = s.transactions.some(
            (x) =>
              x.date === t.date &&
              x.amount === t.amount &&
              ((x.type === t.type &&
                x.account === t.account &&
                x.to === t.to) ||
                (debit && x.type === "transfer" && x.to === loan.id) ||
                (op === "builder" &&
                  x.account === loan.id &&
                  singleRepayment54(s, x))),
          );
          const prompt = [
            possible
              ? "Possible duplicate. This amount is already recorded on this date. Check your statement before saving."
              : "",
            created
              ? "Create " +
                loan.name +
                " with " +
                usd(loan.opening) +
                " opening balance?"
              : "",
            loanOps54[op] + " · " + usd(t.amount) + " · " + t.date,
            debit
              ? loan.name +
                " and recorded net worth each decrease by " +
                usd(t.amount) +
                ". Your bank balance stays the same."
              : (fromLoan ? loan.name : bank.name) +
                " → " +
                (fromLoan ? bank.name : loan.name),
            "Record in AXIS?",
          ]
            .filter(Boolean)
            .join("\n");
          if (!confirm(prompt)) return;
          if (this.state.data !== s)
            throw Error("Records changed. Check the payment again.");
          await this.save(next);
          this.structuralUndo = { before: s, after: this.state.data };
          this.close();
          this.notify(
            debit
              ? "Payment recorded. Undo available."
              : "Transfer recorded. Undo available.",
          );
        } catch (err) {
          this.notify(err.message);
        }
      },
      v89LoanModal: function () {
        const s = this.state.data,
          m = this.state.modal,
          op = m.operation,
          borrow = op === "borrowed" || op === "repay",
          pay = op === "received" || op === "repay",
          credit = ["builder", "release"].includes(op);
        const debit = op === "balancePayment",
          previous = balanceAccounts54(s);
        const banks = s.accounts.filter((a) => bank54(a, credit)),
          bank = banks.find((a) => a.id === m.bank);
        const matches = debit
          ? previous
          : s.accounts.filter((a) =>
              credit
                ? builderSavings54(a) &&
                  (!bank || accountOwner(a) === accountOwner(bank))
                : loanMatches54(a, borrow),
            );
        const options = matches.map((a) => ({
          value: a.id,
          label:
            credit || debit
              ? a.name + " · " + accountOwner(a)
              : loanDisplayTitle(s, a),
        }));
        if (!credit && !debit)
          options.push({
            value: pay ? "__opening" : "__new",
            label: pay ? "Add existing loan with balance" : "New loan",
          });
        if (op === "builder" && !matches.length)
          options.push({
            value: "__builder",
            label: "Create restricted savings",
          });
        const selected = options.some((x) => x.value === m.loan)
          ? m.loan
          : !credit && !debit && !pay
            ? "__new"
            : options.length === 1
              ? options[0].value
              : "";
        const change = (patch) => this.setState({ modal: { ...m, ...patch } });
        const select = (label, name, value, rows, set) =>
          $(
            "label",
            { className: "field" },
            $("span", null, label),
            $(
              "select",
              {
                name,
                value,
                required: true,
                onChange: (e) => set(e.target.value),
              },
              $(
                "option",
                { value: "" },
                rows.length ? "Select…" : "No matching accounts",
              ),
              ...rows.map((x) =>
                $("option", { key: x.value, value: x.value }, x.label),
              ),
            ),
          );
        const switchTo = (v) => {
          if (!v) return;
          const related =
            ["builder", "balancePayment"].includes(v) &&
            ["builder", "balancePayment"].includes(op);
          change({
            operation: v,
            loan: related ? selected : "",
            bank: v === "balancePayment" ? "" : bank?.id || "",
            draft: related ? m.draft : null,
          });
        };
        const operations = Object.entries(loanOps54)
          .filter(([v]) => v !== "balancePayment" || previous.length)
          .map(([value, label]) => ({ value, label }));
        return dialog40(
          this,
          debit ? "Credit Builder payment" : "Record loan",
          $(
            "form",
            {
              key: debit || op === "builder" ? "builder" : op,
              className: "stack",
              onSubmit: (e) => this.v89SaveLoan(e),
            },
            select("Loan activity", "operation", op, operations, switchTo),
            pay &&
              button(
                op === "repay"
                  ? "OnePay Credit Builder payment"
                  : "Credit Builder savings returned",
                () => switchTo(borrow ? "builder" : "release"),
                "text",
              ),
            op === "builder" &&
              previous.length > 0 &&
              button(
                "Pay from Credit Builder balance",
                () => switchTo("balancePayment"),
                "secondary",
              ),
            debit &&
              $(
                "div",
                { className: "v7-note" },
                $("b", null, "Payment from the existing balance"),
                sub(
                  "Use this only for a debit on the Credit Builder account itself. It lowers that balance and net worth. Your bank balance stays the same.",
                ),
                button(
                  "Paid from my bank instead",
                  () => switchTo("builder"),
                  "text",
                ),
              ),
            credit &&
              $(
                "div",
                { className: "v7-note" },
                $(
                  "b",
                  null,
                  op === "builder"
                    ? "Only enter what you paid"
                    : "Only enter the savings returned",
                ),
                sub(
                  op === "builder"
                    ? "If OnePay used $24 of locked funds toward a $25 payment and debited $1, enter $1."
                    : "Use the amount actually released to your bank account.",
                ),
                sub(
                  "Tracks refundable contributions as restricted savings. Do not use if you already track the full locked funds and loan separately.",
                ),
              ),
            !debit &&
              select(
                credit
                  ? op === "builder"
                    ? "Paid from"
                    : "Returned to"
                  : "Financial account",
                "bank",
                bank?.id || "",
                banks.map((a) => ({ value: a.id, label: a.name })),
                (v) => change({ bank: v, ...(credit ? { loan: "" } : {}) }),
              ),
            select(
              debit
                ? "Credit Builder account"
                : credit
                  ? "Restricted savings"
                  : "Loan / counterparty",
              "loan",
              selected,
              options,
              (v) => change({ loan: v }),
            ),
            debit &&
              selected &&
              pair(
                "Current balance",
                usd(ledger(s, iso()).balances[selected] || 0),
              ),
            !credit &&
              pay &&
              selected !== "__opening" &&
              button(
                "Add existing loan with balance",
                () => change({ loan: "__opening" }),
                "text",
              ),
            credit &&
              !options.length &&
              sub(
                "Record previous contributions first or check the owner and restricted account.",
              ),
            selected === "__builder" &&
              sub(
                "Creates OnePay Credit Builder with a zero opening balance. Enter previous contributions separately if needed.",
              ),
            ["__new", "__opening"].includes(selected) &&
              field("Counterparty / loan name", "counterparty", {
                maxLength: 100,
              }),
            selected === "__opening" && [
              num(
                "Principal before this payment ($)",
                "opening",
                "",
                0.01,
                1e12,
                0.01,
              ),
              sub(
                "For loans that predate your ledger. This sets an opening balance across your history without adding money to the bank. Enter only principal. Record fees or interest separately.",
              ),
            ],
            field(debit ? "Payment date" : "Withdrawal / source date", "date", {
              type: "date",
              value: iso(),
              max: iso(),
            }),
            !debit &&
              field(
                "Receipt / destination date (optional)",
                "destinationDate",
                { type: "date", required: false, max: iso() },
              ),
            num(
              credit
                ? op === "builder"
                  ? "Your contribution ($)"
                  : "Savings returned ($)"
                : "Amount ($)",
              "amount",
              m.draft?.amount ?? "",
              0.01,
              1e12,
              0.01,
            ),
            field("Description", "note", {
              required: false,
              value: m.draft?.note || "",
              maxLength: 500,
            }),
            sub(
              debit
                ? "Recorded as Loans / Repayment Made. Income and spending stay unchanged."
                : "This records a transfer between balances. Income and spending stay unchanged.",
            ),
            $(
              "div",
              { className: "form-actions" },
              button("Cancel", () => this.close()),
              $(
                "button",
                {
                  className: "btn primary",
                  type: "submit",
                  disabled: !selected || (!debit && !bank) || this.saving,
                },
                "Save",
              ),
            ),
          ),
        );
      },
      loanAndActivityEditor: function () {
        const m = this.state.modal;
        if (m?.kind === "v89Loan") return this.v89LoanModal();
        if (m?.kind !== "transactionDetail") return this.baseEditor();
        const s = this.state.data,
          t = s.transactions.find((t) => t.id === m.item.id);
        if (!t) return null;
        const logical = axis87Draft(s, axis87RouteTrade(s, t) || t),
          names = new Map(displayAccounts(s).map((a) => [a.id, a.name])),
          r = v82MetaIndex(s).get(t.id),
          row = (k, v) =>
            v !== undefined &&
            v !== "" &&
            $(
              "div",
              { className: "cash-row" },
              $("span", null, k),
              $("b", null, String(v)),
            );
        return $(
          "div",
          {
            className: "overlay",
            onClick: (e) => {
              if (e.target === e.currentTarget) this.close();
            },
          },
          $(
            "section",
            {
              className: "modal",
              role: "dialog",
              "aria-modal": "true",
              "aria-label": "Transaction details",
            },
            $(
              "div",
              { className: "modal-head v103-detail-modal-head" },
              $(
                "button",
                {
                  type: "button",
                  className: "v103-back",
                  "aria-label": "Close dialog",
                  title: "Back to transactions",
                  onClick: () => this.close(),
                },
                v103BackIcon(),
              ),
              $("h2", null, "Transaction details"),
            ),
            $("div", { className: "account-value" }, txPrimary(logical)),
            row("Date", dateLabel(logical)),
            row(
              "Type",
              v90Hierarchy(s)
                ? v90Activity(s, t).type
                : isRecovery(t.category)
                  ? "Reimbursement"
                  : labels[t.type],
            ),
            row("Account", names.get(logical.account)),
            row("Destination", names.get(logical.to)),
            row("Category", v89Category(s, t)),
            row("Subcategory", v89Subcategory(s, t) || "Unspecified"),
            row("Trip", r?.trip_label),
            v90Hierarchy(s) &&
              v90Activity(s, t).category === "Reimbursements" &&
              row(
                "Reimbursed expense detail",
                r?.reimbursed_expense_subcategory,
              ),
            v89IsLoan(t, loanIds(s)) &&
              row("Recorded classification", catName(s, t)),
            row("Asset", t.symbol),
            row("Units", t.units),
            row("Price", t.price),
            row("Fee", t.fee),
            $("h3", null, "Description"),
            $("p", { className: "v83-full-note" }, t.note || "No description"),
            r?.review_note && fold("Audit notes", $("p", null, r.review_note)),
            lazy18("Receipt on this device", () =>
              $(Receipt18, { id: t.id, key: t.id }),
            ),
            axis78AuditPanel(s, t.id),
            t.type === "expense" &&
              button(
                "Split expense",
                () => {
                  this.close();
                  this.splitExpense(t);
                },
                "text",
              ),
            repeat54(s, t) &&
              button(
                "Repeat as new activity",
                () => startRepeat54(this, t),
                "secondary",
              ),
            $(
              "div",
              { className: "form-actions" },
              button("Delete", () => this.deleteTransactions([t.id]), "danger"),
              button("Edit", () => this.open("transactions", t), "primary"),
            ),
          ),
        );
      },
      v90SaveTransaction: async function (
        e,
        a,
        op,
        detail,
        old,
        receipt = null,
      ) {
        e.preventDefault();
        if (this.saving) return;
        const s = this.state.data,
          f = Object.fromEntries(new FormData(e.currentTarget));
        try {
          if (f.amount !== undefined) {
            if (
              !(+f.amount > 0) ||
              +f.amount > 1e12 ||
              money(+f.amount) !== +f.amount
            )
              throw Error("Enter a positive dollar amount.");
          }
          if (
            receipt &&
            (!receipt.size ||
              receipt.size > 2097152 ||
              !["application/pdf", "image/jpeg", "image/png"].includes(
                receipt.type,
              ))
          )
            throw Error("Choose a PDF, PNG or JPEG up to 2 MB.");
          if (
            axis87IsLending(s, old) ||
            axis87Virtual(s, f.account) ||
            axis87Virtual(s, f.to)
          ) {
            if (
              op !== "transfer" ||
              !v90Valid(s, a) ||
              a.category !== "Internal Transfer" ||
              a.subcategory !== "Between Accounts"
            )
              throw Error(
                "Lending movements must be cash transfers between accounts.",
              );
            const next = axis87SaveLending(s, f, old, old?.id || id());
            if (
              !confirm(
                "Save lending transfer? Vault shares are estimated from the last recorded rate unless supplied or retained from an unchanged withdrawal/deposit.",
              )
            )
              return;
            if (this.state.data !== s)
              throw Error("Ledger changed. Try again.");
            await this.save(next);
            this.structuralUndo = { before: s, after: this.state.data };
            activityAgain67(this, f, a, op);
            this.notify("Lending transfer saved. Undo available.");
            return;
          }
          if (!v90Valid(s, a))
            throw Error("Choose a valid type, category and subcategory.");
          if (!validPostingDate(f.date) || f.date > iso())
            throw Error("Enter a valid posting date.");
          if (
            old &&
            ["buy", "sell", "asset_transfer", "transfer"].includes(old.type) &&
            op !== old.type
          )
            throw Error(
              "Changing the ledger operation of a trade or transfer requires individual reconciliation.",
            );
          if (
            old &&
            v90Activity(s, old).category === "Loans" &&
            !v90Same(a, v90Activity(s, old))
          )
            throw Error(
              "Use the loan history to change loan principal movements.",
            );
          if (
            !s.accounts.some(
              (x) => x.id === f.account && owned40(accountOwner(x)),
            )
          )
            throw Error("Select an account with an assigned owner.");
          if (!old && !String(f.note || "").trim())
            throw Error("Enter a description.");
          const isTransfer = ["transfer", "asset_transfer"].includes(op),
            market = ["buy", "sell"].includes(op),
            isTrade = trade(op),
            obj = {
              ...old,
              id: old?.id || id(),
              type: op,
              date: f.date,
              account: f.account,
              note: String(f.note || "").trim(),
            };
          for (const k of [
            "to",
            "destinationDate",
            "symbol",
            "units",
            "price",
            "fee",
          ])
            delete obj[k];
          if (op !== "income")
            for (const k of [...v102Fields, "earningsSourceAsset"])
              delete obj[k];
          if (isTransfer) {
            if (
              !s.accounts.some(
                (x) => x.id === f.to && owned40(accountOwner(x)),
              ) ||
              f.to === f.account
            )
              throw Error("Choose two different owned accounts.");
            obj.to = f.to;
            if (op === "transfer" && f.destinationDate) {
              if (
                !validPostingDate(f.destinationDate) ||
                f.destinationDate > iso()
              )
                throw Error("Enter a valid receipt date.");
              if (f.destinationDate !== f.date)
                obj.destinationDate = f.destinationDate;
            }
          }
          if (op === "buy")
            Object.assign(obj, purchase55(s, f, old || this.state.modal.draft));
          else if (isTrade) {
            obj.symbol = String(f.symbol || "")
              .trim()
              .toUpperCase();
            axis81RequireExisting(
              s,
              op,
              obj.account,
              obj.symbol,
              obj.date,
              old,
            );
            obj.units = n(f.units);
            obj.price = market ? n(f.price) : 0;
            obj.fee = market ? money(n(f.fee)) : 0;
            obj.amount = market
              ? old &&
                old.type === op &&
                old.units === obj.units &&
                old.price === obj.price
                ? old.amount
                : money(obj.units * obj.price)
              : 0;
            if (
              op === "sell" &&
              f.net !== undefined &&
              (!(obj.price > 0) ||
                !(obj.units > 0) ||
                money(obj.amount - obj.fee) !== Number(f.net) ||
                Number(f.net) < 0)
            )
              throw Error("Check the shares, price, fee and sale proceeds.");
          } else obj.amount = money(n(f.amount));
          obj.category = v90LedgerCategory(s, a, op, obj, old);
          let next = {
            ...s,
            transactions: old
              ? s.transactions.map((t) => (t.id === old.id ? obj : t))
              : [...s.transactions, obj],
          };
          next = v90Record(next, obj, a, old, detail);
          next = v107RecordOptions(next, obj, a, f);
          if (Object.prototype.hasOwnProperty.call(f, "trip_label")) {
            const trip = String(f.trip_label || "")
              .trim()
              .slice(0, 100);
            next = {
              ...next,
              classificationMetadata: {
                ...next.classificationMetadata,
                records: next.classificationMetadata.records.map((r) =>
                  r.transaction_id === obj.id ? { ...r, trip_label: trip } : r,
                ),
              },
            };
          }
          const funding =
            !old && op === "buy" ? String(f.funding_account || "") : "";
          if (funding) {
            next = v105FundPurchase(next, obj, funding, id());
            const src = displayAccounts(s).find((a) => a.id === funding),
              dst = displayAccounts(s).find((a) => a.id === obj.account),
              amount = money(obj.amount + obj.fee),
              available = ledger(s, obj.date).cash[funding] || 0;
            if (
              !confirm(
                "Record " +
                  usd(amount) +
                  " transfer from " +
                  src.name +
                  " to " +
                  dst.name +
                  " and the " +
                  obj.symbol +
                  " purchase together?\n\nOnly proceed if this funding transfer has not already been recorded." +
                  (available < amount
                    ? "\n\nWarning: recorded cash on that date is " +
                      usd(available) +
                      ". This transfer would make that account negative."
                    : "") +
                  "\n\nThe two records can be edited or deleted separately after saving.",
              )
            )
              return;
          }
          validate(next);
          const similar68 = !old && near68(s, obj);
          if (
            similar68 &&
            !confirm(
              "Similar entry on " +
                similar68.date +
                " · " +
                usd(similar68.amount) +
                " · " +
                similar68.note +
                ". Save another?",
            )
          )
            return;
          if (
            !similar68 &&
            !old &&
            (["Income", "Expense"].includes(a.type)
              ? axis95Duplicate(s, obj)
              : F6.duplicates([
                  ...s.transactions.filter(
                    (t) => t.date === obj.date && t.type === obj.type,
                  ),
                  obj,
                ]).some((g) => g.includes(obj))) &&
            !confirm(
              "Possible duplicate: an activity with the same date, account, amount and description already exists. Save another activity anyway?",
            )
          )
            return;
          if (
            !similar68 &&
            !old &&
            this.state.modal?.draft?.axisDuplicateClassification &&
            !axis95Duplicate(s, obj) &&
            axis95Duplicate(s, { ...obj, date: dayShift(obj.date, -1) }) &&
            !confirm(
              "This matches a purchase or receipt from the previous day. Record another?",
            )
          )
            return;
          if (
            old &&
            !confirm(
              "Save changes to this activity? This may change financial reports or account balances.",
            )
          )
            return;
          if (this.state.data !== s) throw Error("Ledger changed. Try again.");
          await this.save(next);
          this.structuralUndo = { before: s, after: this.state.data };
          activityAgain67(this, f, a, op);
          if (receipt)
            try {
              await workspace.receipt18(obj.id, receipt);
            } catch (err) {
              this.notify(
                "Activity saved. Receipt failed. Reattach from transaction details.",
              );
              return;
            }
          this.notify(
            funding
              ? "Purchase and funding transfer saved together. Undo available."
              : "Activity saved. Undo available.",
          );
        } catch (err) {
          this.notify(err.message);
        }
      },
      classifiedActivityEditor: function () {
        const m = this.state.modal,
          s = this.state.data;
        if (
          !v90Hierarchy(s) ||
          m?.kind !== "transactions" ||
          this.state.txType === "price" ||
          m.item?.type === "price" ||
          m.draft?.activePriceOnly
        )
          return this.loanAndActivityEditor();
        const x = axis87RouteTrade(s, m.item) ||
          m.item ||
          m.draft || {
            type:
              this.state.txType === "reimbursement"
                ? "income"
                : this.state.txType,
          };
        return $(
          "div",
          {
            className: "overlay",
            onClick: (e) => {
              if (e.target === e.currentTarget) this.close();
            },
          },
          $(
            "section",
            {
              className: x.axisDuplicateClassification
                ? "modal sort181"
                : "modal axis100-editor",
              role: "dialog",
              "aria-modal": "true",
              "aria-label": "transaction",
            },
            $(
              "div",
              { className: "modal-head" },
              $(
                "h2",
                null,
                m.item
                  ? "Edit activity"
                  : x.copied181 || x.axisDuplicateClassification
                    ? "Repeat activity"
                    : "New activity",
              ),
              !m.item &&
                !x.axisDuplicateClassification &&
                button("Import…", () => this.open("scan20"), "text", {
                  className: "btn text launch20",
                  "aria-label": "Import screenshot, PDF or CSV",
                }),
              button("✕", () => this.close(), "text", {
                "aria-label": "Close dialog",
              }),
            ),
            $(V90TransactionEditor, {
              key:
                x.id || m.entryId || (x.copied181 ? "copy54" : "new-activity"),
              app: this,
              s,
              initial: x,
              existing: !!m.item,
            }),
          ),
        );
      },
      splitPanel: function () {
        const s = this.state.data,
          t = this.state.splitItem;
        if (!v90Hierarchy(s)) return this.basicSplitPanel();
        if (!t) return null;
        const m = v82MetaIndex(s).get(t.id);
        if (
          !axis120Ordinary(s, t) ||
          t.type !== "expense" ||
          axis120SplitGroup(s, t) ||
          (String(m?.reimbursable || "").trim() &&
            !/^(no|false|0|n\/a)$/i.test(String(m.reimbursable).trim()))
        )
          return card(
            "Split unavailable",
            "Only unlinked, unsplit ordinary expenses without expected reimbursements can be split.",
            button("Cancel", () => this.setState({ splitItem: null })),
          );
        return $(Axis120SplitEditor, { key: t.id, app: this, s, t });
      },
      v90BulkEdit: async function (e, selected, type, action) {
        e.preventDefault();
        const s = this.state.data,
          f = Object.fromEntries(new FormData(e.currentTarget)),
          a = { type, category: f.category, subcategory: f.subcategory };
        try {
          const next = axis120Bulk(s, [...selected], action, a, f.destination);
          if (this.saving || this.state.data !== s)
            throw Error("Ledger changed. Review again.");
          if (
            !confirm(
              "Change " +
                selected.size +
                " selected activities? " +
                (action === "category"
                  ? a.category + " / " + a.subcategory
                  : "Move to " +
                    s.accounts.find((x) => x.id === f.destination).name) +
                " · Amounts and dates unchanged.",
            )
          )
            return;
          await this.save(next);
          this.structuralUndo = { before: s, after: this.state.data };
          this.setState({ activitySelected: [] });
          this.notify("Activities updated. Undo available.");
        } catch (e) {
          this.notify(e.message);
        }
      },
      bulkEdit(e, selected) {
        e.preventDefault();
        let f = Object.fromEntries(new FormData(e.currentTarget)),
          s = this.state.data;
        try {
          let next = {
            ...s,
            transactions: s.transactions.map((t) => {
              if (!selected.has(t.id)) return t;
              if (f.action === "category") {
                let c = categoryList(s).find((x) => x.name === f.category);
                if (
                  !["income", "expense"].includes(t.type) ||
                  !c ||
                  !(c.kind === t.type || c.kind === "review")
                )
                  throw Error(
                    "Selection contains incompatible transaction types.",
                  );
                return { ...t, category: c.name };
              }
              if (trade(t.type))
                throw Error(
                  "Investment movements need individual reconciliation.",
                );
              if (t.to === f.destination)
                throw Error("Cannot create a self-transfer.");
              return { ...t, account: f.destination };
            }),
          };
          if (v82Hierarchy(s) && f.action === "category")
            for (const t of next.transactions.filter((t) =>
              selected.has(t.id),
            )) {
              const old = s.transactions.find((x) => x.id === t.id);
              if (old.category !== t.category)
                next = v82RecordEdit(next, t, undefined, old);
            }
          delete next.lastImport;
          validate(next);
          if (
            confirm(
              "Change " +
                selected.size +
                " selected records? Net worth: " +
                usd(net(s)) +
                " → " +
                usd(net(next)) +
                ". Account balances may change.",
            )
          ) {
            this.structure(next, "Transactions updated.");
            this.setState({ activitySelected: [] });
          }
        } catch (err) {
          this.notify(err.message);
        }
      },
      splitExpense(t) {
        if (t.type !== "expense")
          return this.notify("Only expenses can be split.");
        let s = this.state.data;
        this.setState({ splitItem: t });
      },
      basicSplitPanel() {
        let t = this.state.splitItem,
          s = this.state.data;
        if (!t) return null;
        return card(
          "Split expense",
          usd(t.amount) + " · " + t.date,
          $(
            "form",
            {
              onSubmit: (e) => {
                e.preventDefault();
                let f = Object.fromEntries(new FormData(e.currentTarget)),
                  a = money(n(f.first)),
                  b = money(t.amount - a);
                if (a <= 0 || b <= 0)
                  return this.notify("Both portions must be positive.");
                if (
                  !s.transactions.some(
                    (x) => x.id === t.id && fingerprint(x) === fingerprint(t),
                  )
                )
                  return this.notify("Original transaction changed.");
                const secondId = id();
                let next = {
                  ...s,
                  transactions: s.transactions.flatMap((x) =>
                    x.id !== t.id
                      ? [x]
                      : [
                          { ...t, amount: a, category: f.category1 },
                          {
                            ...t,
                            id: secondId,
                            amount: b,
                            category: f.category2,
                          },
                        ],
                  ),
                };
                if (v82Hierarchy(s)) {
                  const first = next.transactions.find((x) => x.id === t.id),
                    second = next.transactions.find((x) => x.id === secondId),
                    sourceSub = v82Subcategory(s, t);
                  next = v82RecordEdit(next, first, undefined, t);
                  next = v82RecordEdit(
                    next,
                    second,
                    second.category === t.category ? sourceSub : undefined,
                    null,
                  );
                  const meta = next.classificationMetadata;
                  next = {
                    ...next,
                    classificationMetadata: {
                      ...meta,
                      records: meta.records.map((r) =>
                        r.transaction_id === secondId
                          ? { ...r, split_from_transaction_id: t.id }
                          : r,
                      ),
                    },
                  };
                }
                delete next.lastImport;
                this.structure(next, "Expense split.");
                this.setState({ splitItem: null });
              },
            },
            num(
              "First portion ($)",
              "first",
              money(t.amount / 2),
              0.01,
              t.amount - 0.01,
              0.01,
            ),
            field("First category", "category1", {
              options: categoryOptions(s, "expense", t.category),
              value: t.category,
              groupKind: "expense",
              data: s,
            }),
            field("Remaining portion category", "category2", {
              options: categoryOptions(s, "expense", t.category),
              value: t.category,
              groupKind: "expense",
              data: s,
            }),
            $(
              "button",
              { type: "submit", className: "btn primary" },
              "Save split",
            ),
            button("Cancel", () => this.setState({ splitItem: null })),
          ),
        );
      },
    },
  };
};
