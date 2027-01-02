"use strict";
module.exports = function createAdvanced({
  $,
  Axis31BackupVerifier,
  Axis76ConflictReview,
  AxisRecoveryPanel,
  F7,
  accountReview,
  axis120MarkExpected,
  axis120Reimbursements,
  axis15Duplicates,
  axis20Audit,
  axis30ConsistencyPanel,
  axis31Validation,
  axis63MissingPanel,
  axis65Children,
  axis65Tabs,
  axis66BackupLimit,
  button,
  card,
  claim183,
  syncLabel,
  deleteTransactionRecords,
  demo,
  downloadReport,
  downloadText,
  empty,
  exchangeAccounts,
  exchangeCSV,
  exchangeRows,
  field,
  fingerprint,
  fold,
  hasExchangeChanges,
  iso,
  labels,
  lazy18,
  metric,
  money,
  net,
  panel71,
  portableExport,
  prepareAccounts,
  progress,
  table,
  txDisplay,
  types,
  usd,
  v6Owner,
  v6Row,
  v6Scope,
  v7API,
  v7Cached,
  v7Line,
  v7Row,
  v82MetaIndex,
  v89Description,
  v90Activity,
  v90Valid,
}) {
  function axis31ValidationPanel(app) {
    const s = app.state.data,
      z = app.state,
      report =
        z.axis31Validation?.base === s &&
        z.axis31Validation.value.asOf === iso()
          ? z.axis31Validation.value
          : null;
    const run = () => {
      try {
        const value = axis31Validation(s);
        app.setState({
          axis31Validation: { base: s, value },
          axis31ValidationError: "",
        });
      } catch (e) {
        app.setState({
          axis31Validation: null,
          axis31ValidationError:
            "Validation could not complete. Check the ledger integrity screen; no records changed.",
        });
      }
    };
    const issueRows = (xs) =>
      xs.map((r) =>
        $(
          "div",
          { key: r.label, className: "v7-note" },
          v7Line(
            r.label,
            r.detailResidual === null ? "Not assessed" : usd(r.detailResidual),
          ),
          v7Line("Excluded bookkeeping records", String(r.excluded)),
          v7Line("Unresolved classifications", String(r.unknown)),
        ),
      );
    return card(
      "Validation center",
      "Private ledger · read-only · all owners",
      $(
        "p",
        { className: "fine" },
        "One local check for ledger integrity, annual and owner totals, budget arithmetic and report differences. No financial information is sent anywhere.",
      ),
      button("Run complete validation", run, "primary", { disabled: z.busy }),
      z.axis31ValidationError &&
        $(
          "p",
          { role: "alert", className: "negative" },
          z.axis31ValidationError,
        ),
      report &&
        $(
          "div",
          { className: "stack" },
          $(
            "div",
            { className: "metrics" },
            metric("CHECKS", String(report.checks.length)),
            metric("NEEDS REVIEW", String(report.review)),
            metric("NOT ASSESSED", String(report.unassessed)),
          ),
          $(
            "p",
            { className: "fine" },
            report.first +
              " → " +
              report.asOf +
              " · " +
              report.count +
              " recorded non-price movements. A zero result means only internal consistency, not external statement verification.",
          ),
          ...report.checks
            .filter(([, v]) => v === null || Math.abs(v) > 0.005)
            .map(([k, v]) =>
              v7Line(k, v === null ? "Not assessed" : String(v)),
            ),
          fold(
            "All check results",
            ...report.checks.map(([k, v]) =>
              v7Line(
                k,
                v === null
                  ? "Not assessed"
                  : Math.abs(v) > 0.005
                    ? "Review · " + v
                    : "OK · 0",
              ),
            ),
          ),
          fold("Annual report differences", ...issueRows(report.yearly)),
          fold("Owner report differences", ...issueRows(report.byOwner)),
          button(
            "Download validation summary (CSV)",
            () => {
              if (
                confirm(
                  "This report contains financial discrepancy amounts and owner labels. Save it privately?",
                )
              )
                downloadReport(
                  ["As of", "Scope", "Check", "Value"],
                  [
                    ...report.checks.map(([k, v]) => [
                      report.asOf,
                      "All owners",
                      k,
                      v === null ? "Not assessed" : v,
                    ]),
                    ...report.yearly.map((r) => [
                      report.asOf,
                      r.label,
                      "Summary minus detailed expenses",
                      r.detailResidual,
                    ]),
                    ...report.byOwner.map((r) => [
                      report.asOf,
                      r.label,
                      "Summary minus detailed expenses",
                      r.detailResidual,
                    ]),
                  ],
                  "axis-validation-" + report.asOf,
                );
            },
            "secondary",
          ),
        ),
      $(
        "div",
        { className: "page-actions" },
        button("Verify encrypted backup", () => app.go("backupTools"), "text"),
        button("Review sync diagnostics", () => app.go("sync"), "text"),
        button(
          "Reconcile statements",
          () => app.go("review", { autoTab: "statements" }),
          "text",
        ),
      ),
    );
  }
  function axis78AuditPanel(s, transactionId = null, app = null) {
    const all = s.activityAudit || [],
      rows = (
        transactionId
          ? all.filter((r) => r.transactionId === transactionId)
          : all
      )
        .slice()
        .reverse(),
      page = transactionId
        ? 0
        : Math.max(
            0,
            Math.min(
              app.state.axis78AuditPage || 0,
              Math.ceil(rows.length / 30) - 1,
            ),
          ),
      visible = rows.slice(page * 30, page * 30 + 30),
      show = (v) => (v === null ? "Not present" : JSON.stringify(v, null, 2)),
      entry = (r) =>
        fold(
          r.at.slice(0, 16).replace("T", " ") +
            " UTC · " +
            r.kind +
            " · " +
            (r.after?.transaction?.note ||
              r.before?.transaction?.note ||
              r.transactionId),
          v7Line("Source", r.source),
          fold(
            "Before",
            $(
              "pre",
              { style: { whiteSpace: "pre-wrap", overflowWrap: "anywhere" } },
              show(r.before),
            ),
          ),
          fold(
            "After",
            $(
              "pre",
              { style: { whiteSpace: "pre-wrap", overflowWrap: "anywhere" } },
              show(r.after),
            ),
          ),
        );
    if (transactionId)
      return rows.length ? fold("Last edit", entry(rows[0])) : null;
    return card(
      "Activity change history",
      rows.length + " edited activities",
      $(
        "p",
        { className: "fine" },
        "Each activity keeps only its latest edit. Expand it to compare the previous and current values. New activities and price updates have no edit history.",
      ),
      ...visible.map(entry),
      !rows.length && $("p", { className: "fine" }, "No edits recorded."),
      rows.length > 30 &&
        $(
          "div",
          { className: "page-actions" },
          button(
            "Newer",
            () => app.setState({ axis78AuditPage: page - 1 }),
            "secondary",
            { disabled: page === 0 },
          ),
          v7Line(
            "Page",
            String(page + 1) + " / " + Math.ceil(rows.length / 30),
          ),
          button(
            "Older",
            () => app.setState({ axis78AuditPage: page + 1 }),
            "secondary",
            { disabled: (page + 1) * 30 >= rows.length },
          ),
        ),
    );
  }
  function axis120ReimbursementPanel(app) {
    const s = app.state.data,
      z = app.state,
      rows = v7Cached(s, "v12-receivables-" + v6Owner(z), () =>
        axis120Reimbursements(s, z),
      ),
      scope = v6Scope(s, z),
      eligible = s.transactions
        .filter(
          (t) =>
            scope.has(t.account) &&
            t.type === "expense" &&
            t.date <= iso() &&
            v90Activity(s, t).type === "Expense" &&
            v90Valid(s, v90Activity(s, t)) &&
            !v90Activity(s, t).excluded &&
            v82MetaIndex(s).has(t.id),
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
      total = money(
        rows.filter((x) => !x.invalid).reduce((n, x) => n + x.remaining, 0),
      );
    const search = String(z.axis120ReimburseSearch || "")
        .trim()
        .toLowerCase(),
      found = eligible
        .filter(
          (t) =>
            !search ||
            [v89Description(t), t.category, t.date].some((v) =>
              String(v).toLowerCase().includes(search),
            ),
        )
        .slice(0, 50);
    return card(
      "Expected reimbursements",
      "Explicitly tracked expenses · no receivable added to net worth",
      $("div", { className: "big" }, usd(total)),
      v7Line(
        "Outstanding claims",
        String(rows.filter((x) => x.remaining > 0 && !x.invalid).length),
      ),
      ...rows
        .filter((x) => x.remaining > 0 || x.invalid)
        .slice(0, 25)
        .map((x) =>
          $(
            "div",
            { className: "v7-note", key: x.t.id },
            v7Line(v89Description(x.t) || x.t.category, usd(x.remaining)),
            $(
              "small",
              null,
              x.t.date +
                " · Expected " +
                usd(x.expected) +
                " · Linked received " +
                usd(x.received),
            ),
            x.invalid &&
              $(
                "p",
                { className: "warning" },
                "Inconsistent claim or linked amounts; excluded from total.",
              ),
            button(
              "Inspect expense",
              () =>
                app.setState({
                  modal: { kind: "transactionDetail", item: x.t },
                }),
              "text",
            ),
          ),
        ),
      rows.some((x) => x.remaining === 0 && !x.invalid) &&
        fold(
          "Completed reimbursements · " +
            rows.filter((x) => x.remaining === 0 && !x.invalid).length,
          ...rows
            .filter((x) => x.remaining === 0 && !x.invalid)
            .slice(0, 50)
            .map((x) =>
              v7Line(v89Description(x.t) || x.t.category, usd(x.received)),
            ),
        ),
      fold(
        "Set expected reimbursement",
        $(
          "p",
          { className: "fine" },
          "Choose an expense and enter the amount you expect back. Zero stops tracking. Only linked recorded reimbursements reduce the outstanding amount.",
        ),
        $(
          "label",
          { className: "field" },
          $("span", null, "Find expense"),
          $("input", {
            value: z.axis120ReimburseSearch || "",
            onChange: (e) =>
              app.setState({
                axis120ReimburseSearch: e.target.value,
                axis120ReimburseId: "",
              }),
          }),
        ),
        $(
          "form",
          {
            onSubmit: async (e) => {
              e.preventDefault();
              if (app.saving || app.state.data !== s) return;
              try {
                const f = Object.fromEntries(new FormData(e.currentTarget)),
                  next = axis120MarkExpected(s, f.expense, Number(f.amount));
                if (
                  !confirm(
                    "Update expected reimbursement? No cash or income will be recorded.",
                  )
                )
                  return;
                await app.save(next);
                app.structuralUndo = { before: s, after: app.state.data };
                app.setState({ axis120ReimburseId: "" });
                app.notify("Expected reimbursement updated. Undo available.");
              } catch (e) {
                app.notify(e.message);
              }
            },
          },
          $(
            "label",
            { className: "field" },
            $("span", null, "Expense"),
            $(
              "select",
              {
                name: "expense",
                required: true,
                value: z.axis120ReimburseId || "",
                onChange: (e) =>
                  app.setState({ axis120ReimburseId: e.target.value }),
              },
              $("option", { value: "" }, "Select expense…"),
              ...found.map((t) =>
                $(
                  "option",
                  { key: t.id, value: t.id },
                  t.date +
                    " · " +
                    (v89Description(t) || t.category) +
                    " · " +
                    usd(t.amount),
                ),
              ),
            ),
          ),
          $(
            "label",
            { className: "field", key: z.axis120ReimburseId || "none" },
            $("span", null, "Expected amount ($)"),
            $("input", {
              type: "number",
              name: "amount",
              required: true,
              min: 0,
              step: 0.01,
              max:
                found.find((t) => t.id === z.axis120ReimburseId)?.amount ||
                undefined,
              defaultValue:
                rows.find((x) => x.t.id === z.axis120ReimburseId)?.expected ??
                found.find((t) => t.id === z.axis120ReimburseId)?.amount ??
                "",
            }),
          ),
          $(
            "button",
            {
              type: "submit",
              className: "btn primary",
              disabled: !z.axis120ReimburseId || app.saving,
            },
            "Save expected amount",
          ),
        ),
      ),
      $(
        "small",
        { className: "fine" },
        "Unlinked reimbursements are not assumed to be repayments. Link them using Reimbursement matching below. Older free-text reimbursable notes are not automatically treated as claims.",
      ),
    );
  }
  return {
    helpers: { axis78AuditPanel, axis120ReimbursementPanel },
    enumerable: [
      "ledgerDiagnostics",
      "dataHealthSections",
      "dataHealth",
      "backupTools",
      "syncPanel",
      "syncAndRecovery",
      "syncSections",
      "exchange",
    ],
    methods: {
      ledgerDiagnostics: function () {
        const s = this.state.data,
          z = this.state,
          p = v7Cached(s, "health", () =>
            F7.health(s, iso(), {
              ...v7API,
              duplicates: () => axis15Duplicates(s, z),
            }),
          ),
          names = new Map(s.accounts.map((a) => [a.id, a.name])),
          checks = [
            ["Duplicate transaction IDs", p.duplicateIDs],
            ["Duplicate audit IDs", p.duplicateMetadata],
            ["Account cash differences", p.cashDiff.length],
            ["Missing linked purchase", p.missingLinks.length],
            ["Audit records without transaction", p.orphan.length],
            [
              "Review references without transaction",
              p.pendingMissing.length + p.acceptedMissing.length,
            ],
          ],
          issues = checks.reduce((v, x) => v + x[1], 0),
          items = [
            ...p.unresolved.map((t) => [
              "Unresolved review",
              t.id,
              t.date,
              names.get(t.account),
              t.category,
              t.note,
            ]),
            ...p.exceptions.map((x) => [
              "Accepted exception",
              x.transaction.id,
              x.transaction.date,
              names.get(x.transaction.account),
              x.transaction.category,
              x.note,
            ]),
            ...p.missingLinks.map((r) => [
              "Missing purchase link",
              r.transaction_id,
              r.date,
              r.source_account,
              r.category,
              r.linked_purchase_id,
            ]),
            ...p.orphan.map((r) => [
              "Orphan metadata",
              r.transaction_id,
              r.date,
              r.source_account,
              r.category,
              r.review_note,
            ]),
            ...p.missingMetadata.map((t) => [
              "No audit metadata",
              t.id,
              t.date,
              names.get(t.account),
              t.category,
              t.note,
            ]),
            ...p.dupes.flatMap((g) =>
              g.map((t) => [
                "Possible duplicate",
                t.id,
                t.date,
                names.get(t.account),
                t.category,
                t.note,
              ]),
            ),
            ...p.negativeCash.map((a) => [
              "Negative cash",
              a.account,
              "",
              a.name,
              "",
              usd(a.cash),
            ]),
            ...p.cashDiff.map((a) => [
              "Cash discrepancy",
              a.account,
              "",
              names.get(a.account),
              "",
              usd(a.difference),
            ]),
            ...p.pendingMissing.map((id) => [
              "Missing pending review ID",
              id,
              "",
              "",
              "",
              "",
            ]),
            ...p.acceptedMissing.map((id) => [
              "Missing accepted review ID",
              id,
              "",
              "",
              "",
              "",
            ]),
          ];
        return $(
          "div",
          { className: "stack" },
          card(
            "Ledger checks",
            "Read-only; no automatic changes",
            $(
              "div",
              {
                className:
                  "big " +
                  (issues || p.bridge.residual ? "negative" : "positive"),
              },
              issues || p.bridge.residual
                ? "Review needed"
                : "Structural checks passed",
            ),
            v7Line("Transaction records", String(p.recordCount)),
            v7Line("Historical audit records", String(p.metadataCount)),
            ...checks.map(([name, v]) => v7Line(name, String(v))),
            v7Line("Wealth attribution residual", usd(p.bridge.residual)),
            button(
              "Reconcile statement balances",
              () => this.go("review", { autoTab: "balance" }),
              "secondary",
            ),
            $(
              "small",
              null,
              "Internal arithmetic checks do not verify the actual bank statements.",
            ),
          ),
          card(
            "Review & exceptions",
            "Accepted exceptions are separate from unresolved review flags.",
            v7Line("Unresolved flags", String(p.unresolved.length)),
            v7Line("Accepted exceptions", String(p.exceptions.length)),
            v6Row(
              "Possible duplicate groups",
              "Review or reopen matches",
              String(p.dupes.length),
              () => this.go("review", { autoTab: "suggestions" }),
            ),
            v7Line(
              "Records without audit metadata",
              String(p.missingMetadata.length),
            ),
            v7Line("Negative cash accounts", String(p.negativeCash.length)),
            v7Line(
              "Stale / missing prices",
              p.prices.staleCount + " / " + p.prices.missing,
            ),
            $(
              "small",
              null,
              "New entries may legitimately lack historical classification metadata. Negative cash may be intentional or require statement reconciliation.",
            ),
            fold(
              "Accepted exceptions",
              ...p.exceptions.map((x) =>
                $(
                  "div",
                  { className: "v7-note" },
                  $(
                    "b",
                    null,
                    x.transaction.date +
                      " · " +
                      usd(x.transaction.amount) +
                      " · " +
                      x.transaction.category,
                  ),
                  $("small", null, x.note),
                ),
              ),
            ),
            fold(
              "Unresolved candidates",
              ...p.unresolved
                .slice(0, 20)
                .map((t) =>
                  v7Row(t.note || t.category, t.date, usd(t.amount), () =>
                    this.open("transactionDetail", t),
                  ),
                ),
            ),
            fold(
              "Negative cash balances",
              ...p.negativeCash.map((a) => v7Line(a.name, usd(a.cash))),
            ),
            button(
              "Download detailed health findings (CSV)",
              () =>
                downloadReport(
                  ["Finding", "ID", "Date", "Account", "Category", "Details"],
                  items,
                  "axis-database-health",
                ),
              "text",
            ),
            button(
              "Review investment prices",
              () => this.go("valuations"),
              "secondary",
            ),
          ),
          card(
            "Apply reconciliation",
            "Guarded update to existing ledger. Back up first.",
            $(
              "label",
              { className: "field" },
              $("span", null, "Reconciliation patch (JSON)"),
              $("input", {
                type: "file",
                accept: ".json,application/json",
                disabled: z.busy,
                onChange: (e) => this.importReconciliation(e),
              }),
            ),
          ),
          button("Undo last change", () => this.undoStructure(), "secondary", {
            disabled: !this.structuralUndo,
          }),
        );
      },
      dataHealthSections: function () {
        const s = this.state.data,
          z = this.state,
          show = z.axis20AuditOpen === true;
        return $(
          "div",
          { className: "stack" },
          axis63MissingPanel(this),
          axis31ValidationPanel(this),
          card(
            "Ledger integrity & storage",
            "Read-only audit · current local records",
            button(
              show ? "Hide audit" : "Run integrity & storage audit",
              () => this.setState({ axis20AuditOpen: !show }),
              "secondary",
            ),
            show &&
              (() => {
                try {
                  const a = v7Cached(s, "axis20-audit", () => axis20Audit(s)),
                    m = (n) => (n / 1048576).toFixed(2) + " MiB",
                    checks = [
                      ["Duplicate transaction IDs", a.duplicates],
                      ["Duplicate account IDs", a.accountDuplicates],
                      ["Unassigned / unsupported account owners", a.owners],
                      ["Invalid transaction account references", a.invalidRefs],
                      [
                        "Invalid or missing classifications",
                        a.hierarchy ? a.unclassified : null,
                      ],
                      ["Transactions missing metadata", a.missing],
                      ["Orphan metadata rows", a.orphan],
                      ["Duplicate metadata IDs", a.duplicateMeta],
                      ["Future-dated records", a.future],
                      [
                        "Active schedules with unavailable accounts",
                        a.invalidSchedules,
                      ],
                    ];
                  return $(
                    "div",
                    { className: "stack" },
                    v7Line("Accounts", String(a.accounts)),
                    v7Line(
                      "Activities / price observations",
                      a.activities + " / " + a.prices,
                    ),
                    ...checks.map(([k, v]) =>
                      v7Line(k, v === null ? "Not assessed" : String(v)),
                    ),
                    v7Line(
                      "Excluded bookkeeping allocations",
                      String(a.bookkeeping),
                    ),
                    v7Line(
                      "Ledger clearing arithmetic residual",
                      usd(a.residual),
                    ),
                    $(
                      "p",
                      { className: "fine" },
                      "Arithmetic consistency does not establish that the recorded balances match your bank statements. Use statement reconciliation for external verification.",
                    ),
                    v7Line("Local ledger JSON", m(a.plainBytes)),
                    v7Line(
                      "Estimated uncompressed sync payload",
                      m(a.estimatedBytes) + " / " + m(a.limit),
                    ),
                    progress(
                      a.estimatedBytes,
                      a.limit,
                      a.ratio >= 0.85 ? "#b65b5b" : undefined,
                    ),
                    a.ratio >= 0.85 &&
                      window.FolioVault.syncFormat?.() !== 2 &&
                      $(
                        "p",
                        { className: "negative", role: "alert" },
                        "Uncompressed sync storage headroom is low. Keep an encrypted backup; review compression in Synchronization.",
                      ),
                    button(
                      "Review cloud compression",
                      () => this.go("sync"),
                      "text",
                    ),
                    $(
                      "p",
                      { className: "fine" },
                      "Estimate excludes local recovery points and the cached sync base. Actual payload size depends on serialization. No data is transmitted by this audit.",
                    ),
                  );
                } catch (e) {
                  return $(
                    "p",
                    { role: "alert", className: "negative" },
                    "Audit could not complete. Review the existing Database health checks.",
                  );
                }
              })(),
          ),
          axis30ConsistencyPanel(this),
          this.ledgerDiagnostics(),
        );
      },
      dataHealth: function () {
        return axis65Tabs(
          this,
          "axis65HealthTab",
          [
            ["checks", "Checks"],
            ["integrity", "Integrity"],
            ["reports", "Reports"],
            ["history", "History"],
          ],
          (tab) => {
            if (tab === "history")
              return [axis78AuditPanel(this.state.data, null, this)];
            const c = axis65Children(this.dataHealthSections());
            return tab === "checks"
              ? [
                  lazy18("Data quality review", () => panel71(this)),
                  ...c.slice(0, 2),
                ]
              : tab === "integrity"
                ? [c[2], c[4]]
                : [c[3]];
          },
        );
      },
      backupTools: function () {
        const app = this,
          z = this.state,
          linked = window.FolioVault.linked(),
          busy = !!(z.busy || z.axis66Restoring);
        return axis65Tabs(
          this,
          "axis65BackupTab",
          [
            ["backup", "Backup"],
            ["restore", "Recovery"],
            ["advanced", "Security"],
          ],
          (tab) => {
            if (tab === "backup")
              return [
                card(
                  "Encrypted backup",
                  "Save a portable copy of your current ledger.",
                  v7Line("Local vault", "Unlocked · encrypted storage"),
                  v7Line("Cloud sync", linked ? "Connected" : "Not connected"),
                  button(
                    "Export encrypted backup",
                    () => app.export(),
                    "primary",
                    { disabled: busy },
                  ),
                  $(
                    "p",
                    { className: "fine" },
                    "Keep the encrypted file outside this browser. You will need its original vault password; sync credentials and market API keys are not included.",
                  ),
                ),
                $(AxisRecoveryPanel, { key: "recovery-points" }),
              ];
            if (tab === "restore")
              return [
                card(
                  "Recovery status",
                  linked
                    ? "Cloud synchronization connected"
                    : "Local workspace",
                  linked
                    ? $(
                        "p",
                        { role: "status", className: "fine" },
                        "Verification is available. Restoring is blocked while connected to protect your other devices. Do not unlink or reset just to test a backup.",
                      )
                    : $(
                        "p",
                        { className: "fine" },
                        "Verify the backup first and export your current ledger before replacing it.",
                      ),
                  button(
                    "Export current encrypted backup",
                    () => app.export(),
                    "secondary",
                    { disabled: busy },
                  ),
                ),
                $(Axis31BackupVerifier, { key: "backup-verifier" }),
                card(
                  "Restore encrypted backup",
                  "Replaces the current local ledger. A recovery point is saved first.",
                  linked
                    ? $(
                        "p",
                        { className: "fine" },
                        "Restore unavailable while synchronization is connected.",
                      )
                    : $(
                        "form",
                        { onSubmit: (e) => app.restore(e), className: "stack" },
                        $(
                          "label",
                          { className: "field" },
                          $("span", null, "Encrypted JSON backup"),
                          $("input", {
                            name: "backup",
                            type: "file",
                            accept: ".json,application/json",
                            required: true,
                            disabled: busy,
                          }),
                        ),
                        field("Backup password", "backupPassword", {
                          type: "password",
                        }),
                        $(
                          "button",
                          {
                            className: "btn primary",
                            type: "submit",
                            disabled: busy,
                          },
                          z.axis66Restoring ? "Restoring…" : "Restore backup",
                        ),
                      ),
                  $(
                    "small",
                    { className: "fine" },
                    "Maximum file size: 100 MB. Restore does not restore sync credentials.",
                  ),
                ),
              ];
            return [
              card(
                "Vault security",
                "Local encrypted storage",
                button(
                  "Lock vault",
                  () => window.FolioVault.lock(),
                  "primary",
                  { disabled: busy },
                ),
                button(
                  "Request persistent storage",
                  async () => {
                    try {
                      const ok = await navigator.storage?.persist?.();
                      app.notify(
                        ok
                          ? "Persistent storage granted. Keep backups anyway."
                          : "Persistent storage unavailable. Keep encrypted backups.",
                      );
                    } catch {
                      app.notify("Persistent storage unavailable.");
                    }
                  },
                  "secondary",
                ),
                $(
                  "p",
                  { className: "fine" },
                  "Persistent storage reduces the risk of automatic browser eviction; it is not a replacement for encrypted backups.",
                ),
              ),
              fold(
                "Reset workspace · advanced",
                $(
                  "p",
                  { className: "fine" },
                  linked
                    ? "Reset is disabled while cloud sync is connected."
                    : "These actions replace your current records. A fresh recovery point is required before replacement. Export an encrypted backup first.",
                ),
                button(
                  "Clear portfolio",
                  () => app.clearPortfolio(),
                  "danger",
                  { disabled: busy },
                ),
                button(
                  "Erase all records",
                  () => {
                    if (confirm("Erase current records?")) app.reset(empty());
                  },
                  "danger",
                  { disabled: linked || busy },
                ),
                button(
                  "Load sample data",
                  () => {
                    if (confirm("Replace records with illustrative demo data?"))
                      app.reset(demo());
                  },
                  "secondary",
                  { disabled: linked || busy },
                ),
              ),
            ];
          },
        );
      },
      syncPanel: function () {
        return axis65Tabs(
          this,
          "axis65SyncTab",
          [
            ["connection", "Connection"],
            ["diagnostics", "Diagnostics"],
            ["storage", "Storage"],
          ],
          (tab) => {
            const c = axis65Children(this.syncSections()),
              base = axis65Children(c[0]);
            return tab === "connection"
              ? [base[0]]
              : tab === "diagnostics"
                ? [
                    base[1],
                    window.FolioVault.linked() &&
                      $(Axis76ConflictReview, { app: this }),
                  ]
                : [c[1]];
          },
        );
      },
      syncAndRecovery: function () {
        return $(
          "div",
          { className: "stack" },
          this.syncConnectionPanel(),
          $(AxisRecoveryPanel, { syncOnly: true }),
        );
      },
      syncSections: function () {
        const app = this,
          z = this.state,
          s = z.data,
          linked = window.FolioVault.linked(),
          format = window.FolioVault.syncFormat?.(),
          supported = window.AxisCompression.supported(),
          estimate =
            z.axis201Estimate?.base === s ? z.axis201Estimate.value : null,
          m = (n) => (n / 1048576).toFixed(2) + " MiB";
        const measure = async () => {
          try {
            const value = await window.AxisCompression.estimate(
              window.FolioSync.clean(s),
            );
            if (app.state.data === s)
              app.setState({ axis201Estimate: { base: s, value } });
          } catch (e) {
            app.notify(e.message);
          }
        };
        return $(
          "div",
          { className: "stack" },
          this.syncAndRecovery(),
          card(
            "Lossless cloud compression",
            "Compress before AES-GCM encryption; records remain identical.",
            v7Line(
              "Cloud format",
              !linked
                ? "Not connected"
                : format === 2
                  ? "Compressed · gzip"
                  : "Original · uncompressed",
            ),
            !supported &&
              $(
                "p",
                { className: "fine" },
                "This browser cannot compress or open compressed cloud vaults. Update your browser first.",
              ),
            button("Estimate compressed size", measure, "secondary", {
              disabled: !supported || z.busy,
            }),
            estimate &&
              $(
                "div",
                { className: "stack" },
                v7Line("Original estimated payload", m(estimate.legacyBytes)),
                v7Line(
                  "Compressed estimated payload",
                  m(estimate.compressedBytes),
                ),
                v7Line(
                  "Estimated reduction",
                  (
                    100 *
                    (1 - estimate.compressedBytes / estimate.legacyBytes)
                  ).toFixed(1) + "%",
                ),
                progress(estimate.compressedBytes, 25 * 1048576),
                $(
                  "p",
                  { className: "fine" },
                  "Both estimates include encryption and base64 overhead; no network request or save.",
                ),
              ),
            linked &&
              format !== 2 &&
              $(
                "div",
                { className: "stack" },
                $(
                  "p",
                  { className: "fine" },
                  "Before upgrading: update every phone and computer to the latest AXIS release, synchronize them, and export an encrypted backup. Older AXIS versions cannot open the compressed cloud format. Local backups remain compatible.",
                ),
                button("Export encrypted backup", () => app.export(), "text"),
                button(
                  "Enable compressed sync",
                  () => {
                    if (
                      confirm(
                        "Have you updated every device to the latest AXIS release, synchronized them, and exported an encrypted backup? Upgrade the shared cloud vault now? Older versions cannot read it.",
                      )
                    )
                      app.syncNow({ upgradeCompression: true });
                  },
                  "primary",
                  { disabled: !supported || z.busy },
                ),
              ),
            linked &&
              format === 2 &&
              $(
                "p",
                { className: "fine" },
                "Compressed sync is active. Other updated devices will recognize the format on their next successful sync.",
              ),
            $(
              "p",
              { className: "fine" },
              "No change to passwords, repository, local storage format, or financial history. The 25 MiB encrypted cloud limit remains.",
            ),
          ),
        );
      },
      exchange: function () {
        return axis65Tabs(
          this,
          "axis65ExchangeTab",
          [
            ["import", "Import"],
            ["export", "Export"],
          ],
          (tab) => {
            const c = axis65Children(this.exchangeSections());
            return tab === "import" ? c.slice(0, -1) : c.slice(-1);
          },
        );
      },
      async syncNow(opts, scheduled = false) {
        if (
          !this.alive ||
          this.saving ||
          this.quoteBusy ||
          this.state.quotePreview ||
          this.state.modal ||
          this.state.exchangePreview ||
          this.state.accountReview ||
          (!opts &&
            (!window.FolioVault.linked() ||
              document.hidden ||
              !navigator.onLine))
        )
          return;
        if (!claim183(this) && scheduled) return;
        this.saving = true;
        this.setState({ busy: true, syncStatus: "Syncing…" });
        try {
          let data = await window.FolioVault.sync(opts, (status) => {
            if (this.alive) this.setState({ syncStatus: status });
          });
          if (this.alive)
            this.setState({
              data,
              syncStatus: "Synced · " + new Date().toLocaleTimeString(),
            });
          return true;
        } catch (e) {
          if (this.alive)
            this.setState({ syncStatus: "Sync paused · " + e.message });
        } finally {
          this.saving = false;
          if (this.alive) this.setState({ busy: false });
        }
      },
      syncDraftFrom(opts) {
        this.syncDraft = {
          owner: String(opts.owner || ""),
          repo: String(opts.repo || "folio-data"),
          mode: opts.mode || "publish",
        };
      },
      async linkSync(e) {
        e.preventDefault();
        const f = e.currentTarget,
          opts = Object.fromEntries(new FormData(f));
        this.syncDraftFrom(opts);
        if (
          !window.FolioVault.linked() &&
          !confirm(
            opts.mode === "publish"
              ? "Publish an encrypted copy of this device’s ledger?"
              : "Join the existing encrypted ledger? Only an empty or identical local ledger can join.",
          )
        )
          return;
        const ok = await this.syncNow(opts);
        if (ok) {
          f.reset();
          this.syncDraft = null;
        }
      },
      async testSync(f, write = false) {
        if (this.saving || this.state.busy) return;
        const opts = Object.fromEntries(new FormData(f));
        this.syncDraftFrom(opts);
        if (
          write &&
          !confirm(
            "Create and remove a tiny non-financial test file in your private repository? This adds test commits but does not touch the financial vault.",
          )
        )
          return;
        this.saving = true;
        this.setState({
          busy: true,
          syncStatus: write ? "Testing write access…" : "Testing connection…",
        });
        try {
          const progress = (status) => {
            if (this.alive) this.setState({ syncStatus: status });
          };
          if (write) {
            const result = await window.FolioSync.testWrite(opts, progress);
            if (this.alive)
              this.setState({
                syncStatus:
                  "Write verified · " +
                  (result.cleaned
                    ? "Test file removed"
                    : "Cleanup failed; remove " + result.name + " manually"),
              });
            return;
          }
          const r = await window.FolioSync.testConnection(opts, progress);
          if (this.alive)
            this.setState({
              syncStatus:
                "Connection verified · " +
                r.branch +
                " · " +
                (r.exists ? "Existing vault found" : "No vault yet") +
                (r.push
                  ? " · Write permission not tested"
                  : " · Repository reports no push access"),
            });
        } catch (e) {
          if (this.alive)
            this.setState({
              syncStatus: "Connection test failed · " + e.message,
            });
        } finally {
          this.saving = false;
          if (this.alive) this.setState({ busy: false });
        }
      },
      syncConnectionPanel() {
        let linked = window.FolioVault.linked(),
          d = this.syncDraft || {};
        return card(
          "GitHub synchronization",
          linked ? "Connected · " + syncLabel : "Not connected",
          $(
            "p",
            { className: "fine", role: "status", "aria-live": "polite" },
            this.state.syncStatus || "Not yet synced",
          ),
          linked &&
            button("Sync now", () => this.syncNow(), "primary", {
              disabled: this.state.busy,
            }),
          $(
            "details",
            { open: !linked || undefined },
            $(
              "summary",
              null,
              linked ? "Update access token" : "Connect GitHub",
            ),
            $(
              "form",
              { onSubmit: (e) => this.linkSync(e) },
              field("GitHub username", "owner", {
                placeholder: "Your GitHub username",
                value: d.owner || "",
              }),
              field("Private repository", "repo", {
                value: d.repo || "folio-data",
              }),
              field("Fine-grained access token", "token", {
                type: "password",
                maxLength: 512,
              }),
              !linked &&
                field("Shared passphrase (16+ characters)", "phrase", {
                  type: "password",
                }),
              !linked &&
                field("Mode", "mode", {
                  value: d.mode || "publish",
                  options: [
                    { value: "publish", label: "Publish this ledger" },
                    { value: "join", label: "Join existing ledger" },
                  ],
                }),
              $(
                "button",
                {
                  type: "button",
                  className: "btn",
                  disabled: this.state.busy,
                  onClick: (e) => this.testSync(e.currentTarget.form),
                },
                "Test Connection",
              ),
              $(
                "button",
                {
                  type: "button",
                  className: "btn",
                  disabled: this.state.busy,
                  onClick: (e) => this.testSync(e.currentTarget.form, true),
                },
                "Test Write Access",
              ),
              $(
                "button",
                {
                  type: "submit",
                  className: "btn primary",
                  disabled: this.state.busy,
                },
                linked ? "Update token" : "Connect",
              ),
            ),
          ),
          $(
            "p",
            { className: "fine" },
            "Test Connection is read-only. Test Write Access creates and removes a non-financial test file (two commits); neither test needs a passphrase. New vaults use lossless compression when supported; update all devices. Private repository · Contents read/write only. Never share your token. Edits are saved immediately in the encrypted device vault. Daily sync runs at " + syncLabel + " when open, unlocked, online and idle. If missed, use Sync now or wait for the next scheduled time. Use Sync now before switching devices. Conflicts pause sync to protect both copies.",
          ),
        );
      },
      export() {
        window.FolioVault.backup()
          .then(() =>
            this.notify(
              "Encrypted backup prepared. Confirm the file is saved outside this browser.",
            ),
          )
          .catch((e) => this.notify("Backup failed: " + e.message));
      },
      async restore(e) {
        e.preventDefault();
        if (this.saving || this.axis66Restoring) return;
        if (window.FolioVault.linked())
          return this.notify(
            "Restore is disabled while linked to avoid overwriting synced records.",
          );
        const form = e.currentTarget,
          file = form.elements.backup.files[0],
          pass = form.elements.backupPassword.value,
          base = this.state.data;
        if (!file || !pass)
          return this.notify(
            "Choose an encrypted backup and enter its password.",
          );
        if (
          !confirm(
            "Replace current records with this encrypted backup? Export your current records first.",
          )
        )
          return;
        this.axis66Restoring = true;
        form.elements.backupPassword.value = "";
        this.setState({ axis66Restoring: true });
        try {
          if (file.size > axis66BackupLimit)
            throw Error("Backup exceeds the 100 MB file limit.");
          const data = await window.FolioVault.readBackup(
            JSON.parse(await file.text()),
            pass,
          );
          if (
            window.FolioVault.linked() ||
            this.state.data !== base ||
            this.saving
          )
            throw Error(
              "Workspace changed during verification. Nothing was restored. Reopen recovery and try again.",
            );
          await this.save(data, { forceRecovery: true, requireUnlinked: true });
          form.reset();
          this.go("overview");
          this.notify("Backup restored and saved.");
        } catch (err) {
          this.notify("Restore failed: " + err.message);
        } finally {
          this.axis66Restoring = false;
          this.setState({ axis66Restoring: false });
        }
      },
      async reset(data) {
        if (window.FolioVault.linked())
          return this.notify(
            "Reset is disabled while linked to avoid erasing records on other devices.",
          );
        try {
          await this.save(data, { forceRecovery: true, requireUnlinked: true });
          this.go("overview");
          this.notify("Workspace saved.");
        } catch (err) {
          this.notify(err.message);
        }
      },
      async previewExchange(e) {
        e.preventDefault();
        if (this.saving) return;
        let form = e.currentTarget;
        try {
          let file = form.elements.exchangeFile.files[0],
            text = form.elements.exchangeText.value;
          if (file && text.trim())
            throw Error("Choose either a file or pasted text, not both.");
          if (file) {
            if (file.size > 50000000) throw Error("File too large.");
            text = await F7.readExchangeFile(file);
          }
          let base = this.state.data,
            accounts = accountReview(base, text);
          this.setState({
            exchangePreview: null,
            accountReview: { text, accounts, base },
          });
          this.notify("Review account mapping before previewing transactions.");
        } catch (err) {
          this.setState({ exchangePreview: null, accountReview: null });
          this.notify(err.message);
        }
      },
      previewMapped(e) {
        e.preventDefault();
        if (this.saving) return;
        let r = this.state.accountReview;
        if (!r || r.base !== this.state.data) {
          this.setState({ accountReview: null, exchangePreview: null });
          return this.notify("Records changed. Select the file again.");
        }
        try {
          let f = new FormData(e.currentTarget),
            choices = r.accounts.map((a, i) => ({
              target: f.get("target" + i),
              type: f.get("type" + i),
            })),
            p = prepareAccounts(r.base, r.text, choices);
          this.setState({
            exchangePreview: { ...p, base: r.base },
            accountReview: null,
          });
          this.notify(
            "Review account creation and transactions before confirming.",
          );
        } catch (err) {
          this.notify(err.message);
        }
      },
      async applyExchange() {
        let p = this.state.exchangePreview;
        if (!hasExchangeChanges(p) || this.saving) return;
        if (p.base !== this.state.data) {
          this.setState({ exchangePreview: null });
          return this.notify("Records changed. Preview again.");
        }
        try {
          if (
            p.updated?.length &&
            !confirm(
              p.lending19
                ? "Apply the lending reconciliation and update vault quantities, reward sources and valuation? Cash postings stay unchanged."
                : p.v93TravelReview
                  ? "Apply verified travel review? The reviewed payment will split into two expense rows. Daily account totals and net worth remain unchanged."
                  : p.v92Reorganization
                    ? "Apply verified account reorganization? Account assignments will change and documented pocket transfers will be restored. Existing amounts, dates, and total net worth are preserved."
                    : "Update classifications or approved descriptions of " +
                      p.updated.length +
                      " existing transactions? Amounts, dates, and accounts will not change.",
            )
          )
            return;
          let before = this.state.data,
            structural = !!(
              p.updated?.length ||
              p.newAccounts?.length ||
              p.categoryChanges ||
              p.metadataChanges
            );
          if (
            p.notes?.length &&
            !confirm(
              "Some existing definitions or audit notes will be retained. Review the import notes before proceeding. Continue?",
            )
          )
            return;
          await this.save(
            {
              ...p.next,
              lastImport: structural
                ? []
                : p.added.map((t) => ({
                    id: t.id,
                    fingerprint: fingerprint(t),
                  })),
            },
            { auditSource: "import", forceRecovery: !!p.lending19 },
          );
          if (structural)
            this.structuralUndo = { before, after: this.state.data };
          this.setState({ exchangePreview: null });
          this.notify(
            "Imported " +
              p.added.length +
              " · updated " +
              (p.updated?.length || 0) +
              (p.lending19
                ? " lending entries · created "
                : " categories · created ") +
              (p.newAccounts?.length || 0) +
              " accounts.",
          );
        } catch (e) {
          this.notify(e.message);
        }
      },
      async undoExchange() {
        let s = this.state.data,
          b = s.lastImport;
        if (!Array.isArray(b) || !b.length || this.saving) return;
        let byId = new Map(s.transactions.map((t) => [t.id, fingerprint(t)]));
        if (!b.every((x) => byId.get(x.id) === x.fingerprint))
          return this.notify("Imported records changed. Edit them manually.");
        if (!confirm("Remove the last imported batch?")) return;
        try {
          let ids = new Set(b.map((x) => x.id));
          await this.save({
            ...deleteTransactionRecords(s, [...ids]),
            lastImport: [],
          });
          this.notify("Last import reversed.");
        } catch (e) {
          this.notify(e.message);
        }
      },
      async exportExchange(e) {
        e.preventDefault();
        let f = Object.fromEntries(new FormData(e.currentTarget)),
          s = this.state.data;
        if (f.from && f.to && f.from > f.to)
          return this.notify("Start date must precede end date.");
        let rows = exchangeRows(s, f.from, f.to, f.account);
        if (!rows.length) return this.notify("No matching transactions.");
        if (
          !confirm(
            "Export " +
              rows.length +
              " transactions as UNENCRYPTED financial data? JSON includes category and audit metadata. Keep the file private.",
          )
        )
          return;
        try {
          const csv = f.format === "csv",
            gz = f.format === "gzip",
            name = "axis-transactions-" + iso();
          if (csv) downloadText(exchangeCSV(rows), name + ".csv", "text/csv");
          else {
            const text = JSON.stringify(
              portableExport(s, f.from, f.to, f.account),
            );
            if (gz) {
              if (!window.CompressionStream)
                throw Error(
                  "Compression is unavailable on this browser. Use JSON instead.",
                );
              const blob = await new Response(
                new Blob([text])
                  .stream()
                  .pipeThrough(new CompressionStream("gzip")),
              ).blob();
              F7.downloadBlob(blob, name + ".json.gz");
            } else downloadText(text, name + ".json", "application/json");
          }
        } catch (err) {
          this.notify(err.message);
        }
      },
      exchangeSections() {
        let s = this.state.data,
          p = this.state.exchangePreview,
          r = this.state.accountReview,
          ef = this.state.exportFilters || {},
          exportAccounts = exchangeAccounts(
            s,
            exchangeRows(s, ef.from, ef.to, ef.account),
          ),
          names = Object.fromEntries(
            (p?.next?.accounts || s.accounts).map((a) => [a.id, a.name]),
          );
        return $(
          "div",
          { className: "stack" },
          card(
            "Import transactions",
            "JSON, compressed JSON (.gz) or CSV",
            $(
              "form",
              { onSubmit: (e) => this.previewExchange(e) },
              $(
                "label",
                { className: "field" },
                $("span", null, "Transaction file"),
                $("input", {
                  name: "exchangeFile",
                  type: "file",
                  accept:
                    ".json,.csv,.gz,application/json,text/csv,application/gzip",
                }),
              ),
              $(
                "label",
                { className: "field" },
                $("span", null, "Or paste transaction data"),
                $("textarea", {
                  name: "exchangeText",
                  rows: 5,
                  placeholder: "Paste JSON or CSV here",
                  style: {
                    width: "100%",
                    fontSize: "16px",
                    background: "var(--input)",
                    color: "var(--ink)",
                    padding: "12px",
                  },
                }),
              ),
              $(
                "button",
                {
                  type: "submit",
                  className: "btn primary",
                  disabled: this.state.busy,
                },
                "Preview import",
              ),
            ),
            button("Download example JSON", () =>
              downloadText(
                JSON.stringify(
                  {
                    format: "folio-transactions-v1",
                    accounts: [
                      {
                        name: s.accounts[0]?.name || "Your account name",
                        type: s.accounts[0]?.type || "Checking",
                      },
                    ],
                    transactions: [
                      {
                        id: "example-001",
                        date: iso(),
                        type: "expense",
                        account: s.accounts[0]?.name || "Your account name",
                        amount: 25,
                        category: "Groceries",
                        note: "Example only",
                      },
                    ],
                  },
                  null,
                  2,
                ),
                "axis-example.json",
                "application/json",
              ),
            ),
            $(
              "p",
              { className: "fine" },
              "Match accounts before confirming. Duplicates are skipped.",
            ),
          ),
          r &&
            card(
              "Review accounts",
              r.accounts.length +
                " accounts referenced · " +
                r.accounts.filter((a) => !a.matches.length).length +
                " missing",
              $(
                "form",
                { onSubmit: (e) => this.previewMapped(e) },
                $(
                  "p",
                  { className: "fine" },
                  "Match or create accounts. New accounts start at $0; reconcile partial histories separately.",
                ),
                r.accounts.map((a, i) =>
                  $(
                    "div",
                    {
                      key: a.name,
                      className: "card",
                      style: { padding: "12px", marginBottom: "8px" },
                    },
                    $("b", null, a.name),
                    $(
                      "p",
                      { className: "fine" },
                      a.count +
                        " transaction references · " +
                        (a.matches.length === 1
                          ? "Existing match"
                          : a.matches.length
                            ? "Ambiguous match"
                            : "Missing account"),
                    ),
                    field("Destination", "target" + i, {
                      value:
                        a.matches.length === 1
                          ? a.matches[0]
                          : a.matches.length
                            ? ""
                            : "create",
                      options: [
                        { value: "", label: "Choose account" },
                        ...(!a.matches.length
                          ? [{ value: "create", label: "Create new account" }]
                          : []),
                        ...s.accounts.map((x) => ({
                          value: x.id,
                          label: x.name + " · " + x.type,
                        })),
                      ],
                    }),
                    !a.matches.length &&
                      field(
                        "Type if creating" +
                          (a.declared ? " (from file)" : " (suggested)"),
                        "type" + i,
                        { value: a.type, options: types },
                      ),
                  ),
                ),
                $(
                  "div",
                  { className: "page-actions" },
                  $(
                    "button",
                    { type: "submit", className: "btn primary" },
                    "Preview transactions",
                  ),
                  button("Cancel", () =>
                    this.setState({
                      accountReview: null,
                      exchangePreview: null,
                    }),
                  ),
                ),
              ),
            ),
          p &&
            card(
              "Review import",
              p.added.length +
                " new · " +
                (p.updated?.length || 0) +
                (p.lending19 ? " lending updates · " : " category updates · ") +
                p.skipped.length +
                " duplicates skipped",
              $(
                "p",
                null,
                (p.categoryChanges || 0) +
                  " category definitions added · " +
                  (p.metadataChanges || 0) +
                  " classification metadata additions · " +
                  (p.auditChanges || 0) +
                  " activity history entries",
              ),
              p.notes?.length > 0 &&
                fold(
                  "Import notes (" + p.notes.length + ")",
                  ...p.notes.slice(0, 25).map((x) => $("small", null, x)),
                  p.notes.length > 25 &&
                    $("small", null, "Additional notes available in the CSV."),
                  button(
                    "Download import notes",
                    () =>
                      downloadReport(
                        ["Note"],
                        p.notes.map((x) => [x]),
                        "axis-import-notes",
                      ),
                    "text",
                  ),
                ),
              p.newAccounts?.length > 0 &&
                $(
                  "div",
                  null,
                  $(
                    "b",
                    null,
                    "Accounts to create (" + p.newAccounts.length + ")",
                  ),
                  table(
                    ["Account", "Type", "Opening balance"],
                    p.newAccounts.map((a) => [a.name, a.type, usd(a.opening)]),
                  ),
                ),
              p.accountMappings &&
                $(
                  "details",
                  null,
                  $("summary", null, "Review all account mappings"),
                  table(
                    ["In file", "In AXIS", "References"],
                    p.accountMappings.map((a) => [a.name, a.target, a.count]),
                  ),
                ),
              table(
                ["Date", "Type / description", "Account", "Amount", "Status"],
                [
                  ...p.added.map((t) => [t, "New"]),
                  ...(p.updated || []).map((t) => [
                    t,
                    p.lending19 ? "Lending update" : "Category update",
                  ]),
                  ...p.skipped.map((t) => [t, "Skipped"]),
                ]
                  .slice(0, 100)
                  .map(([t, status]) => [
                    t.date,
                    labels[t.type] + " · " + (t.note || t.category),
                    names[t.account] + (t.to ? " → " + names[t.to] : ""),
                    txDisplay(t),
                    status,
                  ]),
              ),
              $(
                "p",
                null,
                "Net worth after import: " +
                  usd(net(p.next, iso())) +
                  " (change " +
                  usd(net(p.next, iso()) - net(s, iso())) +
                  ")",
              ),
              $(
                "div",
                { className: "page-actions" },
                button(
                  "Confirm import",
                  () => this.applyExchange(),
                  "primary",
                  { disabled: !hasExchangeChanges(p) || this.state.busy },
                ),
                button("Cancel", () =>
                  this.setState({ exchangePreview: null }),
                ),
              ),
            ),
          Array.isArray(s.lastImport) &&
            s.lastImport.length > 0 &&
            card(
              "Undo last import",
              "Only unchanged imported transactions can be reversed.",
              button(
                "Undo " + s.lastImport.length + " imported transactions",
                () => this.undoExchange(),
                "secondary",
                { disabled: this.state.busy },
              ),
            ),
          card(
            "Export selected transactions",
            "Unencrypted. Full JSON preserves account opening balances, categories and audit history; filtered JSON excludes opening balances. CSV is transaction-only.",
            $(
              "form",
              {
                onSubmit: (e) => this.exportExchange(e),
                onChange: (e) =>
                  this.setState({
                    exportFilters: Object.fromEntries(
                      new FormData(e.currentTarget),
                    ),
                  }),
              },
              field("From date (optional)", "from", {
                type: "date",
                required: false,
              }),
              field("To date (optional)", "to", {
                type: "date",
                required: false,
              }),
              field("Account", "account", {
                options: [
                  { value: "", label: "All accounts" },
                  ...s.accounts.map((a) => ({ value: a.id, label: a.name })),
                ],
                required: false,
              }),
              field("File format", "format", {
                options: [
                  { value: "json", label: "JSON (lossless transactions)" },
                  { value: "gzip", label: "Compressed JSON (.gz)" },
                  { value: "csv", label: "CSV (transactions only)" },
                ],
              }),
              $(
                "p",
                { className: "fine" },
                "Accounts included (" +
                  exportAccounts.length +
                  "): " +
                  (exportAccounts
                    .map((a) => a.name + " (" + a.type + ")")
                    .join(" · ") || "None"),
              ),
              $(
                "button",
                { type: "submit", className: "btn primary" },
                "Export selected records",
              ),
            ),
            $(
              "p",
              { className: "fine" },
              "For recovery, use an encrypted backup.",
            ),
          ),
        );
      },
      sync() {
        return $("div", { className: "stack" }, this.syncPanel());
      },
      exchangePage() {
        return this.exchange();
      },
    },
  };
};
