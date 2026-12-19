
## V20.0 · Screenshot import

Open **+ Activity → Import screenshot**. Pick the account and capture date, then choose up to ten English USD screenshots from that account or take a photo. The capture date resolves Today and Yesterday. Review the extracted rows against the originals. Check dates, amounts, directions and any missing rows, especially with complex layouts. Use Edit & classify or Batch classify. For transfers, choose the other account. AXIS records one movement. Use Investments for trades and token conversions.

Matching previous descriptions can suggest categories. Possible duplicates require an explicit override. Review up to 100 selected rows, then confirm to save together. Import & export can undo the latest unchanged import. Existing vault and sync settings remain in effect.

The first scan downloads the same-origin Tesseract.js 6.0.1 reader, 6.1.2 LSTM core and English 4.0.0_best_int data from @tesseract.js-data/eng 1.0.0. See OCR-LICENSES.txt. The service worker caches these public assets on demand. Images and raw recognition text stay in memory on the device. Only confirmed transaction fields enter the ledger. Test with synthetic screenshots only.

## V18.3 · Daily sync and activity management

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

# V16.4 — descriptive pie-chart centers (candidate)

- All interactive allocation pie charts and spending/budget rings display the selected asset, account or category name above its value instead of SELECTED. Long names wrap to two lines with a full accessible label; exceptionally long names are shortened visually. Unselected total labels and chart values remain unchanged.

# V16.3 — asset carousel sorting (candidate)

- Sort current and historical asset carousels by recorded value, daily trading P/L ($), or daily trading P/L divided by current recorded asset value (%). Reverse ordering, missing metrics last, chart selection follows the first sorted asset and carousel navigation. Allocation chart geometry and financial records unchanged. Historical sort preferences separate. No database migration.

# V16.2 — responsive rotation and saved prices (candidate)

- Latest saved prices now collapsed by default; existing price list and export remain inside. Corrected conflicting navigation breakpoints, including short landscape phones and medium desktop widths. Compact landscape bottom navigation, safe-area padding, scrollable transaction modal. Updated desktop AXIS branding. No ledger changes.

# V16.1 — streamlined price tools (candidate)

- Compact latest saved prices list: ticker, date and unit price; tap to edit or manually add. Historical prices collapsed after Coverage scope. ANT stock allowed for Finnhub and Twelve Data; public observations from 2026-11-19 only; crypto/mixed ANT stays manual. No data migration or change to recorded activity.

# V16.0 — historical asset prices (candidate)

- Asset prices → Historical prices: explicit ticker/date preview and save, including previously sold holdings. Twelve Data raw USD daily closes for US stocks/ETFs and Coinbase Exchange UTC candles for crypto. Existing observations retained; lending/manual assets unchanged. No startup requests or schema migration. Device-encrypted optional historical API key. Split consistency requires user review; no invented holiday or unavailable quotes. Personal use only. Pending release checks and live provider verification.

# V15.0 — staged navigation and report simplification, account switch, lending growth, expanded safe favorites. Eight palettes (existing four plus Ocean, Sand, Plum and Teal); configurable System day/night palettes, device-local. Historical quotes deferred by user. Restore legacy wealth route; simulator and investment UI checks follow actual simplified screens. Required checks pending.

# V14.0 — Tax center and performance (candidate)

- Annual recorded investment-income and average-cost disposal summary, owner/account scope, manual document comparison, CSV, separate lending redemptions. Not a tax calculation.
- Bounded immutable view-revision replay and Activity caches, indexed lending routes, reused display names, cheaper earnings metadata scan. No encryption, ledger schema or financial semantics changes.
- Synthetic parity, timing and browser regression coverage. Release verification pending.

# V13.0 — Financial independence projection (candidate)

- Match approved interactive simulator: three amount inputs, live return/inflation/horizon sliders, nominal vs real wealth and real 4% withdrawal target, target coverage.
- Optional explicit recorded-input estimates; previous advanced scenarios remain expandable. No financial records changed or saved assumptions.
- Synthetic arithmetic and browser regression coverage. Pending release verification.

# V12.0 — Transaction management (candidate)

- Reviewed unmatched CSV import, guarded bulk classification/account moves, 2–8-part expense splitting with statement match grouping.
- Explicit planned-payment confirmations, expected reimbursement tracking and subscription charge history in existing reconciliation tools.
- No automatic posting or new ledger schema. Payment confirmations encrypted device-local. Synthetic regression coverage; CI and Pages verification pending.

# V11.1 — Monthly financial review (candidate)

- Expanded existing completed-month review with four KPIs, comparisons, gross expenses and reimbursements, investment contribution, observations and budget review. Planning shortcut to the canonical report.
- Encrypted device-local month-specific closing checklist with five manual tasks and links. No PDF, financial ledger changes or new navigation destination.
- Synthetic financial and browser coverage. Pending release verification.

# V11.0 — Financial intelligence (candidate)

- Conservative available-to-spend estimate, explicit reserve/goal assumptions, no double deduction of scheduled card payments, no future income or investment/lending credit.
- Wealth creation efficiency within existing attribution and improved read-only financial briefing with links to existing tools.
- Synthetic regression and responsive browser checks. No ledger changes. Pending release verification.

# V10.2 — Earnings and Dashboard visual consistency (candidate)

- Earnings editor uses the activity editor’s segmented controls, prominent amount, compact source/destination/date fields, optional detail disclosure and amount-aware Save. Cash, direct receipt and reinvestment logic preserved.
- Dashboard restyled with user approval: theme-consistent net worth card, growth-period switch, segmented ranges, account icons and consistent distribution cards. No calculations changed.
- New browser screenshot and behavior checks; no database changes.

# V10.1 — Approved preview fidelity (candidate)

- Actual segmented activity-type selector, compact icon-backed native account/category/date rows, amount-linked Save and grouped optional details.
- Favorite template title and route separated; calendar solid selected state; portfolio value, lifetime growth, price trend and secondary metrics with expandable valuation detail; treemap weights.
- Actual synthetic Chromium and WebKit screenshots uploaded as workflow artifacts. Locked Dashboard, ledger format, security and financial engine unchanged. Full deployment verification pending.

# V10.0 — Unified design and mobile transaction experience (candidate)

- Scoped shared presentation tokens, typography, cards, controls and chart styling across non-Dashboard screens and all existing themes.
- Amount-first native transaction editor, sticky save/cancel, grouped destructive action. Calendar selection, compact daily summary and category icons.
- Asset value first, secondary valuation/earnings detail disclosure, emphasized conditional liquidity and briefing status.
- Preserve Dashboard, all existing features, financial semantics, security, database format and V9.6 performance improvements. Synthetic responsive and theme tests added. Deployment pending verification.

