"use strict";
module.exports = function createStatus({
  workspace,
  $,
  F6,
  R,
  axis63MissingRows,
  axis65MissingSub,
  button,
  card,
  fold,
  iso,
  ledger,
  stack18,
  statusLabels182,
  tabs181,
  usd,
  v6Row,
  v7Cached,
  v7Line,
  v82MetaIndex,
  v90Activity,
}) {
  function axis63ReconciliationSummary(app, accounts) {
    const s = app.state.data,
      today = iso(),
      l = ledger(s, today),
      verified = accounts.filter((a) => a.reconciledOn),
      statuses = accounts.map((a) => ({
        a,
        ...F6.statementStatus(
          a,
          a.reconciledOn
            ? v7Cached(s, "statement-ledger-" + a.reconciledOn, () =>
                ledger(s, a.reconciledOn),
              ).balances[a.id] || 0
            : null,
          today,
        ),
      })),
      changed = statuses.filter(
        (x) => x.status === "Changed since verification",
      ),
      old = statuses.filter((x) => x.status === "Older verification");
    return card(
      "Account verification",
      "Active stored accounts · select an account to compare its statement",
      v7Line(
        "Verified at least once",
        verified.length + " / " + accounts.length,
      ),
      v7Line("Not yet verified", String(accounts.length - verified.length)),
      v7Line("Prior statement now differs", String(changed.length)),
      v7Line("Verification older than 45 days", String(old.length)),
      changed.length > 0 &&
        $(
          "p",
          { className: "negative" },
          "Historical ledger edits changed a previously verified balance. Review the original statement.",
        ),
      $(
        "label",
        { className: "check-label" },
        $("input", {
          type: "checkbox",
          checked: !!app.state.axis63ReconcileArchived,
          onChange: (e) =>
            app.setState({
              axis63ReconcileArchived: e.target.checked,
              reconcileAccount: "",
              reconcileResult: null,
              autoStatementText: "",
              autoStatementResult: null,
            }),
        }),
        "Include archived / closed accounts",
      ),
      fold(
        "Review account status",
        ...statuses.map(({ a, status, days }) =>
          v6Row(
            a.name,
            status +
              (a.reconciledOn
                ? " · " +
                  a.reconciledOn +
                  (days !== null ? " · " + days + "d ago" : "")
                : ""),
            usd(l.balances[a.id] || 0),
            () =>
              app.setState({
                reconcileAccount: a.id,
                reconcileResult: null,
                autoStatementText: "",
                autoStatementResult: null,
              }),
          ),
        ),
      ),
    );
  }
  function axis63MissingPanel(app) {
    const s = app.state.data,
      rows = v7Cached(s, "axis63-missing", () => axis63MissingRows(s)),
      n = rows.length,
      row = (t) =>
        v6Row(
          t.note || t.category,
          t.date +
            " · " +
            (s.accounts.find((a) => a.id === t.account)?.name ||
              "Unknown account") +
            " · " +
            (v90Activity(s, t).subcategory === axis65MissingSub ||
            v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory ===
              axis65MissingSub
              ? axis65MissingSub
              : v90Activity(s, t).category || "Missing category"),
          usd(t.amount),
          () => app.open("transactions", t),
          "transactions",
        );
    return card(
      "Missing classifications",
      n ? n + " activities need review" : "No missing categories detected",
      n > 0 &&
        $(
          "div",
          { className: "stack" },
          $(
            "p",
            { className: "negative" },
            "These records are retained in financial totals but need a valid category or subcategory.",
          ),
          ...rows.slice(0, 15).map(row),
          n > 15 &&
            fold("More records (" + (n - 15) + ")", ...rows.slice(15).map(row)),
        ),
      button("Manage categories ›", () => app.go("categoryTools"), "text"),
    );
  }
  function axis65Children(e) {
    return R.Children
      ? R.Children.toArray(e.props.children).filter(Boolean)
      : (e.children || []).flat(Infinity).filter(Boolean);
  }
  function axis65Tabs(app, key, options, content) {
    const current = options.some(([k]) => k === app.state[key])
      ? app.state[key]
      : options[0][0];
    const label =
      {
        axis65HealthTab: "Database health tools",
        axis65BackupTab: "Vault and backup tools",
        axis65SyncTab: "Synchronization tools",
      }[key] || "Import and export tools";
    return stack18(
      tabs181(label, options, current, (k) => app.setState({ [key]: k })),
      ...content(current),
    );
  }
  function documentSafe181() {
    return typeof document === "undefined"
      ? ""
      : document.documentElement.dataset.theme;
  }
  function statusKind182(z, linked) {
    if (
      /failed|paused|error/i.test(z.saveStatus || "") ||
      (linked && /failed|paused|error|conflict/i.test(z.syncStatus || ""))
    )
      return "error";
    if (z.saveStatus !== "Saved") return "wait";
    return !linked
      ? "local"
      : /^Synced\b/.test(z.syncStatus || "")
        ? "ok"
        : "wait";
  }
  function saveDot182(app, status) {
    const k = statusKind182(app.state, workspace.linked());
    return $(
      "button",
      {
        type: "button",
        className: "v103-wordmark status182",
        "aria-label": "Save status",
        "aria-expanded": !!app.state.status18,
        "aria-description": statusLabels182[k],
        title: status,
        onClick: () => app.setState({ status18: !app.state.status18 }),
      },
      "AXIS",
      $("i", { className: "signal182 " + k, "aria-hidden": true }),
    );
  }
  function statusKey182() {
    return fold(
      "Save and sync colors",
      ...Object.entries(statusLabels182).map(([k, v]) =>
        $(
          "div",
          { className: "key182", key: k },
          $("i", { className: "signal182 " + k }),
          v,
        ),
      ),
    );
  }
  function privacyButton182(app) {
    return $(
      "button",
      {
        type: "button",
        className: "eye182",
        onClick: () => app.setState({ hidden18: true }),
        "aria-label": "Hide financial information",
        title: "Hide financial information",
      },
      $(
        "svg",
        {
          viewBox: "0 0 24 24",
          width: 19,
          height: 19,
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.8,
        },
        $("path", { d: "M2 12Q12 -3 22 12Q12 27 2 12Z" }),
        $("circle", { cx: 12, cy: 12, r: 3 }),
      ),
    );
  }
  return {
    axis63ReconciliationSummary,
    axis63MissingPanel,
    axis65Children,
    axis65Tabs,
    documentSafe181,
    statusKind182,
    saveDot182,
    statusKey182,
    privacyButton182,
  };
};
