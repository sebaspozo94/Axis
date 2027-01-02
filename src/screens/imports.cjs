"use strict";
module.exports = function createImports({
  $,
  Axis120StatementImport,
  accounts20,
  activityDefaults,
  axis140FindTransaction,
  axis15StatementLedger,
  axis63ReconciliationSummary,
  axis64StatementLabel,
  axis77StatementTimeline,
  button,
  card,
  csvCells28,
  days21,
  downloadReport,
  field,
  fold,
  headers69,
  input20,
  iso,
  ledger,
  loanAccount,
  money,
  norm20,
  pair,
  pick20,
  reconcile69,
  reconciliationPreview,
  statementReview21,
  sub,
  suggest20,
  usd,
  v111Reconcile,
  v6OwnerMatch,
  v6Row,
  v6Sign,
  v7Line,
  validPostingDate,
}) {
  function axis15StatementPanel(app, sharedAccount = null) {
    const s = app.state.data,
      z = app.state,
      A = window.AxisAutomation,
      accounts = s.accounts.filter(
        (a) =>
          v6OwnerMatch(a, z) &&
          [
            "Cash",
            "Checking",
            "Savings",
            "HYSA",
            "Digital wallet",
            "Credit card",
            "CD",
          ].includes(a.type),
      ),
      account =
        sharedAccount !== null
          ? accounts.some((a) => a.id === sharedAccount)
            ? sharedAccount
            : ""
          : accounts.some((a) => a.id === z.autoStatementAccount)
            ? z.autoStatementAccount
            : accounts[0]?.id || "",
      result =
        z.autoStatementResult?.base === s &&
        z.autoStatementResult.account === account
          ? z.autoStatementResult.result
          : null;
    if (sharedAccount !== null && !account)
      return card(
        "Match statement transactions",
        "CSV matching is available for cash and credit accounts. Use statement balance verification for other accounts.",
      );
    const run = (input = z.autoStatementText) => {
      try {
        if (!account) throw Error("Select a statement account.");
        const rows = A.parseStatement(input || "", iso()),
          r = A.match(rows, axis15StatementLedger(s, account), 3);
        app.setState({ autoStatementResult: { base: s, account, result: r } });
      } catch (e) {
        app.notify(e.message);
      }
    };
    const read = async (e) => {
      try {
        const f = e.target.files?.[0];
        if (!f) return;
        e.target.value = "";
        if (f.size > 2000000) throw Error("Statement file exceeds 2 MB.");
        const input = await f.text();
        if (
          app.state.data !== s ||
          app.state.reconcileAccount !== z.reconcileAccount ||
          app.state.autoStatementAccount !== z.autoStatementAccount ||
          app.state.autoStatementText !== z.autoStatementText
        )
          return;
        app.setState({ autoStatementText: input, autoStatementResult: null });
        run(input);
      } catch (err) {
        app.notify(err.message);
      }
    };
    const group = (label, items) =>
      items.length > 0 &&
      fold(
        label + " · " + items.length,
        ...items
          .slice(0, 100)
          .map((x) =>
            $(
              "div",
              { className: "v7-note", key: x.row.id },
              v7Line(x.row.date + " · " + x.row.name, v6Sign(x.row.amount)),
              ...x.matches
                .slice(0, 5)
                .map((t) =>
                  v6Row(
                    t.date + " · " + t.name,
                    x.status === "ambiguous" && t.id === x.exactId
                      ? "Same date and description · check competing entries"
                      : t.date === x.row.date
                        ? "Same posting date"
                        : Math.abs(days21(t.date, x.row.date)) +
                          (Math.abs(days21(t.date, x.row.date)) === 1
                            ? " day apart"
                            : " days apart"),
                    v6Sign(t.amount),
                    () =>
                      app.open("transactions", axis140FindTransaction(s, t.id)),
                  ),
                ),
              x.matches.length > 5 &&
                $("small", null, x.matches.length - 5 + " more candidates"),
            ),
          ),
        items.length > 100 &&
          $(
            "p",
            { className: "fine" },
            "First 100 shown; download the complete review.",
          ),
      );
    return $(
      "div",
      { className: "stack" },
      card(
        "Match statement transactions",
        "Local CSV matching and explicitly approved import.",
        sharedAccount === null &&
          $(
            "label",
            { className: "field" },
            $("span", null, "Account"),
            $(
              "select",
              {
                value: account,
                onChange: (e) =>
                  app.setState({
                    autoStatementAccount: e.target.value,
                    autoStatementResult: null,
                    autoStatementText: "",
                  }),
              },
              ...accounts.map((a) =>
                $("option", { key: a.id, value: a.id }, a.name),
              ),
            ),
          ),
        sharedAccount === null &&
          account &&
          v7Line(
            "Statement identity",
            axis64StatementLabel(accounts.find((a) => a.id === account)),
          ),
        $(
          "p",
          { className: "fine" },
          "Use date,description,amount columns. Dates YYYY-MM-DD; signed USD: money in / card payments positive, purchases / withdrawals negative. Only cash income, expenses and transfer legs are matched; securities trades are excluded.",
        ),
        button(
          "Download CSV template",
          () =>
            downloadReport(
              ["date", "description", "amount"],
              [[iso(), "Example charge", -10]],
              "axis-statement-template",
            ),
          "text",
        ),
        $(
          "label",
          { className: "field" },
          $("span", null, "Select CSV"),
          $("input", { type: "file", accept: ".csv,text/csv", onChange: read }),
        ),
        $(
          "label",
          { className: "field" },
          $("span", null, "Or paste CSV"),
          $("textarea", {
            rows: 4,
            value: z.autoStatementText || "",
            placeholder: "date,description,amount",
            onChange: (e) =>
              app.setState({
                autoStatementText: e.target.value,
                autoStatementResult: null,
              }),
          }),
        ),
        $(
          "div",
          { className: "page-actions" },
          button("Find matches", () => run(), "primary", {
            disabled: !account || !z.autoStatementText,
          }),
          button(
            "Clear",
            () =>
              app.setState({
                autoStatementText: "",
                autoStatementResult: null,
              }),
            "text",
          ),
        ),
      ),
      result &&
        card(
          "Statement match review",
          result.first +
            " → " +
            result.last +
            " · Same signed amount within 3 days",
          ...statementReview21(
            result,
            group,
            z.reconcileResult?.base === s &&
              z.reconcileResult.account === account
              ? z.reconcileResult
              : null,
          ),
          result.unmatchedLedger.length > 0 &&
            fold(
              "Ledger entries without statement candidate · " +
                result.unmatchedLedger.length,
              ...result.unmatchedLedger
                .slice(0, 100)
                .map((t) =>
                  v6Row(
                    t.date + " · " + t.name,
                    "Recorded ledger movement",
                    v6Sign(t.amount),
                    () =>
                      app.open("transactions", axis140FindTransaction(s, t.id)),
                  ),
                ),
            ),
          $(
            "p",
            { className: "fine" },
            "Candidates are not verified matches. A partial statement can omit valid ledger entries. Review before making any corrections.",
          ),
          button(
            "Download review (CSV)",
            () =>
              downloadReport(
                [
                  "Source",
                  "Date",
                  "Description",
                  "Signed amount",
                  "Status",
                  "Candidate ledger IDs",
                ],
                [
                  ...result.rows.map((x) => [
                    "Statement",
                    x.row.date,
                    x.row.name,
                    x.row.amount,
                    x.exact ? "Exact candidate" : x.status,
                    x.matches.map((t) => t.id).join("; "),
                  ]),
                  ...result.unmatchedLedger.map((t) => [
                    "Ledger",
                    t.date,
                    t.name,
                    t.amount,
                    "No statement candidate",
                    t.id,
                  ]),
                ],
                "axis-statement-review",
              ),
            "text",
          ),
        ),
      result &&
        $(Axis120StatementImport, {
          key:
            account +
            "|" +
            result.rows
              .map(
                (x) =>
                  x.row.id +
                  ":" +
                  x.row.date +
                  ":" +
                  x.row.amount +
                  ":" +
                  x.row.name,
              )
              .join("|"),
          app,
          s,
          account,
          result,
        }),
    );
  }
  function statementPanel69(editor, d, i) {
    const z = editor.state,
      s = editor.base,
      rows = z.rows
        .flatMap((x) => (x.group67 ? [x.group67.a, x.group67.b] : x))
        .filter((x) => x.file69 === i);
    function update(patch) {
      editor.setState({
        docs: z.docs.map((x, j) => (i === j ? { ...x, ...patch } : x)),
      });
    }
    const info = reconcile69(rows, d),
      account = accounts20(s).find((a) => a.id === d.account);
    return fold(
      "File " +
        (i + 1) +
        " · " +
        (d.institution || "Statement") +
        " · Check balances",
      account && sub("Possible account · " + axis64StatementLabel(account)),
      pick20(
        "Assign file to account",
        "",
        [["", "Keep current assignments"], ...editor.accounts],
        (source) => {
          if (
            !source ||
            !confirm("Reassign this file and review its suggestions again?")
          )
            return;
          if (
            z.rows.some(
              (r) =>
                r.group67 &&
                [r.group67.a, r.group67.b].some((x) => x.file69 === i),
            ) ||
            rows.some((r) => r.refundFor || r.refundBy)
          )
            return editor.setState({
              error: "Undo grouping before reassigning a file.",
            });
          editor.setState({
            rows: z.rows.map((r) =>
              r.file69 === i
                ? suggest20(s, {
                    ...r,
                    source,
                    other: "",
                    purchaseId: "",
                    moveTo: "",
                    category: "",
                    sub: "",
                    suggestion: "",
                    checked: false,
                    reviewed27: false,
                    override: false,
                  })
                : r,
            ),
            error: "",
          });
        },
      ),
      input20(
        "Opening cash ($)",
        "number",
        d.opening,
        (opening) => update({ opening }),
        { step: 0.01 },
      ),
      input20(
        "Closing cash ($)",
        "number",
        d.closing,
        (closing) => update({ closing }),
        { step: 0.01 },
      ),
      pair("Statement cash movement", usd(info.net)),
      info.expected != null && pair("Calculated close", usd(info.expected)),
      info.difference != null &&
        $(
          "b",
          { className: info.difference ? "negative" : "positive" },
          info.difference
            ? "Difference · " + usd(info.difference)
            : "Cash reconciles",
        ),
      sub(
        "Includes every remaining statement row, even duplicates, except pending rows. Uses the original lines for grouped entries. Compare with signed cash balances. Credit card debt is negative.",
      ),
    );
  }
  function csvTable69(text, columns) {
    const table = csvCells28(text.replace(/^\uFEFF/, ""));
    const row = table.findIndex((x) => x.length > 1);
    if (row < 0) throw Error("No CSV header found.");
    return {
      table,
      row,
      header: table[row],
      signature: JSON.stringify(table[row].map(norm20)),
      columns,
    };
  }
  function mapping69(editor) {
    const m = editor.state.mapping69;
    if (!m) return null;
    return $(
      "div",
      { className: "stack" },
      sub(
        "Match the CSV columns. Choose Amount or both Debit and Credit. Unused columns stay off.",
      ),
      ...m.header.map((v, i) =>
        pick20(
          v || "Column " + (i + 1),
          m.columns[i] || "",
          [["", "Ignore"], ...headers69.map((h) => [h, h])],
          (h) =>
            editor.setState({
              mapping69: {
                ...m,
                columns: m.columns.map((c, j) => (j === i ? h : c)),
              },
            }),
        ),
      ),
      button(
        "Read and remember columns",
        () => editor.document28(m.file, m.columns),
        "primary",
      ),
      button(
        "Cancel mapping",
        () => editor.setState({ mapping69: null, error: "" }),
        "text",
      ),
    );
  }
  return {
    helpers: { statementPanel69, csvTable69, mapping69 },
    enumerable: ["statementReview"],
    methods: {
      statementReview: function () {
        const s = this.state.data,
          z = this.state,
          eligible = s.accounts.filter(
            (a) =>
              !loanAccount(a) &&
              (z.axis63ReconcileArchived ||
                (!a.archived && !a.closed) ||
                a.id === z.reconcileAccount),
          ),
          account =
            eligible.find((a) => a.id === z.reconcileAccount) || eligible[0],
          r = z.reconcileResult;
        const result =
          r &&
          typeof r === "object" &&
          r.account === account?.id &&
          r.base === s
            ? r
            : null;
        const compare = (e) => {
          e.preventDefault();
          try {
            const x = Object.fromEntries(new FormData(e.currentTarget)),
              a = s.accounts.find((a) => a.id === x.account),
              date = x.asof,
              value = Number(x.statement);
            if (
              !a ||
              !validPostingDate(date) ||
              date > iso() ||
              !String(x.statement).trim() ||
              !Number.isFinite(value)
            )
              throw Error("Enter a valid statement date and balance.");
            const actual = ledger(s, date).balances[a.id] || 0;
            app.setState({
              reconcileResult: {
                base: s,
                account: a.id,
                date,
                value,
                actual,
                diff: money(value - actual),
              },
            });
          } catch (err) {
            app.notify(err.message);
          }
        };
        const app = this;
        return $(
          "div",
          { className: "stack" },
          axis63ReconciliationSummary(this, eligible),
          card(
            "Statement reconciliation",
            "Compare the signed balance of an entire stored account, including any lending subaccount.",
            account
              ? $(
                  "form",
                  {
                    key: account.id,
                    onSubmit: compare,
                    onChange: () => {
                      if (z.reconcileResult)
                        app.setState({ reconcileResult: null });
                    },
                  },
                  $(
                    "label",
                    { className: "field" },
                    $("span", null, "Account"),
                    $(
                      "select",
                      {
                        name: "account",
                        value: account.id,
                        onChange: (e) =>
                          app.setState({
                            reconcileAccount: e.target.value,
                            reconcileResult: null,
                            autoStatementResult: null,
                            autoStatementText: "",
                          }),
                      },
                      eligible.map((a) =>
                        $("option", { key: a.id, value: a.id }, a.name),
                      ),
                    ),
                  ),
                  v7Line("Statement identity", axis64StatementLabel(account)),
                  v7Line(
                    "Last verified",
                    account.reconciledOn
                      ? account.reconciledOn +
                          " · " +
                          usd(account.reconciledBalance)
                      : "Not recorded",
                  ),
                  field("Statement date", "asof", {
                    type: "date",
                    value: iso(),
                    max: iso(),
                  }),
                  field("Statement balance (signed USD)", "statement", {
                    type: "number",
                    value: "",
                    step: ".01",
                    required: true,
                  }),
                  $(
                    "button",
                    { type: "submit", className: "btn secondary" },
                    "Compare",
                  ),
                )
              : $("p", { className: "fine" }, "No accounts available."),
            result &&
              $(
                "div",
                { className: "stack" },
                v7Line("Recorded balance", usd(result.actual)),
                v7Line("Statement balance", usd(result.value)),
                v7Line("Difference", usd(result.diff)),
                Math.abs(result.diff) < 0.005
                  ? button(
                      "Record verified balance",
                      () => {
                        try {
                          if (app.state.data !== result.base)
                            throw Error("Ledger changed; compare again.");
                          const next = v111Reconcile(
                            s,
                            account,
                            result.date,
                            result.value,
                          );
                          app.structure(
                            {
                              ...s,
                              accounts: s.accounts.map((a) =>
                                a.id === account.id ? next : a,
                              ),
                            },
                            "Statement balance reconciliation recorded.",
                          );
                          app.setState({ reconcileResult: null });
                        } catch (err) {
                          app.notify(err.message);
                        }
                      },
                      "primary",
                      { disabled: z.busy },
                    )
                  : $(
                      "div",
                      { className: "stack" },
                      $(
                        "p",
                        { className: "negative" },
                        "Balances differ. Review transactions before saving a verification.",
                      ),
                      $(
                        "p",
                        { className: "fine" },
                        "Use transaction matching below to investigate the difference.",
                      ),
                      button(
                        "Inspect account activity ›",
                        () =>
                          app.go("transactions", {
                            ...activityDefaults,
                            activityAccount: account.id,
                            activityFrom: "",
                            activityTo: result.date,
                            activityOwner: "",
                          }),
                        "text",
                      ),
                    ),
              ),
            $(
              "p",
              { className: "fine" },
              "A verification records the statement balance only; it does not create an adjustment.",
            ),
          ),
          account && axis77StatementTimeline(s, account),
          account && axis15StatementPanel(this, account.id),
        );
      },
      async importReconciliation(e) {
        let file = e.target.files?.[0];
        e.target.value = "";
        if (!file || this.saving) return;
        try {
          if (file.size > 50000000) throw Error("Patch too large.");
          let source = this.state.data,
            p = reconciliationPreview(source, await file.text());
          if (p.already) return this.notify("Reconciliation already applied.");
          if (this.state.data !== source || this.saving)
            throw Error("Ledger changed during preview. Please retry.");
          if (
            confirm(
              p.balanceCorrection
                ? p.message
                : "Apply " +
                    p.count +
                    " reviewed record changes and create " +
                    p.newAccounts +
                    " loan accounts? Existing account balances and investment positions are unchanged.",
            )
          )
            await this.structure(p.next, "Reconciliation applied.");
        } catch (err) {
          this.notify(err.message);
        }
      },
    },
  };
};
