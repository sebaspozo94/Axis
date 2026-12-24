# AXIS independent review · V48.0

**Reviewed December 24, 2026** · [V47.2 on main, 6245fa6](https://github.com/sebaspozo94/Axis/tree/6245fa68c0bd18ca9e9a8f3f2ef9410c9ad42b75) · [Implementation tests](tests/v48.cjs) · [User guide](README.md)

The most consequential defect was a successful sync that could leave a household and its accounts using different names for the same member. The second was an overstated spending estimate when a different purchase happened to equal a scheduled bill. Neither required an error message to occur.

I compared the current source with the user guide, maintenance instructions and project handoff. I traced each finding from a synthetic record through the relevant calculation and user workflow. I used the current main snapshot only. The seven initial regression cases each failed on that snapshot. The expanded suite covers ten cases, plus browser checks for editing a schedule, reviewing an import and confirming a payment. All examples below use invented data.

## Findings and implementation

### 1. High priority · Household changes could disappear during sync

**Problem.** Device A renamed a member from Alex to River. Device B changed the monthly plan. The three-way merge applied the account rename but inherited the household settings from the remote device. Reversing the devices could change the outcome. Two conflicting household edits could also appear to merge successfully.

**Objective.** Preserve a member’s identity and apply independent changes in either order. Stop when the two versions disagree about that identity.

**Implemented.** [sync.js](sync.js) now includes `household40` in `mergePlan`. A change on one side survives an unrelated change on the other. Incompatible household edits or a merged account whose linked member has a conflicting name stop the automatic merge. Existing records without a household remain valid. The storage and encryption formats are unchanged.

**Alternative.** Merge members individually by ID. That could accept more edits automatically, but would need additional rules for simultaneous renames, removals, Joint membership and ownership metadata. Treating the household as one unit is easier to verify.

### 2. High priority · A same-amount purchase could release a bill reserve

**Problem.** A $90 grocery purchase on the due date of a $90 power bill was enough to remove the bill from reserves. With $1,000 opening cash, no other obligations and zero additional reserves, AXIS could show $910 available while $90 was still due.

**Objective.** Avoid overstating available cash while keeping legitimate matches reviewable.

**Implemented.** In [app.js](app.js), `axis25ScheduleReview` retains the unique match for inspection. For expenses, `overdue27` keeps the reserve when the normalized descriptions disagree or the schedule has no usable label. The example leaves $820 available. A matching description releases the reserve. Transfers retain their account and destination rules. No entry is posted automatically.

**Trade-off and alternative.** A bank may describe a real payment differently. Check the recorded transaction under **Cash flow → Payments to check**. If it paid the bill, use **Skip this occurrence** to release only that reserve. Confirming a match on one device remains a local review note. A future alternative is a shared, explicitly confirmed payment link. That would change the sync and backup contract.

### 3. High priority · A schedule could affect cash and vanish from the calendar

**Problem.** A $61 expense on a legacy Coinbase parent reduced projected cash, but the financial calendar and schedule manager looked for the settlement ID. Object identity checks also hid some missing-account schedules after remapping. Editing an unavailable account could select the first eligible bank.

**Objective.** Let users find and correct every scheduled outflow without moving a posting to a different account.

**Implemented.** `planningSchedules34`, `scopedSchedules48` and `project27` supply the same schedules to the forecast, calendar and manager. Edits reopen the stored schedule by ID. A missing source requires an explicit replacement. Restricted cash schedules due within the selected window trigger review. Paused, skipped and out-of-window occurrences do not block the estimate. All accounts shows unresolved schedules, while a selected account excludes unrelated ones.

**Alternative.** Rewrite every legacy schedule to use the settlement ID. That would change existing records and make historical intent harder to reconstruct. The reporting lookup avoids a migration.

### 4. Medium priority · Lifetime investment growth could omit the first payout

**Problem.** The All range used the sender’s date even when the brokerage received funds on a different day. A dividend paid into a bank before the first broker posting could fall outside the range. In the fixture, $11 of attributed income disappeared.

**Objective.** Start history at the first relevant event and keep deposits separate from profit.

**Implemented.** `axis13Range` uses the brokerage’s own transfer posting and the existing earnings attribution logic. The $80 deposit contributes $80 of capital and zero gain. The $11 dividend contributes $11 of net growth and zero trading gain. The chart endpoint and reported gain agree. Fixed windows skip the all-history start scan.

**Alternative.** Start every investment account at the first household transaction. That would add unrelated empty months and obscure when the account was actually funded.

### 5. Medium priority · Trends and Activity disagreed about transfers

**Problem.** A transfer sent January 31 and received February 1 could leave the recipient’s Trends view empty even though their cash changed. The sender’s date could also appear in the recipient’s Activity list.

**Objective.** Match cash movement, chart periods, Activity filters, dates and owner scope without treating a transfer as income.

**Implemented.** `postingDays48` and `activityPosting48` use the applicable posting days. A transfer appears in each affected reporting period, once when both legs fall in a single period or custom range. In the combined Activity list the send date takes precedence when both dates qualify. The receiving owner sees the receipt date. Net savings remain unchanged. The Activity filter now separates date, account, owner and classification checks into named functions.

**Alternative.** Display two independent rows for every transfer. That would require special handling for row counts, selection, edits, deletion and exports.

### 6. Medium priority · Import warnings depended on where a match was found

**Problem.** A $100 purchase followed by a $101 entry from the same merchant seven days later triggered a warning against saved activity but could pass within one file. At the edge of the percentage threshold, $50 followed by $51.01 could warn against a saved entry while the reverse order did not. A CSV status of “Canceled” could also slip through the spelling check.

**Objective.** Apply predictable review rules before a user can import a possible repeat or unposted payment.

**Implemented.** `duplicates20` indexes earlier drafts by amount and normalized merchant. Equal amounts still warn across accounts and directions. For both saved records and the current batch, near amounts must be within seven days, $2 and 2% of the smaller amount. The comparison uses integer cents in either order. The warning shows the earlier row’s actual amount. `unposted48` and `flagged27` keep recognized canceled, pending, processing, declined, voided or reversed entries out of automatic selection. The user can review and explicitly include a legitimate entry.

**Alternative.** Drop matches automatically. That could lose genuine repeat purchases. Explicit review keeps the user in control.

## Verification and limits

Run `node tests/v48.cjs` for the focused suite. [AGENTS.md](AGENTS.md) lists the full regression and browser commands. [Browser checks](tests/browser-smoke.cjs) use disposable vaults and mocked external services. [Release checks](tests/release.cjs) compare the HTML, application version and offline asset list.

This review concerns application behavior. It cannot establish whether an existing household experienced these issues. No real ledger, private sync repository, bank or broker was accessed. The changes do not reconstruct past edits, rewrite classifications, import transactions or change the sync schedule. A payment description is still a matching clue, and investment returns still depend on recorded prices.

## Maintenance judgment

The largest ongoing maintenance risk is the amount of reporting, entry and rendering logic concentrated in [app.js](app.js). The calendar bug showed how a separate account lookup could diverge from a correct forecast. This release consolidates that lookup and separates the Activity predicates. For future changes, move one tested calculation at a time into a small independent module, starting with posting dates. A full rewrite would make it harder to verify existing vaults and historical calculations.