# V9.6 — Performance and responsiveness (candidate)

- Batch historical chart replay for cent-exact histories, with exact legacy fallback for edge cases; retains all chart dates and balances.
- Avoid building unchanged activity audit snapshots and unnecessary earnings inference.
- Give startup rendering and open transaction editors priority before automatic synchronization/price checks.
- Synthetic large-ledger parity and timing tests; all security and validation gates retained. No migration or Dashboard design change.

# V9.5 — Consolidated transaction efficiency (candidate)

Adds encrypted device-local named templates and favorite transfer routes, explicit same-account description suggestions from agreeing history, and read-only possible transfer pairing with ambiguity flags. No automatic posting, matching mutations or ledger changes. Template preferences are not synced or backed up; no amount or date is saved. Supersedes the first V9.5 candidate; exact new head must pass both gates.

# V9.5 — Faster transaction entry (candidate)

- Optional recent account/classification choices for new ordinary activity; retains blank amount and description.
- Explicit possible duplicate warning for ordinary income/expense before saving. Existing edit, undo and linked-operation safeguards retained.
- No new ledger fields, automatic posting or Dashboard changes. Full test/deployment verification pending.

# Release operations maintenance (candidate; application V9.4 unchanged)

- Cache npm downloads and pinned Chromium/WebKit browser binaries; still install and verify system dependencies and execute both complete browser smoke suites.
- Avoid per-release polling tasks and obsolete notifications; verify actual production SHA and pause terminal monitors. Native auto-merge remains disabled until required branch protections are confirmed.

# V9.4 — Distinct investment tabs (candidate)

- Accounts: account-level balances and comparisons, explicit link to all portfolio holdings. Removed duplicate asset growth cards and calculation path.
- Portfolio: retained scope selector, holdings treemap and full asset growth carousel, historical allocation; removed duplicate account list.
- Analysis and account detail capabilities retained. No Dashboard, ledger or schema changes. Added synthetic regression and browser assertions; pending verification.

# V9.3 — Briefing and investment attribution (candidate)

Compact swipeable briefing, budget progress, minor individual account discrepancy priority, consolidated investment return breakdown with explicit residual. Existing detailed reports retained. Pending CI and visual verification.

# V9.2 — Lending liquidity (candidate)

- Financial Health separates settled cash and savings, recorded redeemable lending, potential total liquidity and net potential liquidity after card balances and overdrafts. Potential runway and essential coverage assume full redemption; ordinary cash coverage remains unchanged. Recorded lending valuation date and stale indicator visible in expandable account details. Planning briefing and cash forecast disclose lending separately; no forecast cash is credited until a recorded settlement. No insured-savings or guaranteed-redemption claim.
- Dashboard, database, and existing cash engine unchanged. Synthetic tests and browser coverage added; deployment pending exact-head verification.

# V9.1 — Cash flow forecasting (candidate)

- Cash flow forecast displays expected and alternative daily balances together with 30/60/90-day horizons. The alternative is an explicit editable unscheduled net cash assumption (illustrative default −$300 per 30 days); configurable cash buffer, minimum cash/date and scenario headroom are calculated without changing ledger or schedules. Individual-account shortfalls and calendar retained. Historical expense reference and reset are expandable. No automatic estimates of unrecorded transactions.
- Synthetic regression and desktop/mobile browser checks added. Deployment pending exact-head CI and Pages verification.

# V9.0 — Financial briefing (candidate)

- Planning starts with three prioritized, read-only household observations and expandable remaining findings and data limitations. Links open existing tools. Reuses recorded financial calculation helpers, with bounded immutable-ledger/date caching. Thresholds: budget 85%, essential coverage 3 months, ticker concentration 40%; no global financial score or automatic actions.
- Dashboard, ledger schemas, encryption, data and existing navigation unchanged. Synthetic regression and desktop/mobile smoke coverage added. Deployment pending exact-head CI and Pages verification.

## V8.7 — Lending transfers
- Add lending to the standard transfer form, route settlement to the selected cash account, and retain existing vault share/cost-basis semantics.
- Preserve existing database format and historical records. Link cash settlement for atomic save/edit/delete.

## V8.3 — Calendar-first and canonical planning screens

## V8.6 — Daily activity summary
- Display gross expenses and reimbursements separately, hide zero income and redundant movement count, and end with unchanged day balance. Preserve monthly net expense totals and all accounting semantics.
- Add synthetic over-reimbursement and browser summary tests.


## V8.5 — Activity day arrows
- Add previous/next calendar day controls beside the selected transaction heading, preserving filters and handling month/year changes and leap days. Reset page/selection on day change; disable navigation beyond today or before the supported calendar range.
- Add synthetic and browser regression coverage. No sync, Dashboard or financial model changes.


## V8.4 — Sync and calendar navigation
- Batch automatic cloud synchronization to a 15-minute interval while the app is open, online and idle; preserve immediate encrypted local saves and explicit Sync now. No editor-close or price-update cloud trigger. Conflict and revision safeguards unchanged.
- Tap the Activity calendar month/year heading for direct period selection; preserve filters, day reset and Today shortcut.
- Synthetic scheduler and calendar regression coverage; browser month/year jump checks.


- Remove duplicate Budget/Health and Cash flow/Goals tabs; preserve separate planning routes, contextual links and goals projection/simulator.
- Calendar is the initial Activity view, with one compact expandable filter panel and monthly totals below the calendar; list summary is expandable. Remember explicit view selection.
- Remove redundant investment shortcut row; saved asset prices are accessible via update status, and trades/dividends via Activity filters. Use shared category color keys.

## V8.2 — Planning and compact navigation

- Dedicated Planning destination; Settings is a fixed header action. Existing tools remain reachable, including legacy Settings routes.
- Cash forecast comes first; optional benchmark, position details, stress test and drawdown collapse by default. Clearer Wealth label.
- Consistent non-Dashboard tab controls and category/asset chart colors. Existing Dashboard and ledger unchanged.

## V8.1 — Asset selection

- Purchases accept existing or new ticker symbols; sales and in-kind transfers select held assets in the source account on the transaction date.
- Reinvested and direct earnings select recorded assets in the receiving investment account. Existing historical records remain editable; saving rejects unknown selections.
- No changes to ledger format, Dashboard, or financial formulas.

# AXIS V8.0 — Richer distribution cards and responsiveness (candidate)

