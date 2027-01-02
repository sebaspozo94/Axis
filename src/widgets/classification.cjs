"use strict";
module.exports = function createClassification({
  $,
  R,
  axis63CategoryChange,
  axis63MissingRows,
  axis65CanDeleteSub,
  axis65SubcategoryAffected,
  button,
  card,
  editCategory56,
  editable56,
  field,
  fold,
  label56,
  loanAccount,
  loanIds,
  preferences56,
  realAccounts,
  v7Line,
  v90Activity,
  v90Hierarchy,
}) {
  class V90ClassificationFields extends R.Component {
    constructor(p) {
      super(p);
      this.state = { category: p.category || "", sub: p.subcategory || "" };
    }
    render() {
      const { s, type, prefix = "" } = this.props,
        { category, sub } = this.state,
        h = v90Hierarchy(s)[type] || {};
      return $(
        "div",
        { className: "stack" },
        $(
          "label",
          { className: "field" },
          $("span", null, "Category"),
          $(
            "select",
            {
              name: prefix + "category",
              required: true,
              value: category,
              onChange: (e) =>
                this.setState({ category: e.target.value, sub: "" }),
            },
            $("option", { value: "" }, "Select…"),
            ...Object.keys(h).map((x) => $("option", { key: x, value: x }, x)),
          ),
        ),
        $(
          "label",
          { className: "field" },
          $("span", null, "Subcategory"),
          $(
            "select",
            {
              name: prefix + "subcategory",
              required: true,
              value: sub,
              onChange: (e) => this.setState({ sub: e.target.value }),
            },
            $("option", { value: "" }, "Select…"),
            ...(h[category] || []).map((x) =>
              $("option", { key: x, value: x }, x),
            ),
          ),
        ),
      );
    }
  }
  class V90BulkFields extends R.Component {
    constructor(p) {
      super(p);
      this.state = { action: "category", type: "Expense" };
    }
    render() {
      const { s, app, selected } = this.props,
        { action, type } = this.state;
      return $(
        "form",
        { onSubmit: (e) => app.v90BulkEdit(e, selected, type, action) },
        $(
          "label",
          { className: "field" },
          $("span", null, "Action"),
          $(
            "select",
            {
              value: action,
              onChange: (e) => this.setState({ action: e.target.value }),
            },
            $("option", { value: "category" }, "Change classification"),
            $("option", { value: "account" }, "Move source account"),
          ),
        ),
        action === "category"
          ? $(
              "div",
              { className: "stack" },
              $(
                "label",
                { className: "field" },
                $("span", null, "Type"),
                $(
                  "select",
                  {
                    value: type,
                    onChange: (e) => this.setState({ type: e.target.value }),
                  },
                  $("option", { value: "Expense" }, "Expense"),
                  $("option", { value: "Income" }, "Income"),
                ),
              ),
              $(V90ClassificationFields, { key: type, s, type }),
              $(
                "p",
                { className: "fine" },
                "Bulk classification is limited to ordinary, unlinked expenses or income of the same type. Split purchases and linked activity must be edited individually.",
              ),
            )
          : field("Destination account", "destination", {
              options: realAccounts(s)
                .filter((a) => !a.archived && !loanAccount(a))
                .map((a) => ({ value: a.id, label: a.name })),
            }),
        $(
          "button",
          { className: "btn secondary", type: "submit" },
          "Preview bulk edit",
        ),
      );
    }
  }
  class CategoryEditor56 extends R.Component {
    constructor(p) {
      super(p);
      const { category, sub } = p.source;
      this.state = {
        name: sub || category,
        parent: sub ? category : "",
        first: "General",
        review: null,
        error: "",
      };
    }
    componentDidMount() {
      this.reveal();
    }
    componentDidUpdate(_, old) {
      if (!!old.review !== !!this.state.review) this.reveal();
    }
    reveal() {
      this.heading?.focus({ preventScroll: true });
      this.heading?.scrollIntoView({ block: "center" });
    }
    review(e) {
      e.preventDefault();
      try {
        const { app, s, source } = this.props,
          { name, parent, first } = this.state;
        if (app.state.data !== s)
          throw Error("The ledger changed. Reopen this category.");
        this.setState({
          review: editCategory56(s, { ...source, name, parent, first }),
          error: "",
        });
      } catch (err) {
        this.setState({ error: err.message });
      }
    }
    async save() {
      const { s, app, close } = this.props,
        { review } = this.state;
      if (!review || app.saving) return;
      if (app.state.data !== s)
        return this.setState({
          error: "The ledger changed. Reopen this category.",
        });
      if (
        await app.structure(
          review.next,
          "Category changes saved. Undo available.",
          preferences56(review.plan),
        )
      )
        close();
    }
    render() {
      const { s, source, close, app } = this.props,
        { type, category, sub } = source,
        { name, parent, first, review, error } = this.state;
      const parents = Object.keys(v90Hierarchy(s)[type]).filter(
        (c) => (sub || c !== category) && editable56(type, c),
      );
      const title = review
        ? "Review changes"
        : sub
          ? "Edit subcategory"
          : "Edit category";
      const input = (key, label, value) =>
        $(
          "label",
          { className: "field" },
          $("span", null, label),
          $("input", {
            name: key,
            required: true,
            maxLength: 100,
            value,
            onChange: (e) =>
              this.setState({ [key]: e.target.value, error: "" }),
          }),
        );
      return $(
        "section",
        { className: "card stack edit56", "aria-label": title },
        $("h2", { tabIndex: -1, ref: (el) => (this.heading = el) }, title),
        $("div", { className: "fine" }, type + " / " + label56(source)),
        review
          ? $(
              "div",
              { className: "stack" },
              $(
                "div",
                { className: "path56" },
                $("small", null, "New classification"),
                $("strong", null, review.plan.to),
              ),
              v7Line("Activities", String(review.activities)),
              type === "Expense" &&
                v7Line("Reimbursements", String(review.refunds)),
              ...review.summary.map((line, i) =>
                $(
                  "p",
                  {
                    key: i,
                    className: !i && review.plan.demote ? "notice56" : "fine",
                  },
                  line,
                ),
              ),
              $(
                "small",
                { className: "fine" },
                "Amounts, dates and balances stay the same. Matching templates and saved views on this device will follow the change.",
              ),
              button(
                review.plan.demote
                  ? v90Hierarchy(s)[type][category].length > 1
                    ? "Combine and save"
                    : "Move and save"
                  : "Save changes",
                () => this.save(),
                "primary",
                { disabled: !!app.saving },
              ),
              button(
                "Back to edit",
                () => this.setState({ review: null, error: "" }),
                "secondary",
              ),
            )
          : $(
              "form",
              { className: "stack", onSubmit: (e) => this.review(e) },
              input("name", "Name", name),
              $(
                "label",
                { className: "field" },
                $("span", null, "Parent group"),
                $(
                  "select",
                  {
                    name: "parent",
                    value: parent,
                    onChange: (e) =>
                      this.setState({ parent: e.target.value, error: "" }),
                  },
                  $("option", { value: "" }, "Top level · " + type),
                  $(
                    "optgroup",
                    { label: "Under a category" },
                    ...parents.map((c) => $("option", { key: c, value: c }, c)),
                  ),
                ),
              ),
              !!sub && !parent && input("first", "First subcategory", first),
              $(
                "small",
                { className: "fine" },
                parent
                  ? sub
                    ? "Save as a subcategory of " + parent + "."
                    : "This becomes a subcategory. Review how its current subcategories will be combined."
                  : sub
                    ? "This becomes a category. Existing activities go into its first subcategory."
                    : "Keep this as a category or choose a parent to make it a subcategory.",
              ),
              $(
                "button",
                { type: "submit", className: "btn primary" },
                "Review changes",
              ),
            ),
        error && $("p", { className: "negative", role: "alert" }, error),
        button("Cancel", close, "text", { disabled: !!app.saving }),
      );
    }
  }
  class Axis63CategoryAdmin extends R.Component {
    constructor(p) {
      super(p);
      this.state = { type: "Expense", create: false };
    }
    render() {
      const { app, s } = this.props;
      if (this.state.editing)
        return $(CategoryEditor56, {
          source: this.state.editing,
          s: this.state.base,
          app,
          close: () => this.setState({ editing: null, base: null }),
        });
      const h = v90Hierarchy(s),
        type = this.state.type,
        ids = loanIds(s),
        counts = new Map(),
        missing = axis63MissingRows(s);
      for (const t of s.transactions) {
        if (t.type === "price") continue;
        const a = v90Activity(s, t, ids),
          k =
            a.category === "Reimbursements" && type === "Expense"
              ? a.subcategory
              : a.type === type
                ? a.category
                : null;
        if (k) counts.set(k, (counts.get(k) || 0) + 1);
      }
      const submit = (action, cat) => (e) => {
        e.preventDefault();
        try {
          if (app.state.data !== s)
            throw Error("Ledger changed. Reopen categories.");
          const f = Object.fromEntries(new FormData(e.currentTarget)),
            next = axis63CategoryChange(s, type, cat || f.name, f.sub, action);
          app.structure(
            next,
            action === "create" ? "Category created." : "Subcategory added.",
          );
          this.setState({ create: false });
        } catch (err) {
          app.notify(err.message);
        }
      };
      const remove = (c) => {
        try {
          if (app.state.data !== s)
            throw Error("Ledger changed. Reopen categories.");
          if (
            !confirm(
              "Delete " +
                c +
                "? " +
                (counts.get(c) || 0) +
                " activities (including linked reimbursements) will move to Missing category. Transactions and amounts are retained. Category budgets and matching rules will be removed. Database Health will flag affected records until reclassified. Continue?",
            )
          )
            return;
          app.structure(
            axis63CategoryChange(s, type, c, "", "delete"),
            "Category deleted. Review missing classifications in Database Health.",
          );
        } catch (e) {
          app.notify(e.message);
        }
      };
      const editable = type !== "Other Movement";
      const removeSub = (c, u) => {
        try {
          if (app.state.data !== s)
            throw Error("Ledger changed. Reopen categories.");
          const n = axis65SubcategoryAffected(s, type, c, u).length;
          if (
            !confirm(
              "Delete " +
                c +
                " / " +
                u +
                "? " +
                n +
                " activities will need a new subcategory. Parent category, budget and all financial records remain unchanged. Continue?",
            )
          )
            return;
          app.structure(
            axis63CategoryChange(s, type, c, u, "delete-subcategory"),
            "Subcategory deleted. Review missing classifications in Database Health.",
          );
        } catch (e) {
          app.notify(e.message);
        }
      };
      const actions = (category, sub = "") => {
        if (!editable56(type, category)) return $("small", null, "Protected");
        const path = { category, sub, type },
          label = (sub ? "subcategory " : "category ") + label56(path);
        return $(
          "div",
          { className: "actions56" },
          button(
            "Edit",
            () => {
              if (app.state.toast === "Category changes saved. Undo available.")
                app.setState({ toast: "" });
              this.setState({ editing: path, base: s, create: false });
            },
            "text",
            { "aria-label": "Edit " + label },
          ),
          (!sub ||
            axis65CanDeleteSub(type, category, h[type][category], sub)) &&
            button(
              "Delete",
              () => (sub ? removeSub(category, sub) : remove(category)),
              "danger text",
              { "aria-label": "Delete " + label },
            ),
        );
      };
      const entries = Object.entries(h[type] || {}).map(([c, subs]) =>
        $(
          "div",
          { className: "v7-note category56", key: type + "-" + c },
          $(
            "div",
            { className: "cash-row" },
            $(
              "div",
              null,
              $("b", null, c),
              $(
                "small",
                null,
                (counts.get(c) || 0) +
                  " activities · " +
                  subs.length +
                  " subcategor" +
                  (subs.length === 1 ? "y" : "ies"),
              ),
            ),
            actions(c),
          ),
          fold(
            "Subcategories",
            ...subs.map((u) =>
              $(
                "div",
                { className: "cash-row", key: u },
                $("span", null, u),
                actions(c, u),
              ),
            ),
            editable &&
              $(
                "form",
                { className: "stack", onSubmit: submit("subcategory", c) },
                field("New subcategory", "sub"),
                $(
                  "button",
                  { type: "submit", className: "btn secondary" },
                  "Add subcategory",
                ),
              ),
          ),
        ),
      );
      return $(
        "div",
        { className: "stack" },
        card(
          "Activity categories",
          "Use Edit to rename a category or change its parent. Financial operations are protected.",
          $(
            "div",
            { className: "segmented" },
            ...["Expense", "Income", "Other Movement"].map((k) =>
              button(
                k,
                () => this.setState({ type: k, create: false }),
                type === k ? "selected" : "text",
              ),
            ),
          ),
          missing.length > 0 &&
            button(
              "Review " + missing.length + " missing classifications ›",
              () => app.go("dataHealth"),
              "secondary",
            ),
          editable &&
            button(
              this.state.create ? "Cancel new category" : "+ Create category",
              () => this.setState({ create: !this.state.create }),
              "primary",
            ),
          this.state.create &&
            $(
              "form",
              { className: "stack", onSubmit: submit("create") },
              field("Category name", "name"),
              field("First subcategory", "sub"),
              $(
                "button",
                { type: "submit", className: "btn secondary" },
                "Create category",
              ),
            ),
          ...entries,
        ),
        button("Undo structural change", () => app.undoStructure(), "text"),
      );
    }
  }
  return {
    V90ClassificationFields,
    V90BulkFields,
    CategoryEditor56,
    Axis63CategoryAdmin,
  };
};
