# AXIS source guide

The Pages entry remains `index.html`. The static site runs locally and offline without a development server dependency. Run `node tools/build.cjs` after editing sources and `node tools/build.cjs --check` before review. Commit generated changes with their inputs. Node 22 is sufficient to build.

## Where to edit

| Task | Source |
| --- | --- |
| Change one screen | src/screens, then its smaller panels in src/panels |
| Change a React class or form | src/widgets, grouped by task |
| Change controls, charts or formatting | src/ui and src/design, documented in DESIGN_SYSTEM.md |
| Change lifecycle, route snapshots, calendar helpers or defaults | src/shell/application.js |
| Change recording, reporting or calculation rules | src/engine and src/services/records.cjs |
| Change revision selectors and caches | src/state |
| Change device preferences, imports, exchange, recovery or price adapters | src/services |
| Change connection, IndexedDB transactions or migration | src/storage/local.cjs |
| Change locking, vault envelope, setup or sync coordination | src/vault.cjs |
| Change title, asset queries and worker cache as a unit | src/shell/release.json |

## Composition

The shell loads local libraries before app startup. The app assembles ledger, earnings, performance, entry, forecast, import and component factories. Compression, synchronization and reliability load before the vault opens the UI. Keep existing globals and Node fallbacks for compatibility. Existing root libraries such as investment.js, performance.js, earnings.js, historical.js, sync.js and reliability.js remain source files.

Generated outputs are app.js, components.js, finance.js, ledger.js, vault.js, index.html and sw.js. The HTML template preserves the original script order and React licenses. The worker cache accepts only listed static assets. Each release has its own cache and versioned script URLs. A build digest updates the worker when static content changes.

The shell registry at src/shell/modules.json lists 58 factories. These comprise 9 widget groups, 20 domain, service and UI groups, 12 panel and support groups, and 17 screens. Each factory declares a single destructured parameter of simple identifiers. tools/link.cjs wraps the registered bodies in individual scopes inside the application shell. Keep factory dependencies and shell binding names identical. Direct lexical references avoid duplicating parameter lists and most forwarding calls. The early set in tools/link.cjs covers callbacks captured by the original root adapters before initialization. Test both the standalone factory and the browser entry when changing dependencies. New widget dependencies must load before their consumers. Add a public name to the registry only when another module needs it. Screen helpers belong in helpers. src/shell/install.cjs rejects duplicate methods and preserves original property descriptors. The basic bundler accepts static relative .cjs imports in acyclic modules.

## Financial and persistence boundaries

AxisLedger.createEngine shares the posting rules, decimal replay, in-transit adjustments, account balances, history and period totals. Holdings attribution and investment returns retain their original domain libraries. Reuse these paths across screens. Avoid new local arithmetic for report totals. Keep unknown quotes distinct from zero. Check AGENTS.md for owner, lending, fee, classification and linked receipt contracts.

The revision cache assumes immutable account and transaction arrays. Drafts bypass marked revision caching. Return defensive copies of cached ledger results. Never serialize selectors or cached views.

Device preferences and recovery use the live session and existing write queue. Navigation preferences retain their own queue. Keep category changes atomic with local templates and saved views. Never copy device-only fields into shared ledger records. Preserve stale-tab checks, encryption, storage keys and legacy readers.
The optimized bundle at 522d7ac is 1,303,098 bytes (377,006 gzip), down from 1,412,933 (398,142 gzip). V89 was 1,148,106 (353,309 gzip). Preserve the standalone factory contracts when changing generated wiring.

Display preferences for Dashboard order, Holdings columns and category presentation go through src/services/display.cjs. The adapter supports injected storage and preserves the existing raw strings and JSON. Shell settings currencyDigits and syncHours control standard USD display and whole-hour Chicago sync slots. Keep 18 as the default and preserve its existing date-only claim. The vault encodes large encrypted buffers with the browser base64 API or a Blob reader and retains the legacy fallback. Encryption and on-disk format are unchanged.

src/services/workspace.cjs owns sync gating, Chicago slot claims, backup verification and guarded restore. tools/link.cjs injects the live vault, comparison provider, browser status and claim storage. Display preferences cover Dashboard summaries, investment periods, appearance and home extras. Screens, widgets and panels receive these interfaces. Preserve asynchronous rechecks and optional methods when changing adapters.

Use node tools/inventory.cjs for a screen method map and CSS cascade inventory. Use node tools/references.cjs with optional acorn 8.19.2 and eslint-scope 8.4.0 available to Node to check registered dependencies against the built shell. Review candidates before deleting anything. Dynamic lookup, named callbacks and compatibility APIs require independent checks.

App.save publishes one settled state after the vault promise resolves or rejects. Failure keeps prior data. The initial busy update remains immediate. IndexedDB transaction checks, the write queue and the immutable snapshot were preserved.
