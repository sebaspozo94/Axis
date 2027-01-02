"use strict";
module.exports = function createActivity({
  $,
  V90BulkFields,
  activityDefaults,
  activityPosting48,
  activityYears48,
  axis13Scope,
  axis140FindTransaction,
  axis151ActivityCalendar,
  axis151CalendarPanel,
  axis151Month,
  axis21RememberActivityView,
  axis40ActivitySummary,
  axis40FilterCaption,
  axis44Income,
  axis50Color,
  axis83SavedFilters,
  axis85DayHeading,
  axis87Route,
  axis87RouteTrade,
  balanceDot192,
  box,
  button,
  card,
  categoryList,
  chartGroups59,
  chartPeriod59,
  chartRange59,
  color181,
  colors,
  date341,
  dayShift,
  deck,
  deleteTransactionRecords,
  displayAccounts,
  expected74,
  field,
  fmt181,
  fold,
  forecastPayouts83,
  hero,
  info79,
  iso,
  labels,
  lazy18,
  ledger,
  levels59,
  loanAccount,
  loanIds,
  metric,
  money,
  monthGesture22,
  normalizedBudgets,
  pair,
  parentCount59,
  pct,
  pref181,
  range18,
  realAccounts,
  repeat54,
  startRepeat54,
  sub,
  symbolColor,
  tabs181,
  targetKey26,
  targetsFor26,
  tileBox22,
  tileLabel22,
  txPrimary,
  usd,
  v110Chart,
  v111LiabilityColors,
  v6Owner,
  v6Sign,
  v7Line,
  v82SubOptions,
  v83ActivityRows,
  v83DateRange,
  v88Treemap,
  v891ActivityCategories,
  v89AccountLabel,
  v89AccountOptions,
  v89Amount,
  v89Category,
  v89Description,
  v89IsLoan,
  v89LoanFilter,
  v89Subcategory,
  v90Activity,
  v90Hierarchy,
  v90Subs,
  v91MovementValue,
}) {
  function activityChart59(app, s, z, rows, set) {
    const model = chartGroups59(s, z, rows),
      { depth, scope, total, count } = model;
    const palette = [
      "#34678A",
      "#247756",
      "#956134",
      "#A35173",
      "#5A62A1",
      "#2E7981",
      "#A34C42",
      "#675084",
      "#457556",
      "#7079A2",
      "#926248",
      "#536784",
    ];
    const typeColors = {
      Income: "#247756",
      Expense: "#B75349",
      "Other Movement": "#34678A",
    };
    const items = model.items.map((r) => ({
      ...r,
      color:
        depth === 1
          ? typeColors[r.name] || palette[0]
          : symbolColor(r.key, palette),
    }));
    const chosen = items.find((r) => r.key === z.activityChartPick);
    const select = (r) =>
      app.setState({
        activityChartPick: r.key === chosen?.key ? "" : r.key,
        activityChartCount: 20,
      });
    const group = (level, path = []) =>
      app.setState({
        activityChartLevel: level,
        activityChartPath: path,
        activityChartPick: "",
        activityChartCount: 20,
      });
    const level = levels59[depth - 1][0],
      levelName = levels59[depth - 1][1];
    const tiles = v88Treemap(items.filter((r) => r.value > 0));
    const chart = $(
      "div",
      {
        className: "v91-map v110-holdings-map",
        role: "group",
        "aria-label": "Activity " + level + " treemap",
      },
      ...tiles.map((r) => {
        const selected = chosen?.key === r.key,
          label =
            r.path.join(" / ") + " · " + usd(r.value) + " · " + pct(r.share);
        return $(
          "button",
          {
            type: "button",
            key: r.key,
            className:
              "v91-tile v110-holding-tile" +
              (selected ? " v91-active" : chosen ? " v91-dim" : ""),
            "aria-label": label,
            "aria-pressed": selected,
            title: label,
            style: tileBox22(r, r.color),
            onClick: () => select(r),
          },
          tileLabel22(r, r.name, r.share),
        );
      }),
    );
    const invalid =
      chartPeriod59(z) === "custom" &&
      (!z.activityFrom || !z.activityTo || z.activityFrom > z.activityTo);
    return $(
      "section",
      { className: "card activity59" },
      chartRange59(z, set),
      (z.activityAccount ||
        z.activityQuick ||
        z.activityCategory ||
        z.activitySearch ||
        z.activityOwner ||
        v6Owner(z) ||
        z.activityReview ||
        z.activityMin ||
        z.activityMax ||
        z.activityInvestment) &&
        sub(axis40FilterCaption(s, z)),
      invalid
        ? $(
            "p",
            { role: "alert", className: "fine" },
            "Choose both dates, with From on or before To.",
          )
        : deck(
            tabs181("Group activity by", levels59, level, (k) =>
              group(k, scope.slice(0, parentCount59(k))),
            ),
            chartSelectors59(model, group),
            $(
              "div",
              { className: "head59" },
              $(
                "small",
                null,
                "Gross activity · " +
                  count.toLocaleString() +
                  (count === 1 ? " record" : " records"),
              ),
              $("strong", { "data-chart-total": total }, usd(total)),
            ),
            !count
              ? $(
                  "p",
                  { className: "empty" },
                  "No recorded activity matches these dates and filters.",
                )
              : tiles.length
                ? v110Chart(tiles, chart, "TOTAL")
                : sub("These records have no dollar amount."),
            chosen &&
              $(
                "div",
                { className: "picked59" },
                $(
                  "div",
                  { className: "pair181" },
                  $("b", null, chosen.path.join(" › ")),
                  button("Clear", () => select(chosen), "text"),
                ),
                sub(
                  usd(chosen.value) +
                    " · " +
                    pct(chosen.share) +
                    " of gross activity",
                ),
                depth < 3 &&
                  button(
                    depth === 1 ? "View categories" : "View subcategories",
                    () => group(levels59[depth][0], chosen.path),
                    "secondary",
                  ),
                chartRecords59(app, s, chosen),
              ),
            count > 0 &&
              $(
                "div",
                { role: "group", "aria-label": levelName + " breakdown" },
                ...items.map((r) =>
                  $(
                    "button",
                    {
                      type: "button",
                      key: r.key,
                      className: "row59",
                      "aria-pressed": chosen === r,
                      onClick: () => select(r),
                    },
                    $("i", {
                      className: "v91-swatch",
                      style: { background: r.color },
                      "aria-hidden": true,
                    }),
                    $(
                      "span",
                      null,
                      $("b", null, r.name),
                      $(
                        "small",
                        null,
                        [
                          ...r.path.slice(0, -1),
                          r.records.length +
                            (r.records.length === 1 ? " record" : " records"),
                        ].join(" · "),
                      ),
                    ),
                    $(
                      "span",
                      null,
                      $("b", null, usd(r.value)),
                      $("small", null, pct(r.share)),
                    ),
                  ),
                ),
              ),
            sub(
              "Amounts use absolute values. Transfers count once. Reimbursements appear under Other Movement." +
                (model.future ? " Future records are excluded." : ""),
            ),
          ),
    );
  }
  function chartSelectors59({ depth, scope, parents }, group) {
    if (depth === 1) return null;
    const [type = "", category = ""] = scope,
      level = levels59[depth - 1][0];
    const field = (label, value, choices, change) =>
      $(
        "label",
        { className: "field" },
        $("span", null, label),
        $(
          "select",
          {
            value,
            "aria-label": "Chart " + label.toLowerCase(),
            onChange: (e) => change(e.target.value),
          },
          $("option", { value: "" }, "All"),
          ...[...choices]
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b))
            .map((c) => $("option", { key: c, value: c }, c)),
        ),
      );
    return $(
      "div",
      { className: "scope59" },
      field("Type", type, parents.keys(), (next) =>
        group(
          level,
          depth === 3 && parents.get(next).has(category)
            ? [next, category]
            : [next],
        ),
      ),
      depth === 3 &&
        field("Category", category, parents.get(type), (next) =>
          group(level, [type, next]),
        ),
    );
  }
  function chartRecords59(app, s, group) {
    const ids = loanIds(s),
      names = new Map(displayAccounts(s).map((a) => [a.id, a.name])),
      account = app.state.activityAccount || "";
    const label = (t) =>
      [v89Category(s, t, ids), v89Subcategory(s, t, ids)]
        .filter(Boolean)
        .join(" / ");
    const amount = (t) => v89Amount(t, account, ids, s),
      posting = activityPosting48(s, app.state, ids);
    const desc = (t) =>
      [
        date341(posting(t)),
        v89AccountLabel(s, t, account, ids, names),
        v89Description(t),
      ]
        .filter(Boolean)
        .join(" · ");
    const shown = app.state.activityChartCount || 20;
    return $(
      "div",
      { className: "records59", key: group.key },
      lazy18("View records (" + group.records.length + ")", () =>
        deck(
          ...group.records
            .slice(0, shown)
            .map((t) => txRow182(app, s, t, ids, label, amount, desc)),
          group.records.length > shown &&
            button(
              "Show more",
              () => app.setState({ activityChartCount: shown + 20 }),
              "secondary",
            ),
        ),
      ),
    );
  }
  function v91ActivityDistribution(s, z) {
    const loans =
        z.activityQuick === "loan" ||
        (v90Hierarchy(s) &&
          z.activityQuick === "other" &&
          z.activityCategory === "Loans"),
      ids = loanIds(s),
      linked = !!(
        z.activityGroupKind ||
        z.activityBudgetNet ||
        z.activityIncomeDetail
      ),
      scope = linked
        ? z
        : {
            ...z,
            activityCategory: loans && v90Hierarchy(s) ? "Loans" : "",
            activitySubcategory: null,
          },
      rows = v83ActivityRows(s, scope),
      groups = new Map();
    for (const t of rows) {
      const name =
          (loans ? v89Subcategory(s, t, ids) : v89Category(s, t, ids)) ||
          "Uncategorized",
        r = groups.get(name) || { name, value: 0, count: 0 };
      r.value += v91MovementValue(t);
      r.count++;
      groups.set(name, r);
    }
    const items = [...groups.values()]
        .map((r) => ({ ...r, value: money(r.value) }))
        .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name)),
      total = money(items.reduce((a, b) => a + b.value, 0));
    return { items, total, count: rows.length, loans, linked };
  }
  function v91ActivityMap(app, s, z, set) {
    const expanded = !!z.activityMapExpanded;
    const panel = $(
      "button",
      {
        type: "button",
        className: "v91-map-toggle",
        "aria-expanded": expanded,
        "aria-controls": "activity-category-map",
        onClick: () => app.setState({ activityMapExpanded: !expanded }),
      },
      $("span", null, "Category Distribution"),
      $("span", { "aria-hidden": true }, expanded ? "⌄" : "›"),
    );
    if (!expanded)
      return $("section", { className: "card v91-distribution" }, panel);
    const d = v91ActivityDistribution(s, z),
      q = z.activityQuick || "",
      selected = d.loans
        ? z.activitySubcategory || ""
        : z.activityCategory || "",
      palette =
        q === "expense"
          ? v111LiabilityColors
          : q === "income"
            ? colors
            : [
                "#416d8e",
                "#587f9f",
                "#426983",
                "#507789",
                "#657d98",
                "#54748a",
                "#536784",
                "#6b7991",
              ],
      items = d.items.map((r, i) => ({
        ...r,
        color:
          q === "expense" || q === "income"
            ? axis50Color(s, q === "expense" ? "expense" : "income", r.name)
            : palette[i % palette.length],
        share: d.total ? (r.value / d.total) * 100 : 0,
      })),
      tiles = v88Treemap(items.filter((r) => r.value > 0)),
      active = items.find((r) => r.name === selected),
      choose = (name) => {
        const next = selected === name ? "" : name;
        set(
          d.loans
            ? { activityCategory: "Loans", activitySubcategory: next || null }
            : {
                activityCategory: next,
                activitySubcategory: null,
                activityGroupKind: "",
                activityExpenseNet: false,
                activityBudgetNet: false,
                activityIncomeDetail: false,
              },
        );
      },
      clear = () =>
        set(
          d.loans
            ? { activityCategory: "Loans", activitySubcategory: null }
            : {
                activityCategory: "",
                activitySubcategory: null,
                activityGroupKind: "",
                activityExpenseNet: false,
                activityBudgetNet: false,
                activityIncomeDetail: false,
              },
        );
    const amount = active ? active.value : d.total,
      caption =
        q === "income"
          ? "Income"
          : q === "expense"
            ? "Gross expenses"
            : "Movement volume (absolute amounts)";
    return $(
      "section",
      { className: "card v91-distribution" },
      panel,
      $(
        "div",
        { id: "activity-category-map", className: "v91-map-content" },
        $(
          "div",
          { className: "v91-map-summary" },
          $(
            "div",
            null,
            $("small", null, caption),
            $("strong", { "data-map-total": d.total }, usd(amount)),
          ),
          selected && button("Clear selection", clear, "text"),
        ),
        $(
          "p",
          { className: "fine v91-map-context" },
          active
            ? active.name + " · " + pct(active.share) + " of total"
            : selected
              ? selected + " · No matching amount"
              : d.count.toLocaleString() +
                " activities · " +
                (d.loans ? "By loan subcategory" : "By category"),
        ),
        d.linked &&
          $(
            "p",
            { className: "fine" },
            "Linked report scope. Selecting a category returns to ordinary Activity filtering.",
          ),
        tiles.length
          ? v110Chart(
              tiles,
              $(
                "div",
                {
                  className: "v91-map v110-holdings-map",
                  role: "group",
                  "aria-label": "Activity category treemap",
                },
                ...tiles.map((r, i) =>
                  $(
                    "button",
                    {
                      type: "button",
                      key: r.name,
                      className:
                        "v91-tile v110-holding-tile" +
                        (selected && selected !== r.name ? " v91-dim" : "") +
                        (selected === r.name ? " v91-active" : ""),
                      "data-map-category": r.name,
                      "aria-pressed": selected === r.name,
                      "aria-label":
                        "Select " +
                        r.name +
                        " " +
                        usd(r.value) +
                        " " +
                        pct(r.share),
                      title:
                        r.name + " · " + usd(r.value) + " · " + pct(r.share),
                      style: tileBox22(r, pref181(i, r.color)),
                      onClick: () => choose(r.name),
                    },
                    tileLabel22(r, r.name, r.share),
                  ),
                ),
              ),
            )
          : $(
              "p",
              { className: "empty" },
              "No nonzero monetary amounts match these filters.",
            ),
        items.length > 0 &&
          $(
            "div",
            { className: "v91-legend" },
            ...items.map((r) =>
              $(
                "button",
                {
                  type: "button",
                  className: "v91-legend-row",
                  "data-map-legend": r.name,
                  key: r.name,
                  "aria-pressed": selected === r.name,
                  onClick: () => choose(r.name),
                },
                $("i", {
                  className: "v91-swatch",
                  style: { background: r.color },
                  "aria-hidden": true,
                }),
                $("span", { className: "v91-legend-name" }, r.name),
                $("b", null, usd(r.value)),
                $("small", null, pct(r.share)),
                $(
                  "span",
                  { "aria-hidden": true },
                  selected === r.name ? "✓" : "›",
                ),
              ),
            ),
          ),
        $(
          "p",
          { className: "fine" },
          q === "income" || q === "expense"
            ? "Area represents monetary amounts. Tap a category to filter the list."
            : "Absolute activity amounts, not net cash flow. Each ledger record counted once. In All, identically named categories are combined.",
        ),
      ),
    );
  }
  function axis100ActivityIcon(s, t, ids) {
    const a = v90Hierarchy(s)
        ? v90Activity(s, t, ids)
        : {
            type:
              t.type === "expense"
                ? "Expense"
                : t.type === "income"
                  ? "Income"
                  : "Other Movement",
            category: t.category,
          },
      c = String(a.category || "").toLowerCase(),
      paths =
        a.type === "Other Movement"
          ? a.category === "Reimbursements"
            ? ["M9 10l-5 5 5 5", "M4 15h11a5 5 0 000-10h-3"]
            : ["M3 7h17m-5-5 5 5-5 5", "M21 17H4m5-5-5 5 5 5"]
          : a.type === "Income"
            ? ["M12 3v14m-5-5 5 5 5-5", "M4 21h16"]
            : /grocer|household|shopping/.test(c)
              ? ["M3 4h2l3 12h10l3-8H6", "M9 20h.01M18 20h.01"]
              : /home|housing|rent/.test(c)
                ? ["M3 11l9-8 9 8", "M5 10v11h14V10M9 21v-7h6v7"]
                : /travel|transport/.test(c)
                  ? ["M3 16l2-8h14l2 8v4h-3v-2H6v2H3z", "M3 13h18"]
                  : /dining|food|restaurant/.test(c)
                    ? [
                        "M5 3v8m4-8v8M3 7h8m-4 4v10",
                        "M17 3c-3 4-3 7 0 9h3V3m0 9v9",
                      ]
                    : ["M4 6h16v14H4z", "M4 10h16m-11 5h6"];
    return $(
      "span",
      { className: "axis100-tx-icon", "aria-hidden": true },
      $(
        "svg",
        {
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.7,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        },
        ...paths.map((d, i) => $("path", { d, key: i })),
      ),
    );
  }
  function day181(
    app,
    s,
    z,
    data,
    visible,
    amount,
    label,
    desc,
    page,
    pages,
    ids,
  ) {
    const day = data.selected.date;
    return box(
      null,
      axis85DayHeading(app, data),
      app.splitPanel(),
      ...visible.map((t) =>
        $(
          "div",
          { key: t.id, className: "dayentry181" },
          txRow182(app, s, t, ids, label, amount, desc),
          repeat54(s, t) &&
            button("Repeat", () => startRepeat54(app, t), "text", {
              "aria-label":
                "Repeat " + label(t) + " " + amount(t) + " " + desc(t),
            }),
        ),
      ),
      !visible.length && sub("No transactions match these filters."),
      day <= iso() &&
        s.accounts.some((k) => !k.archived && !loanAccount(k)) &&
        $(
          "div",
          { className: "line181" },
          button(
            "Add activity on " + day,
            () =>
              app.open("transactions", null, { type: "expense", date: day }),
            "text",
          ),
        ),
      pages > 1 &&
        $(
          "div",
          { className: "line181" },
          button(
            "Previous",
            () => app.setState({ activityPage: page - 1 }),
            "secondary",
            { disabled: !page },
          ),
          sub(page + 1 + " of " + pages),
          button(
            "Next",
            () => app.setState({ activityPage: page + 1 }),
            "secondary",
            { disabled: page >= pages - 1 },
          ),
        ),
    );
  }
  function repeat181(editor, app, s, x, z, a, op, accounts, valid) {
    const h = v90Hierarchy(s)[a.type] || {},
      file = z.receipt181,
      categories = Object.keys(h).filter(
        (k) =>
          !["Investments", "Loans"].includes(k) ||
          k === x.axisDuplicateClassification.category,
      );
    const fields = (name, k, type, value, change, extra = {}) =>
      $(
        "label",
        { className: "rfield181" },
        name,
        $("input", {
          name: k,
          type,
          value,
          onChange: (e) => change(e.target.value),
          required: true,
          ...extra,
        }),
      );
    const choose = (label, name, value, options, change) =>
      $(
        "label",
        { className: "rfield181" },
        label,
        $(
          "select",
          {
            name,
            value,
            onChange: (e) => change(e.target.value),
            required: true,
          },
          ...options.map(([k, t]) => $("option", { key: k, value: k }, t)),
        ),
      );
    const similar =
      Number(z.amount) === Number(x.amount) &&
      z.account === x.account &&
      z.note === x.note;
    return $(
      "form",
      {
        className: "deck181 repeat181",
        onSubmit: (e) => app.v90SaveTransaction(e, a, op, z.detail, null, file),
      },
      hero(
        $(
          "div",
          { className: "big181" },
          $("span", null, "New " + a.type.toLowerCase()),
          $(
            "label",
            { className: "money181" },
            "$",
            $("input", {
              name: "amount",
              "aria-label": "Amount",
              type: "number",
              step: 0.01,
              min: 0.01,
              inputMode: "decimal",
              value: z.amount,
              required: true,
              onChange: (e) => editor.setState({ amount: e.target.value }),
            }),
          ),
          sub(
            "Copied from " +
              (x.copied181 ? fmt181(x.copied181) : "recent activity") +
              " · " +
              (x.note || a.category),
          ),
        ),
        fields(
          "Date",
          "date",
          "date",
          z.tradeDate,
          (v) => editor.setState({ tradeDate: v }),
          { max: iso() },
        ),
        choose(
          "Account",
          "account",
          z.account,
          accounts.flatMap((g) => g[1].map((o) => [o.value, o.label])),
          (v) => editor.setState({ account: v }),
        ),
        choose(
          "Category",
          "activity_category",
          a.category,
          categories.map((k) => [k, k]),
          (v) =>
            editor.setState({
              category: v,
              subcategory: h[v][0] || "",
              purpose: "",
            }),
        ),
        choose(
          "Subcategory",
          "activity_subcategory",
          a.subcategory,
          (h[a.category] || []).map((k) => [k, k]),
          (v) => editor.setState({ subcategory: v, purpose: "" }),
        ),
        fields(
          "Description",
          "note",
          "text",
          z.note,
          (v) => editor.setState({ note: v }),
          { maxLength: 500, required: false },
        ),
      ),
      box(
        "Check before saving",
        sub(
          similar
            ? "The amount, account and description match the original. Save only if this is a separate transaction."
            : "Review the date and amount. The original will stay unchanged.",
        ),
        button("Save new " + a.type.toLowerCase(), undefined, "primary", {
          type: "submit",
          "aria-label": "Save",
          disabled: !valid || app.saving,
        }),
      ),
      box(
        "Optional details",
        $(
          "label",
          { className: "rfield181" },
          file ? file.name : "Attach receipt",
          $("span", null, file ? "Change" : "＋"),
          $("input", {
            className: "file181",
            type: "file",
            accept: "application/pdf,image/jpeg,image/png",
            onChange: (e) => editor.setState({ receipt181: e.target.files[0] }),
          }),
        ),
        file &&
          button(
            "Remove attachment",
            () => editor.setState({ receipt181: null }),
            "text",
          ),
        sub("JPEG, PNG or PDF up to 2 MB. Encrypted on this device only."),
        a.type === "Expense" &&
          s.classificationMetadata?.spending_purposes?.length > 0 &&
          choose(
            "Spending purpose",
            "spending_purpose",
            z.purpose || "Unspecified",
            s.classificationMetadata.spending_purposes.map((k) => [k, k]),
            (v) => editor.setState({ purpose: v }),
          ),
        fold(
          "Add a note",
          $("textarea", {
            maxLength: 250,
            value: z.memo181 || "",
            onChange: (e) => editor.setState({ memo181: e.target.value }),
            "aria-label": "Optional note",
          }),
          sub("Saved with the description."),
        ),
        z.memo181 &&
          $("input", {
            type: "hidden",
            name: "note",
            value: [z.note, z.memo181].filter(Boolean).join(" · "),
          }),
      ),
      button("Cancel", () => app.close(), "secondary"),
    );
  }
  function txRow182(app, s, t, ids, label, amount, desc) {
    return $(
      "button",
      {
        type: "button",
        className: "v83-tx",
        "aria-label": label(t) + " " + amount(t) + " " + desc(t),
        onClick: () =>
          app.setState({ modal: { kind: "transactionDetail", item: t } }),
      },
      axis100ActivityIcon(s, t, ids),
      $(
        "div",
        { className: "axis100-tx-copy" },
        $(
          "div",
          { className: "v83-tx-top" },
          $("b", { className: "v89-tx-category" }, label(t)),
          $(
            "b",
            {
              className:
                "v89-tx-amount " +
                (amount(t).startsWith("+")
                  ? "positive"
                  : /^[−-]/.test(amount(t))
                    ? "negative"
                    : ""),
            },
            amount(t),
          ),
        ),
        $("small", { className: "v89-tx-description" }, desc(t)),
      ),
    );
  }
  function axis15Calendar(app, p, draft, title, skip, candidates = []) {
    const s = app.state.data,
      z = app.state,
      A = window.AxisAutomation,
      C = window.AxisCashFlow,
      today = iso(),
      monthKey =
        /^\d{4}-(0[1-9]|1[0-2])$/.test(z.cashflowCalendarMonth || "") &&
        z.cashflowCalendarMonth >= "1900-01" &&
        z.cashflowCalendarMonth <= "2200-12"
          ? z.cashflowCalendarMonth
          : today.slice(0, 7),
      cal = A.calendar(monthKey),
      scope = p.eligible
        .filter((a) => !p.account || a.id === p.account)
        .map((a) => a.id),
      known = s.accounts
        .filter((a) => !a.archived && !a.closed)
        .map((a) => a.id),
      events = C.forecast(
        p.schedules,
        {},
        cal.first,
        cal.last,
        scope,
        known,
      ).events,
      byDate = new Map();
    for (const e of events) {
      if (!byDate.has(e.date)) byDate.set(e.date, []);
      byDate.get(e.date).push(e);
    }
    const show = z.calendarEstimates74 !== false;
    const payouts =
      show && cal.last > today && cal.first <= dayShift(today, 365)
        ? forecastPayouts83(s, z, today)
        : [];
    const expected = show
      ? expected74(candidates, payouts, p, cal.first, cal.last, today)
      : [];
    const estimates = new Map();
    for (const e of expected) {
      if (!estimates.has(e.date)) estimates.set(e.date, []);
      estimates.get(e.date).push(e);
    }
    const selected = cal.cells.some(
      (c) => c.inMonth && c.date === z.cashflowCalendarDay,
    )
      ? z.cashflowCalendarDay
      : today.slice(0, 7) === monthKey
        ? today
        : cal.first;
    const pick = (d) =>
        app.setState({
          cashflowCalendarDay: d,
          cashflowCalendarMonth: d.slice(0, 7),
        }),
      move = (n) => {
        const d = new Date(cal.first + "T00:00:00Z");
        d.setUTCMonth(d.getUTCMonth() + n);
        const m = d.toISOString().slice(0, 7);
        if (m >= "1900-01" && m <= "2200-12")
          app.setState({ cashflowCalendarMonth: m, cashflowCalendarDay: "" });
      };
    const eventRow = (e) =>
      $(
        "div",
        { className: "v7-note", key: e.id + e.date },
        v7Line(
          e.name,
          e.delta === 0 ? usd(e.amount) + " · internal" : v6Sign(e.delta),
        ),
        $(
          "small",
          null,
          title(e) +
            " · " +
            (e.frequency === "once" ? "One time" : e.frequency) +
            " · " +
            (e.date <= today ? "Scheduled date, not verified" : "Planned"),
        ),
        $(
          "div",
          { className: "page-actions" },
          button("Edit schedule", () => draft(e), "text"),
          e.date > today && button("Skip occurrence", () => skip(e), "text"),
        ),
      );
    const estimateRow = (e) =>
      $(
        "div",
        {
          className: "v7-note",
          key: JSON.stringify([
            e.date,
            e.account,
            e.name,
            e.kind,
            e.to,
            e.sourceId,
          ]),
        },
        v7Line(
          e.name,
          e.delta === 0 ? usd(e.amount) + " · internal" : v6Sign(e.delta),
        ),
        sub(
          "Estimated · " +
            fmt181(e.date) +
            " · " +
            (e.payout ? e.account : title(e)) +
            (e.payout ? " · May be reinvested" : ""),
        ),
        !e.payout &&
          button(
            "Review & schedule",
            () =>
              draft({
                kind: e.kind,
                account: e.account,
                to: e.to,
                name: e.name,
                amount: e.amount,
                start: e.date,
                frequency: e.frequency,
              }),
            "text",
          ),
      );
    const posts = p.account
      ? new Set(
          p.eligible
            .filter((a) => a.id === p.account)
            .flatMap((a) => [a.id, a.brokerage34].filter(Boolean)),
        )
      : null;
    const recorded = axis44Income(
        s,
        axis13Scope(s, z),
        cal.first,
        cal.last < today ? cal.last : today,
      ).rows.filter(
        (e) =>
          ["dividend", "staking", "lending"].includes(e.kind) &&
          (!posts ||
            posts.has(e.source) ||
            posts.has(axis140FindTransaction(s, e.id)?.account)),
      ),
      dayEvents = byDate.get(selected) || [],
      dayIncome = recorded.filter((e) => e.date === selected),
      upcoming = events.filter((e) => e.date > today);
    const days = new Map(),
      earned = new Set(recorded.map((e) => e.date));
    for (const c of cal.cells)
      if (c.inMonth) {
        const list = byDate.get(c.date) || [];
        days.set(c.date, {
          date: c.date,
          count: list.length,
          net: money(list.reduce((n, e) => n + e.delta, 0)),
          transfer: list.some((e) => e.kind === "transfer"),
          earned: earned.has(c.date),
          estimated: estimates.get(c.date)?.length || 0,
        });
      }
    const jump = (m) =>
      app.setState({ cashflowCalendarMonth: m, cashflowCalendarDay: "" });
    const net = (rows) => money(rows.reduce((n, e) => n + e.delta, 0)),
      sum = (rows) => rows.reduce((n, e) => n + e.amount, 0);
    const incoming = events.filter((e) => e.delta > 0),
      outgoing = events.filter((e) => e.delta < 0);
    return $(
      "section",
      {
        className: "card axis83-calendar-card month22",
        ...monthGesture22(move),
      },
      $("h2", null, "Financial calendar"),
      $(
        "small",
        { className: "fine" },
        p.account
          ? p.eligible.find((a) => a.id === p.account)?.name ||
              "Selected account"
          : "Selected owner · accessible cash accounts",
      ),
      $(
        "label",
        { className: "fine" },
        $("input", {
          type: "checkbox",
          checked: show,
          onChange: (e) =>
            app.setState({ calendarEstimates74: e.target.checked }),
        }),
        " Show estimates · next 365 days",
      ),
      $(
        "div",
        { className: "metrics" },
        metric("PLANNED IN", usd(sum(incoming))),
        metric("PLANNED OUT", usd(sum(outgoing))),
        metric("NET", v6Sign(net(events))),
      ),
      calendar22(
        app,
        { ...cal, monthKey, asOf: today, days },
        selected,
        pick,
        jump,
        move,
        true,
      ),
      show && sub("Hollow dots are estimates, excluded from planned totals."),
      pair(
        fmt181(selected) + " · Planned net",
        v6Sign(days.get(selected).net),
        color181(days.get(selected).net),
      ),
      estimates.has(selected) &&
        pair("Estimated net", v6Sign(net(estimates.get(selected)))),
      info79(
        "Calendar details",
        v7Line("Scheduled on selected day", String(dayEvents.length)),
        expected.length > 0 &&
          pair("Estimated this month", v6Sign(net(expected))),
        sub(
          "Green and red show planned net flow. Blue marks transfers. Gold marks recorded earnings.",
        ),
      ),
      $(
        "div",
        { className: "page-actions schedule22" },
        button(
          "+ One-time event",
          () =>
            draft({
              start: selected > today ? selected : p.from,
              frequency: "once",
              account: p.account || p.eligible[0]?.id || "",
            }),
          "secondary",
          { disabled: selected < today },
        ),
        button(
          "+ Recurring",
          () =>
            draft({
              start: selected > today ? selected : p.from,
              frequency: "monthly",
              account: p.account || p.eligible[0]?.id || "",
            }),
          "text",
          { disabled: selected < today },
        ),
      ),
      ...(estimates.get(selected) || []).map(estimateRow),
      ...dayEvents.map(eventRow),
      ...dayIncome.map((e) =>
        $(
          "div",
          { className: "v7-note", key: e.id },
          v7Line(
            { dividend: "Dividend", staking: "Staking", lending: "Lending" }[
              e.kind
            ] + " · recorded",
            usd(e.amount),
          ),
        ),
      ),
      !dayEvents.length &&
        !dayIncome.length &&
        !estimates.has(selected) &&
        $("p", { className: "fine" }, "No payments."),
      expected.length > 0 &&
        lazy18("Expected this month · " + expected.length, () =>
          deck(...expected.map(estimateRow)),
        ),
      fold(
        "Upcoming this month · " + upcoming.length,
        ...upcoming.map(eventRow),
        !upcoming.length &&
          $(
            "p",
            { className: "fine" },
            "No upcoming confirmed movements this month.",
          ),
      ),
      info79(
        "Scheduling",
        sub(
          "Select a future date to plan a payment. Scheduled payments do not post automatically.",
        ),
      ),
    );
  }
  function calendar22(app, data, day, pick, jump, move, planned) {
    const { days, monthKey, asOf } = data,
      selected = { date: day },
      peak = Math.max(0, ...Array.from(days.values(), (d) => Math.abs(d.net)));
    const key = planned ? "cashJump22" : "activityCalendarJumpOpen",
      jumpOpen = !!app.state[key],
      year = monthKey.slice(0, 4),
      monthNumber = monthKey.slice(5, 7),
      currentYear = Number(asOf.slice(0, 4));
    let minYear = Math.max(1900, Math.min(currentYear - 10, Number(year))),
      maxYear = Math.min(2200, Math.max(currentYear + 1, Number(year)));
    if (jumpOpen)
      for (const t of app.state.data.transactions) {
        const y = Number(t.date?.slice(0, 4));
        if (y >= 1900 && y <= 2200) {
          minYear = Math.min(minYear, y);
          maxYear = Math.max(maxYear, y);
        }
      }
    const jumpField = (label, value, options, onChange) =>
      $(
        "label",
        { className: "field", style: { minWidth: 0, margin: 0 } },
        $("span", null, label),
        $(
          "select",
          {
            "aria-label": label,
            value,
            onChange: (e) => onChange(e.target.value),
          },
          ...options.map(([v, l]) => $("option", { key: v, value: v }, l)),
        ),
      );
    const monthLabel = new Date(data.first + "T12:00:00Z").toLocaleDateString(
      "en-US",
      { month: "long", year: "numeric", timeZone: "UTC" },
    );
    return [
      $(
        "div",
        { className: "page-actions" },
        button("‹", () => move(-1), "secondary", {
          "aria-label": planned ? "Previous month" : "Previous activity month",
        }),
        button(monthLabel, () => app.setState({ [key]: !jumpOpen }), "text", {
          "aria-label": planned
            ? "Jump to schedule month and year"
            : "Jump to activity month and year",
          "aria-expanded": jumpOpen,
        }),
        button("›", () => move(1), "secondary", {
          "aria-label": planned ? "Next month" : "Next activity month",
        }),
        button(
          "Today",
          () =>
            planned
              ? app.setState({
                  cashflowCalendarDay: asOf,
                  cashflowCalendarMonth: asOf.slice(0, 7),
                  cashJump22: false,
                })
              : app.setState({
                  activityYear: asOf.slice(0, 4),
                  activityMonth: asOf.slice(5, 7),
                  activityFrom: "",
                  activityTo: "",
                  activityCalendarDay: asOf,
                  activityPage: 0,
                  activitySelected: [],
                  activityCalendarJumpOpen: false,
                }),
          "text",
        ),
      ),
      jumpOpen &&
        $(
          "div",
          {
            className: "axis84-calendar-jump",
            style: {
              display: "grid",
              gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
              gap: "8px",
              margin: "0 0 8px",
            },
          },
          jumpField(
            "Calendar month",
            monthNumber,
            Array.from({ length: 12 }, (_, i) => [
              String(i + 1).padStart(2, "0"),
              new Date(Date.UTC(2000, i, 1)).toLocaleDateString("en-US", {
                month: "long",
                timeZone: "UTC",
              }),
            ]),
            (m) => jump(year + "-" + m),
          ),
          jumpField(
            "Calendar year",
            year,
            Array.from({ length: maxYear - minYear + 1 }, (_, i) => [
              String(maxYear - i),
              String(maxYear - i),
            ]),
            (y) => jump(y + "-" + monthNumber),
          ),
        ),
      $(
        "div",
        {
          key: monthKey,
          className: "reveal22",
          role: "group",
          "aria-label": planned
            ? "Monthly financial calendar"
            : "Monthly activity calendar",
          style: {
            display: "grid",
            gridTemplateColumns: "repeat(7,minmax(0,1fr))",
            gap: "3px",
          },
        },
        ...["S", "M", "T", "W", "T", "F", "S"].map((d, i) =>
          $(
            "small",
            {
              key: i,
              style: {
                textAlign: "center",
                color: "var(--muted)",
                fontSize: "10px",
              },
            },
            d,
          ),
        ),
        ...data.cells.map((c) => {
          const d = days.get(c.date),
            active = d?.date === selected.date,
            future = !planned && c.date > asOf,
            net = d?.net || 0,
            dot = c.inMonth && !future && balanceDot192(d, peak);
          return $(
            "button",
            {
              type: "button",
              className:
                "axis100-calendar-day" + (!c.inMonth ? " axis101-outside" : ""),
              key: c.date,
              disabled: !c.inMonth || future,
              "aria-label":
                c.date +
                (d
                  ? " · " +
                    d.count +
                    (planned
                      ? " planned movements · net "
                      : " transactions · net ") +
                    usd(net)
                  : "") +
                (d?.estimated ? " · " + d.estimated + " estimated" : ""),
              "aria-pressed": active,
              onClick: () => pick(c.date),
              style: {
                minWidth: 0,
                minHeight: "49px",
                padding: "3px 0",
                borderRadius: "7px",
                border: active
                  ? "2px solid var(--accent)"
                  : "1px solid var(--track)",
                background: active ? "var(--track)" : "transparent",
                color: "inherit",
                opacity: !c.inMonth || future ? 0.28 : 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "3px",
              },
            },
            $(
              "b",
              {
                style: {
                  fontSize: "12px",
                  textDecoration: c.date === asOf ? "underline" : "none",
                },
              },
              String(+c.date.slice(-2)),
            ),
            $(
              "span",
              { className: "balance192", "aria-hidden": true },
              dot && $("i", { className: "bullet181", style: dot }),
              d?.estimated > 0 &&
                $("i", {
                  style: {
                    display: "inline-block",
                    width: 8,
                    height: 8,
                    border: "2px solid var(--accent)",
                    borderRadius: "50%",
                  },
                }),
              d?.transfer &&
                $("i", {
                  className: "earned22",
                  style: { background: "#347cce" },
                }),
              d?.earned && $("i", { className: "earned22" }),
            ),
          );
        }),
      ),
    ];
  }
  return {
    helpers: { v91ActivityDistribution, repeat181, axis15Calendar, calendar22 },
    enumerable: ["transactions", "deleteTransactions"],
    methods: {
      transactions: function () {
        const s = this.state.data,
          original =
            v90Hierarchy(s) && this.state.activityQuick === "loan"
              ? {
                  ...this.state,
                  activityQuick: "other",
                  activityCategory: "Loans",
                }
              : this.state,
          calendar = original.activityView === "calendar",
          charts = original.activityView === "charts",
          monthKey = axis151Month(original),
          z = calendar
            ? {
                ...original,
                activityYear: monthKey.slice(0, 4),
                activityMonth: monthKey.slice(5, 7),
                activityFrom: "",
                activityTo: "",
              }
            : original,
          dayData = calendar ? axis151ActivityCalendar(s, z, monthKey) : null,
          rows = calendar ? dayData.selected.rows : v83ActivityRows(s, z),
          account = z.activityAccount || "",
          ids = loanIds(s),
          names = new Map(displayAccounts(s).map((a) => [a.id, a.name])),
          cat = z.activityCategory || "",
          quick = z.activityQuick || "",
          year =
            z.activityYear || z.activityFrom?.slice(0, 4) || iso().slice(0, 4),
          mo =
            z.activityMonth ??
            (z.activityFrom && z.activityTo
              ? z.activityFrom.slice(0, 7) === z.activityTo.slice(0, 7)
                ? z.activityFrom.slice(5, 7)
                : "all"
              : iso().slice(5, 7)),
          years = [
            ...new Set([
              iso().slice(0, 4),
              ...(calendar ? [monthKey.slice(0, 4)] : []),
              ...activityYears48(s),
            ]),
          ]
            .sort()
            .reverse(),
          categories = [
            ...new Set([
              ...v891ActivityCategories(s, quick, ids),
              ...(!quick && cat ? [cat] : []),
            ]),
          ].sort(),
          subs =
            v90Hierarchy(s) && !z.activityBudgetNet && !z.activityIncomeDetail
              ? v90Subs(s, quick, cat)
              : cat === "Loans"
                ? [
                    ...new Set(
                      s.transactions
                        .filter((t) => v89IsLoan(t, ids))
                        .map((t) => v89Subcategory(s, t, ids)),
                    ),
                  ].sort()
                : cat
                  ? v82SubOptions(s, cat)
                  : [],
          size = 60,
          pages = Math.max(1, Math.ceil(rows.length / size)),
          page = Math.min(z.activityPage || 0, pages - 1),
          visible = rows.slice(page * size, (page + 1) * size),
          set = (extra) =>
            this.setState({
              ...(charts
                ? {
                    activityChartPick: "",
                    activityChartCount: 20,
                    ...(!extra.activityChartPeriod
                      ? { activityChartPath: [] }
                      : {}),
                  }
                : {}),
              ...(!extra.activityChartPeriod &&
              [
                "activityYear",
                "activityMonth",
                "activityFrom",
                "activityTo",
              ].some((k) => k in extra)
                ? { activityChartPeriod: "" }
                : {}),
              ...(z !== this.state
                ? {
                    activityQuick: z.activityQuick,
                    activityCategory: z.activityCategory,
                  }
                : {}),
              ...extra,
              activityPage: 0,
              activitySelected: [],
              ...(calendar &&
              ("activityYear" in extra ||
                "activityMonth" in extra ||
                "activityFrom" in extra ||
                "activityTo" in extra)
                ? { activityCalendarDay: "" }
                : {}),
            }),
          sel = (label, value, options, onChange) =>
            $(
              "label",
              { className: "field" },
              $("span", null, label),
              $(
                "select",
                {
                  "aria-label": label,
                  value,
                  onChange: (e) => onChange(e.target.value),
                },
                ...options.map((o) =>
                  $("option", { key: o.value, value: o.value }, o.label),
                ),
              ),
            ),
          all = (xs, label = "All") => [{ value: "", label }, ...xs],
          opt = (x) => ({ value: x, label: x }),
          label = (t) => {
            const c = v89Category(s, t, ids),
              sub = v89Subcategory(s, t, ids);
            return [
              (c || labels[t.type] || "Transaction").replace(
                /^Refund \/ reimbursement · /,
                "Reimbursement / ",
              ),
              sub,
            ]
              .filter(Boolean)
              .join(" / ");
          },
          amount = (t) => v89Amount(t, account, ids, s),
          desc = (t) =>
            [v89AccountLabel(s, t, account, ids, names), v89Description(t)]
              .filter(Boolean)
              .join(" / "),
          posting = activityPosting48(s, z, ids),
          selected = new Set(z.activitySelected || []),
          u = this.structuralUndo;
        return $(
          "div",
          {
            className:
              "stack v83-activity axis83-activity" +
              (calendar ? " axis83-calendar" : ""),
          },
          $(
            "div",
            { className: "axis150-primary-filters" },
            sel(
              "Type",
              quick || z.activityType || "",
              all(
                v90Hierarchy(s)
                  ? [
                      { value: "income", label: "Income" },
                      { value: "expense", label: "Expense" },
                      { value: "other", label: "Other Movement" },
                    ]
                  : [
                      { value: "income", label: "Income" },
                      { value: "expense", label: "Expense" },
                      { value: "refund", label: "Reimbursement" },
                      { value: "loan", label: "Loans" },
                    ],
              ),
              (v) =>
                set({
                  activityQuick: v,
                  activityType: "",
                  activityAccount:
                    account === v89LoanFilter && v !== "loan" ? "" : account,
                  activityCategory: v === "loan" ? "Loans" : "",
                  activitySubcategory: null,
                  activityGroupKind: "",
                  activityExpenseNet: false,
                  activityBudgetNet: false,
                  activityIncomeDetail: false,
                }),
            ),
            $(
              "div",
              { className: "v83-date" },
              sel("Category", cat, all(categories.map(opt), "All"), (v) =>
                set({
                  activityCategory: v,
                  activitySubcategory: null,
                  activityGroupKind: "",
                  activityExpenseNet: false,
                  activityBudgetNet: false,
                  activityIncomeDetail: false,
                }),
              ),
              sel(
                "Subcategory",
                z.activitySubcategory == null ? "__all" : z.activitySubcategory,
                [
                  { value: "__all", label: "All" },
                  ...(!v90Hierarchy(s)
                    ? [{ value: "", label: "Unspecified" }]
                    : []),
                  ...subs.map(opt),
                ],
                (v) => set({ activitySubcategory: v === "__all" ? null : v }),
              ),
            ),
          ),
          tabs181(
            "Activity view",
            [
              ["calendar", "Calendar"],
              ["list", "List"],
              ["charts", "Charts"],
            ],
            calendar ? "calendar" : charts ? "charts" : "list",
            (view) => {
              axis21RememberActivityView(view);
              if (view === "calendar") {
                set({
                  activityView: view,
                  restore18: calendar
                    ? original.restore18
                    : range18(original, monthKey),
                  activityFiltersOpen: false,
                  activityYear: monthKey.slice(0, 4),
                  activityMonth: monthKey.slice(5, 7),
                  activityFrom: "",
                  activityTo: "",
                  activityCalendarDay: "",
                  activityBulk: false,
                });
                return;
              }
              const range =
                calendar && original.restore18?.key === monthKey
                  ? original.restore18.range
                  : calendar
                    ? {
                        activityYear: monthKey.slice(0, 4),
                        activityMonth: monthKey.slice(5, 7),
                        activityFrom: "",
                        activityTo: "",
                      }
                    : {};
              set({
                activityView: view,
                restore18: null,
                activityFiltersOpen: false,
                activityBulk: false,
                ...range,
              });
            },
          ),
          z.page !== "transactions" &&
            button(
              "Filters",
              () =>
                this.setState({ activityFiltersOpen: !z.activityFiltersOpen }),
              "text",
            ),
          $(
            "div",
            {
              id: "axis40-activity-filters",
              hidden: !z.activityFiltersOpen,
              className: "card axis40-filter-body axis83-filter-body",
            },
            $(
              "label",
              { className: "field axis40-search" },
              $("span", null, "Search activity"),
              $("input", {
                type: "search",
                "aria-label": "Search activity",
                placeholder: "Description, account or amount",
                value: z.activitySearch || "",
                onChange: (e) => set({ activitySearch: e.target.value }),
              }),
            ),
            $(
              "div",
              { className: "axis40-filter-body" },
              !charts &&
                $(
                  "div",
                  { className: "v83-date" },
                  sel(
                    "Month",
                    year === "all" && !z.activityAccountDrill ? "all" : mo,
                    [
                      ...(calendar ? [] : [{ value: "all", label: "All" }]),
                      ...Array.from({ length: 12 }, (_, i) => ({
                        value: String(i + 1).padStart(2, "0"),
                        label: new Intl.DateTimeFormat("en-US", {
                          month: "long",
                          timeZone: "UTC",
                        }).format(new Date(Date.UTC(2020, i, 1))),
                      })),
                    ],
                    (v) =>
                      set({
                        activityMonth: v,
                        activityYear:
                          year === "all" && !z.activityAccountDrill
                            ? iso().slice(0, 4)
                            : year,
                        activityFrom: "",
                        activityTo: "",
                      }),
                  ),
                  sel(
                    "Year",
                    year,
                    [
                      ...(calendar
                        ? []
                        : [{ value: "all", label: "All years" }]),
                      ...years.map(opt),
                    ],
                    (v) =>
                      set({
                        activityYear: v,
                        activityMonth:
                          v === "all" && !z.activityAccountDrill ? "all" : mo,
                        activityFrom: "",
                        activityTo: "",
                      }),
                  ),
                ),
              sel(
                "Account",
                ids.has(account) ? v89LoanFilter : account,
                all(v89AccountOptions(s, z), "All accounts"),
                (v) =>
                  set({
                    activityAccount: v,
                    ...(v === v89LoanFilter
                      ? {
                          activityQuick: v90Hierarchy(s) ? "other" : "loan",
                          activityCategory: "Loans",
                          activitySubcategory: null,
                        }
                      : {}),
                  }),
              ),
            ),
            !charts &&
              z.activityMonth == null &&
              z.activityYear == null &&
              (z.activityFrom || z.activityTo) &&
              $(
                "p",
                { className: "fine" },
                "Linked period: " +
                  (z.activityFrom || "Beginning") +
                  " – " +
                  (z.activityTo || "Today"),
              ),
            $(
              "div",
              { className: "page-actions" },
              button(
                "Clear filters",
                () =>
                  this.setState({
                    ...activityDefaults,
                    restore18: null,
                    ...(calendar
                      ? {
                          activityView: "calendar",
                          activityMonth: monthKey.slice(5, 7),
                          activityYear: monthKey.slice(0, 4),
                          activityCalendarDay: dayData.selected.date,
                        }
                      : charts
                        ? { activityView: "charts" }
                        : {
                            activityMonth: "all",
                            activityYear: iso().slice(0, 4),
                          }),
                  }),
                "text",
              ),
              button(
                z.activityAdvanced ? "Hide advanced" : "Advanced filters",
                () => this.setState({ activityAdvanced: !z.activityAdvanced }),
                "text",
              ),
              u && button("Undo", () => this.undoStructure(), "secondary"),
            ),
            axis83SavedFilters(this, z),
            (quick === "loan" ||
              account === v89LoanFilter ||
              cat === "Loans") &&
              button(
                "Record loan",
                () =>
                  this.setState({
                    modal: { kind: "v89Loan", operation: "lent" },
                  }),
                "secondary",
              ),
            z.activityAdvanced &&
              $(
                "div",
                { className: "v89-advanced" },
                !calendar &&
                  !charts &&
                  $(
                    "div",
                    {
                      className: "page-actions",
                      role: "group",
                      "aria-label": "Quick date filters",
                    },
                    button(
                      "This month",
                      () =>
                        set({
                          activityYear: iso().slice(0, 4),
                          activityMonth: iso().slice(5, 7),
                          activityFrom: "",
                          activityTo: "",
                        }),
                      "text",
                    ),
                    button(
                      "This year",
                      () =>
                        set({
                          activityYear: iso().slice(0, 4),
                          activityMonth: "all",
                          activityFrom: "",
                          activityTo: "",
                        }),
                      "text",
                    ),
                    button(
                      "All dates",
                      () =>
                        set({
                          activityYear: "all",
                          activityMonth: "all",
                          activityFrom: "",
                          activityTo: "",
                        }),
                      "text",
                    ),
                  ),
                button(
                  "Trades & dividends",
                  () =>
                    this.go("transactions", {
                      ...activityDefaults,
                      activityView: "list",
                      activityInvestment: true,
                      activityOwner: v6Owner(z),
                      activityYear: "all",
                      activityMonth: "all",
                    }),
                  "text",
                ),
                button("Manage loan history", () => this.go("loans"), "text"),
                !calendar &&
                  !charts &&
                  $(
                    "div",
                    { className: "v83-date" },
                    ...["From", "To"].map((k) =>
                      $(
                        "label",
                        { className: "field", key: k },
                        $("span", null, k),
                        $("input", {
                          type: "date",
                          value: v83DateRange(z)[k.toLowerCase()],
                          onChange: (e) => {
                            const r = v83DateRange(z);
                            set({
                              activityMonth: null,
                              activityYear: null,
                              activityFrom:
                                k === "From" ? e.target.value : r.from,
                              activityTo: k === "To" ? e.target.value : r.to,
                            });
                          },
                        }),
                      ),
                    ),
                  ),
                sel(
                  "Sort",
                  z.activitySort || "date",
                  [
                    { value: "date", label: "Newest date" },
                    { value: "amount", label: "Largest amount" },
                    { value: "account", label: "Account" },
                    { value: "category", label: "Category" },
                  ],
                  (v) => set({ activitySort: v }),
                ),
                $(
                  "div",
                  { className: "v83-date" },
                  ...["Min", "Max"].map((k) =>
                    $(
                      "label",
                      { className: "field", key: k },
                      $("span", null, k + " amount"),
                      $("input", {
                        type: "number",
                        min: 0,
                        value: z["activity" + k] || "",
                        onChange: (e) =>
                          set({ ["activity" + k]: e.target.value }),
                      }),
                    ),
                  ),
                ),
                $(
                  "label",
                  { className: "check-label" },
                  $("input", {
                    type: "checkbox",
                    checked: !!z.activityReview,
                    onChange: (e) => set({ activityReview: e.target.checked }),
                  }),
                  "Review required only",
                ),
                !charts &&
                  $(
                    "div",
                    { className: "page-actions" },
                    button(
                      z.activityBulk ? "Done selecting" : "Select transactions",
                      () =>
                        this.setState({
                          activityBulk: !z.activityBulk,
                          activitySelected: [],
                        }),
                      "text",
                    ),
                    z.activityBulk &&
                      button(
                        "Select page",
                        () =>
                          this.setState({
                            activitySelected: [
                              ...new Set([
                                ...selected,
                                ...visible.map((t) => t.id),
                              ]),
                            ],
                          }),
                        "secondary",
                      ),
                    z.activityBulk &&
                      button(
                        "Clear",
                        () => this.setState({ activitySelected: [] }),
                        "text",
                      ),
                  ),
                z.activityBulk &&
                  selected.size > 0 &&
                  $(
                    "div",
                    null,
                    button(
                      "Delete selected (" + selected.size + ")",
                      () => this.deleteTransactions([...selected]),
                      "danger",
                    ),
                    v90Hierarchy(s)
                      ? $(V90BulkFields, { s, app: this, selected })
                      : $(
                          "form",
                          { onSubmit: (e) => this.bulkEdit(e, selected) },
                          field("Action", "action", {
                            options: [
                              { value: "category", label: "Change category" },
                              {
                                value: "account",
                                label: "Move source account",
                              },
                            ],
                          }),
                          field("Category", "category", {
                            options: categoryList(s)
                              .filter((c) => !c.archived)
                              .map((c) => c.name),
                          }),
                          field("Destination account", "destination", {
                            options: realAccounts(s)
                              .filter((a) => !a.archived)
                              .map((a) => ({ value: a.id, label: a.name })),
                          }),
                          $(
                            "button",
                            { className: "btn secondary", type: "submit" },
                            "Preview bulk edit",
                          ),
                        ),
                  ),
              ),
          ),
          charts
            ? activityChart59(this, s, z, rows, set)
            : calendar
              ? axis151CalendarPanel(this, dayData, set)
              : $(
                  "div",
                  { className: "stack axis83-list-tools" },
                  axis40ActivitySummary(this, s, z, rows),
                  v91ActivityMap(this, s, z, set),
                ),
          charts
            ? null
            : calendar && !z.activityBulk
              ? day181(
                  this,
                  s,
                  z,
                  dayData,
                  visible,
                  amount,
                  label,
                  desc,
                  page,
                  pages,
                  ids,
                )
              : card(
                  calendar ? axis85DayHeading(this, dayData) : "Transactions",
                  rows.length.toLocaleString() +
                    (rows.length === 1 ? " record" : " records"),
                  calendar &&
                    dayData.selected.date <= iso() &&
                    s.accounts.some((k) => !k.archived && !loanAccount(k)) &&
                    button(
                      "Add activity on " + dayData.selected.date,
                      () =>
                        this.open("transactions", null, {
                          type: "expense",
                          date: dayData.selected.date,
                        }),
                      "primary",
                    ),
                  this.splitPanel(),
                  ...visible.map((t, i) =>
                    $(
                      "div",
                      { key: t.id },
                      !calendar &&
                        (i === 0 || posting(visible[i - 1]) !== posting(t)) &&
                        $(
                          "div",
                          { className: "tx-date v931-day-header" },
                          $(
                            "svg",
                            {
                              width: 14,
                              height: 14,
                              viewBox: "0 0 24 24",
                              fill: "none",
                              stroke: "currentColor",
                              strokeWidth: 1.8,
                              strokeLinecap: "round",
                              strokeLinejoin: "round",
                              "aria-hidden": true,
                              focusable: "false",
                            },
                            $("rect", {
                              x: 3,
                              y: 5,
                              width: 18,
                              height: 16,
                              rx: 2,
                            }),
                            $("path", {
                              d: "M16 3v4M8 3v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1",
                            }),
                          ),
                          $("span", null, posting(t)),
                        ),
                      z.activityAdvanced &&
                        z.activityBulk &&
                        $("input", {
                          type: "checkbox",
                          "aria-label": "Select " + t.id,
                          checked: selected.has(t.id),
                          onChange: (e) => {
                            const v = new Set(selected);
                            e.target.checked ? v.add(t.id) : v.delete(t.id);
                            this.setState({ activitySelected: [...v] });
                          },
                        }),
                      txRow182(this, s, t, ids, label, amount, desc),
                    ),
                  ),
                  !visible.length &&
                    $(
                      "p",
                      { className: "empty" },
                      "No transactions match these filters.",
                    ),
                  pages > 1 &&
                    $(
                      "div",
                      { className: "page-actions" },
                      button(
                        "Previous",
                        () => this.setState({ activityPage: page - 1 }),
                        "secondary",
                        { disabled: page === 0 },
                      ),
                      $("span", null, "Page " + (page + 1) + " of " + pages),
                      button(
                        "Next",
                        () => this.setState({ activityPage: page + 1 }),
                        "secondary",
                        { disabled: page >= pages - 1 },
                      ),
                    ),
                ),
        );
      },
      deleteTransactions: function (ids) {
        const s = this.state.data;
        ids = [
          ...new Set(
            ids.flatMap((k) => {
              const t = s.transactions.find((t) => t.id === k),
                trade = axis87RouteTrade(s, t) || t,
                route = axis87Route(s, trade);
              return route ? [trade.id, route.id] : [k];
            }),
          ),
        ];
        const events = new Set(
          s.transactions
            .filter((t) => ids.includes(t.id) && t.linkedEventId)
            .map((t) => t.linkedEventId),
        );
        return this.deleteTransactionSet([
          ...new Set([
            ...ids,
            ...s.transactions
              .filter((t) => events.has(t.linkedEventId))
              .map((t) => t.id),
          ]),
        ]);
      },
      editActions(kind, item) {
        return $(
          "div",
          { className: "actions" },
          button("Edit", () => this.open(kind, item), "text"),
          button("Delete", () => this.remove(kind, item), "danger text"),
        );
      },
      async remove(kind, item) {
        if (kind === "transactions") return this.deleteTransactions([item.id]);
        let s = this.state.data;
        if (
          kind === "accounts" &&
          s.transactions.some((t) => t.account === item.id || t.to === item.id)
        ) {
          this.notify(
            "Delete or move linked transactions before deleting this account.",
          );
          return;
        }
        if (kind === "accounts" && targetsFor26(s, item.id).length)
          return this.notify("Remove this account’s allocation targets first.");
        if (!confirm("Delete this record?")) return;
        if (kind === "budgets") {
          try {
            await this.change(
              kind,
              normalizedBudgets(s).filter((x) => x.category !== item.category),
            );
            this.notify("Budget limit removed");
          } catch (err) {
            this.notify(err.message);
          }
          return;
        }
        const key = (x) =>
          kind === "targets"
            ? targetKey26(x)
            : kind === "budgets"
              ? x.category
              : x.id;
        try {
          await this.change(
            kind,
            s[kind].filter((x) => key(x) !== key(item)),
          );
          this.notify("Record deleted");
        } catch (err) {
          this.notify(err.message);
        }
      },
      async deleteTransactionSet(ids) {
        if (this.saving || this.quoteBusy || this.state.busy)
          return this.notify("Finish the current save first.");
        let s = this.state.data;
        try {
          const next = deleteTransactionRecords(s, ids),
            rows = s.transactions.filter((t) => ids.includes(t.id)),
            a = ledger(s),
            b = ledger(next),
            names = new Map(s.accounts.map((a) => [a.id, a.name])),
            diff = Object.keys(a.balances)
              .filter((k) => a.balances[k] !== b.balances[k])
              .slice(0, 8)
              .map(
                (k) =>
                  names.get(k) +
                  ": " +
                  usd(a.balances[k]) +
                  " → " +
                  usd(b.balances[k]),
              )
              .join("\n"),
            label =
              rows.length === 1
                ? rows[0].date +
                  " · " +
                  (rows[0].note || rows[0].category) +
                  " · " +
                  txPrimary(rows[0])
                : rows.length + " selected transactions";
          if (
            !confirm(
              "Are you sure you want to delete " +
                label +
                "?\n\n" +
                (diff || "No current balance change.") +
                "\n\nThis changes ledger history and may sync to other devices. A transfer is removed from both accounts. Cancel to keep the records.",
            )
          )
            return;
          if (this.state.data !== s || this.saving)
            throw Error("Ledger changed. Try again.");
          await this.save(next);
          this.structuralUndo = { before: s, after: this.state.data };
          this.setState({
            modal: null,
            activitySelected: [],
            activityBulk: false,
          });
          this.notify(
            rows.length +
              " transaction" +
              (rows.length === 1 ? "" : "s") +
              " deleted. Undo last change is available until the next edit or sync.",
          );
        } catch (e) {
          this.notify(e.message);
        }
      },
    },
  };
};