- Add account-specific balance/debt changes, investments and cash, net earnings/growth, last activity and statement verification to Dashboard Distribution cards. Retain signed liabilities and chart-linked swipes.
- Reuse bounded in-memory view models, portfolio cards, valuation snapshots, small performance windows and number formatters. Owner-specific net worth charts no longer replay every date twice. Keep the full data and calculation engine intact.
- Add cache invalidation, owner-scope, debt-sign and browser UI tests. No persistent storage or private data change.

# AXIS V7.9 — Shared carousels and consolidated Investments (candidate)

- Replace only Dashboard Distribution legends with separate asset and liability account carousels linked to chart selection.
- Use the shared Portfolio asset cards in Accounts → Asset growth and historical allocation. Show daily trading P/L, lifetime growth, realized and unrealized gains, attributed earnings and recorded-price trend. Historical cards use selected valuation date; positive cash is shown separately without invented returns.
- Consolidate four investment tabs and separate portfolio navigation into Accounts, Portfolio and Analysis. Keep historical allocation, detailed asset/group history, risk, targets, tools and existing deep links accessible. No financial records or schemas changed.
- Add unit and desktop/mobile browser coverage for new navigation and selection.

# AXIS V7.8 — Activity audit and reimbursement review (candidate)

- Capture before/after transaction snapshots on successful local saves, including edits, deletion, new entries, and undo; track selected classification fields. No automated price audit. Initial imported history is excluded; no historical edits invented.
- Preserve encrypted audit history in backup and merge concurrent event IDs; retain history in full portable exports and compatible imports. Full portable exports are plaintext.
- Add activity detail history and Database Health → History, including deleted records. Add explicit same-owner/category reimbursement suggestions with partial payment capacity and stale review protection.
- Separate pure history and reimbursement logic into activity-audit.js. Add unit and synchronization tests. Existing Dashboard and financial calculations unchanged.

# AXIS V7.7 — Statement history and financial explanations (candidate)

- Preserve statement verification history and recheck previous statement dates; surface transfer clearing pairs in Accounts.
- Duplicate ordinary classified cash activity as an unsaved new draft; no copied IDs, links or historical audit fields.
- Add historical budget comparison against current limits and essential cash coverage using explicit recorded spending purposes, with incomplete-coverage guards.
- Show selected-period realized/unrealized P/L changes, attributed income, separate fees and a visible residual in investment performance.
- Keep calculation helpers in finance/investment modules. Actual bank statements, private ledger and physical-device checks remain manual.

# AXIS V7.6 — Guarded conflict review and saved views (candidate)

- Add device-local encrypted named activity views (up to five), with save, restore and delete controls; not synced or backed up.
- Read-only sync conflict preview and explicit local/remote choice for ordinary cash records with paired classification metadata when hierarchy is unchanged. Reject stale review, incomplete choices, structural and concurrent trade conflicts. Require fresh encrypted checkpoint before applying.
- Add mocked GitHub conflict and stale review tests, persistent filter browser tests and Chromium offline vault reload test.
- Existing dashboard, database and GitHub-only hosting unchanged. Broader architectural cleanup, actual iPhone/private ledger checks and remaining advanced roadmap items are not claimed complete.

# AXIS V7.5 — Maturity release candidate

- Protection: coordinate queued vault writes/sync across updated tabs where Web Locks is supported, show local revision, pending local changes, backup preparation/verification and sync diagnostics. Preserve conflict safeguards.
- Financial accuracy: quarterly budget and income/expense split checks, wealth attribution residual and arithmetic, historical statement verification drift.
- Usability: session-only remembered activity filters and reset; account statement search guidance; reconciliation freshness.
- Intelligence: calendar-quarter budgets and wealth drivers, individual cash shortfall alerts even when combined liquidity is positive.
- Architecture: shared bounded cache and statement status in finance module; cached projection and account-specific forecast helper in cashflow module.
- Validation: extend regression and browser tests; no data schema, Dashboard, or hosting changes. Further granular conflict resolution, persistent saved views, broader refactoring and real-device/private-ledger verification remain outstanding.

# AXIS V7.0 — Local vault protection (candidate)

- Reject competing stale-tab writes using atomic IndexedDB comparison before save; no ledger format migration.
- Require fresh encrypted recovery point for reset and restore; block replacement if sync is connected or checkpoint fails.
- Stop automatic sync after unsuccessful local save; validate backup envelope before password derivation; clarify export feedback.
- Add desktop/mobile shared-storage stale-tab and forced recovery test. Existing clients must be updated before multi-tab editing.
- Dashboard, financial calculations, classifications and GitHub-only hosting unchanged.

# AXIS V5.1 — Interactive budget breakdown

- Use the Reports category palette and selectable donut/legend in classified budgets. One legend shows net spending, period limit and limit usage; selection reveals remaining/over-limit, reimbursements, subcategories and explicit actions.
- Preserve monthly limit editing, 365-day/YTD scaling, refund and zero-value categories; no financial data changes. Legacy budget editing retained.
- Increment visible release and cache versions.

# AXIS V5.0 — Unified category analysis

- Annual, quarterly and monthly trends for income and expenses, including category/subcategory, net totals, partial-period averages and CSV.
- Theme-consistent category palette; selectable donut segments and legend, amount/share readout and distinct explicit transaction action. Spending concentration uses the same interaction.
- Preserve expense reimbursement breakdown and savings earnings. No financial data, Dashboard or synchronization changes.

# AXIS V4.9 — Financial checklist and release clarity

- Remove Worth reviewing and sensitivity presets from Insights. Consolidate important items into the linked Financial checklist in Reconciliation; automatic checks and no-detected-issue items separated. No automatic changes.
- Remove account cash movements from Trends; retain the date- and owner-filtered report in advanced account settings with CSV export.
- Fix stale V4.1 status-strip label; all visible application release labels use AXIS_RELEASE and tests verify HTML/cache version consistency.
- Dashboard, financial ledger, schema and sync unchanged.

# AXIS V4.8 — Decision-oriented reports

- Quarterly or annual historical trends, exact calendar-quarter boundaries, preserved period CSV and partial-period flags.
- Travel instead of Everyday vs Travel: named trips, gross/reimbursements/net, date-range candidate selection and individually selected metadata assignments. Existing trip labels retained; no balance changes.
- Savings earnings in income trends; detailed expense category totals in expense trends.
- Compact period comparison, quarterly option, visual income/spending/savings and integrated tornado category changes. Advanced movements and household breakdown remain collapsible.
- Drivers replaces duplicate Wealth history; wealth attribution remains accessible and Dashboard unchanged.
- Fix date input overflow on mobile. No data migration, no new financial movements, no changes to sync.

# AXIS V4.7 — Compact financial insights

