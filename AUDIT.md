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
