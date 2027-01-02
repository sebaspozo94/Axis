"use strict";
module.exports = function createSettings({
  $,
  AXIS_RELEASE,
  button,
  card,
  deck,
  hint18,
  members40,
  pick18,
  pref18,
  simple40,
  store18,
  sub,
  v110ChartFormat,
  v110SetChartFormat,
  v111HideZero,
  v111Pref,
  v111SetPref,
  v6Row,
}) {
  function privacy18(app) {
    return $(
      "div",
      {
        className: "a18-shield",
        role: "dialog",
        "aria-label": "Privacy mode",
        "aria-modal": true,
      },
      $("strong", null, "AXIS · Private"),
      hint18("Balances and activity hidden"),
      button("Show Axis", () => app.setState({ hidden18: false }), "primary", {
        autoFocus: true,
      }),
    );
  }
  function display18(app) {
    const mode = app.state.density18 || pref18("density", "detailed");
    return card(
      "Display preferences",
      "Applies to this device",
      pick18(
        "Screen density",
        mode,
        [
          ["compact", "Compact"],
          ["detailed", "Detailed"],
        ],
        (v) => {
          store18("density", v);
          app.setState({ density18: v });
        },
      ),
      hint18(
        "Use the eye to hide balances. On tool screens, open Privacy and owner first. Lock the vault when leaving this device.",
      ),
    );
  }
  return {
    helpers: { privacy18 },
    enumerable: ["more", "themeAndChartSettings", "appearance", "settings"],
    methods: {
      more: function () {
        return this.settings();
      },
      themeAndChartSettings: function () {
        const format = v110ChartFormat(),
          choose = (f) => {
            v110SetChartFormat(f);
            this.forceUpdate();
          };
        return $(
          "div",
          { className: "stack" },
          this.themeSettings(),
          card(
            "Chart style",
            "Choose one style for all allocation and distribution charts, including Activity, Budget and Reports.",
            $(
              "div",
              {
                className: "segmented v110-chart-options",
                role: "group",
                "aria-label": "Chart style",
              },
              ...["treemap", "pie"].map((f) =>
                button(
                  f === "treemap" ? "Treemap" : "Pie / donut",
                  () => choose(f),
                  format === f ? "selected" : "secondary",
                  { "aria-pressed": format === f },
                ),
              ),
            ),
            $(
              "p",
              { className: "fine" },
              "Saved on this device. No financial data or chart totals change.",
            ),
          ),
        );
      },
      appearance: function () {
        const period = v111Pref("period");
        return $(
          "div",
          { className: "stack" },
          display18(this),
          this.themeAndChartSettings(),
          card(
            "Growth display period",
            "One period across Dashboard, Accounts and account details.",
            $(
              "div",
              { className: "segmented" },
              ...["year", "lifetime"].map((v) =>
                button(
                  v === "year" ? "Current year (YTD)" : "Lifetime",
                  () => {
                    v111SetPref("period", v);
                    this.forceUpdate();
                  },
                  period === v ? "selected" : "secondary",
                  { "aria-pressed": period === v },
                ),
              ),
            ),
            $(
              "p",
              { className: "fine" },
              "Net worth growth is balance change. Savings show earnings; investments show trading gains and attributed earnings less fees, not deposits or withdrawals. YTD subtracts the prior year-end cumulative amount. Checking and credit cards show balances only. History chart range is independent.",
            ),
          ),
          card(
            "Account visibility",
            "Zero-balance accounts can be hidden without changing totals or history.",
            $(
              "label",
              { className: "check-label" },
              $("input", {
                type: "checkbox",
                checked: v111HideZero(),
                onChange: (e) => {
                  v111SetPref("hideZero", e.target.checked);
                  this.forceUpdate();
                },
              }),
              "Hide zero-balance active accounts",
            ),
            $(
              "p",
              { className: "fine" },
              "Archived and closed accounts remain accessible under Other accounts.",
            ),
          ),
        );
      },
      settings: function () {
        const z = this.state,
          query = (z.find85 || "").toLowerCase().trim(),
          available = !simple40(z.data);
        const groups = [
          [
            "Personalization",
            [
              [
                "Appearance",
                "Theme, charts and growth",
                "appearance",
                "settings",
                "account visibility treemap pie colors periods",
              ],
              [
                "Customize Dashboard",
                "Cards and Quick Access",
                "customize",
                "overview",
                "layout sections shortcuts",
              ],
            ],
          ],
          [
            "Household",
            [
              [
                "Manage household",
                members40(z.data)
                  .map((m) => m.name)
                  .join(", "),
                () => this.open("house40"),
                "",
                "members ownership",
              ],
            ],
          ],
          [
            "Accounts & activity",
            [
              [
                "Manage accounts",
                "Add, merge or archive",
                "accountTools",
                "accounts",
                "close nickname",
              ],
              [
                "Manage activity",
                "Bulk edits and deletion",
                () => this.setState({ modal: { kind: "manage183" } }),
                "transactions",
                "transactions move select",
              ],
              [
                "Categories & rules",
                "Subcategories and classification",
                "categoryTools",
                "categoryTools",
                "rename",
              ],
            ],
          ],
          [
            "Data & security",
            [
              [
                "Database health",
                "Missing data and history",
                "dataHealth",
                "review",
                "validation issues",
              ],
              [
                "Import & export",
                "Preview or download records",
                "exchangePage",
                "exchangePage",
                "csv json",
              ],
              [
                "Synchronization",
                window.FolioVault.linked() ? "Connected" : "Not connected",
                "sync",
                "sync",
                "diagnostics github",
              ],
              [
                "Vault & backups",
                "Encryption and recovery",
                "backupTools",
                "backupTools",
                "restore password",
              ],
            ],
          ],
          ...(available
            ? [
                [
                  "Investments",
                  [
                    [
                      "Prices & coverage",
                      "Market data and gaps",
                      "valuations",
                      "investments",
                      "historical fill missing finnhub twelve data",
                    ],
                    [
                      "Manage investment products",
                      "",
                      () => this.open("catalog40"),
                      "",
                      "lending",
                    ],
                  ],
                ],
              ]
            : []),
        ];
        const results = groups
          .map(([title, items]) => [
            title,
            items.filter(([label, note, , , terms]) =>
              (title + " " + label + " " + note + " " + terms)
                .toLowerCase()
                .includes(query),
            ),
          ])
          .filter(([, items]) => items.length);
        return $(
          "div",
          { className: "stack axis82-hub" },
          $("input", {
            type: "search",
            placeholder: "Find a setting",
            "aria-label": "Find a setting",
            value: z.find85 || "",
            onChange: (e) => this.setState({ find85: e.target.value }),
          }),
          ...results.map(([title, items]) =>
            card(
              title,
              "",
              ...items.map(([label, note, target, icon]) => {
                const act =
                  typeof target === "function" ? target : () => this.go(target);
                return icon
                  ? v6Row(label, note, "", act, icon)
                  : deck(note && sub(note), button(label, act, "secondary"));
              }),
            ),
          ),
          !results.length && sub("No matching settings."),
          button("Lock AXIS", () => window.FolioVault.lock(), "primary"),
          $("small", null, "AXIS " + AXIS_RELEASE),
        );
      },
      themeSettings() {
        const api = window.FolioAppearance,
          current = api.get(),
          themes = api.palettes,
          choose = (v) => {
            api.set(v);
            this.forceUpdate();
          },
          preview = ([mode, name, desc, colors]) =>
            $(
              "button",
              {
                type: "button",
                className: "theme-preview " + mode,
                "aria-pressed": current === mode,
                onClick: () => choose(mode),
              },
              $("strong", null, name),
              $("small", null, desc + (current === mode ? " · Selected" : "")),
              $(
                "div",
                { className: "swatches" },
                colors.map((c) => $("i", { key: c, style: { background: c } })),
              ),
            ),
          picker = (period, label) =>
            $(
              "label",
              { className: "field" },
              $("span", null, label),
              $(
                "select",
                {
                  "aria-label": label,
                  value: api.systemPalette(period),
                  onChange: (e) => {
                    api.setSystemPalette(period, e.target.value);
                    this.forceUpdate();
                  },
                },
                ...themes.map(([k, name]) =>
                  $("option", { key: k, value: k }, name),
                ),
              ),
            );
        return $(
          "div",
          { className: "stack" },
          card(
            "Appearance",
            "Eight palettes or automatic device appearance.",
            $(
              "div",
              { className: "appearance-options" },
              button(
                "System · Automatic",
                () => choose("system"),
                current === "system" ? "selected" : "secondary",
                { "aria-pressed": current === "system" },
              ),
            ),
            current === "system" &&
              $(
                "div",
                { className: "filter-grid" },
                picker("day", "System day palette"),
                picker("night", "System night palette"),
              ),
            $(
              "div",
              { className: "appearance-preview" },
              ...themes.map(preview),
            ),
            $(
              "p",
              { className: "fine" },
              "Saved on this device. Theme changes do not modify financial data or sync settings.",
            ),
          ),
        );
      },
    },
  };
};
