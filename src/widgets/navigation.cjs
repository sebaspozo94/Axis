"use strict";
module.exports = function createNavigation({
  $,
  F6,
  R,
  activityDefaults,
  axis160Today,
  box,
  button,
  card,
  deck,
  displayPrice,
  fold,
  hint18,
  managed294,
  metrics181,
  note,
  orderedAccounts22,
  pages,
  reserve66,
  stack18,
  tabs181,
  v6Row,
  v7Cached,
  v7Line,
}) {
  class Order22 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { ids: null };
    }
    render() {
      const { app, s } = this.props,
        accounts = managed294(s),
        byId = new Map(accounts.map((a) => [a.id, a]));
      const changed = this.state.ids && this.state.base === s;
      const ids = changed ? this.state.ids : accounts.map((a) => a.id);
      const move = (i, j) => {
        const next = ids.slice();
        next.splice(j, 0, ...next.splice(i, 1));
        this.setState({ ids: next, base: s });
      };
      const save = async () => {
        if (app.state.data !== s || app.saving) return;
        await app.structure(
          orderedAccounts22(s, ids),
          "Account order updated.",
        );
      };
      if (ids.length < 2) return null;
      return fold(
        "Account order",
        $(
          "p",
          { className: "fine" },
          "Choose a position to move an account. Dashboard and Accounts keep their groups and use this order within each group. Linked lending follows its parent.",
        ),
        ...ids.map((id, i) => {
          const a = byId.get(id);
          return $(
            "label",
            { key: id, className: "order22" },
            $(
              "span",
              null,
              $("b", null, a.name),
              $(
                "small",
                null,
                a.type +
                  (a.archived ? " · Archived" : a.closed ? " · Closed" : ""),
              ),
            ),
            $(
              "select",
              {
                "aria-label": "Position of " + a.name,
                value: i + 1,
                onChange: (e) => move(i, Number(e.target.value) - 1),
              },
              ...ids.map((_, j) =>
                $("option", { key: j, value: j + 1 }, String(j + 1)),
              ),
            ),
          );
        }),
        $(
          "div",
          { className: "page-actions" },
          button("Save order", save, "primary", {
            disabled: !changed || app.state.busy,
          }),
          button("Cancel", () => this.setState({ ids: null }), "text", {
            disabled: !changed,
          }),
        ),
      );
    }
  }
  class Axis76SavedViews extends R.Component {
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
        const rows = await window.FolioVault.activityViews();
        if (this.live) this.setState({ rows, error: "" });
      } catch (e) {
        if (this.live)
          this.setState({
            error:
              "Saved views unavailable. Existing preferences were not changed.",
          });
      }
    }
    async change(kind, name) {
      if (this.state.busy) return;
      this.setState({ busy: true, error: "" });
      try {
        const rows = await window.FolioVault.changeActivityViews({
          kind,
          name,
          filters: this.props.filters,
        });
        if (this.live) this.setState({ rows, name: "", busy: false });
      } catch (e) {
        if (this.live) this.setState({ busy: false, error: e.message });
      }
    }
    render() {
      const { rows, name, busy, error } = this.state,
        app = this.props.app;
      return $(
        "div",
        { className: "stack" },
        $(
          "small",
          { className: "fine" },
          "Up to five named views, encrypted on this device. They survive reloads, but are not synchronized or included in backups.",
        ),
        $(
          "form",
          {
            className: "stack",
            onSubmit: (e) => {
              e.preventDefault();
              if (
                rows.some((r) => r.name === name.trim()) &&
                !confirm("Replace this saved view?")
              )
                return;
              this.change("save", name);
            },
          },
          $(
            "label",
            { className: "field" },
            $("span", null, "View name"),
            $("input", {
              value: name,
              maxLength: 40,
              required: true,
              onChange: (e) => this.setState({ name: e.target.value }),
            }),
          ),
          $(
            "button",
            { className: "btn secondary", type: "submit", disabled: busy },
            "Save current view",
          ),
        ),
        error && $("p", { className: "negative", role: "alert" }, error),
        ...rows.map((r) =>
          $(
            "div",
            { className: "page-actions", key: r.name },
            button(
              r.name,
              () =>
                app.setState({
                  ...activityDefaults,
                  ...F6.filterView(r.filters),
                  activityFiltersOpen: true,
                  activityPage: 0,
                  activitySelected: [],
                  activityBulk: false,
                }),
              "secondary",
              { disabled: busy },
            ),
            button(
              "Delete",
              () => {
                if (
                  confirm(
                    "Delete saved view " + r.name + "? No transactions change.",
                  )
                )
                  this.change("remove", r.name);
              },
              "danger text",
              { disabled: busy, "aria-label": "Delete saved view " + r.name },
            ),
          ),
        ),
      );
    }
  }
  class ToolFinder32 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { search: "" };
    }
    render() {
      const terms = {
        accountTools: "Rename, archive and cash eligibility",
        categoryTools: "Categories, subcategories and rules",
        dataHealth: "Check records and duplicates",
        valuations: "Review quotes and historical prices",
        exchangePage: "Import statements or export records",
        backupTools: "Create or restore a backup",
        sync: "Sync settings and recovery",
        loans: "Track loans and repayments",
        appearance: "Theme, chart style, growth periods and preferences",
        customize: "Dashboard layout, sections, summary cards and Quick Access",
      };
      const matches = pages.filter(
        ([id, name]) =>
          terms[id] &&
          (name + " " + terms[id])
            .toLowerCase()
            .includes(this.state.search.trim().toLowerCase()),
      );
      return stack18(
        $("input", {
          type: "search",
          "aria-label": "Search advanced tools",
          placeholder: "Search prices, backups, categories…",
          value: this.state.search,
          onChange: (e) => this.setState({ search: e.target.value }),
        }),
        ...matches.map(([id, name]) =>
          $(
            "div",
            { key: id },
            v6Row(name, terms[id], "", () => this.props.app.go(id)),
          ),
        ),
        !matches.length && hint18("No match. Try a shorter search."),
      );
    }
  }
  class Axis160History extends R.Component {
    constructor(p) {
      super(p);
      this.state = {
        symbol: p.symbol || "",
        from: "",
        to: "",
        busy: false,
        preview: null,
        message: "",
        accept: false,
      };
      this.mounted = true;
    }
    componentDidMount() {
      this.props.app.historyPanel66 = this;
    }
    componentWillUnmount() {
      this.mounted = false;
      this.controller?.abort();
      this.props.app.historyPanel66 = null;
    }
    get targets() {
      return v7Cached(
        this.props.app.state.data,
        "axis160-targets-" + axis160Today(),
        () =>
          window.AxisHistorical.targets(
            this.props.app.state.data,
            axis160Today(),
          ),
      );
    }
    selection() {
      const t =
        this.targets.find((t) => t.symbol === this.state.symbol) ||
        this.targets.find((t) => t.kind !== "manual") ||
        this.targets[0];
      return {
        t,
        from: this.state.from || t?.from || "",
        to: this.state.to || t?.to || "",
      };
    }
    reset(p = {}) {
      this.setState({ preview: null, accept: false, message: "", ...p });
    }
    async keySave(key) {
      const app = this.props.app;
      if (
        app.saving ||
        app.quoteBusy ||
        app.marketPrefsPending ||
        this.state.busy
      )
        return;
      app.fillController66?.abort();
      app.marketPrefsPending = true;
      this.setState({ busy: true, message: "" });
      try {
        await window.FolioVault.saveMarketPrefs({
          ...window.FolioVault.marketPrefs(),
          historyKey: key,
        });
        if (app.alive) app.setState({ fillError66: "" });
        if (this.mounted)
          this.setState({
            message: key
              ? "Twelve Data connected for fallback quotes and history."
              : "Twelve Data key removed.",
          });
      } catch {
        if (this.mounted)
          this.setState({
            message: "Could not save historical price settings.",
          });
      } finally {
        app.marketPrefsPending = false;
        if (this.mounted) this.setState({ busy: false });
      }
    }
    async retrieve() {
      const app = this.props.app,
        { t, from, to } = this.selection(),
        H = window.AxisHistorical,
        base = app.state.data,
        today = axis160Today();
      if (
        this.state.busy ||
        app.saving ||
        app.quoteBusy ||
        app.marketPrefsPending ||
        app.state.busy ||
        app.state.modal
      )
        return;
      let jobs;
      try {
        jobs = H.plan(t, from, to);
      } catch (e) {
        return this.setState({ message: e.message, preview: null });
      }
      const key = window.FolioVault.marketPrefs()?.historyKey || "";
      if (t.kind === "stock" && !key)
        return this.setState({
          message:
            "Save a free Twelve Data key before requesting stocks or ETFs.",
        });
      if (!jobs.length)
        return this.setState({
          message:
            "No missing candidate dates within the selected holding periods.",
          preview: null,
        });
      app.fillController66?.abort();
      this.controller = new AbortController();
      this.setState({
        busy: true,
        preview: null,
        accept: false,
        message: "Requesting 0 / " + jobs.length + " windows…",
      });
      const rows = [],
        errors = [];
      let done = 0;
      try {
        for (const job of jobs) {
          if (this.controller.signal.aborted || !this.mounted) break;
          try {
            if (job.kind === "stock") await reserve66(this.controller.signal);
            rows.push(
              ...(await H.fetchWindow(job, key, fetch, this.controller.signal)),
            );
          } catch (e) {
            errors.push(job.from + " → " + job.to + ": " + e.message);
            if (/rate limit|access denied|cancelled/.test(e.message)) break;
          }
          done++;
          if (this.mounted)
            this.setState({
              message: "Checked " + done + " / " + jobs.length + " windows…",
            });
        }
        if (!this.mounted || this.controller.signal.aborted) return;
        if (base !== app.state.data || today !== axis160Today())
          return this.setState({
            message: "Ledger or date changed. Fetch again before saving.",
          });
        const prepared = H.prepare(base, rows, today);
        this.setState({
          preview: {
            base,
            today,
            rows,
            records: prepared.records,
            errors,
            symbol: t.symbol,
            kind: t.kind,
            checked: done,
            total: jobs.length,
            from,
            to,
          },
          message:
            prepared.count +
            " new closing prices · " +
            rows.length +
            " returned observations · " +
            errors.length +
            " request errors.",
        });
      } catch (e) {
        if (this.mounted)
          this.setState({ message: e.message || "Historical request failed." });
      } finally {
        this.controller = null;
        if (this.mounted) this.setState({ busy: false });
      }
    }
    async apply() {
      const app = this.props.app,
        p = this.state.preview,
        H = window.AxisHistorical;
      if (
        !p ||
        !p.records.length ||
        this.state.busy ||
        app.saving ||
        app.quoteBusy ||
        app.marketPrefsPending ||
        app.state.busy ||
        app.state.modal ||
        (p.kind === "stock" && !this.state.accept)
      )
        return;
      if (p.base !== app.state.data || p.today !== axis160Today())
        return this.reset({
          message: "Ledger changed. Fetch again before saving.",
        });
      this.setState({
        busy: true,
        message: "Saving encrypted price observations…",
      });
      try {
        const x = H.prepare(app.state.data, p.rows, axis160Today());
        if (x.count !== p.records.length)
          throw Error("Price observations changed. Fetch again.");
        await app.save(x.next);
        if (this.mounted)
          this.setState({
            preview: null,
            accept: false,
            message:
              x.count +
              " historical prices saved. Cash, quantities and trade records unchanged.",
          });
      } catch (e) {
        if (this.mounted)
          this.setState({
            message: e.message || "No new prices confirmed saved.",
          });
      } finally {
        if (this.mounted) this.setState({ busy: false });
      }
    }
    render() {
      const app = this.props.app,
        { t, from, to } = this.selection(),
        p = this.state.preview,
        busy = this.state.busy,
        targets = this.targets,
        key = window.FolioVault.marketPrefs?.()?.historyKey;
      return card(
        "Fill missing prices",
        "Stocks, ETFs and funds via Twelve Data · Crypto via Coinbase Exchange",
        $(
          "p",
          { className: "fine" },
          "Daily saving fills missing closes through yesterday for recorded holding periods, including sold assets. Existing prices stay unchanged. You can also preview a range below.",
        ),
        $(
          "details",
          null,
          $(
            "summary",
            null,
            key ? "Twelve Data key connected" : "Set up Twelve Data",
          ),
          $(
            "p",
            { className: "fine" },
            "This device uses the same key for automatic fallback quotes and historical prices. Coverage depends on your plan. The encrypted key stays on this device and is used only with Twelve Data. Crypto uses public USD pairs.",
          ),
          $(
            "a",
            {
              href: "https://twelvedata.com/register",
              target: "_blank",
              rel: "noopener noreferrer",
              style: { color: "var(--accent)" },
            },
            "Create a Twelve Data key",
          ),
          $(
            "form",
            {
              onSubmit: (e) => {
                e.preventDefault();
                const form = e.currentTarget,
                  k = form.elements.historyKey.value.trim();
                if (k) {
                  this.keySave(k);
                  form.reset();
                }
              },
            },
            $(
              "label",
              { className: "field" },
              $("span", null, "Twelve Data API key"),
              $("input", {
                name: "historyKey",
                type: "password",
                autoComplete: "off",
                maxLength: 256,
                required: true,
              }),
            ),
            $(
              "div",
              { className: "page-actions" },
              $(
                "button",
                { type: "submit", className: "btn secondary", disabled: busy },
                "Save Twelve Data key",
              ),
              key &&
                button(
                  "Forget Twelve Data key",
                  () => this.keySave(""),
                  "text",
                  { disabled: busy },
                ),
            ),
          ),
        ),
        !t
          ? $(
              "p",
              { className: "fine" },
              "No recorded investment holding periods.",
            )
          : $(
              "div",
              { className: "stack" },
              $(
                "label",
                { className: "field" },
                $("span", null, "Asset"),
                $(
                  "select",
                  {
                    "aria-label": "Historical asset",
                    value: t.symbol,
                    disabled: busy,
                    onChange: (e) =>
                      this.reset({ symbol: e.target.value, from: "", to: "" }),
                  },
                  ...targets.map((x) =>
                    $(
                      "option",
                      { key: x.symbol, value: x.symbol },
                      x.symbol +
                        " · " +
                        (x.kind === "stock"
                          ? "Stock / ETF"
                          : x.kind === "crypto"
                            ? "Crypto"
                            : "Manual only"),
                    ),
                  ),
                ),
              ),
              v7Line("Recorded holding period", t.from + " → " + t.to),
              v7Line("Dates with saved prices", String(t.saved)),
              $(
                "div",
                { className: "filter-grid" },
                $(
                  "label",
                  { className: "field" },
                  $("span", null, "From"),
                  $("input", {
                    type: "date",
                    "aria-label": "Historical from",
                    value: from,
                    min: t.from,
                    max: t.to,
                    disabled: busy,
                    onChange: (e) => this.reset({ from: e.target.value }),
                  }),
                ),
                $(
                  "label",
                  { className: "field" },
                  $("span", null, "Through"),
                  $("input", {
                    type: "date",
                    "aria-label": "Historical through",
                    value: to,
                    min: t.from,
                    max: t.to,
                    disabled: busy,
                    onChange: (e) => this.reset({ to: e.target.value }),
                  }),
                ),
              ),
              $(
                "p",
                { className: "fine" },
                "Daily closing prices only. Market holidays and unavailable symbols may have gaps. Unadjusted prices require share quantities consistent with historical splits. Lending valuations remain manual.",
              ),
              $(
                "div",
                { className: "page-actions" },
                button(
                  busy ? "Working…" : "Preview missing prices",
                  () => this.retrieve(),
                  "primary",
                  { disabled: busy || !!app.state.busy || t.kind === "manual" },
                ),
                busy &&
                  this.controller &&
                  button(
                    "Cancel request",
                    () => {
                      this.controller.abort();
                      this.setState({
                        message: "Request cancelled. Nothing saved.",
                      });
                    },
                    "text",
                  ),
              ),
              this.state.message &&
                $(
                  "p",
                  { role: "status", className: "fine" },
                  this.state.message,
                ),
              p &&
                $(
                  "div",
                  { className: "stack" },
                  $(
                    "h3",
                    null,
                    "Review " +
                      p.symbol +
                      " · " +
                      p.records.length +
                      " new prices",
                  ),
                  v7Line("Requested range", p.from + " → " + p.to),
                  v7Line("Windows checked", p.checked + " / " + p.total),
                  ...p.errors.map((x, i) =>
                    $("p", { key: i, className: "warning" }, x),
                  ),
                  p.records.length > 0 &&
                    $(
                      "div",
                      { className: "stack" },
                      ...p.records
                        .slice(0, 4)
                        .map((r) => v7Line(r.date, displayPrice(r.price))),
                      p.records.length > 4 &&
                        $(
                          "small",
                          null,
                          "… " +
                            (p.records.length - 4) +
                            " more; latest " +
                            p.records.at(-1).date +
                            " · " +
                            displayPrice(p.records.at(-1).price),
                        ),
                      p.kind === "stock" &&
                        $(
                          "label",
                          { className: "check-label" },
                          $("input", {
                            type: "checkbox",
                            checked: this.state.accept,
                            onChange: (e) =>
                              this.setState({ accept: e.target.checked }),
                          }),
                          "I have checked that recorded share quantities are consistent with historical stock splits.",
                        ),
                      $(
                        "div",
                        { className: "page-actions" },
                        button(
                          "Save " + p.records.length + " prices",
                          () => this.apply(),
                          "primary",
                          {
                            disabled:
                              busy ||
                              (p.kind === "stock" && !this.state.accept),
                          },
                        ),
                        button("Discard preview", () => this.reset(), "text", {
                          disabled: busy,
                        }),
                      ),
                    ),
                ),
            ),
      );
    }
  }
  class Lazy18 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { open: false };
    }
    render() {
      return $(
        "details",
        {
          className: "collapse",
          ref: (el) => {
            if (el) el.ontoggle = () => this.setState({ open: el.open });
          },
        },
        $("summary", null, this.props.title),
        this.state.open && stack18(this.props.render()),
      );
    }
  }
  class Save18 extends R.Component {
    constructor(p) {
      super(p);
      this.state = {};
    }
    async refresh() {
      const k = ++this.req;
      try {
        const data = await window.FolioVault.recoveryInfo();
        if (this.req === k) this.setState({ data, error: false });
      } catch {
        if (this.req === k) this.setState({ error: true });
      }
    }
    componentDidMount() {
      this.req = 0;
      this.refresh();
    }
    componentWillUnmount() {
      this.req++;
    }
    componentDidUpdate(prev) {
      if (prev.status !== this.props.status || prev.data !== this.props.data)
        this.refresh();
    }
    render() {
      const { app } = this.props,
        { data: d, error } = this.state,
        when = (t) => (t ? new Date(t).toLocaleString() : "No record");
      if (error || !d)
        return hint18(
          error ? "Status unavailable. Reopen to retry." : "Checking device…",
        );
      return stack18(
        v7Line(
          "Device",
          d.current
            ? app.state.saveStatus
            : "Changed in another tab · reload before editing",
        ),
        v7Line(
          "Cloud",
          d.pending === null
            ? "Not linked"
            : d.pending
              ? "Changes pending"
              : d.sync?.status || "No pending changes",
        ),
        v7Line("Last successful sync", when(d.sync?.lastSuccess)),
        v7Line("Backup prepared", when(d.backup?.preparedAt)),
        v7Line("Backup verified", when(d.backup?.verifiedAt)),
        v7Line("Recovery points", String(d.points.length)),
        d.warning && hint18(d.warning),
        d.pending !== null &&
          button("Sync now", () => app.syncNow(), "secondary", {
            disabled: app.state.busy || !d.current || !navigator.onLine,
          }),
        button("Recovery and backups ›", () => app.go("backupTools"), "text"),
      );
    }
  }
  class Sort181 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { mode: p.mode, direction: p.direction };
    }
    componentDidMount() {
      this.el?.focus();
    }
    render() {
      const { mode, direction } = this.state,
        p = this.props;
      const group = (label, keys) =>
        box(
          label,
          ...keys.map((k) =>
            $(
              "button",
              {
                key: k,
                type: "button",
                className: "choice181",
                onClick: () => this.setState({ mode: k }),
                "aria-pressed": mode === k,
              },
              metrics181[k],
              $("b", null, k === mode ? "✓" : "○"),
            ),
          ),
        );
      return $(
        "div",
        {
          className: "overlay",
          onClick: (e) => {
            if (e.target === e.currentTarget) p.close();
          },
          onKeyDown: (e) => {
            if (e.key === "Escape") p.close();
          },
        },
        $(
          "section",
          {
            className: "modal sort181",
            role: "dialog",
            "aria-modal": true,
            "aria-label": "Sort assets",
            tabIndex: -1,
            ref: (e) => (this.el = e),
          },
          deck(
            $(
              "div",
              { className: "top181" },
              $("h1", null, "Sort assets"),
              button("×", p.close, "text", { "aria-label": "Close sorting" }),
            ),
            tabs181(
              "Sort direction",
              [
                ["desc", "High to low"],
                ["asc", "Low to high"],
              ],
              direction,
              (v) => this.setState({ direction: v }),
            ),
            group("Position size", ["value", "weight"]),
            group("Performance", [
              "day",
              "percent",
              "total",
              "lifetime",
              "return",
              "income",
              "drift",
            ]),
            note(
              mode === "drift"
                ? "Select one investment account to compare its targets in percentage points."
                : mode === "total"
                  ? "Includes dividends and staking rewards"
                  : mode === "lifetime"
                    ? "Includes dividends and staking rewards. Lifetime gains divided by purchases including fees. Unavailable for external transfers."
                    : "Daily % compares the latest and prior unit prices. Unavailable values sort last.",
            ),
            button(
              "Apply and remember",
              () => {
                p.apply(mode, direction);
                p.close();
              },
              "primary",
            ),
          ),
        ),
      );
    }
  }
  return {
    Order22,
    Axis76SavedViews,
    ToolFinder32,
    Axis160History,
    Lazy18,
    Save18,
    Sort181,
  };
};
