"use strict";
module.exports = function createEditor({
  $,
  Axis95Templates,
  Purchase55,
  R,
  RepeatPicker54,
  Sale67,
  V90ClassificationFields,
  accountOwner,
  amountField,
  axis101FieldRow,
  axis120Split,
  axis80Memo,
  axis81TradeField,
  axis87Draft,
  axis87IsLending,
  axis87Virtual,
  axis95RecentChoices,
  button,
  card,
  displayAccounts,
  features40,
  field,
  frequent67,
  groups29,
  hint18,
  input20,
  iso,
  labels,
  lazy18,
  loanAccount,
  loanRoute54,
  money,
  num,
  posting331,
  quick68,
  repeat181,
  searchable80,
  shortcuts40,
  suggestEntry67,
  trade,
  transferPreview67,
  travel56,
  usd,
  v105AccountGroups,
  v105GroupedSelect,
  v107EarningKind,
  v107Purpose,
  v6Owner,
  v7Line,
  v82MetaIndex,
  v90Activity,
  v90Hierarchy,
  v90Operation,
  v90Same,
  v90Valid,
}) {
  class V90TransactionEditor extends R.Component {
    constructor(p) {
      super(p);
      const { s, initial: raw, existing } = p,
        x = existing ? axis87Draft(s, raw) : raw,
        a = existing
          ? v90Activity(s, raw)
          : x.route29
            ? x.route29
            : x.axisDuplicateClassification &&
                v90Valid(s, x.axisDuplicateClassification)
              ? x.axisDuplicateClassification
              : x.type && x.type !== "expense"
                ? v90Activity(s, { ...x, category: x.category || "", id: "" })
                : { type: "Expense", category: "", subcategory: "" };
      this.state = {
        type: a.type || "Expense",
        category: a.category || "",
        subcategory: a.subcategory || "",
        direction:
          x.type === "expense"
            ? "expense"
            : x.type === "asset_transfer"
              ? "asset_transfer"
              : "income",
        detail:
          v82MetaIndex(s).get(x.id)?.reimbursed_expense_subcategory ||
          x.detail54 ||
          "",
        account:
          x.account ||
          (existing
            ? ""
            : s.accounts.filter((k) => !k.archived && !loanAccount(k))
                  .length === 1
              ? s.accounts.find((k) => !k.archived && !loanAccount(k))?.id
              : "") ||
          "",
        to: x.to || "",
        funding: "",
        purpose:
          v82MetaIndex(s).get(x.id)?.spending_purpose ||
          x.axisDuplicatePurpose ||
          "",
        purchaseLink: v82MetaIndex(s).get(x.id)?.linked_purchase_id || "",
        tradeDate: x.date || iso(),
        tradeSymbol: x.symbol || "",
        note: x.note || "",
        amount:
          x.amount == null
            ? ""
            : x.axisDuplicateClassification && +x.amount === money(+x.amount)
              ? Number(x.amount).toFixed(2)
              : String(x.amount),
      };
    }
    render() {
      const { app, s, initial: raw, existing } = this.props,
        x = existing ? axis87Draft(s, raw) : raw,
        h = v90Hierarchy(s),
        z = this.state,
        a = { type: z.type, category: z.category, subcategory: z.subcategory },
        old = existing ? raw : null,
        valid = v90Valid(s, a),
        op = v90Operation(s, a, old, z.direction),
        lockedLoan = existing && v90Activity(s, x).category === "Loans",
        isTrade = trade(op),
        market = ["buy", "sell"].includes(op),
        isTransfer = ["transfer", "asset_transfer"].includes(op),
        mode =
          op === "transfer"
            ? "lendingTransfer"
            : op === "asset_transfer"
              ? "asset"
              : market
                ? "investment"
                : "all",
        original =
          existing &&
          op === v90Operation(s, v90Activity(s, raw), raw, z.direction),
        accounts = v105AccountGroups(s, original ? [x.account] : [], mode),
        selected = posting331(s, z.account, mode, original ? x.account : ""),
        account = accounts.some((g) => g[1].some((o) => o.value === selected))
          ? selected
          : "",
        destinations = v105AccountGroups(
          s,
          original ? [x.to] : [],
          mode,
          account,
        ),
        target = posting331(s, z.to, mode, original ? x.to : ""),
        to = destinations.some((g) => g[1].some((o) => o.value === target))
          ? target
          : "",
        fundingGroups = v105AccountGroups(s, [], "funding", account),
        funding = fundingGroups.some((g) =>
          g[1].some((o) => o.value === z.funding),
        )
          ? z.funding
          : "",
        selection = (
          label,
          name,
          value,
          opts,
          change,
          disabled = false,
          required = true,
        ) =>
          $(
            "label",
            { className: "field" },
            $("span", null, label),
            $(
              "select",
              {
                name,
                value,
                onChange: (e) => change(e.target.value),
                disabled,
                required,
              },
              ...opts.map((v) =>
                $(
                  "option",
                  { key: v.value ?? v, value: v.value ?? v },
                  v.label ?? v,
                ),
              ),
            ),
          ),
        placeholder = { value: "", label: "Select…" },
        other = a.type === "Other Movement",
        cash =
          other &&
          !["Loans", "Investments"].includes(a.category) &&
          !(
            a.category === "Internal Transfer" &&
            a.subcategory === "Between Accounts"
          ),
        loanNew = !existing && a.category === "Loans",
        loanRoute = loanRoute54;
      const quick =
          !existing &&
          !x.axisDuplicateClassification &&
          !x.note &&
          x.amount == null &&
          !x.to &&
          !x.symbol,
        template = {
          favoriteAmount: z.amount,
          type: z.type,
          category: z.category,
          subcategory: z.subcategory,
          account,
          to: op === "transfer" ? to : "",
          note: z.note,
          direction: z.direction,
        },
        suggest = quick && !z.category ? suggestEntry67(s, z, account) : null;
      const preferred =
        !existing && op === "transfer" && account && !to
          ? frequent67(s, account, destinations, z.tradeDate)
          : null;
      const marketAccount =
        groups29(s).find((g) => g.cash?.id === account)?.a ||
        s.accounts.find((v) => v.id === account);
      const allowed67 = (c) =>
        existing ||
        !marketAccount ||
        z.type !== "Other Movement" ||
        c !== "Investments" ||
        features40(marketAccount).market;
      const choices67 = Object.keys(h[z.type] || {}).filter(allowed67);
      const transfer80 =
        a.category === "Internal Transfer" &&
        a.subcategory === "Between Accounts";
      const classify80 = ([category, subcategory]) =>
        this.setState({
          category,
          subcategory,
          detail: "",
          funding: "",
          purpose: "",
          purchaseLink: "",
          direction: category === "Reimbursements" ? "income" : z.direction,
        });
      const paths80 =
        lockedLoan || transfer80
          ? []
          : axis80Memo(s, ["classification-paths", z.type, choices67], () =>
              choices67.flatMap((c) =>
                (h[z.type][c] || []).map((k) => ({
                  label: c + " / " + k,
                  value: [c, k],
                })),
              ),
            );
      const entry80 = quick && !isTrade ? quick68(this, s, app, z) : [];
      const openEarnings = (earningKind) =>
        app.setState({
          modal: {
            kind: "earnings106",
            earningKind,
            source:
              groups29(s).find((g) => g.cash?.id === z.account)?.a.id ||
              z.account,
            entryDate: z.tradeDate,
            entryAmount: z.amount,
            entryNote: z.note,
          },
        });
      const directEntry =
        !loanNew &&
        !(
          !existing &&
          a.type === "Income" &&
          a.category === "Investments" &&
          v107EarningKind(a.subcategory)
        );
      const recent =
        !existing &&
        !x.axisDuplicateClassification &&
        !x.note &&
        x.amount == null &&
        !z.category
          ? axis80Memo(
              s,
              ["axis95-recent", v6Owner(app.state), z.type, account || ""],
              () => axis95RecentChoices(s, app.state, z.type, account || ""),
            )
          : [];
      if (!existing && x.axisDuplicateClassification)
        return repeat181(
          this,
          app,
          s,
          x,
          { ...z, account },
          a,
          op,
          accounts,
          valid,
        );
      return $(
        "form",
        {
          className: "axis100-entry axis101-entry",
          onSubmit: (e) => app.v90SaveTransaction(e, a, op, z.detail, old),
        },
        !existing &&
          x.copied181 &&
          hint18(
            "New copy from " +
              x.copied181 +
              ". Check the accounts, dates and amounts. The original stays unchanged.",
          ),
        $(
          "div",
          {
            className: "axis101-type",
            role: "group",
            "aria-label": "Activity type",
          },
          ...["Expense", "Income", "Transfer", "Other Movement"]
            .filter((v) =>
              v === "Transfer"
                ? h["Other Movement"]?.["Internal Transfer"]?.includes(
                    "Between Accounts",
                  )
                : Object.hasOwn(h, v),
            )
            .map((v) =>
              $(
                "button",
                {
                  type: "button",
                  key: v,
                  "aria-pressed":
                    v === "Transfer" ? transfer80 : z.type === v && !transfer80,
                  disabled: lockedLoan,
                  onClick: () => {
                    if (v === "Transfer")
                      this.setState({
                        type: "Other Movement",
                        category: "Internal Transfer",
                        subcategory: "Between Accounts",
                        direction: "transfer",
                        detail: "",
                        funding: "",
                        purpose: "",
                        purchaseLink: "",
                      });
                    else if (z.type !== v || transfer80)
                      this.setState({
                        type: v,
                        category: "",
                        subcategory: "",
                        detail: "",
                        funding: "",
                        purpose: "",
                        purchaseLink: "",
                        to: "",
                        direction: v === "Expense" ? "expense" : "income",
                      });
                  },
                },
                v === "Other Movement" ? "Other" : v,
              ),
            ),
        ),
        entry80[0],
        entry80[1],
        !existing &&
          !transfer80 &&
          z.type === "Other Movement" &&
          $("div", { className: "short40" }, ...shortcuts40(this, app, h)),
        !existing &&
          z.type === "Income" &&
          button("Register investment earnings", () => openEarnings(), "text"),
        directEntry &&
          axis101FieldRow(
            "wallet",
            v105GroupedSelect(
              isTransfer
                ? "From account"
                : market
                  ? "Investment account"
                  : "Account",
              "account",
              account,
              accounts,
              (v) =>
                this.setState({
                  account: v,
                  funding: "",
                  to: z.to === v ? "" : z.to,
                  tradeSymbol: "",
                }),
              "Select account…",
            ),
          ),
        directEntry &&
          !isTrade &&
          $(
            "div",
            { className: "axis100-amount", key: "amount-first" },
            amountField(
              z.amount,
              (e) => this.setState({ amount: e.target.value }),
              { max: 1e12, step: 0.01, focus: quick },
            ),
          ),
        suggest &&
          $(
            "div",
            { className: "v7-note" },
            $("small", null, suggest.label),
            button(
              suggest.category + " · " + suggest.subcategory,
              () =>
                this.setState({
                  category: suggest.category,
                  subcategory: suggest.subcategory,
                  purpose: "",
                  detail: "",
                  purchaseLink: "",
                }),
              "secondary",
            ),
          ),
        axis101FieldRow(
          "tag",
          searchable80(
            selection(
              "Category",
              "activity_category",
              z.category,
              [placeholder, ...choices67],
              (v) =>
                this.setState({
                  category: v,
                  subcategory:
                    (h[z.type]?.[v] || []).length === 1 ? h[z.type][v][0] : "",
                  detail: "",
                  funding: "",
                  purpose: "",
                  purchaseLink: "",
                  direction: v === "Reimbursements" ? "income" : z.direction,
                }),
              lockedLoan,
            ),
            "Categories",
            paths80,
            classify80,
          ),
        ),
        axis101FieldRow(
          "tag",
          selection(
            "Subcategory",
            "activity_subcategory",
            z.subcategory,
            [placeholder, ...(h[z.type]?.[z.category] || [])],
            (v) =>
              this.setState({
                subcategory: v,
                detail: "",
                funding: "",
                purpose: "",
                purchaseLink: "",
              }),
            lockedLoan,
          ),
        ),
        a.category === "Reimbursements" &&
          selection(
            "Original expense detail (optional)",
            "reimbursed_expense_subcategory",
            z.detail,
            [
              { value: "", label: "Not specified" },
              ...(h.Expense[z.subcategory] || []),
            ],
            (v) => this.setState({ detail: v, purchaseLink: "" }),
            false,
            false,
          ),
        !existing &&
          a.type === "Income" &&
          a.category === "Investments" &&
          v107EarningKind(a.subcategory)
          ? $(
              "div",
              { className: "stack" },
              $(
                "p",
                { className: "fine" },
                "Use the earnings form to record the source, receiving account and any reinvestment without double counting.",
              ),
              button(
                "Continue to earnings",
                () => openEarnings(v107EarningKind(a.subcategory)),
                "primary",
              ),
              button("Cancel", () => app.close()),
            )
          : loanNew
            ? $(
                "div",
                { className: "stack" },
                $(
                  "p",
                  { className: "fine" },
                  "Loans are recorded as principal transfers and retain the counterparty internally.",
                ),
                button(
                  "Continue to loan entry",
                  () =>
                    app.setState({
                      modal: {
                        kind: "v89Loan",
                        operation: loanRoute[a.subcategory],
                        bank: z.account,
                      },
                    }),
                  "primary",
                  { disabled: !loanRoute[a.subcategory] },
                ),
                button("Cancel", () => app.close()),
              )
            : $(
                "div",
                { className: "stack" },
                cash &&
                  (!old || !v90Same(a, v90Activity(s, old))) &&
                  selection(
                    "Cash direction",
                    "cash_direction",
                    z.direction,
                    [
                      { value: "income", label: "Money in" },
                      { value: "expense", label: "Money out" },
                    ],
                    (v) => this.setState({ direction: v }),
                  ),
                other &&
                  a.category === "Internal Transfer" &&
                  a.subcategory === "Between Accounts" &&
                  !old &&
                  selection(
                    "Transfer method",
                    "transfer_method",
                    z.direction === "asset_transfer"
                      ? "asset_transfer"
                      : "transfer",
                    [
                      { value: "transfer", label: "Cash transfer" },
                      { value: "asset_transfer", label: "Asset transfer" },
                    ],
                    (v) => this.setState({ direction: v }),
                  ),
                other &&
                  old &&
                  !axis87IsLending(s, old) &&
                  v90Same(a, v90Activity(s, old)) &&
                  $(
                    "p",
                    { className: "fine" },
                    "Recorded ledger operation: " +
                      (labels[op] || op) +
                      ". Classification edits do not silently change the cash direction or create asset holdings.",
                  ),
                x.axisDuplicateClassification &&
                  $(
                    "p",
                    { className: "fine" },
                    "New copy. Check dates and accounts.",
                  ),
                isTrade
                  ? $(
                      "label",
                      { className: "field", key: "date" },
                      $("span", null, "Date"),
                      $("input", {
                        name: "date",
                        type: "date",
                        value: z.tradeDate,
                        max: iso(),
                        required: true,
                        onChange: (e) =>
                          this.setState({ tradeDate: e.target.value }),
                      }),
                    )
                  : axis101FieldRow(
                      "calendar",
                      $(
                        "label",
                        { className: "field", key: "posting-date" },
                        $(
                          "span",
                          null,
                          op === "transfer"
                            ? "Withdrawal / source date"
                            : "Date",
                        ),
                        $("input", {
                          name: "date",
                          type: "date",
                          value: z.tradeDate,
                          max: iso(),
                          required: true,
                          onChange: (e) =>
                            this.setState({ tradeDate: e.target.value }),
                        }),
                      ),
                    ),
                op === "transfer" &&
                  input20(
                    "Receipt / destination date (optional)",
                    "date",
                    z.arrival ?? x.destinationDate ?? "",
                    (arrival) => this.setState({ arrival }),
                    { name: "destinationDate", max: iso() },
                  ),
                isTransfer &&
                  axis101FieldRow(
                    "wallet",
                    v105GroupedSelect(
                      "To account",
                      "to",
                      to,
                      destinations,
                      (v) => this.setState({ to: v }),
                      "Select destination…",
                    ),
                  ),
                op === "transfer" &&
                  account &&
                  to &&
                  button(
                    "⇅ Reverse accounts",
                    () =>
                      this.setState({ account: to, to: account, funding: "" }),
                    "text",
                  ),
                preferred &&
                  button(
                    "Frequent transfer · " + preferred.name,
                    () => this.setState({ to: preferred.to }),
                    "text",
                  ),
                op === "transfer" &&
                  !axis87Virtual(s, account) &&
                  !axis87Virtual(s, to) &&
                  transferPreview67(
                    s,
                    account,
                    to,
                    z.amount,
                    z.tradeDate,
                    z.arrival ?? x.destinationDate,
                  ),
                !existing &&
                  op === "buy" &&
                  v105GroupedSelect(
                    "Funding account (optional)",
                    "funding_account",
                    funding,
                    fundingGroups,
                    (v) => this.setState({ funding: v }),
                    "Use cash already in investment account",
                    false,
                  ),
                !existing &&
                  op === "buy" &&
                  funding &&
                  $(
                    "p",
                    { className: "fine" },
                    "A transfer for the full cash debit will be recorded with this purchase. Leave funding blank if the transfer is already recorded.",
                  ),
                op === "buy"
                  ? $(Purchase55, {
                      key: "buy55",
                      s,
                      account,
                      date: z.tradeDate,
                      initial: x,
                    })
                  : [
                      isTrade &&
                        axis81TradeField(
                          s,
                          op,
                          account,
                          z.tradeDate,
                          z.tradeSymbol,
                          (v) => this.setState({ tradeSymbol: v }),
                          old,
                        ),
                      op === "sell"
                        ? $(Sale67, { x })
                        : isTrade &&
                          num(
                            "Shares / units",
                            "units",
                            x.units ?? "",
                            0.000000000001,
                            1e12,
                          ),
                    ],
                op === "transfer" &&
                  (axis87Virtual(s, account) || axis87Virtual(s, to)) &&
                  $(
                    "details",
                    null,
                    $("summary", null, "Optional vault shares"),
                    $(
                      "p",
                      { className: "fine" },
                      "Enter exact shares if available; otherwise use the last recorded redemption rate.",
                    ),
                    field("Vault shares (optional)", "vault_shares", {
                      type: "number",
                      value: "",
                      required: false,
                      min: 0,
                      step: "any",
                    }),
                  ),
                $(
                  "label",
                  { className: "field", key: "note" },
                  $("span", null, "Description"),
                  $("input", {
                    name: "note",
                    placeholder:
                      z.type === "Expense"
                        ? "Payee or purchase"
                        : z.type === "Income"
                          ? "Source or payment"
                          : "What was this for?",
                    value: z.note,
                    required: !existing,
                    maxLength: Math.max(500, (x.note || "").length),
                    autoComplete: "off",
                    onChange: (e) => this.setState({ note: e.target.value }),
                  }),
                ),
                entry80[2],
                a.category === "Reimbursements" &&
                  $(
                    "details",
                    null,
                    $("summary", null, "Link original expense (optional)"),
                    $(
                      "p",
                      { className: "fine" },
                      "Choose a recent expense in this category, or leave unlinked. Existing links are retained.",
                    ),
                    selection(
                      "Original expense",
                      "linked_purchase_id",
                      z.purchaseLink,
                      [
                        { value: "", label: "Not linked" },
                        ...s.transactions
                          .filter(
                            (t) =>
                              t.id === z.purchaseLink ||
                              (t.type === "expense" &&
                                t.id !== x.id &&
                                t.date <= (x.date || iso()) &&
                                v90Activity(s, t).type === "Expense" &&
                                v90Activity(s, t).category === a.subcategory &&
                                (!z.detail ||
                                  v90Activity(s, t).subcategory === z.detail)),
                          )
                          .sort(
                            (l, r) =>
                              Number(r.id === z.purchaseLink) -
                                Number(l.id === z.purchaseLink) ||
                              r.date.localeCompare(l.date),
                          )
                          .slice(0, 100)
                          .map((t) => ({
                            value: t.id,
                            label:
                              t.date +
                              " · " +
                              usd(t.amount) +
                              " · " +
                              String(t.note || "").slice(0, 65),
                          })),
                        ...(z.purchaseLink &&
                        !s.transactions.some((t) => t.id === z.purchaseLink)
                          ? [
                              {
                                value: z.purchaseLink,
                                label: "Existing link (unavailable)",
                              },
                            ]
                          : []),
                      ],
                      (v) => this.setState({ purchaseLink: v }),
                      false,
                      false,
                    ),
                  ),
                quick &&
                  $(
                    "details",
                    { className: "reuse88" },
                    $("summary", null, "Repeat & favorites"),
                    !z.category &&
                      lazy18("Repeat previous activity", () =>
                        $(RepeatPicker54, {
                          key: z.type,
                          app,
                          s,
                          type: z.type,
                          account: x.account || "",
                        }),
                      ),
                    quick &&
                      $(Axis95Templates, {
                        s,
                        z: app.state,
                        current: template,
                        draftAccount: x.account || "",
                        apply: (r) =>
                          this.setState({
                            amount: r.favoriteAmount || z.amount,
                            type: r.type,
                            category: r.category,
                            subcategory: r.subcategory,
                            account: r.account,
                            to: r.to,
                            note: r.note,
                            direction:
                              r.type === "Other Movement"
                                ? r.to
                                  ? "transfer"
                                  : r.direction || "income"
                                : r.type === "Income"
                                  ? "income"
                                  : "expense",
                            detail: "",
                            funding: "",
                            purpose: "",
                            purchaseLink: "",
                            tradeSymbol: "",
                          }),
                      }),
                    recent.length > 0 &&
                      $(
                        "div",
                        {
                          className: "recent26",
                          role: "group",
                          "aria-label": "Recent choices",
                        },
                        ...recent.map((r) =>
                          button(
                            $(
                              "span",
                              null,
                              r.subcategory || r.category,
                              $(
                                "small",
                                { style: { display: "block" } },
                                r.accountName,
                              ),
                            ),
                            () =>
                              this.setState({
                                account: r.account,
                                category: r.category,
                                subcategory: r.subcategory,
                                detail: "",
                                purpose: "",
                                funding: "",
                                purchaseLink: "",
                                to: "",
                                tradeSymbol: "",
                              }),
                            "secondary",
                            {
                              key: r.key,
                              "aria-label":
                                r.category +
                                " · " +
                                r.subcategory +
                                " · " +
                                r.accountName,
                              title: r.accountName,
                            },
                          ),
                        ),
                      ),
                  ),
                $(
                  "details",
                  null,
                  $("summary", null, "Additional details"),
                  travel56(s, a, z.detail) &&
                    field("Trip label (optional)", "trip_label", {
                      value: v82MetaIndex(s).get(x.id)?.trip_label || "",
                      required: false,
                      maxLength: 100,
                    }),
                  a.type === "Expense" &&
                    selection(
                      "Spending purpose",
                      "spending_purpose",
                      z.purpose ||
                        ((
                          s.classificationMetadata.spending_purposes || []
                        ).includes(v107Purpose(a)) &&
                          v107Purpose(a)) ||
                        "Unspecified",
                      s.classificationMetadata.spending_purposes || [
                        "Unspecified",
                      ],
                      (v) => this.setState({ purpose: v }),
                      false,
                      false,
                    ),
                  account &&
                    $(
                      "p",
                      { className: "fine" },
                      "Owner: " +
                        accountOwner(
                          displayAccounts(s).find((k) => k.id === account),
                        ),
                    ),
                  ...[
                    "beneficiary",
                    "project",
                    "location",
                    "reimbursable",
                    "frequency",
                    "life_stage",
                  ]
                    .filter(
                      (k) =>
                        v82MetaIndex(s).get(x.id)?.[k] ||
                        k === "project" ||
                        (a.type === "Expense" &&
                          (["beneficiary", "reimbursable"].includes(k) ||
                            (k === "location" && travel56(s, a)))),
                    )
                    .map((k) =>
                      field(
                        {
                          beneficiary: "Beneficiary",
                          frequency: "Frequency",
                          project: "Project",
                          location: "Location",
                          life_stage: "Life stage",
                          reimbursable: "Reimbursable",
                        }[k],
                        k,
                        {
                          value: v82MetaIndex(s).get(x.id)?.[k] || "",
                          required: false,
                          maxLength: 150,
                        },
                      ),
                    ),
                ),
                !existing &&
                  $(
                    "label",
                    { className: "fine" },
                    $("input", { type: "checkbox", name: "again67" }),
                    " Save and add another",
                  ),
                existing &&
                  $(
                    "details",
                    { className: "axis100-danger" },
                    $("summary", null, "Manage this activity"),
                    button(
                      "Delete transaction",
                      () => app.deleteTransactions([x.id]),
                      "danger",
                    ),
                  ),
                $(
                  "div",
                  { className: "form-actions axis100-save axis101-save" },
                  button("Cancel", () => app.close()),
                  $(
                    "button",
                    {
                      className: "btn primary",
                      type: "submit",
                      "aria-label": "Save",
                      disabled: !valid || app.saving,
                    },
                    app.saving
                      ? "Saving…"
                      : (existing
                          ? "Save changes"
                          : "Save " +
                            (z.type === "Other Movement"
                              ? "movement"
                              : z.type.toLowerCase())) +
                          (!isTrade && Number(z.amount) > 0
                            ? " · " + usd(Number(z.amount))
                            : ""),
                  ),
                ),
              ),
      );
    }
  }
  class Axis120SplitEditor extends R.Component {
    constructor(p) {
      super(p);
      this.state = { count: 2, amounts: [String(money(p.t.amount / 2))] };
    }
    render() {
      const { app, s, t } = this.props,
        { count, amounts } = this.state,
        a = v90Activity(s, t),
        rest = money(
          t.amount -
            amounts
              .slice(0, count - 1)
              .reduce((n, v) => n + (Number(v) || 0), 0),
        );
      return card(
        "Split expense",
        usd(t.amount) + " · " + t.date,
        $(
          "form",
          {
            onSubmit: async (e) => {
              e.preventDefault();
              try {
                const f = Object.fromEntries(new FormData(e.currentTarget)),
                  parts = Array.from({ length: count }, (_, i) => ({
                    amount: i === count - 1 ? rest : Number(amounts[i]),
                    category: f["part" + i + "_category"],
                    subcategory: f["part" + i + "_subcategory"],
                  })),
                  next = axis120Split(s, t, parts);
                if (app.state.data !== s || app.saving)
                  throw Error("Ledger changed. Review again.");
                if (
                  !confirm(
                    "Save " +
                      count +
                      " expense portions? Total and account balance remain unchanged. Each portion can be edited individually; Undo is available after saving.",
                  )
                )
                  return;
                await app.save(next);
                app.structuralUndo = { before: s, after: app.state.data };
                app.setState({ splitItem: null });
                app.notify("Expense split. Undo available.");
              } catch (e) {
                app.notify(e.message);
              }
            },
          },
          ...Array.from({ length: count }, (_, i) =>
            $(
              "div",
              { className: "v7-note", key: i },
              $("b", null, "Portion " + (i + 1)),
              i === count - 1
                ? v7Line("Remaining amount", usd(rest))
                : $(
                    "label",
                    { className: "field" },
                    $("span", null, "Portion " + (i + 1) + " amount ($)"),
                    $("input", {
                      type: "number",
                      inputMode: "decimal",
                      min: 0.01,
                      max: t.amount,
                      step: 0.01,
                      required: true,
                      value: amounts[i] || "",
                      onChange: (e) =>
                        this.setState({
                          amounts: amounts.map((v, j) =>
                            i === j ? e.target.value : v,
                          ),
                        }),
                    }),
                  ),
              $(V90ClassificationFields, {
                s,
                type: "Expense",
                prefix: "part" + i + "_",
                category: a.category,
                subcategory: a.subcategory,
              }),
            ),
          ),
          $(
            "div",
            { className: "page-actions" },
            button(
              "+ Add portion",
              () =>
                this.setState({ count: count + 1, amounts: [...amounts, ""] }),
              "secondary",
              { disabled: count >= 8 },
            ),
            button(
              "Remove last portion",
              () =>
                this.setState({
                  count: count - 1,
                  amounts: amounts.slice(0, -1),
                }),
              "text",
              { disabled: count <= 2 },
            ),
          ),
          v7Line("Total purchase", usd(t.amount)),
          $(
            "button",
            {
              type: "submit",
              className: "btn primary",
              disabled: rest <= 0 || app.saving,
            },
            "Save split",
          ),
          button("Cancel", () => app.setState({ splitItem: null }), "text"),
        ),
      );
    }
  }
  return { V90TransactionEditor, Axis120SplitEditor };
};
