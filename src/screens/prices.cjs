"use strict";
module.exports = function createPrices({
  $,
  Axis160History,
  activePriceRows,
  applyQuoteRows,
  axis160Today,
  axis34QuoteOutcomes,
  button,
  card,
  coverage27,
  dailyAssetHistory,
  displayPrice,
  downloadText,
  fetchQuote,
  fold,
  isDailyQuote,
  iso,
  portfolioAccounts,
  quoteDate,
  quoteTargets,
  quoteTime,
  reserve66,
  slot183,
  slots66,
  v6OwnerMatch,
  v7PriceCard,
}) {
  function prices65(app, account, r) {
    const today = iso(),
      s = app.state.data,
      p = coverage27(s, app.state, today, account);
    return button(
      "Prices today · " +
        p.recent +
        "/" +
        p.positions +
        " recent" +
        (p.missing ? " · " + p.missing + " missing" : "") +
        (p.stale ? " · " + p.stale + " older" : "") +
        " ›",
      () =>
        app.go("valuations", {
          valuationCoverage: "scoped",
          valuationCoverageAccount: account,
          valuationSymbol: r?.symbol || "",
        }),
      "text",
      { className: "btn text quote65", "aria-label": "Review prices" },
    );
  }
  return {
    helpers: { prices65 },
    enumerable: ["valuations"],
    methods: {
      async startupPrices() {
        if (
          this.startupBusy ||
          !this.alive ||
          document.hidden ||
          !navigator.onLine ||
          Date.now() < (this.startupNotBefore || 0) ||
          this.state.modal ||
          this.saving ||
          this.state.busy
        )
          return;
        this.startupBusy = true;
        try {
          if (window.FolioVault.linked() && slot183(Date.now()))
            await this.syncNow(undefined, true);
          if (
            this.alive &&
            this.autoPrices &&
            !String(this.state.syncStatus || "").startsWith("Sync paused")
          ) {
            await this.refreshPrices(true);
            // Independent of the live quote cooldown, including days with only sold holdings.
            if (this.alive) void this.fillPrices66();
          }
        } finally {
          this.startupBusy = false;
        }
      },
      canFill66() {
        const z = this.state,
          h = this.historyPanel66?.state;
        return (
          this.alive &&
          this.autoPrices &&
          !document.hidden &&
          navigator.onLine &&
          !this.saving &&
          !this.quoteBusy &&
          !this.marketPrefsPending &&
          !z.busy &&
          !z.modal &&
          !z.exchangePreview &&
          !z.accountReview &&
          !z.quotePreview &&
          !h?.busy &&
          !h?.preview &&
          !String(z.syncStatus || "").startsWith("Sync paused")
        );
      },
      async fillPrices66() {
        const H = window.AxisHistorical,
          vault = window.FolioVault;
        if (
          !H ||
          this.fillController66 ||
          !this.canFill66() ||
          Date.now() < this.retryFill66
        )
          return;
        const controller = (this.fillController66 = new AbortController());
        try {
          const base = this.state.data,
            today = axis160Today(),
            prefs = vault.marketPrefs(),
            key = prefs.historyKey || "";
          const old =
            prefs.fill66?.day === today
              ? prefs.fill66
              : { done: [], count: 0, failed: 0 };
          if (old.complete && (!key || old.stocks)) return;
          const cache = this.fillPlan66;
          if (
            !cache ||
            cache.base !== base ||
            cache.today !== today ||
            cache.stocks !== !!key ||
            cache.old !== prefs.fill66
          ) {
            this.fillPlan66 = {
              base,
              today,
              stocks: !!key,
              old: prefs.fill66,
              jobs: H.dailyPlan(base, today, !!key, old.done),
            };
          }
          const jobs = this.fillPlan66.jobs;
          if (!jobs.length) return;
          let slots = slots66();
          const batch = [];
          for (const job of jobs) {
            if (job.kind === "stock") {
              if (!slots) continue;
              slots--;
            }
            batch.push(job);
            if (batch.length === 8) break;
          }
          if (!batch.length) return;
          this.setState({
            fillError66: "",
            fillStatus66: "Filling missing daily prices…",
          });
          const replies = await Promise.all(
            batch.map(async (job) => {
              try {
                if (job.kind === "stock") await reserve66(controller.signal);
                return await H.fetchWindow(
                  job,
                  job.kind === "stock" ? key : "",
                  fetch,
                  controller.signal,
                );
              } catch {
                return null;
              }
            }),
          );
          // Editing, syncing, locking or starting a foreground refresh takes precedence.
          if (
            controller.signal.aborted ||
            !this.canFill66() ||
            base !== this.state.data ||
            today !== axis160Today() ||
            key !== vault.marketPrefs().historyKey
          )
            return;
          const outcome = H.prepare(
            base,
            replies.filter(Boolean).flat(),
            today,
          );
          const progress = {
            day: today,
            stocks: !!key,
            done: old.done.concat(batch.map((j) => j.id)),
            complete: batch.length === jobs.length,
            count: old.count + outcome.count,
            failed: old.failed + replies.filter((r) => !r).length,
          };
          if (outcome.count)
            await this.save(outcome.next, { priceFill66: progress });
          else {
            this.marketPrefsPending = true;
            try {
              await vault.saveMarketPrefs({
                ...vault.marketPrefs(),
                fill66: progress,
              });
            } finally {
              this.marketPrefsPending = false;
            }
          }
          this.fillPlan66 = null;
        } catch {
          this.retryFill66 = Date.now() + 60000;
          if (this.alive)
            this.setState({
              fillError66: "Daily fill paused. AXIS will retry when available.",
            });
        } finally {
          this.fillController66 = null;
          if (this.alive && this.state.fillStatus66)
            this.setState({ fillStatus66: "" });
        }
      },
      async refreshPrices(automatic = false) {
        if (
          !this.alive ||
          this.quoteBusy ||
          this.saving ||
          this.marketPrefsPending ||
          this.state.busy ||
          this.state.modal ||
          this.state.exchangePreview ||
          this.state.accountReview ||
          this.state.quotePreview
        )
          return;
        if (!navigator.onLine) {
          if (!automatic) this.notify("Offline. Recorded prices retained.");
          return;
        }
        if (Date.now() - this.lastQuoteAttempt < 60000) {
          if (!automatic)
            this.notify("Try again after the 60-second cooldown.");
          return;
        }
        const base = this.state.data,
          today = iso(),
          key = this.marketKey || "",
          historyKey = window.FolioVault.marketPrefs?.()?.historyKey || "";
        if (
          automatic &&
          this.lastQuoteAttempt &&
          new Date(this.lastQuoteAttempt).toDateString() ===
            new Date().toDateString()
        )
          return;
        const all = quoteTargets(base),
          saved = new Set(
            base.transactions
              .filter((t) => isDailyQuote(t) && t.date === today)
              .map((t) => t.symbol),
          ),
          targets = all.filter(
            (t) =>
              !automatic ||
              (!saved.has(t.symbol) &&
                (t.kind === "crypto" ||
                  (t.kind === "stock" && (key || historyKey)))),
          );
        if (!targets.length) {
          if (!automatic) this.notify("No holdings to price.");
          return;
        }
        if (
          automatic &&
          !targets.some(
            (t) =>
              t.kind === "crypto" ||
              (t.kind === "stock" && (key || historyKey)),
          )
        )
          return;
        this.fillController66?.abort();
        this.quoteController66 = new AbortController();
        this.quoteBusy = true;
        this.lastQuoteAttempt = Date.now();
        let results = [],
          finished = false;
        const progress = (phase, updated = 0, checked = results.length) => ({
          phase,
          updated,
          total: all.length,
          checked,
          attempted: targets.length,
          automatic,
          at: this.lastQuoteAttempt,
        });
        this.setState({
          quoteLoading: true,
          quotePreview: null,
          quoteResults: [],
          quoteStatus: "Updating prices…",
          quoteSummary: progress("checking"),
        });
        try {
          try {
            await window.FolioVault.saveMarketPrefs?.({
              key,
              auto: this.autoPrices,
              lastAttempt: this.lastQuoteAttempt,
            });
          } catch (e) {
            if (!automatic) this.notify("Could not save price preferences.");
          }
          let windowStart = Date.now(),
            sent = 0;
          for (let i = 0; i < targets.length; i += 4) {
            if (!this.alive) return;
            if (sent >= 48) {
              await new Promise((r) =>
                setTimeout(r, Math.max(0, 61000 - (Date.now() - windowStart))),
              );
              windowStart = Date.now();
              sent = 0;
            }
            const batch = targets.slice(i, i + 4),
              signal = this.quoteController66.signal;
            const waiting = () => {
              if (this.alive && !this.waiting66) {
                this.waiting66 = true;
                this.setState({
                  quoteStatus:
                    "Waiting for the next Twelve Data request window…",
                });
              }
            };
            results.push(
              ...(await Promise.all(
                batch.map((t) =>
                  fetchQuote(t, key, historyKey, fetch, signal, waiting),
                ),
              )),
            );
            this.waiting66 = false;
            sent += batch.length;
            if (this.alive)
              this.setState({
                quoteStatus:
                  results.length + " / " + targets.length + " checked",
                quoteSummary: progress("checking"),
              });
            if (i + 4 < targets.length)
              await new Promise((r) => setTimeout(r, 300));
          }
          if (!this.alive) return;
          if (
            base !== this.state.data ||
            today !== iso() ||
            this.state.modal ||
            this.state.exchangePreview ||
            this.state.accountReview ||
            this.saving ||
            this.state.busy
          ) {
            finished = true;
            this.setState({
              quoteResults: results.map((q) => ({
                ...q,
                outcome: q.source
                  ? "Not saved — ledger or date changed"
                  : q.reason,
              })),
              quoteStatus:
                "Refresh skipped while editing or after date changed. Recorded prices retained.",
              quoteSummary: progress("skipped"),
            });
            return;
          }
          this.setState({
            quoteSummary: progress("saving"),
            quoteStatus: "Saving valid prices…",
          });
          const { next, count } = applyQuoteRows(base, results, today),
            details = axis34QuoteOutcomes(base, next, results, today);
          if (count) await this.save(next);
          finished = true;
          if (this.alive)
            this.setState({
              quoteResults: details,
              quoteStatus:
                count +
                " / " +
                all.length +
                " active asset prices saved · " +
                details.filter((q) => q.outcome === "Already recorded").length +
                " already recorded · " +
                details.filter((q) => !q.source).length +
                " unavailable" +
                (automatic
                  ? " · Automatic refresh checked " +
                    targets.length +
                    " eligible assets."
                  : ""),
              quoteSummary: progress("done", count),
            });
        } catch (e) {
          finished = true;
          if (this.alive)
            this.setState({
              quoteResults: results.map((q) => ({
                ...q,
                outcome: q.source ? "Not confirmed saved" : q.reason,
              })),
              quoteStatus: "Price refresh failed. No new prices confirmed.",
              quoteSummary: progress("failed"),
            });
        } finally {
          this.quoteBusy = false;
          this.quoteController66 = null;
          this.waiting66 = false;
          if (this.alive) {
            this.setState({
              quoteLoading: false,
              ...(!finished
                ? {
                    quoteSummary: progress("skipped"),
                    quoteStatus: "Price update interrupted.",
                  }
                : {}),
            });
          }
        }
      },
      async setMarketPrefs(key, auto) {
        if (this.quoteBusy || this.saving || this.marketPrefsPending)
          return this.notify("Finish the current save or price update first.");
        this.marketPrefsPending = true;
        this.setState({ marketPrefsPending: true });
        try {
          await window.FolioVault.saveMarketPrefs({
            key,
            auto,
            lastAttempt: this.lastQuoteAttempt,
          });
          this.marketKey = key;
          this.autoPrices = auto;
          this.setState({
            quotePreview: null,
            quoteStatus: key
              ? "Stock key saved on this device."
              : "Stock key not configured.",
          });
        } catch (e) {
          this.notify("Could not save price settings.");
        } finally {
          this.marketPrefsPending = false;
          this.setState({ marketPrefsPending: false });
        }
      },
      async commitPrices() {
        let p = this.state.quotePreview;
        if (!p || this.saving || this.quoteBusy) return;
        if (p.base !== this.state.data) {
          this.setState({ quotePreview: null });
          return this.notify("Ledger changed. Refresh prices again.");
        }
        try {
          let { next, count } = applyQuoteRows(p.base, p.rows);
          if (count) await this.save(next);
          this.setState({
            quotePreview: null,
            quoteStatus: count
              ? count + " prices saved."
              : "Prices already up to date.",
          });
          this.notify(
            count ? count + " market prices updated." : "No new price records.",
          );
        } catch (e) {
          this.notify(e.message);
        }
      },
      priceFillStatus66() {
        const prefs = window.FolioVault.marketPrefs?.() || {},
          p = prefs.fill66,
          z = this.state;
        const summary =
          p && p.day === axis160Today()
            ? (p.complete ? "Daily fill" : "Daily fill in progress") +
              " · " +
              p.count +
              " prices added" +
              (p.failed ? " · " + p.failed + " requests failed" : "")
            : "Missing daily prices fill while AXIS is open and online.";
        return $(
          "div",
          { className: "fill66" },
          this.autoPrices &&
            $(
              "small",
              { role: "status" },
              z.fillStatus66 || z.fillError66 || summary,
            ),
          !prefs.historyKey &&
            $(
              "small",
              null,
              "Connect Twelve Data under Historical prices for stock and fund fallback quotes and daily history.",
            ),
        );
      },
      quoteResults66(active) {
        const results = this.state.quoteResults?.filter((q) =>
          active.has(q.symbol),
        );
        if (!results?.length) return null;
        return fold(
          "Refresh results",
          ...results.map((q) =>
            $(
              "div",
              { key: q.symbol, className: "quote66" },
              $("b", null, q.symbol),
              $("b", null, q.source ? displayPrice(q.value) : "—"),
              $(
                "small",
                null,
                q.outcome || q.reason,
                q.source &&
                  " · " +
                    (q.observed ? "Twelve Data" : q.source) +
                    " · " +
                    quoteDate(q, iso()),
                q.source &&
                  q.old > 0 &&
                  q.old !== q.value &&
                  " · Was " + displayPrice(q.old),
              ),
            ),
          ),
        );
      },
      pricePanel() {
        let z = this.state,
          p = z.quotePreview,
          ready = p?.rows.filter((x) => x.source) || [],
          failed = p?.rows.filter((x) => !x.source) || [],
          active = new Set(quoteTargets(z.data).map((t) => t.symbol)),
          last = z.data.transactions
            .filter(
              (t) => isDailyQuote(t) && t.date <= iso() && active.has(t.symbol),
            )
            .sort(
              (a, b) =>
                b.date.localeCompare(a.date) || quoteTime(b) - quoteTime(a),
            )[0];
        return $(
          "section",
          { className: "card" },
          $(
            "div",
            { className: "cash-row" },
            $(
              "div",
              null,
              $("h2", null, "Market prices"),
              $(
                "small",
                { className: "muted" },
                "Active holdings · Finnhub / Twelve Data / Coinbase",
              ),
            ),
            button(
              z.quoteLoading ? "Updating…" : "↻ Update prices",
              () => this.refreshPrices(),
              "primary",
              { disabled: !!z.quoteLoading || z.busy || !active.size },
            ),
          ),
          z.quoteStatus &&
            $("p", { className: "fine", role: "status" }, z.quoteStatus),
          $(
            "small",
            { className: "muted" },
            last
              ? "Latest saved observation: " + last.date
              : "No daily snapshots saved yet.",
          ),
          !p && this.quoteResults66(active),
          $(
            "div",
            { className: "cash-row" },
            $("span", null, "Save daily prices automatically"),
            button(
              z.marketPrefsPending ? "Saving…" : this.autoPrices ? "On" : "Off",
              () => this.setMarketPrefs(this.marketKey || "", !this.autoPrices),
              "secondary",
              {
                "aria-label": "Save daily prices automatically",
                "aria-pressed": this.autoPrices,
                disabled: !!z.quoteLoading || z.busy || z.marketPrefsPending,
              },
            ),
          ),
          this.priceFillStatus66(),
          $(
            "details",
            null,
            $(
              "summary",
              null,
              this.marketKey ? "Stock quotes connected" : "Set up stock quotes",
            ),
            $(
              "form",
              {
                onSubmit: (e) => {
                  e.preventDefault();
                  let form = e.currentTarget,
                    key = form.elements.marketKey.value.trim();
                  if (!key) return;
                  this.setMarketPrefs(key, this.autoPrices);
                  form.reset();
                },
              },
              $(
                "label",
                { className: "field" },
                $("span", null, "Finnhub API key"),
                $("input", {
                  name: "marketKey",
                  type: "password",
                  required: true,
                  maxLength: 256,
                  autoComplete: "off",
                }),
              ),
              $(
                "div",
                { className: "page-actions" },
                $(
                  "button",
                  {
                    type: "submit",
                    className: "btn secondary",
                    disabled: !!z.quoteLoading,
                  },
                  "Save key",
                ),
                this.marketKey &&
                  button(
                    "Forget key",
                    () => {
                      this.setMarketPrefs("", this.autoPrices);
                    },
                    "text",
                    { disabled: !!z.quoteLoading },
                  ),
              ),
            ),
            $(
              "p",
              { className: "fine" },
              "Free market-data key from ",
              $(
                "a",
                {
                  href: "https://finnhub.io/register",
                  target: "_blank",
                  rel: "noopener noreferrer",
                  style: { color: "var(--accent)" },
                },
                "Finnhub",
              ),
              ". Key saved encrypted on this device only. Crypto needs no key.",
            ),
          ),
          p &&
            $(
              "div",
              { className: "stack" },
              $(
                "div",
                { className: "cash-row" },
                $("b", null, ready.length + " available"),
                $("small", null, failed.length + " skipped"),
              ),
              $(
                "div",
                { className: "quote-rows" },
                p.rows.map((q) =>
                  $(
                    "div",
                    { className: "list-row quote-result", key: q.symbol },
                    $(
                      "div",
                      null,
                      $("b", null, q.symbol),
                      $(
                        "small",
                        null,
                        q.source
                          ? q.source + " · " + quoteDate(q, iso())
                          : q.reason,
                      ),
                    ),
                    $(
                      "div",
                      { className: "quote-value" },
                      $("b", null, q.source ? displayPrice(q.value) : "—"),
                      q.source &&
                        $("small", null, "Was " + displayPrice(q.old)),
                    ),
                  ),
                ),
              ),
              $(
                "div",
                { className: "page-actions" },
                button("Apply prices", () => this.commitPrices(), "primary", {
                  disabled: !ready.length || z.busy,
                }),
                button(
                  "Cancel",
                  () => this.setState({ quotePreview: null, quoteStatus: "" }),
                  "text",
                ),
              ),
            ),
          $(
            "small",
            { className: "muted" },
            "If Finnhub cannot quote a stock or fund, AXIS tries the latest Twelve Data close. The counter tracks new or updated quotes. Historical fills are counted separately.",
          ),
        );
      },
      priceHistoryTools() {
        const s = this.state.data,
          latest = activePriceRows(s),
          targets = quoteTargets(s);
        return $(
          "div",
          { className: "stack" },
          $(
            "div",
            { className: "page-actions" },
            button("‹ Investments", () => this.go("investments"), "text"),
            button(
              "+ Manual price",
              () => {
                const target = targets[0];
                if (target)
                  this.open("transactions", null, {
                    type: "price",
                    symbol: target.symbol,
                    account: target.account,
                    activePriceOnly: true,
                  });
              },
              "primary",
              { disabled: !targets.length },
            ),
          ),
          this.pricePanel(),
          fold(
            "Latest saved prices",
            $(
              "p",
              { className: "fine" },
              latest.length + " active assets · Currently held only",
            ),
            latest.length
              ? $(
                  "div",
                  {
                    className: "axis161-price-list",
                    role: "group",
                    "aria-label": "Latest saved prices list",
                  },
                  $(
                    "div",
                    { className: "axis161-price-head", "aria-hidden": true },
                    $("span", null, "Asset"),
                    $("span", null, "Date"),
                    $("span", null, "Unit price"),
                    $("span", null, ""),
                  ),
                  ...latest.map(({ symbol, observation: t }) =>
                    $(
                      "button",
                      {
                        key: symbol,
                        type: "button",
                        className: "axis161-price-item",
                        onClick: () =>
                          t?.type === "price"
                            ? this.open("transactions", t, {
                                activePriceOnly: true,
                              })
                            : this.open("transactions", null, {
                                type: "price",
                                symbol,
                                account: targets.find(
                                  (q) => q.symbol === symbol,
                                )?.account,
                                activePriceOnly: true,
                              }),
                        "aria-label":
                          symbol +
                          " · " +
                          (t
                            ? t.date + " · " + displayPrice(t.price)
                            : "No recorded price"),
                      },
                      $(
                        "span",
                        { className: "axis161-price-symbol" },
                        $("b", null, symbol),
                        t && t.type !== "price" && $("small", null, "Trade"),
                      ),
                      $(
                        "span",
                        { className: "axis161-price-date" },
                        t ? t.date : "—",
                      ),
                      $(
                        "b",
                        { className: "axis161-price-value" },
                        t ? displayPrice(t.price) : "—",
                      ),
                      $(
                        "span",
                        { className: "v6-chevron", "aria-hidden": true },
                        "›",
                      ),
                    ),
                  ),
                )
              : $("p", { className: "empty" }, "No active assets."),
            $(
              "p",
              { className: "fine" },
              "Tap an asset to edit its recorded price or add a manual observation. Historical sold assets remain available for balances and performance.",
            ),
            button(
              "Download complete asset history (JSON)",
              () => {
                if (
                  confirm(
                    "Export readable asset prices and holdings? Includes historical sold assets. This file is not encrypted.",
                  )
                )
                  downloadText(
                    JSON.stringify(dailyAssetHistory(s)),
                    "axis-daily-asset-history-" + iso() + ".json",
                    "application/json",
                  );
              },
              "secondary",
            ),
          ),
        );
      },
      valuations: function () {
        const z = this.state,
          s = z.data,
          mode = z.valuationCoverage === "scoped" ? "scoped" : "all",
          accounts = portfolioAccounts(s).filter((a) => v6OwnerMatch(a, z)),
          account = accounts.some((a) => a.id === z.valuationCoverageAccount)
            ? z.valuationCoverageAccount
            : "";
        const scoped = {
          state: { ...z, perfAccount: account },
          go: (...args) => this.go(...args),
        };
        return $(
          "div",
          { className: "stack" },
          this.priceHistoryTools(),
          card(
            "Coverage scope",
            "Market positions only. Review lending rates in Portfolio → Yield.",
            $(
              "div",
              { className: "segmented" },
              ...["all", "scoped"].map((k) =>
                button(
                  k === "all" ? "All accounts" : "Selected scope",
                  () => this.setState({ valuationCoverage: k }),
                  mode === k ? "selected" : "text",
                  { "aria-pressed": mode === k },
                ),
              ),
            ),
            mode === "scoped" &&
              $(
                "label",
                { className: "field" },
                $("span", null, "Investment account"),
                $(
                  "select",
                  {
                    value: account,
                    onChange: (e) =>
                      this.setState({
                        valuationCoverageAccount: e.target.value,
                      }),
                  },
                  $(
                    "option",
                    { value: "" },
                    "All accounts in selected owner scope",
                  ),
                  accounts.map((a) =>
                    $("option", { key: a.id, value: a.id }, a.name),
                  ),
                ),
              ),
            v7PriceCard(scoped, mode === "all"),
          ),
          fold("Historical prices", $(Axis160History, { app: this })),
        );
      },
    },
  };
};
