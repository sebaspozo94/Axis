# V8.0 release criteria

Richer Dashboard Distribution only; existing account totals and return definitions preserved. Read-only view caches keyed by immutable ledger state, date, owner and relevant scope, bounded in memory and discarded on new ledger state. Financial ledger replay, backup, import, validation and synchronization unchanged. Validate fresh data after edit and owner switching. Synthetic tests do not establish actual iPhone speed. Require exact-head regression and browser tests before deployment.

# V7.9 UI release criteria

Explicit user-approved change to Dashboard Distribution only; other Dashboard balance and growth calculations unchanged. Shared cards preserve historical valuation cutoff, signed liabilities, account scope and price-staleness labels. New navigation retains previous tools. No private data modifications. Merge only after exact-head regression and desktop/mobile browser checks pass.

# V7.8 release candidate

Audit snapshots record new committed activity changes, not past edits or all internal bookkeeping fields. Initial import is a baseline. Full portable export includes history, but earlier special migration routes may require encrypted backup for complete transfer. No automatic reimbursement linking. Broad legacy UI modularization and live iPhone/private ledger/structural sync testing remain outstanding. Update all devices before editing or syncing. Require exact-head regression and browser checks before merge.

# V7.7 follow-up

Statement history starts from the last existing verification and new verified dates; no older history invented. Budget history uses current monthly limits, not unknown prior settings. Essential coverage uses recorded purpose metadata and gross expenses; ratios withheld for incomplete classification. Duplicate draft is not a transaction. Investment bridge includes a residual for basis transfers and cash effects. All changes preserve Dashboard and existing history. Remaining roadmap items include larger module refactor, dedicated transaction edit audit, additional matching workflows and real-device/private-ledger validation.

# V7.6 follow-up — release criteria

V7.5 baseline abcee565. Targeted gap closure: encrypted persistent filters, guarded record-level conflict workflow and offline synthetic browser coverage. Do not merge before exact-head regression and browser checks succeed. Structural and investment conflicts are intentionally manual; real iPhone, live private sync and private-ledger tests remain outstanding, as do broader UI/refactoring proposals.

# AXIS V7.5 candidate — maturity scope and verification

Baseline: V7.0 production d1304e59. All six domains receive targeted changes; this is not a claim that every item of the broad roadmap is finished. Existing financial calculations, Dashboard, classifications, encrypted formats and data remain compatible. Review both GitHub checks before merge; confirm Pages for the merge commit. Real iPhone, private data, live cross-device conflicts, offline service worker and broader refactoring still need independent validation. See CHANGELOG for specific implementation.

# AXIS V4.6 — whole-app consistency and simplification audit

Baseline: V4.2–V4.5 candidate 6a9a11290cebee00e15767f39b733d09e22b1188, both regression and browser checks passed. Review method: inspect route registry, effective screen implementations (including prototype overrides), period and scope calculations, links and persisted preferences; keep approved Dashboard as presentation reference. No user vault inspected or changed.

