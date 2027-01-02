"use strict";
module.exports = function createInputs({
  $,
  Find80,
  R,
  axis101Icon,
  axis20Ordered,
  axis80Format,
  axis87RouteTrade,
  axis95TemplateValid,
  button,
  categorySelectOptions,
  displayAccounts,
  field,
  input20,
  loanIds,
  money,
  pair,
  pick20,
  purchaseAssets55,
  purchaseNumbers55,
  repeat54,
  startRepeat54,
  sub,
  targetAssets65,
  txPrimary,
  usd,
  v6Owner,
  v6OwnerMatch,
  v6Row,
  v82SubOptions,
  v82Subcategory,
  v891EditorOptions,
  v89Description,
  v90Activity,
  validPostingDate,
}) {
  class Conditional24 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { value: p.value };
    }
    render() {
      const { label, name, options, match, children } = this.props;
      return $(
        "div",
        { className: "stack" },
        field(label, name, {
          options,
          value: this.state.value,
          required: false,
          onChange: (e) => this.setState({ value: e.target.value }),
        }),
        $("div", { hidden: this.state.value !== match }, children),
      );
    }
  }
  class TargetAsset65 extends R.Component {
    constructor(props) {
      super(props);
      const { s, z, account, symbol } = props;
      const choices = targetAssets65(s, z, account);
      const selected = symbol
        ? choices.some((x) => x.symbol === symbol)
          ? symbol
          : "_new_"
        : choices.some((x) => !x.assigned)
          ? ""
          : "_new_";
      this.state = { selected, ticker: selected === "_new_" ? symbol : "" };
    }
    render() {
      const { s, z, account, symbol } = this.props,
        { selected, ticker } = this.state;
      const choices = targetAssets65(s, z, account),
        manual = selected === "_new_";
      return $(
        "div",
        { className: "stack" },
        $(
          "label",
          { className: "field" },
          $("span", null, "Asset"),
          $(
            "select",
            {
              "aria-label": "Asset",
              name: manual ? undefined : "symbol",
              required: true,
              value: selected,
              onChange: (e) => this.setState({ selected: e.target.value }),
            },
            $("option", { value: "", disabled: true }, "Select an asset"),
            ...choices.map((x) => {
              const taken = x.assigned && x.symbol !== symbol;
              return $(
                "option",
                { value: x.symbol, key: x.symbol, disabled: taken },
                x.symbol + (taken ? " · Target set" : ""),
              );
            }),
            $("option", { value: "_new_" }, "+ Enter another ticker"),
          ),
        ),
        manual &&
          $(
            "label",
            { className: "field" },
            $("span", null, "Ticker"),
            $("input", {
              name: "symbol",
              type: "text",
              autoCapitalize: "characters",
              autoComplete: "off",
              maxLength: 100,
              required: true,
              value: ticker,
              onChange: (e) => this.setState({ ticker: e.target.value }),
            }),
          ),
      );
    }
  }
  class V82CategoryFields extends R.Component {
    constructor(p) {
      super(p);
      const { s, type, initial, reimbursement } = p,
        opts = v891EditorOptions(s, type, initial, reimbursement);
      this.state = {
        cat: opts.includes(initial.category) ? initial.category : opts[0] || "",
        sub: v82Subcategory(s, initial),
      };
    }
    render() {
      const { s, type, initial, reimbursement } = this.props,
        { cat, sub } = this.state,
        opts = v891EditorOptions(s, type, initial, reimbursement),
        subs = v82SubOptions(s, cat),
        value = subs.length === 1 ? subs[0] : subs.includes(sub) ? sub : "";
      return $(
        "div",
        { className: "stack v82-classification" },
        $(
          "label",
          { className: "field" },
          $("span", null, "Category"),
          $(
            "select",
            {
              name: "category",
              value: cat,
              required: true,
              onChange: (e) => this.setState({ cat: e.target.value, sub: "" }),
            },
            categorySelectOptions(opts, type, s),
          ),
        ),
        subs.length === 1
          ? $("input", { type: "hidden", name: "subcategory", value })
          : subs.length > 1
            ? $(
                "label",
                { className: "field" },
                $("span", null, "Subcategory"),
                $(
                  "select",
                  {
                    name: "subcategory",
                    value,
                    onChange: (e) => this.setState({ sub: e.target.value }),
                  },
                  $("option", { value: "" }, "Unspecified"),
                  ...subs.map((x) => $("option", { key: x, value: x }, x)),
                ),
              )
            : null,
      );
    }
  }
  class Axis95Templates extends R.Component {
    constructor(p) {
      super(p);
      this.state = { rows: [], name: "", busy: false, error: "" };
    }
    componentDidMount() {
      this.live = true;
      this.refresh();
    }
    componentWillUnmount() {
      this.live = false;
    }
    async refresh() {
      try {
        const rows = await window.FolioVault.transactionTemplates();
        if (this.live) this.setState({ rows });
      } catch (e) {
        if (this.live)
          this.setState({
            error: "Saved templates unavailable on this device.",
          });
      }
    }
    async change(kind, name) {
      if (this.state.busy) return;
      this.setState({ busy: true, error: "" });
      try {
        const rows = await window.FolioVault.changeTransactionTemplates({
          kind,
          name,
          pin: this.state.pin,
          template: this.props.current,
        });
        if (this.live) this.setState({ rows, name: "", busy: false });
      } catch (e) {
        if (this.live) this.setState({ busy: false, error: e.message });
      }
    }
    render() {
      const { s, z, current, apply, draftAccount } = this.props,
        { rows, name, busy, error } = this.state,
        usable = (r) => axis95TemplateValid(s, z, r, draftAccount),
        names = new Map(displayAccounts(s).map((a) => [a.id, a.name])),
        ready = axis95TemplateValid(
          s,
          z,
          { ...current, name: name.trim() || "Template" },
          draftAccount,
        );
      return [
        rows.some((r) => r.favoriteAmount && usable(r)) &&
          $(
            "div",
            { className: "recent26" },
            ...rows
              .filter((r) => r.favoriteAmount && usable(r))
              .map((r) =>
                button(
                  "★ " + r.name + " · " + usd(+r.favoriteAmount),
                  () => apply(r),
                  "secondary",
                  { key: r.name },
                ),
              ),
          ),
        $(
          "details",
          { className: "axis95-recent axis101-favorites" },
          $(
            "summary",
            null,
            $("span", { className: "axis101-star" }, axis101Icon("star")),
            "Favorites & templates" + (rows.length ? " · " + rows.length : ""),
          ),
          $(
            "p",
            { className: "fine" },
            "Encrypted on this device. A pinned amount remains editable.",
          ),
          $(
            "label",
            { className: "fine" },
            $("input", {
              type: "checkbox",
              checked: !!this.state.pin,
              onChange: (e) => this.setState({ pin: e.target.checked }),
            }),
            " Pin with amount",
          ),
          ...rows
            .filter((r) => usable(r) || !v6Owner(z))
            .map((r) =>
              $(
                "div",
                { className: "page-actions axis95-template-row", key: r.name },
                $(
                  "button",
                  {
                    type: "button",
                    className: "axis101-template-choice",
                    disabled: busy || !usable(r),
                    "aria-label":
                      r.name +
                      " · " +
                      (names.get(r.account) || "Unavailable") +
                      (r.to ? " → " + (names.get(r.to) || "Unavailable") : ""),
                    onClick: () => apply(r),
                  },
                  $(
                    "span",
                    { className: "axis101-field-icon" },
                    axis101Icon(r.to ? "wallet" : "tag"),
                  ),
                  $(
                    "span",
                    { className: "axis101-template-text" },
                    $("b", null, r.name),
                    $(
                      "small",
                      null,
                      (names.get(r.account) || "Unavailable") +
                        (r.to
                          ? " → " + (names.get(r.to) || "Unavailable")
                          : " · " + r.type),
                    ),
                  ),
                  $("span", { "aria-hidden": true }, "›"),
                ),
                button(
                  "Remove",
                  () => {
                    if (
                      confirm(
                        "Remove template " +
                          r.name +
                          "? No transactions change.",
                      )
                    )
                      this.change("remove", r.name);
                  },
                  "text",
                  { "aria-label": "Remove template " + r.name, disabled: busy },
                ),
              ),
            ),
          !rows.some(usable) &&
            $("small", null, "No available templates for this scope."),
          $(
            "label",
            { className: "field" },
            $("span", null, "Template name"),
            $("input", {
              value: name,
              maxLength: 40,
              onChange: (e) => this.setState({ name: e.target.value }),
            }),
          ),
          button(
            "Save current setup",
            () => {
              if (
                rows.some((r) => r.name === name.trim()) &&
                !confirm("Replace this template?")
              )
                return;
              this.change("save", name);
            },
            "secondary",
            {
              disabled:
                busy ||
                !ready ||
                !name.trim() ||
                (this.state.pin && !(+current.favoriteAmount > 0)),
            },
          ),
          error && $("p", { className: "negative", role: "alert" }, error),
        ),
      ];
    }
  }
  class Sale67 extends R.Component {
    constructor(p) {
      super(p);
      this.state = {
        derive: "net",
        units: p.x.units ?? "",
        price: p.x.price ?? "",
        fee: p.x.fee ?? "",
        net: "",
      };
    }
    render() {
      const z = this.state,
        v = { ...z },
        fee = +z.fee || 0;
      if (z.derive === "units")
        v.units =
          +z.price > 0 && z.net !== "" ? money(+z.net + fee) / +z.price : "";
      if (z.derive === "price")
        v.price =
          +z.units > 0 && z.net !== "" ? money(+z.net + fee) / +z.units : "";
      if (z.derive === "net")
        v.net =
          +z.price > 0 && +z.units > 0
            ? money(money(+z.units * +z.price) - fee)
            : "";
      const field = (k, label) =>
        input20(
          label,
          "number",
          v[k],
          (value) => this.setState({ [k]: value }),
          {
            name: k,
            step: k === "fee" || k === "net" ? 0.01 : "any",
            min: k === "fee" || k === "net" ? 0 : 1e-12,
            max: 1e12,
            required: k !== "fee",
            readOnly: k === z.derive,
            inputMode: "decimal",
          },
        );
      return $(
        "div",
        { className: "purchase55" },
        pick20(
          "Calculate",
          z.derive,
          [
            ["net", "Net proceeds"],
            ["price", "Price per unit"],
            ["units", "Shares / units"],
          ],
          (derive) => this.setState({ ...v, derive }),
        ),
        field("units", "Shares / units"),
        field("price", "Trade price per unit ($)"),
        field("fee", "Trading fee ($)"),
        field("net", "Net proceeds ($)"),
      );
    }
  }
  class PurchaseAsset55 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { choice: p.original || "", ticker: "" };
    }
    render() {
      const { s, account, date, original } = this.props,
        { choice, ticker } = this.state;
      const { held, others } = purchaseAssets55(s, account, date);
      const ready = !!account && validPostingDate(date),
        recorded =
          original && !held.includes(original) && !others.includes(original);
      const validChoice =
        choice === ":new" ||
        held.includes(choice) ||
        others.includes(choice) ||
        (original && choice === original);
      const fallback = held.length || others.length || recorded ? "" : ":new";
      const selected = ready ? (validChoice ? choice : fallback) : "";
      const group = (label, symbols) =>
        symbols.length > 0 &&
        $(
          "optgroup",
          { label },
          ...symbols.map((v) => $("option", { value: v, key: v }, v)),
        );
      return $(
        "div",
        { className: "asset55" },
        $(
          "label",
          { className: "field" },
          $("span", null, "Asset"),
          $(
            "select",
            {
              name: "symbol",
              value: selected,
              required: true,
              disabled: !ready,
              onChange: (e) => this.setState({ choice: e.target.value }),
            },
            $(
              "option",
              { value: "", disabled: true },
              !account
                ? "Select account first"
                : !ready
                  ? "Choose a valid date"
                  : "Select an asset…",
            ),
            group("Held in this account", held),
            group("Other holdings for this owner", others),
            recorded && group("Original asset", [original]),
            $("option", { value: ":new" }, "+ Add new asset"),
          ),
        ),
        ready &&
          held.length + others.length >= 10 &&
          $(Find80, {
            label: "Assets",
            items: [...held, ...others].map((value) => ({
              label: value,
              value,
            })),
            change: (choice) => this.setState({ choice }),
          }),
        selected === ":new" &&
          $(
            "label",
            { className: "field" },
            $("span", null, "New ticker / asset symbol"),
            $("input", {
              name: "newSymbol",
              value: ticker,
              required: true,
              maxLength: 100,
              placeholder: "e.g. VTI",
              autoCapitalize: "characters",
              autoComplete: "off",
              spellCheck: false,
              onChange: (e) => this.setState({ ticker: e.target.value }),
            }),
          ),
      );
    }
  }
  class Purchase55 extends R.Component {
    constructor(p) {
      super(p);
      const t = p.initial?.type === "buy" ? p.initial : null;
      this.state = {
        buyMode: t?.price ? "price" : "total",
        units: String(t?.units ?? ""),
        price: String(t?.price ?? ""),
        totalPaid: "",
        fee: String(t?.fee ?? ""),
      };
    }
    render() {
      const { s, account, date, initial } = this.props,
        z = this.state,
        total = z.buyMode === "total",
        amountKey = total ? "totalPaid" : "price";
      const original =
        initial?.type === "buy" && initial.account === account
          ? initial.symbol
          : "";
      let trade, problem;
      if (
        z.buyMode === "units"
          ? z.totalPaid !== "" && z.price !== ""
          : z.units !== "" && z[amountKey] !== ""
      ) {
        try {
          trade = purchaseNumbers55(z);
        } catch (e) {
          problem = e.message;
        }
      }
      const toggle = (mode) => {
        if (mode === z.buyMode) return;
        // Preserve the exact entered execution price across a round trip through cash.
        if (mode === "units" || z.buyMode === "units") {
          this.setState({
            buyMode: mode,
            ...(trade
              ? {
                  units: String(trade.units),
                  price: String(trade.price),
                  totalPaid: String(money(trade.amount + trade.fee)),
                }
              : {}),
          });
          return;
        }
        if (total) {
          const same =
            trade &&
            Number(z.price) > 0 &&
            money(trade.units * Number(z.price)) === trade.amount;
          this.setState({
            buyMode: mode,
            price: trade ? String(same ? z.price : trade.price) : "",
          });
        } else
          this.setState({
            buyMode: mode,
            totalPaid: trade ? String(money(trade.amount + trade.fee)) : "",
          });
      };
      const input = (key, label, minimum, step, placeholder) =>
        $(
          "label",
          { key, className: "field" },
          $("span", null, label),
          $("input", {
            type: "number",
            inputMode: "decimal",
            name: key,
            step,
            min: minimum,
            max: 1e12,
            required: key !== "fee",
            placeholder,
            value: z[key],
            onChange: (e) => this.setState({ [key]: e.target.value }),
          }),
        );
      return $(
        "div",
        { className: "purchase55" },
        $(PurchaseAsset55, { key: account, s, account, date, original }),
        $(
          "div",
          {
            className: "axis101-type method55",
            style: { gridTemplateColumns: "repeat(3,minmax(0,1fr))" },
            role: "group",
            "aria-label": "Purchase entry",
          },
          ...[
            ["total", "Total paid"],
            ["price", "Price per share"],
            ["units", "Find units"],
          ].map(([mode, label]) =>
            $(
              "button",
              {
                type: "button",
                key: mode,
                "aria-pressed": mode === z.buyMode,
                onClick: () => toggle(mode),
              },
              label,
            ),
          ),
        ),
        $("input", { type: "hidden", name: "buyMode", value: z.buyMode }),
        $(
          "div",
          { className: "values55" },
          total
            ? input("totalPaid", "Total paid ($)", 0.01, 0.01, "0.00")
            : input("price", "Price per share ($)", 1e-12, "any", "0.00"),
          z.buyMode === "units"
            ? input("totalPaid", "Total paid ($)", 0.01, 0.01, "0.00")
            : input("units", "Shares / units", 1e-12, "any", "0"),
        ),
        input(
          "fee",
          z.buyMode !== "price"
            ? "Fee included in total ($)"
            : "Trading fee ($)",
          0,
          0.01,
          "0.00",
        ),
        $(
          "div",
          {
            className: "preview55",
            role: "status",
            "aria-live": "polite",
            "aria-atomic": true,
          },
          problem
            ? $("span", { className: "negative" }, problem)
            : trade
              ? [
                  z.buyMode === "units" &&
                    pair(
                      "Shares / units",
                      axis80Format({ maximumSignificantDigits: 12 }).format(
                        trade.units,
                      ),
                    ),
                  total &&
                    pair(
                      "Price per share",
                      "$" +
                        axis80Format({ maximumSignificantDigits: 10 }).format(
                          trade.price,
                        ),
                    ),
                  trade.fee > 0 && pair("Trade value", usd(trade.amount)),
                  pair("Cash out", usd(money(trade.amount + trade.fee))),
                ]
              : z.buyMode === "units"
                ? "Enter the total debit and execution price."
                : total
                  ? "Enter the full debit and shares bought. Include any fee in the total."
                  : "Enter the execution price and shares. Any fee is added to the cost.",
        ),
      );
    }
  }
  class RepeatPicker54 extends R.Component {
    constructor(props) {
      super(props);
      this.state = { q: "", limit: 5 };
    }
    render() {
      const { s, app, type, account } = this.props,
        { q, limit } = this.state,
        search = q.trim().toLowerCase();
      const rows = axis20Ordered(s),
        names = new Map(s.accounts.map((a) => [a.id, a.name])),
        out = [],
        ids = loanIds(s);
      for (let i = rows.length - 1; i >= 0 && out.length <= limit; i--) {
        const t = rows[i];
        if (
          t.type === "price" ||
          (account && t.account !== account) ||
          (t.linkedEventId && t.earningsEventRole !== "income") ||
          axis87RouteTrade(s, t)
        )
          continue;
        const a = v90Activity(s, t, ids);
        if (a.type !== type || a.excluded) continue;
        const origin = names.get(t.account) || "",
          dest = names.get(t.to) || "",
          title = v89Description(t) || a.subcategory || a.category;
        const subtitle = [
          t.date,
          origin + (dest ? " → " + dest : ""),
          a.subcategory,
        ]
          .filter(Boolean)
          .join(" · ");
        if (
          ![title, subtitle, a.category, t.symbol, t.amount]
            .join(" ")
            .toLowerCase()
            .includes(search)
        )
          continue;
        const source = s.accounts.find((x) => x.id === t.account);
        if (!v6OwnerMatch(source, app.state) || !repeat54(s, t)) continue;
        out.push(
          v6Row(title, subtitle, txPrimary(t), () => startRepeat54(app, t)),
        );
      }
      return $(
        "div",
        { className: "stack repeat54" },
        sub(
          "Choose a saved " +
            type.toLowerCase() +
            ". You can edit the new entry before saving.",
        ),
        $("input", {
          type: "search",
          "aria-label": "Find previous activity",
          placeholder: "Description, account or amount",
          value: q,
          onChange: (e) => this.setState({ q: e.target.value, limit: 5 }),
          onKeyDown: (e) => {
            if (e.key === "Enter") e.preventDefault();
          },
        }),
        out.slice(0, limit),
        !out.length && sub("No eligible activity of this type."),
        out.length > limit &&
          button(
            "Show more",
            () => this.setState({ limit: limit + 10 }),
            "text",
          ),
      );
    }
  }
  return {
    Conditional24,
    TargetAsset65,
    V82CategoryFields,
    Axis95Templates,
    Sale67,
    PurchaseAsset55,
    Purchase55,
    RepeatPicker54,
  };
};
