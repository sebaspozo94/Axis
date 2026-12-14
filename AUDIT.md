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