| Screen / capability | Finding and disposition |
| --- | --- |
| Dashboard / net worth / allocation | Approved layout untouched. Balance change, earnings and trading performance are distinct; retain distribution, history and clearing. |
| Accounts / account detail | Lifetime growth previously disagreed with Dashboard's YTD preference. Reuse v113DashboardReturns, identical period labels, group ordering, visibility and owner scope. Archived/closed accounts retain access; loan count scoped by owner. |
| Investment accounts / holdings / assets | Same selected growth period for balance summaries. Keep 1D/7D trading-only comparisons explicitly labeled, treemap selection, asset carousel and detailed historic trading metrics. |
| Investments / performance / income | Remove duplicate income total; retain income by kind/source/month, fees, return methodology and CSV. Performance dates independent of quick-balance display preference and clearly labeled. |
| Allocation / risk / portfolio tools | Maintain advanced allocations, targets, benchmarks and risk scenarios; remove duplicate risk entry from Settings. Portfolio tools remain for maintenance and asset history. |
| Asset prices | One-tap refresh at top of Investments, separate detailed provider settings and coverage. No duplicate approval step; unchanged quotes not counted as new records. |
| Activity / list / calendar / category map | Maintain one filtered activity scope, explicit date range, quick totals, details, edit/bulk actions, loans and reimbursement filtering. Calendar and list are alternate views, not independent ledgers. |
| Budget / health | Retain monthly, rolling 365-day and YTD limits with explicit annual scaling; health concerns liquidity and runway, not an additional budget. |
| Reports / Insights | Consolidate 30-day, matched MTD and completed-month summaries into a single period selector; only selected view rendered. Remove repeated baseline savings line. Priorities remain based on their own defined review windows. |
| Reports / trends / spending / compare / wealth | Preserve distinct questions: historical series, category/travel detail, selected period comparison, net worth attribution. Wealth reachable from Reports, not redundant Settings entry. |
| Planning / calendar / goals / projection / simulator | Keep confirmed schedules and cash forecast distinct from historical activity; goal funding scenarios separate from investment simulations; retain all original controls. |
| Loans | Keep principal accounting and consolidated loan screen, no income or expense duplication. |
| Account management / categories / rules | Preserve add/merge/archive, classification, review and manual edit; contextual links lead to shared screens. |
| Reconciliation / automation / data health | Retain statements, duplicate suggestions, consistency diagnostics and review; read-only until confirmed actions. |
| Import/export / sync / encrypted backups | Preserve file exchange versus encrypted recovery distinction, diagnostics, backup verification, undo and explicit destructive confirmations. |
| Appearance / preferences | One shared growth-display period for Dashboard and account summaries, independent chart horizon. Preserve themes and chart style. |

Remaining deliberate repetitions: a balance is visible both in a summary and its drilldown, contextual shortcuts connect screens, and comparison periods are explicit. These are navigational context rather than redundant same-screen analytics. No claim that real-device visual QA or actual user data has been verified. Full candidate must pass regression and mobile browser checks before deployment.

# AXIS V4.1 — follow-up audit

V4.0 deployed successfully and passed core regression checks. Chromium desktop smoke passed, but mobile WebKit timed out at mocked quote refresh. V4.1 tests disable scheduled automatic refresh before configuring synthetic provider credentials, retain manual refresh assertions and give enough time for request timeout handling. This isolates manual refresh from a possible background timer race; it does not prove the cause of the earlier failure.

Insights previously presented multiple analyses without ordering what to investigate first. V4.1 groups the highest-priority observations and exposes matching calendar-month progress, with explicit date and coverage caveats. Thresholds are descriptive review rules, not predictions or personalized financial advice. The approved Dashboard and underlying calculations remain untouched.

# AXIS V4.0 — Usability audit

Source audit baseline RC5 78bb86a87739e3449be79e5aeba89f4d72b17281. Approach: progressive disclosure and task-oriented navigation; preserve approved Dashboard and every existing analysis/management workflow.

| User question | RC5 friction | V4.0 change |
|---|---|---|
| What happened during my selected period? | Activity requires scrolling through filters before seeing records. No list totals. | Compact filtered totals, visible search, expandable secondary filters. Calendar remains as before. |
| Where is a particular account? | Multiple collapsed groups; need to know account type. | Search by name/type/owner; matching groups expand, full group totals unchanged. |
| Which balances have been reconciled? | Statement checks buried under More. | Direct statement reconciliation from Accounts. Count identifies absent reconciliation dates, not incorrect balances. |
| How are investments doing? | Daily/weekly gains could display zero for unavailable history, and total did not mark carried quotes. | Existing comparison marks unavailable values and carried endpoints; compact coverage note where needed. |
| Can I manage prices from a risk or performance view? | Asset prices link only on Accounts tab; RC5 browser test timed out. | Persistent links to price settings and deeper asset tools on every investment tab. |
| Where do I investigate? | More omitted direct portfolio/price/wealth destinations. | Grouped advanced routes; reports and automation retained. |

No user ledger inspected. All new results are derived locally. No claim of measured performance improvements or complete user acceptance. Synthetic regression and browser checks are the release verification; live provider, private ledger and iPhone validation remain separate.

# AXIS V3.0 RC2 — local validation and recovery rehearsal

