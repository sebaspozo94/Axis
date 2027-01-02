## Separate editor widgets, supporting panels and build-time bindings · refactor/axis-v1 HEAD after 6086bb409d
90 Node 22 checks passed including V89 comparisons. Exact candidate browser and upgrade verification pending. Next Verify the committed tree from a clean checkout with pinned browsers, upgrade rehearsal and benchmarks. No release approved.

## Align mobile summary, filter labels and Holdings explanations with the preview · refactor/axis-v1 HEAD after 0814bdce0a
89 Node 22 checks and the revised upgrade rehearsal passed. Playwright 1.51.1 Chromium and WebKit passed the full prior candidate before polish. Used isolated Debian 12 WebKit dependencies on this Debian 13 host. Recheck after cleanup. Next Extract remaining editor classes, delete verified dead helpers and rerun final gates on the exact remote branch. No release approved.

## Stage V1.0.0 build and rehearse encrypted upgrade and rollback · refactor/axis-v1 HEAD after 80e33d40ce
Node 22.24 passed 89/89 with V89 comparison, mock sync and recovery checks. Playwright 1.51.1 Chromium passed tools/upgrade.cjs including actual worker replacement, offline reload and rollback with saved views and a V1 recovery file readable by V89. AST parity verified after compacting app.js. Pinned full browser run in progress. Next Polish mobile reference differences, repeat pinned tests and verify a clean remote checkout before release review. No release approved.

## Move financial calculations, import and quote services into 20 modules · refactor/axis-v1 HEAD after 675746af46
89/89 Node checks, Chromium and WebKit smoke passed under the prior version exception. Local 25k transfer history median 37.0 ms vs V89 36.1 ms. The 50k review fixture passed. Generated app.js grew to 1,711,401 bytes, 426,686 gzip. Next Reduce generated size, remove duplicate exports and complete isolated upgrade, rollback and recovery testing. No release approved.

## Separate 17 screen and navigation modules behind explicit adapters · refactor/axis-v1 HEAD after d0712b937a
89/89 Node checks including V89 method contract comparison. Desktop Chromium and mobile WebKit smoke passed with the documented version caveat. Next Move remaining reporting, planning and activity calculations into domain modules and reduce shell dependencies. No release approved.

## Extract responsive styles, shared controls and distribution charts · refactor/axis-v1 HEAD after f8cbc10e3b
87/87 Node checks, desktop Chromium and mobile WebKit smoke passed with the existing Playwright exception. tools/check-gallery.cjs passed widths 320, 375, 812, 1280, light/dark and both chart styles with keyboard selection. Next Extract independent screen modules and route the existing methods through the application composition root. No release approved.

## Centralize ledger reads, postings and revision caches · refactor/axis-v1 HEAD after 5584063f88
87/87 Node checks passed with AXIS_BASELINE_DIR pointing at V89 sources. Synthetic 30,000-row series matched V89 for cent and fractional fees. Browser rerun pending. Next Extract the design tokens, distribution chart and reusable UI, then separate screen adapters. No release approved.

## Extract encrypted device preferences and recovery services · refactor/axis-v1 HEAD after 626081f601
85/85 Node checks passed. Local index.html passed Chromium 1.51.1 and WebKit via Playwright 1.62.1, including encrypted reload. Pinned WebKit remains pending. Next Move posting dates, ledger reads, totals and revision caching behind one domain factory. No release approved.

## Storage checkpoint · refactor/axis-v1 HEAD after fcd1f34
Local store extracted. 82 checks and both browser paths passed with the version exception in TEST_PLAN.md. Next isolate encrypted device preferences and recovery from src/vault.cjs. Run node tools/build.cjs before testing. Prior chat summary recovered, exact message unavailable. No release approved.

## Reporting checkpoint · refactor/axis-v1 HEAD after 9252c19
Shared reporting build complete. 80 non-browser checks passed. Next isolate vault storage without changing persistence or recovery. Full release gates pending.

## V1.0.0 branch checkpoint · refactor/axis-v1
Resume at branch HEAD after 5d3fede. Initial audit and baseline complete. See TEST_PLAN.md. Next build modular sources. Roadmap supplied by delegation, original chat unavailable. Earlier release instructions below are historical. No release approved.

# AXIS project handoff