- Replace internal chart terminology with labeled color swatches in rolling and MTD views.
- Combine spending-change bars, dollar differences, recent/typical amounts and transaction links into compact tappable tornado rows; remaining categories expandable.
- One spending donut and one actionable legend showing category, dollars and percentage. No repeated progress bars or category lists.
- Unusual expense cards use horizontal swipe, arrows and keyboard navigation with all flagged expenses accessible, actual/typical values, reason and transaction detail.
- Presentation-only changes; Dashboard, calculations, records, storage and sync unchanged.

# AXIS V4.6 — Consistency and simplification (candidate)

- Shared YTD/Lifetime earnings and investment-growth calculation and labels in Dashboard (unchanged), Accounts, account details and Investments account summaries; short-term 1D/7D trading gains explicitly distinguished.
- Insights shows one period at a time: last 30 days, month-to-date or completed months. Preserve deep reports and navigation state; remove redundant comparison lines and duplicate wealth/risk Settings routes.
- Consolidate investment-income and fee detail into one panel; preserve all recorded income attribution and advanced tools.
- Scope personal-loan count to selected owner. Keep historical/closed account access and approved financial data, schema, Dashboard and sync unchanged.
- Whole-app route audit in AUDIT.md; regression and browser validation required before release.

# AXIS V4.2 — Personal insights (combined V4.2–V4.5 release candidate)

- Focused, Balanced and Detailed review sensitivity presets saved on the current device; cash shortfall and report discrepancy signals are never filtered. Balanced retains V4.1 defaults. Detailed lowers budget and change thresholds; Focused raises them and limits unusual expense signals to $100 or more. Full reports remain accessible.
- Explicit On/Off price preference with pending-save feedback; prevent a price refresh from starting while the preference is being persisted. Browser test now verifies the actual saved preference and manual refresh.
- Planning → Savings goals: single planning horizon selector (3, 6, 12 or 24 months), remaining funding and monthly amount per goal; completed goals grouped separately, missing links and overlapping linked accounts explicitly flagged. No target dates or automatic transfers are created.
- Investments → Performance: recorded income breakdown by type, source account and month for the existing selected period; CSV includes all recorded receipts in scope. Uses the performance report's attribution rules and checks totals against it. No additional financial transactions or forecast yields.
- Reports → Insights: compact completed-month review with income, net spending, savings rate, prior-month differences when sufficient recorded history exists, and direct links to activity, budget and period comparison. Current partial month remains in the existing progress panel. Repeated period/owner comparisons reuse bounded, date- and dataset-keyed cache entries; no new stored financial data.
- Keep strict CSP intact: browser test waits for visible persisted-setting confirmation instead of eval-based polling, which WebKit blocked. Quote mocking remains isolated; live provider behavior is not established by synthetic tests.
- No ledger, encrypted vault format, Dashboard, or synchronization changes. Candidate must pass regression and mobile browser checks before merging.

# AXIS V4.1 — Actionable financial intelligence

- Reports → Insights starts with a compact prioritized list of actionable observations, using existing cash forecasts, report consistency, budget limits, unusual spending and spending change calculations. Each links to its underlying review screen; no automated actions.
- Add month-to-date progress against the same number of completed days last month, with exact date ranges, income, net spending and savings comparisons. Withhold comparison when recorded coverage is insufficient. Keep all previous reports.
- Activity filter scope includes movement type; shortcuts preserve the owner and use the selected starting month for budget review. No financial schema, core engine, Dashboard or sync changes.

# AXIS V4.0 — Quick answers, advanced tools

- Activity list: filtered income, net spending and net balance at a glance, visible search, expandable date/account/category filters, and direct budget/insight shortcuts. Calendar, category map, advanced filters, bulk edits and transaction history preserved.
- Accounts: instant name/type/owner search, auto-expanded matching groups without changing group totals, statement reconciliation shortcut; existing group structure and growth calculation retained.
- Investments: price update and compact counter remain at the top, with permanent Asset prices, all assets/tools and trade links across all tabs. Quick account comparison marks unavailable history and carried-forward quotes; a compact coverage warning links to details. Existing account treemap and performance carousel remain.
- More: direct advanced portfolio, price, risk and net worth report entry; existing reports, planning, automation, data, backup and appearance tools retained. Dashboard, financial engine, vault, sync and schema unchanged.
- Fix prior browser test navigation to price settings by making the control reachable on every investment tab. Verify mock quote updates, filtering and navigation in regression tests.

# AXIS V3.0 RC5 — One-tap asset price refresh

- Put a compact Update prices control at the top of all Investments tabs. Save valid quotes automatically, no approval or scrolling. Counter shows actual new/replaced saved observations / all active asset symbols; progress indicates checked targets. Unchanged or unavailable quotes do not inflate the saved count. Startup automatic refresh retains its existing eligibility rules.
- Asset prices retains per-symbol results (saved, already recorded, unavailable or skipped), quote dates, previous prices, settings and manual entry. Keep refresh status across navigation. Preserve validated historical dates, cooldown, active-asset scope, concurrency checks, and encrypted synchronization. No financial schema or Dashboard changes.

# AXIS V3.0 RC4 — Interactive holdings selection

- Account holdings treemap/pie and compact legend share a toggleable selection, without navigating away. Explicit View investment assets button opens the existing account-scoped portfolio tools. Performance carousel and asset detail links remain unchanged. Preserve investment tabs and selection on Back/Forward; reset on fresh navigation. No financial data or Dashboard changes.

# AXIS V3.0 RC3 — Compact investment account holdings and performance cards

- Holdings keeps the existing allocation chart; compact clickable ticker and allocation percentage legend replaces detailed asset rows. Closed positions remain behind a fold.
- Performance tab shows horizontally swipeable active-asset cards with navigation arrows, allocation/gain/name sorting, lifetime trading P/L, open-position return, calendar-day flow-adjusted 1D/7D/30D trading gains, average cost, units, recorded-price date and 30-day price sparkline. Price freshness and missing-history qualifications are explicit. No changes to Dashboard, financial records, encryption or synchronization.

# AXIS V3.0 RC2 — Guided validation and recovery

- One read-only validation center for integrity, annual and owner splits, category reconciliation and budget arithmetic; optional private CSV.
- Verify encrypted backup without restoring or syncing; compare contents with active ledger and reject incorrect passwords.
- Add browser smoke workflow and tests for independent device edits and conflicting edits; real private ledger and iPhone checks remain outstanding.
- No Dashboard, financial engine, sync, vault format or schema changes.

# AXIS V3.0 RC1 — Consolidation and audit

