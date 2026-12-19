# AXIS V20.0 — Personal Finance

## V20.0 · Screenshot import

Open **+ Activity → Import screenshot**. Pick the account and capture date, then choose up to ten English USD screenshots from that account or take a photo. The capture date resolves Today and Yesterday. Review the extracted rows against the originals. Check dates, amounts, directions and any missing rows, especially with complex layouts. Use Edit & classify or Batch classify. For transfers, choose the other account. AXIS records one movement. Use Investments for trades and token conversions.

Matching previous descriptions can suggest categories. Possible duplicates require an explicit override. Review up to 100 selected rows, then confirm to save together. Import & export can undo the latest unchanged import. Existing vault and sync settings remain in effect.

The first scan downloads the same-origin Tesseract.js 6.0.1 reader, 6.1.2 LSTM core and English 4.0.0_best_int data from @tesseract.js-data/eng 1.0.0. See OCR-LICENSES.txt. The service worker caches these public assets on demand. Images and raw recognition text stay in memory on the device. Only confirmed transaction fields enter the ledger. Test with synthetic screenshots only.


## V19.2 · Activity calendar

Daily net balances use green for positive, red for negative and gray for recorded activity that nets to zero. Empty days have no marker. Diameter ranges from 4 to 12 CSS pixels using a square root scale based on the largest absolute daily net in the filtered month. The selected day retains its color. Account management and the name editor explain the two views of a stored Coinbase account. Display only, with no change to balances, transaction classification or storage.

## V19.1 · Dashboard and account earnings

- The household budget prioritizes the three highest percentages of category limits used. Expand the remaining categories and cumulative spending trend in place. Account balances precede the financial summary.
- The dashboard shows one summary card at a time. Horizontal touch gestures change cards in either direction with wraparound. Vertical gestures scroll the page. Arrow controls, keyboard navigation and expanded forms remain available.
- Savings, HYSA and CD accounts show cumulative interest by source and posting date. Monthly details open under Earnings breakdown. The lending chart stays in the account with its reconciliation and valuation controls collapsed. The investment income breakdown remains available.
- View changes only. No data migration, reimport, sync or valuation changes.

## V19.0 · Coinbase lending

The lending subledger is keyed by original posting ID. It retains exact statement amounts, vault quantities and separate provider observations in classification records. The existing Coinbase position still backs the displayed account, so there is only one position in net worth. No live vault is migrated automatically.

Estimated lifetime earnings equal redeemable balance minus deposits plus withdrawals and paid lending rewards. Recorded receipts exclude accrued yield. Conversions and reinvestments do not create extra income. Posted cash stays at cent precision. Ratios and observations are estimates between quotes. A provider comparison uses a dated observation and never creates a balancing transaction.

Use the transaction import preview to apply matching V19 evidence. Review net worth and changes before confirming. An existing vault keeps its local accounts, settings, unrelated classification records and audit history. A filtered JSON export cannot replace an encrypted backup. Make an encrypted backup before migration. The prior 6 PM Chicago and manual sync policy continues.

**Continuing development in a new chat or coding agent? Read [AGENTS.md](AGENTS.md) first.** It is the canonical project handoff: approved design decisions, financial semantics, security constraints, source map and release verification procedure. Check the current production branch rather than assuming historical README examples are current.

AXIS builds on Folio V10.13 with encrypted recovery, synchronization diagnostics, consolidated tools and financial intelligence. The financial engine, activity classifications, dashboard growth calculations, encrypted vault format, synchronization and JSON exchange format remain compatible. The package contains no private financial data.

## V18.3 · Daily sync and activity management

- Linked, unlocked devices attempt sync during the 6 PM minute in America/Chicago while visible, online and idle. No off-schedule catch-up. Use Sync now before switching devices. Local saves and conflict protections remain in place.
- Settings → Manage activity supports multiple selection across filters. Review dates, descriptions, classifications, account changes or deletion before saving. Account and classification changes use ordinary cash record safeguards. Linked earnings, lending routes and splits stay together. Historical linked receipts remain protected.
- Add earnings → Lending → Reinvest in lending records a full same-day USDC reinvestment in one save. Check the selected cash account and supply exact vault shares when available. Otherwise AXIS estimates shares from the last recorded rate. No external trades or transfers.

## V18.2 · Mobile follow-up

