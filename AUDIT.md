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
