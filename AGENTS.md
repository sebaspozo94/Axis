# Maintaining AXIS

## V1.0.0 development

Work in src/. Follow ARCHITECTURE.md for the module map. Run `node tools/build.cjs` then `node tools/build.cjs --check` and include generated changes with their inputs. The release approval gate applies before any deployment.

[Production](https://sebaspozo94.github.io/Axis/) uses GitHub Pages from the root of [main](https://github.com/sebaspozo94/Axis). Read README.md for the current user workflows. Check the actual main commit, open PRs, AXIS_RELEASE and workflow results before starting work. Keep both documents current. Use Git history for prior releases.

## Guardrails

- Preserve touch-action manipulation across nested scrolling panels and pinch-zoom on gesture surfaces. Keep browser zoom enabled in the viewport.

- Keep inferred recurring payments and projected investment income separate from saved cash schedules. Daily forecasts reuse axis14Projection. Data quality suggestions must require manual correction. CSV maps and favorite amounts stay in encrypted device preferences. Include tests/v28.cjs in the next requested verification pass.
- V67 import drafts use earnings412 for dividends and staking. Keep receipt review, account-scoped asset eligibility, source hints, linked purchase undo and duplicate checks together. Exercise the synthetic import cases in tests/v28.cjs.
- V28 activity import uses Screenshot20, csv28, pdfRows28 and duplicates20 independently of statement reconciliation. Preserve local parsing and explicit override. pdf28.js and pdf28.worker.js are the unmodified legacy minified ES modules of pdfjs-dist 5.6.205, distributed with PDF-LICENSE.txt. Test only generated fixtures.

- Keep tests/v27.cjs covering the spending reserve, account eligibility on rename, realized trading results, sparse quotes, income attribution and mixed screenshot rows. Exercise fresh-device recovery with a disposable vault in browser smoke tests.

- Use only synthetic vaults, fixtures and screenshots. Never access or modify real ledgers, credentials or private sync repositories during development. Never commit financial exports, personal screenshots, API keys or credentials.
- Preserve storage keys, encryption, sync and exchange formats, original record IDs, classifications, ownership and linked postings. Internal Folio names and numbered identifiers can be compatibility contracts. Trace callers before changing them.
- Keep every useful workflow reachable. Preserve Dashboard capabilities, signed balances, growth periods and selection behavior. Prefer compact primary views and expandable advanced tools. Check touch, keyboard, portrait and landscape layouts. Chart selection highlights the named item. Use explicit links for navigation.
- Route distribution and allocation plots through v110Chart. Read the device chart style only from Appearance. Keep chart format out of individual screens and saved views. Test both styles with tests/ui-consistency.cjs and tests/browser-smoke.cjs.
- Save locally. Keep the manual and 6 PM America/Chicago sync policy, with no catch-up. Never silently post transactions, resolve conflicts, trade, or repair discrepancies. Never instruct users to clear site data as an update step.

## Source map

| Files | Responsibilities |
| --- | --- |
| index.html, app.js | Page shell, bundled React, styles, routing, forms, ledger and charts. Follow prototype assignments and captured methods through the final renderer. |
| navigation.js | Shortcut catalog, weekly ranking, allowed preferences and card wrapping |
| finance.js, v7.js, axis18.js | Reporting, exchange metadata, checks, forecasts and scenario helpers |
| investment.js, historical.js | Holdings, performance and historical quotes |
| automation.js, cashflow.js, activity-audit.js | Schedule analysis, cash projections and activity history |
| vault.js, sync.js, compression.js, reliability.js | Local storage, encryption, remote reconciliation, compression and recovery |
| sw.js, manifest.webmanifest, icons | Offline shell, lazy reader cache and installation |
| OCR-LICENSES.txt | Attribution for the bundled reader, worker, WebAssembly core and language data. Keep the files at their expected paths. |

## Financial rules

### Accounts, ownership and activity

- USD recorded ledger with immutable IDs; preserve Sebastian/Claudia/Joint ownership semantics supported by the existing application and owner-scoped reports. No unassigned ownership introduced by development. Do not infer new owners or classifications.
- Net worth uses signed asset/liability balances and existing in-transit transfer adjustments. Preserve account-scoped posting dates, historical balances and statement verification.
- Distinguish balance movement (can include deposits/transfers) from actual investment/savings growth. Loan principal, transfers, asset purchases/sales and reconciliation movements are not ordinary income or expenses. Loan interest and other real expenses follow the established classifications.
- Reimbursements reduce net expenses only in the applicable category/filter scope; retain gross spending and reimbursement detail. Do not count reimbursements twice.
- Activity Charts uses v83ActivityRows, activityPosting48, v90Activity and v91MovementValue. Group by full paths to keep duplicate labels distinct. Build parent selectors before narrowing the chart. An empty parent means All at that level. Keep selectors, drill-down and saved views aligned. Ignore future postings, preserve the current filters, and show gross activity with transfers counted once per range. A selection highlights only. Use explicit controls for child groups and records. Keep custom endpoints inclusive and weeks Monday through Sunday. Exercise tests/activity-calendar.cjs and tests/browser-smoke.cjs.
- Activity calendar uses recorded daily income minus net expenses, not total balance movement. Non-income/expense movements can remain visible in the day list. Month/list/filters must match existing calculation semantics; preserve future-date exclusions and account posting-date behavior.
- Existing classification metadata includes separate Income, Expense and Other Movement hierarchies. Preserve approved hierarchy, subcategory, trip and audit fields; classify through the established helpers rather than inventing replacement categories. Deleting a category/subcategory must warn, retain historical transactions and flag missing classification in Database health.
- Existing groups include reimbursements, investments, internal transfers, reconciliation/currency conversion and loans. Keep these distinct from income/expense. Preserve categories for travel, vehicle, personal spending/care, subscriptions and financial earnings as implemented.
- Encrypted named Activity views are device-local (up to five), not synced or included in backups. Ordinary navigation respects remembered view; explicit drilldowns retain their supplied filters and list view.

### Investments and earnings

- V58 plots both cumulative totals on a shared scale in account Trading history and asset Gain / loss. Use detailGainPeriod for the account range. Share incomeRows57 for attribution and count only the income leg once on its recorded date. The comparison separates dividends and staking in the readout. Exclude both from the dashed series using the same invested capital. An account payout without a symbol stays out of asset history. Interest alone cannot create a market asset. Keep lending separate and use targetAssets65 for current per-account market holdings. Keep realized and unrealized trading figures separate. Lifetime cards and rankings include dividends regardless of the retired V57 preference. Exercise tests/v57.cjs and tests/browser-smoke.cjs.

- V55 purchase entry uses Purchase55, purchaseAssets55 and purchase55 for both transaction editors. Total paid includes the fee. Subtract it in cents before deriving the unrounded unit price. Save the standard amount, units, price and fee only. Cash, basis and optional funding include the fee once. Preserve sell and in-kind restrictions and keep linked earnings on their own path. Exercise tests/v55.cjs and the purchase scenarios in tests/browser-smoke.cjs.

- Purchase: may use an existing or new symbol. Sell and in-kind transfer: require assets actually held in the selected source account on the transaction date; preserve valid historical edits. Reinvest/direct asset earnings: require recorded assets in the receiving account (exclude price-only symbols). Validate on save, not just in the UI.
- Keep cash, lending and holdings distinct, including the existing Coinbase lending representation. Separate dividends, staking, lending rewards, interest and fees under the current ledger rules.
- Reinvestment is linked income plus acquisition; do not duplicate income or cash flows. Respect cost basis, realized/unrealized gains, trade fees, and in-kind transfer basis effects.
- Show daily and weekly **trading P/L** separately from YTD/Lifetime growth (which includes recorded attributed income where appropriate). Contributions are not profit. Positive cash in allocation is separate from asset returns.
- V66 keeps one allocation row per symbol. Test account changes and planned holdings. Price fallback uses dated Twelve Data closes only after an unusable stock quote. Keep the automatic sweep behind the daily price setting and resume via device-only market preferences. Never synthesize prices for missing sessions. Use generated records and mocked providers in tests/historical.cjs and tests/browser-smoke.cjs.
- Price refresh auto-accepts valid new daily recorded observations; report updated/total active symbols. Do not count an unchanged/already-recorded quote as a new saved record. Provider settings, full outcomes, missing/stale valuation diagnostics remain accessible in Asset prices.
- Recorded values are not live broker balances. Mark missing or stale observations; do not convert missing returns to zero. Preserve selected dates and scoped asset card calculations.
- Performance uses account-value change net of external flows, estimated time-weighted linked Modified Dietz and guarded XIRR money-weighted return; label limits, missing valuation/transfer prices and approximate methodology. Benchmark uses saved prices, price-only unless supported otherwise. Return bridge reconciles realized/unrealized, income, fees and residual without double-counting trade fees.
- Allocation targets and stress scenarios are descriptive/hypothetical, not trading instructions. Preserve full target coverage and current valuation guards; no automatic trading.

### Budget, financial health, planning, reports

- Budget periods: monthly, calendar quarter (monthly limit × 3), rolling 365 days and YTD (monthly limit × 12). Clearly disclose full, unprorated limits and spending without limits. Limits remain shared household limits. Historical budget comparisons use current limits unless historical settings actually exist.
- Financial health distinguishes liquidity, obligations, emergency coverage, savings/cash flow and essential spending; do not infer restricted cash is freely spendable or present an arbitrary score as fact. Incomplete history/classification must be identified.
- Cash-flow schedules are confirmed plans, not real transactions. Forecast starts from recorded cash and includes confirmed future schedules; combined positive cash can hide individual account shortfalls. Do not double-count scheduled card payments or include unscheduled future expenses as known. Suggested recurring events need approval.
- Savings goals and simulators are scenarios based on explicit assumptions; account overlap and missing links require warnings.
- Reports preserve month/quarter/year comparisons, partial period disclosures, named travel/trip metadata, gross/refund/net expenses and cash vs investment wealth attribution. Do not fabricate past limits or statement history.

## Verification and release

1. Stage a coherent change on a short-lived branch from the verified main SHA. Keep deployment on GitHub Pages. Do not edit production directly or force-push.
2. For app releases update AXIS_RELEASE, the HTML title, README, asset queries and the service worker cache together. Keep the static shell local. Never cache financial requests.
3. Run the checks below on synthetic data. Exercise changed paths, filters, remembered views and mobile layout. The browser workflow installs pinned Playwright and runs desktop Chromium and mobile WebKit with mocked external APIs. Preserve meaningful test coverage.
4. Open a PR. Verify the base and exact candidate head, mergeability and successful regression and browser checks before merging with expected head protection. Do not merge on missing, cancelled or failed checks.
5. Verify the actual merge SHA on main, both production checks and the matching Pages deployment. Check the live title and assets when possible. Report the PR, commit, verification results and any limitations. Distinguish browser emulation from physical device testing.
6. Before pruning branches, check for open work and compare branch tips with main. A matching historical tree preserves file contents even when commit ancestry differs. Never prune the separate data repository as part of an application cleanup.

Run from the repository root using Node 22 and Bash.

```bash
set -e
for f in *.js tests/*.cjs; do node --check "$f"; done
for f in tests/*.cjs; do
  if [ "$f" != tests/browser-smoke.cjs ]; then node "$f"; fi
done
npm install --no-save --no-package-lock playwright@1.51.1
npx playwright install --with-deps chromium webkit
node tests/browser-smoke.cjs
```

V29.3 groups Coinbase for reporting via groups29, totals29 and scope29. Keep settlement IDs separate. Test gross flows, stale estimated shares and reward attribution with tests/v29.cjs.

## V47 reports

Keep trendModel47 read-only. Use periodRows47 for the calendar series shared with Compare and reportTotals47 for monthly review and Trends. Calendar grouping carries the selected date. Custom aggregates the chosen dates and computes a weighted rate from totals. Preserve missing rate slots, partial flags, owner scope, selected dates on drilldowns, separate history downloads and lazy detail rendering. Test the selected date, amounts, history, transfers, reimbursements and cache invalidation in tests/budget-health.cjs. Exercise the report on both browser engines. No vault migration is needed.

## Investment navigation and eligibility

Keep persisted investment route keys compatible. Use section41 for Overview, Holdings, Performance, Income and Strategy. Keep window65 shared between the date-aware tabs, preserve the separate historical allocation range and test tests/v65.cjs. Use assetBook65 for market-only attribution, result41 for account results and investment.js for return paths and risk. A benchmark uses recorded prices only. Use matched65 to recompute both returns over the shared funded interval. Preserve price gaps and the main chart period. Preserve V35 deep links and selection across sections. Use result41 for net growth and trading comparisons. Keep Accounts and its details on YTD and retain separate Investments and Dashboard periods. Check starred carry-forward values, cutoff dates and Price coverage with sparse quotes in both dollar and percentage views. Calendar analysis and Income share calendar filters. Verify estimated and partial observations and weighted returns with synthetic cash flows. Earnings412 uses one account and date for all new receipts. Keep three lending routes (cash, same product, recorded asset) and the cash, reinvest and transfer choices for dividends and staking. Keep payout, withholding and charge rows linked to one gross receipt. Preserve original income attribution, automatic settlement, estimated vault shares and legacy event edits. Test product and Coinbase paths with and without a separate settlement ID. Exclude inactive lending from potential liquidity and preserve historical balances. Test parent and settlement expenses together in forecastHistory35, including scoped forecasts.

## V40 household and product invariants

Preserve optional household40 members and their IDs, features40, products40 and transaction product40 links when saving or restoring. Keep empty vaults unchanged until setup is submitted so a fresh vault can still join sync. Existing USDC lending uses its historical reader and account-scoped conversion prices. New lending uses independent AXL position IDs and cash on the same parent. Never send those IDs to quote services. Include total balances once, exclude lending from the market scope and spending, and restrict potential liquidity to on-demand products. Keep Manage lending products after both custom and legacy lending cards. Keep full-history portable and legacy regression fixtures in tests/v40.cjs. Use the Account features panel for new product capabilities.

## V48.0 consistency checks

Read [REVIEW.md](REVIEW.md) for the synthetic examples and trade-offs. Keep the [V48 regressions](tests/v48.cjs) in the main suite. Merge household settings together and stop on inconsistent member IDs and names. Use the relevant transfer legs in postingDays48 and keep earned income attributed to its source. Preserve a single transfer per combined range. Keep the mapped schedule list shared by Cash flow, the calendar and the manager. Reopen the stored schedule ID on edit. Local match confirmations must not silently release a household reserve. Keep both near-amount and posting-status warnings in import review.

## Dashboard and navigation through V53

Keep navigation.js before app.js in the shell and in the static cache. Limit the dashboard to five shortcuts with a three-link viewport on phones. Keep pins stable and refresh recommendations on completed local weeks only. Store only the approved tool IDs, aggregate weekly counts and shortcut preferences in the encrypted local slot. Exclude this slot from ledger saves, exports, sync, recovery and analytics. Disable counting when suggestions or the row are off. Test with synthetic data using tests/v53.cjs and tests/browser-smoke.cjs.

Maintain Standard as the dashboard default. Keep the layout setting separate from general screen density. Keep planning routes explicit, including the monthly review and independence calculator. Preserve history in memory only, including controlled card selections, nested disclosures and scroll. Test the privacy cover, reduced motion, keyboard, narrow widths, both themes and both browser engines before release.

## V56 categories and history

Keep edits within Income or Expense and protect operating classifications, investment earnings and transaction links. Update both trees, the registry, reimbursements, affected activity, limits and rules together. Review the effects of flattening two levels explicitly. Keep template and saved view changes device-local and atomic with the edit. Preserve undo. Keep the Travel report attached to its classification when renamed or demoted.

Retain only the most recent before/after edit for each live non-price activity. Validate old logs before compacting. Keep at most the latest legacy classification change where a full edit is unavailable. Preserve separate reconciliation, statement, trip and import provenance. Test old vaults, sync, conflicts and portable restore with synthetic data only.

## V54 activity and duplicate review

Keep net savings as the default for OnePay Credit Builder contributions and later releases. For a ledger with a previous single-account Repayment Made debit on Credit Builder, allow an explicit balance payment from the same account. It reduces that balance and net worth only. Never infer a matching bank transfer or rewrite earlier payments. Keep one Repeat button per eligible calendar row. Maintain ownership and restricted cash eligibility. Ordinary pre-ledger debt starts with negative principal. Validate repayments on their posting date and across later balances. Do not fabricate borrowing proceeds.

Repeat into a fresh draft from an allowlist. Never reuse a transaction ID, receipt, purchase link, statement match or linked event ID. Keep historical exceptions guarded. Share pending duplicate groups across Financial health, the checklist, Suggestions, Database health and their reporting. Merge duplicateReviews54 independently by marker. Do not suppress import warnings, change transactions or automatically delete a record. Run tests/v54.cjs and both browser engines with generated records.
