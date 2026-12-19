# AXIS — project handoff and development instructions

**Read this file before working on AXIS in any new chat, coding agent or development session.** It is the canonical project brief, not a replacement for the current source. Keep it up to date when approved decisions change. The latest explicit user instruction overrides older preferences, but never assume permission to alter private data or weaken security.

## 1. Identity and current baseline

- Project: AXIS, a personal/household financial management application evolved from Folio.
- Application repository: https://github.com/sebaspozo94/Axis
- Production: https://sebaspozo94.github.io/Axis/
- Hosting: GitHub Pages from the root of the production branch main. **No Netlify.**
- Last application baseline documented here: V8.3, production merge commit 47bf0119967a88b6b627f3719652039e0a6079ad, PR #36, December 16, 2026. Regression run 49730245924 and browser run 49730245897 both succeeded for that merge commit. This records observed test results, not an independent live-site or physical-iPhone verification.
- Never assume this version or commit is still latest. Check main, AXIS_RELEASE, open/recent PRs and relevant workflow runs at the beginning of a new implementation session. Documentation-only commits may advance main without changing the app version.
- Source of truth for historical decisions: CHANGELOG.md and AUDIT.md. Older README sections and versioned function names are historical; inspect the effective current implementation before editing.
- The original Folio data, encryption, ownership, approved classifications and financial history must remain compatible. Earlier backups are not substitutes for the current ledger.

## 2. Product direction and user expectations

AXIS should evolve from a tracker into a useful personal wealth-management platform. A financial consultant's perspective is valuable: what happened, why it matters, what needs attention, and which action is appropriate next? Prefer quick, efficient and useful information over more features or charts.

- Primary screens are for everyday decisions; advanced analysis and maintenance are secondary.
- Reduce duplicated menus, metrics, links and explanations. One canonical screen per question; keep purposeful contextual drilldowns to it.
- Progressive disclosure: collapsed sections, focused tabs and carousels for optional information. Do not make users scroll through large forms or diagnostics to see their primary information. Preserve access to existing capabilities.
- Design for iPhone/Safari and installed PWA first, then desktop. Use compact but readable charts, touch-friendly controls, no horizontal overflow, stable header/footer, and accessible selection states. Do not equate smaller typography with better usability.
- Reuse shared formatting, chart colors, account scopes and calculation helpers. Keep the app fast and avoid repeated computation.
- User reviews actual screenshots and may request targeted changes. Implement those rather than inventing extra product features.
- The user expects a deployable product, not a candidate they must repeatedly ask to have checked. Completion = implemented, tested, deployed, verified. Report blockers honestly; do not equate a commit, open PR or merge with live deployment.

## 3. Non-negotiable constraints

1. **Dashboard appearance is unlocked by the user’s explicit V10.2 instruction.** The whole application may be visually refined, including Dashboard, using the approved V10.1 design language. Preserve all approved Dashboard capabilities, financial calculations, data ownership, growth periods, and distribution selection behavior; do not remove features without approval.
2. Never access, upload, replace, migrate, reset or otherwise alter the user's real ledger, private sync repository, passwords, tokens or encryption phrase as part of application development. Use synthetic fixtures only. Never commit private exports, financial balances, statements, screenshots with personal data, secrets or credentials to this repository.
3. Preserve financial engine semantics, historical activity, ownership, account identity, linked transactions, approved classifications, import/export compatibility and encrypted formats unless a specific change is approved and validated.
4. Do not automatically post transactions, resolve financial conflicts, repair discrepancies or make assumptions about missing financial history.
5. Keep all existing useful workflows reachable. Remove duplicate entry points, not capabilities.
6. No force-push, bypass of failed tests, destructive storage instructions, unapproved deployment providers or direct application-file edits on production main.
7. Do not claim real-device, private-ledger, live bank/provider or cross-device verification based on synthetic tests. Do not promise unattended work unless a supported scheduled task was actually created.

## 4. Current navigation and UI contract (V8.3)

| Area | Expected behavior |
| --- | --- |
| Shared header | Back/forward history, + Activity and + Earnings shortcuts, AXIS wordmark, Settings action; retain history/selection on return. |
| Dashboard | Existing net worth, growth, account summaries and history. Global YTD/Lifetime growth preference is shared with relevant account/investment summaries. Distribution has separate asset/liability treemaps and linked account card carousels. Selection highlights, does not navigate. |
| Activity | Calendar is initial view on first V8.3 visit; explicit List/Calendar choice is remembered device-locally. Calendar grid comes before compact monthly totals; select a day to show matching transactions. One expandable Filters control; filter by account, dates, category, subcategory, movement type, search and advanced criteria. Owner scope preserved. List has collapsed Activity at a glance and expandable category distribution. Saved views remain accessible within Filters; restoring a saved view keeps the filter panel open. |
| Accounts | Group Checking, Savings & HYSA, Credit cards, Investments and Other accounts; search by account name, statement identity, last four or type. Group expansion, owner scope, zero visibility, archive vs closed. Detail exposes history, reconciliation and growth as appropriate. Account names/nicknames can be edited without changing IDs or losing aliases. |
| Investments | Only Accounts, Portfolio and Analysis primary tabs. Keep one-tap Update prices at top; the status/count itself opens saved price details. No redundant top shortcut row. Contextual trades/dividends or asset price links remain where useful. Portfolio has current treemap/asset carousel, optional historical allocation. Analysis has Performance and Risk & strategy; advanced benchmark, stress test, position details and drawdown expandable. Preserve remembered analysis selection. |
| Planning | Six canonical destinations: Financial health, Budget, Cash flow, Savings goals, Reports, Financial checklist & reconciliation. No duplicate Health/Budget tabs or Cash flow/Goals tabs. Goals retains projection and simulator. Cash flow has forecast, planned-event calendar, schedules and suggestions. |
| Reports | Insights (rolling 30 days, month-to-date, completed months), historical trends, category and travel analysis, compare periods, Wealth attribution. Do not duplicate net worth history or checklist. |
| Settings | Administrative tools only: account management, categories & rules, database health, import/export, sync, vault & backups, appearance and lock. Separate recovery/security and diagnostics tabs. |
| Bottom navigation | Dashboard, Activity, Accounts, Investments, Planning. Settings stays in upper header. |