- Fix ordinary Activity entry preference, open Insights and Review center by default, expose inherited owner scope on applicable planning/review views.
- Improve new charts with visible values, date-proportional time spacing, expandable exact endpoints and empty-series guards.
- Prevent incomplete target adjustment calculations; improve schedule matching boundary guards and index candidates.
- Add read-only report consistency diagnostics and flag discrepancies in Insights. Shared financial formulas and the Dashboard remain unchanged.
- Reuse bounded cached calculations and loan-ID sets; no data migration, sync, encryption, backup or schema changes.
- Release candidate pending private-ledger review and live mobile/desktop testing.

# AXIS V2.5 — Advanced review automation

- Review center consolidates existing budget, cash, duplicate, classification, unusual expense and recurrence signals. Past scheduled movements are compared with exact recorded amounts, account/direction and a three-day window; ambiguous and unmatched occurrences remain review-only. No autoposting, bank access or background notifications.

# AXIS V2.4 — Financial simulator

- Planning → Simulator: editable starting capital, monthly contributions, horizon and three constant-return scenarios, plus 90-day scheduled cash flow sensitivity. Actual ledger is read-only; assumptions are hypothetical, not predictions.

# AXIS V2.3 — Portfolio strategy & risk

- Investments → Risk & strategy: ticker concentration, effective positions, portfolio-wide target drift, uniform market shock and historical estimated period-end drawdown when valuation coverage is adequate. No trade execution or look-through data; no tax or fee modelling.

# AXIS V2.2.1 — Insights charts

- Add actual SVG comparisons and category-change bars, a spending concentration ring and unusual-amount comparison plots. Existing Insights numbers and drilldowns remain.

# AXIS V2.2 — Personal financial intelligence

- Reports → Insights: last 30 completed days against the preceding 90 days normalized to 30; suppress comparison when scope begins inside baseline or any baseline window has no activity. Owner filter follows existing report scope.
- Rank net category changes and positive spending concentration, link to underlying Activity filters; flag unusual gross expenses using at least five prior observations, twice median and $50 difference. These are review signals, not fraud or savings predictions.
- Local, read-only calculations with bounded existing report cache; no ledger, Dashboard, sync, encryption or schema changes.

# AXIS V2.1 — Everyday Activity UX

- Remember the explicitly chosen List or Calendar view on this device across reloads. Existing account/category drilldowns and filter behavior are unchanged.
- Add current-month, current-year and all-date shortcuts to the list, preserving other active filters.
- Start an activity from the selected calendar day with its date prefilled; existing classification, validation and save path remain intact.
- No Dashboard, ledger, encrypted vault, sync or migration changes.

# AXIS V2.0.3 — Write diagnostics and smaller first upload

- Explicit, confirmed write test creates and deletes a random non-financial file on the private default branch; never touches the financial vault. Reports cleanup failures.
- Include HTTP status, recognized GitHub error messages, request ID when exposed, and encrypted upload request size. Do not display arbitrary API response content or secrets.
- Newly created vaults use existing authenticated gzip format when supported; existing vaults are unchanged. All current devices should support format 2 (V2.0.1+).

# AXIS V2.0.2 — GitHub synchronization diagnostics

- Read-only connection test checks the private repository, default branch and vault presence; does not establish write access or publish data.
- Stage-specific progress and network errors; 180-second upload timeout; one retry for transient reads. Interrupted writes are checked against the exact encrypted envelope before one retry; conflicts and missing existing vaults remain blocked.
- Preserve non-secret connection settings after failure and avoid resetting the form unless sync succeeds. Credentials are not saved as drafts. Existing vault format and financial calculations unchanged.

# AXIS V2.0.1 — Lossless cloud compression

- Optional, explicit cloud sync upgrade: gzip serialized ledger before AES-GCM encryption, with authenticated format version. Read original and compressed formats; keep existing merge, validation, revision and SHA checks. Require compatible browsers and all devices updated before upgrade.
- Estimate original and compressed envelope sizes locally. No network access or changes when estimating. No automatic conversion on update; local encrypted vault and backups remain original format. Preserve every ledger field, historical record, account, schedule and classification.
- Tests cover gzip round-trip, authenticated encryption, legacy reading, corrupt data, explicit same-revision upgrade, old-format rollback detection, second-device adoption and subsequent compressed writes using mocked GitHub API. Live device migration still requires user verification.

# AXIS V2.0 — Audit and optimization foundation

- Reuse chronological transaction ordering and transfer subsets across read-only ledger calculations. Ledger order and financial formulas unchanged. Reuse a single loan-account set per classified breakdown; avoid redundant legacy category resolution in hierarchy mode.
- Bound shared report memoization to 32 entries per ledger state (least recently used). Reuse calendar month summaries across day selection; changed filters or a new ledger state invalidate results. Remove unused recurring-expense and calendar-agenda computations.
- Add opt-in, read-only integrity and storage diagnostics to Database health. Counts duplicate IDs, missing/orphan metadata, invalid classifications and references, ownership and invalid schedule references, future records, ledger clearing arithmetic and estimated encrypted sync envelope size. Warn at 85% of existing 25 MiB cap. This is not bank statement verification.
- No Dashboard layout or financial schema changes. Existing encryption, recovery and sync protocols retained. Full mobile browser, cross-device and source-layer consolidation remain audit follow-ups. Do not remove old page implementations without tracing their wrapper dependencies.

# AXIS V1.5.1 — Activity calendar

- Activity has List and Calendar views with shared account, owner, category, subcategory, movement type and advanced search filters. Calendar uses a single selected month; switching back to List retains the month and filters.
- Monthly grid shows actual daily income less net expenses, using existing Activity posting dates and earnings-source attribution. Matching reimbursements reduce expenses. Transfers, loan principal and investment trades do not count toward net income/expenses; matching movements remain in the daily transaction list. No price observations are included. Day cells show abbreviated amounts and record counts; the selected day displays exact income, net expenses and balance.
- Previous/next month and Today, selected-day transaction list with existing detail/edit workflow. Monthly totals reflect the same filters. No schema, transaction or Dashboard changes.

# AXIS V1.5 — Calendar and review automation

- Interactive monthly financial calendar with previous/next month, today, date selection, income/outflow/internal-transfer indicators, selected-day and upcoming agenda, one-time and recurring schedule entry. Scheduled dates are not proof of payment. Existing 30/60/90-day forecast remains separate.
- Settings → Reconciliation & automation: Balance, Statements, Suggestions, Alerts. Statement CSV matching uses signed USD and dates within three days, requires mutual uniqueness for a candidate, flags ambiguous or unmatched records, and exports review CSV. Local review only; excludes security trades.
- Classification suggestions for unresolved ordinary movements only; at least three earlier matching descriptions in the same account/direction with unanimous valid reviewed classification. Individual confirmation required; no automatic changes to approved classifications. Same-day potential duplicates grouped for manual review, never auto-deleted.
- In-app alerts for monthly budget usage, projected shortfalls, stale/missing valuations, unavailable schedules, upcoming seven days, and possible increases in recurring charges. No background push alerts or automatic ledger postings.
- No new ledger schema or changes to Dashboard, existing budgets, schedules, or stored records on update. Full browser and private-ledger behavior still require validation.

