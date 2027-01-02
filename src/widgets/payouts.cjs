"use strict";
module.exports = function createPayouts({
  $,
  R,
  amountField,
  assets412,
  axis101FieldRow,
  axis120CashAccount,
  axis62EarningAssets,
  axis62SourceAssetField,
  axis81TargetAssets,
  axis87Draft,
  axis87RouteTrade,
  batch183,
  button,
  catalogBody40,
  chronological,
  clearCosts67,
  clearMove67,
  deck,
  defaults183,
  deleteTransactionRecords,
  earning67,
  earningKinds40,
  earnings412,
  extras67,
  groups29,
  id,
  iso,
  lendingAccounts,
  lendingSymbol,
  loanIds,
  money,
  products40,
  quickEarnings75,
  reward332,
  searchable80,
  selection183,
  source412,
  sources412,
  sub,
  usd,
  v102Parent,
  v105AccountGroups,
  v105GroupedSelect,
  v106CanAttribute,
  v106Event,
  v106EventDraft,
  v106EventRows,
  v106SourceGroups,
  v107EarningKind,
  v82MetaIndex,
  v90Activity,
  v90Hierarchy,
}) {
  class Earnings412 extends R.Component {
    constructor(props) {
      super(props);
      const { app, s, kind, source, product, symbol, draft } = props,
        kinds = earningKinds40(s);
      const first =
        kinds.find(([k]) => k === kind)?.[0] || kinds[0]?.[0] || "interest";
      this.state = draft ||
        props.initial77 || {
          kind: first,
          amount: props.entryAmount || "",
          date: props.entryDate || iso(),
          note: props.entryNote || "",
          ...source412(sources412(s, first, app.state), source, product),
          sourceAsset: symbol || "",
        };
    }
    async submit(e) {
      e.preventDefault();
      const { s, app, event } = this.props;
      if (this.pending || app.saving) return;
      this.pending = true;
      try {
        if (app.state.data !== s)
          throw Error("Records changed. Reopen this form.");
        const another = !event && this.state.again;
        const old = event ? v106EventRows(s, event) : [],
          base = event
            ? deleteTransactionRecords(
                s,
                old.map((t) => t.id),
              )
            : s;
        const { next, records } = earnings412(
          base,
          this.state,
          event || "earnings:" + id(),
          event ? {} : app.state,
          old.find((t) => t.type === "buy"),
        );
        if (
          !event &&
          earning67(this.state.kind) &&
          records.some((x) =>
            s.transactions.some(
              (t) =>
                t.date === x.date &&
                t.account === x.account &&
                t.amount === x.amount &&
                t.type === x.type &&
                (x.type !== "transfer" || x.to === t.to),
            ),
          ) &&
          !confirm(
            "A matching amount and date already exist. Save a separate payment?",
          )
        )
          return;
        if (event && !confirm("Replace this linked earnings event?")) return;
        if (
          !event &&
          this.props.draft &&
          !confirm(
            "Save a new earnings event for " +
              usd(this.state.amount) +
              " on " +
              this.state.date +
              "? Check the receiving method and any reinvestment.",
          )
        )
          return;
        await app.save(next);
        app.structuralUndo = { before: s, after: app.state.data };
        if (another) {
          const { source, kind, product, date } = this.state;
          app.setState({
            modal: {
              kind: "earnings106",
              earningKind: kind,
              source,
              pid: product,
              entryDate: date,
              entryId: id(),
            },
          });
        } else app.close();
        app.notify("Earnings saved. Undo available.");
      } catch (err) {
        app.notify(err.message);
      } finally {
        this.pending = false;
      }
    }
    render() {
      const { app, s, event } = this.props,
        z = this.state,
        scope = event ? {} : app.state,
        kind = z.kind,
        lending = kind === "lending";
      const rows = sources412(s, kind, scope),
        row = rows.find((a) => a.id === z.source),
        p = row?.routes.find((x) => x.id === z.product);
      const assets = assets412(s, row, z.date),
        kinds = earningKinds40(s, event);
      const buy =
          z.receive === "asset" ||
          (z.receive === "reinvest" && kind !== "interest"),
        lend = z.receive === "product";
      const set = (key, value) => this.setState({ [key]: value });
      const segments = (label, items, value, change) =>
        $(
          "div",
          {
            className: "axis101-type axis102-segments",
            role: "group",
            "aria-label": label,
            style: {
              gridTemplateColumns: "repeat(" + items.length + ",minmax(0,1fr))",
            },
          },
          ...items.map(([k, title]) =>
            $(
              "button",
              {
                type: "button",
                key: k,
                "aria-pressed": k === value,
                onClick: () => {
                  if (k !== value) change(k);
                },
              },
              title,
            ),
          ),
        );
      const select = (label, key, options, change, placeholder) =>
        axis101FieldRow(
          key === "source" ? "wallet" : "tag",
          searchable80(
            $(
              "label",
              { className: "field", key },
              $("span", null, label),
              $(
                "select",
                {
                  name: key,
                  required: true,
                  value: z[key],
                  onChange: (e) => change(e.target.value),
                },
                $("option", { value: "" }, placeholder),
                ...options.map((x) =>
                  $("option", { key: x.id, value: x.id }, x.name),
                ),
              ),
            ),
            label,
            options.map((x) => ({ label: x.name, value: x.id })),
            change,
          ),
        );
      const input = (label, key, type = "number", required = true) =>
        $(
          "label",
          { className: "field", key },
          $("span", null, label),
          $("input", {
            name: key,
            type,
            value: z[key],
            required,
            ...(type === "number"
              ? { min: 0, step: "any", inputMode: "decimal" }
              : type === "date"
                ? { max: iso() }
                : { maxLength: 380 }),
            onChange: (e) => {
              const value = e.target.value;
              if (key === "date") {
                const listed = assets412(s, row, value);
                this.setState({
                  date: value,
                  ...(!listed.includes(z.sourceAsset)
                    ? { sourceAsset: "" }
                    : {}),
                  ...(!listed.includes(z.targetAsset)
                    ? { targetAsset: "" }
                    : {}),
                });
              } else set(key, value);
            },
          }),
        );
      const choose = (source, product = "") =>
        this.setState({
          ...clearMove67,
          ...clearCosts67,
          ...source412(rows, source, product),
          ...(z.filled75 ? { receive: z.receive } : {}),
          rewardSource: "",
          vault34: null,
        });
      const types = segments("Earnings type", kinds, kind, (k) =>
        this.setState({
          ...clearMove67,
          ...clearCosts67,
          kind: k,
          ...source412(sources412(s, k, scope)),
          filled75: false,
          rewardSource: "",
          vault34: null,
        }),
      );
      const methods = lending
        ? [
            ["cash", "Receive as cash"],
            ["product", "Reinvest in lending"],
            ["asset", "Receive as asset"],
          ]
        : [
            ["cash", "Cash"],
            ["reinvest", "Reinvest"],
            ...(earning67(kind) ? [["transfer", "Transfer"]] : []),
          ];
      const assetKey = lending ? "targetAsset" : "sourceAsset",
        needAsset = lending ? buy : kind !== "interest";
      const symbol = z[assetKey],
        ready =
          !!row && (!lending || !!p) && (!needAsset || assets.includes(symbol));
      const quick =
        !event && !this.props.draft && quickEarnings75(this, s, scope, z);
      if (!rows.length)
        return $(
          "div",
          { className: "axis102-earnings stack" },
          kinds.length > 0 && types,
          quick,
          sub(
            lending
              ? "No active lending products for this selection."
              : "No eligible accounts for this selection.",
          ),
          button(
            lending ? "Manage lending products" : "View accounts",
            () =>
              lending
                ? app.setState({ modal: { kind: "catalog40" } })
                : (app.close(), app.go("accounts")),
            "secondary",
          ),
        );
      return $(
        "form",
        {
          className: "axis100-entry axis101-entry axis102-earnings earnings412",
          onSubmit: (e) => this.submit(e),
        },
        types,
        quick,
        select("Account", "source", rows, (v) => choose(v), "Choose account…"),
        $(
          "div",
          { className: "axis100-amount" },
          amountField(z.amount, (e) => set("amount", e.target.value), {
            focus: !event,
            step: lending ? "any" : 0.01,
          }),
        ),
        lending &&
          row?.routes.length > 1 &&
          select(
            "Lending product",
            "product",
            row.routes,
            (v) => choose(row.id, v),
            "Choose product…",
          ),
        $(
          "div",
          { className: "axis102-method" },
          $("small", null, "Receiving method"),
          segments("Receiving method", methods, z.receive, (v) =>
            this.setState({
              ...clearMove67,
              receive: v,
              buyUnits: "",
              targetAsset: "",
              shares: "",
            }),
          ),
        ),
        row &&
          needAsset &&
          (assets.length
            ? select(
                lending ? "Asset to buy" : "Source asset",
                assetKey,
                assets.map((id) => ({ id, name: id })),
                (v) =>
                  this.setState({
                    ...clearMove67,
                    [assetKey]: v,
                    buyUnits: "",
                  }),
                "Choose asset…",
              )
            : sub("No recorded market assets in this account on this date.")),
        buy && ready && input("Units received · " + symbol, "buyUnits"),
        lend &&
          p?.vault &&
          $(
            "details",
            null,
            $("summary", null, "Vault shares · optional"),
            input("Shares received", "shares", "number", false),
            sub("Leave blank to estimate shares from the last recorded rate."),
          ),
        lend &&
          p &&
          !p.vault &&
          p.method !== "balance" &&
          input(
            p.method === "token" ? "Tokens received" : "Shares received",
            "shares",
          ),
        kind === "interest" &&
          z.receive === "reinvest" &&
          sub("Interest stays in this account to compound."),
        axis101FieldRow("calendar", input("Earnings date", "date", "date")),
        earning67(kind)
          ? extras67(
              s,
              z,
              (p) => this.setState(p),
              scope,
              input("Description (optional)", "note", "text", false),
            )
          : $(
              "details",
              null,
              $("summary", null, "Additional details"),
              input("Description (optional)", "note", "text", false),
            ),
        !event &&
          $(
            "label",
            { className: "fine" },
            $("input", {
              type: "checkbox",
              checked: !!z.again,
              onChange: (e) => set("again", e.target.checked),
            }),
            " Save and add another",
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
              value: z.again ? "another" : "save",
              disabled: app.saving || !ready,
            },
            "Save earnings" + (+z.amount > 0 ? " · " + usd(+z.amount) : ""),
          ),
        ),
      );
    }
  }
  class V106EarningsEditor extends R.Component {
    constructor(p) {
      super(p);
      this.state = p.event
        ? v106EventDraft(p.s, p.event)
        : {
            kind:
              earningKinds40(p.s).find(([kind]) => kind === p.kind)?.[0] ||
              earningKinds40(p.s)[0]?.[0] ||
              "interest",
            method: "cash",
            source:
              p.kind === "lending"
                ? defaults183(p.s, p.source).source
                : p.source || "",
            sourceAsset: p.symbol || "",
            date: iso(),
            destination:
              p.kind === "lending"
                ? defaults183(p.s, p.source).destination
                : "",
            target: "",
            targetAsset: p.symbol || "",
            shares: "",
            units: "",
            unitPrice: "",
            amount: "",
            buyUnits: "",
            buyPrice: "",
            fee: "0",
            purchaseDate: iso(),
            note: "",
          };
    }
    render() {
      const { app, s, event } = this.props,
        z = this.state,
        set = (k, v) => this.setState({ [k]: v }),
        input = (label, k, type = "text", required = true) =>
          $(
            "label",
            { className: "field", key: k },
            $("span", null, label),
            $("input", {
              name: k,
              type,
              value: z[k],
              required,
              ...(type === "number"
                ? { min: 0, step: "any" }
                : type === "date"
                  ? { max: iso() }
                  : {}),
              onChange: (e) =>
                k === "date" && reward && z.purchaseDate === z.date
                  ? this.setState({
                      date: e.target.value,
                      purchaseDate: e.target.value,
                    })
                  : k === "sourceAsset"
                    ? this.setState({
                        sourceAsset: e.target.value,
                        ...(!z.targetAsset || z.targetAsset === z.sourceAsset
                          ? { targetAsset: e.target.value }
                          : {}),
                      })
                    : set(k, e.target.value),
            }),
          ),
        select = (label, k, opts, change) =>
          $(
            "label",
            { className: "field", key: k },
            $("span", null, label),
            $(
              "select",
              {
                name: k,
                value: z[k],
                onChange: (e) =>
                  change ? change(e.target.value) : set(k, e.target.value),
              },
              ...opts.map(([value, label]) =>
                $("option", { key: value, value }, label),
              ),
            ),
          ),
        group = (label, k, opts) =>
          v105GroupedSelect(
            label,
            k,
            z[k],
            opts,
            (v) =>
              k === "source"
                ? this.setState({
                    source: v,
                    ...(z.method === "lend" ? defaults183(s, v) : {}),
                    sourceAsset: "",
                    ...(z.targetAsset === z.sourceAsset
                      ? { targetAsset: "" }
                      : {}),
                  })
                : k === "target"
                  ? this.setState({
                      target: v,
                      targetAsset: axis81TargetAssets(s, v).includes(
                        z.targetAsset,
                      )
                        ? z.targetAsset
                        : "",
                    })
                  : set(k, v),
            "Select account…",
          ),
        reward = !z.external34 && z.kind === "lending",
        lend =
          reward && z.method === "reinvest" && z.targetAsset === lendingSymbol,
        direct = z.method === "direct",
        re = z.method === "reinvest" && !lend,
        amt = direct
          ? money(Number(z.units) * Number(z.unitPrice))
          : money(Number(z.amount)),
        cost = re
          ? money(Number(z.buyUnits) * Number(z.buyPrice) + Number(z.fee))
          : 0;
      const vaults = reward
        ? groups29(s).filter(
            (g) =>
              g.v &&
              !g.a.archived &&
              !g.a.closed &&
              !g.v.archived &&
              !g.v.closed,
          )
        : [];
      const parent = vaults.find((g) => g.v.id === z.source)?.a;
      const assets = reward
        ? [
            ...new Set([
              "MORPHO",
              "BTC",
              ...(event && z.targetAsset && z.targetAsset !== ":other"
                ? [z.targetAsset]
                : []),
              ...(parent ? axis81TargetAssets(s, parent.id) : []),
            ]),
          ].filter((v) => v !== lendingSymbol)
        : [];
      const clearUnits = {
        buyUnits: "",
        buyPrice: "",
        fee: "0",
        unitPrice: "",
        units: "",
        shares: "",
        ticker: "",
      };
      const changeMethod = (v) =>
        reward
          ? this.setState({
              ...clearUnits,
              method: v === "vault" ? "reinvest" : v,
              targetAsset:
                v === "vault"
                  ? lendingSymbol
                  : v === "direct" && z.rewardSource === "morpho"
                    ? "MORPHO"
                    : "",
              purchaseDate: z.date,
            })
          : set("method", v);
      const rewardFields = reward && [
        axis101FieldRow(
          "wallet",
          select(
            "Account",
            "source",
            [["", "Choose account…"], ...vaults.map((g) => [g.v.id, g.a.name])],
            (source) =>
              this.setState({
                ...clearUnits,
                source,
                targetAsset: lend ? lendingSymbol : "",
              }),
          ),
        ),
        (direct || re) &&
          axis101FieldRow(
            "tag",
            select(
              "Destination asset",
              "targetAsset",
              [
                ["", "Choose asset…"],
                ...assets.map((v) => [v, v]),
                [":other", "Other…"],
              ],
              (targetAsset) => this.setState({ ...clearUnits, targetAsset }),
            ),
          ),
        z.targetAsset === ":other" && input("Asset symbol", "ticker"),
        lend &&
          $(
            "p",
            { className: "fine" },
            "The full reward returns to USDC Lending on the earnings date.",
          ),
        lend &&
          $(
            "details",
            null,
            $("summary", null, "Vault shares · optional"),
            input("Shares received", "shares", "number", false),
            sub(
              "Leave blank to estimate shares from the latest saved lending rate.",
            ),
          ),
      ];
      const kinds = earningKinds40(s, event),
        methods = reward
          ? [
              ["cash", "Receive as cash"],
              ["direct", "Receive as crypto"],
              ["vault", "Reinvest in USDC Lending"],
              ["reinvest", "Reinvest in another asset"],
            ]
          : [
              ["cash", "Cash"],
              ["direct", "In kind"],
              ["reinvest", "Reinvest"],
            ],
        segments = (label, items, value, change) =>
          $(
            "div",
            {
              className: "axis101-type axis102-segments",
              role: "group",
              "aria-label": label,
              style: {
                gridTemplateColumns:
                  "repeat(" +
                  (items === methods && reward ? 2 : items.length) +
                  ",minmax(0,1fr))",
              },
            },
            ...items.map(([k, title]) =>
              $(
                "button",
                {
                  type: "button",
                  key: k,
                  "aria-pressed": k === value,
                  onClick: () => {
                    if (k !== value) change(k);
                  },
                },
                title,
              ),
            ),
          );
      if (!kinds.length)
        return deck(
          sub(
            "Enable interest, investments or lending on an account to record earnings.",
          ),
          button(
            "View accounts",
            () => {
              app.close();
              app.go("accounts");
            },
            "secondary",
          ),
        );
      if (reward && !event && !vaults.length)
        return $(
          "div",
          { className: "stack" },
          segments("Earnings type", kinds, z.kind, (v) =>
            this.setState({ kind: v, source: "", method: "cash" }),
          ),
          catalogBody40(app, true),
        );
      return $(
        "form",
        {
          className:
            "axis100-entry axis101-entry axis102-earnings" +
            (z.kind === "lending" ? " lending332" : ""),
          onSubmit: async (e) => {
            e.preventDefault();
            if (app.saving) return;
            try {
              const base = event
                  ? deleteTransactionRecords(
                      s,
                      v106EventRows(s, event).map((t) => t.id),
                    )
                  : s,
                previous = event
                  ? v106EventRows(s, event).find(
                      (t) => t.earningsEventRole === "acquisition",
                    )
                  : null,
                eventId = event || "earnings:" + id(),
                result = reward
                  ? reward332(base, z, eventId, previous)
                  : v106Event(base, z, eventId, previous);
              if (
                !confirm(
                  (event
                    ? "Replace this linked earnings event?"
                    : "Save this earnings event?") +
                    "\n\nIncome " +
                    usd(result.amount) +
                    (result.records.length > 1
                      ? " · " + result.records.length + " linked records"
                      : "") +
                    (lend
                      ? "\nReinvest full amount in USDC Lending at " +
                        parent.name +
                        (z.shares ? "" : " · estimated shares")
                      : "") +
                    (re ? "\nCash retained: " + usd(result.leftover) : "") +
                    "\nNo separate manual entry is needed.",
                )
              )
                return;
              if (app.state.data !== s)
                throw Error("Ledger changed. Reopen the form.");
              await app.save(result.next);
              app.structuralUndo = { before: s, after: app.state.data };
              app.close();
              app.notify("Earnings event saved. Undo available.");
            } catch (err) {
              app.notify(err.message);
            }
          },
        },
        segments("Earnings type", kinds, z.kind, (v) =>
          this.setState({
            kind: v,
            source: "",
            sourceAsset: "",
            ...(z.kind === "lending" || v === "lending"
              ? {
                  ...clearUnits,
                  external34: false,
                  vault34: null,
                  method: "cash",
                  target: "",
                  targetAsset: "",
                  destination: "",
                  rewardSource: "claim",
                }
              : {}),
            ...(v === "lending" ? defaults183(s) : {}),
          }),
        ),
        reward &&
          !event &&
          products40(s).length > 0 &&
          button(
            "Other lending products",
            () => app.setState({ modal: { kind: "catalog40", reward: true } }),
            "secondary",
          ),
        $(
          "div",
          { className: "axis100-amount" },
          direct
            ? $(
                "div",
                { className: "axis102-computed-amount" },
                $("small", null, "Receipt value · USD"),
                $("strong", null, usd(amt || 0)),
              )
            : amountField(z.amount, (e) => set("amount", e.target.value), {
                step: z.kind === "lending" ? "any" : 0.01,
              }),
        ),
        $(
          "div",
          { className: "axis102-method" },
          $("small", null, "Receiving method"),
          segments(
            "Receiving method",
            methods,
            lend ? "vault" : z.method,
            changeMethod,
          ),
        ),
        z.kind === "lending" &&
          axis101FieldRow(
            "tag",
            $(
              "label",
              { className: "field" },
              $("span", null, "Reward source"),
              $(
                "select",
                {
                  name: "rewardSource",
                  value: z.rewardSource ?? "claim",
                  onChange: (e) =>
                    this.setState({
                      rewardSource: e.target.value,
                      ...(direct &&
                      !z.targetAsset &&
                      e.target.value === "morpho"
                        ? { targetAsset: "MORPHO" }
                        : {}),
                    }),
                },
                event &&
                  !["claim", "payout", "morpho"].includes(z.rewardSource) &&
                  $(
                    "option",
                    { value: z.rewardSource },
                    "Original classification",
                  ),
                $("option", { value: "claim" }, "USDC claim"),
                $("option", { value: "payout" }, "Coinbase One payout"),
                $("option", { value: "morpho" }, "MORPHO · USD at receipt"),
              ),
            ),
          ),
        ...(reward
          ? rewardFields
          : [
              z.external34 &&
                sub(
                  "Original posting accounts retained for this linked reward.",
                ),
              axis101FieldRow(
                "wallet",
                group(
                  "Source of earnings",
                  "source",
                  v106SourceGroups(s, z.kind),
                ),
              ),
              z.kind === "lending"
                ? $(
                    "p",
                    { className: "fine" },
                    "Earnings attributed to the lending vault, not the reward token.",
                  )
                : axis101FieldRow(
                    "tag",
                    axis62SourceAssetField(
                      s,
                      z.source,
                      z.kind,
                      z.sourceAsset,
                      (v) =>
                        this.setState({
                          sourceAsset: v,
                          ...(!z.targetAsset || z.targetAsset === z.sourceAsset
                            ? { targetAsset: v }
                            : {}),
                        }),
                    ),
                  ),
              !direct &&
                !lend &&
                axis101FieldRow(
                  "wallet",
                  group(
                    "Receiving cash account",
                    "destination",
                    v105AccountGroups(
                      s,
                      event ? [z.destination] : [],
                      "funding",
                    ),
                  ),
                ),
              (direct || re) &&
                axis101FieldRow(
                  "wallet",
                  group(
                    "Receiving investment account",
                    "target",
                    v105AccountGroups(s, [], "investment"),
                  ),
                ),
              (direct || re) &&
                axis101FieldRow(
                  "tag",
                  $(
                    "label",
                    { className: "field", key: "targetAsset" },
                    $(
                      "span",
                      null,
                      "Asset " + (direct ? "received" : "purchased"),
                    ),
                    $(
                      "select",
                      {
                        name: "targetAsset",
                        required: true,
                        value: axis81TargetAssets(s, z.target).includes(
                          z.targetAsset,
                        )
                          ? z.targetAsset
                          : "",
                        onChange: (e) => set("targetAsset", e.target.value),
                      },
                      $(
                        "option",
                        { value: "" },
                        !z.target
                          ? "Select receiving account first"
                          : axis81TargetAssets(s, z.target).length
                            ? "Select recorded asset…"
                            : "No recorded assets · use Buy first",
                      ),
                      ...axis81TargetAssets(s, z.target).map((v) =>
                        $("option", { key: v, value: v }, v),
                      ),
                    ),
                  ),
                ),
            ]),
        axis101FieldRow("calendar", input("Earnings date", "date", "date")),
        direct && input("Units received", "units", "number"),
        direct && input("USD value per unit at receipt", "unitPrice", "number"),
        re && input("Purchase date", "purchaseDate", "date"),
        re && input("Units purchased", "buyUnits", "number"),
        re && input("Purchase price per unit ($)", "buyPrice", "number"),
        re && input("Trading fee ($)", "fee", "number"),
        $(
          "details",
          null,
          $("summary", null, "Additional details"),
          input("Description (optional)", "note", "text", false),
          $(
            "p",
            { className: "fine" },
            "AXIS creates the income, any funding transfer, and the acquisition together. For in-kind receipts, use the actual fair value at receipt; trade fees are included in cost basis.",
          ),
        ),
        re &&
          $(
            "div",
            { className: "axis102-receipt-summary" },
            $("small", null, "Cash retained after purchase"),
            $("b", null, usd(money(amt - cost) || 0)),
          ),
        $(
          "div",
          { className: "form-actions axis100-save axis101-save" },
          button("Cancel", () => app.close()),
          $(
            "button",
            { className: "btn primary", type: "submit", disabled: app.saving },
            app.saving
              ? "Saving…"
              : "Save earnings" + (amt > 0 ? " · " + usd(amt) : ""),
          ),
        ),
      );
    }
  }
  class V106AttributionEditor extends R.Component {
    constructor(p) {
      super(p);
      const t = p.t;
      this.state = {
        kind:
          t.earningsKind ||
          v107EarningKind(v90Activity(p.s, t).subcategory) ||
          "staking",
        source: t.earningsSourceAccount || "",
        symbol: t.earningsSourceAsset || "",
      };
    }
    render() {
      const { app, s, t } = this.props,
        z = this.state;
      return $(
        "form",
        {
          className: "stack",
          onSubmit: async (e) => {
            e.preventDefault();
            if (app.saving) return;
            try {
              const source = z.source,
                kind = z.kind,
                sym = z.symbol.trim().toUpperCase(),
                a = v90Activity(s, t);
              if (
                !v106CanAttribute(s, t) ||
                !v106SourceGroups(s, kind, [
                  v102Parent(t.earningsSourceAccount),
                ]).some((g) => g[1].some((o) => o.value === source))
              )
                throw Error("Select a valid earnings source.");
              if (
                (a.subcategory === "Dividends" && kind !== "dividend") ||
                (a.subcategory === "Interest" &&
                  kind !== "interest" &&
                  kind !== "lending") ||
                (a.subcategory === "Rewards" &&
                  !["staking", "lending"].includes(kind)) ||
                (v107EarningKind(a.subcategory) &&
                  v107EarningKind(a.subcategory) !== kind)
              )
                throw Error(
                  "Earnings type must match the existing classification.",
                );
              if (["dividend", "staking"].includes(kind) && !sym)
                throw Error("Select the source asset.");
              if (
                kind !== "lending" &&
                sym &&
                !axis62EarningAssets(s, source).includes(sym)
              )
                throw Error(
                  "Select a recorded asset belonging to the source account.",
                );
              if (sym.length > 100) throw Error("Asset symbol is too long.");
              const obj = {
                ...t,
                earningsKind: kind,
                earningsSourceAccount: source,
                earningsAttribution: "explicit",
              };
              delete obj.earningsSourceAsset;
              if (kind === "lending" || sym)
                obj.earningsSourceAsset =
                  kind === "lending" ? lendingSymbol : sym;
              const next = {
                ...s,
                transactions: s.transactions.map((x) =>
                  x.id === t.id ? obj : x,
                ),
              };
              if (app.state.data !== s)
                throw Error("Ledger changed. Reopen this activity.");
              await app.save(next);
              app.structuralUndo = { before: s, after: app.state.data };
              app.close();
              app.notify(
                "Earnings source updated; no new transactions created.",
              );
            } catch (err) {
              app.notify(err.message);
            }
          },
        },
        $(
          "p",
          { className: "fine" },
          "Correct the earnings source only. This does not create a payment, acquisition or transfer.",
        ),
        $(
          "label",
          { className: "field" },
          $("span", null, "Earnings type"),
          $(
            "select",
            {
              value: z.kind,
              onChange: (e) =>
                this.setState({ kind: e.target.value, source: "", symbol: "" }),
            },
            ...["dividend", "staking", "lending", "interest"].map((v) =>
              $("option", { key: v, value: v }, v),
            ),
          ),
        ),
        v105GroupedSelect(
          "Source account",
          "source",
          z.source,
          v106SourceGroups(s, z.kind, [v102Parent(t.earningsSourceAccount)]),
          (v) => this.setState({ source: v, symbol: "" }),
          "Select account…",
        ),
        z.kind !== "lending" &&
          axis62SourceAssetField(s, z.source, z.kind, z.symbol, (v) =>
            this.setState({ symbol: v }),
          ),
        $(
          "div",
          { className: "form-actions" },
          button("Cancel", () => app.close()),
          $(
            "button",
            { type: "submit", className: "btn primary" },
            "Save source",
          ),
        ),
      );
    }
  }
  class Manage183 extends R.Component {
    constructor(p) {
      super(p);
      this.base = p.s;
      this.names = new Map(p.s.accounts.map((a) => [a.id, a.name]));
      const loans = loanIds(p.s),
        meta = v82MetaIndex(p.s);
      this.items = p.s.transactions
        .filter(
          (t) =>
            t.type !== "price" &&
            !axis87RouteTrade(p.s, t) &&
            !meta.get(t.id)?.v7_0_bookkeeping_allocation,
        )
        .sort(chronological)
        .reverse()
        .map((t) => {
          const a = v90Activity(p.s, t, loans),
            label =
              [a.category, a.subcategory, t.symbol]
                .filter(Boolean)
                .join(" / ") || t.category;
          const shown = axis87Draft(p.s, t),
            route = [shown.account, shown.to]
              .filter(Boolean)
              .map(
                (k) =>
                  this.names.get(k) ||
                  lendingAccounts(p.s).find((x) => x.id === k)?.name ||
                  "",
              )
              .join(" → ");
          return {
            t,
            label,
            route,
            shown,
            search: [t.date, label, t.note, route, t.amount]
              .join(" ")
              .toLowerCase(),
          };
        });
      this.state = {
        ids: [],
        q: "",
        filter: "",
        limit: 40,
        action: "date",
        day: iso(),
        note: "",
        cat: "",
        sub: "",
        dest: "",
        error: "",
      };
    }
    async apply() {
      const { app, s } = this.props,
        z = this.state;
      if (app.saving || this.lock) return;
      try {
        if (app.state.data !== this.base)
          throw Error("Ledger changed. Reopen Manage activity.");
        const rows = selection183(s, z.ids),
          next = batch183(s, z.ids, z);
        const descriptions = {
          date: "Set date to " + z.day + " (keep transfer receipt offsets)",
          note: "Replace description with " + z.note,
          account: "Move to " + this.names.get(z.dest),
          category: z.cat + " / " + z.sub,
          delete: "Delete permanently from activity",
        };
        const list = rows.map(
          (t) =>
            t.date +
            " · " +
            this.names.get(t.account) +
            " · " +
            (t.symbol || t.category) +
            " · " +
            usd(t.amount),
        );
        if (
          !confirm(
            descriptions[z.action] +
              "?\n" +
              z.ids.length +
              " selected · " +
              rows.length +
              " total records including linked entries\n\n" +
              list.slice(0, 10).join("\n") +
              (rows.length > 10 ? "\n+ " + (rows.length - 10) + " more" : ""),
          )
        )
          return;
        this.lock = true;
        await app.save(next);
        app.structuralUndo = { before: s, after: app.state.data };
        app.close();
        app.notify(rows.length + " records updated. Undo available.");
      } catch (e) {
        this.lock = false;
        this.setState({ error: e.message });
      }
    }
    render() {
      const { s } = this.props,
        z = this.state,
        patch = (p) => this.setState({ ...p, error: "" }),
        selected = new Set(z.ids);
      const filtered = this.items.filter(({ t, shown, search }) =>
          z.only
            ? selected.has(t.id)
            : (!z.filter || [shown.account, shown.to].includes(z.filter)) &&
              search.includes(z.q.trim().toLowerCase()),
        ),
        visible = filtered.slice(0, z.limit);
      const first = this.items.find((x) => selected.has(x.t.id)),
        kind = first && v90Activity(s, first.t).type,
        h = v90Hierarchy(s)?.[kind] || {};
      const select = (label, key, options) =>
        $(
          "label",
          { className: "field" },
          label,
          $(
            "select",
            {
              "aria-label": label,
              value: z[key],
              onChange: (e) =>
                patch({
                  [key]: e.target.value,
                  ...(key === "cat" ? { sub: "" } : {}),
                }),
            },
            ...options.map(([value, l]) =>
              $("option", { value, key: value }, l),
            ),
          ),
        );
      const accounts = s.accounts.map((a) => [a.id, a.name]),
        input = (label, key, type) =>
          $(
            "label",
            { className: "field" },
            label,
            $("input", {
              type,
              value: z[key],
              max: type === "date" ? iso() : undefined,
              maxLength: 380,
              onChange: (e) => patch({ [key]: e.target.value }),
            }),
          );
      return $(
        "div",
        { className: "stack manage183" },
        !z.only && input("Search activity", "q", "search"),
        !z.only &&
          select("Account", "filter", [
            ["", "All accounts"],
            ...accounts,
            ...lendingAccounts(s).map((a) => [a.id, a.name]),
          ]),
        $(
          "div",
          { className: "line181" },
          $("strong", null, z.ids.length + " selected"),
          button(
            "Select shown (" + visible.length + ")",
            () =>
              patch({
                ids: [...new Set([...z.ids, ...visible.map((x) => x.t.id)])],
              }),
            "text",
          ),
          button(
            z.only ? "Show all" : "Selected only",
            () => patch({ only: !z.only }),
            "text",
          ),
          button("Clear", () => patch({ ids: [], only: false }), "text"),
        ),
        z.ids.length > 0 &&
          $(
            "div",
            { className: "stack" },
            select("Action", "action", [
              ["date", "Change date"],
              ["note", "Change description"],
              ["category", "Change category"],
              ["account", "Change account"],
              ["delete", "Delete selected"],
            ]),
            z.action === "date" && input("New date", "day", "date"),
            z.action === "note" && input("New description", "note", "text"),
            z.action === "account" &&
              select("Move to", "dest", [
                ["", "Choose account"],
                ...accounts.filter(([k]) =>
                  axis120CashAccount(s.accounts.find((a) => a.id === k)),
                ),
              ]),
            z.action === "category" &&
              select("Category", "cat", [
                ["", "Choose category"],
                ...Object.keys(h).map((c) => [c, c]),
              ]),
            z.action === "category" &&
              select("Subcategory", "sub", [
                ["", "Choose subcategory"],
                ...(h[z.cat] || []).map((c) => [c, c]),
              ]),
            $(
              "small",
              null,
              ["category", "account"].includes(z.action)
                ? "Only ordinary, unlinked income or expenses."
                : "Linked earnings, split purchases and lending transfers move together. Selection persists across filters.",
            ),
            z.error &&
              $("strong", { role: "alert", className: "negative" }, z.error),
            button(
              "Review changes",
              () => this.apply(),
              z.action === "delete" ? "danger" : "primary",
            ),
          ),
        $("small", null, filtered.length + " activities · newest first"),
        ...visible.map(({ t, label, route }) =>
          $(
            "label",
            { key: t.id, className: "pick183" },
            $("input", {
              type: "checkbox",
              checked: selected.has(t.id),
              onChange: (e) =>
                patch({
                  ids: e.target.checked
                    ? [...z.ids, t.id]
                    : z.ids.filter((k) => k !== t.id),
                }),
            }),
            $(
              "span",
              null,
              $("small", null, t.date + " · " + route),
              $("b", null, label),
              $("small", null, t.note),
            ),
            $("b", null, usd(t.amount)),
          ),
        ),
        visible.length < filtered.length &&
          button("Show more", () => patch({ limit: z.limit + 40 })),
      );
    }
  }
  return { Earnings412, V106EarningsEditor, V106AttributionEditor, Manage183 };
};