RC2 adds a single read-only validation screen in Database health. It compares annual, owner and budget totals, detects ledger integrity issues, and localizes summary/detail differences by year and owner. It does not resolve bookkeeping semantics or verify bank statements. The CSV is user-initiated and contains potentially private discrepancy amounts and owner labels.

Vault & backups now includes Verify encrypted backup: decrypt and validate an exported backup without restoring it, report counts and equality with the current ledger, and reject wrong passwords. No recovery data or credentials are added to storage. A matching backup proves file readability and ledger equality, not recovery from device loss; the user must retain an external copy.

Browser smoke workflow exercises a synthetic ledger with real Chromium desktop and WebKit mobile viewport, including IndexedDB vault creation, navigation, chart presence, validation, backup download/decrypt and wrong-password rejection. This does not emulate an actual iPhone or test the user's private repository. Independent-device merge and same-record conflict tests extend mocked GitHub sync coverage.

Release gates remaining: actual private-ledger validation, statements, current-device layout review, cross-device live sync and external backup retention. Do not declare a stable release solely on synthetic tests.

# AXIS V3.0 RC1 audit and release gate

Baseline: V2.5 commit fe812a07017ca069c7c8b4081fe7b975f865f10c. Scope: source code, regression fixtures and GitHub deployment history. No access to private financial data or real mobile browser sessions.

| Area | Finding | Action / status |
|---|---|---|
| Navigation | Main Activity navigation reset the chosen Calendar/List preference. Reports opened Trends rather than Insights. Review opened Balance rather than the new center. | Restore preference on ordinary entry; default to Insights and Review center. Keep explicit drilldowns and older tabs. |
| Household scope | Cash flow, simulator and review use the global owner filter but lacked a visible selector. | Show filter on applicable views; clear incompatible account/draft/start-value selection on owner change. |
| Charts | Small chart labels and endpoints, irregular dates equally spaced, no visible exact bar amounts. | Larger value labels, true date spacing for date plots, exact endpoints in expandable chart values, preserve missing-versus-zero distinctions. |
| Portfolio strategy | Target weights could total 100% while held symbols were not assigned a target. | Suppress dollar adjustments until every positive held symbol has an explicit target and valuations are current. |
| Financial reports | Shared summary breakdown and detailed expense report use different excluded-bookkeeping treatment; hierarchy-invalid categories can also differ. | Add local read-only summary/detail reconciliation with residual and excluded amounts; flag recent discrepancies in Insights. Do not change shared formulas or classifications before private-ledger review. |
| Automation | Repeated schedule candidate scans, possible false unique matches at review-window boundaries. | Index account/direction/amount candidates; include competing adjacent scheduled occurrences without displaying them outside the requested window. |
| Performance | Repeated loan-ID creation and repeated review computations. | Reuse loan-ID set and bounded report cache. No device latency measurements claimed. |
| Security and recovery | Compressed encrypted sync and conflict safeguards pass existing synthetic tests. | Preserve sync.js, vault.js, encryption, repository and schema; retain manual recovery and cross-device drills as release gates. |
| Architecture | Many historical page overrides remain interdependent. | Defer large refactor; remove no legacy wrappers without dedicated browser and ledger coverage. |

## Before declaring V3.0 stable

- Compare private-ledger totals, owner scopes, budgets, category residuals and latest account statements.
- Verify Charts, Reports, Risk, Simulator, Review and Activity in iPhone Safari and installed AXIS; repeat on desktop.
- Export a fresh encrypted backup; test restoration in a separate safe environment. Do not reset the working vault.
- Verify cross-device sync with a reversible test activity and confirm conflict handling, compressed format and preserved history.
- Confirm mobile navigation and chart readability. Profile real-device startup/report times before further optimization.
- Review any nonzero bookkeeping residual with the user before modifying shared reporting formulas or classifications.

# AXIS V2.0 audit notes

Scope: V1.5.1 production source and synthetic regression fixtures. Private-ledger validation takes place offline and is not included in this repository.

## Findings and treatment

