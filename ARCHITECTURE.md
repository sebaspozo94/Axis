# AXIS dependency map
index.html loads reporting and navigation globals before the domain factories. app.js (1,148,106 bytes at V89) connects ledger → earnings → performance, plus entry, forecasts, imports and components. Trace prototype overrides before moving renderers. Preserve the Node fallback and browser globals during extraction.
Compression, sync and reliability precede vault.js, which owns IndexedDB, trusted sessions, checkpoints and React startup. Keep write concurrency and encrypted preference boundaries intact. sw.js lists versioned local assets. See AGENTS.md for financial contracts.

## Reporting build
Edit src/engine (money, cash, patterns), src/state (cache, views) and src/services/statements. Run node tools/build.cjs and commit finance.js with its sources. Node tests import source modules directly. The browser still reads one local FolioFinance bundle with no new runtime dependency. The build accepts static relative .cjs imports in acyclic modules. Keep browser and storage access outside the engine.

## Storage boundary
src/storage/local.cjs owns the connection, current record, stale checks, exclusive device lock, atomic writes, migration and session transactions. src/vault.cjs supplies browser dependencies, codecs and storage key. It still owns encryption, preferences, recovery and startup. Build both finance.js and vault.js with node tools/build.cjs. Commit generated bundles for the static Pages entry. Run node tools/build.cjs --check before review.

src/services/preferences.cjs owns device flags, templates, saved views, category updates, payment reviews and market settings. recovery.cjs handles recovery records, exports and diagnostics. Both receive live session accessors from src/vault.cjs. Keep navigation writes on their independent queue.

ledger.js is generated from src/engine/portfolio.cjs, postings.cjs, replay.cjs and src/state/revisions.cjs. AxisLedger.createEngine accepts the session calendar functions and numeric adapter. The original replay factory remains callable. Drafts bypass marked revision caching.

The build assembles src/shell/index.html with the original React and boot scripts and local CSS in cascade order. Edit src/ui modules for control, tab, search and distribution behavior. Generated index.html and components.js remain at existing paths.

Edit src/screens/<area>.cjs. Each factory receives its named dependencies, returns screen methods and exposes selected helpers to other screens through the shell. src/shell/install.cjs preserves class versus prototype property descriptors and rejects duplicate methods. App.js is generated. The large shell still contains domain rules and supporting UI.

Domain factories are in src/engine. services/exchange, imports and quotes keep parsing and provider logic separate from forms. state/selectors and appearance isolate view state. UI plots and input helpers now live in src/ui. Shell forwarding functions preserve cross-domain cycles and existing test hooks.

src/shell/release.json drives AXIS_RELEASE, title, query strings and cache key. Build marks sw.js with a digest of static inputs. Duplicate history and account group test exports removed. Compact output preserves line breaks and skips modules with potential multiline strings.

Dashboard budget presents the household scope below the bar. Holdings places related help disclosures together. Upgrade rehearsal now waits for the new service worker to control the page before reload.

## Changing a screen
1. Start in src/screens. Screen methods use the existing App state and route keys. Edit smaller panels under src/panels and stateful React controls under src/widgets. The shell keeps lifecycle, navigation and the application boundary.
2. Financial changes belong in src/engine. Check existing root libraries such as investment.js, performance.js, earnings.js and historical.js before adding a formula. The posting, scope, receipt and precision contracts in AGENTS.md still apply.
3. Each registered factory imports named dependencies through one destructured parameter of simple identifiers. tools/link.cjs reads that declaration and emits static calls. Register new factories in src/shell/modules.json. Expose only names other factories need. Screen helper exports live under helpers. Widget order matters when one class uses another. Cross-module functions bind at call time to allow existing cycles.
4. Run node tools/build.cjs. Check node tools/build.cjs --check and node tests/module-contracts.cjs, then targeted tests and release checks. Never edit generated app.js to fix an issue in a source module.

58 registered factories cover 9 widget groups, 20 domain and service groups, 12 supporting panel, layout and record groups, and 17 screens. Removed unused projection, display and date helpers and unused imports. Existing module APIs remain callable.