### Visual and interaction rules

- Keep theme CSS variables as the reference: surface, ink, muted, accent, positive, danger, warning, selected, track, line and chart grid. Preserve all existing themes, including light, dark, graphite and forest. Avoid screen-specific hard-coded accent colors.
- Use shared category palette (axis50Color with the correct lowercase category hierarchy keys) and stable asset palette (v111AssetColor). Same category/asset should use the same color in comparable views; retain the approved Dashboard asset/liability palette. Red/green indicate meaningful losses/gains, not generic navigation.
- A chart, legend and carousel must agree on the selected item. Clicking treemap segments or legend labels highlights the selection; navigating to transactions or an asset is a separate explicit action. Support clear selection, keyboard and touch interactions.
- Prefer compact cards showing the value and why it matters, with supporting details expandable. Use carousels for account/asset cards and unusual expenses. Keep current period/scope visible; no unnecessary owner selector on shared planning/goal or budget tools.
- Keep advanced controls within their relevant screen, not in a large menu before primary content. Avoid repeated summaries that delay access to transactions or calendar.
- Use real labels such as Wealth rather than ambiguous internal terms such as Drivers.

## 5. Financial calculation and ledger contract

Always inspect and reuse the existing implementation and test fixtures; this section records the intended semantics, not a new formula specification.

### Accounts, ownership and activity

- USD recorded ledger with immutable IDs; preserve Sebastian/Claudia/Joint ownership semantics supported by the existing application and owner-scoped reports. No unassigned ownership introduced by development. Do not infer new owners or classifications.
- Net worth uses signed asset/liability balances and existing in-transit transfer adjustments. Preserve account-scoped posting dates, historical balances and statement verification.
- Distinguish balance movement (can include deposits/transfers) from actual investment/savings growth. Loan principal, transfers, asset purchases/sales and reconciliation movements are not ordinary income or expenses. Loan interest and other real expenses follow the established classifications.
- Reimbursements reduce net expenses only in the applicable category/filter scope; retain gross spending and reimbursement detail. Do not count reimbursements twice.
- Activity calendar uses recorded daily income minus net expenses, not total balance movement. Non-income/expense movements can remain visible in the day list. Month/list/filters must match existing calculation semantics; preserve future-date exclusions and account posting-date behavior.
- Existing classification metadata includes separate Income, Expense and Other Movement hierarchies. Preserve approved hierarchy, subcategory, trip and audit fields; classify through the established helpers rather than inventing replacement categories. Deleting a category/subcategory must warn, retain historical transactions and flag missing classification in Database health.
- Existing groups include reimbursements, investments, internal transfers, reconciliation/currency conversion and loans. Keep these distinct from income/expense. Preserve categories for travel, vehicle, personal spending/care, subscriptions and financial earnings as implemented.
- Encrypted named Activity views are device-local (up to five), not synced or included in backups. Ordinary navigation respects remembered view; explicit drilldowns retain their supplied filters and list view.

### Investments and earnings

- Purchase: may use an existing or new symbol. Sell and in-kind transfer: require assets actually held in the selected source account on the transaction date; preserve valid historical edits. Reinvest/direct asset earnings: require recorded assets in the receiving account (exclude price-only symbols). Validate on save, not just in the UI.
- Keep cash, lending and holdings distinct, including the existing Coinbase lending representation. Separate dividends, staking, lending rewards, interest and fees under the current ledger rules.
- Reinvestment is linked income plus acquisition; do not duplicate income or cash flows. Respect cost basis, realized/unrealized gains, trade fees, and in-kind transfer basis effects.
- Show daily and weekly **trading P/L** separately from YTD/Lifetime growth (which includes recorded attributed income where appropriate). Contributions are not profit. Positive cash in allocation is separate from asset returns.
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

## 6. Code map and practical implementation guidance

This is a static PWA, primarily vanilla JavaScript and React rendering via createElement (the local helper $). No framework migration or new server is required for ordinary changes. Current source contains layered historical overrides; **find the last effective definition of each App.prototype method**, not the first search hit. Do not replace the large app.js wholesale with an older version.