# AXIS V1.4 — Cash flow planning

- Goals & planning now has Cash flow, Savings goals and Projection tabs. Financial health links to the canonical recurring schedule tool.
- 30/60/90-day cash scenarios, calendar agenda, expected inflows/outflows, lowest cash and first shortfall; filter by owner or active cash account. Start with recorded cash through today. Only confirmed schedules from tomorrow are included; future unscheduled spending is not estimated. Cash-account transfers net to zero in combined scope; credit-card payments reduce cash on their scheduled date.
- Create, edit, pause, delete and skip a single planned occurrence. Monthly/yearly dates clamp to shorter months; weekly and two-week intervals supported. No automatic ledger postings. Suggest recurring income, expenses and card payments from repeated historical descriptions for manual confirmation.
- Optional `cashFlowSchedules` collection in the encrypted vault and encrypted backup; compatible with older ledgers without schedules. Sync merges separate schedule IDs and rejects competing changes to the same schedule. Transaction JSON export remains transaction-only. Update all clients before schedule edits. No existing financial transaction or Dashboard change.

# AXIS V1.3 — Investment intelligence

- Investments has Accounts, Performance and Allocation tabs; existing account and asset detail routes preserved. All investment accounts or a specific account, existing owner filter, YTD/30D/90D/365D/lifetime periods.
- Cash-inclusive investment performance bridge using opening value, external inflows, outflows, closing value and dollar growth. Cross-account transfers, in-kind movements, and separately distributed earnings are handled at the selected account boundary. Income and separate financial fees disclosed without adding them twice. The separately displayed Coinbase lending savings sleeve is excluded from investment scope.
- Estimated time-weighted return: linked monthly Modified Dietz with midpoint day weighting; not exact intraday TWR. XIRR period-equivalent and annualized measures when supported; conservative suppression for multiple sign changes or unsupported capital. Price-coverage warnings use recorded valuation observations; missing required valuation suppresses rates.
- Optional recorded asset price benchmark, excluding dividends; unavailable endpoint observations produce no comparison. No external benchmark service or synthetic quotes. Historical month-end/current allocation with cash and margin separation, existing treemap/pie preference, chart selection, and CSV export. Quote freshness considers recorded source timestamps when available.
- No financial schema change, no private data, no Dashboard changes. Returns and allocation are computed from the ledger without modifying transactions. Live iPhone performance and full private-ledger results remain to be validated.

# AXIS V1.2.1 — Budget periods and clearer financial health

- Monthly, rolling 365 calendar days (including today), and YTD budgets. Both longer periods use current monthly limits × 12; YTD is a full-year limit, not prorated. All edits apply to the original monthly limits. Spending is net of reimbursements; remaining applies only to limited categories. Date-filtered transaction drill-downs.
- Financial health: cash and accessible-type savings less credit card debt and overdrafts, separate other debt, cash runway, and average net cash flow over up to three completed months. Explicitly excludes investments, CDs, closed accounts and named credit-builder/restricted savings accounts from cash availability; other restrictions may not be known. Recurring expense candidates are collapsed, not confirmed bills. No automatic changes to balances, budgets, classifications or Dashboard.

# AXIS V1.2 — Financial intelligence and tool consolidation

- Monthly and annual income, net expenses, net savings and savings-rate history with explicit partial-period labels, owner filtering and CSV exports. Rates are not defined for nonpositive income.
- Period comparisons include savings-rate differences in percentage points, category spending changes and owner comparisons. Optional equal-elapsed-day comparison for partial periods (default on); totals are not annualized.
- Monthly and annual household wealth attribution splits investment income, support, explicit financial fees, external money, reconciliation, and remaining movements without double counting. Trade fees are included in trading/valuation change; unexplained residual is shown.
- Combine budget and financial health; separate savings goals from projections; consolidate statement comparison and verified balance entry. Use approved recurring-expense subcategories and distinguish trading P/L from asset growth.
- Retain all existing ledger, categories, ownership, investment calculations, Dashboard, vault identifiers and sync schema. No migration. V1.1 recovery and diagnostics included. Live browser and multi-device validation still required.

# AXIS V1.1 — Reliability (development candidate)

- Up to five encrypted, device-local recovery points. Automatic snapshot before the first edit or sync of each UTC day; manual snapshots and downloadable encrypted files.
- Sync diagnostics show last attempt, last successful sync and a credential-free result category.
- Existing restore guards and conflict protection remain intact. Recovery points are not off-device backups; export a copy separately. Restore remains blocked while connected to sync.
- Consolidate Settings into Reports & planning, Accounts & activity, Data & security, and Preferences. Reports uses Trends, Spending, Compare, and Wealth sections; preserve custom wealth date ranges and household attribution. Remove the legacy Dashboard copy and redundant Settings links to portfolio and price tools. Centralize price coverage on Asset prices with all-account and scoped views; retain per-account price badges. Collapse workspace reset controls. Existing routes remain accessible.
- No ledger schema or financial calculation change. Dashboard layout unchanged.
- Synthetic regression checks protect deposit-excluded investment returns, YTD labels, savings earnings and checkpoint retention. Live iPhone and multi-device sync verification still required.

# AXIS V1.0

Rebrand of Folio V10.13. Same financial engine, encryption, sync protocol, import format and growth calculations. New display name, icon and AXIS-specific static cache.

## Previous Folio releases

# V10.13 — Dashboard growth correction

- Restore savings earnings and investment profit instead of account balance change. Apply the selected YTD/lifetime period consistently.
- Checking and credit card groups and rows show balances only.
- Shorten YTD labels; retain all prior chart, account lifecycle, reconciliation and update improvements.
- Update version labels and worker cache version. No data migration.

# Folio changelog

## V10.12 — clean deployment and update fix
- Correct all visible version labels and bump asset/cache versions.
- Consolidate release documentation and identical icons.
- Check for updates on foreground/online and offer a reload after activation.
- Retain V10.11 behavior and unchanged vault, financial engine and sync.

---

# Folio V10.11 — Dashboard growth & account management

Application baseline: V10.10. Database baseline: `Folio_V7_Ownership_Corrected_2026-12-12.json` (unchanged; not bundled).

