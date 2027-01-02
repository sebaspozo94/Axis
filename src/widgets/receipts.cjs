"use strict";
module.exports = function createReceipts({
  $,
  R,
  V90ClassificationFields,
  axis120CashAccount,
  axis120Import,
  axis120ScheduleFingerprint,
  axis120ScheduleKey,
  button,
  classify27,
  clearCosts67,
  clearMove67,
  csv28,
  csvTable69,
  duplicates20,
  earning67,
  extras67,
  flagged27,
  fold,
  group67,
  groups29,
  headers69,
  hint18,
  id,
  image20,
  importAccounts34,
  input20,
  iso,
  lines21,
  mapping69,
  matches67,
  money,
  norm20,
  options20,
  parse20,
  pdfLines28,
  pdfRows28,
  pick20,
  prepare20,
  refundTarget67,
  review69,
  rewardOptions67,
  shotKinds20,
  similar21,
  sources412,
  stack18,
  statement69,
  statementPanel69,
  sub,
  suggest20,
  trade69,
  ungroup67,
  usd,
  v6Sign,
  v7Line,
  v90Activity,
  v90Hierarchy,
  validPostingDate,
  worker20,
}) {
  class Receipt18 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { busy: true };
    }
    componentDidMount() {
      this.live = true;
      this.run();
    }
    componentWillUnmount() {
      this.live = false;
    }
    async run(file) {
      this.setState({ busy: true, error: "" });
      try {
        const data = await window.FolioVault.receipt18(this.props.id, file);
        if (this.live) this.setState({ data, busy: false });
      } catch (e) {
        if (this.live) this.setState({ busy: false, error: e.message });
      }
    }
    download() {
      const { data } = this.state;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([Uint8Array.from(atob(data.bytes), (c) => c.charCodeAt(0))], {
          type: data.type,
        }),
      );
      a.download = "receipt." + data.type.split("/")[1];
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    }
    render() {
      const { data, busy, error } = this.state;
      return stack18(
        hint18(
          "Encrypted on this device only. Excluded from sync and backups. Remove separately before deleting this activity.",
        ),
        error && $("span", { role: "alert" }, error),
        busy
          ? hint18("Working…")
          : data
            ? stack18(
                button("Download receipt", () => this.download(), "secondary"),
                button(
                  "Remove receipt",
                  () => {
                    if (confirm("Remove this local receipt?")) this.run(null);
                  },
                  "danger",
                ),
              )
            : $(
                "label",
                { className: "field" },
                "Attach PDF, JPEG or PNG · 2 MB max",
                $("input", {
                  type: "file",
                  accept: "image/jpeg,image/png,application/pdf",
                  onChange: (e) => {
                    if (e.target.files[0]) this.run(e.target.files[0]);
                  },
                }),
              ),
      );
    }
  }
  class Axis120StatementImport extends R.Component {
    constructor(p) {
      super(p);
      this.state = { selected: [], busy: false, error: "" };
    }
    render() {
      const { app, s, account, result } = this.props,
        { selected, busy, error } = this.state,
        items = result.rows.filter((x) => x.status === "unmatched"),
        shown = items.slice(0, 100);
      if (
        !v90Hierarchy(s) ||
        !axis120CashAccount(s.accounts.find((a) => a.id === account))
      )
        return null;
      if (!items.length) return null;
      return fold(
        "Import unmatched statement rows · " + items.length,
        $(
          "p",
          { className: "fine" },
          "Select only genuine new ordinary expenses, income or incoming reimbursements. Skip transfers, card payments, security trades, corrections and ambiguous rows. Review the original statement. Nothing is posted automatically. First 100 unmatched rows shown; rerun the match for remaining rows.",
        ),
        $(
          "form",
          {
            onSubmit: async (e) => {
              e.preventDefault();
              if (busy || app.saving) return;
              try {
                const f = Object.fromEntries(new FormData(e.currentTarget)),
                  chosen = selected.map((k) => {
                    const row = items.find((x) => x.row.id === k).row,
                      type =
                        f["kind_" + k] ||
                        (row.amount < 0 ? "Expense" : "Income");
                    return {
                      rowId: k,
                      classification: {
                        type,
                        category: f["row" + k + "_category"],
                        subcategory: f["row" + k + "_subcategory"],
                      },
                    };
                  }),
                  next = axis120Import(
                    s,
                    account,
                    result.rows.map((x) => x.row),
                    chosen,
                  );
                if (app.state.data !== s)
                  throw Error("Ledger changed. Match statement again.");
                if (
                  !confirm(
                    "Import " +
                      chosen.length +
                      " reviewed rows into " +
                      s.accounts.find((a) => a.id === account).name +
                      "? This changes recorded balances.",
                  )
                )
                  return;
                this.setState({ busy: true, error: "" });
                await app.save(next, { auditSource: "import" });
                app.structuralUndo = { before: s, after: app.state.data };
                app.setState({ autoStatementResult: null });
                app.notify(
                  chosen.length +
                    " statement activities imported. Undo available.",
                );
              } catch (e) {
                this.setState({ busy: false, error: e.message });
              }
            },
          },
          ...shown.map(({ row }) =>
            $(
              "div",
              { className: "v7-note", key: row.id },
              $(
                "label",
                { className: "axis120-checkbox" },
                $("input", {
                  type: "checkbox",
                  checked: selected.includes(row.id),
                  onChange: (e) =>
                    this.setState({
                      selected: e.target.checked
                        ? [...selected, row.id]
                        : selected.filter((k) => k !== row.id),
                    }),
                }),
                $(
                  "span",
                  null,
                  row.date + " · " + row.name + " · " + v6Sign(row.amount),
                ),
              ),
              selected.includes(row.id) &&
                $(Axis120ImportFields, { key: row.id, s, row, account }),
            ),
          ),
          !shown.length &&
            $("p", { className: "fine" }, "No unmatched statement rows."),
          error && $("p", { className: "negative", role: "alert" }, error),
          $(
            "button",
            {
              type: "submit",
              className: "btn primary",
              disabled: !selected.length || busy || app.saving,
            },
            "Review & import " + selected.length + " rows",
          ),
        ),
      );
    }
  }
  class Axis120ImportFields extends R.Component {
    constructor(p) {
      super(p);
      this.state = { kind: p.row.amount < 0 ? "Expense" : "Income" };
      this.hint = suggest20(p.s, {
        source: p.account,
        note: p.row.name,
        kind: this.state.kind.toLowerCase(),
      });
      if (this.hint.category === "Investments") this.hint = {};
    }
    render() {
      const { s, row } = this.props,
        { kind } = this.state;
      return $(
        "div",
        { className: "stack" },
        $(
          "label",
          { className: "field" },
          $("span", null, "Import as"),
          $(
            "select",
            {
              name: "kind_" + row.id,
              value: kind,
              onChange: (e) => this.setState({ kind: e.target.value }),
            },
            $(
              "option",
              { value: row.amount < 0 ? "Expense" : "Income" },
              row.amount < 0 ? "Expense" : "Income",
            ),
            row.amount > 0 &&
              v90Hierarchy(s)["Other Movement"]?.Reimbursements?.length > 0 &&
              $(
                "option",
                { value: "Other Movement" },
                "Incoming reimbursement",
              ),
          ),
        ),
        kind === "Other Movement"
          ? $(
              "div",
              { className: "stack" },
              $("input", {
                type: "hidden",
                name: "row" + row.id + "_category",
                value: "Reimbursements",
              }),
              $(
                "label",
                { className: "field" },
                $("span", null, "Reimbursed category"),
                $(
                  "select",
                  {
                    required: true,
                    name: "row" + row.id + "_subcategory",
                    defaultValue: "",
                  },
                  $("option", { value: "" }, "Select…"),
                  ...v90Hierarchy(s)["Other Movement"].Reimbursements.map((x) =>
                    $("option", { value: x, key: x }, x),
                  ),
                ),
              ),
            )
          : [
              this.hint.category &&
                $("small", null, "Suggested from this account’s history"),
              $(V90ClassificationFields, {
                key: kind,
                s,
                type: kind,
                prefix: "row" + row.id + "_",
                category: this.hint.category,
                subcategory: this.hint.sub,
              }),
            ],
      );
    }
  }
  class Axis120PaymentReview extends R.Component {
    constructor(p) {
      super(p);
      this.state = { rows: [], ready: false, busy: false, error: "" };
    }
    componentDidMount() {
      this.live = true;
      this.load();
    }
    componentWillUnmount() {
      this.live = false;
    }
    async load() {
      try {
        const rows = await window.FolioVault.paymentReviews();
        if (this.live) this.setState({ rows, ready: true, error: "" });
      } catch (e) {
        if (this.live)
          this.setState({ error: "Payment review unavailable: " + e.message });
      }
    }
    async change(x, checked) {
      if (this.state.busy) return;
      this.setState({ busy: true, error: "" });
      try {
        const rows = await window.FolioVault.changePaymentReview({
          ...x,
          checked,
        });
        if (this.live) this.setState({ rows, busy: false });
      } catch (e) {
        if (this.live) this.setState({ busy: false, error: e.message });
      }
    }
    render() {
      const { app, s, candidates } = this.props,
        { rows, ready, busy, error } = this.state;
      const old = rows.filter(
        (r) => !candidates.some((x) => axis120ScheduleKey(x) === r.key),
      );
      const confirmed = (x) =>
          rows.some(
            (r) =>
              r.key === axis120ScheduleKey(x) &&
              r.transactionId === x.transactionId &&
              r.signature === axis120ScheduleFingerprint(s, x),
          ),
        stale = (x) =>
          rows.some((r) => r.key === axis120ScheduleKey(x)) && !confirmed(x);
      return $(
        "div",
        { className: "stack" },
        v7Line(
          "Confirmed matches",
          ready ? String(candidates.filter(confirmed).length) : "—",
        ),
        ...candidates.slice(0, 30).map((x) =>
          $(
            "div",
            { className: "v7-note", key: axis120ScheduleKey(x) },
            v7Line(x.name, usd(x.amount)),
            $(
              "small",
              { className: confirmed(x) ? "positive" : "fine" },
              x.date +
                " · " +
                (confirmed(x)
                  ? "Confirmed match"
                  : stale(x)
                    ? "Changed since confirmation — review again"
                    : "Possible unique match"),
            ),
            x.differentDescription &&
              sub(
                "Different description. Confirmation is local. To release the reserve after verifying the payment, skip this occurrence in Cash flow.",
              ),
            x.differentDescription &&
              button(
                "Review reserve",
                () =>
                  app.go("cashflow", {
                    flow181: "forecast",
                    cashflowAccount: "",
                  }),
                "text",
              ),
            button(
              "Review matching transaction",
              () => {
                const t = app.state.data.transactions.find(
                  (t) => t.id === x.transactionId,
                );
                if (t)
                  app.setState({
                    modal: { kind: "transactionDetail", item: t },
                  });
              },
              "text",
            ),
            button(
              confirmed(x)
                ? "Unconfirm"
                : stale(x)
                  ? "Clear outdated match"
                  : "Confirm match",
              () => {
                if (
                  !(confirmed(x) || stale(x)) ||
                  confirm("Clear this review confirmation?")
                )
                  this.change(x, !(confirmed(x) || stale(x)));
              },
              "secondary",
              { disabled: !ready || busy },
            ),
          ),
        ),
        old.length > 0 &&
          fold(
            "Earlier or unavailable confirmations · " + old.length,
            ...old.slice(0, 30).flatMap((r) => {
              let parsed;
              try {
                parsed = JSON.parse(r.key);
              } catch {
                return [];
              }
              if (!Array.isArray(parsed) || parsed.length !== 2) return [];
              return [
                $(
                  "div",
                  { className: "v7-note", key: r.key },
                  v7Line("Recorded occurrence", String(parsed[1])),
                  button(
                    "Clear confirmation",
                    () => {
                      if (confirm("Remove this prior review confirmation?"))
                        this.change({ id: parsed[0], date: parsed[1] }, false);
                    },
                    "text",
                    { disabled: busy || !ready },
                  ),
                ),
              ];
            }),
          ),
        error && $("p", { className: "negative", role: "alert" }, error),
        !ready && error && button("Retry", () => this.load(), "secondary"),
        $(
          "p",
          { className: "fine" },
          "Confirmed links are encrypted on this device only and excluded from sync and backups. Changes to the schedule or payment invalidate the confirmation. Only unique exact-amount candidates can be confirmed; no posting or changes to forecasts.",
        ),
      );
    }
  }
  class Screenshot20 extends R.Component {
    constructor(p) {
      super(p);
      this.base = p.s;
      this.state = {
        source: "",
        date: iso(),
        rows: [],
        files: [],
        texts: [],
        busy: false,
        status: "",
        error: "",
        batch: { kind: "expense", category: "", sub: "" },
      };
    }
    componentWillUnmount() {
      this.gone = true;
      this.worker?.terminate();
      this.pdfTask?.destroy().catch(() => {});
      this.pdfTask = null;
    }
    combine67(rows, doc) {
      const prior = this.state.rows,
        docs = this.state.docs || [];
      if (prior.length + rows.length > 300) {
        this.setState({
          error: "Keep the combined review under 301 rows.",
          busy: false,
          status: "",
        });
        return;
      }
      const info = statement69(this.base, [doc.name, ...doc.texts].join(" "));
      doc = { ...doc, ...info };
      if (!this.state.source && info.account)
        rows = rows.map((r) =>
          suggest20(this.base, {
            ...r,
            source: info.account,
            ambiguous: true,
            checked: false,
          }),
        );
      const merged = prior.concat(
        rows.map((r) => ({
          ...r,
          file69: docs.length,
          checked: (r.source && r.checked) || false,
          origin:
            "File " +
            (docs.length + 1) +
            " · " +
            (r.origin || "Image " + r.file),
        })),
      );
      const flags = duplicates20(this.base, merged);
      for (const r of merged.slice(prior.length))
        if (flags.has(r.id)) r.checked = false;
      this.setState({
        mapping69: null,
        custom69: false,
        rows: merged,
        docs: [...docs, doc],
        review: true,
        focus: null,
        busy: false,
        status: "",
        error: "",
      });
    }
    async document28(file, mapped = null) {
      const { source, date, invert } = this.state;
      if (!file || this.state.busy) return;
      if (!validPostingDate(date) || file.size > 25000000)
        return this.setState({
          error: "Select an account, a valid date and a file up to 25 MB.",
        });
      const pdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
      this.setState({
        busy: true,
        error: "",
        status: "Reading on this device…",
      });
      let task,
        rows = [],
        texts = [],
        notice = "";
      try {
        if (!pdf) {
          if (file.size > 2000000) throw Error("Choose a CSV under 2 MB.");
          const text = await file.text(),
            meta = csvTable69(text),
            vault = window.FolioVault;
          const remembered = await vault.csvMaps69?.(),
            saved = remembered?.find((m) => m.signature === meta.signature);
          const columns = mapped || saved?.columns;
          let out;
          try {
            if (!mapped && this.state.custom69)
              throw Error("Select the columns for this export.");
            out = csv28(text, date, source, invert, columns);
          } catch (e) {
            this.setState({
              mapping69: {
                file,
                header: meta.header,
                columns:
                  columns ||
                  meta.header.map(
                    (h) => headers69.find((x) => norm20(h) === norm20(x)) || "",
                  ),
              },
              error: e.message,
            });
            return;
          }
          if (mapped && out.rows.length)
            await vault.saveCsvMap69?.({
              signature: meta.signature,
              columns: mapped,
            });
          rows = out.rows;
          texts = [text];
          if (out.issues.length)
            notice =
              out.issues.length +
              " CSV rows skipped. Check dates, amounts and columns on rows " +
              out.issues.slice(0, 12).join(", ") +
              (out.issues.length > 12 ? "…" : ".");
        } else {
          const reader = await import("./pdf28.js");
          reader.GlobalWorkerOptions.workerSrc = new URL(
            "./pdf28.worker.js",
            location.href,
          ).href;
          if (this.gone) return;
          task = this.pdfTask = reader.getDocument({
            data: new Uint8Array(await file.arrayBuffer()),
            isEvalSupported: false,
            useWasm: false,
            enableXfa: false,
            stopAtErrors: true,
          });
          const doc = await task.promise;
          if (doc.numPages > 30)
            throw Error("Choose a PDF with at most 30 pages.");
          const skipped = [];
          for (let n = 1; n <= doc.numPages && !this.gone; n++) {
            this.setState({
              status: "Reading PDF page " + n + " of " + doc.numPages,
            });
            const page = await doc.getPage(n);
            // WebKit may support stream readers without supporting async iteration.
            const stream = page.streamTextContent().getReader(),
              parts = [];
            try {
              while (!this.gone) {
                const { done, value } = await stream.read();
                if (done) break;
                parts.push(...value.items);
              }
            } finally {
              stream.releaseLock();
            }
            if (this.gone) return;
            let lines = pdfLines28(parts),
              items = pdfRows28(lines, date, source, n);
            if (
              !items.length &&
              !lines.some((l) => /\d[.,]\d{2}\b/.test(l.text))
            ) {
              const canvas = document.createElement("canvas"),
                view = page.getViewport({ scale: 1 }),
                viewport = page.getViewport({
                  scale: Math.min(2.5, 1800 / view.width, 2600 / view.height),
                });
              try {
                canvas.width = Math.ceil(viewport.width);
                canvas.height = Math.ceil(viewport.height);
                await page.render({
                  canvasContext: canvas.getContext("2d"),
                  viewport,
                }).promise;
                if (this.gone) return;
                this.worker ??= await worker20(() => {});
                const { data } = await this.worker.recognize(
                  canvas,
                  {},
                  { text: true, blocks: true },
                );
                lines = lines21(
                  (data.blocks || []).flatMap((b) =>
                    b.paragraphs.flatMap((p) => p.lines),
                  ),
                );
                items = pdfRows28(lines, date, source, n);
              } finally {
                canvas.width = canvas.height = 0;
              }
            }
            texts.push(lines.map((l) => l.text).join("\n"));
            if (!items.length) skipped.push(n);
            rows.push(...items);
            page.cleanup();
            if (rows.length > 300) break;
          }
          notice =
            "Check every page against the original. Only dated lines with USD amounts are recognized. Verify direction, especially for separate debit and credit columns." +
            (skipped.length
              ? " No rows on pages " + skipped.join(", ") + "."
              : "");
        }
        if (this.gone) return;
        if (!rows.length)
          throw Error(
            "No activity recognized. Try a screenshot or a CSV with dates, descriptions and amounts. " +
              notice,
          );
        if (rows.length > 300)
          throw Error(
            "Split this file into smaller files of up to 300 entries. Nothing was imported.",
          );
        rows = rows.map((r) => suggest20(this.base, r));
        const flags = duplicates20(this.base, rows);
        for (const r of rows) r.checked = !flags.has(r.id) && !flagged27(r);
        this.combine67(rows, { texts, name: file.name, notice });
      } catch (e) {
        if (!this.gone)
          this.setState({
            error:
              e.name === "PasswordException"
                ? "Choose an unlocked PDF or use screenshots."
                : pdf && !/^(Choose|No activity|Split this)/.test(e.message)
                  ? "Cannot read PDF. Connect once for the reader, or try screenshots."
                  : e.message,
          });
      } finally {
        if (!this.gone) this.setState({ busy: false, status: "" });
        this.worker?.terminate();
        this.worker = null;
        if (task && this.pdfTask === task) {
          this.pdfTask = null;
          await task.destroy().catch(() => {});
        }
      }
    }

    async scan(files) {
      const { source, date } = this.state;
      if (!files.length) return;
      if (!validPostingDate(date) || files.length > 10)
        return this.setState({
          error:
            "Select an account, a valid screenshot date and up to ten images.",
        });
      this.setState({
        busy: true,
        error: "",
        status: "Preparing on-device reader…",
      });
      const results = [],
        texts = [],
        issues = [];
      let index = 0,
        timer;
      const limit = (p) =>
        Promise.race([
          p,
          new Promise((_, reject) => {
            clearTimeout(timer);
            timer = setTimeout(
              () =>
                reject(Error("Reading timed out. Try a cropped screenshot.")),
              90000,
            );
          }),
        ]);
      try {
        this.worker = await limit(
          worker20((percent) => {
            if (!this.gone)
              this.setState({
                status:
                  "Image " +
                  index +
                  " of " +
                  files.length +
                  " · " +
                  percent +
                  "%",
              });
          }),
        );
        for (const file of files) {
          if (this.gone) break;
          index++;
          this.setState({
            status: "Reading image " + index + " of " + files.length,
          });
          let c;
          try {
            c = await image20(file);
            const { data } = await limit(
              this.worker.recognize(c, {}, { text: true, blocks: true }),
            );
            const lines = (data.blocks || []).flatMap((b) =>
              b.paragraphs.flatMap((p) => p.lines),
            );
            const rows = parse20(
              lines.length
                ? lines21(lines)
                : data.text
                    .split("\n")
                    .map((text) => ({ text, confidence: 0 })),
              date,
              source,
              index,
            );
            if (!rows.length)
              issues.push("No dollar amounts found on image " + index + ".");
            results.push(...rows);
            texts.push(data.text);
          } catch (err) {
            if (this.gone || err.message?.includes("timed out")) throw err;
            issues.push(
              "Image " + index + " could not be read. Check it manually.",
            );
            texts.push("");
          } finally {
            if (c) c.width = c.height = 0;
          }
        }
      } catch (e) {
        issues.push(
          "Could not finish reading. Try a clear PNG or JPEG, or enter rows manually. The first scan needs an internet connection.",
        );
      } finally {
        clearTimeout(timer);
        this.worker?.terminate();
        this.worker = null;
      }
      if (this.gone) return;
      const rows = results.map((r) => suggest20(this.base, r)),
        flags = duplicates20(this.base, rows);
      for (const r of rows) r.checked = !flags.has(r.id) && !flagged27(r);
      this.combine67(rows, { texts, files, notice: issues.join(" ") });
    }
    edit(i, patch) {
      const rows = this.state.rows.slice(),
        r = rows[i];
      if (
        patch.kind &&
        patch.kind !== r.kind &&
        !confirm(
          "Change " +
            r.note +
            " from " +
            r.kind +
            " to " +
            patch.kind +
            "? This can change the direction of the payment.",
        )
      )
        return;
      let next = {
        ...r,
        ...patch,
        override:
          patch.override === true || ("reviewed27" in patch && r.override),
        reviewed27:
          patch.reviewed27 === true || ("override" in patch && r.reviewed27),
      };
      if ("kind" in patch) {
        next = {
          ...next,
          ...clearMove67,
          ...clearCosts67,
          purchaseId: "",
          sourceAsset: "",
          assetHint: "",
          receive: "",
          buyUnits: "",
          special: earning67(next.kind) || r.special,
        };
      }
      if (
        "source" in patch ||
        "date" in patch ||
        "note" in patch ||
        "amount" in patch
      )
        next.purchaseId = "";
      if ("source" in patch || "kind" in patch)
        next = { ...next, ...clearMove67, routeHint: null };
      if (r.suggestion && ("note" in patch || "source" in patch))
        next = { ...next, category: "", sub: "", other: "", suggestion: "" };
      if (
        "source" in patch ||
        "kind" in patch ||
        (earning67(next.kind) && "date" in patch) ||
        ("note" in patch && !next.category && !next.other && !next.sourceAsset)
      )
        next = suggest20(this.base, next);
      rows[i] = next;
      if (r.refundBy && "category" in patch) {
        const k = rows.findIndex((x) => x.id === r.refundBy);
        if (k >= 0)
          rows[k] = {
            ...rows[k],
            category: patch.category,
            reviewed27: false,
            override: false,
          };
      }
      if (
        !("checked" in patch) &&
        !("override" in patch) &&
        !("reviewed27" in patch) &&
        duplicates20(this.base, rows).has(next.id)
      )
        next.checked = false;
      this.setState({ rows, error: "" });
    }
    fields(r, change) {
      const h = options20(this.base, r.kind),
        subs = h[r.category] || [];
      const type = pick20(
        "Type",
        r.kind,
        shotKinds20.filter(([k]) =>
          earning67(k) || trade69(k)
            ? !!r.id
            : v90Hierarchy(this.base) || k !== "refund",
        ),
        (kind) =>
          change({
            kind,
            category: "",
            sub: "",
            other: "",
            unsigned: false,
            suggestion: "",
          }),
      );
      if (trade69(r.kind))
        return [
          type,
          pick20(
            "Investment account",
            r.source,
            [
              ["", "Select account"],
              ...sources412(this.base, "dividend").map((a) => [a.id, a.name]),
            ],
            (source) => change({ source }),
          ),
          input20("Ticker", "text", r.tradeAsset || "", (tradeAsset) =>
            change({ tradeAsset: tradeAsset.toUpperCase() }),
          ),
          input20(
            "Shares / units",
            "number",
            r.tradeUnits || "",
            (tradeUnits) => change({ tradeUnits }),
            { step: "any" },
          ),
          input20(
            "Fees ($)",
            "number",
            r.tradeFee ?? "",
            (tradeFee) => change({ tradeFee }),
            { step: 0.01, min: 0 },
          ),
          sub(
            "Amount is net cash paid or received, including fees. Check the trading account and units.",
          ),
        ];
      if (earning67(r.kind)) {
        const { accounts, assets } = rewardOptions67(this.base, r);
        return [
          type,
          pick20(
            "Earning account",
            accounts.some((a) => a.id === r.source) ? r.source : "",
            [["", "Choose account"], ...accounts.map((a) => [a.id, a.name])],
            (source) => change({ source }),
          ),
          pick20(
            "Asset",
            r.sourceAsset || "",
            [["", "Choose asset"], ...assets.map((x) => [x, x])],
            (sourceAsset) => change({ sourceAsset, suggestion: "" }),
          ),
          !assets.length &&
            $(
              "small",
              null,
              "Choose an eligible account with this asset recorded by the payment date.",
            ),
          pick20(
            "Received as",
            r.receive || "",
            [
              ["", "Choose method"],
              ["cash", "Cash"],
              ["reinvest", "Reinvested or paid in units"],
              ["transfer", "Transfer to account"],
            ],
            (receive) => change({ ...clearMove67, receive }),
          ),
          r.receive === "reinvest" &&
            input20(
              "Units received",
              "number",
              r.buyUnits || "",
              (buyUnits) => change({ buyUnits }),
              { step: "any", min: 0, inputMode: "decimal" },
            ),
          ...extras67(this.base, r, change),
          r.receive === "reinvest" &&
            $(
              "small",
              null,
              "Creates a linked purchase. Skip any separate reinvestment row for this payment.",
            ),
        ];
      }
      return [
        type,
        ["in", "out"].includes(r.kind)
          ? pick20(
              r.kind === "out" ? "To account" : "From account",
              r.other || "",
              [
                ["", "Choose account"],
                ...this.accounts.filter(([k]) => k !== r.source),
              ],
              (other) => change({ other, suggestion: "" }),
            )
          : [
              pick20(
                r.kind === "refund" ? "Reimbursed category" : "Category",
                r.category,
                [["", "Select category"], ...Object.keys(h).map((k) => [k, k])],
                (category) =>
                  change({
                    category,
                    sub: h[category]?.length === 1 ? h[category][0] : "",
                    suggestion: "",
                  }),
              ),
              subs.length > 0 &&
                pick20(
                  "Subcategory",
                  r.sub,
                  [["", "Select subcategory"], ...subs.map((k) => [k, k])],
                  (sub) => change({ sub, suggestion: "" }),
                ),
            ],
      ];
    }
    removeDrafts28(items) {
      const ids = new Set(items.map((r) => r.id)),
        z = this.state,
        removed = [];
      for (const r of items)
        if (r.refundBy || r.refundFor) ids.add(r.refundBy || r.refundFor);
      const rows = z.rows.filter((r, i) => {
        if (!ids.has(r.id)) return true;
        removed.push({ r, i });
        return false;
      });
      if (!removed.length) return;
      const focus =
        z.focus && rows.some((r) => z.focus.includes(r.id)) ? z.focus : null;
      this.setState({
        rows,
        focus,
        error: "",
        undo28: [...(z.undo28 || []), removed],
      });
    }
    undoDrafts28() {
      const z = this.state,
        rows = z.rows.slice(),
        undo28 = z.undo28.slice();
      for (const { r, i } of undo28.pop()) rows.splice(i, 0, r);
      this.setState({ rows, focus: null, undo28, error: "" });
    }
    row(r, i, flag, matches) {
      const change = (p) => this.edit(i, p),
        account = this.accounts.find(([k]) => k === r.source)?.[1],
        other = this.accounts.find(([k]) => k === r.other)?.[1];
      const refund = refundTarget67(this.base, r);
      const peers =
        !r.sub && options20(this.base, r.kind)[r.category]?.length
          ? []
          : similar21(this.state.rows, r);
      const issues = [
        (r.group67 || r.refundBy || r.refundFor || r.purchaseId) &&
          "Check linked records",
        r.repaired && "Check corrected digits",
        r.onHold && "Check posting status",
        earning67(r.kind)
          ? "Confirm asset, amount and receipt method"
          : r.special && "Review asset activity before importing",
        r.fallback && "Check date",
        r.unsigned && "Check direction",
        r.ambiguous && "Check currency or amount",
        r.confidence < 80 && "Low text confidence",
      ].filter(Boolean);
      return $(
        "article",
        { className: "row20", key: r.id },
        $(
          "div",
          { className: "head20" },
          $("input", {
            type: "checkbox",
            "aria-label": "Include row " + (i + 1),
            checked: r.checked,
            onChange: (e) => change({ checked: e.target.checked }),
          }),
          $("b", null, r.note || "Missing description"),
          $(
            "strong",
            {
              className:
                r.kind === "expense"
                  ? "negative"
                  : earning67(r.kind) || ["income", "refund"].includes(r.kind)
                    ? "positive"
                    : "",
            },
            (r.unsigned
              ? ""
              : ["expense", "out", "buy"].includes(r.kind)
                ? "−"
                : "+") + usd(Number(r.amount) || 0),
          ),
        ),
        $(
          "div",
          { className: "draft28" },
          $(
            "small",
            null,
            (r.origin
              ? r.origin + " · "
              : r.file
                ? "Image " + r.file + " · "
                : "") +
              r.date +
              " · " +
              account,
          ),
          button("Remove", () => this.removeDrafts28([r]), "text", {
            "aria-label": "Remove row " + (i + 1),
            title: "Remove from this import",
          }),
        ),
        $(
          "small",
          null,
          [
            shotKinds20.find((x) => x[0] === r.kind)[1],
            other || r.category,
            r.sub,
            earning67(r.kind) && r.sourceAsset,
            earning67(r.kind) &&
              (r.receive === "cash"
                ? "Cash"
                : r.receive === "transfer"
                  ? "Transfer · " +
                    (this.accounts.find(([k]) => k === r.moveTo)?.[1] ||
                      "Choose destination")
                  : r.receive === "reinvest"
                    ? "Reinvested · " + (r.buyUnits || "?") + " units"
                    : "Choose method"),
            r.suggestion,
          ]
            .filter(Boolean)
            .join(" · "),
        ),
        $(
          "small",
          null,
          flag
            ? "Possible duplicate"
            : issues.length || !r.source
              ? "Needs confirmation"
              : r.suggestion
                ? "Suggested · check classification"
                : "Clear extraction",
        ),
        issues.length > 0 &&
          $("b", { className: "negative" }, issues.join(" · ")),
        r.group67 &&
          $(
            "small",
            null,
            "Paired with " +
              r.group67.b.date +
              " · " +
              r.group67.b.note +
              " · " +
              usd(+r.group67.b.amount),
          ),
        (r.group67 || r.refundBy || r.refundFor) &&
          button(
            "Undo grouping",
            () =>
              this.setState({
                rows: ungroup67(this.state.rows, r),
                focus: null,
                error: "",
              }),
            "text",
          ),
        r.purchaseId
          ? button(
              "Unlink original expense",
              () => change({ purchaseId: "", suggestion: "" }),
              "text",
            )
          : refund &&
              button(
                "Link original expense · " + refund.date + " · " + refund.note,
                () =>
                  change({
                    purchaseId: refund.id,
                    category: v90Activity(this.base, refund).category,
                    suggestion: "Linked to " + refund.date,
                  }),
                "secondary",
              ),
        flag &&
          $(
            "div",
            { className: "match28" },
            $("b", null, flag.split(" · ")[0]),
            $("span", null, flag.slice(flag.indexOf(" · ") + 3)),
            matches?.length > 1 &&
              fold(
                "Show " +
                  (matches.length - 1) +
                  " more " +
                  (matches.length === 2 ? "match" : "matches"),
                ...matches.slice(1).map((m, k) => $("small", { key: k }, m)),
              ),
          ),
        flagged27(r) &&
          r.checked &&
          $(
            "label",
            null,
            $("input", {
              type: "checkbox",
              checked: !!r.reviewed27,
              onChange: (e) => change({ reviewed27: e.target.checked }),
            }),
            " I checked the warning and want to include this row",
          ),
        flag &&
          r.checked &&
          $(
            "label",
            null,
            $("input", {
              type: "checkbox",
              checked: !!r.override,
              onChange: (e) => change({ override: e.target.checked }),
            }),
            " Include as a separate transaction",
          ),
        fold(
          "Edit & classify",
          r.raw &&
            $(
              "small",
              { style: { overflowWrap: "anywhere" } },
              "Source · " + r.raw,
            ),
          input20("Description", "text", r.note, (note) => change({ note }), {
            maxLength: 500,
          }),
          input20(
            "Date",
            "date",
            r.date,
            (date) => change({ date, fallback: false }),
            { max: iso() },
          ),
          input20(
            "Amount (USD)",
            "number",
            r.amount,
            (amount) => change({ amount, ambiguous: false, repaired: false }),
            { step: 0.01, min: 0.01, inputMode: "decimal" },
          ),
          !earning67(r.kind) &&
            !trade69(r.kind) &&
            pick20(
              "Account",
              r.source,
              [["", "Choose account"], ...this.accounts],
              (source) => change({ source, other: "", suggestion: "" }),
            ),
          ...this.fields(r, change),
          r.kind === "out" &&
            !r.other &&
            r.routeHint &&
            button(
              "Frequent transfer · " + r.routeHint.name,
              () =>
                change({
                  other: r.routeHint.to,
                  suggestion: "Frequent transfer",
                }),
              "text",
            ),
          ["in", "out"].includes(r.kind) &&
            input20(
              "Transfer arrival",
              "date",
              r.arrival || r.date,
              (arrival) => change({ arrival }),
              { min: r.date, max: iso() },
            ),
          peers.length > 0 &&
            button(
              "Copy category to " +
                peers.length +
                " similar selected " +
                (peers.length === 1 ? "row" : "rows"),
              () =>
                this.setState({
                  rows: this.state.rows.map((x) =>
                    peers.includes(x)
                      ? {
                          ...x,
                          category: r.category,
                          sub: r.sub,
                          suggestion: "Copied from row " + (i + 1),
                          override: false,
                        }
                      : x,
                  ),
                }),
              "secondary",
            ),
          !earning67(r.kind) &&
            !trade69(r.kind) &&
            button(
              "Suggest from history",
              () => {
                const hint = suggest20(this.base, {
                  ...r,
                  category: "",
                  sub: "",
                  other: "",
                  suggestion: "",
                });
                if (hint.category || hint.other)
                  change({
                    category: hint.category,
                    sub: hint.sub,
                    other: hint.other,
                    suggestion: hint.suggestion,
                  });
                else
                  this.setState({
                    error:
                      "No clear category or transfer match for this description.",
                  });
              },
              "text",
            ),
        ),
      );
    }
    async commit() {
      const { app } = this.props,
        { preview } = this.state;
      if (app.saving || this.state.busy) return;
      if (app.state.data !== this.base)
        return this.setState({
          error: "Your records changed. Close and import again.",
        });
      this.setState({ busy: true, error: "" });
      try {
        await app.save(preview.next, { auditSource: "import" });
        app.close();
        app.notify(
          "Imported " +
            preview.summary.length +
            " transactions. Undo in Import & export.",
        );
      } catch (e) {
        this.setState({ busy: false, error: e.message });
      }
    }
    render() {
      const { app } = this.props,
        s = this.base,
        z = this.state,
        chosen = z.rows.filter((r) => r.checked),
        flags = duplicates20(s, z.rows);
      this.accounts = importAccounts34(s, z.components34, [
        z.source,
        ...z.rows.flatMap((r) => [r.source, r.other]),
      ]);
      const close = () => {
        if (!z.rows.length || confirm("Discard this activity review?"))
          app.close();
      };
      const start = () =>
        this.setState({
          focus: false,
          rows: [],
          undo28: [],
          review: false,
          docs: [],
          files: [],
          texts: [],
          notice: "",
          docName: "",
          invert: false,
          error: "",
          preview: null,
        });
      const change = (e) => {
        const files = Array.from(e.target.files);
        e.target.value = "";
        this.scan(files);
      };
      const sourcePick = pick20(
        "Activity account",
        z.source,
        [["", "Choose account"], ...this.accounts],
        (source) => this.setState({ source, error: "" }),
      );
      const manual = () =>
        this.setState({
          focus: null,
          rows: [
            ...z.rows,
            {
              id: id(),
              source: z.source,
              date: z.date,
              note: "",
              amount: "",
              kind: "expense",
              category: "",
              sub: "",
              other: "",
              checked: true,
            },
          ],
          review: true,
        });
      const components =
        groups29(s).length > 0 &&
        $(
          "label",
          { className: "fine" },
          $("input", {
            type: "checkbox",
            checked: !!z.components34,
            onChange: (e) =>
              this.setState({
                components34: e.target.checked,
                source: z.review ? z.source : "",
              }),
          }),
          " Show brokerage components for transfers",
        );
      const setup = z.mapping69
        ? [mapping69(this)]
        : [
            z.rows.length > 0 &&
              button(
                "Return to " + z.rows.length + " drafts",
                () =>
                  this.setState({
                    review: true,
                    source: z.rows[0].source,
                    error: "",
                  }),
                "text",
              ),
            sourcePick,
            components,
            input20(
              "Capture or statement end date",
              "date",
              z.date,
              (date) => this.setState({ date }),
              { max: iso() },
            ),
            $(
              "small",
              null,
              "Account optional for files. Check the suggested account or assign it in Check balances. Dates use the selected statement end.",
            ),
            ...["Choose screenshots", "Take a photo"].map((label, i) =>
              $(
                "label",
                {
                  className: "file20 btn " + (i ? "secondary" : "primary"),
                  key: i,
                },
                label,
                $("input", {
                  type: "file",
                  accept: "image/*",
                  multiple: !i,
                  capture: i ? "environment" : undefined,
                  onChange: change,
                }),
              ),
            ),
            $(
              "small",
              null,
              "Up to 10 images · English · USD. Photos stay on this device. The first scan downloads the reader.",
            ),
            $(
              "label",
              { className: "file20 btn secondary" },
              "Choose PDF or CSV",
              $("input", {
                type: "file",
                accept: ".pdf,.csv,application/pdf,text/csv",
                onChange: (e) => {
                  const file = e.target.files[0];
                  e.target.value = "";
                  this.document28(file);
                },
              }),
            ),
            $(
              "small",
              null,
              "PDF up to 30 pages · CSV with date, description or action and USD amounts. Supports dividends and staking. US or ISO dates. Files stay on this device.",
            ),
            $(
              "label",
              { className: "fine" },
              $("input", {
                type: "checkbox",
                checked: !!z.invert,
                onChange: (e) => this.setState({ invert: e.target.checked }),
              }),
              " My CSV uses positive amounts for purchases (reverse Amount signs)",
            ),
            $(
              "label",
              { className: "fine" },
              $("input", {
                type: "checkbox",
                checked: !!z.custom69,
                onChange: (e) => this.setState({ custom69: e.target.checked }),
              }),
              " Map CSV columns manually",
            ),
            button("Enter rows manually", manual, "text", {
              disabled: !z.source,
            }),
          ];
      const preview = () => {
        try {
          this.setState({ preview: prepare20(s, z.rows), error: "" });
        } catch (e) {
          this.setState({ focus: null, error: e.message });
        }
      };
      const buckets = review69(z.rows, flags, this.base);
      const reviewIds = new Set([
        ...buckets.Uncertain,
        ...buckets.Suggested,
        ...buckets.Linked,
      ]);
      const needs = (r) => reviewIds.has(r.id) || flags.has(r.id) || !r.checked;
      const ready = new Set(buckets.Ready);
      const ordered = z.rows
        .map((r, i) => ({ r, i }))
        .sort((a, b) => Number(ready.has(a.r.id)) - Number(ready.has(b.r.id)));
      const attention = z.rows.filter(needs),
        focus = z.focus;
      const focusRows = focus && new Set(focus);
      const selected = chosen.filter((r) => !focusRows || focusRows.has(r.id)),
        last = z.undo28?.at(-1);
      const groups =
        focus || !z.review || z.preview ? [] : matches67(s, z.rows);
      const review = () => [
        components,
        !focus &&
          $(
            "div",
            { className: "page-actions" },
            ...Object.entries({
              Review: [...reviewIds],
              Duplicates: buckets.Duplicates,
              Ready: buckets.Ready,
            })
              .filter(([, ids]) => ids.length)
              .map(([name, ids]) =>
                button(
                  name + " · " + ids.length,
                  () => this.setState({ focus: ids }),
                  "secondary",
                  { key: name },
                ),
              ),
          ),
        groups.length > 0 &&
          fold(
            "Suggested pairs (" + groups.length + ")",
            sub(
              "Check both lines. Grouping changes only this review. Select and confirm the grouped entries before saving.",
            ),
            ...groups.map((g) =>
              $(
                "div",
                { className: "row20", key: g.a.id },
                $("b", null, g.label + " · " + usd(+g.a.amount)),
                ...[g.a, g.b].map((x) =>
                  $(
                    "small",
                    { key: x.id },
                    "Row " +
                      (z.rows.indexOf(x) + 1) +
                      " · " +
                      x.date +
                      " · " +
                      x.note,
                  ),
                ),
                button(
                  "Group these rows",
                  () => this.setState({ rows: group67(z.rows, g), error: "" }),
                  "secondary",
                ),
              ),
            ),
          ),
        $(
          "b",
          null,
          chosen.length +
            " of " +
            z.rows.length +
            " selected · " +
            flags.size +
            " possible duplicate" +
            (flags.size === 1 ? "" : "s"),
        ),
        flags.size > 0 &&
          $(
            "small",
            null,
            "Matches within 7 days. Leave duplicates unchecked.",
          ),
        flags.size > 0 &&
          !focus &&
          button(
            "Review matches (" + flags.size + ")",
            () => this.setState({ focus: [...flags.keys()] }),
            "secondary",
          ),
        ...(z.docs || []).map((d, i) =>
          $(
            "div",
            { key: i },
            statementPanel69(this, d, i),
            d.notice && $("small", { className: "warning" }, d.notice),
            fold(
              "File " + (i + 1) + " · " + (d.name || "Compare with originals"),
              ...d.texts.map((text, j) =>
                $(
                  "div",
                  { key: j },
                  d.files?.[j] &&
                    $(
                      "details",
                      null,
                      $("summary", null, "View image " + (j + 1)),
                      $(Original20, { file: d.files[j] }),
                    ),
                  $(
                    "pre",
                    null,
                    (d.name && d.texts.length > 1
                      ? "Page " + (j + 1) + " · "
                      : "") + (text || "No text recognized"),
                  ),
                ),
              ),
            ),
          ),
        ),
        !focus &&
          button(
            "Add another statement",
            () =>
              this.setState({
                review: false,
                source: "",
                invert: false,
                error: "",
              }),
            "text",
          ),
        (focus || (attention.length > 0 && attention.length < z.rows.length)) &&
          button(
            focus ? "Show all rows" : "Needs review (" + attention.length + ")",
            () =>
              this.setState({
                focus: focus ? null : attention.map((r) => r.id),
              }),
            "secondary",
          ),
        focus &&
          $(
            "small",
            null,
            "Remove selected affects visible rows only. Hidden rows keep their selection.",
          ),
        $(
          "small",
          null,
          "Check signs, units, dates and amounts under Edit & classify. Enter conversions separately.",
        ),
        !focus &&
          $(
            "div",
            { className: "tools20" },
            button(
              "Select ready rows",
              () =>
                this.setState({
                  rows: z.rows.map((r) => ({
                    ...r,
                    checked: r.checked || (!flags.has(r.id) && !flagged27(r)),
                  })),
                }),
              "text",
            ),
            button(
              "Clear selection",
              () =>
                this.setState({
                  rows: z.rows.map((r) => ({
                    ...r,
                    checked: false,
                    override: false,
                  })),
                }),
              "text",
            ),
          ),
        !focus &&
          fold(
            "Batch classify",
            sub(
              "Applies only to selected rows of the same type without recognition warnings. Edit direction individually.",
            ),
            ...this.fields(z.batch, (p) =>
              this.setState({ batch: { ...z.batch, ...p } }),
            ),
            button(
              "Apply to " +
                chosen.filter((r) => r.kind === z.batch.kind && !flagged27(r))
                  .length +
                " matching rows",
              () =>
                this.setState({ rows: classify27(z.rows, z.batch), error: "" }),
              "secondary",
              {
                disabled: !chosen.some(
                  (r) => r.kind === z.batch.kind && !flagged27(r),
                ),
              },
            ),
          ),
        $(
          "div",
          { className: "removeBar28" },
          button(
            (focus ? "Remove visible selected" : "Remove selected") +
              " (" +
              selected.length +
              ")",
            () => this.removeDrafts28(selected),
            "text",
            { disabled: !selected.length },
          ),
          last
            ? button(
                "Undo (" + last.length + ")",
                () => this.undoDrafts28(),
                "secondary",
                { title: "Restore last removed rows" },
              )
            : $("small", null, "This import only"),
        ),
        !z.rows.length &&
          last &&
          $(
            "small",
            { role: "status" },
            "All rows removed from this review. Undo to restore them.",
          ),
        ...ordered.map(({ r, i }) => {
          if (focus && !focusRows.has(r.id)) return null;
          const row = this.row(r, i, flags.get(r.id), flags.details.get(r.id));
          return !focus && ready.has(r.id) && r.checked
            ? $(
                "details",
                { key: r.id, className: "ready80" },
                $("summary", null, "✓ " + r.note + " · " + usd(+r.amount)),
                row,
              )
            : row;
        }),
        button("Add missing row", manual, "text"),
        button(
          "Start over",
          () => {
            if (!z.rows.length || confirm("Discard current rows?")) start();
          },
          "text",
        ),
      ];
      const final = () => {
        const rows = z.preview.summary,
          sum = (t) =>
            usd(
              money(
                z.preview.added
                  .filter((x) => x.type === t)
                  .reduce((n, x) => n + x.amount, 0),
              ),
            );
        return [
          $("h3", null, "Review before saving"),
          v7Line("Incoming incl. refunds", sum("income")),
          v7Line("Expenses", sum("expense")),
          v7Line("Internal transfers", sum("transfer")),
          rows.some((x) => x.vault) &&
            $(
              "small",
              null,
              "Lending shares will be estimated using the last recorded conversion rate.",
            ),
          ...rows.map((x) =>
            $(
              "div",
              { key: x.id, className: "row20" },
              $("b", null, x.note),
              $("small", null, x.date + " · " + x.detail),
              v7Line(x.type, usd(x.amount)),
              x.lines?.map(([k, v]) => v7Line(k, v)),
              x.review27 && $("b", { className: "warning" }, x.review27),
              x.warning &&
                $(
                  "small",
                  { className: "negative" },
                  x.warning + " · override",
                ),
            ),
          ),
          button(
            "Back to edits",
            () => this.setState({ preview: null, error: "" }),
            "secondary",
          ),
        ];
      };
      return $(
        "div",
        { className: "overlay" },
        $(
          "section",
          {
            className: "modal scan20",
            role: "dialog",
            "aria-modal": true,
            "aria-label": "Import screenshot, PDF or CSV",
          },
          $(
            "div",
            { className: "modal-head" },
            $("h2", null, "Import screenshot, PDF or CSV"),
            button("✕", close, "text", {
              "aria-label": "Close activity import",
              disabled: app.saving,
            }),
          ),
          $(
            "div",
            {
              className: "stack",
              key: z.preview ? "final" : z.review ? "review" : "setup",
            },
            z.busy
              ? $("p", { role: "status" }, z.status || "Saving…")
              : z.preview
                ? final()
                : z.review
                  ? review()
                  : setup,
            z.error &&
              $("p", { role: "alert", className: "negative" }, z.error),
            !z.busy &&
              z.review &&
              button(
                z.preview
                  ? "Confirm import (" + chosen.length + ")"
                  : "Review selected (" + chosen.length + ")",
                z.preview ? () => this.commit() : preview,
                "primary",
                { disabled: !chosen.length },
              ),
          ),
        ),
      );
    }
  }
  class Original20 extends R.Component {
    componentDidMount() {
      this.box = this.canvas.parentElement;
      this.box.ontoggle = () => {
        if (this.box.open) this.draw();
        else if (this.canvas) this.canvas.width = 0;
      };
    }
    componentWillUnmount() {
      this.box.ontoggle = null;
    }
    async draw() {
      try {
        const b = await createImageBitmap(this.props.file),
          c = this.canvas;
        if (c && this.box.open) {
          const scale = Math.min(1, 1500 / b.width, 3600 / b.height);
          c.width = b.width * scale;
          c.height = b.height * scale;
          c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
        }
        b.close();
      } catch {}
    }
    render() {
      return $("canvas", {
        ref: (c) => (this.canvas = c),
        style: { width: "100%" },
      });
    }
  }
  return {
    Receipt18,
    Axis120StatementImport,
    Axis120ImportFields,
    Axis120PaymentReview,
    Screenshot20,
    Original20,
  };
};