| File | Purpose |
| --- | --- |
| app.js | App class, routes, state, ledger replay, compatibility/migrations, screen renderers, editors and report composition; test hooks exported via window.FolioLedgerTest. |
| index.html | App entry, theme variables, responsive CSS, static asset script versions and browser shell. |
| finance.js / v7.js | Shared financial, reconciliation, filter, report, price coverage and validation helpers. |
| investment.js | Return calculations, benchmark, allocation and return bridge. |
| cashflow.js / automation.js | Schedule validation, forecast, calendar and review-only automation. |
| activity-audit.js | Activity snapshots and reimbursement review helpers. |
| vault.js / sync.js / compression.js / reliability.js | Encrypted local storage, recovery, cloud synchronization, bounded compression and protection utilities. High-risk changes require separate justification and tests. |
| sw.js / manifest.webmanifest | Static cache, offline and install behavior. |
| tests/*.cjs | Node regression fixtures and desktop/mobile Playwright smoke tests. |
| CHANGELOG.md / AUDIT.md | Historical implementation and verification evidence; update for actual release changes. |

Useful symbols to locate (verify current definitions):
- AXIS_RELEASE, pages, mainPages, App.render, App.pageContent, go, navigateRoute, routeSnapshot.
- ledger, lendingView, axis80Snapshot, axis80DashboardModel, axis80Memo, v113DashboardReturns, v111Growth, v88Treemap, axis79AssetCards, Axis58Carousel, axis50Color.
- v90Activity, v90Hierarchy, v82Hierarchy, v83ActivityRows, v89PostingDate, axis151ActivityCalendar, axis151CalendarPanel, axis40ActivityTotals, axis83SavedFilters, Axis76SavedViews.
- axis81SaleAssets, axis81TargetAssets, axis81RequireExisting, axis62EarningAssets, v106Event, axis34PriceHeader, axis13Report, axis23RiskPanel.
- axis121BudgetSummary, axis121HealthSummary, axis14Projection, axis14CashFlow, axis43GoalPanel, axis31Validation.
- Current canonical Planning routes are health, budget, cashflow, plan, analytics, review; normalize older budget-health and plan-cashflow links. Preserve back/forward state and contextual filters.

### Responsiveness and performance

Cache pure view calculations by immutable ledger identity/revision, valuation date, owner/scope, period and applicable parameters; bound in-memory caches and invalidate on edits. Avoid repeated full replay, expensive calculations for hidden sections, unnecessary duplicate renderers, repeated data fetching and broad refactors that risk compatibility. Keep exact financial arithmetic. Measure before claiming a speedup; automated browser checks do not measure real-iPhone performance.

## 7. Data protection, recovery and sync

- Public application code is separate from the private encrypted data repository. Retain internal Folio keys and data compatibility. Local vault is origin-scoped IndexedDB; never recommend clearing website data or initializing a new vault to fix ordinary UI/deployment issues.
- Local encrypted writes reject stale tabs using atomic revision comparison; cross-tab coordination where supported. Preserve save-before-sync ordering and immutable ledger state.
- Reset or restore requires a fresh encrypted recovery checkpoint and explicit confirmation; blocked when sync is connected. Verification is read-only and separate from restore. Never test restoration on a live user vault.
- Optional compressed cloud format 2 remains explicit; older clients cannot read it. Existing cloud envelope 25 MiB limit and decompressed data 128 MiB bound; do not automatically convert or delete historical records to regain space.
- Conflict review is revision-bound, read-only until explicitly approved. Ordinary cash records with paired classification may be resolved per record; structural, linked and investment conflicts remain manual. No auto-merge of ambiguous changes.
- Encrypted backups and plain portable JSON exports are different. Some metadata (cash flow schedules, saved views) has different export/backup coverage. Never publish plain exports. Do not expose tokens, encryption phrases, credentials or diagnostic secrets.
- Activity audit records committed changes since supported release, including before/after and deletions, not reconstructed prior history. Preserve audit records and linked transactions. Use synthetic storage and mocked provider/sync requests in testing.

## 8. Mandatory release workflow

For application changes:
1. Read this file and current source. Inspect main SHA, current version, outstanding release PR and existing automation. Avoid conflicting releases. Identify the smallest related set of changes and verify affected existing behavior.
2. Create a staging branch off the verified main SHA. Make atomic commits (or a coherent PR) with code, version changes, tests and documentation. No intermediate production file writes.
3. Increment visible AXIS_RELEASE for each application release and synchronize HTML title, static asset query versions, service-worker cache name/ASSETS and other relevant versioned references. Use current version naming convention (e.g. V8.3, axis-8.3, axis-app-v8-3). Documentation/test-only maintenance does not require a new visible application version.
4. Run syntax checks and **all** financial/navigation/regression fixtures, plus desktop Chromium and mobile WebKit smoke tests. Test affected navigation, remembered tabs, filters, responsive layout and real user journeys with synthetic data. Update tests when approved behavior changes, but never remove meaningful coverage merely to make a test pass. Fix actual defects; distinguish stale expectations from app failures.
5. Open/update PR. Confirm exact candidate head SHA, unchanged expected base SHA, open/mergeable PR and successful required workflows for that exact head. A PR preview merge SHA is not the production merge. Cancelled/superseded checks are not successes. Do not merge if any required check is missing, pending, failed or cancelled.
6. Merge approved candidate into main (normal merge, expected head protection; never force-push). Capture actual production merge SHA and verify main. Run/check production regression and browser workflows for the merge commit, not just pre-release results.
7. **Verify GitHub Pages deployment for the production commit** using actual Pages build/deployment evidence or Actions deployment run. If possible also verify live HTML/script version at the published URL without opening the user's vault. GitHub Pages currently publishes from main; staging gates are procedural rather than a server-side deployment gate. Do not claim a release is live solely from successful merge or successful regression.
8. Give a concise final report: version, what changed, exact PR/commit and test/deployment results, limitations if any, link to live site. Only label the release deployed when verified. If external CI is still pending, state that it is pending. Prefer immediate verification in the active development session; do not create an hourly monitor for each release by default. If a notification task is needed, use at most one active AXIS release monitor, replace its target only after verifying the previous release, and pause it immediately on terminal success/failure or supersession. Verify exact candidate/production commits; never report older deployments as the current release. No duplicate merge or unsafe actions. Do not claim monitoring was created without a confirmed tool result.
9. Keep this handoff file, CHANGELOG and README current where appropriate; record new approved decisions and outstanding risks. Do not include private financial records. Docs-only maintenance may be committed separately without altering runtime or app version.

### Test commands (from current workflows)

Node 22 is used in CI. From repository root:

```sh
for f in *.js tests/*.cjs; do node --check "$f"; done
for t in reliability ledger navigation intelligence budget-health investment cashflow automation activity-calendar audit activity-audit compression; do
  node "tests/$t.cjs" || exit 1
done
npm install --no-save --no-package-lock playwright@1.51.1
npx playwright install --with-deps chromium webkit
node tests/browser-smoke.cjs
```

GitHub workflows: .github/workflows/regression.yml (AXIS regression checks) and .github/workflows/browser-smoke.yml (AXIS browser smoke checks). Use the current workflow definitions if these commands change. Concurrency cancels superseded runs. Keep test data synthetic and do not add dependency artifacts to the repo. If local tooling is unavailable, use CI and disclose the limitation rather than claiming local tests ran.

## 9. Roadmap and boundaries

Approved and implemented through V8.3: navigation separation, progressive disclosure, investment asset selection, shared carousels/treemaps, richer Distribution cards, price refresh, calendar-first Activity, canonical Planning destinations. Existing financial tools and safeguards must be retained.

Ideas discussed but **not authorized as a blanket implementation**: consolidated Financial Brief, uncommitted cash after obligations/reserves, deeper wealth creation and investment contribution KPIs, monthly financial review/export, debt planning, tax-year summaries, inflation-adjusted wealth and financial independence projections. Ask for approval before significant new financial models, data fields or Dashboard changes. Avoid building the entire roadmap just because it appears here.

Outstanding independent validation: physical iPhone/Safari installed-PWA usability, actual performance with the user's ledger, live private cross-device synchronization, external encrypted recovery and actual bank/provider reconciliation. Synthetic tests are valuable but do not establish those results. More extensive architecture refactoring should be separately justified and staged.

## 10. Starting a new AXIS chat

Suggested user prompt: **"Continue AXIS development. Read AGENTS.md in sebaspozo94/Axis on main first, check the current release and deployment status, then implement my requested changes and verify deployment."**

For the assistant: fetch this file from GitHub rather than asking the user to restate prior decisions. Use CHANGELOG.md, AUDIT.md and targeted current code/tests for additional detail. Keep conversation concise. Do not repeat work already committed or ask the user to check deployment on your behalf. Record changes in this handoff when relevant, and distinguish actual results from assumptions and planned work.

### V8.4 approved behavior (candidate until verified)
V18.3 supersedes the old launch and periodic schedule. Automatic cloud sync is limited to 6 PM Chicago time; immediate encrypted local saves, explicit Sync now and existing conflict protections are retained. Focus/online/visibility callbacks only check whether sync is due. A closed or suspended app cannot guarantee synchronization; use Sync now before switching devices. Activity calendar month/year heading opens compact direct month/year selection, retaining other filters and resetting selected day on period changes. Dashboard and financial semantics unchanged.

### V8.5 Activity day navigation (candidate until verified)
The selected-day Transactions heading includes previous/next day arrows in Calendar mode only. Move one calendar day including empty days, preserve filters and update month/year and selected day together; reset list pagination and selected transactions. Prevent future dates and dates before 1900. Keep V8.4 synchronization and Dashboard unchanged.

### V8.6 Daily summary (candidate until verified)
Calendar selected-day summary shows income only when nonzero, gross expenses before reimbursements, reimbursements and day balance. Remove redundant matching movement count (transaction card retains record count). Monthly net totals and all financial calculations, filters, sync and Dashboard remain unchanged.

### V8.7 lending transfer candidate
Standard cash transfer form includes virtual lending accounts. Reuse existing vault trades and link ordinary cash settlement by deterministic ID. Do not migrate or replace any historical records automatically. Editing an existing vault withdrawal can correct the destination; linked legs delete together. Use synthetic data only.

### V9.0 approved financial briefing (candidate until verified)
Planning opens with a compact household briefing: three highest priority observations, expandable remainder and data limitations. Reuse existing financial tools and link to them. No global score, automatic changes, external AI, new main navigation, Dashboard changes or ledger migration. Thresholds are disclosed; recorded data is not verified bank data.

### V9.1 approved cash forecasting (candidate until verified)
Cash flow shows expected (confirmed schedules only) and editable alternative cash projection together, retaining horizons, account scope, calendar and schedules. Default illustrative extra outflow $300/30 days and zero buffer, not inferred expenses. Scenario assumptions are view state only; headroom is minimum projected cash minus chosen buffer floored at zero, not available-to-spend advice. Keep individual-account shortfall warning. Dashboard and ledger unchanged.

### V9.2 approved liquidity separation (candidate until verified)
Financial Health separately presents cash, recorded redeemable lending, potential total and net liquidity. Lending is not guaranteed available cash or insured; potential coverage assumes full recorded redemption. Keep actual cash forecasts and emergency cash-only metrics unchanged. Show lending separately in briefing and forecast; valuation staleness disclosed. No ledger migration or Dashboard change.

### V9.3 candidate
Briefing uses existing swipe carousel, budget utilization and compact values; individual account discrepancies up to $1 are informational, exact balances unchanged. Investment performance consolidates capital, signed profit components and returns; residual reconciles to reported profit. Detailed asset/income reports remain expandable. Dashboard and ledger unchanged.

### V9.4 approved investment navigation (candidate until verified)
Accounts shows account balances and daily/weekly comparisons only, with an explicit shortcut to all portfolio holdings. Portfolio alone shows the current asset treemap and growth cards, account scope selector and optional historical allocation. Remove redundant Accounts list in Portfolio and asset growth carousel from Accounts, including its unused calculations. Analysis, account detail routes, Dashboard, prices and ledger semantics remain unchanged.

### Release operations maintenance (candidate)
V9.4 production merge 28659d91de812d79021e5c8918181268819d641e: regression 49965085330, browser 49965085285, Pages 49965083957 all succeeded. All older release monitors paused. Cache pinned Playwright browser binaries and npm downloads on Ubuntu 24.04; keep dependency install, both browser engines and full regression gates. Cache effectiveness requires timing comparison on a subsequent warm run. Native GitHub auto-merge is disabled; do not enable it for releases unless required status checks and branch protection are independently confirmed. Do not change app version for CI/docs-only maintenance.

### V9.5 transaction entry, first slice (candidate)
For new ordinary Income/Expense activity only, offer an expandable recent choices control with up to three distinct, valid historical account/category/subcategory combinations, scoped to eligible active accounts and current owner or explicit draft account. Choosing is explicit; no amount, note, date, metadata or links are copied. New ordinary income/expense matching an existing account/date/type/amount/normalized description requires confirmation; edits, linked earnings, loans, lending and transfer semantics unchanged. No automatic posting, Dashboard or schema change. Favorites, transfer templates and matching remain separate subsequent work.

### V9.5 consolidated transaction release (candidate)
Extend PR #47 rather than separate versions. Named reusable ordinary-entry templates and favorite cash transfer routes use a separate encrypted device-local preferences slot, not the ledger; maximum 10, explicit save/remove, no amounts/dates/links, optional description, no sync/backup. Validate active accounts and classifications on reuse. Description suggestions require at least three agreeing previously classified same-account, same-type exact normalized descriptions; user explicitly applies. Transfer pair review considers only explicitly classified standalone internal-transfer-like cash legs in the last 90 days, equal amounts across different accounts within three days, flags ambiguity and never merges/deletes/posts records. Existing ledger schema, Dashboard, financial calculations, linked trades and all safeguards unchanged.

### V9.6 performance release (candidate)
Optimize historical chart replay for Dashboard, account history and investment snapshots using the same trade/position engine once across ordered dates; cent-exact cash values within a conservative aggregate bound only, original per-date replay for fractional cents, large totals or unordered dates. Preserve cash transfer clearing, valuation, account scope and output shapes. Audit recording skips identical transaction/metadata object references before constructing snapshots; changed snapshots and audit validation retained. Skip unnecessary earnings inference for non-income records without earnings metadata. Defer initial automatic sync/quote refresh by 1.8 seconds and avoid beginning while an editor/save is active; keep manual sync, existing interval, encryption, recovery and conflict checks. Synthetic parity and timing fixtures added; no ledger schema or Dashboard content change. Device-specific timing not yet measured.

### V10.0 design release (candidate)
User approved one consolidated aesthetic release, not incremental deployments. Scoped shared presentation tokens for non-Dashboard screens, all existing themes, typography/spacing/controls, chart/treemap styling, calendar and daily summary, category/direction icons, amount-first native transaction form with sticky Save, expandable asset price/cost/earnings details, stronger liquidity and briefing hierarchy. Preserve locked Dashboard, native selectors, existing transaction routes, all calculations/ledger format, history and encryption. No external fonts/assets or additional monitoring by default. Verify responsive desktop and WebKit, all theme styles, existing financial workflows, exact release checks. Source review and automated synthetic layout checks are not physical-device visual inspection. Legacy stylesheet rules retained to minimize risk; new canonical layer scoped to non-Dashboard views rather than deleting historical selectors blindly.

### V10.1 preview-fidelity correction (candidate)
User explicitly required fidelity to approved previews. Replace editor type dropdown with visible segmented buttons (native account/category/date controls remain accessible but arranged in compact icon rows), keep amount in draft state and show amount on Save, move optional details and owner information to disclosure; keep all transaction routes, native required controls, transfer dates and audit logic. Favorite cards show name and route separately. Selected calendar cell solid theme accent with on-accent text. Portfolio card hierarchy: one lifetime-growth figure, sparkline above secondary metrics, expandable valuation details, treemap weight labels where room permits. Keep locked Dashboard, theme preference, schema, and V9.6 performance. Browser workflow captures actual synthetic screenshots in CI artifact; do not claim physical-device or visual inspection from automated assertions alone. Tests updated to interact with visible segmented controls, preserving lending and template assertions.

### V10.2 earnings and Dashboard appearance (candidate)
User explicitly unlocked Dashboard and authorized whole-app appearance changes. Use V10.1 activity design for the earnings entry: segmented types and methods, amount-first cash or calculated direct receipt value, icon rows, optional description and explanation folded, sticky amount-aware Save. Preserve linked earnings events, existing-asset restriction, attribution, fee and reinvestment logic. Dashboard uses theme-neutral surface, prominent net worth and global growth-period control, segmented chart ranges, paired assets/liabilities, icon-based expandable account balances and harmonized distribution cards. Keep all financial values and existing chart/carousel behaviors. Capture actual synthetic browser screenshots for both. No ledger migration or new notifications.

### V11.0 financial intelligence (candidate)
Approved Part 1 only. Financial Health begins with household-wide available-to-spend: active accessible cash less overdrafts, recorded card balances and confirmed additional 30-day outflows; ignore future inflows and lending, net eligible internal transfers, offset scheduled payments to each card against its current debt once. Explicit session-only emergency reserve and additional non-overlapping goal commitments; suggest three months of gross essentials only with three completed and fully purpose-classified months; require an explicit commitment when goals exist. Show linked cash earmarks as guidance, never assume allocation or double count. Withhold when missing assumptions, cash accounts or excluded schedules. Wealth report adds signed savings/returns/other breakdown, shares only for nonnegative sources with positive total; full existing attribution remains. Briefing adds reserve/obligation review and actionable wealth link. No schema, private data, security, or navigation changes. Verify regression, mobile/desktop browser and Pages against exact commits.

### V11.1 monthly financial review (candidate)
User approved second point, explicitly no PDF. Expand Reports → Insights → Past months as canonical completed-month report; Planning shortcut to the same screen. Four KPI cards, gross/refund/net expenses, guarded prior-month comparisons, wealth attribution, current-limit budget review, ranked observations and historical reserve benchmark (three preceding fully classified months; not manual reserve). Preserve existing owner scope; wealth and closing checklist household-wide. Five manual review tasks, encrypted device-local month-keyed preferences in separate vault slot, queue and atomic compare, no financial changes, sync or backup. Explicit completion is not reconciliation or payment verification. No PDF or ledger migration. Test synthetic finance, checklist isolation, responsive mobile/desktop and deployment.

### V12.0 transaction management (candidate)
Part 3: extend existing statement match, split, bulk and reconciliation tools. Signed normalized date/description/amount USD CSV imports only explicitly selected unmatched ordinary income/expense and incoming reimbursements, max 100; never infer transfers/trades, reject duplicates, preserve audit and undo. Split 2–8 portions, exact cents, original ID retained, existing split_from_transaction_id metadata groups eligible same-date/account/description parts for statement matching; reject existing splits, linked and reimbursable purchases. Bulk edits same-type ordinary unlinked unsplit cash/card activities, same-owner account moves only. Expected reimbursements explicitly marked using existing reimbursable metadata, linked receipts reduce amount; no new financial assets. Confirm unique planned-payment candidates with encrypted local-only fingerprinted review records, no forecast or ledger changes. Subscription history exact account/description/classification groups across distinct months; no inferred subscriptions. No ledger schema change, PDF, new primary navigation or private data access. Verify all gates.

### V13.0 financial independence (candidate)
User approved Part 4 and requested fidelity to original concept. Planning → Savings goals → Simulator begins with Financial independence projection: editable initial investments $25,000, monthly contribution $1,500, desired monthly spending $3,000 (illustrative defaults); native sliders annual return 0–12% step 0.5 default 7, annual inflation 0–6% step 0.5 default 2.5, horizon 5–40 years step 1 default 20; live projected nominal value, comparison bars Nominal / Inflation-adjusted / FI target (real), today's-dollar value, fixed illustrative 4% withdrawal target, uncapped coverage % with capped progress bar and shortfall. Constant annual effective rate compounded monthly; fixed nominal end-of-month contributions, inflation discount, no taxes/fees/volatility; not guaranteed. Optional explicit use of recorded investment value and three completed months of net expenses / net cash boundary transfers (not full contributions); no auto-apply, invalid/missing data withheld, stale values flagged. Retain existing advanced return-spread and cash-flow sensitivity simulator behind lazy disclosure; no new navigation, no ledger or schema changes. Synthetic financial and browser tests plus screenshots; exact CI and Pages verification required.

### V14.0 tax center and performance (candidate)
User approved Parts 5 and 6 simultaneously. Reports → Tax is a read-only recorded-calendar-year investment activity summary by recorded current owner/account including closed/archived accounts. Interest/dividends/staking/lending/other income counted once; reuse effective attributed source when same owner, flag uncertain source/kind; exclude non-income/transfer/refunds and acquisition legs. Disposals use existing ledger replay's exact average-cost gain/basis, gross proceeds and fees, separate lending redemptions. Not tax-lot/taxable income or jurisdiction analysis. Manual comparable document totals and differences in view state only, safe CSV of recorded entries, no upload or private data. New bounded read-only view-revision cache of ledger replay, copy on return, indexed lending routes and lending accounts, bounded Activity filter results, reused label map, lazy context and migration lookup; preserve financial arithmetic, immutable candidate validation, audit, cryptography, recovery, sync, backups. Mark app-rendered immutable revisions only; explicit ordered replay and candidate revisions uncached. Synthetic exact parity, edit invalidation, copy isolation and 6k-record replay benchmark; browser records startup/editor/save elapsed times without flaky timing assertions. No device-specific performance claim. Verify candidate and production gates.


### V15.0 — staged navigation and report simplification, account switch, lending growth, expanded safe favorites. Historical quotes deferred by user. Retain four original palettes and four additional palettes (Ocean, Sand, Plum, Teal), with user-selectable System day and night palettes, stored on device. Preserve ledger and encryption. Verify exact candidate and production checks and Pages.

### V16.0 historical asset prices (candidate)
On-demand historical price preview in Asset prices, one symbol at a time from recorded holding periods (including sold assets). Twelve Data USD unadjusted daily closes and Coinbase Exchange UTC daily candles, paginated; preserve all existing price rows, no cash/quantity changes, no synthetic prices. Key encrypted locally, independent of Finnhub and excluded from exported/synced ledger. No startup fetch. Explicit split-consistency acknowledgment for stocks. No new schema. Verify exact CI and Pages; actual provider entitlement requires user key.

### V16.1 price tools
Historical tool after Coverage scope and collapsed by default. Compact active saved price list. ANT Nasdaq public stock pricing enabled from 2026-11-19, not crypto or ambiguous account types. No ledger migration. Verify exact CI and Pages.

### V16.2 responsive layout
Keep latest saved prices in a collapsed disclosure. Common compact breakpoint <=900 CSS px or <=1100 wide and <=500 high; desktop sidebar single vertical column. Landscape bottom navigation stays on one row; respect safe-area padding and keep editor accessible. Test rotation without reload, desktop 980px, and portrait return; no financial changes.

### V16.3 asset sorting
Portfolio asset carousel and historical allocation carousel share read-only sort options: value, daily trading P/L dollars, daily P/L divided by current recorded position value. Signed ordering in either direction, missing ratios last, carried-price markers retained. Change selects first sorted symbol and synchronizes chart highlight; chart allocation order stays unchanged. No financial changes.

### V16.4 pie chart labels
Shared allocation pie and spending/budget ring show the selected item name, retain the amount and default total label, fit long names within two lines, retain full accessible name. No changes to financial calculations or selections.

## V18.0 · Cumulative mobile release

- Tap Status for device saves, sync and recovery. Hide covers the open app without closing a draft. Screen density is under Appearance.
- Dashboard has synchronized chart periods, YTD context and six financial summary cards. Check the proposed payday, scheduled bills, checking account and reserves before relying on available cash. The selected date includes all scheduled outflows that day and excludes incoming cash. Draft estimates reset on reload.
- Investments → Analysis shows the contribution bridge and passive income across accounts in the selected owner scope. Portfolio sorting remembers the metric and direction on each device. Risk & strategy has a contribution-only or hypothetical sales preview for portfolios with complete targets and current valuations.
- Budget separates spending with and without limits. Fixed essentials count once, other net spending follows current daily pace. Health adds a household snapshot and runway target. Cash flow can simulate a dated expense, monthly change or loss of scheduled income.
- Activity supports multiword search with amount operators and month names, repeat with review, immediate undo on supported changes, and local encrypted receipts for existing transactions. One JPEG, PNG or PDF up to 2 MiB per transaction. Receipts are independent device records, excluded from backup and synchronization. Keep originals and remove attachments separately before deleting activity.
- No change to financial schema, import/export format, sync protocol, account identifiers or existing ledger records. Never replace an active vault with a historical fixture. Test with synthetic data only.
- New read-only calculations are in axis18.js. Release checks cover calendar and dashboard responsiveness, form state, projected cash, sort order, receipts, vault reload, conflict handling, offline caching and immutable ledger snapshots.

## V18.1 · Mobile layouts

- Investments opens Portfolio with the holdings chart, an account picker, Sort assets and swipeable summaries. The saved sort affects cards only. Analysis offers Performance, Income, Risk & strategy and Rebalance. Performance separates net contributions from investment gains. Income spans all accounts for the selected owner. Rebalance previews the full portfolio with valid targets and current prices.
- Budget opens with remaining funds, spending outside limits and category estimates for the current month. The forecast uses recorded fixed essentials once and projects other net spending at its daily pace. Tap the month to change it. Financial health starts with household emergency coverage.
- Activity shows a compact calendar with daily dots, day balance and transactions. Open Daily & monthly details for gross expenses and reimbursements. Filters and List remain available. Repeat opens an editable copy of eligible classified income or expenses dated today. A new entry requires Save. Optional receipts stay on this device.
- Planning → Cash flow → Scenario and Savings goals → Simulator open the same preview. Compare the scheduled plan with a dated change, then examine the low point and cash buffer. Savings goals → Independence keeps the long-term projection and advanced tools. Previews create no transactions or orders.
- Open the three dots on these compact screens for status, privacy and owner controls. The app keeps existing vault, ledger, backup and sync formats. No data import or migration is needed.

## V18.2 · Mobile follow-up

- Carousels size to the visible card, including after expanding details. A new swipe past either end, the arrow buttons and arrow keys wrap around. Budget and holding selections follow the active card.
- Calendar and List share the transaction row, including directional icons, amounts and description. The calendar shows the day heading once and retains repeat and day navigation.
- Tap the dot beside AXIS for device, cloud and backup details. Settings → Preferences → Save and sync colors explains its four states. A save failure or paused sync is still called out. The eye hides financial information.
- Investments → Analysis → Income uses stacked bars for HYSA interest, other interest, dividends, staking, lending, bonuses and promotions, and other investment income. Week is the last seven days. Quarter and Year offer historical selection. YTD and All are also available. Tap a year in All to open its months. Tap a month or day to filter the sources and receipts below. Deposits, transfers and sale proceeds are excluded. The portfolio return calculation is unchanged.
- Dashboard → Monthly budget appears directly under Net Worth. The household line follows cumulative spending in categories with limits, net of reimbursements. The diagonal indicates even daily pace. The horizontal line is the monthly limit. Spending outside limits is separate. With no limits it shows total net spending.
- No vault, ledger schema, migration, sync protocol or import changes. The new regression tests exercise source attribution, calendar boundaries, spending and statuses. Browser tests cover the carousel, dot, period and selection controls and daily row styling.

## V18.3 · Daily sync and activity management

- Linked, unlocked devices attempt sync during the 6 PM minute in America/Chicago while visible, online and idle. No off-schedule catch-up. Use Sync now before switching devices. Local saves and conflict protections remain in place.
- Settings → Manage activity supports multiple selection across filters. Review dates, descriptions, classifications, account changes or deletion before saving. Account and classification changes use ordinary cash record safeguards. Linked earnings, lending routes and splits stay together. Historical linked receipts remain protected.
- Add earnings → Lending → Reinvest in lending records a full same-day USDC reinvestment in one save. Check the selected cash account and supply exact vault shares when available. Otherwise AXIS estimates shares from the last recorded rate. No external trades or transfers.

## V19.0 · Coinbase lending

The lending subledger is keyed by original posting ID. It retains exact statement amounts, vault quantities and separate provider observations in classification records. The existing Coinbase position still backs the displayed account, so there is only one position in net worth. No live vault is migrated automatically.

Estimated lifetime earnings equal redeemable balance minus deposits plus withdrawals and paid lending rewards. Recorded receipts exclude accrued yield. Conversions and reinvestments do not create extra income. Posted cash stays at cent precision. Ratios and observations are estimates between quotes. A provider comparison uses a dated observation and never creates a balancing transaction.

Use the transaction import preview to apply matching V19 evidence. Review net worth and changes before confirming. An existing vault keeps its local accounts, settings, unrelated classification records and audit history. A filtered JSON export cannot replace an encrypted backup. Make an encrypted backup before migration. The prior 6 PM Chicago and manual sync policy continues.

## V19.1 · Dashboard and account earnings

- The household budget prioritizes the three highest percentages of category limits used. Expand the remaining categories and cumulative spending trend in place. Account balances precede the financial summary.
- The dashboard shows one summary card at a time. Horizontal touch gestures change cards in either direction with wraparound. Vertical gestures scroll the page. Arrow controls, keyboard navigation and expanded forms remain available.
- Savings, HYSA and CD accounts show cumulative interest by source and posting date. Monthly details open under Earnings breakdown. The lending chart stays in the account with its reconciliation and valuation controls collapsed. The investment income breakdown remains available.
- View changes only. No data migration, reimport, sync or valuation changes.

## V19.2 · Activity calendar

Daily net balances use green for positive, red for negative and gray for recorded activity that nets to zero. Empty days have no marker. Diameter ranges from 4 to 12 CSS pixels using a square root scale based on the largest absolute daily net in the filtered month. The selected day retains its color. Account management and the name editor explain the two views of a stored Coinbase account. Display only, with no change to balances, transaction classification or storage.

## V20.0 · Screenshot import

Open **+ Activity → Import screenshot**. Pick the account and capture date, then choose up to ten English USD screenshots from that account or take a photo. The capture date resolves Today and Yesterday. Review the extracted rows against the originals. Check dates, amounts, directions and any missing rows, especially with complex layouts. Use Edit & classify or Batch classify. For transfers, choose the other account. AXIS records one movement. Use Investments for trades and token conversions.

Matching previous descriptions can suggest categories. Possible duplicates require an explicit override. Review up to 100 selected rows, then confirm to save together. Import & export can undo the latest unchanged import. Existing vault and sync settings remain in effect.

The first scan downloads the same-origin Tesseract.js 6.0.1 reader, 6.1.2 LSTM core and English 4.0.0_best_int data from @tesseract.js-data/eng 1.0.0. See OCR-LICENSES.txt. The service worker caches these public assets on demand. Images and raw recognition text stay in memory on the device. Only confirmed transaction fields enter the ledger. Test with synthetic screenshots only.

