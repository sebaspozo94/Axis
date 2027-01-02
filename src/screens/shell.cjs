"use strict";
module.exports = function createShell({
  workspace,
  $,
  AXIS_RELEASE,
  Save18,
  accountViews192,
  axis140MarkRevision,
  axis64IdentityExtra,
  axis64Rename,
  button,
  card,
  catalog40,
  choices40,
  dialog40,
  empty,
  entry40,
  field,
  loanAccount,
  mainPages,
  members40,
  navIcon,
  pages,
  pref18,
  privacy18,
  privacyButton182,
  productEditor40,
  productReview40,
  saveDot182,
  setup40,
  simple40,
  start40,
  statusKey182,
  top181,
  v103BackIcon,
  v6Owner,
  v6OwnerOptions,
}) {
  return {
    helpers: {},
    enumerable: ["modal"],
    methods: {
      modal: function () {
        const m = this.state.modal;
        if (
          m?.kind === "house40" ||
          (m?.kind === "accounts" && !members40(this.state.data).length)
        )
          return dialog40(this, "Household", setup40(this));
        if (m?.kind === "product40") return productEditor40(this, m);
        if (m?.kind === "post40" && m.op === "reward")
          return this.earningsAndActivityEditor();
        if (m?.kind === "post40") return entry40(this, m);
        if (m?.kind === "catalog40") return catalog40(this, m);
        if (m?.kind === "transactions" && m.item?.product40)
          return productReview40(this, m.item);
        if (m?.kind !== "accountIdentity64")
          return this.earningsAndActivityEditor();
        const app = this,
          s = this.state.data,
          a = s.accounts.find((x) => x.id === m.item?.id);
        if (!a) return null;
        return $(
          "div",
          {
            className: "overlay",
            onClick: (e) => {
              if (e.target === e.currentTarget) app.close();
            },
          },
          $(
            "section",
            {
              className: "modal",
              role: "dialog",
              "aria-modal": "true",
              "aria-label": "Edit account identity",
            },
            $(
              "div",
              { className: "modal-head" },
              $("h2", null, "Edit account identity"),
              button("✕", () => app.close(), "text", {
                "aria-label": "Close dialog",
              }),
            ),
            $(
              "form",
              {
                className: "stack",
                onSubmit: async (e) => {
                  e.preventDefault();
                  if (app.saving) return;
                  try {
                    if (app.state.data !== s)
                      throw Error("Ledger changed. Reopen the editor.");
                    const f = Object.fromEntries(new FormData(e.currentTarget)),
                      next = axis64Rename(s, a.id, f);
                    await app.save(next);
                    app.structuralUndo = { before: s, after: app.state.data };
                    app.close();
                    app.notify(
                      "Account identity saved. Balances and history unchanged.",
                    );
                  } catch (err) {
                    app.notify(err.message);
                  }
                },
              },
              accountViews192(s, a),
              field("Nickname / display name", "name", { value: a.name }),
              ...axis64IdentityExtra(a),
              !loanAccount(a) && choices40(a),
              $(
                "p",
                { className: "fine" },
                "Previous names remain import aliases. No transaction, account ID, opening balance or verification is changed.",
              ),
              $(
                "div",
                { className: "form-actions" },
                button("Cancel", () => app.close()),
                $(
                  "button",
                  { type: "submit", className: "btn primary" },
                  "Save account identity",
                ),
              ),
            ),
          ),
        );
      },
      pageContent(page) {
        try {
          return typeof this[page] === "function"
            ? this[page]()
            : this.overview();
        } catch (err) {
          console.error("AXIS screen error", page, err.name);
          return card(
            "Could not open this screen",
            "Your saved records have not been changed.",
            button("Return to Home", () => this.go("overview"), "primary"),
          );
        }
      },
      ownerFilter() {
        const { data, page } = this.state;
        if (
          ![
            "overview",
            "overviewTools",
            "accounts",
            "investments",
            "portfolioTools",
            "transactions",
            "loans",
          ].includes(page)
        )
          return null;
        const current = v6Owner(this.state);
        const change = (e) =>
          this.setState({
            householdOwner: e.target.value,
            activityOwner: e.target.value,
            activityAccount: "",
            activityPage: 0,
            perfAccount: "",
            perfSelected: "",
            intelAccount: "",
            intelAllocationDate: "",
            intelAllocationSelected: "",
            axis57Holding: "",
          });
        return $(
          "label",
          { className: "v6-owner" },
          $("span", null, "Owner"),
          $(
            "select",
            {
              "aria-label": "Household owner",
              value: current,
              onChange: change,
            },
            v6OwnerOptions(data, page, current).map((o) =>
              $("option", { value: o, key: o }, o || "All owners"),
            ),
          ),
        );
      },
      render() {
        axis140MarkRevision(this.state.data);
        let { page, data, toast } = this.state,
          title = pages.find((x) => x[0] === page)?.[1] || "Home",
          active =
            page === "accountDetail"
              ? this.state.detailOrigin || "overview"
              : ["accounts", "loans", "loanDetail", "accountTools"].includes(
                    page,
                  )
                ? "accounts"
                : ["assetDetail", "valuations", "portfolioTools"].includes(page)
                  ? "investments"
                  : [
                        "analytics",
                        "budget",
                        "health",
                        "plan",
                        "strategy",
                        "cashflow",
                        "review",
                        "overviewTools",
                      ].includes(page)
                    ? "planning"
                    : mainPages.some((x) => x[0] === page)
                      ? page
                      : "",
          status =
            this.state.saveStatus +
            (workspace.linked()
              ? " · " + (this.state.syncStatus || "Sync pending")
              : ""),
          warn = /failed|paused|error/i.test(status),
          road = [
            "transactions",
            "budget",
            "health",
            "cashflow",
            "investments",
            "strategy",
          ].includes(page);
        return $(
          "div",
          {
            className:
              "shell " +
              (road ? "road181 " : "") +
              ((this.state.density18 || pref18("density")) === "compact"
                ? "a18-compact "
                : "") +
              (this.state.hidden18 ? "a18-hidden" : ""),
          },
          $(
            "a",
            {
              href: "#workspace53",
              className: "skip53",
              onClick: (e) => {
                e.preventDefault();
                document.getElementById("workspace53")?.focus();
              },
            },
            "Skip to content",
          ),
          $(
            "aside",
            { className: "sidebar" },
            $(
              "div",
              { className: "brand" },
              $("div", { className: "brand-mark", "aria-hidden": true }, "A"),
              $(
                "div",
                null,
                $("b", null, "AXIS."),
                $("small", null, "PERSONAL FINANCE"),
              ),
            ),
            $(
              "nav",
              {
                "aria-label": "Navigation",
                className: simple40(data) ? "compact40" : undefined,
              },
              mainPages
                .filter(([key]) => key !== "investments" || !simple40(data))
                .map(([key, name]) =>
                  $(
                    "button",
                    {
                      type: "button",
                      key,
                      className: "nav-item" + (active === key ? " active" : ""),
                      onClick: () => this.go(key),
                      "aria-current": active === key ? "page" : undefined,
                    },
                    navIcon(key === "planning" ? "plan" : key),
                    name,
                  ),
                ),
            ),
            $(
              "div",
              { className: "side-foot" },
              "AXIS " + AXIS_RELEASE + " · Private ledger",
            ),
          ),
          $(
            "main",
            null,
            $(
              "nav",
              {
                className: "v103-top-nav",
                "aria-label": "Page history and quick actions",
              },
              $(
                "button",
                {
                  type: "button",
                  className: "v103-back",
                  disabled: !this.backStack.length,
                  "aria-label": "Go back",
                  title: "Go back",
                  onClick: () => this.goBack(),
                },
                v103BackIcon(),
              ),
              $(
                "button",
                {
                  type: "button",
                  className: "v109-quick v109-activity",
                  "aria-label": "Add activity",
                  title: "Add activity",
                  onClick: () =>
                    data.accounts.length
                      ? this.open("transactions")
                      : this.open(
                          !members40(data).length ? "house40" : "accounts",
                        ),
                },
                "+ Activity",
              ),
              saveDot182(this, status),
              $(
                "button",
                {
                  type: "button",
                  className: "v109-quick v109-earnings",
                  "aria-label": "Add earnings",
                  title: "Add earnings",
                  onClick: () =>
                    data.accounts.length
                      ? this.open("earnings106")
                      : this.open(
                          !members40(data).length ? "house40" : "accounts",
                        ),
                },
                "+ Earnings",
              ),
              $(
                "button",
                {
                  type: "button",
                  className: "v103-back v104-forward",
                  disabled: !this.forwardStack.length,
                  "aria-label": "Go forward",
                  title: "Go forward",
                  onClick: () => this.goForward(),
                },
                v103BackIcon(),
              ),
              $(
                "button",
                {
                  type: "button",
                  className: "axis82-settings",
                  title: "Settings",
                  "aria-label": "Settings",
                  "aria-current": [
                    "settings",
                    "more",
                    "appearance",
                    "customize",
                    "sync",
                    "exchangePage",
                    "accountTools",
                    "categoryTools",
                    "backupTools",
                    "dataHealth",
                  ].includes(page)
                    ? "page"
                    : undefined,
                  onClick: () => this.go("settings"),
                },
                navIcon("settings"),
              ),
            ),
            road
              ? top181(this, page, title)
              : $(
                  "header",
                  { className: "topbar" },
                  $("h1", null, title),
                  $(
                    "div",
                    { className: "topright" },
                    this.ownerFilter(),
                    $(
                      "span",
                      { className: "release-version sr181" },
                      AXIS_RELEASE,
                    ),
                    privacyButton182(this),
                  ),
                ),
            data.demo &&
              $(
                "div",
                { className: "demo-banner" },
                $("span", null, "Sample data"),
                button(
                  "Start fresh",
                  () => {
                    if (confirm("Replace sample data with an empty workspace?"))
                      this.reset(empty());
                  },
                  "text",
                ),
              ),
            $(
              "div",
              {
                className: "content",
                id: "workspace53",
                tabIndex: -1,
                "data-page": page,
              },
              warn &&
                $("div", { className: "warning182", role: "alert" }, status),
              this.state.status18 &&
                card(
                  "Save status",
                  "",
                  $(Save18, { app: this, status, data }),
                  statusKey182(),
                ),
              road &&
                this.state.panel181 &&
                $(
                  "div",
                  { className: "line181" },
                  privacyButton182(this),
                  $(
                    "span",
                    { className: "release-version sr181" },
                    AXIS_RELEASE,
                  ),
                ),
              road && this.state.panel181 && this.ownerFilter(),
              page === "overview" && !data.accounts.length
                ? start40(this)
                : this.pageContent(page),
            ),
          ),
          this.modal(),
          toast &&
            $(
              "div",
              { className: "toast", role: "status" },
              $("span", null, toast),
              /Undo available/i.test(toast) &&
                this.structuralUndo &&
                button("Undo", () => this.undoStructure(), "text", {
                  "aria-label": "Undo saved activity",
                }),
            ),
          this.state.hidden18 && privacy18(this),
        );
      },
    },
  };
};
