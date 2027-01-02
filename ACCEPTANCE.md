# AXIS V1.0.0 acceptance audit

Application [bc80411](https://github.com/sebaspozo94/Axis/commit/bc804113e747f49cf4e757dcd0f33bc89580c819) compared with V89 5d3fede. Scope follows the twelve criteria and adaptability probes relayed from “Continue Axis Implementation”, message 4ed11d93-1fdb-51e4-b9e4-28c8ae5749d2. The implementing session received that checklist, not a verbatim copy of the full original message. Pass means demonstrated within the synthetic scope. Partial identifies at least one remaining gap. Unverified means no direct test. Release remains withheld.

## Evidence by stage

| Stage | Result | Evidence and remaining action |
| --- | --- | --- |
| 1. Inventory and baseline | Partial | ARCHITECTURE.md, the inventory below, tests/v1-baseline.cjs and the paired timings establish major dependencies, script order and a V89 baseline. Finish a selector-by-selector and legacy helper reachability inventory before deleting additional rules. |
| 2. Test infrastructure | Pass | Synthetic expected results in tests, financial comparisons, browser workflows, encrypted backup, mocked synchronization, offline checks, tools/preview.cjs screenshots and separate benchmarks. Visual review is manual. |
| 3. Project and build | Pass | src and generated Pages assets have distinct ownership. tools/build.cjs --check, release.json, worker manifest and tests/module-contracts.cjs passed. Unchanged root libraries remain standalone. |
| 4. Data boundaries | Partial | Device storage, display choices, recovery, preferences and record services preserve keys and IDs. tests/display.cjs prevents direct browser storage in screen modules. Advanced still coordinates sync and backup via FolioVault. Move orchestration into injected services and migrate remaining panel preferences. |
| 5. Financial engine | Partial | Shared postings and ledger replay, 2,000-row reporting comparisons, 30,000-row ledger comparisons, focused investment, earnings, budget, lending and forecast tests passed. No independent oracle covers every cross-report combination. Compare scoped and dated totals across all these consumers before declaring one authoritative path. |
| 6. State and performance | Partial | src/state separates revision caches, selectors and views. Browser timings and retained heap below. One large save missed the target. Profile serialization, IndexedDB and rerender time separately. Component-local filters and lifecycle updates remain. Audit report loading and targeted rerender coverage. |
| 7. Design | Partial | Shared responsive defaults verified below. Legacy theme and compact-layout rules remain, including 120 occurrences of !important across src/design. Audit per-theme overrides, motion, elevation and icon variants with visual comparisons. |
| 8. Components | Partial | Shared fields, controls, layout and isolated gallery passed keyboard selection, both themes and chart styles at 320, 375, 812 and 1280 px. Full keyboard, screen-reader and contrast review across every screen remains unverified. |
| 9. Charts | Partial | widgets/charts, ui/plots and ui/distribution provide time series, comparisons and allocation views. Browser tests exercise switching, ranges and selection. The shared primary stroke changed in the probe. Secondary paths, bars, progress, labels and legends still use specialized rendering. Verify a common interface and preference propagation for every family. |
| 10. Screens | Partial | 17 factories cover all requested areas. tests/screen-contracts.cjs compares method descriptors. Browser smoke covers major workflows. Confirm every legacy helper has one active path and extend workflow parity beyond sampled combinations. |
| 11. Cleanup | Partial | Direct bindings, shared import keys, removed redundant card override and separated device settings. app.js is 1,304,348 bytes versus V89 1,148,106. Complete duplicate/dead-path review before removing compatibility names or splitting initial loads. |
| 12. Verification and release | Partial | 93/93 Node checks, desktop Chromium, mobile WebKit emulation, gallery, large encrypted recovery and offline rollback passed. See TEST_PLAN.md. Physical iPhone, live services, deployed behavior and final visual sign-off remain unverified. Resolve outstanding criteria with Sebastian before release. No release approval. |

### Inventory and workflow map

- index.html loads the local runtime and dependencies in the order asserted in tests/v1-baseline.cjs. tools/link.cjs binds registered factories. src/shell/install.cjs installs screen methods. Root app.js, finance.js, ledger.js, components.js, vault.js, index.html and sw.js are generated. Source changes precede rebuilding.
- Shell entry and widgets use ledger and earnings calculations for Dashboard, Activity, transaction and earnings forms, Accounts and Investments. Holdings, Performance, Income and Prices use asset, return and quote helpers. Planning and Budget use posting dates, schedules and forecasts. Reports covers Trends. Settings, Advanced, Categories and Imports route device, recovery and review actions.
- Legacy standalone historical.js, compression.js and sync.js remain byte-identical to V89. The active vault handles encrypted snapshots, queued writes and stale-tab protection. Real remote sync was excluded.
- Overlap found during testing included a workspace card gap shadowing the base style. Responsive cards now inherit the shared gap. Compact planning rules and chart-specific secondary paths remain deliberate review points. Numeric helper names are not evidence that a path is dead.

## Reversible adaptability experiment

A detached bc80411 checkout was rebuilt and opened via local /Axis/ with a fresh synthetic vault in Chromium at 375 × 812 and 1280 × 812. Only three source files changed. After restoring those files and rebuilding, git diff was empty and original computed styles, layout and slot eligibility returned. No example configuration was committed.

| Source | Observed change |
| --- | --- |
| src/design/system.css | Light accent #454cca → #ad1203, inherited Inter stack → monospace, title → 33 px, two Dashboard card gaps 12 → 23 px and main chart stroke 2.2 → 5 px. Secondary 2.6 px path remained independent. This samples the default theme only. |
| src/shell/application.js | Standard USD display showed $46,076.000 at three digits. This did not alter posting precision. Setting Chicago slots to [9,18] admitted 09:00 and 18:00 while rejecting 10:00 on July 1. Restoring [18] removed 09:00 and retained the existing date claim. No transfer or live sync was attempted. |
| src/screens/dashboard.cjs | Changed heading and moved range controls above the plot. DOM order reversed on both widths without modifying the chart module. |

The isolated screen change exercises one extension option. Adding a new provider, investment metric, report or chart family was not demonstrated. The slot experiment checks eligibility, not a second actual synchronization.

## Paired browser benchmark

Use benchmarks/browser.cjs as described in TEST_PLAN.md. Three fresh pairs per layout and size, V89 first in each pair. Playwright 1.51.1 Chromium on one cloud host, desktop 1280 × 812 and touch emulation 375 × 812. Generated demo plus evenly distributed one-cent expenses. No WAN requests in the timed workflows. All values are medians in milliseconds except FPS. Each cell lists V89 → candidate.

| Rows and viewport | Unlock to Dashboard | Activity | Expense filter | Editor | Save to UI | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 14 mobile | 206 → 218 | 32 → 32 | 33 → 33 | 34 → 33 | 59 → 49 | 60 → 60 |
| 14 desktop | 212 → 210 | 32 → 43 | 33 → 32 | 51 → 43 | 82 → 74 | 60 → 60 |
| 50k mobile | 925 → 435 | 83 → 67 | 49 → 50 | 33 → 33 | 668 → 384 | 60 → 60 |
| 50k desktop | 969 → 453 | 82 → 82 | 33 → 33 | 55 → 40 | 572 → 474 | 60 → 60 |

- Candidate maxima across these samples were 500 ms to Dashboard (goal under 2 s), 151 ms navigation and 57 ms editor (under 200 ms), 71 ms filter (under 150 ms). The slider produced 31 distinct readings at 58–60 animation callbacks/s. This is a frame pacing proxy, not device GPU or touch latency.
- Save includes committing a new $3.17 expense, closing the modal and two animation frames. Five of six 50k candidate saves met the under-500 ms goal. One desktop save took 544 ms including 422 ms in vault.save and 35 ms of Web Crypto. A preliminary run also reached 505 ms. Treat tail latency as open.
- A separate 60k spot check gave mobile and desktop candidate saves of 480 and 451 ms versus 734 and 643 ms on V89. Both displayed 31 readings at 60 callbacks/s. One run per layout cannot establish a percentile.
- At 50k the candidate mobile/desktop median vault writes were 252/344 ms including 33/33 ms Web Crypto, versus 529/444 and 36/33 on V89. Unlock included 115/120 ms of cryptographic calls versus 118/122. Remaining time includes JS, browser scheduling, serialization, storage and rendering. Web Crypto measures elapsed promises, not CPU. Median local document response ended at 5/5 ms and load at 66/73 ms versus 8/6 and 119/83. Navigation timings include localhost and worker effects. No external network latency was measured.
- Post-save JS heap after forced collection was 4 MB in both small cases, 19–20 MB at 50k versus 19 MB on V89. Origin use at 50k was approximately 13.50 MB versus 13.26 MB. No memory or storage improvement is established. Long-session leaks remain unverified.
- Five alternating Node process runs of tests/historical.cjs gave 120 → 110 ms median. tests/compression.cjs with mocked sync gave 1,434 → 1,510 ms. These include process startup, assertions and cryptography. Shared host load varied. These measurements cannot isolate a provider or sync performance change.

### Save latency follow-up

Five additional 50k desktop runs used disposable instrumentation around JSON parsing/stringification, IndexedDB transaction completion and FileReader. Median save was 480 ms (394–814), including median vault call 344 ms. Medians of observed intervals were 103 ms JSON, 129 ms IndexedDB, 35 ms Blob encoding and 30 ms Web Crypto. Intervals may overlap and the probes add overhead. The slowest save spent 263 ms in database transactions. Do not remove stale-write checks, readback verification or snapshot isolation for speed. Next compare browser traces for snapshot creation and UI commit under controlled load before changing the persistence contract.

### Boundary and financial follow-up after 1c50fb8

Stage 4 now has an injected workspace service for synchronization, verification and restore. UI access to direct vault and storage globals is checked automatically. Stage 5 now covers independent owner-level and combined savings, budget and report totals across a month boundary and in-transit transfer. These fixtures do not prove all financial combinations. Local Node suite passed 98 checks before browser verification.

### Inventory and interaction follow-up after 202d185

The dependency audit checked 2,695 factory parameters. Static unused-read candidates were reviewed manually. Removed unreferenced private functions, unused values, a redundant account transaction sort and an unused quote lookup. Preserve public aliases. A CSSOM inventory counted 2,082 rules and 213 repeated selector/property groups after removing four superseded rules. The gallery now verifies actual keyboard focus instead of relying on repeated selection. The settled save result uses one state publication. In three preliminary paired trials per layout, this reduced update count without a clear speedup. A 569 ms save included 435 ms in the vault.
