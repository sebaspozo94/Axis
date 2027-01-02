"use strict";
module.exports = function createSafety({
  $,
  R,
  axis66BackupLimit,
  button,
  card,
  field,
  fold,
  iso,
  v7Line,
}) {
  class AxisRecoveryPanel extends R.Component {
    constructor(props) {
      super(props);
      this.state = { info: null, error: "", busy: false };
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
        const info = await window.FolioVault.recoveryInfo();
        if (this.live) this.setState({ info, error: "" });
      } catch (e) {
        if (this.live)
          this.setState({ error: "Recovery information unavailable." });
      }
    }
    async create() {
      this.setState({ busy: true });
      try {
        await window.FolioVault.createRecovery();
        await this.refresh();
      } catch (e) {
        if (this.live)
          this.setState({
            error:
              "Could not create recovery point. Export an encrypted backup.",
          });
      } finally {
        if (this.live) this.setState({ busy: false });
      }
    }
    render() {
      const { info, error, busy } = this.state,
        fmt = (v) => (v ? new Date(v).toLocaleString() : "Not recorded");
      if (this.props.syncOnly) {
        const x = info?.sync;
        return card(
          "Sync diagnostics",
          "This device only",
          v7Line("Last attempt", fmt(x?.lastAttempt)),
          v7Line("Last successful sync", fmt(x?.lastSuccess)),
          v7Line("Last result", x?.status || "Not recorded"),
          button("Refresh status", () => this.refresh()),
          $(
            "p",
            { className: "fine" },
            "If a conflict occurs, stop editing both devices. Export encrypted backups from both, verify them in Recovery, and compare the affected records before attempting another sync. Do not erase, rejoin or blindly retry. A successful sync here does not by itself verify the other device; compare its latest successful sync and recent activities.",
          ),
        );
      }
      return card(
        "Recovery points",
        "Up to five encrypted snapshots on this device",
        info &&
          v7Line(
            "Local revision",
            info.current
              ? "Current when checked"
              : "Changed in another tab — reload before editing",
          ),
        info && v7Line("Last backup prepared", fmt(info.backup?.preparedAt)),
        info && v7Line("Last backup verified", fmt(info.backup?.verifiedAt)),
        info &&
          v7Line(
            "Cloud sync status",
            info.pending === null
              ? "Not connected"
              : info.pending
                ? "Local changes pending"
                : "No local changes since last recorded sync",
          ),
        info &&
          v7Line(
            "Cross-tab write coordination",
            info.crossTabLock
              ? "Browser lock + revision check"
              : "Revision check only",
          ),
        info && v7Line("Last successful sync", fmt(info.sync?.lastSuccess)),
        info &&
          $(
            "p",
            { className: "fine" },
            "Prepared does not confirm that a file was saved to your device. Verification does not restore records or confirm a backup is the newest copy.",
          ),
        $(
          "p",
          { className: "fine" },
          "Automatically saves the previous ledger before the first edit or sync of each UTC day and before a restore or reset. Keep AXIS open in only one editing tab. Recovery files exclude sync credentials. Export a copy outside this browser for disaster recovery.",
        ),
        info?.warning && $("p", { role: "alert" }, info.warning),
        error && $("p", { role: "alert" }, error),
        button("Create recovery point", () => this.create(), "secondary", {
          disabled: busy,
        }),
        button("Refresh list", () => this.refresh()),
        ...(info?.points || []).map((p) =>
          $(
            "div",
            { key: p.id, className: "page-actions" },
            $("span", null, fmt(p.createdAt)),
            button("Download", async () => {
              try {
                await window.FolioVault.downloadRecovery(p.id);
              } catch {
                if (this.live)
                  this.setState({ error: "Recovery point unavailable." });
              }
            }),
          ),
        ),
        info &&
          !info.points.length &&
          $(
            "p",
            { className: "fine" },
            "No recovery points yet. Download a point, then use Restore encrypted backup only after reviewing the current ledger.",
          ),
      );
    }
  }
  class Axis31BackupVerifier extends R.Component {
    constructor(p) {
      super(p);
      this.state = { busy: false, result: null, error: "" };
    }
    componentDidMount() {
      this.live = true;
    }
    componentWillUnmount() {
      this.live = false;
    }
    async verify(e) {
      e.preventDefault();
      if (this.state.busy) return;
      const f = e.currentTarget,
        file = f.elements.verifyBackup.files[0],
        password = f.elements.verifyPassword.value;
      if (!file || !password) {
        this.setState({
          error:
            "Choose an encrypted backup and enter its local vault password.",
          result: null,
        });
        return;
      }
      f.elements.verifyPassword.value = "";
      this.setState({ busy: true, result: null, error: "" });
      try {
        if (file.size > axis66BackupLimit)
          throw Error("Backup exceeds the 100 MB file limit.");
        const data = await window.FolioVault.readBackup(
            JSON.parse(await file.text()),
            password,
          ),
          current = window.FolioVault.data;
        if (!current) throw Error("Vault locked.");
        const result = {
          accounts: data.accounts.length,
          activities: data.transactions.filter((t) => t.type !== "price")
            .length,
          prices: data.transactions.filter((t) => t.type === "price").length,
          same: window.FolioSync.eq(
            window.FolioSync.clean(data),
            window.FolioSync.clean(current),
          ),
          date: iso(),
        };
        await window.FolioVault.markBackupVerified?.();
        if (this.live) this.setState({ result });
      } catch (err) {
        if (this.live)
          this.setState({
            error:
              "Could not verify backup. Check the file, its size (100 MB maximum) and password. No records were changed.",
          });
      } finally {
        if (this.live) this.setState({ busy: false });
      }
    }
    render() {
      const { result, error, busy } = this.state;
      return card(
        "Verify encrypted backup",
        "Read-only recovery rehearsal",
        $(
          "p",
          { className: "fine" },
          "Open a backup with its original local vault password and validate its structure. Compare it with the current ledger without restoring, saving or synchronizing it. A different backup can be valid but older.",
        ),
        $(
          "form",
          { onSubmit: (e) => this.verify(e), className: "stack" },
          $(
            "label",
            { className: "field" },
            $("span", null, "Encrypted backup file"),
            $("input", {
              name: "verifyBackup",
              type: "file",
              accept: ".json,application/json",
              required: true,
            }),
          ),
          field("Backup password", "verifyPassword", { type: "password" }),
          $(
            "button",
            { type: "submit", className: "btn primary", disabled: busy },
            busy ? "Verifying…" : "Verify without restoring",
          ),
        ),
        error && $("p", { className: "negative", role: "alert" }, error),
        result &&
          $(
            "div",
            { className: "stack", role: "status" },
            $("b", null, "Backup decrypted and validated"),
            v7Line("Accounts", String(result.accounts)),
            v7Line(
              "Activities / prices",
              result.activities + " / " + result.prices,
            ),
            v7Line(
              "Matches current ledger",
              result.same ? "Yes" : "No — a different snapshot",
            ),
            $(
              "p",
              { className: "fine" },
              "No replacement or sync was performed. Keep the encrypted file outside the browser.",
            ),
          ),
      );
    }
  }
  class Axis76ConflictReview extends R.Component {
    constructor(p) {
      super(p);
      this.state = {
        review: null,
        choices: {},
        busy: false,
        error: "",
        progress: "",
      };
    }
    componentDidMount() {
      this.live = true;
    }
    componentWillUnmount() {
      this.live = false;
    }
    async inspect() {
      if (this.state.busy) return;
      this.setState({ review: null, choices: {}, busy: true, error: "" });
      try {
        const review = await window.FolioVault.previewConflicts((progress) => {
          if (this.live) this.setState({ progress });
        });
        if (this.live) this.setState({ review, busy: false, progress: "" });
      } catch (e) {
        if (this.live)
          this.setState({ busy: false, error: e.message, progress: "" });
      }
    }
    async apply() {
      const { review, choices, busy } = this.state;
      if (
        busy ||
        !review ||
        !review.conflicts.length ||
        review.conflicts.some(
          (c) => !c.canResolve || !["local", "remote"].includes(choices[c.key]),
        )
      )
        return;
      if (
        !confirm(
          "Apply the selected record versions and synchronize? The local ledger is checkpointed first. Cloud history retains earlier encrypted revisions. Review all selections before proceeding.",
        )
      )
        return;
      this.setState({ busy: true, error: "" });
      const ok = await this.props.app.syncNow({
        resolution: {
          sha: review.sha,
          revision: review.revision,
          localHash: review.localHash,
          baseHash: review.baseHash,
          choices,
        },
      });
      if (this.live)
        this.setState({
          busy: false,
          review: null,
          choices: {},
          error: ok
            ? ""
            : "Resolution did not complete. See synchronization status and refresh the comparison.",
        });
    }
    render() {
      const { review, choices, busy, error, progress } = this.state,
        blocked = review?.conflicts.some((c) => !c.canResolve),
        ready =
          review?.conflicts.length > 0 &&
          !blocked &&
          review.conflicts.every((c) =>
            ["local", "remote"].includes(choices[c.key]),
          ),
        show = (x) =>
          x === null ? "Deleted / not present" : JSON.stringify(x, null, 2);
      return card(
        "Sync conflict review",
        "Read-only comparison until explicitly applied",
        $(
          "p",
          { className: "fine" },
          "Compare conflicting ordinary cash records and their classification together. Trades, linked records and structural conflicts require manual reconciliation. Export and verify encrypted backups first.",
        ),
        button(
          busy ? "Working…" : "Compare conflicting records",
          () => this.inspect(),
          "secondary",
          {
            disabled:
              busy || this.props.app.state.busy || !window.FolioVault.linked(),
          },
        ),
        progress && $("p", { role: "status" }, progress),
        error && $("p", { className: "negative", role: "alert" }, error),
        review &&
          $(
            "div",
            { className: "stack" },
            v7Line("Cloud revision", String(review.revision)),
            v7Line("Conflicts", String(review.conflicts.length)),
            !review.conflicts.length &&
              $(
                "p",
                { className: "fine" },
                "No conflicting changes found. Use normal synchronization.",
              ),
            ...review.conflicts
              .slice(0, 100)
              .map((c) =>
                $(
                  "div",
                  { className: "v7-note", key: c.key },
                  $("b", null, c.key),
                  c.canResolve
                    ? $(
                        "div",
                        { className: "stack" },
                        fold(
                          "This device",
                          $(
                            "pre",
                            {
                              style: {
                                whiteSpace: "pre-wrap",
                                overflowWrap: "anywhere",
                              },
                            },
                            show(c.local),
                          ),
                        ),
                        fold(
                          "GitHub copy",
                          $(
                            "pre",
                            {
                              style: {
                                whiteSpace: "pre-wrap",
                                overflowWrap: "anywhere",
                              },
                            },
                            show(c.remote),
                          ),
                        ),
                        $(
                          "label",
                          { className: "field" },
                          $("span", null, "Keep record version"),
                          $(
                            "select",
                            {
                              value: choices[c.key] || "",
                              onChange: (e) =>
                                this.setState({
                                  choices: {
                                    ...choices,
                                    [c.key]: e.target.value,
                                  },
                                }),
                            },
                            $("option", { value: "" }, "Choose explicitly"),
                            $("option", { value: "local" }, "This device"),
                            $("option", { value: "remote" }, "GitHub copy"),
                          ),
                        ),
                      )
                    : $(
                        "p",
                        { className: "negative" },
                        "Manual review required; automatic resolution blocked.",
                      ),
                ),
              ),
            review.conflicts.length > 100 &&
              $(
                "p",
                { className: "negative" },
                "More than 100 conflicts. Manual reconciliation required.",
              ),
            blocked &&
              $(
                "p",
                { className: "negative" },
                "At least one conflict is not eligible. Nothing will be written.",
              ),
            button(
              "Apply selected versions and sync",
              () => this.apply(),
              "primary",
              {
                disabled:
                  busy ||
                  this.props.app.state.busy ||
                  !ready ||
                  review.conflicts.length > 100,
              },
            ),
          ),
      );
    }
  }
  return { AxisRecoveryPanel, Axis31BackupVerifier, Axis76ConflictReview };
};
