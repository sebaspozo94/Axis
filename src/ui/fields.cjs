"use strict";
module.exports = function createFields({
  $,
  Lazy18,
  axis34PriceHeader,
  big181,
  box,
  button,
  categoryGroup,
  categoryList,
  color181,
  deck,
  dot181,
  fmt181,
  fold,
  hero,
  hint18,
  isRecovery,
  money,
  month,
  navIcon,
  nonOperating,
  pair,
  pct,
  proportions181,
  recoveryTarget,
  searchable80,
  sub,
  usd,
  v6Sign,
  v82Hierarchy,
}) {
  function amountField(value, onChange, { step, max, focus = false }) {
    return $(
      "label",
      { className: "field" },
      $("span", null, "Amount · USD"),
      $(
        "span",
        { className: "axis100-amount-input" },
        $("span", { "aria-hidden": true }, "$"),
        $("input", {
          name: "amount",
          "aria-label": "Amount · USD",
          type: "number",
          inputMode: "decimal",
          value,
          onChange,
          autoFocus:
            focus &&
            !value &&
            typeof matchMedia === "function" &&
            matchMedia("(pointer:fine)").matches,
          required: true,
          min: step === "any" ? 0 : 0.01,
          max,
          step,
          placeholder: "0.00",
          autoComplete: "off",
        }),
      ),
    );
  }
  function categorySelectOptions(options, kind, s) {
    if (v82Hierarchy(s)) {
      const optionsFor = (opts) =>
        opts.map((o) =>
          $("option", { key: o.value ?? o, value: o.value ?? o }, o.label ?? o),
        );
      const regular = options.filter(
          (o) =>
            !isRecovery(o.value ?? o) &&
            categoryList(s).find((c) => c.name === (o.value ?? o))?.kind !==
              "review",
        ),
        refund = options.filter((o) => isRecovery(o.value ?? o)),
        review = options.filter(
          (o) =>
            categoryList(s).find((c) => c.name === (o.value ?? o))?.kind ===
            "review",
        );
      return [
        ...optionsFor(regular),
        refund.length &&
          $(
            "optgroup",
            { label: "Reimbursements" },
            ...refund.map((o) =>
              $(
                "option",
                { key: o.value ?? o, value: o.value ?? o },
                recoveryTarget(o.value ?? o) || "Other",
              ),
            ),
          ),
        review.length &&
          $("optgroup", { label: "Accounting" }, ...optionsFor(review)),
      ].filter(Boolean);
    }
    const groups = new Map();
    for (const o of options) {
      const name = o.value ?? o,
        entry = categoryList(s).find((c) => c.name === name);
      let group =
        entry?.kind === "review" || nonOperating.has(name)
          ? "Accounting / review"
          : kind === "income" && isRecovery(name)
            ? "Refunds / reimbursements"
            : categoryGroup(name, kind);
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(o);
    }
    return [...groups].map(([label, opts]) =>
      $(
        "optgroup",
        { key: label, label },
        opts.map((o) =>
          $("option", { key: o.value ?? o, value: o.value ?? o }, o.label ?? o),
        ),
      ),
    );
  }
  function categoryPresentation() {
    try {
      return localStorage.getItem("folio-category-presentation") === "detail"
        ? "detail"
        : "simple";
    } catch {
      return "simple";
    }
  }
  function table(head, rows, emptyText = "No records yet.") {
    return rows.length
      ? $(
          "div",
          { className: "table-scroll" },
          $(
            "table",
            null,
            $(
              "thead",
              null,
              $(
                "tr",
                null,
                head.map((a, i) => $("th", { key: i }, a)),
              ),
            ),
            $(
              "tbody",
              null,
              rows.map((r, i) =>
                $(
                  "tr",
                  { key: i },
                  r.map((c, j) => $("td", { key: j }, c)),
                ),
              ),
            ),
          ),
        )
      : $("p", { className: "empty" }, emptyText);
  }
  function progress(value, max, color) {
    return $(
      "div",
      { className: "progress" },
      $("div", {
        style: {
          width: `${Math.min(100, Math.max(0, (value / max) * 100))}%`,
          background: color || (value > max ? "#ef8e9a" : undefined),
        },
      }),
    );
  }
  function v105GroupedSelect(
    label,
    name,
    value,
    groups,
    change,
    placeholder,
    required = true,
  ) {
    return searchable80(
      $(
        "label",
        { className: "field", key: name },
        $("span", null, label),
        $(
          "select",
          { name, value, required, onChange: (e) => change(e.target.value) },
          $("option", { value: "" }, placeholder),
          ...groups.map(([label, options]) =>
            $(
              "optgroup",
              { key: label, label },
              ...options.map((o) =>
                $("option", { key: o.value, value: o.value }, o.label),
              ),
            ),
          ),
        ),
      ),
      label,
      groups.flatMap((g) => g[1]),
      change,
    );
  }
  function axis101Icon(name) {
    const paths = {
      wallet: ["M4 6h15v14H4z", "M4 6l12-3v3M15 12h5v4h-5z"],
      tag: ["M3 4h8l10 10-7 7L3 10z", "M7 8h.01"],
      calendar: ["M4 5h16v16H4z", "M8 3v4M16 3v4M4 10h16"],
      star: [
        "M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.5l-5.7 3 1.1-6.3L2.8 9.7l6.4-.9z",
      ],
    };
    return $(
      "svg",
      {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.7,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
      },
      ...(paths[name] || paths.tag).map((d, i) => $("path", { d, key: i })),
    );
  }
  function axis101FieldRow(icon, field) {
    return $(
      "div",
      { className: "axis101-field-row" },
      $("span", { className: "axis101-field-icon" }, axis101Icon(icon)),
      field,
    );
  }
  function v103BackIcon() {
    return $(
      "svg",
      {
        width: 24,
        height: 24,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
      },
      $("path", { d: "M15 5l-7 7 7 7" }),
    );
  }
  function input18(label, value, set, props = {}) {
    return $(
      "label",
      { className: "field" },
      $("span", null, label),
      $("input", {
        type: "number",
        min: 0,
        max: 1e9,
        step: 0.01,
        ...props,
        value,
        onChange: (e) => set(e.target.value),
      }),
    );
  }
  function pick18(label, value, options, set) {
    return $(
      "label",
      { className: "field" },
      $("span", null, label),
      $(
        "select",
        { "aria-label": label, value, onChange: (e) => set(e.target.value) },
        ...options.map(([v, t]) => $("option", { value: v, key: v }, t)),
      ),
    );
  }
  function lazy18(title, render) {
    return $(Lazy18, { title, render });
  }
  function growth18(z, h) {
    const label =
      { ytd: "YTD", all: "All", custom: "Range", 365: "1Y" }[z.period] ||
      z.period + "D";
    const start = h?.vals[0],
      change = h?.vals.length ? money(h.vals.at(-1) - start) : null;
    const value = change === null ? "—" : v6Sign(change),
      rate = start > 0 && change !== null ? pct((100 * change) / start) : "—";
    const period =
      {
        ytd: "year to date",
        all: "all time",
        custom: "selected range",
        365: "in 1 year",
      }[z.period] || "in " + z.period + " days";
    return $(
      "div",
      {
        className: "net-change",
        "aria-label": label + " net worth growth " + value + " · " + rate,
      },
      $(
        "div",
        { className: "growth25" },
        $(
          "strong",
          { className: change < 0 ? "negative" : change > 0 ? "positive" : "" },
          $(
            "span",
            { "aria-hidden": true },
            change < 0 ? "↘ " : change > 0 ? "↗ " : "",
          ),
          value,
        ),
        $("span", null, "· " + rate),
      ),
      $("span", { className: "net-period" }, period),
    );
  }
  function top181(app, page, title) {
    const z = app.state,
      info =
        page === "transactions"
          ? "Activity"
          : page === "investments"
            ? "Investments"
            : page === "budget"
              ? "Budget"
              : page === "cashflow"
                ? "Cash flow"
                : title;
    const count = [
      z.activityQuick || z.activityType,
      z.activityCategory,
      z.activitySubcategory,
      z.activityAccount,
      z.activitySearch,
      z.activityInvestment,
      z.activityReview,
      z.activityMin || z.activityMax,
    ].filter(Boolean).length;
    return $(
      "header",
      { className: "top181" },
      $("h1", null, info),
      page === "transactions" &&
        button(
          "Filters" + (count ? " · " + count : ""),
          () => app.setState({ activityFiltersOpen: !z.activityFiltersOpen }),
          "text",
          {
            "aria-label": "Filters",
            "aria-expanded": !!z.activityFiltersOpen,
            "aria-controls": "axis40-activity-filters",
          },
        ),
      page === "budget" &&
        ["quarter", "month"].includes(z.budgetPeriod || "month") &&
        $(
          "label",
          { className: "month181" },
          fmt181((z.selectedMonth || month()) + "-01", {
            month: "long",
            year: "numeric",
          }),
          $("input", {
            "aria-label": "Budget month",
            type: "month",
            max: month(),
            value: z.selectedMonth || month(),
            onChange: (e) =>
              app.setState({ selectedMonth: e.target.value || month() }),
          }),
        ),
      page === "investments" &&
        $("div", { className: "price181" }, axis34PriceHeader(app)),
      button(
        z.panel181 ? "×" : navIcon("more"),
        () => app.setState({ panel181: !z.panel181 }),
        "text",
        {
          "aria-label": "Privacy and owner",
          title: "Privacy and owner",
          "aria-expanded": !!z.panel181,
        },
      ),
    );
  }
  function growth181(app, r, q, m) {
    const change = money(r.end - r.start),
      gainC = r.profit < 0 ? "var(--danger)" : "var(--positive)",
      parts = m?.parts || [];
    const trading = parts
      .filter(([l]) => /trading|Unrealized/.test(l))
      .reduce((n, x) => n + x[1], 0);
    const other = parts.filter(
      ([l, v]) => !/trading|Unrealized/.test(l) && Math.abs(v) > 0.004,
    );
    return deck(
      hero(
        big181(
          "Ending portfolio",
          usd(r.end),
          (r.invalid
            ? "Incomplete valuations · "
            : v6Sign(change) + " since ") +
            fmt181(r.from, { month: "short", day: "numeric", year: "numeric" }),
        ),
        !r.invalid &&
          proportions181([
            [r.net, "var(--accent)"],
            [r.profit, gainC],
          ]),
        pair(dot181("var(--accent)", "Net contributions"), v6Sign(r.net)),
        pair(
          dot181(gainC, "Investment gains"),
          r.invalid ? "—" : v6Sign(r.profit),
          color181(r.profit),
        ),
        (r.net < 0 || r.profit < 0) &&
          sub("Bar lengths compare absolute amounts."),
        r.quality.stale > 0 &&
          sub("Includes carried prices. Review coverage below."),
      ),
      box(
        "What changed?",
        pair("Starting portfolio", usd(r.start)),
        pair("Contributions & inflows", v6Sign(r.contributions)),
        pair("Withdrawals & outflows", v6Sign(-r.withdrawals)),
        m
          ? [
              pair("Market appreciation", v6Sign(trading), color181(trading)),
              ...other.map(([k, v]) => pair(k, v6Sign(v), color181(v))),
            ]
          : hint18("A required valuation or transfer price is missing."),
        pair("Ending portfolio", usd(r.end)),
        fold(
          "Calculation details",
          sub(
            "Market appreciation combines realized trading results and changes in unrealized gains, net of trading fees. Inflows and outflows include transfers across the selected accounts.",
          ),
          ...parts.slice(0, 2).map(([k, v]) => pair(k, v6Sign(v))),
        ),
      ),
    );
  }
  function meter181(value, limit, forecast = value, color = "var(--accent)") {
    const max = Math.max(1, limit, forecast, value);
    return $(
      "div",
      { className: "meter181" },
      $("i", {
        style: {
          background: color,
          width: (100 * Math.max(0, value)) / max + "%",
        },
      }),
      forecast > limit &&
        $("b", { style: { left: (100 * limit) / max + "%" } }),
    );
  }
  return {
    amountField,
    categorySelectOptions,
    categoryPresentation,
    table,
    progress,
    v105GroupedSelect,
    axis101Icon,
    axis101FieldRow,
    v103BackIcon,
    input18,
    pick18,
    lazy18,
    growth18,
    top181,
    growth181,
    meter181,
  };
};