- Carousels size to the visible card, including after expanding details. A new swipe past either end, the arrow buttons and arrow keys wrap around. Budget and holding selections follow the active card.
- Calendar and List share the transaction row, including directional icons, amounts and description. The calendar shows the day heading once and retains repeat and day navigation.
- Tap the dot beside AXIS for device, cloud and backup details. Settings → Preferences → Save and sync colors explains its four states. A save failure or paused sync is still called out. The eye hides financial information.
- Investments → Analysis → Income uses stacked bars for HYSA interest, other interest, dividends, staking, lending, bonuses and promotions, and other investment income. Week is the last seven days. Quarter and Year offer historical selection. YTD and All are also available. Tap a year in All to open its months. Tap a month or day to filter the sources and receipts below. Deposits, transfers and sale proceeds are excluded. The portfolio return calculation is unchanged.
- Dashboard → Monthly budget appears directly under Net Worth. The household line follows cumulative spending in categories with limits, net of reimbursements. The diagonal indicates even daily pace. The horizontal line is the monthly limit. Spending outside limits is separate. With no limits it shows total net spending.
- No vault, ledger schema, migration, sync protocol or import changes. The new regression tests exercise source attribution, calendar boundaries, spending and statuses. Browser tests cover the carousel, dot, period and selection controls and daily row styling.

## V18.1 · Mobile layouts

- Investments opens Portfolio with the holdings chart, an account picker, Sort assets and swipeable summaries. The saved sort affects cards only. Analysis offers Performance, Income, Risk & strategy and Rebalance. Performance separates net contributions from investment gains. Income spans all accounts for the selected owner. Rebalance previews the full portfolio with valid targets and current prices.
- Budget opens with remaining funds, spending outside limits and category estimates for the current month. The forecast uses recorded fixed essentials once and projects other net spending at its daily pace. Tap the month to change it. Financial health starts with household emergency coverage.
- Activity shows a compact calendar with daily dots, day balance and transactions. Open Daily & monthly details for gross expenses and reimbursements. Filters and List remain available. Repeat opens an editable copy of eligible classified income or expenses dated today. A new entry requires Save. Optional receipts stay on this device.
- Planning → Cash flow → Scenario and Savings goals → Simulator open the same preview. Compare the scheduled plan with a dated change, then examine the low point and cash buffer. Savings goals → Independence keeps the long-term projection and advanced tools. Previews create no transactions or orders.
- Open the three dots on these compact screens for status, privacy and owner controls. The app keeps existing vault, ledger, backup and sync formats. No data import or migration is needed.

## V18.0 · Cumulative mobile release

- Tap Status for device saves, sync and recovery. Hide covers the open app without closing a draft. Screen density is under Appearance.
- Dashboard has synchronized chart periods, YTD context and six financial summary cards. Check the proposed payday, scheduled bills, checking account and reserves before relying on available cash. The selected date includes all scheduled outflows that day and excludes incoming cash. Draft estimates reset on reload.
- Investments → Analysis shows the contribution bridge and passive income across accounts in the selected owner scope. Portfolio sorting remembers the metric and direction on each device. Risk & strategy has a contribution-only or hypothetical sales preview for portfolios with complete targets and current valuations.
- Budget separates spending with and without limits. Fixed essentials count once, other net spending follows current daily pace. Health adds a household snapshot and runway target. Cash flow can simulate a dated expense, monthly change or loss of scheduled income.
- Activity supports multiword search with amount operators and month names, repeat with review, immediate undo on supported changes, and local encrypted receipts for existing transactions. One JPEG, PNG or PDF up to 2 MiB per transaction. Receipts are independent device records, excluded from backup and synchronization. Keep originals and remove attachments separately before deleting activity.
- No change to financial schema, import/export format, sync protocol, account identifiers or existing ledger records. Never replace an active vault with a historical fixture. Test with synthetic data only.
- New read-only calculations are in axis18.js. Release checks cover calendar and dashboard responsiveness, form state, projected cash, sort order, receipts, vault reload, conflict handling, offline caching and immutable ledger snapshots.

## Deploy on GitHub Pages
1. Keep the original application and private data repositories intact. If possible, export a fresh encrypted backup from the old app before using the new app. The December 12 baseline is a fallback, not a backup of later transactions.
2. Create a new repository named `Axis`. For standard free GitHub Pages hosting, choose Public for application code only. Keep the existing data repository private; never upload plain financial JSON, passwords or access tokens to the application repository.
3. Extract the ZIP and upload the application files directly to the repository root, then commit to `main`.
4. In repository Settings → Pages, choose Deploy from a branch → main → / (root), then Save. Use the published URL shown in Pages settings after deployment.
5. Open the published app in Safari while online. Confirm the wordmark is AXIS. and the version is V4.0. The new path may reuse browser storage if the origin is the same, but installed web apps can use separate storage. Do not initialize a new vault or import older data over a working vault unnecessarily.
6. If the app has no current data, reconnect to the original private encrypted sync repository using the existing credentials and encryption phrase, or restore a fresh encrypted backup. Confirm balances, the most recent transactions, and synchronization before retiring the old site. Do not clear website data.

