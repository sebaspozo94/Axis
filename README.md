> Edit screen factories in src/screens and shared wiring in src/shell/application.js. Run `node tools/build.cjs` to update app.js, index.html, components.js, ledger.js, finance.js and vault.js together.

> Development on refactor/axis-v1 targets AXIS V1.0.0. Edit the reporting and storage sources in src/, regenerate finance.js and vault.js with `node tools/build.cjs`, then run `node tools/build.cjs --check`. See ARCHITECTURE.md and TEST_PLAN.md. V89 remains the stable app.

# AXIS V89.0

[Open AXIS](https://sebaspozo94.github.io/Axis/) · [Independent review](REVIEW.md) · [New chat handoff](PROJECT_HANDOFF.md) · [Development and release guide](AGENTS.md)

AXIS is a personal finance app for tracking a household’s accounts, spending, savings and investments. It runs in the browser and saves records in an encrypted vault on your device. GitHub Pages serves the application code.

Touch controls suppress double-tap zoom while retaining pinch-to-zoom, scrolling and chart gestures.

## Mobile design in V89

The Dashboard shows the change beside net worth. Drag the chart slider to inspect an earlier balance and use the periods below the chart to change the range. Activity groups its three selectors above the tabs. In Holdings → Compare, dots beside tickers match the selected chart style. The selected theme still controls accent colors.

## Find a tool

Use **Settings → Find a setting** to look up tools by name or topic, including chart style, prices, bulk edits and backups. Planning groups spending, financial security, goals and reports. Cash flow remembers the selected tab during the session. A link to a specific payment opens its calendar day.

## Activity and dashboard

**+ Activity** puts **Quick entry** below the transaction types. Search inside the account or category picker. Open **Repeat & favorites** for previous entries, saved templates and recent choices.

On **Activity**, Type, Category and Subcategory stay above Calendar, List and Charts. Select **All** to broaden a selection. Open **Filters** for dates, search and account options.

Dashboard alerts follow **Monthly budget**. If you hide the budget, alerts follow **Net worth**.

## Find shares and crypto units

Open **Investments → Holdings**. Cards show units and the unit price together. Expand **Price, cost basis & earnings** once to see those details on every card. In Compare, **Asset / Units** shows the quantity under each ticker. Quantities display up to six decimals. Calculations keep full precision. Daily dollars show trading gains after flows. Daily percentage compares the unit price with the previous comparable mark. **Compare → Columns** controls units, unit price, weight, average cost, daily gain, total return and earnings. Value stays visible. Column choices stay on this device. Select one account for its position or all accounts for the combined quantity within the selected scope. Historical cards use the selected date. Cash and lending balances are excluded from unit labels.

## Quick entry for earnings

Open **+ Earnings → Quick entry** on a new payment. Enter the gross USD amount and describe the payment. Tap **Fill draft** or press Enter. Review the date, account, asset, receiving method and units before choosing **Save earnings**.

- “$15 VTI dividend at Fidelity transfer to Chase” prepares a dividend and a linked transfer.
- “$10 VTI dividend at Fidelity transfer half to Chase” leaves $5 in the source account. You can also specify “transfer $4 to Chase”.
- Staking needs a dollar value. An amount in tokens alone leaves the draft unfilled.
- “Yesterday $5 ATOM staking at Coinbase reinvest 0.25 units” records the reward value and units in the draft.
- “$12.50 interest at Openbank” prepares a cash receipt.
- “$3 lending at Coinbase reinvest” selects reinvestment in the lending product.

Cash is the default. Include “reinvest” or “transfer to” for other methods. Use the names in your accounts list. Select any unresolved account, product, asset or destination manually. Add fees, tax withholding or partial transfers in **Additional details** for dividends and staking. No payment is recorded by **Fill draft**.

## Faster entry and statement review

- **+ Activity → Transfer** lets you reverse the two selected accounts. Quick entry also recognizes “Transfer $100 from Checking to Savings”. Dividend and staking descriptions open an editable earnings draft. Longer lists offer search for accounts, category paths and assets.
- **+ Activity → Quick entry** accepts short descriptions such as “$45 groceries at Walmart using Chase”. Check the account, category, amount and date before saving. Tap **Fill draft** or press Enter. If the account is ambiguous, choose it manually. Amount fields accept plain numbers. **Pin with amount** keeps an editable amount with an encrypted favorite on this device.
- **Photos, PDF and CSV** use local parsing. Choose a source or review the account suggested by the institution or last four digits. CSV mappings are saved encrypted on the device. Corrected classifications in saved activity inform future suggestions. Choose **Review**, **Duplicates** or **Ready** to narrow the list. Expand a checked ready row to edit it. Review linked entries and uncertain rows before posting.
- **Check balances** compares opening cash plus statement movement with closing cash. It includes unselected rows and uses the original lines for grouped entries. Enter signed balances and check pending activity separately. Buy and sell amounts are net cash including fees. Confirm the ticker, units, account and fees. Enter conversions separately.

## Financial calendar

Under **Planning → Cash flow → Calendar**, turn on **Show estimates** to see the next 365 days of inferred recurring payments and expected dividends and staking. Hollow dots mark days with estimates. Tap a day or expand **Expected this month** for details. The cash account filter applies to both schedules and estimates. Choose all accounts to include investment income across the selected owner’s holdings.

The monthly summary covers scheduled inflows, outflows and net cash. Blue marks transfers and gold marks recorded earnings. Estimated amounts are separate.

Use **Recurring → Suggested payments → Review & schedule** to create an editable schedule. **Forecast** starts with saved schedules only. **Include estimates** previews suggested payments and gross dividends and staking for eligible cash accounts. Reinvested rewards can overstate spendable cash in this preview. Estimates never post activity or update balances, schedules, scenarios or available-to-spend calculations.

## Investment income and cash planning

- **Investments → Income → Expected** estimates future dividends and staking from at least three regular payment dates on active holdings. Review possible missed payments, expected versus received amounts, the last 90 days of staking and the forecast for active holdings. See **Performance → Contributions → Last 12 months** for deposits, withdrawals and purchases. The yield estimate uses the full recorded token balance, including unstaked units. **Planning → Investment strategy → Allocation → Rebalance** can use recorded cash in a preview.
- **Settings → Database health → Checks → Data quality review** links possible issues to the appropriate activity, account or price screen. Review split reimbursements, credit arrangements and settlement timing before making corrections.
- **Planning → Cash flow** suggests recurring payments and highlights changes of at least 10% and $1 from the prior median. Save only the schedules you want to include. A planned investment purchase forecasts a cash outflow. It creates no trade.
- **Forecast → Daily balances** shows scheduled events, projected closing balances, the low point and the first shortfall. Expand **Every day** for dates without payments. The optional preview labels estimated events.

## Choose a chart style

Go to **Settings → Appearance → Chart style** and choose **Treemap** or **Pie / donut**. This single preference applies to distribution and allocation charts on this device, including Dashboard, Activity, Accounts, Investments, Budget, Insights, category reports and Travel. Saved Activity views use the current setting.

Changing styles preserves the underlying amounts. In spending breakdowns, only positive categories occupy chart space. Refunds still reduce the net total.

## Explore Activity in Charts

Open **Activity → Charts** beside Calendar and List. Choose **Week**, **Month**, **Year**, **All**, or **Custom** for an inclusive date range. Weeks run Monday through Sunday. The arrows move one period at a time. List shares the same dates, account, owner, search and classification filters.

Group activity by **Type**, **Category**, or **Subcategory**.

- **Category** lets you select a type or **All**.
- **Subcategory** lets you select both a type and a category. Each defaults to **All**. For example, choose **Expense** and **Home** to compare Rent and Utilities. Change Category to **All** to compare every expense subcategory.

The menus show choices within your dates and Activity filters. Changing Type keeps your category if it still applies. Otherwise Category returns to **All**. Chart selections stay in place as you move through dates, including periods without matches. Saved views remember these choices on this device.

Select a slice, tile or legend row to see its amount and percentage. **View categories** and **View subcategories** set the menus for you. Use **View records** to inspect matching entries. The level tabs take you back to a broader view.

**Gross activity** adds the absolute dollar amounts of the matching records. A transfer counts once in the selected period. Reimbursements stay in Other Movement. Future entries and price observations are excluded. Each legend entry shows its parent group so similarly named categories stay distinct. For net spending or the day balance, use List or Calendar.

## Compare gains with and without dividends and staking

Open an investment account, choose **History → Gain / loss**, and expand **Trading history**. For one holding, go to **Investments → Holdings → Details → History → Gain / loss**.

- **Total** shows both curves on one scale. The solid line includes dividends and staking rewards. The dashed line excludes both. The labels follow the recorded payouts. When both types occur, the readout shows their separate amounts.
- Drag the slider or use its arrow keys to see both amounts and their difference on the selected date. **7D, 30D, 90D, 1Y and All** change the visible range. Each point includes earlier cumulative gains and dividends.
- **Realized** shows the result of sales. **Unrealized** shows the gain or loss on remaining shares. Neither includes dividends or staking rewards.

Account trading history uses gains after trade fees and adds the dividends and staking earned by that account. The asset chart includes other attributed asset earnings in both lines. Cash and reinvested payouts count once on their income date. Payouts without an asset symbol count at account level only. Check **Earnings history** before recording a missing payment with **+ Earnings → Dividend**.

**Lifetime gain/loss** and **Total return on purchases (%)** include attributed dividends and staking automatically. The former device switch has been removed. The ranking divides lifetime gains by purchases including fees and reinvestments. It does not adjust for different holding periods. The percentage is unavailable when assets have moved across the selected account boundary.

## Rename or move a category

Go to **Settings → Categories & rules** and choose **Expense** or **Income**. Tap **Edit** beside a category, or expand **Subcategories** and tap **Edit** beside a subcategory.

- Change **Name** to rename it in place.
- Pick a **Parent group** to move a subcategory. Choose **Top level** to promote it to a category and name its first subcategory. Existing activities move there. If the previous parent loses its last subcategory, AXIS supplies a replacement.
- To make a category a subcategory, choose another category as its parent. AXIS has two levels. This combines the original subcategories into one, so move any you want to keep separate first. The monthly limits combine under the destination. Moving a single subcategory leaves existing category budgets in place.
- **Review changes** shows the destination, activity and reimbursement counts and budget effects. Save to apply, or cancel to leave the ledger untouched. **Undo structural change** is available before another save or sync. Financial operations and investment earnings are protected. A move stays within Income or Expense.

Matching templates and saved Activity views on the editing device follow the change. These preferences stay on that device. Check saved shortcuts on other devices after syncing. Category-wide filters and rules stay with the parent when moving just one subcategory.

## Last activity edit

An edited activity keeps one **Last edit** comparison. The next edit replaces it. Activities with no edits, deleted activities and automated price snapshots keep no change log. See **Settings → Database health → History** for a list of edited activities. An older classification-only record can retain its last classification change until a full edit replaces it.

AXIS compacts existing logs when you unlock the updated app. The next normal sync carries the change to your connected vault. Old edit logs cannot be reconstructed from the compacted ledger. Previously saved backups and recovery points stay as they were.

## Record an investment purchase

Choose **+ Activity → Other → Buy**, then the investment account and trade date. In **Asset**, select a current holding or **+ Add new asset** and enter its symbol. Holdings in that account come first, followed by other active holdings for the same owner. A new symbol becomes a holding when you save the purchase.

- **Total paid** is the default for a new buy. Enter the amount that left the account, shares or units bought, and any fee already included in the total. AXIS calculates the price per unit from the remaining trade value. For example, a $100 debit including a $0.37 fee buys $99.63 of shares. The total debit and cost basis are both $100.
- **Price per share** accepts an execution price, shares or units, and a separate fee. Use this when the broker provides the exact price. Edits and repeats open with the saved price. All three methods show **Cash out** before saving.
- **Find units** uses the execution price and total debit, including fees. On a sale, **Calculate** lets you derive units, price or net proceeds from the other two fields.

Choose an account to narrow recent categories and transfer suggestions. Type a description and tap a matching suggestion to apply it. **Save and add another** retains the account, activity type and date for your next entry.

Leave **Funding account** blank when using existing brokerage cash or when you already recorded the transfer. Choosing another account creates a separate same-day transfer for the full debit. An existing transfer remains independent if you edit the trade later.

## Payments, repeat entries and duplicates

**OnePay Credit Builder Loan.** Check which account actually shows the new debit. Enter it once. No separate loan setup is needed for either path.

- **Debit on the Credit Builder balance itself.** If you already record these as single-account principal payments, open a previous **Loans / Repayment Made** entry in Activity and tap **Repeat**. Check the account, date and amount, then save. You can also use **+ Activity → Other → Credit Builder → Pay from Credit Builder balance**. This option requires an active Credit Builder account with a previous principal debit. It reduces that account and recorded net worth, leaving your bank and spending totals unchanged. A payment cannot overdraw the recorded balance.
- **Debit on your bank account.** Choose **Paid from my bank instead** in the repeat form or use **+ Activity → Other → Credit Builder**. Select the account charged and enter only the amount taken from it. For example, if a $25 installment includes $24 from locked proceeds and $1 from your bank, record $1. AXIS transfers the contribution into restricted savings and excludes it from available cash. The first entry can create that account with a zero balance. Record any earlier contributions separately, once. When OnePay actually returns the money, select **Credit Builder savings returned** and select the receiving bank account. Both movements leave income, expenses and total net worth unchanged.

The bank contribution path tracks refundable savings on a net basis. It does not show gross loan principal or locked proceeds. If you already track both sides in full, keep using those accounts to avoid double counting. The OnePay Builder Card is a different product. See [OnePay’s description of its Credit Builder Loan](https://www.onepay.com/help-center/articles/about-onepay-credit-builder-loan?from=products).

**Ordinary loans.** Choose **+ Activity → Other → Loan payment**. For a loan already in progress before your ledger began, use **Add existing loan with balance**. Enter the outstanding principal immediately before the first recorded payment. Opening balances affect your full history. Use **Money borrowed** or **Money lent** for new loans with actual proceeds. Record principal separately from fees and interest. Review the account, sign and amount before confirming.

**Repeat an entry.** In the Activity calendar, tap **Repeat** beside the specific entry you want. You can also open its details in Activity and choose **Repeat as new activity**. Alternatively, select Expense, Income or Other under **+ Activity** and expand **Repeat & favorites → Repeat previous activity** to search within that type. A copy starts with today’s date. Check the amount, direction, assets and posting dates. For a previous bank repayment with no linked loan, select the loan explicitly or supply its existing principal. It gets new IDs only when saved. Reimbursements leave the original purchase unlinked. Review funding separately for purchases. Supported linked earnings open as a new complete event. Historical events that cannot be recreated safely, price updates, unavailable accounts and unsupported classifications require manual review.

**Resolve a false alarm.** Open **Planning → Financial health → Possible duplicates** or **Financial checklist & reconciliation → Suggestions**. Compare each record with your statement. If every entry in a group is real, choose **Mark all as legitimate**. To reverse it, open **Marked legitimate** and choose **Reopen review**. AXIS stores a marker in the encrypted ledger and syncs it with your other changes. The transactions and totals stay intact. An edit or another matching record can reopen the warning. Statement and import checks still run independently.

## Shortcuts, layouts and navigation

**Quick access** sits under the Dashboard title. Open a tool in one tap. On a phone, swipe the row or use the arrow to see up to five shortcuts, three at a time. A wider screen shows all available shortcuts. Opening a shortcut never posts a transaction or refreshes prices automatically.

- Select the pencil at the end of the row to edit shortcuts. Choose **Pinned** to keep a tool first, use the up arrow to reorder pins or choose **Hidden** to exclude a tool. Use **Automatic** to return it to suggestions. A full row of pins leaves no room for suggestions.
- **Suggest frequently used tools** is on by default. The first suggestions are starter links. From the next Monday, recent usage and the number of steps saved influence suggestions. The order stays fixed during the week. Disabled investment tools are omitted. Switch suggestions off to use pins alone.
- Turn off **Show Quick Access** to hide the row. Reopen it through **Settings → Customize Dashboard → Quick access settings**. Hiding the row or turning off suggestions stops new counts. **Clear history** removes counts and keeps pins. The encrypted device record holds only shortcut choices and per-tool weekly counts for the current week and up to four prior weeks. It never enters the ledger, backups or sync. Each device learns separately.
- Choose **Standard** or **Compact** in **Settings → Customize Dashboard**. Standard keeps the full chart. Compact shortens the chart and reduces spacing. Both keep date inspection, range selection, balances, alerts and the existing order of dashboard sections.
- Use **Back** and **Forward** to return to a selected card, chart date, filter or expanded section during the current unlocked session. Use the arrow keys, Home or End on a card track. Calendar navigation respects date boundaries. Keyboard users can skip to the page content.

## Financial safeguards

- **Sync** keeps household changes alongside independent edits on another device. Conflicting member changes require review.
- **Cash flow** uses the same brokerage schedules in the forecast, calendar and manager. Open All accessible cash accounts to find schedules with a missing or restricted source. Choose a replacement explicitly when editing one.
- **Payments to check** keeps an expense reserved when the only amount match has a different description. Check the transaction. If the payment was made, use **Skip this occurrence** to remove only that planned reserve. Checklist confirmations stay on this device.
- **Trends and Activity** use the receiving owner’s posting date for incoming cash transfers. Across a combined range a transfer counts once and leaves savings unchanged. Investment **All** includes earlier attributed payouts sent to another account.
- **Import** flags close same-merchant amounts within the batch as well as saved matches. Check posting status before including a canceled or pending row.

Existing vaults need no reimport. The [review](REVIEW.md) explains the examples, changes and alternatives.

## Household and accounts

Set up household creates a private USD workspace. Choose individual or household, provide member names, then choose starter categories and a navigation preference. Household mode adds Joint. Returning users can manage members in Settings → Manage household. Member IDs remain stable through renames. Adding a member does not grant another device access.

Use Account features when adding an account or editing its identity. Apply a preset or customize cash, investments, staking, lending and interest. Review cash availability separately. Restricted cash stays in net worth. For legacy accounts, historical classifications and posting IDs remain in place.

## Independent lending products

From account details, add a lending product, then open Investments → Holdings → Lending. Manage lending products appears below all lending cards. On-demand products contribute to potential liquidity. Locked or unknown products stay outside that estimate. Lend and Withdraw use the account’s cash. Balance products are marked by total USD value. Share and token products use quantities and a USD unit price. Rates and advertised APYs are independent. Use Product details → Edit product to update withdrawal access, provider, advertised rate and default reward method. The underlying asset and valuation method stay fixed to preserve historical units. Updates record observations and never initiate transactions outside AXIS.

Record separately paid rewards as cash, reinvestment in the original product or a purchase of an asset recorded in that account. Do not enter changes already reflected in a valuation as separate rewards. Product growth includes value changes and recorded rewards. Cash left over from partial reinvestment remains with the account. Use encrypted backups for complete recovery and full-history JSON for portable product records. The legacy Coinbase workflow remains available.


Use **Import…** in the New activity header for screenshots, PDFs and CSVs. Portfolio cards show current value, daily gain and lifetime gain. Expand **Price, cost basis & earnings** for income YTD and price comparisons. The chart date slider supports touch and keyboard navigation.

## Finding your way

### Investments

Choose the owner under **Privacy and owner**, then select an account or **All accounts**. Overview, Performance and Income share **1D, 7D, 30D, 90D, YTD, 1Y and All**. Expand **Dates** to select a calendar month, quarter, year or an inclusive custom range through today. AXIS remembers the rolling preset on the device. Historical dates stay in the current session. Dashboard and Accounts keep their own periods.

- **Overview** shows the ending balance, net growth, today's trading result, value history, account summaries and the market, lending and cash mix. Deposits can increase the balance without increasing growth. A star marks an estimate and a dash indicates an unavailable result.
- **Holdings** shows current positions. Choose Market, Lending, Cash or All holdings. Switch between **Cards** and **Compare**. Both use the same sorting and selection. Scroll across the table on a phone. Historical allocation keeps a separate date selector and export.
- **Performance** shows results for all investments, one account or one market asset, including closed positions. Net growth includes income and lending after fees. Trading only excludes separately posted income and account fees and removes lending. The measure and dollar or percentage selection apply to the graph and account comparison. **Compare periods** compares two additional windows ending on the selected date.
- **Income** includes all passive income by default. Choose **Investments only** or **Savings only** and select an individual source account, including a HYSA. Use **Received** for receipts, **Expected** for projections and **Analysis** for account and asset totals, reinvested share and yield. Current-year estimates extrapolate receipts recorded to date. Effective yield has its own observation window.
- **Planning → Investment strategy** groups targets, rebalancing and asset groups under Allocation. Diversification covers concentration, institutions, lending providers and fund overlap. Risk includes historical drawdown, monthly volatility and a hypothetical stress test. Targets and exposures use current holdings.

**Performance calculations.** The solid line includes dividends and staking. The dashed line removes credited dividends and staking rewards while keeping the same holdings and invested capital. Identical curves share one line on Performance. Trading only has a single series. The period starts at the previous closing balance. Gains exclude net external flows. For an asset, purchases including fees are inflows, sales net of fees and attributed payouts are outflows. Transfers across the selected accounts use recorded market prices. Performance shows change during the period. Account and asset detail histories still show cumulative gains.

A currency on a cash interest receipt does not create a market position. For example, USDC interest remains in Income and account growth. A separately traded USDC position has its own asset history. USDC Lending stays under Lending.

The percentage view links monthly Modified Dietz estimates. Money-weighted returns use dated cash flows. **Compare with** uses saved prices for a reference symbol, excluding payouts. When the reference covers only part of the period, AXIS shows the shared dates and recalculates your return over those dates. In dollar view, the comparison gets a separate percentage chart. A trade price can substitute for a missing close. Matching percentage charts use a dotted overlay. A recent opening quote may carry forward for up to seven days. Longer gaps are left blank. Two distinct observations are required. No market data is downloaded by this control. Best and worst performers use dollar gains. Drawdown measures the largest peak-to-trough decline in sampled flow-adjusted returns and may miss intervening lows. Monthly volatility needs at least two complete funded months and is not annualized. Check price coverage before interpreting estimates.

Planning opens with four groups above the Financial briefing. Spending & budget contains Budget and Cash flow. Financial security contains Financial health and the checklist. Goals & projections opens Savings goals or Independence. Reports & review opens Reports or the last completed month directly. The dashboard budget always covers the household. Dashboard runway uses average net expenses. Financial health also shows coverage based on essentials when classifications are complete. The forecast history combines cash postings from both parts of Coinbase. Potential liquidity excludes archived and closed lending.

## Shared calculations and display

AXIS reuses results in memory for the same ledger revision, date, owner and reporting scope. Different historical periods use their own inputs. The cache is bounded and can rebuild results after navigation. Editing records, restoring backups or changing the reporting date refreshes the affected views. Existing vaults require no migration.

A goal linked to either part of Coinbase follows the full brokerage balance, including investments and USDC Lending. Only eligible cash can be reserved for spending. Goals linked to the same brokerage share funds. Negative cash warnings use the combined cash balance. Statement checks still compare individual posting records. Archiving or closing the brokerage removes its settlement account from normal entry and spending forecasts while retaining its history.

Budget percentages show extra precision around 90% and 100%. Unit price changes retain sub-cent precision. Dates on investment cards and the financial briefing use abbreviated month names. Carousels size to the active card, and entry forms place Save after the fields to avoid covering them.

## Consistency across screens

Planning and Investment Risk use positive market positions by ticker. The 40% alert names the largest ticker. Valuation coverage uses the observation date, with lending rates reviewed under Lending. Editing a reinvested reward retains the linked event and the original estimated share status when unchanged.

Financial Health and forecasts include active, eligible Coinbase cash once. A restriction on the brokerage or its settlement record excludes that cash. Check Cash availability for planning under Edit account identity. Lending and market holdings are excluded from spending capacity.

Activity filters show a combined Coinbase account. Advanced filters expose individual components. Screenshot, PDF and CSV imports default to settlement cash for Coinbase. Enable Show brokerage components for transfers to select individual records.

Household budget warnings start at 90% including exactly 100%. Only spending over the limit is overspending. Month-end projections are labeled separately. YTD compares year-to-date spending with annual limits.

## Workspace and navigation

The header keeps the owner filter next to the page title on Dashboard and Accounts. For Activity and Investments, use Privacy and owner. Selected treemap tiles have an outline while neighboring values stay legible. Budget, chart history and the dashboard use the same selection colors. Account and transaction records, backups and sync settings carry over.

Planning → Find advanced tools searches account, data, price and backup tools. Financial health compares up to three completed months using the current eligible cash accounts. Cash after card debt and overdrafts is distinct from spending capacity after scheduled obligations and reserves. Emergency coverage uses the same monthly spending baseline for every month. Missing classifications or nonpositive denominators can prevent a ratio. Select a spending warning to enter assumptions or review schedules and shortfalls.

## Budget and reporting

The monthly budget compares usage with elapsed calendar days. The vertical marker shows today. Expand At risk by month end for categories still within their limits but projected to exceed them. Dashboard categories keep spending and limit visible. Amber marks 90% through 100% used. Red marks overspending and shows the excess below the amounts.

- Coinbase includes matching settlement cash even without lending history. Account history starts before the first transaction for All. Financial fees posted to settlement cash reduce brokerage growth. Reconcile the stored investment balance and settlement cash separately.
- Budget shows remaining dollars per day including today across limited categories and highlights the largest projected overrun. Future bills and cash availability are separate. Review the category before adjusting spending.
- Monthly review shows the effects of income and net spending on savings for comparable months. Figures reflect recorded household activity.
- Hidden dashboard sections build on demand. Checking through payday and crypto analysis load when expanded. The budget trend is reused within one ledger snapshot. Carousel tracks support Home, End and arrow keys.
- Existing vaults need no reimport. The release preserves posting IDs and the manual and 6 PM Chicago sync schedule.

## Automatic price updates

In **Investments**, tap the price counter beside refresh to open **Asset prices**. Keep **Save daily prices automatically** on. If you already saved a Twelve Data key under **Historical prices**, AXIS reuses it. Otherwise open **Historical prices → Set up Twelve Data** and save your key once on this device.

- Finnhub gets the first request for stocks, ETFs and funds. If it cannot return a usable quote, AXIS tries the latest available Twelve Data daily close from the past week. The recorded price keeps its market date. **Refresh results** identifies the source. Availability depends on the symbol and provider plan.
- Once a day, while AXIS is open, unlocked and online, the app looks for missing daily prices through yesterday. It checks the periods you held each asset, including positions later sold. It uses Twelve Data for securities and Coinbase Exchange for crypto. Lending is excluded. The app saves only returned observations and keeps existing prices. No cash or share quantities change.
- Requests run in batches. Reopen AXIS to resume unfinished work. The daily fill count is separate from the refresh counter. You can still preview and save a specific date range under **Historical prices**. Stock prices are unadjusted, so check recorded quantities after a split.

## Coinbase

**+ Earnings → Lending** lists active accounts with lending. Choose a product only if the account has several. **Receive as cash** credits that account. **Reinvest in lending** moves the credit into the original lending balance. **Receive as asset** uses the full credit to buy an asset already recorded in this account. Enter the units received so AXIS can calculate the price. Share and token products use the actual quantity. Coinbase vault shares can be estimated from a saved rate. Income belongs to the lending source in all three cases.

### Cash, reinvestment and transfers

In **+ Earnings**, select Dividend or Staking, then the account, gross amount, asset and date. Choose **Cash** to leave the payment in settlement cash, **Reinvest** to acquire more units of the earning asset or **Transfer** to record an internal transfer to another active cash account. **Use last method** offers the previous choice for this account and asset. Reinvested account interest compounds in place.

Open **Additional details** to enter a partial amount, a withdrawal and arrival date for transfers, withholding, fees or a description. Deductions are recorded as separate linked expenses. Check their categories, especially with custom category trees. If your statement shows a net payment, recover the gross amount before entering deductions. A blank portion uses the full amount after deductions. The rest stays in cash.

For example, a $12.50 dividend with $1.50 withheld, a $0.25 fee and an $8.25 transfer leaves $2.50 in brokerage cash. The asset receives one $12.50 dividend. The preview values reinvested units at their acquisition cost. Editing or deleting a linked payment affects all its records. AXIS only records these movements and never sends money or places orders.

New Activity lists Coinbase once. Income, expenses and bank transfers use settlement cash. Buys, sells and asset transfers use the trading account. Choose USDC Lending for lending transfers. Coinbase opens with one brokerage summary. View transactions includes all three components. History shows the combined balance and the gain or loss since the start of the selected period, excluding net contributions. Below History swipe through Crypto and Cash, plus USDC Lending when present. In Investments → Portfolio, Market shows traded positions with weights based on their market value. Yield shows USDC lending with net deposits, estimated monthly, YTD and lifetime earnings, recorded rewards, historical APY when available and a cumulative earnings chart. All includes positive brokerage cash and lending. Expand Combined growth for a YTD breakdown. Performance includes brokerage cash and treats lending deposits and withdrawals as transfers. Market risk and allocation targets exclude lending. Income retains recorded lending rewards.

Cash is available inside the brokerage. New lending rewards can use the brokerage directly when no legacy cash account exists. To consolidate management of an older cash record, choose Accounts → Coinbase → Cash → Cash reconciliation → Merge Coinbase cash. Confirm the balance and record count. Cash then belongs to one managed account. Its posting ID and previous nickname remain available for matching activity. The same action is available through Manage accounts → Merge. Other investment merges remain restricted.

Open Coinbase in Accounts for the combined investment balance, portfolio allocation, Lend, Withdraw, Register rewards and Update balance. Cash, crypto and USDC lending remain separate posting destinations for reconciliation. Lending stays outside emergency cash, spending and daily trading gains. Cash availability follows account preferences. In Portfolio select All to include positive cash. Compare advertised APY at a balance update with historical APY when verified data supports it. Estimated shares do not refresh valuation age. The latest observed USDC value assumes dollar parity.

Existing classified vaults group a matching Coinbase Cash account by owner automatically. A portable export may identify the matching cash account through classification_metadata.coinbase29. No reimport is needed for a current vault. A transactions export cannot replace an encrypted backup.

## Changes through V27.3

- Dashboard flags cash shortfalls, unresolved payments and stale prices. Check Cash flow for unmatched scheduled expenses due within the last 30 days. Confirm or skip an occurrence only after checking the account.
- Trading totals include positions closed during the period. With a current stock or ETF price, daily trading P/L uses the previous saved price across weekends and other gaps. The asset card shows the comparison date for longer gaps. Daily comparisons accept a prior stock quote up to five calendar days old. Weekly comparisons accept a saved price on the cutoff seven days ago or up to five days earlier. Price coverage lists exceptions, earlier dates and price tools. Compare accounts identifies missing prices and marks partial account and combined results with an asterisk. A dash indicates insufficient capital, no comparable observations or a missing valuation needed to calculate the return. Income follows the selected source account.
- Screenshot batch edits apply to matching transaction types. Review flagged rows individually before import.
- On a new device choose **Restore encrypted backup** or **Connect existing vault** if you already have data. Set a local password and follow the recovery or connection steps. Device trust is optional.

## Getting started

Open AXIS online the first time. On iPhone, you can use Safari’s **Add to Home Screen** option. If you already use AXIS, open your usual installation and unlock your vault. A different browser or installation may have separate storage. If your records are missing, check the browser and vault before creating or restoring anything.

For a new household, create a vault, keep the password somewhere safe, and add accounts under **Settings**. Record opening balances and check them against statements. Use **+ Activity** for income, expenses and other movements. Use **+ Earnings** for interest, dividends, staking or lending rewards.

## Finding your information

| Screen | What to check |
| --- | --- |
| Dashboard | Net worth, account balances, budget use and financial summary cards |
| Activity | Filter the calendar or list by account and category. Select a day to see its transactions. |
| Accounts | Review balances, earnings, transfers and reconciliation by account. |
| Investments | Update prices, inspect holdings, sort asset cards and review performance. |
| Planning | Review the budget, financial health, cash flow, goals and reports. |
| Settings | Manage accounts, categories and activity, check database health, exchange data, sync or recover a vault. |

**Calendar dots** show daily income minus expenses plus reimbursements. Green means positive, red means negative and gray means activity netted to zero. Larger dots mark larger absolute amounts relative to the filtered month. Transfers can appear in the list without changing the day’s spending balance.

**Investments** use recorded prices. Check quote dates and missing prices before interpreting returns. Deposits and withdrawals affect balances separately from investment gains. Coinbase Cash, Crypto and Lending have distinct roles. A lending withdrawal to Cash and a subsequent transfer to a bank are two movements. Record each once.

## Navigating AXIS

Swipe horizontally or use the arrows to move through cards. Activity and the financial calendar in Cash Flow use the same month controls. Tap the month to jump to another date. Scheduled dots reflect planned net movements, including future dates. Manage schedules lists the next occurrences first for the chosen account. Skip next affects just the displayed date. Gold marks recorded investment income. Swipe the monthly review to compare completed months.

Under **Financial health → Monthly cash flow**, choose a month to inspect income, net expenses and savings. In **Cash flow → Scenario**, tap the daily cash chart or use the arrow keys to compare the scheduled plan with the simulated balance. The comparison starts on the selected scenario date. Savings goals and the independence projection stay together.

To change account order, open **Settings → Manage accounts → Manage → Account order**. Select new positions and save once. Account groups stay together and linked lending follows its parent. Allocation maps remain weighted by value.

## Planning and returns

- Open **Settings → Customize Dashboard** to reorder or hide sections on this device. Expand **Financial summary cards** to choose individual cards. Net worth stays visible. Restore the default layout at any time.
- **Available to spend** uses one household calculation across Dashboard, Financial health and the all-account Forecast. Choose 30, 60 or 90 days. AXIS subtracts overdrafts, card debt, confirmed outgoing payments, the emergency reserve and additional savings commitments from accessible cash. Scheduled card transfers count toward existing debt only once. Future income is excluded. Unavailable accounts block the forecast estimate only when a payment is scheduled within the selected window. Review missing assumptions and projected account shortfalls before relying on the estimate. Adjustments last for this session.
- **Checking through payday** is a separate account estimate under the Dashboard calculation. It includes bills through payday and excludes future income and unscheduled card debt.
- **Forecast** defaults to confirmed schedules. **Recurring** manages saved schedules and suggestions. **Scenario** lets you preview a one-time expense, additional monthly outflow, evenly spread expenses or paused income. The scenario buffer affects only the preview.
- Dashboard shows the selected range, net worth change and percentage. YTD starts at the previous December 31 close and All starts before the first recorded day. Percentage is unavailable for a zero or negative opening balance.
- **Holdings → Allocation history** has its own date range, opening and closing account values and snapshot selector. The range also controls the CSV. Performance has an independent period.
- **Reports → Insights → Past months** supports swiping the month header, review cards and observations separately. Budget review applies today's household limits to the chosen month.
- **Reports → Travel** uses the chart preference for positive net spending by trip. Refunds remain in totals. **Compare** lets you swap periods and inspect changes.
- **Planning → Reports → Trends** opens on the current month. Choose Month, Quarter or Year, use the arrows or jump to a date. The selected dates and owner drive all four totals, category details, cash movements and the selected-period CSV. Tap a total to chart that measure. Tap a bar to change periods. Custom accepts exact dates or All time, with monthly bars. An asterisk marks a partial period and a dash keeps the place of a rate without positive income. Partial comparisons use matching days when possible. Expand Period details for Activity, history and CSV files. Category history follows the income or expense measure and is separate from the selected-period breakdown. **Financial checklist & reconciliation** handles statements and reimbursements. Monthly review tracks manual tasks for a completed month.
- **Activity → Filters → Saved views** stores up to five named filters on this device. Open **Budget → Spending breakdown** for individual category cards.
- Tap the AXIS status dot for the color key. Find portfolio clearing under **Settings → Vault & backups → Security → Reset workspace**.
- **Performance** and **Income** follow the shared Dates control. Current periods run through today. Select previous periods for history.
- **Planning → Investment strategy → Allocation → Allocation targets** shows one row per asset in the selected account. The bar shows the actual weight and the marker shows the target. The gap is actual minus target in percentage points. Tap a row for its estimated adjustment, **Edit** or **Remove**. Tap **+ Set** on an unassigned holding or **+ Set target** to pick an asset from the account. Use **+ Enter another ticker** for a planned holding. Cash and lending products are excluded. Adjustments require current prices, a positive invested balance and targets totaling 100% across all holdings, including explicit zeros. Saved portfolio weights can be copied into an empty account plan.
- **Performance → Advanced** contains detailed history, market data and CSV export. It compares estimated time-weighted performance with the return on your dated cash flows. Returns exclude empty days before initial funding and after a full withdrawal. An unavailable rate appears as a dash. Older quotes can distort results.
- **Savings, HYSA and CD account details** estimate effective APY from interest and daily opening balances over the last three complete months. Interest before the first recorded opening balance or an overdraft makes the savings estimate unavailable. **Lending → Earnings breakdown** includes vault growth and recorded rewards through the last observed valuation. Each estimate compounds the average daily earnings rate for 365 days and requires at least 30 funded days. These estimates describe historical records only.
- **Planning → Investment strategy → Diversification → Fund overlap** compares matching tickers across accounts in the selected owner scope. It sums the smaller of the two invested weights per ticker. Cash is excluded. Comparing the securities inside different ETFs requires their underlying holdings, which can be entered in the manual comparison.

## Importing activity from screenshots, PDF and CSV

1. Choose **+ Activity → Import screenshot, PDF or CSV**. Select an account and set the screenshot date or statement end date. AXIS uses it for relative dates and omitted years.
2. Choose up to ten screenshots or one PDF or CSV. The [image reader](OCR-LICENSES.txt) and [PDF.js 5.6.205](PDF-LICENSE.txt) load locally on demand. Connect for first use. Use English and USD with US or ISO dates.
   - PDF supports up to 30 unlocked pages and 25 MB. Use lines with a date, description and dollar amount. Scanned pages can use OCR. Check signs, totals and missing rows on every page, especially multi-column layouts.
   - CSV supports up to 2 MB with a header row, Date, Description and signed Amount or separate Debit and Credit columns. Reverse the sign before selecting a file if purchases have positive amounts. Explicit transaction types and separate debit and credit columns take precedence. Split documents above 300 recognized rows.
3. **Review matches** compares each item with all accounts from seven days before through seven days after. Equal amounts can match across different labels or directions. Close amounts within both 2% of the smaller amount and $2 require a matching normalized merchant. Transfer dates include both postings. The same batch also checks later entries for equal amounts or the same normalized merchant within $2 and 2% of the smaller amount. Leave possible repeats unchecked to skip them. To keep a separate transaction, select it and confirm the override. Check all selected rows, including any hidden by a filter.
4. Review suggestions from the same account’s history. AXIS also checks CSV category labels and common description clues against your existing category tree. Conflicting history leaves the category open. Under **Edit & classify**, you can copy a category to selected rows with the same description and type that still need a category. For transfers, choose the other account. Enter trades and conversions through the investment tools.
5. Tap **Remove** on a draft or check several and tap **Remove selected**. When filtered, only visible checked rows are removed. **Undo** restores the last removal in its original order, including edits. Repeat to restore earlier removals before leaving this import. Saved activity stays unchanged.
6. Review possible duplicates and confirm up to 100 selected rows. **Import & export** can undo the most recent unchanged import.

### Matching related rows

Choose **Add another statement** to review multiple accounts together. **Suggested pairs** offers unique matches for equal amounts, including card payments, transfers within seven days, same-day reinvestments and matching merchant refunds within 60 days. Group the rows only after checking both entries. **Undo grouping** restores the drafts. Confirm each grouped warning and any duplicate override. Linked refunds keep the purchase and reimbursement as separate entries. Matched transfers create one transfer with both dates.

### Dividends and staking rewards

Open **Edit & classify** to compare the source line and correct the type, earning account, asset, date and USD value. AXIS recognizes labels such as “Dividend received” and “Staking income”. You can also choose **Dividend** or **Staking reward** manually. The asset must be recorded in the account by the payment date.

Choose **Cash** to keep the payment or **Transfer to account** to add a linked transfer. For **Reinvested or paid in units**, enter the units received. AXIS records one earnings event with its linked purchase, just like **+ Earnings**. Leave any separate reinvestment purchase in the statement unchecked. Earnings require individual confirmation before saving.

CSV can use Run Date or Timestamp, Action or Transaction Type, Symbol or Asset, and Quantity or Quantity Transacted. Check the date as printed in the file, especially for UTC timestamps. Confirm the total USD payout separately from token quantities and per-unit prices. Rows without a usable amount may be skipped. Use **Add missing row** for missing payments.

Original files and raw recognition text stay in memory. Only confirmed transaction fields enter the ledger.

## Reconciling a statement

Under **Planning → Financial checklist & reconciliation → Reconcile**, choose the account and compare its signed closing balance. Select a CSV to start matching, or paste rows and choose **Find matches**. Use date, description and amount columns, with YYYY-MM-DD dates and signed USD amounts.

Matching uses the posting date for the selected account and the original description for split purchases. Review missing entries and conflicting matches first. AXIS compares signed amounts within three days and groups unique matches with identical dates and descriptions separately. A single unmatched amount that fits the balance difference is a clue. Check the statement before importing or changing any entry. Only a matching balance can be recorded as verified.

## Protecting your records

- Export an encrypted backup before a large import, bulk edit or device change. Keep a copy outside the browser and verify it in Recovery. You need the vault password. Transaction exports can contain readable financial data and cannot replace a vault backup.
- Optional sync uses a separate **private** GitHub repository. Leave its configured branch and encrypted file intact. Keep passwords, tokens, backups and financial records out of this public repository.
- Automatic sync is attempted at **6 PM Chicago time** when the app is visible, unlocked, connected and idle. If you miss it, use **Sync now**. Sync before switching devices and review conflicts before replacing anything.
- After the first online load, the installed app can use cached files offline. Sync, external prices and uncached reader files require a connection. Clearing site data can remove the local vault.

## Running the app from main

The root of `main` contains the complete static site. GitHub Pages publishes from **main → / (root)**. No build step, secondary application branch or generated distribution folder is required. For local use, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [localhost](http://127.0.0.1:8000/). Use synthetic records for testing.