## Changes
- Dashboard distribution: tap either a chart segment or its legend to highlight both without leaving the Dashboard. Tap again or Clear selection to reset. Assets and liabilities have independent selections. Selected account, balance and share appear above the chart. Works in treemap and donut mode. Account and asset detail navigation elsewhere is unchanged.
- Holdings: use the same muted asset palette as Dashboard assets; a deterministic symbol-based color is shared by chart and legend, independent of rank. The palette is finite, so some symbols share a color. Custom expense/category colors are retained.
- Appearance → Dashboard growth period: Current year (YTD, default) or Lifetime. Applies simultaneously to net worth and all four Dashboard account groups and expanded account rows. YTD = current balance minus prior December 31 balance. Lifetime = current balance minus opening balance. Net worth uses the existing transfer-clearing treatment and owner scope. Coinbase lending is split out for displayed balances. Account group growth includes contributions/withdrawals and is not investment profit. Account detail and Accounts page retain their existing lifetime earnings/trading performance metrics. History chart range is independent.
- Appearance → Account visibility: optional hide zero-balance active accounts in Dashboard and Accounts lists; totals and growth do not change; archived and closed records remain accessible in Other accounts. Both preferences are local to each device.
- Manage account: Active, Archived, Closed. Existing archived accounts remain archived. Closing date is optional; nonzero closure requires confirmation. No automatic adjustment or deletion. Closed and archived use the existing inactive-account filtering. Historical activities and balances remain included in the ledger. Status and date are saved in existing account records.
- Last balance reconciliation: manually enter the statement date and signed balance, compared to the recorded account value on that date. Save only if matched to the cent. For Coinbase, verification refers to the entire stored account including the virtual lending view. A saved verification documents the balance at verification time; later edits can require re-verification. No financial transaction is created.
- Stale investment price: show last recorded valuation or trade price date for holdings and asset detail; flag no price or a price older than 7 calendar days. This is a recorded-price freshness indicator, not a live-market availability guarantee.

## Installation
1. Export an encrypted backup from the current application.
2. Extract the ZIP and replace the application files in the existing deployment/repository. No private JSON is included. Preserve the existing encrypted vault and sync settings.
3. Deploy, reopen online, and verify V10.11. The service worker cache and script query versions are bumped.
4. Select the preferred growth period and zero-balance setting in Appearance. No database reimport is needed.

## Tests performed
- `node tests/v111-growth-status.cjs <baseline.json>`: YTD and lifetime for all owners, Sebastian and Claudia; every display-account delta and transfer clearing; lifecycle and reconciliation round-trip; stable colors; price age boundary; unchanged original data.
- `python tests/v110-charts-browser.py <baseline.json>`: treemap/pie selection, holdings drilldown, account analysis and activity filters; 32 width/theme combinations; persistent chart preference and unchanged sample data.
- `python tests/v111-browser.py <baseline.json>`: synchronized Dashboard labels, unchanged balances, zero visibility, close warning/cancel, status transitions, balance reconciliation, stale indicators.
- `node tests/v107-baseline.cjs <baseline.json>`: all 11,464 records and valid ownership; 311 earnings attributions; ledger, metadata, export/reimport, repeated import.
- `node tests/v109-source.cjs <baseline.json>`: 41 lending rewards ($30.29), source filtering and unchanged postings.
- `node tests/reconciliation.cjs`: eight synthetic financial integrity tests.
- `node tests/v88-treemap.cjs`: geometry and proportions.
- `node tests/v106-vault-unit.cjs`: WebCrypto, session expiry and revoke using simulated IndexedDB/DOM.
- `node --check app.js`; compared finance.js, v7.js, vault.js, sync.js byte-for-byte against V10.10.

Local Chromium and Node tests, not live deployment, iPhone Safari, or real GitHub synchronization. Not a full rerun of every historical migration test. The input baseline was not modified. New lifecycle/reconciliation fields are only written when the user saves them. Advanced report charts that previously used a fixed chart format retain their original format.

---

# Folio V10.10 — Account layout and interactive chart preference

Based on V10.9. No database migration or reimport needed.

- Accounts: removed the prominent + Account block. Add account is now in Settings > Advanced account settings, also reachable from the small link at the bottom of Accounts.
- Holdings & performance: interactive treemap replaces the fixed donut. Select a holding to open its asset detail; the existing list, values and trading gains are preserved.
- Settings > Appearance > Chart style: Treemap (default) or Pie / donut. The preference is stored locally on each device. The switch applies to all existing interactive treemaps: Dashboard assets/liabilities, Activity category distribution, account income/expense analysis, and account holdings. Other chart types and legacy fixed graphs in advanced reports are unchanged.
- Both formats use the same selection callbacks, monetary weights, colors and accessible labels. Legends remain interactive, including for very small segments. Pie sectors support keyboard activation.
- The dashboard default layout, top navigation, financial calculations, encryption and synchronization remain unchanged. The only optional Dashboard visual change is its distribution chart format.

## Installation
Back up the existing encrypted vault, extract this archive into the existing application repository, deploy and reopen online. Confirm V10.10. Do not reimport the working database unless needed for recovery.

## Tests
- `node tests/v107-baseline.cjs <baseline.json>`: verified 11,464 transactions, 42 accounts, all ownership, earnings metadata, full export/reimport, repeat import, unchanged ledger.
- `node tests/v109-source.cjs <baseline.json>`: 41 lending rewards ($30.29), correct source attribution and unchanged postings.
- `node tests/v88-treemap.cjs`: area and layout geometry.
- `python tests/v110-charts-browser.py <baseline.json>`: advanced account entry, both chart modes, chart and legend selection, real pointer hit tests, keyboard interaction, four widths and four themes per mode, preference read/write using a localStorage test double, unchanged synthetic ledger. Browser tests use Chromium, not actual iPhone Safari. Live deployment and synchronization not tested.

The archive contains code and tests only, not personal financial data.

---

# Folio V10.9 — Quiet header and earnings-source views

Based on Folio V10.8, using the confirmed `Folio_V7_Ownership_Corrected_2026-12-12.json` as the test baseline. No dataset is included in this archive.

## Changes

- Fixed header: Back | + Activity | FOLIO. | + Earnings | Forward. The title is centered using symmetrical grid columns, even at 320px. Both actions use small, muted, unfilled text with 44px-high touch targets and a subtle hover/focus state. They open the same existing forms.
- Activity labels and account filters now use the effective earnings source for attributed investment earnings. This includes lending, interest, dividends and staking. Account income analysis uses the same matching logic as Activity drill-down. Non-earnings continue to use their original account rules. Actual posting destinations remain unchanged in transaction details and ledger computations.
- Lending rewards are distinct from Crypto earnings. Stablecoin vault yield calculations and actual account balances remain unchanged.
- Updated application and service-worker cache version to 10.9.