[Live app](https://sebaspozo94.github.io/Axis/) · [Source](https://github.com/sebaspozo94/Axis) · [User guide](README.md) · [Maintenance and release instructions](AGENTS.md) · [Open work](https://github.com/sebaspozo94/Axis/pulls) · [Actions](https://github.com/sebaspozo94/Axis/actions)

## Start a new chat

> Continue AXIS in sebaspozo94/Axis. Read PROJECT_HANDOFF.md, AGENTS.md and README.md on current main. Check the latest commit, open pull requests, AXIS_RELEASE, workflow results and live version before editing. Use synthetic data only. Preserve existing vaults and workflows. For implementation requests, test the change, release through a reviewed pull request and verify production. My next request is …

**V89.0 · January 1, 2027.** Mobile design refresh built on [V88.0](https://github.com/sebaspozo94/Axis/tree/78ff7811d8f9645a187e88aedd0f761343af27b6). Check [current main](https://github.com/sebaspozo94/Axis/commits/main/) and Actions before editing. [REVIEW.md](REVIEW.md) records the V48 findings.


AXIS grew from Folio. It is a mobile-first personal and household finance app with a local encrypted USD ledger. GitHub Pages publishes the static app. The public source contains no user vault needed to run it. The app records what happened elsewhere. Recording a trade, transfer or reward has no effect at a bank, broker or lending provider.

## Product decisions to carry forward

- Make the everyday answer visible first. Put setup, diagnostics and occasional actions after results or in expandable sections. Preserve access to detailed analysis. When asked to discuss a design, discuss it before implementation.
- Prioritize small iPhone screens. Use consistent labels, signed amounts, periods, colors and date formats. Keep primary actions reachable without hiding fields. Size carousels to the current card. Preserve scrolling, swiping, keyboard access and pinch zoom.
- Tapping a chart or legend should normally highlight and name the selection. Use explicit navigation for deeper details. Trends intentionally lets a bar select a period.
- Preserve the established Dashboard experience and independent growth settings. Avoid unrelated visual rewrites. Keep historical entries editable. Prefer account capabilities and stable IDs over provider names.
- Existing data is authoritative. Retain IDs, owner links, account-specific posting dates, classifications, linked events, historical prices, storage keys, encryption and import/export compatibility. Never restore an old baseline over current work.

## Where users go

| Tab | First place to look | Important behavior |
| --- | --- | --- |
| Dashboard | Net worth, distribution, growth, budget and accounts | Signed balances and transfer timing matter. Growth may use YTD or lifetime. Household budget is shared. |
| Activity | Calendar, List, Charts, filters and entry | Day balance equals classified income less net expenses. Transfers can appear in the list without changing that figure. Preserve the selected day and explicit drilldown filters. Imports start in + Activity. |
| Accounts | Balances, history, account details and identity | Investment performance here stays YTD. Account features govern cash, investing, staking, lending and interest. Cash availability is a separate decision. Preserve archived and closed history. |
| Investments | Overview, Holdings, Performance, Income | Performance compares portfolios, accounts, market assets and periods. Holdings separates Market, Lending and Cash. Income explains sources and destinations. |
| Planning | Investment strategy, spending, financial security, goals, reports and advanced tools | Keep obligations, spendable cash, potential liquidity and net worth distinct. A forecast or proposed recurring item never creates a posting by itself. |

Settings handles household membership, preferences, backup, recovery and sync. Renaming a member preserves identity. Household membership alone grants no device access. Keep a new vault eligible to connect to an existing vault until setup is confirmed.

## Financial behavior and edge cases

### One ledger and consistent reports

Use shared calculations for equivalent inputs. Reuse results by ledger revision, date and owner or account scope. Refresh affected results after edits, restore or date changes. Separate periods need their own inputs. Round for display and preserve unit-price precision. A missing value can mean insufficient information. Never turn it into an invented zero.

Reimbursements reduce applicable expenses once. Retain gross, reimbursement and net detail. Exclude internal transfers, loan principal, asset purchases and reconciliation movements from ordinary spending and income. Distinguish deposits from profit. Reconcile statements against the signed closing balance and the selected account's own postings. Verify only matching balances.

Monthly budget limits scale by three for a quarter and twelve for YTD or rolling 365 days. These are full limits. Retain spending and limit amounts alongside warnings. Distinguish essential spending from average net expenses when reporting emergency coverage. Avoid reserving the same cash twice for overlapping goals.

### Brokerage and lending

Coinbase normally appears as one brokerage. Older records may have distinct trading and cash settlement IDs. Keep both for historical edits and statement reconciliation. Use `groups29`, `totals29` and `scope29` to trace aggregation. Include eligible cash once in forecasts. Account restrictions, closure and archival affect eligibility. Advanced views may expose underlying records.

New lending products use account capabilities and independent AXL position IDs. Use the parent account's cash. Legacy USDC lending retains its own reader, dated conversion prices and settlement mapping. Never query a market price service for an internal lending ID. Balance products use total USD value. Share or token products use quantity and unit price. An advertised APY is separate from observed valuation.

Include lending once in wealth and applicable net growth. Exclude it from market ticker concentration, traded holdings and spendable cash. Only active on-demand products qualify for potential liquidity. The 40% concentration review considers positive market positions by ticker. A genuine market concentration can still trigger it. Keep **Manage lending products** after every custom and legacy card, with access still available when empty.

### Earnings

Choose one account and date. Lending offers only accounts with lending. Keep income attributed to the original source exactly once, even when the destination differs. Follow the linked records through edits.

| Selection | Ledger effect |
| --- | --- |
| Lending → cash | Credit account cash with the income. |
| Lending → reinvest | Credit cash, then move the reinvested amount internally to the same lending product. |
| Lending → receive as asset | Credit cash, then record a linked purchase of an eligible asset recorded in that account. |
| Dividend, staking or interest | Offer cash or applicable reinvestment. Preserve the original income source. |

Keep any unreinvested balance in cash. Avoid a separate reward for growth already in the product valuation. Preserve estimated share flags and legacy edits. Validate eligible holdings at save time. A quote alone does not establish ownership.

### Performance and Trends

- Investments remembers 1D, 7D, 30D, 90D, 365D, YTD or all history. Compare periods supports two windows and dollar or percentage results. Net growth includes trading, earnings and lending after fees. Trading only excludes lending, separate income and account fees. Overview charts balances. Performance charts growth over the selected period.
- Use the latest observation available by each cutoff. Never borrow a future price. Show available estimates with an asterisk and explain affected assets and dates in Price coverage. Keep a dash when there is no defensible result. Contributions are external flows. Preserve estimated linked Modified Dietz and guarded XIRR calculations.
- Planning → Reports → Trends opens on the current month. Month, Quarter and Year carry a selected date. Custom supports exact dates and All time. Keep totals, category breakdown, cash movements, drilldowns and selected-period CSV aligned to the same owner and dates. History is separate. Compute savings rate from aggregate savings divided by positive aggregate income. Preserve gaps and partial-period indicators.

## Code map

| Area | Starting points |
| --- | --- |
| Shell and UI | `index.html` loads the app. `app.js` contains bundled React, styles, ledger integration, forms and rendering. Follow prototype assignments and captured methods through the last active renderer. Search by symbol because lines move. |
| Domain modules | ledger.js replays holdings and cash. earnings.js handles attribution and payout splits. performance.js handles returns. forecasts.js builds scenarios. entry.js and imports.js produce drafts. components.js supplies shared controls. Load all seven before app.js. |
| Investment views | `portfolio181`, `section41`, `result41`, `Earnings412`, `productPanel40` in app.js. See `investment.js` and `historical.js` for calculations and prices. |
| Reports | `trendModel47`, `periodRows47`, `reportTotals47` and `forecastHistory35`. Check `finance.js`, `v7.js` and `axis18.js` for supporting logic. |
| Activity and projections | `activity-audit.js`, `automation.js`, `cashflow.js`. Import paths include `Screenshot20`, `csv28`, `pdfRows28` and `duplicates20`. Keep parsing local, review duplicates and require confirmation. Statement matching is separate. |
| Storage and recovery | `vault.js`, `sync.js`, `compression.js`, `reliability.js`. Preserve `household40`, `features40`, `products40` and transaction `product40` links. |
| Offline app | `sw.js`, `manifest.webmanifest`, icons, local OCR and PDF reader assets and licenses. Cache the shell and reader resources only. Never cache financial requests. |

## Data safety and recovery

Use disposable synthetic vaults, screenshots and imports for development. Keep real data, private sync locations, tokens, passwords and personal screenshots out of issues, commits and tests. Do not inspect the separate private sync repository while developing the app.

The encrypted backup is the recovery artifact. A readable transaction export is insufficient. Verify recovery before major data work. Named Activity views are device-local. Save locally, with manual sync or a 6 PM America/Chicago attempt when visible, unlocked, online and idle. There is no catch-up. Conflicts require review. Never recommend clearing site data to update AXIS.

## Recent milestones and regression checks

| Milestone | What to protect |
| --- | --- |
| V29–35 | Combined brokerage reporting, settlement history, rewards, consistent calculations and forecast eligibility. Exercise legacy fixtures and scoped reports. |
| V40 | Configurable households, account features and independent lending. Run `tests/v40.cjs` alongside legacy cases in `tests/v29.cjs`. |
| V41 and subsequent earnings updates | Four investment sections, YTD Accounts, starred estimates and simplified earnings. Check both settlement models, missing prices and linked edits. |
| V47 | Period-driven Trends. Test period changes, reimbursements, transfers, zero income, CSV scope and cache invalidation in `tests/budget-health.cjs`. |
| [V47.1](https://github.com/sebaspozo94/Axis/pull/104) | Suppress accidental double-tap zoom while preserving pinch zoom and nested scrolling. |
| [V47.2](https://github.com/sebaspozo94/Axis/pull/105) | Lending management follows all holdings. See `tests/browser-smoke.cjs` for the placement check. |
| V48.0 | Sync household settings with stable owner IDs. Use postingDays48 for transfer scope and scopedSchedules48 for the financial calendar and forecast. Check expense descriptions before releasing reserves. See [tests/v48.cjs](tests/v48.cjs) for examples. |
| V49 | Quick access uses a fixed destination list and weekly ranking in navigation.js. Store encrypted choices and weekly counts in the separate device slot in vault.js. Respect the five-item cap and manual controls. |
| V50 | Standard and Compact are device preferences independent of existing screen density. Keep chart inspection and all growth periods. |
| V51 | Planning links to eight destinations, including Independence and Monthly financial review. Keep all four groups, the briefing and advanced tool search. |
| V52 | Back and Forward restore selected cards, date cursors, filters and nested disclosures. Keep route memory in the unlocked instance. Card decks wrap, calendars respect date limits. |
| V53 | Protect keyboard navigation, focus, touch size, dark mode, reduced motion and pinch zoom. See tests/v53.cjs, tests/navigation.cjs and the browser suite. |
| V66.2 | Retry failed stock and fund quotes with Twelve Data. Fill gaps through yesterday once per day in batches while unlocked and online. Keep progress in encrypted device preferences. |
| V67.0 | Parse dividends, staking units, statement dates and category hints in local drafts. |
| V67.1 | Link transfers to settlement cash and the original earnings event. |
| V67.2 | Offer the previous receipt method by account, asset and earnings type. |
| V67.3 | Account-first entry, frequent routes, calculated trade fields and consecutive saves. |
| V67.4 | Combine statement reviews and suggest matched transfers, reinvestments and reimbursements. |
| V67.5 | Show balance changes and linked entries before saving. |
| V67.6 | Partial receipts, dated transfers, withholding, fees and linked editing. |
| V68 | Quick entry, predictive merchant choices, pinned amounts, calculator and similar-entry prompts. |
| V69 | Local statement identification, CSV mapping, review filters, investment trades and cash reconciliation. |
| V70 | Historical payout projections, staking yield estimate, contributions and recorded cash preview. |
| V71 | Data quality review with manual follow-up actions. |
| V72 | Recurring patterns and amount change prompts before schedule approval. |
| V88 | Simplified activity entry and filters, dashboard alerts below budget, shared holding details, six-decimal display, consolidated performance and Planning → Investment strategy. |
| V87 | Shared income and recurring indexes, scoped preview caching and offline release manifest. |
| V86 | Seven browser and CommonJS modules with explicit dependencies. No vault migration. |
| V85 | Settings search and navigation state for planning and investment views. |
| V84 | Hide empty account groups and redundant navigation. Retain loan setup and reconciliation. |
| V83 | Forecast, Calendar, Recurring and Scenario. Estimates stay separate from scheduled totals. |
| V82 | Income and Strategy subviews. Contributions moved to Performance. |
| V81 | Custom comparison columns, holding prices and return details, shared benchmark dates and missing-price tools. |
| V80 | Account reversal, longer-list search, compact imports and sticky save actions. |
| V79 | Shorter labels and optional calculation explanations. |
| V78 | Daily price denominator, reimbursement matching and expired schedules. |
| V77 | Transfer and earnings routing, partial receipts and staking amount clarification. |
| V76 | Unit counts directly under tickers in Holdings cards and Compare. |
| V75 | New earnings Quick entry, shared date and USD parser, eligible accounts and linked payment drafts. |
| V74 | Quick entry corrections, plain amounts and optional estimated payments in the existing Financial calendar. |
| V73 | Daily account balances and shortfalls based on saved schedules. |
| V66.1 | One allocation row per asset with inline weights, target markers and expandable edit actions. |
| V65.2 | Compare price-only references and selected investments over the same dates. Keep partial comparisons distinct from the main plot. |
| V65.1 | Separate staking and dividends in curve comparisons. Keep interest-only currency labels out of market assets. Pick current account holdings or enter a planned target. |
| V60–65 | Five investment tabs, shared historical filters, comparison table, passive income scopes, grouped strategy tools and tested flow-adjusted returns. See tests/v65.cjs. |
| V59.3 | Settings → Customize Dashboard manages Standard or Compact layout, section positions and visibility, summary cards and Quick Access. Keep the shortcut pencil available on the Dashboard. |
| V59.2 | Settings → Appearance → Chart style controls every allocation and distribution chart on the device through v110Chart. Preserve signed spending totals when chart areas omit refunds. |
| V59.1 | Activity → Charts shares List filters and groups gross amounts by full paths. Category has a Type selector. Subcategory has Type and Category selectors. Each supports All and follows drill-downs and saved views. Week starts Monday. |
| V58 | Account Trading history and asset Gain / loss show two Total curves, solid with dividends and dashed without. Lifetime cards and rankings include dividends. V57’s switch is retired. See tests/v57.cjs and tests/browser-smoke.cjs. |
| V56 | Edit category names and parent groups with review and undo. Keep one latest edit per live activity, no creation log. Exercise tests/v56.cjs, activity-audit.cjs, compression.cjs and the browser suite. |
| V55 | Both Buy forms use an account and date aware picker plus total paid or price per share. Total paid includes fees. See tests/v55.cjs for funding, precision, and portable data. |
| V54.1 | Calendar Repeat is per row. Older one-account Credit Builder debits use balancePayment with prior history and balance checks. Keep bank contributions and savings releases separate. |
| V54 | Use principal54 for loan transfers and restricted Credit Builder savings, repeat54 for independent drafts, duplicateGroups54 for joint review and changeDuplicate54 for reversible decisions. Preserve per-marker sync. |

Whenever a payment description differs, a local checklist confirmation leaves the reserve unchanged. After verifying payment, skip only the appropriate scheduled occurrence. A previously lost household edit cannot be reconstructed automatically.

## How to ship the next change

1. Check the actual main SHA, outstanding work and Actions. Read [AGENTS.md](AGENTS.md) for current commands. Create a short-lived branch from verified main. Never force-push or edit production directly.
2. Serve the complete checkout with `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). There is no build step. Use Node 22 and Bash for the syntax and regression suites. Run the pinned Playwright browser tests with synthetic data and mocked services.
3. For an application release update `AXIS_RELEASE`, HTML title, asset queries, service worker cache and README together. Update this guide when decisions change. Documentation-only changes keep the app version.
4. Review the diff. Verify the PR targets the current main, is mergeable and has successful **AXIS regression checks** and **AXIS browser smoke checks** on the exact candidate SHA. Merge with expected-head protection. Recheck if the base or candidate changes.
5. Verify the merged SHA on main, both main checks and the matching GitHub Pages deployment from the root of main. Check the published HTML, script and service worker against the expected release. Report the PR, commit, live link and any limitations. Mobile WebKit emulation is distinct from testing a physical iPhone.

If the page looks stale, compare the live version and asset queries with main and inspect the service worker update before diagnosing a ledger issue. If a number looks wrong, reproduce it with a small synthetic example using the same scope, dates, posting IDs and price coverage. Fix the shared calculation before adjusting individual displays.
