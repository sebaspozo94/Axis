"use strict";
module.exports = function createEarnings({
  $,
  Earnings412,
  Manage183,
  Screenshot20,
  V106AttributionEditor,
  V106EarningsEditor,
  button,
  displayAccounts,
  draft412,
  earningPhrase75,
  fold,
  input20,
  sub,
  v106CanAttribute,
  v106EventRows,
  v81Children,
  v90Hierarchy,
}) {
  function earningsForm412(app, props) {
    const s = app.state.data,
      event = props.event,
      draft = event ? draft412(s, event) : props.draft || null;
    if (
      event &&
      !draft &&
      v106EventRows(s, event).some((t) =>
        ["payout", "withholding", "charge"].includes(t.earningsEventRole),
      )
    )
      return sub(
        "This payment has a linked transfer or deduction. Restore its original account and asset before editing.",
      );
    return $(event && !draft ? V106EarningsEditor : Earnings412, {
      ...props,
      app,
      s,
      draft,
      key: event || props.entryId || "new",
    });
  }
  function quickEarnings75(editor, s, scope, z) {
    const line = z.quick75 || "",
      result = line.trim() ? earningPhrase75(s, scope, line, z) : null;
    const fill = () => {
      if (result?.draft)
        editor.setState({ ...result.draft, quick75: "", filled75: true });
    };
    return fold(
      "Quick entry",
      input20(
        "Describe earnings",
        "text",
        line,
        (quick75) => editor.setState({ quick75, filled75: false }),
        {
          placeholder: "$15 VTI dividend at Fidelity",
          maxLength: 200,
          enterKeyHint: "done",
          onKeyDown: (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              fill();
            }
          },
        },
      ),
      line.trim()
        ? sub(
            result?.error ||
              result?.preview ||
              "Enter one USD amount. For reinvestments, add the quantity followed by shares or units.",
          )
        : sub(
            z.filled75
              ? "Review your draft."
              : "Try “$5 ATOM staking at Coinbase reinvest 0.25 units” or “$15 VTI dividend at Fidelity transfer to Chase”.",
          ),
      result?.missing?.length > 0 &&
        sub("Complete in the form · " + result.missing.join(", ")),
      button("Fill draft", fill, "secondary", { disabled: !result?.draft }),
    );
  }
  return {
    helpers: { quickEarnings75 },
    enumerable: ["earningsAndActivityEditor"],
    methods: {
      earningsAndActivityEditor: function () {
        const m = this.state.modal,
          s = this.state.data;
        if (!m) return this.classifiedActivityEditor();
        const dialog = (title, content) =>
          $(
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
                className: "modal axis100-editor axis102-earnings-dialog",
                role: "dialog",
                "aria-modal": "true",
                "aria-label":
                  m.kind === "manage183" ? title : "Register earnings",
              },
              $(
                "div",
                { className: "modal-head" },
                $("h2", null, title),
                button("✕", () => this.close(), "text", {
                  "aria-label": "Close dialog",
                }),
              ),
              content,
            ),
          );
        if (m.kind === "scan20") return $(Screenshot20, { app: this, s });
        if (m.kind === "manage183")
          return dialog("Manage activity", $(Manage183, { app: this, s }));
        if (m.kind === "attribution106") {
          const t = s.transactions.find((x) => x.id === m.item.id);
          return t
            ? dialog(
                "Edit earnings source",
                $(V106AttributionEditor, { app: this, s, t }),
              )
            : null;
        }
        if (m.kind === "post40" && m.op === "reward")
          return dialog(
            "Register earnings",
            earningsForm412(this, { kind: "lending", product: m.pid }),
          );
        if (m.kind === "earnings106")
          return dialog(
            m.event
              ? "Edit earnings event"
              : m.draft
                ? "Repeat earnings"
                : "Register earnings",
            earningsForm412(this, {
              event: m.event,
              draft: m.draft,
              initial77: m.initial77,
              kind: m.earningKind,
              source: m.source,
              symbol: m.symbol,
              product: m.pid,
              entryDate: m.entryDate,
              entryId: m.entryId,
              entryAmount: m.entryAmount,
              entryNote: m.entryNote,
            }),
          );
        if (
          m.kind === "transactions" &&
          m.item?.linkedEventId &&
          m.item.earningsEventMode !== "historical"
        )
          return dialog(
            "Edit linked earnings event",
            earningsForm412(this, { event: m.item.linkedEventId }),
          );
        if (
          m.kind === "transactions" &&
          m.item?.linkedEventId &&
          m.item.earningsEventMode === "historical"
        )
          return dialog(
            "Historical earnings event",
            $(
              "div",
              { className: "stack" },
              $(
                "p",
                null,
                "This verified historical receipt and acquisition are linked. Individual edits could break the cost basis. Use a separate reconciliation for historical corrections.",
              ),
              button("Close", () => this.close()),
            ),
          );
        const original = this.classifiedActivityEditor();
        if (!original || !v90Hierarchy(s)) return original;
        if (
          m.kind === "transactions" &&
          !m.item &&
          this.state.txType !== "price" &&
          !m.draft?.activePriceOnly
        ) {
          const outer = v81Children(original),
            section = outer[0],
            children = v81Children(section);
          if (
            String(section.props?.className || "").match(
              /axis100-editor|sort181/,
            )
          )
            return original;
          return $(
            original.type || original.tag,
            original.props,
            ...[
              $(
                section.type || section.tag,
                section.props,
                children[0],
                button(
                  "Register investment earnings",
                  () => this.setState({ modal: { kind: "earnings106" } }),
                  "text",
                ),
                ...children.slice(1),
              ),
            ],
          );
        }
        if (m.kind === "transactionDetail") {
          const t = s.transactions.find((x) => x.id === m.item.id);
          if (
            t?.earningsSourceAccount ||
            t?.linkedEventId ||
            v106CanAttribute(s, t)
          ) {
            const outer = v81Children(original),
              section = outer[0],
              children = v81Children(section),
              name =
                displayAccounts(s).find((a) => a.id === t.earningsSourceAccount)
                  ?.name || t.earningsSourceAccount;
            const details = $(
              "div",
              { className: "stack" },
              t.earningsSourceAccount &&
                $(
                  "p",
                  { className: "fine" },
                  "Earnings source: " +
                    name +
                    (t.earningsSourceAsset
                      ? " · " + t.earningsSourceAsset
                      : ""),
                ),
              t.linkedEventId &&
                $(
                  "p",
                  { className: "fine" },
                  "Linked earnings event · " +
                    v106EventRows(s, t.linkedEventId).length +
                    " records. Deleting removes the complete event.",
                ),
              v106CanAttribute(s, t) &&
                (!t.linkedEventId || t.earningsEventMode === "historical") &&
                button(
                  "Edit earnings source",
                  () =>
                    this.setState({
                      modal: { kind: "attribution106", item: t },
                    }),
                  "text",
                ),
            );
            return $(
              original.type || original.tag,
              original.props,
              $(
                section.type || section.tag,
                section.props,
                ...children.slice(0, -1),
                details,
                children.at(-1),
              ),
            );
          }
        }
        return original;
      },
    },
  };
};