## Compatibility
Internal Folio identifiers intentionally remain unchanged (vault storage keys, sync metadata, data schema and export names). AXIS-specific application caches avoid deleting the old Folio site's caches. The Dashboard and financial calculations remain compatible with V10.13. The local vault uses origin-scoped storage, not a repository-specific key; do not reset either app while recovering data. Use only one app for edits until recovery is verified.

## Files
index.html, app.js, finance.js, v7.js, investment.js, cashflow.js, automation.js, vault.js, sync.js, reliability.js, sw.js, manifest.webmanifest, icon-192.png, icon-512.png, README.md, CHANGELOG.md.

## Cash flow schedules
Schedules are optional encrypted vault data, included in encrypted backup and sync, not the transaction-only JSON export. Update every device before editing schedules. They are projections only, never actual ledger postings.

## Automation
Review tools run locally when opened. Statement CSV requires date, description and signed amount columns (ISO dates, USD); candidates are not verified matches. No automatic posting, deletion, or background alerts. Only individually approved classification suggestions are saved.

## Activity calendar
Activity → Calendar shows filtered daily income less net expenses, including matching reimbursements. Other movements remain visible but are not counted as income or expenses. Switch to List for the full selected month; account/category/subcategory filters are shared.

## Integrity and storage audit
Settings → Database health → Run integrity & storage audit. The audit is read-only and estimates encrypted sync size against the existing 25 MiB limit. At 85% utilization a warning appears. Keep encrypted backups; do not delete history to recover space. No storage format migration in V2.0.

## V2.0.1: lossless cloud compression
Update every device before enabling this optional upgrade. In Settings → Synchronization, estimate the compressed size, export an encrypted backup, sync all devices, then explicitly enable compressed sync. Cloud format 2 authenticates the format version in AES-GCM associated data and compresses JSON before encryption. New clients read both formats; older clients cannot read format 2. Local vault, encrypted backups and transaction exports remain unchanged. No automatic conversion on install. The 25 MiB cloud envelope limit remains; decompressed data is bounded at 128 MiB.

## V3.0 release candidate

Existing installation: reopen the deployed app while online and confirm V4.0. Do not clear storage or reconnect a working vault. Reports opens Insights, Reconciliation & automation opens Review center, and applicable planning/review pages show the owner scope. Use Database health → Report consistency for read-only report comparisons. See AUDIT.md for release gates; RC1 is not yet a verified stable release on the private ledger.

## RC2 guided validation

Settings → Database health → Run complete validation. Expand annual/owner differences or privately download the optional CSV. Review any nonzero results rather than changing data automatically. Settings → Vault & backups → Verify encrypted backup checks a backup without restoring it. Use the original local vault password, not the GitHub token or sync phrase. Current device and live cross-device checks remain manual.

## V4.0 quick and advanced navigation

Dashboard remains unchanged. Activity shows filtered list totals and search, with date/account/category filters expandable. Accounts has name/type/owner search; group totals retain their full scope. Investments provides one-tap price updates and permanent shortcuts to asset prices, portfolio tools and trades. More organizes deeper reports, investment tools, planning, automation, data and preferences. No migration or token reset is required.

## Release workflow

Prepare all related changes, including app release, HTML asset version, service-worker cache, and tests, in a single commit or a dedicated staging branch. Do not publish intermediate file-by-file changes to `main`. Run syntax and financial regression checks plus desktop Chromium and mobile WebKit smoke checks before merging a release pull request. Verify the final Pages deployment against the same commit. Superseded checks on the same branch are cancelled. Version tests compare the app release against the HTML title and cache rather than duplicating a manually maintained expected version. Test-only maintenance need not change the visible version. GitHub Pages currently publishes from the production branch; the staging workflow is a release procedure, not a server-side deployment gate. Never clear the user's vault to resolve a release problem.
 
## V7.0 protection release
Update every device and close old AXIS tabs before editing. Local encrypted writes now compare the previously opened encrypted record inside the same IndexedDB transaction; a stale tab is rejected instead of overwriting a newer copy. Reload that tab before retrying an edit. Legacy clients do not enforce this guard. Reset and restore require a fresh encrypted recovery point; if the point cannot be saved, replacement is blocked. Backup files remain compatible; no ledger migration or automatic deletion is introduced. This is the first maturity phase, not completion of the entire V7 roadmap.
 