## Verification

- `node tests/v109-source.cjs <baseline>`: 41 Coinbase Lending rewards totaling $30.29, correct account labels and filters, no Crypto lending income, source attribution for all 311 earnings, unchanged data and posting destinations.
- `node tests/v107-baseline.cjs <baseline>`: import, 11,464 records, all owners, financial ledger, export/reimport, duplicate import protection.
- `node tests/v103-account-analysis.cjs <baseline>`: 200 account/date/type scopes; exact analysis and Activity drill-down parity.
- `python tests/v109-quick-actions.py <baseline>`: 24 width/theme combinations; centered title, button bounds, navigation and form opening.
- `python tests/v107-activity-browser.py <baseline>`: activity entry, owner, metadata, reimbursement linking, earnings routing.

Tests ran locally in Node and Chromium; real iPhone Safari and live synchronization were not tested. Ledger, Dashboard content, storage and sync modules are unchanged.

## Install

Make an encrypted backup. Extract this archive into the existing application repository, replacing the corresponding app files. Deploy to the same URL/origin. Close and reopen Folio online to obtain the new service-worker cache. Verify the version indicator shows V10.9. No database reimport is required.

---

# Folio V10.8 — Top navigation quick actions

Based on V10.7 Activity and Ownership. The official ownership-corrected JSON database remains unchanged and is not included in this archive.

- Moved the general Add action from the page heading to the fixed top navigation row.
- Added two distinct shortcuts: **+ Activity** opens the general entry form; **+ Earnings** opens the existing earnings event form (interest, dividends, staking and lending).
- Back and forward remain next to each other on the left; the two shortcuts are on the right. At widths of 350px or less, the wordmark is hidden to preserve space.
- With no accounts yet, either shortcut opens account setup first. Existing save, ownership, classification, earnings, vault, sync and dashboard content logic remain unchanged.
- Bumped the asset and service worker cache version to 10.8.

## Upgrade
Back up the existing vault, replace the deployed root-level app files with those in this archive, keep the existing site origin and reload online. No database reimport or reset is needed. Tests and release notes need not be deployed. Close/reopen the installed PWA if the prior version is cached.

## Verification
- Navigation unit test passed (updated expected cache and Add label).
- V10.7 mobile activity regression test passed using the official baseline category registry.
- V10.8 Chromium test passed at 320, 350, 375, 390, 430 and 1000 px in four themes, including both shortcut destinations, back/forward, removal of the old Add button, no overflow and no saved data changes.
- Actual iPhone Safari and live deployment/sync were not tested.

---

# Folio V10.7 — Activity entry & reconciled database compatibility

**Source:** Folio V10.6 Asset Earnings and Daily Unlock. **Working data baseline:** `Folio_V7_Ownership_Corrected_2026-12-12.json` (the database export version is independent of the application version). The financial JSON is not included in this app archive.

## Upgrade
1. Finish syncing and export an encrypted backup from the current app. Keep the confirmed working JSON separately and private.
2. Replace the existing deployed app files with the corresponding root-level files in this archive. Keep the same website origin/path to retain IndexedDB, encrypted vault, and sync settings. Do not upload any personal financial JSON to the web repository. `tests/`, this file, and `README.md` are developer documentation/test files, not needed on the deployed web root.
3. Reload online; the service-worker cache is bumped to V10.7. Close and reopen the installed PWA if needed. Unlock normally if the existing 24-hour trusted session has expired.
4. If the ownership-corrected baseline is already imported, do not import it again just to upgrade. No reset is required. If using a new empty vault, import the confirmed JSON via the normal import preview. A different or locally edited vault retains existing import conflict safeguards; do not force a replacement.
5. Check account balances and try a small real entry only when ready; an activity save can be undone using the existing undo action.

## Activity workflow
- Required ordinary activity fields: type, category, subcategory, posting date, account, positive amount magnitude, description. Categories come from the loaded registry; one-option subcategories are automatically selected. Expense display and cash direction still use the existing ledger.
- Owner is shown from the chosen account. New/edited accounts require Sebastian or Claudia; newly created loan accounts inherit the bank account owner. A loan-origin repayment uses the receiving bank account for activity ownership.
- Expense spending purpose defaults to the normalized category rules, can be edited, and is marked Not applicable for other movements. Optional activity details are collapsed: beneficiary, frequency, project, location, life stage, reimbursable. Blank new values are omitted when not already present.
- Reimbursements default to money in, select the expense category and optional detail, and can link a recent original expense. The chooser shows up to 100 matching recent expenses, prioritizing an existing link. A new link is validated against category and date, and inherits the original expense subcategory.
- Income / Investments / Interest, Dividends, Staking or Lending routes new entries to the dedicated earnings form. Cash, in-kind receipt and reinvestment retain existing linked-event accounting; each generates income once. Historical automatic attribution now recognizes separate Staking and Lending labels, including the reviewed Coinbase corrections. Promotional rewards are ordinary Cashback & Bonuses income, not investment earnings.
- The existing transaction, purchase funding and loan workflows remain. Loan repayment reversals still require reconciliation using the existing tools rather than a new reversal wizard. Existing historical linked earnings events remain protected.

## Verification performed
Using the confirmed ownership-corrected baseline:
- `node tests/reconciliation.cjs /private/path/to/baseline.json` — 14 passes; full import/export and repeat-import, monthly and annual wealth reconciliation.
- `node tests/v107-baseline.cjs /private/path/to/baseline.json` — 11,464 transactions, all metadata and accounts retained; no ledger change on startup; all 311 earnings attributions preserved (92 interest, 42 dividends, 136 staking, 41 lending); full export/reimport and repeated import.
- `python tests/v107-activity-browser.py /private/path/to/baseline.json` — Chromium mobile viewport, synthetic entries using actual baseline category registry; tested expense, owner, spending purpose, optional metadata, linked refund, and staking routing.
- `python tests/v106-browser.py /private/path/to/baseline.json` — mobile Chromium test of staking reinvestment, linked editing, asset detail, deletion and undo.
- `node tests/v106-vault-unit.cjs` — existing 24-hour non-sliding trusted unlock, WebCrypto, lock/revocation and password opt-out in simulated IndexedDB/DOM.

Actual iPhone Safari, live GitHub synchronization and deployment were not tested. The Dashboard implementation was not changed; existing vault and synchronization scripts are byte-identical to V10.6. No baseline JSON or live vault was changed. Older historical tests may expect older snapshot data and are not claimed to have passed with this baseline.
