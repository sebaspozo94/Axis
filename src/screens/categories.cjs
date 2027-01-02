"use strict";
module.exports = function createCategories({
  $,
  Axis63CategoryAdmin,
  applyRule,
  button,
  card,
  categoryList,
  changeCategory,
  deleteCategory,
  field,
  fold,
  id,
  isRecovery,
  manageableCategory,
  nonOperating,
  usd,
  v82Hierarchy,
  v82RecordEdit,
  v90Hierarchy,
}) {
  return {
    helpers: {},
    enumerable: ["categoryAdmin", "rulesPanel"],
    methods: {
      categoryAdmin: function () {
        const s = this.state.data;
        return v90Hierarchy(s)
          ? $(Axis63CategoryAdmin, { app: this, s })
          : this.basicCategoryAdmin();
      },
      rulesPanel: function () {
        const s = this.state.data;
        if (!v90Hierarchy(s)) return this.basicRulesPanel();
        return card(
          "Categorization rules",
          "Legacy rules are retained, but automatic application is disabled for this hierarchy because it requires both category and subcategory.",
          ...(s.rules || []).map((r) =>
            $(
              "div",
              { className: "cash-row" },
              $(
                "div",
                null,
                $("b", null, r.match),
                $("small", null, r.kind + " → " + r.category),
              ),
              button(
                "Remove",
                () =>
                  this.structure(
                    { ...s, rules: s.rules.filter((x) => x.id !== r.id) },
                    "Rule removed.",
                  ),
                "text",
              ),
            ),
          ),
          $(
            "p",
            { className: "fine" },
            "Use Activity editing or bulk classification to assign complete classifications.",
          ),
        );
      },
      basicRulesPanel() {
        let s = this.state.data,
          rules = s.rules || [],
          list = categoryList(s);
        return card(
          "Categorization rules",
          "Match descriptions to categories. Apply to imports or history.",
          $(
            "form",
            {
              onSubmit: (e) => {
                e.preventDefault();
                let f = Object.fromEntries(new FormData(e.currentTarget)),
                  c = list.find((x) => x.name === f.category);
                if (
                  !f.match.trim() ||
                  !c ||
                  !["income", "expense"].includes(c.kind)
                )
                  return this.notify(
                    "Choose an income or expense category and a phrase.",
                  );
                this.structure(
                  {
                    ...s,
                    rules: [
                      ...rules,
                      {
                        id: id(),
                        match: f.match.trim(),
                        kind: c.kind,
                        category: c.name,
                      },
                    ],
                  },
                  "Rule added.",
                );
                e.currentTarget.reset();
              },
            },
            $(
              "div",
              { className: "filter-grid" },
              field("Description contains", "match"),
              field("Set category", "category", {
                options: list
                  .filter(
                    (c) =>
                      ["income", "expense"].includes(c.kind) && !c.archived,
                  )
                  .map((c) => c.name),
              }),
            ),
            $(
              "button",
              { type: "submit", className: "btn secondary" },
              "Add rule",
            ),
          ),
          $(
            "label",
            { className: "check-label" },
            $("input", {
              type: "checkbox",
              checked: !!s.autoRules,
              onChange: (e) =>
                this.structure(
                  { ...s, autoRules: e.target.checked },
                  "Rule preference saved.",
                ),
            }),
            "Apply rules to new imported records",
          ),
          rules.map((r) =>
            $(
              "div",
              { className: "list-row", key: r.id },
              $(
                "div",
                null,
                $("b", null, r.match),
                $("small", null, r.kind + " → " + r.category),
              ),
              button(
                "Remove",
                () =>
                  this.structure(
                    { ...s, rules: rules.filter((x) => x.id !== r.id) },
                    "Rule removed.",
                  ),
                "text",
              ),
            ),
          ),
          button("Preview historical recategorization", () => {
            let count = 0,
              transactions = s.transactions.map((t) => {
                let x = applyRule(s, t);
                if (x.category !== t.category) count++;
                return x;
              });
            if (!count) return this.notify("No matching changes.");
            if (
              confirm(
                "Apply rules to " +
                  count +
                  " historical records? Balances will not change.",
              )
            ) {
              let next = { ...s, transactions };
              if (v82Hierarchy(s)) {
                const old = new Map(s.transactions.map((t) => [t.id, t]));
                for (const t of transactions)
                  if (old.get(t.id)?.category !== t.category)
                    next = v82RecordEdit(next, t, undefined, old.get(t.id));
              }
              delete next.lastImport;
              this.structure(next, "Rules applied.");
            }
          }),
        );
      },
      basicCategoryAdmin() {
        let s = this.state.data,
          list = categoryList(s),
          active = list.filter((c) => manageableCategory(c) && !c.archived),
          archived = list.filter((c) => manageableCategory(c) && c.archived);
        const row = (c) =>
          $(
            "details",
            { className: "category-editor", key: c.name },
            $(
              "summary",
              null,
              $("span", { style: { color: c.color } }, "● "),
              c.name,
            ),
            $(
              "form",
              {
                onSubmit: (e) => {
                  e.preventDefault();
                  let f = Object.fromEntries(new FormData(e.currentTarget));
                  try {
                    let name = f.name.trim();
                    if (
                      list.some(
                        (x) =>
                          x.name.toLowerCase() === name.toLowerCase() &&
                          x.name !== c.name,
                      )
                    )
                      throw Error("Name exists; use merge instead.");
                    this.structure(
                      changeCategory(s, c.name, name, { color: f.color }),
                      "Category updated.",
                    );
                  } catch (err) {
                    this.notify(err.message);
                  }
                },
              },
              $(
                "div",
                { className: "filter-grid" },
                field("Rename", "name", { value: c.name }),
                field("Color", "color", { type: "color", value: c.color }),
              ),
              $(
                "button",
                { type: "submit", className: "btn secondary" },
                "Save name / color",
              ),
            ),
            $(
              "form",
              {
                onSubmit: (e) => {
                  e.preventDefault();
                  let dest = e.currentTarget.elements.dest.value,
                    action = e.nativeEvent?.submitter?.value || "merge";
                  try {
                    const next =
                      action === "delete"
                        ? deleteCategory(s, c.name, dest)
                        : changeCategory(s, c.name, dest);
                    if (
                      confirm(
                        (action === "delete" ? "Delete " : "Merge ") +
                          c.name +
                          "? Existing transactions are kept. If used, spending, reimbursements and budget limits move to the selected category.",
                      )
                    )
                      this.structure(
                        next,
                        "Category " +
                          (action === "delete" ? "deleted" : "merged") +
                          ".",
                      );
                  } catch (err) {
                    this.notify(err.message);
                  }
                },
              },
              field("Move records to", "dest", {
                options: [
                  { value: "", label: "Select destination" },
                  ...active
                    .filter((x) => x.name !== c.name && x.kind === c.kind)
                    .map((x) => ({ value: x.name, label: x.name })),
                ],
                required: false,
              }),
              $(
                "div",
                { className: "page-actions" },
                $(
                  "button",
                  {
                    type: "submit",
                    value: "merge",
                    className: "btn secondary",
                  },
                  "Merge",
                ),
                $(
                  "button",
                  { type: "submit", value: "delete", className: "btn danger" },
                  "Delete category",
                ),
              ),
            ),
            button(
              "Archive",
              () => {
                if (
                  confirm(
                    "Hide this category from new selections? Historical records remain visible.",
                  )
                )
                  this.structure(
                    {
                      ...s,
                      categories: list.map((x) =>
                        x.name === c.name ? { ...x, archived: true } : x,
                      ),
                    },
                    "Category archived.",
                  );
              },
              "text",
            ),
          );
        return card(
          "Manage categories",
          "Merge or delete categories without deleting transactions. Reimbursements follow their expense category.",
          $(
            "form",
            {
              onSubmit: (e) => {
                e.preventDefault();
                let f = Object.fromEntries(new FormData(e.currentTarget)),
                  name = f.name.trim();
                if (
                  !name ||
                  isRecovery(name) ||
                  nonOperating.has(name) ||
                  list.some((c) => c.name.toLowerCase() === name.toLowerCase())
                )
                  return this.notify("Category already exists or is reserved.");
                this.structure(
                  {
                    ...s,
                    categories: [
                      ...list,
                      { name, color: f.color, kind: f.kind },
                    ],
                  },
                  "Category added.",
                );
                e.currentTarget.reset();
              },
            },
            $(
              "div",
              { className: "filter-grid" },
              field("New category", "name"),
              field("Kind", "kind", { options: ["expense", "income"] }),
              field("Color", "color", { type: "color", value: "#94a3b8" }),
            ),
            $(
              "button",
              { type: "submit", className: "btn secondary" },
              "Add category",
            ),
          ),
          $("h3", null, "Expenses"),
          active.filter((c) => c.kind === "expense").map(row),
          $("h3", null, "Income"),
          active.filter((c) => c.kind === "income").map(row),
          archived.length > 0 &&
            fold(
              "Archived categories",
              archived.map((c) =>
                $(
                  "div",
                  { className: "list-row" },
                  c.name,
                  button(
                    "Restore",
                    () =>
                      this.structure(
                        {
                          ...s,
                          categories: list.map((x) =>
                            x.name === c.name ? { ...x, archived: false } : x,
                          ),
                        },
                        "Category restored.",
                      ),
                    "text",
                  ),
                ),
              ),
            ),
          button("Undo structural change", () => this.undoStructure()),
        );
      },
      categoryMode() {
        const mode = this.state.categoryPresentation;
        return $(
          "div",
          { className: "segmented" },
          ["simple", "detail"].map((v) =>
            button(
              v === "simple" ? "Simplified" : "Detailed",
              () => {
                try {
                  localStorage.setItem("folio-category-presentation", v);
                } catch {}
                this.setState({ categoryPresentation: v });
              },
              mode === v ? "selected" : "text",
              { key: v },
            ),
          ),
        );
      },
      categoryLine(x, extra = "") {
        return $(
          "div",
          { className: "category-line" },
          $("i", { className: "category-dot", style: { background: x.color } }),
          $("span", { className: "category-name" }, x.name),
          $(
            "strong",
            { className: x.value < 0 ? "positive" : "" },
            usd(x.value) + extra,
          ),
        );
      },
      categoryTools() {
        if (v90Hierarchy(this.state.data) && !this.state.data.rules?.length)
          return this.categoryAdmin();
        const tab =
          this.state.axis63CategoryTab === "rules" ? "rules" : "categories";
        return $(
          "div",
          { className: "stack" },
          $(
            "div",
            {
              className: "segmented",
              role: "group",
              "aria-label": "Category tools",
            },
            button(
              "Categories",
              () => this.setState({ axis63CategoryTab: "categories" }),
              tab === "categories" ? "selected" : "text",
            ),
            button(
              "Rules",
              () => this.setState({ axis63CategoryTab: "rules" }),
              tab === "rules" ? "selected" : "text",
            ),
          ),
          tab === "categories" ? this.categoryAdmin() : this.rulesPanel(),
        );
      },
    },
  };
};