## V7.5 maturity candidate
Builds on V7.0 without changing the ledger or backup schema. Includes device-local protection status, browser lock coordination where supported, quarterly budgets and wealth attribution, expanded consistency checks, session filter shortcuts, statement verification age and drift, and individual cash account shortfalls. Browser lock support varies; revision checks still guard local writes. Backup timestamps record preparation/verification, not proof that a download was retained. No automatic conflict resolution or financial edits. Update every device before editing. Physical-device and private-ledger validation remain the user's local checks.

## V7.6 follow-up
Activity filter shortcuts now contain up to five device-local encrypted named views. Sync → Diagnostics → Sync conflict review compares ordinary cash records without writing, then requires explicit per-record selections and an unchanged cloud and local revision. Linked, investment and structural conflicts remain blocked. No private data is included in this repository. Real-device and private-ledger verification still required.

V7.7 retains statement verification history, exposes recorded in-transit posting pairs, offers an ordinary cash duplicate draft, compares completed months against current budgets and includes a separate investment return bridge. Existing older verifications and budget settings are not invented.

## V7.8 candidate
Activity change history is recorded from this release onward, with before/after activity snapshots and tracked classification fields, including deletions and undo. Stored with encrypted ledger; full portable JSON exports include the audit and are unencrypted, so handle them securely. Initial imported history and price observations are not logged. Update all devices before syncing. Reimbursement suggestions require confirmation and never change posted amounts. Earlier edits and bank statements cannot be reconstructed. Structural and linked investment conflicts remain manual.

## V7.9 interface
Distribution now uses separate asset/liability account carousels beneath the existing charts. Investments has three sections: Accounts, Portfolio (current holdings and historical allocation), and Analysis (performance, detailed history, risk and strategy). The shared asset card uses the selected account scope and date. Daily change is trading P/L; lifetime growth includes recorded attributed income. No ledger schema, vault or dashboard calculations changed.

## V8.0 Dashboard and responsiveness
Distribution cards include 1D/30D balance or amount-owed change, cash and investment position breakdown where applicable, recorded net earnings/growth for supported accounts, last posted activity and last recorded statement verification. Balance movements include contributions and transfers. All values are recorded, not bank feeds. Cache repeated view calculations by ledger revision, date and owner/scope, reuse price card calculations and formatters, and avoid replaying the full portfolio twice for owner-specific history. Bounded caches are transient memory only; new state objects invalidate them. No financial engine or ledger schema change. Actual speed varies by dataset and device; no physical iPhone benchmark yet.

## V8.2 navigation and compact interface
Planning is a main destination for existing financial health, budget, cash flow, goals, reports and checklist tools. Settings is accessible in the fixed header for workspace management, data protection and preferences. Advanced benchmark and risk details are expandable, and the cash forecast precedes its calendar. Shared category and asset colors are reused outside the locked Dashboard. No new financial model or ledger changes.

## V8.3 calendar-first navigation
Planning opens standalone Financial health, Budget, Cash flow and Savings goals screens. Legacy contextual links route to the same screens. Activity initially opens Calendar; explicit List selection is remembered on this device for future visits. Both views have a single expandable filter panel, and list summaries are optional. The calendar grid comes before monthly totals. Investment price details open from the update status; trades and dividends are available in Activity filters. No calculation or storage schema changes.

## V8.4 sync and calendar navigation
Encrypted local saves remain immediate. As of V18.3 automatic cloud sync checks only at 6 PM Chicago time while online, visible and idle; closing editors or refreshing prices no longer triggers immediate cloud sync. Manual Sync now remains available in Settings → Synchronization. Sync before switching devices; an inactive or closed app may not run the timer. Tap the month/year heading in Activity Calendar to jump directly to another period while retaining filters.

## V8.5 Activity day navigation
Previous/next day arrows alongside the calendar transaction heading update the selected day, month/year, daily totals and matching list, preserving other filters. Navigate across month and year boundaries, including empty days. Next is disabled on today; no future dates are shown. List pagination is unchanged.

## V8.6 Daily activity summary
Show gross expenses before reimbursement, reimbursements separately and the unchanged day balance. Income appears only when nonzero; the movement count remains in the transaction list. Monthly net totals, filters and daily calculations are unchanged.

## V8.7 Lending transfers
Use Other Movement → Internal Transfer → Between Accounts for lending deposits and withdrawals. Choose the cash account directly. Existing vault records are unchanged; optional linked cash settlement uses standard ledger records. Review estimated shares and posting dates before saving.