| Finding | V2.0 action |
|---|---|
| Repeated sorting and transfer scans for historical valuation | Cache ordered immutable transaction arrays and their transfer subset. Preserve chronological tie order. |
| Repeated legacy category lookups and loan-ID allocation during classified totals | Reuse the loan set and bypass unused legacy lookup. |
| Unbounded report cache, repeated calendar scans on day selection | Bound cache to 32 entries per state and key calendar summaries by all applicable filters. |
| Unused health estimates and calendar agenda grouping | Remove only verified unused computations. |
| Encrypted sync has a 25 MiB payload cap | Provide local payload estimate and warning at 85%. No compression or protocol change. |
| Multiple historical page overrides | Record as architectural debt; wrappers may depend on captured implementations. Do not delete them indiscriminately. |
| Classification metadata merges as a whole | Concurrent independent metadata changes may conflict conservatively. Keep both copies; investigate record-level merge separately. |
| Source hosting and browser trust | Review HTTPS, WebCrypto and scoped static service worker; real multi-device, iOS, CDN dependency and recovery drills remain necessary. |

## Release gate

Run all existing regression tests and the new audit tests. Preserve transaction IDs, financial amounts, owner assignments, classifications, price history and Dashboard layout. Do not commit real account data or access tokens. Production device behavior and statement accuracy must be checked separately.

## V2.0.1 follow-up
Cloud compression support implemented as explicit opt-in. Original local encrypted storage and backup encoding intentionally retained. This is not a local IndexedDB compression migration. Update all devices and verify encrypted backup before activation.

## V11.0 candidate
Read-only household spending headroom and signed wealth creation derived from existing ledger/forecast/attribution; no private ledger accessed. Explicit reserve assumptions and card-payment offset, synthetic arithmetic and browser coverage added. Exact candidate and production CI and deployment results pending.

## V11.1 candidate
Monthly review reuses canonical breakdown and attribution. Checklist preferences are separate encrypted local records, validated and serialized, with atomic compare; never financial transactions. No private data accessed. Exact candidate/production gates pending.

## V12.0 candidate
Reviewed import, split and bulk operations validate existing classifications, audit changes, and retain undo. Claims use existing metadata; planned payment review is separate encrypted local data. No private ledger accessed. Exact release checks pending.

## V13.0 candidate
Read-only financial independence simulation follows approved interface and effective annual return convention. Optional recorded inputs remain explicitly selected; no private ledger accessed, no schema changes. Prior simulator preserved. Exact candidate/production checks pending.

## V14.0 candidate
Annual tax-year report captures exact existing replay basis/gain without changing replay math, and distinguishes ledger amounts from tax amounts. Performance changes confined to immutable view caches and equivalent migration work; no private ledger or cryptographic changes. Synthetic benchmark and browser timing evidence to be checked. Exact candidate/production checks pending.


## V15.0 — staged navigation and report simplification, account switch, lending growth, expanded safe favorites. Historical quotes deferred. Eight complete token palettes, device-local system day/night selectors; default preferences unchanged. Legacy wealth route preserved and simulator regression exercises actual rendered component. Candidate and production checks required.

## V16.0 historical price candidate
Historical quotes reuse zero-amount price observations with stable daily IDs, retain all recorded rows, omit non-holding dates and today's partial candles, validate provider symbol/currency/interval, and fail safely on provider errors. Private key device-encrypted. Test immutability, source validation, pagination, save/cancel and existing history integration; no private ledger or live key used.

## V16.2 responsive candidate
Removed legacy 1050px horizontal-grid rule that caused a desktop sidebar with mobile columns; aligned compact breakpoints and added short-landscape adjustments. Test navigation geometry, no page overflow, modal visibility on rotation, collapsed price list, and preserved synthetic ledger.

## V16.3 candidate
Sort existing cached asset metrics on a copied array, never mutate financial data. Percentage is daily P/L/current recorded position value, not time-weighted return; zero denominator unavailable. Regression covers signed ordering, missing metrics, immutability; browser covers sorting and chart highlight.

## V16.4 candidate
Replace generic selected caption in v110Chart and Axis50Ring only. Preserve value, highlighting, chart modes and ledger. Verify selected asset/account/category and clear selection in browser; test fitting and totals in regression.
