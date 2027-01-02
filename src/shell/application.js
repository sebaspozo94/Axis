(function(){
'use strict';
const axis80Formats=new Map();function axis80Format(options){const key=JSON.stringify(options);if(!axis80Formats.has(key))axis80Formats.set(key,new Intl.NumberFormat('en-US',options));return axis80Formats.get(key);}
const R=window.React,h=R.createElement, $=(tag,props,...children)=>h(tag,props,...children.flat(Infinity)), n=v=>Number(v)||0, usd=v=>axis80Format({style:'currency',currency:'USD',maximumFractionDigits:2}).format(n(v)), pct=v=>`${n(v).toFixed(1)}%`, id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2), date=()=>new Date().toLocaleDateString('en-CA'), iso=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}, month=()=>iso().slice(0,7), daysAgo=k=>{let d=new Date();d.setDate(d.getDate()-k);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const colors=['#28664f','#397d60','#558b71','#6e9b83','#3d7183','#538b98','#657e64','#7b8c96'],types=['Checking','Savings','HYSA','Brokerage','Crypto','401(k)','HSA','Credit card','Loan','Other','Cash','CD','IRA','Roth IRA','FSA','Real estate','Vehicle','Mortgage','Line of credit'],debt=t=>['Credit card','Loan','Mortgage','Line of credit'].includes(t),symbols=['VTI','SPMO','VXUS','JEPI','SPHY'];

const DEFAULT_CATEGORIES=[{"name": "Housing", "color": "#6366f1", "kind": "expense"}, {"name": "Utilities", "color": "#0ea5e9", "kind": "expense"}, {"name": "Groceries", "color": "#22c55e", "kind": "expense"}, {"name": "Dining", "color": "#f97316", "kind": "expense"}, {"name": "Transportation", "color": "#eab308", "kind": "expense"}, {"name": "Shopping", "color": "#ec4899", "kind": "expense"}, {"name": "Household", "color": "#14b8a6", "kind": "expense"}, {"name": "Healthcare", "color": "#ef4444", "kind": "expense"}, {"name": "Entertainment", "color": "#8b5cf6", "kind": "expense"}, {"name": "Subscriptions", "color": "#06b6d4", "kind": "expense"}, {"name": "Education & Career", "color": "#a16207", "kind": "expense"}, {"name": "Travel", "color": "#2563eb", "kind": "expense"}, {"name": "Gifts & Family", "color": "#f43f5e", "kind": "expense"}, {"name": "Taxes & Fees", "color": "#64748b", "kind": "expense"}, {"name": "Other", "color": "#a8a29e", "kind": "expense"}, {"name": "Employment", "color": "#22c55e", "kind": "income"}, {"name": "Additional work", "color": "#16a34a", "kind": "income"}, {"name": "Scholarships", "color": "#0d9488", "kind": "income"}, {"name": "Interest", "color": "#0ea5e9", "kind": "income"}, {"name": "Dividends", "color": "#6366f1", "kind": "income"}, {"name": "Rewards", "color": "#eab308", "kind": "income"}, {"name": "Gifts received", "color": "#ec4899", "kind": "income"}, {"name": "Other income", "color": "#a8a29e", "kind": "income"}, {"name": "Unmatched transfer inflow", "color": "#94a3b8", "kind": "review"}, {"name": "Unmatched transfer outflow", "color": "#94a3b8", "kind": "review"}, {"name": "Investment cash inflow - review", "color": "#64748b", "kind": "review"}, {"name": "Investment cash outflow - review", "color": "#64748b", "kind": "review"}, {"name": "Refund / reimbursement - review", "color": "#a855f7", "kind": "review"}];
const sourceCategory={"Housing": "Housing", "Home Insurance": "Housing", "Home Additional": "Household", "Transit": "Transportation", "Parking": "Transportation", "Gas": "Transportation", "Vehicle": "Transportation", "Care": "Healthcare", "Medical": "Healthcare", "Lifestyle": "Entertainment", "LifeStyle": "Entertainment", "Dinning out": "Dining", "Coffee": "Dining", "Subscriptions": "Subscriptions", "Education": "Education & Career", "Taxes": "Taxes & Fees", "Fees": "Taxes & Fees", "Miscellaneous": "Other"};
const RECON_CATEGORIES=[{"name": "Groceries reimbursement", "kind": "income", "color": "#14b8a6"}, {"name": "Care", "kind": "income", "color": "#14b8a6"}, {"name": "Housing reimbursement", "kind": "income", "color": "#14b8a6"}, {"name": "Travel reimbursement", "kind": "income", "color": "#14b8a6"}, {"name": "Tax reimbursement", "kind": "income", "color": "#14b8a6"}, {"name": "General reimbursement", "kind": "income", "color": "#14b8a6"}, {"name": "Lifestyle", "kind": "expense", "color": "#8b5cf6"}, {"name": "Deposit of own money", "kind": "review", "color": "#94a3b8"}, {"name": "Account verification", "kind": "review", "color": "#94a3b8"}, {"name": "Loan repayment received - original loan unlinked", "kind": "review", "color": "#94a3b8"}, {"name": "Loan repayment made - original loan unlinked", "kind": "review", "color": "#94a3b8"}, {"name": "Household transfer - counterpart pending", "kind": "review", "color": "#94a3b8"}];
const MIGRATION_CATEGORIES=[{"name":"Housing","kind":"expense","color":"#6486b8"},{"name":"Utilities & Communications","kind":"expense","color":"#659aab"},{"name":"Groceries & Household Supplies","kind":"expense","color":"#6aab85"},{"name":"Dining & Social","kind":"expense","color":"#d5a35a"},{"name":"Transportation","kind":"expense","color":"#8c98b8"},{"name":"Home & Furniture","kind":"expense","color":"#a38c73"},{"name":"Personal Shopping & Care","kind":"expense","color":"#ba83ac"},{"name":"Health & Fitness","kind":"expense","color":"#cd797c"},{"name":"Travel","kind":"expense","color":"#719daf"},{"name":"Education & Career","kind":"expense","color":"#8a83bd"},{"name":"Entertainment & Hobbies","kind":"expense","color":"#c28e64"},{"name":"Subscriptions & Software","kind":"expense","color":"#8999b0"},{"name":"Gifts & Family Support","kind":"expense","color":"#b69b77"},{"name":"Taxes & Financial Fees","kind":"expense","color":"#86938f"},{"name":"Other & Unclassified","kind":"expense","color":"#929292"},{"name":"Employment","kind":"income","color":"#299e77"},{"name":"Secondary Employment","kind":"income","color":"#299e77"},{"name":"Scholarships & Grants","kind":"income","color":"#299e77"},{"name":"Gifts & Family Support received","kind":"income","color":"#299e77"},{"name":"Interest","kind":"income","color":"#299e77"},{"name":"Dividends","kind":"income","color":"#299e77"},{"name":"Investment Rewards","kind":"income","color":"#299e77"},{"name":"Cashback & Rewards","kind":"income","color":"#299e77"},{"name":"Other Income","kind":"income","color":"#299e77"},{"name":"Refund / reimbursement · Housing","kind":"income","color":"#6486b8"},{"name":"Refund / reimbursement · Utilities & Communications","kind":"income","color":"#659aab"},{"name":"Refund / reimbursement · Groceries & Household Supplies","kind":"income","color":"#6aab85"},{"name":"Refund / reimbursement · Dining & Social","kind":"income","color":"#d5a35a"},{"name":"Refund / reimbursement · Transportation","kind":"income","color":"#8c98b8"},{"name":"Refund / reimbursement · Home & Furniture","kind":"income","color":"#a38c73"},{"name":"Refund / reimbursement · Personal Shopping & Care","kind":"income","color":"#ba83ac"},{"name":"Refund / reimbursement · Health & Fitness","kind":"income","color":"#cd797c"},{"name":"Refund / reimbursement · Travel","kind":"income","color":"#719daf"},{"name":"Refund / reimbursement · Education & Career","kind":"income","color":"#8a83bd"},{"name":"Refund / reimbursement · Entertainment & Hobbies","kind":"income","color":"#c28e64"},{"name":"Refund / reimbursement · Subscriptions & Software","kind":"income","color":"#8999b0"},{"name":"Refund / reimbursement · Gifts & Family Support","kind":"income","color":"#b69b77"},{"name":"Refund / reimbursement · Taxes & Financial Fees","kind":"income","color":"#86938f"},{"name":"Refund / reimbursement · Other & Unclassified","kind":"income","color":"#929292"},{"name":"Account verification","kind":"review","color":"#94a3b8"},{"name":"Closed investment proceeds","kind":"review","color":"#94a3b8"},{"name":"Closed investment purchases","kind":"review","color":"#94a3b8"},{"name":"Currency conversion clearing","kind":"review","color":"#94a3b8"},{"name":"External deposits of own money","kind":"review","color":"#94a3b8"},{"name":"Household transfer — source pending","kind":"review","color":"#94a3b8"},{"name":"Internal transfer clearing","kind":"review","color":"#94a3b8"},{"name":"Partial loan repayment — principal pending","kind":"review","color":"#94a3b8"},{"name":"Pending reconciliation","kind":"review","color":"#94a3b8"},{"name":"Realized investment loss","kind":"review","color":"#94a3b8"},{"name":"Reconciliation adjustment","kind":"review","color":"#94a3b8"},{"name":"Rent payment clearing","kind":"review","color":"#94a3b8"}];
const refinedExpenses=[['Groceries','#6aab85'],['Household Supplies','#88b5a1'],['Mixed / Unspecified','#9aaca3'],['Gas & Fuel','#7796bd'],['Uber / Lyft & Rideshare','#a28dbd'],['Other Transportation','#8c98b8'],['Gifts & Family Support Given','#b69b77']];
const refinedIncome='Gifts & Family Support Received';
const groceryName='Groceries & Household Supplies';
const groceryAliases=new Set(['Groceries','Household Supplies','Mixed / Unspecified',groceryName]);
const legacyCombined={'Transportation':'Transportation'};
const refinedRegistry=[...refinedExpenses.map(([name,color])=>({name,color,kind:'expense'})),...refinedExpenses.map(([name,color])=>({name:'Refund / reimbursement · '+name,color,kind:'income'})),{name:refinedIncome,color:'#299e77',kind:'income'}];
const retiredCategory=new Set(['Groceries','Household Supplies','Mixed / Unspecified','Transportation','Gifts & Family Support','Gifts & Family Support received',...['Groceries','Household Supplies','Mixed / Unspecified','Transportation','Gifts & Family Support'].map(x=>'Refund / reimbursement · '+x)]);
const categoryListCache=new WeakMap();
const categoryList=s=>{if(v82Hierarchy(s))return s.categories||[];const base=s.categories||DEFAULT_CATEGORIES,hit=categoryListCache.get(base);if(hit&&hit.hasMetadata===!!s.classificationMetadata)return hit.list;const existing=s.classificationMetadata?[...base]:[...base,...RECON_CATEGORIES.filter(x=>!base.some(y=>y.name===x.name)),...MIGRATION_CATEGORIES.filter(x=>!base.some(y=>y.name===x.name)&&!RECON_CATEGORIES.some(y=>y.name===x.name))];const initial=[...existing,...refinedRegistry.filter(x=>!existing.some(y=>y.name===x.name))];const list=[...initial,...initial.filter(c=>c.kind==='expense'&&!initial.some(r=>r.name==='Refund / reimbursement · '+c.name)).map(c=>({name:'Refund / reimbursement · '+c.name,kind:'income',color:c.color,archived:!!c.archived, ...(c.mergedInto?{mergedInto:'Refund / reimbursement · '+c.mergedInto}:{})}))].map(c=>retiredCategory.has(c.name)?{...c,archived:true}:c);categoryListCache.set(base,{hasMetadata:!!s.classificationMetadata,list});return list};
const reimbursementMap={"Groceries reimbursement":"Groceries","Care":"Healthcare","Housing reimbursement":"Housing","Travel reimbursement":"Travel","Tax reimbursement":"Taxes & Fees","General reimbursement":null};
Object.assign(reimbursementMap,{"Refund / reimbursement · Housing": "Housing", "Refund / reimbursement · Utilities & Communications": "Utilities & Communications", "Refund / reimbursement · Groceries & Household Supplies": "Groceries & Household Supplies", "Refund / reimbursement · Dining & Social": "Dining & Social", "Refund / reimbursement · Transportation": "Transportation", "Refund / reimbursement · Home & Furniture": "Home & Furniture", "Refund / reimbursement · Personal Shopping & Care": "Personal Shopping & Care", "Refund / reimbursement · Health & Fitness": "Health & Fitness", "Refund / reimbursement · Travel": "Travel", "Refund / reimbursement · Education & Career": "Education & Career", "Refund / reimbursement · Entertainment & Hobbies": "Entertainment & Hobbies", "Refund / reimbursement · Subscriptions & Software": "Subscriptions & Software", "Refund / reimbursement · Gifts & Family Support": "Gifts & Family Support", "Refund / reimbursement · Taxes & Financial Fees": "Taxes & Financial Fees", "Refund / reimbursement · Other & Unclassified": "Other & Unclassified"});
for(const [name] of refinedExpenses)reimbursementMap['Refund / reimbursement · '+name]=name;
const refundPrefix='Refund / reimbursement · ';
const isRecovery=c=>typeof c==='string'&&(Object.prototype.hasOwnProperty.call(reimbursementMap,c)||c.startsWith(refundPrefix));
const recoveryTarget=c=>Object.prototype.hasOwnProperty.call(reimbursementMap,c)?reimbursementMap[c]:c.startsWith(refundPrefix)?c.slice(refundPrefix.length):null;
// Infer only within the previously confirmed broad category. Explicit new selections take precedence.
function refineBroadCategory(...args){return domains.categories.refineBroadCategory(...args)}
const budgetKey=c=>groceryAliases.has(c)?groceryName:c==='Gifts & Family Support'?'Gifts & Family Support Given':(oldNames[c]||c);
function budgetSpending(...args){return domains.budget.budgetSpending(...args)}
function normalizedBudgets(...args){return domains.budget.normalizedBudgets(...args)}
function effectiveBudgets(...args){return domains.budget.effectiveBudgets(...args)}
const nonOperating=new Set(["Deposit of own money","Account verification","External deposits of own money","Internal transfer clearing","Rent payment clearing","Currency conversion clearing","Reconciliation adjustment","Closed investment purchases","Closed investment proceeds","Realized investment loss"]);
const loanAccount=a=>/^Loan (receivable|payable) · /.test(a?.name||"");
function loanDisplayTitle(...args){return domains.accounts.loanDisplayTitle(...args)}
const realAccounts=s=>s.accounts.filter(a=>!loanAccount(a));
const loanIds=s=>new Set(s.accounts.filter(loanAccount).map(a=>a.id));
const isPersonalLoanMovement=(t,ids)=>ids.has(t.account)||ids.has(t.to)||/^(Loan (given|received|repayment (received|made))|Partial loan repayment|.*original loan unlinked)/i.test(t.category||'');
const matchesDisplayAccount=(t,a)=>!!a&& (a.virtualLending?(t.symbol===lendingSymbol&&(t.account===a.parent||t.to===a.parent)):((t.account===a.id||t.to===a.id)&&!(/^view:/.test(a.id))&&!(a.type==='Crypto'&&t.symbol===lendingSymbol&&/ — Crypto$/.test(a.name))));
function budgetCategoryMatch(...args){return domains.budget.budgetCategoryMatch(...args)}
function budgetDateRange(...args){return domains.budget.budgetDateRange(...args)}
// Presentation-only category hierarchy. Never rewrite detailed transaction categories.
const expenseGroups=[
 ['Housing & Bills','#6486B8',['Housing','Utilities & Communications','Home & Furniture','Utilities','Household','Home Insurance','Home Additional']],
 ['Groceries & Household','#6AAB85',['Groceries & Household Supplies','Groceries','Household Supplies','Mixed / Unspecified']],
 ['Lifestyle','#D5A35A',['Dining & Social','Entertainment & Hobbies','Subscriptions & Software','Dining','Entertainment','Subscriptions','Lifestyle']],
 ['Transportation','#8C98B8',['Transportation','Transport','Gas & Fuel','Uber / Lyft & Rideshare','Other Transportation']],
 ['Health & Personal','#C87F98',['Health & Fitness','Personal Shopping & Care','Healthcare','Health','Shopping']],
 ['Travel','#52A9AB',['Travel']],
 ['Education & Career','#A096C6',['Education & Career']],
 ['Other & Obligations','#9CA3AF',['Gifts & Family Support','Gifts & Family Support Given','Taxes & Financial Fees','Other & Unclassified','Gifts & Family','Taxes & Fees','Other','General reimbursement']]
];
const incomeGroups=[['Employment','#6486B8',['Employment','Secondary Employment','Salary','Bonus','Primary Income','Secondary Income']],['Investments & Interest','#6AAB85',['Interest','Dividends','Investment Rewards','Dividend']],['Rewards','#D5A35A',['Cashback & Rewards','Rewards']],['Other Income','#9CA3AF',['Scholarships & Grants','Gifts & Family Support received','Gifts & Family Support Received','Other Income','Other income','Scholarships']]];
function categoryGroup(...args){return domains.categories.categoryGroup(...args)}
function incomeCategoryMatch(...args){return domains.categories.incomeCategoryMatch(...args)}
function groupedCategoryMatch(...args){return domains.categories.groupedCategoryMatch(...args)}
function categoryItems(...args){return domains.categories.categoryItems(...args)}
function groupCategoryItems(...args){return domains.categories.groupCategoryItems(...args)}
function categoryPresentation(...args){return domains.fields.categoryPresentation(...args)}
function categorySelectOptions(...args){return domains.fields.categorySelectOptions(...args)}
// Monthly expense series: use the same classified net-spending calculation as Budget.
function monthlyExpenseHistory(...args){return domains.budget.monthlyExpenseHistory(...args)}
function monthlyExpenseValue(...args){return domains.budget.monthlyExpenseValue(...args)}
function isClassifiedExpense(...args){return domains.budget.isClassifiedExpense(...args)}
function axis21ActivityView(...args){return domains.appearance.axis21ActivityView(...args)}
function axis21RememberActivityView(...args){return domains.appearance.axis21RememberActivityView(...args)}
const activityDefaults={restore18:null,activityChartLevel:'type',activityChartPeriod:'',activityChartPath:[],activityChartPick:'',activityChartCount:20,activityView:'list',activityFiltersOpen:false,activityCalendarDay:'',activityAdvanced:false,activityAccountDrill:false,activityMonth:null,activityYear:null,activitySubcategory:null,activityExpenseNet:false,activityGroupKind:'',activityIncomeDetail:false,activityBudgetNet:false,activityFrom:'',activityTo:'',activityAccount:'',activitySearch:'',activityPage:0,activityCategory:'',activityType:'',activityOwner:'',activityReview:false,activityMin:'',activityMax:'',activitySort:'date',activitySelected:[],activityBulk:false,activityInvestment:false,activityQuick:''};
const accountHistoryCache=new WeakMap();
function accountBalanceHistory(...args){return domains.accounts.accountBalanceHistory(...args)}

const loanLabel=(s,from,to)=>{let a=s.accounts.find(x=>x.id===from),b=s.accounts.find(x=>x.id===to);if(loanAccount(a)&&loanAccount(b))return "Transfer";if(loanAccount(a))return a.name.startsWith("Loan payable")?"Loan received":"Loan repayment received";if(loanAccount(b))return b.name.startsWith("Loan payable")?"Loan repayment made":"Loan given";return "Transfer"};
const oldNames={Transport:'Transportation',Health:'Healthcare',Fees:'Taxes & Fees',Salary:'Employment',Bonus:'Employment',Dividend:'Dividends','Personal item sale':'Other income','Primary Income':'Employment','Secondary Income':'Other income','Additional Income':'Other income','Revenue':'Investment cash inflow - review','Investment inflow - review':'Investment cash inflow - review'};
function canonical(...args){return domains.categories.canonical(...args)}
function applyRule(...args){return domains.categories.applyRule(...args)}

function catName(...args){return domains.categories.catName(...args)}
function categoryColor(...args){return domains.categories.categoryColor(...args)}
function categoryOptions(...args){return domains.categories.categoryOptions(...args)}

const accountOwner=a=>a?.owner|| (a?.name?.startsWith('S-')?'Sebastian':a?.name?.startsWith('C-')?'Claudia':'Unassigned');
const reviewed=t=>/review|unmatched|ambiguous|unlinked|pending reconciliation|source pending|principal pending|counterpart pending/i.test(t.category);
function breakdown(s,ts){const hierarchy=v90Hierarchy(s),ids=hierarchy?loanIds(s):null;const v={income:0,expense:0,reviewIn:0,reviewOut:0,refund:0,reimbursements:0,nonOperatingIn:0,nonOperatingOut:0,investmentSettlement:0,investmentPerformance:0,spent:{}};for(const t of ts){if(hierarchy){const a=v90Activity(s,t,ids);if(a.type==='Income'){v.income+=t.amount;continue;}if(a.type==='Expense'){v.expense+=t.amount;v.spent[a.category]=(v.spent[a.category]||0)+t.amount;continue;}if(a.category==='Reimbursements'){const x=(t.type==='income'?1:-1)*t.amount;v.reimbursements+=x;v.expense-=x;v.spent[a.subcategory]=(v.spent[a.subcategory]||0)-x;continue;}if(a.type==='Other Movement'&&['income','expense'].includes(t.type)){if(a.category==='Investments')v.investmentSettlement+=(t.type==='income'?1:-1)*t.amount;if(t.type==='income')v.nonOperatingIn+=t.amount;else v.nonOperatingOut+=t.amount;}continue;}const c=catName(s,t);if(nonOperating.has(c)){if(c==='Closed investment purchases'||c==='Closed investment proceeds')v.investmentSettlement+=(t.type==='income'?1:-1)*t.amount;if(c==='Realized investment loss')v.investmentPerformance-=t.amount;if(t.type==='income')v.nonOperatingIn+=t.amount;if(t.type==='expense')v.nonOperatingOut+=t.amount;continue}if(t.type==='income'){if(isRecovery(c)){v.reimbursements+=t.amount;v.expense-=t.amount;let k=recoveryTarget(c)||'General reimbursement';v.spent[k]=(v.spent[k]||0)-t.amount;}else if(c==='Refund / reimbursement - review')v.refund+=t.amount;else if(categoryList(s).find(x=>x.name===c)?.kind==='review')v.reviewIn+=t.amount;else v.income+=t.amount;}if(t.type==='expense'){if(categoryList(s).find(x=>x.name===c)?.kind==='review')v.reviewOut+=t.amount;else {v.expense+=t.amount;v.spent[c]=(v.spent[c]||0)+t.amount;}}}return v;}
// A settlement component keeps its posting key for linked earnings, imports and reconciliation.
function managed294(...args){return domains.accounts.managed294(...args)}
function mergeAccounts(...args){return domains.accounts.mergeAccounts(...args)}
function manageableCategory(...args){return domains.categories.manageableCategory(...args)}
function changeCategory(...args){return domains.classification.changeCategory(...args)}
function deleteCategory(...args){return domains.classification.deleteCategory(...args)}

const empty=()=>({version:2,demo:false,accounts:[],transactions:[],holdings:[],targets:[],budgets:[],goals:[],plan:{initial:null,monthly:500,years:20,rate:6,inflation:2.5}});
function demo(){let s=empty();s.demo=true;s.accounts=[{id:'a',name:'Everyday checking',type:'Checking',opening:3200},{id:'b',name:'Emergency savings',type:'HYSA',opening:15000},{id:'c',name:'ETF portfolio',type:'Brokerage',opening:24000},{id:'d',name:'Digital assets',type:'Crypto',opening:2000},{id:'e',name:'Credit card',type:'Credit card',opening:-450}];s.transactions=[{id:'t1',date:daysAgo(2),type:'income',account:'a',amount:2500,category:'Salary',note:'Example paycheck'},{id:'t2',date:daysAgo(1),type:'expense',account:'a',amount:120,category:'Groceries',note:'Example groceries'},{id:'t3',date:iso(),type:'expense',account:'e',amount:54,category:'Dining',note:'Example dining'},{id:'t4',date:iso(),type:'transfer',account:'a',to:'b',amount:350,category:'Transfer',note:'Example savings transfer'}];s.transactions.push(...[['VTI',40,220,240],['SPMO',80,80,90],['VXUS',80,57,60],['JEPI',20,58,60],['SPHY',48,24,25]].flatMap(([symbol,units,cost,price],i)=>[{id:'buy'+i,date:daysAgo(30),type:'buy',account:'c',symbol,units,price:cost,fee:0,amount:money(units*cost),category:'Investment purchase',note:''},{id:'price'+i,date:iso(),type:'price',account:'c',symbol,units:0,price,fee:0,amount:0,category:'Price update',note:''}]));s.accounts.find(a=>a.id==='c').opening=22072;s.targets=symbols.map((symbol,i)=>({symbol,weight:[40,30,20,5,5][i]}));s.budgets=[{category:'Groceries',limit:450},{category:'Dining',limit:200},{category:'Housing',limit:2000},{category:'Transport',limit:200}];s.goals=[{id:'g1',name:'Emergency fund',target:15000,saved:15000},{id:'g2',name:'Home down payment',target:40000,saved:2500}];return s}
function validatePayouts67(...args){return domains.earnings.validatePayouts67(...args)}
function validate(s){
 if(s?.duplicateReviews54!==undefined&&(!Array.isArray(s.duplicateReviews54)||s.duplicateReviews54.length>50000||new Set(s.duplicateReviews54).size!==s.duplicateReviews54.length||s.duplicateReviews54.some(k=>typeof k!=='string'||!/^\d{1,10}:[a-f0-9]{1,8}:[a-f0-9]{1,8}$/.test(k))))throw Error('Invalid duplicate review markers.');
 if(s?.accounts?.some?.(a=>a?.cashEligible!==undefined&&typeof a.cashEligible!=='boolean'))throw Error('Invalid cash eligibility.');if(s?.activityAudit!==undefined)window.AxisActivityAudit.validate(s.activityAudit);if(s?.cashFlowSchedules!==undefined)window.AxisCashFlow.validate(s.cashFlowSchedules);if(s?.assetGroups!==undefined&&(!Array.isArray(s.assetGroups)||s.assetGroups.length>100||s.assetGroups.some(g=>!g||typeof g.id!=='string'||typeof g.name!=='string'||!g.name.trim()||g.name.length>80||!Array.isArray(g.symbols)||!g.symbols.length||g.symbols.length>500||g.symbols.some(x=>typeof x!=='string'||!x.trim()||x.length>100)||new Set(g.symbols).size!==g.symbols.length)||new Set(s.assetGroups.map(g=>g.id)).size!==s.assetGroups.length))throw Error('Invalid asset groups.');if(s?.rules&&(!Array.isArray(s.rules)||s.rules.some(r=>!r||typeof r.id!=='string'||typeof r.match!=='string'||!r.match.trim()||!['income','expense'].includes(r.kind)||typeof r.category!=='string')))throw Error('Invalid categorization rules.');if(s?.categories&&(!Array.isArray(s.categories)||s.categories.some(c=>!c||typeof c.name!=='string'||!c.name.trim()||c.name.length>100||!/^#[0-9a-f]{6}$/i.test(c.color)||!['income','expense','review'].includes(c.kind))||new Set(s.categories.map(c=>c.name)).size!==s.categories.length))throw Error('Invalid category registry.');if(!s||s.version!==2||!['accounts','transactions','holdings','targets','budgets','goals'].every(k=>Array.isArray(s[k]))||!s.plan)throw Error('Invalid or unsupported backup.');const valid=x=>typeof x==='number'&&Number.isFinite(x),str=x=>typeof x==='string'&&x.length<=500, unique=(arr,key)=>new Set(arr.map(x=>x[key])).size===arr.length; if(!unique(s.accounts,'id')||!unique(s.transactions,'id')||!unique(s.holdings,'id')||!unique(s.goals,'id')||new Set(s.targets.map(targetKey26)).size!==s.targets.length||!unique(s.budgets,'category'))throw Error('Duplicate records in backup.');for(const a of s.accounts)if(!a||!str(a.id)||!str(a.name)||!types.includes(a.type)||!valid(a.opening))throw Error('Invalid account.');for(const a of s.accounts){if(a.statementName!==undefined&&(typeof a.statementName!=='string'||a.statementName.length>100)||a.accountLast4!==undefined&&(typeof a.accountLast4!=='string'||a.accountLast4!==''&&!/^[0-9]{4}$/.test(a.accountLast4)))throw Error('Invalid account statement identity.');if(a.closed!==undefined&&typeof a.closed!=='boolean'||a.closed===true&&!a.archived||a.closedOn!==undefined&&(!a.closed||!validPostingDate(a.closedOn))||a.reconciledOn!==undefined&&(!validPostingDate(a.reconciledOn)||!valid(a.reconciledBalance)))throw Error('Invalid account lifecycle metadata.');if(a.reconciliationHistory!==undefined&&(!Array.isArray(a.reconciliationHistory)||a.reconciliationHistory.length>10000||a.reconciliationHistory.some(r=>!r||!validPostingDate(r.date)||!valid(r.balance)||r.verifiedAt!==undefined&&(typeof r.verifiedAt!=='string'||!Number.isFinite(Date.parse(r.verifiedAt))))))throw Error('Invalid statement verification history.');}const ids=new Set(s.accounts.map(a=>a.id));for(const t of s.transactions)if(!t||!str(t.id)||!str(t.note)||!str(t.category)||!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||!['income','expense','transfer','buy','sell','price','asset_transfer'].includes(t.type)||!ids.has(t.account)||!valid(t.amount)||(['price','asset_transfer'].includes(t.type)?t.amount!==0:t.amount<=0)||(['transfer','asset_transfer'].includes(t.type)&&(!ids.has(t.to)||t.to===t.account))||(['buy','sell','price','asset_transfer'].includes(t.type)&&(!str(t.symbol)||!t.symbol.trim()||!valid(t.units)||!valid(t.price)||!valid(t.fee)||t.fee<0||(t.type==='price'?(t.price<=0||t.units!==0):t.units<=0)||( ['buy','sell'].includes(t.type)&&(t.price<=0||t.amount!==money(t.units*t.price)||t.type==='sell'&&t.fee>t.amount)))))throw Error('Invalid transaction.');for(const t of s.transactions)if(v102Fields.some(k=>t[k]!==undefined)&&(t.type!=='income'||typeof t.earningsSourceAccount!=='string'||!ids.has(v102Parent(t.earningsSourceAccount))||!v102Kinds.has(t.earningsKind)||(t.earningsAttribution!==undefined&&!['auto-v1','explicit'].includes(t.earningsAttribution))))throw Error('Invalid earnings source metadata.');for(const t of s.transactions){if(t.earningsSourceAsset!==undefined&&(t.type!=='income'||!t.earningsSourceAccount||typeof t.earningsSourceAsset!=='string'||!t.earningsSourceAsset.trim()||t.earningsSourceAsset.length>100))throw Error('Invalid earnings source asset.');if(t.linkedEventId!==undefined&&(typeof t.linkedEventId!=='string'||!t.linkedEventId||t.linkedEventId.length>500||!['income','acquisition','funding','payout','withholding','charge'].includes(t.earningsEventRole)||!['cash','direct','reinvest','historical'].includes(t.earningsEventMode)||({income:'income',acquisition:'buy',funding:'transfer',payout:'transfer',withholding:'expense',charge:'expense'})[t.earningsEventRole]!==t.type))throw Error('Invalid linked earnings record.');}for(const t of s.transactions)if(t.destinationDate!==undefined&&(t.type!=='transfer'||!validPostingDate(t.destinationDate)))throw Error('Invalid transfer receipt date.');for(const x of s.holdings)if(!x||!str(x.id)||!str(x.symbol)||![x.shares,x.price,x.cost].every(v=>valid(v)&&v>=0))throw Error('Invalid holding.');for(const x of s.targets)if((x.account!==undefined&&(!str(x.account)||!x.account))||!str(x.symbol)||!valid(x.weight)||x.weight<0||x.weight>100)throw Error('Invalid target.');for(const x of s.budgets)if(!str(x.category)||!valid(x.limit)||x.limit<=0)throw Error('Invalid budget.');for(const x of s.goals)if(!str(x.id)||!str(x.name)||!valid(x.target)||x.target<=0||!valid(x.saved)||x.saved<0)throw Error('Invalid goal.');if(!(s.plan.initial===null||valid(s.plan.initial)&&s.plan.initial>=0)||!valid(s.plan.monthly)||s.plan.monthly<0||!valid(s.plan.years)||s.plan.years<1||s.plan.years>60||!valid(s.plan.rate)||s.plan.rate<=-100||s.plan.rate>100||!valid(s.plan.inflation)||s.plan.inflation<=-100||s.plan.inflation>100)throw Error('Invalid projection settings.');validatePayouts67(s);validate40(s);ledger(s);return s}
function load(){return window.FolioVault.data}
const {isDailyQuote,chronological,trade,receiptDate,validPostingDate,accountPostingDate,dateMatches,postingDays48,dayShift,axis20Ordered,axis20Transfers,derived341,axis140MarkRevision,axis140ViewRevision,axis140FindTransaction,v7Cached,money,posKey,lendingSymbol,latestSavedPrices,scopedTransit,ledgerTotal,ledger,axis96LedgerSeries,balances,net,history,historyCompute,v91MovementValue,axis12Rate,reportTotals47,quantityAtoms,atomQuantity,negligiblePosition,DUST_TOLERANCE,axis96Replay}=
 (window.AxisLedger||require('./ledger.js')).createEngine({iso,daysAgo,n});
const displayQuantity=v=>v>0&&v<0.0000005?'<0.000001':axis80Format({maximumFractionDigits:6,useGrouping:false}).format(v);

const displayPrice=v=>axis80Format({style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:12}).format(v);

const labels={income:'Income / sale',expense:'Expense / purchase',transfer:'Transfer / card payment',buy:'Buy',sell:'Sell',price:'Price update',asset_transfer:'Asset transfer'};
// Active prices are a derived view; closed assets remain in the original ledger.
function activePriceRows(...args){return domains.quotes.activePriceRows(...args)}
function deleteTransactionRecords(s,ids){const removed=new Set(ids);if(!removed.size||[...removed].some(id=>!s.transactions.some(t=>t.id===id)))throw Error('Selection changed. Select the records again.');const next={...s,transactions:s.transactions.filter(t=>!removed.has(t.id))};if(s.classificationMetadata){const m=s.classificationMetadata;next.classificationMetadata={...m,records:(m.records||[]).filter(r=>!removed.has(r.transaction_id)).map(r=>removed.has(r.linked_purchase_id)?{...r,linked_purchase_id:'',review_note:((r.review_note||'')+' | Linked transaction deleted.').trim()}:r),...(Array.isArray(m.pending_financial_record_ids)?{pending_financial_record_ids:m.pending_financial_record_ids.filter(id=>!removed.has(id))}:{}),...(Array.isArray(m.accepted_financial_exceptions)?{accepted_financial_exceptions:m.accepted_financial_exceptions.filter(r=>!removed.has(r.transaction_id))}:{})};}delete next.lastImport;validate(next);return next;}
function balanceCorrectionPreview(s,p){if(!Array.isArray(p.originals)||!p.originals.length||!p.addition||!p.metadata||!Number.isFinite(p.expected_balance)||typeof p.as_of!=='string')throw Error('Invalid balance correction.');const a=s.accounts.find(a=>a.name===p.account),names=new Map(s.accounts.map(a=>[a.id,a.name]));if(!a)throw Error('Correction account not found.');const named=t=>({...t,account:names.get(t.account),...(t.to?{to:names.get(t.to)}:{})}),orig=new Map(p.originals.map(t=>[t.id,t])),current=new Map(s.transactions.map(t=>[t.id,t]));if(orig.size!==p.originals.length||orig.has(p.addition.id)||p.addition.account!==p.account||p.addition.category!=='Reconciliation adjustment'||!['expense','income'].includes(p.addition.type)||p.metadata.transaction_id!==p.addition.id||p.addition.date!==p.as_of||p.originals.some(t=>t.account!==p.account||t.type!=='expense'))throw Error('Invalid correction records.');let remove=[];for(const [id,t] of orig){const existing=current.get(id);if(existing){if(fingerprint(named(existing))!==fingerprint(t))throw Error('Original differs: '+id+'. No changes made.');remove.push(id);}}const existing=current.get(p.addition.id);if(existing&&fingerprint(named(existing))!==fingerprint(p.addition))throw Error('Existing adjustment differs. No changes made.');if(!remove.length&&existing)return {next:s,already:true,count:0,newAccounts:0};let next=remove.length?deleteTransactionRecords(s,remove):s;if(!existing){const result=importPreview({...next,autoRules:false},JSON.stringify([p.addition]),true);if(result.added.length!==1)throw Error('Adjustment was not added. No changes made.');next={...result.next};if(s.autoRules===undefined)delete next.autoRules;else next.autoRules=s.autoRules;if(next.classificationMetadata)next.classificationMetadata={...next.classificationMetadata,records:[...(next.classificationMetadata.records||[]),p.metadata]};}const b=ledger(next,p.as_of).balances[a.id];if(money(b)!==money(p.expected_balance))throw Error('Corrected balance would be '+usd(b)+' instead of '+usd(p.expected_balance)+'. Review newer records before applying. No changes made.');const before=ledger(s),after=ledger(next);for(const k of Object.keys(before.balances))if(k!==a.id&&before.balances[k]!==after.balances[k])throw Error('Other account would change.');if(JSON.stringify(before.holdings)!==JSON.stringify(after.holdings)||before.realized!==after.realized)throw Error('Investment records would change.');validate(next);return {next,already:false,count:remove.length+Number(!existing),newAccounts:0,balanceCorrection:true,message:'Remove '+remove.length+' duplicate records and '+(existing?'retain':'add')+' the documented '+usd(p.addition.amount)+' balance-only adjustment? '+p.account+' balance as of '+p.as_of+': '+usd(ledger(s,p.as_of).balances[a.id])+' → '+usd(b)+'. Other accounts and investments are unchanged. This change may synchronize to your other devices.'};}
function clearPortfolioData(s){if(s.transactions.some(t=>t.product40&&t.type==='buy'&&t.symbol!==t.product40))throw Error('Review linked lending rewards before clearing market investments.');const removed=new Set(s.transactions.filter(t=>trade(t.type)&&(!productSymbol40(t.symbol)&&(!v92Enabled(s)||t.symbol!==lendingSymbol))).map(t=>t.id));let next={...s,transactions:s.transactions.filter(t=>!removed.has(t.id)),holdings:[]};if(s.classificationMetadata){const m=s.classificationMetadata;next.classificationMetadata={...m,records:(m.records||[]).filter(r=>!removed.has(r.transaction_id)),...(Array.isArray(m.pending_financial_record_ids)?{pending_financial_record_ids:m.pending_financial_record_ids.filter(id=>!removed.has(id))}:{})};}delete next.lastImport;validate(next);return next;}
const dateLabel=t=>t.type==='transfer'&&receiptDate(t)!==t.date?t.date+' sent · '+receiptDate(t)+' received':t.date;
const sig3=v=>axis80Format({maximumSignificantDigits:3,useGrouping:false}).format(v);
function txPrimary(t){if(t.type==='price')return '$'+sig3(t.price);if(t.type==='asset_transfer')return sig3(t.units);return (t.type==='buy'||t.type==='expense'?'-':t.type==='sell'||t.type==='income'?'+':'')+usd(t.type==='buy'?t.amount+t.fee:t.type==='sell'?t.amount-t.fee:t.amount)}
function txSecondary(t){return t.type==='price'?t.symbol:['buy','sell','asset_transfer'].includes(t.type)?sig3(t.units)+' '+t.symbol:''}

// Market quotes are valuation events, not trades or cash movements.
const quoteCrypto=new Set(['BTC','ETH','SOL','ATOM','MORPHO','CBETH','USDC','USDT','ADA','AVAX','LINK','DOGE','XRP','LTC','BCH','UNI','AAVE','ALGO','ETC','XLM','NEAR','FIL','SUI','APT','HBAR','ARB','OP']);
const quoteStockTypes=new Set(['Brokerage','401(k)','IRA','Roth IRA','HSA']);
function quoteTargets(...args){return domains.quotes.quoteTargets(...args)}

// Reserve Twelve Data requests across refreshes, the daily sweep and manual previews.
// Foreground quotes may wait for a slot. The sweep simply continues on the next tick.
const calls66=[];
function slots66(...args){return domains.quotes.slots66(...args)}
function reserve66(...args){return domains.quotes.reserve66(...args)}
function fetchQuote(...args){return domains.quotes.fetchQuote(...args)}

// Store one automatic valuation per symbol and observation date. Never create missing daily prices.
const dailyQuoteId=(symbol,date)=>'daily-quote-v1:'+date+':'+symbol;
const quoteTime=t=>Date.parse((t?.note||'').match(/Quote time UTC: ([^ |]+)/)?.[1]||'')||0;
function quoteDate(...args){return domains.quotes.quoteDate(...args)}
function applyQuoteRows(...args){return domains.quotes.applyQuoteRows(...args)}
// Calendar history is derived from recorded transactions; absent quotes are null, not synthetic prices.
function dailyAssetHistory(...args){return domains.investments.dailyAssetHistory(...args)}
function dailyObservations(...args){return domains.investments.dailyObservations(...args)}

const perfCache=new WeakMap();
function performanceData(...args){return domains.investments.performanceData(...args)}
function combinePerformance(...args){return domains.investments.combinePerformance(...args)}
// One reporting account. Preserve the posting IDs and existing virtual lending routes.
function coinbaseName31(...args){return domains.accounts.coinbaseName31(...args)}
function groups29(...args){return domains.accounts.groups29(...args)}
function scope29(...args){return domains.accounts.scope29(...args)}
function grouped29(...args){return domains.accounts.grouped29(...args)}
function totals29(...args){return domains.accounts.totals29(...args)}
function provisional29(...args){return domains.accounts.provisional29(...args)}
function history295(...args){return domains.accounts.history295(...args)}
function coinbase29(app,g){
 const z=app.state,s=z.data,{a,v,cash}=g,l=axis80Snapshot(s).l,b=totals29(s,l),q=v&&lending19(s,v),available=b.cash[a.id]||0,crypto=accountInvestmentSummary(s,a,l);
 const transfer=buy=>app.open('transactions',null,{type:'transfer',account:buy?(cash?.id||a.id):v.id,to:buy?v.id:(cash?.id||a.id),route29:{type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'}});
 const result=result41(s,[a],'year'),h=history295(s,g,window.AxisInvestment.days(result.snapshots[0].date,result.to)),{dates,rows}=h,total=rows.at(-1).value,transit=rows.at(-1).transit;


 const detail=[
  v&&{name:'USDC Lending',value:q.value,trend:r=>r.holdings.filter(x=>x.account===v.id).reduce((n,x)=>n+x.value,0),
   body:[pair('Lifetime earnings · estimated',v6Sign(q.total),color181(q.total)),pair('Last verified rate',date341(q.observed)||'Unavailable'),
    q.unverified>0&&sub('Estimated share quantity'),
    $('div',{className:'controls295'},button('Lend',()=>transfer(true)),button('Withdraw',()=>transfer(false)),button('Register rewards',()=>app.setState({modal:{kind:'earnings106',earningKind:'lending',source:v.id}})),button('Update balance',()=>{app.openAccount(v);app.setState({update29:v.id})})),
    button('Lending & earnings',()=>app.openAccount(v),'secondary')]},
  {name:'Crypto',value:crypto.value,trend:r=>r.holdings.filter(x=>x.account===a.id&&!isYield40(x.symbol)).reduce((n,x)=>n+x.value,0),
   body:[pair('Open positions',crypto.holdings.length),pair('Cost basis',usd(crypto.basis)),pair('Realized P/L',v6Sign(crypto.realized),color181(crypto.realized)),pair('Unrealized P/L',v6Sign(crypto.unrealized),color181(crypto.unrealized)),
   button('Crypto transactions',()=>app.openActivity(a),'secondary')]},
  {name:'Cash',value:available,trend:r=>r.cash,body:[sub('Brokerage cash · included in the Coinbase balance'),transit!==0&&pair('In transit',usd(transit)),
   cash&&fold('Cash reconciliation',pair('Trading cash',usd(l.cash[a.id]||0)),pair('Settlement cash',usd(l.cash[cash.id]||0)),cash.coinbaseParent===a.id?sub('Merged into Coinbase'):button('Merge Coinbase cash',()=>app.merge294({source:cash.id,destination:a.id}),'secondary')),
   button('Transfer cash',()=>app.open('transactions',null,{type:'transfer',account:cash?.id||a.id,route29:{type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'}}),'secondary')]}
 ].filter(Boolean);
 return $('div',{className:'stack v8-detail',key:a.id},
  $('section',{className:'card v8-account-top','aria-label':'Combined investment balance'},
   $('div',{className:'card-head'},$('div',null,$('h2',null,a.name),$('p',{className:'muted'},[accountOwner(a),'Brokerage',a.institution].filter(Boolean).join(' · ')))),
   $('div',{className:'account-value'},usd(total)),
   accountMetrics41(app,a,result),pair('Cash',usd(available)),
   button('View transactions',()=>app.openActivity({id:'view:coinbase-all:'+a.id}),'secondary'),
   fold('Account actions & details',button('Portfolio allocation',()=>app.go('investments',{intelTab:'portfolio',...axis79ScopeUpdate(a.id)}),'secondary'),
    !a.archived&&button('+ Add transaction',()=>app.open('transactions',null,{account:cash?.id||a.id,type:'expense'}),'primary'),
    button('Undo last change',()=>app.undoStructure(),'secondary',{disabled:!app.structuralUndo}),
    v&&sub('Lending is excluded from spendable cash. USDC valued at $1. Lending carries protocol, credit and liquidity risk.'))),
  accountHistory41(app,result),
  $(Axis79Carousel,{rows:detail,region:'Coinbase breakdown',unit:'component',renderCard:(x,i)=>
   $('article',{key:x.name,className:'axis32-slide box181 hero181 asset181','aria-label':x.name+' breakdown'},
    $('div',{className:'line181'},$('h2',null,x.name+(total>0?' · '+pct(100*x.value/total):'')),$('span',{className:'sr181'},(i+1)+' of '+detail.length)),
    $('div',{className:'axis32-current big181'},$('span',null,'Current value'),$('strong',null,usd(x.value))),
    chart181([{label:x.name,dates,values:rows.map(x.trend)}],x.name+' balance history'),sub(dates[0]+' – '+dates.at(-1)),x.body)}),
  lazy18('Crypto holdings & performance',()=>[axis32AccountInvestments(s,a,l,app),v103AccountAnalysis(app,s,displayAccounts(s).find(x=>x.id===a.id))]),
  fold('Manage account',app.editActions('accounts',a),v111AccountManagement(app,a)))
}
function lendingAccounts(...args){return domains.accounts.lendingAccounts(...args)}

function displayAccounts(...args){return domains.accounts.displayAccounts(...args)}
function lendingView(...args){return domains.accounts.lendingView(...args)}
function lendingPerformanceRows(...args){return domains.accounts.lendingPerformanceRows(...args)}
function portfolioAccounts(...args){return domains.accounts.portfolioAccounts(...args)}
// Account-local allocation and average-cost trading performance, using the same ledger as Invest.
function accountInvestmentSummary(...args){return domains.accounts.accountInvestmentSummary(...args)}
// Lifetime gains stay cumulative even when the visible range starts after a payout.
function accountGainHistory(...args){return domains.accounts.accountGainHistory(...args)}
const gainModes58=[['total','Total'],['realized','Realized'],['unrealized','Unrealized']];
const gainRanges58=[[7,'7D'],[30,'30D'],[90,'90D'],[365,'1Y'],['all','All']];
function gainPlot58(...args){return domains.plots.gainPlot58(...args)}

function portfolioScope(...args){return domains.accounts.portfolioScope(...args)}
function performanceBuckets(...args){return domains.investments.performanceBuckets(...args)}

function txDisplay(t){return txPrimary(t)+(txSecondary(t)?' · '+txSecondary(t):'')}
function flow(s,m){let ts=s.transactions.filter(t=>t.date.slice(0,7)===m&&t.date<=iso());return {income:ts.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0),expense:ts.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0),ts}}

const AXIS_RELEASE='{{release}}';
const UX=window.AxisNavigation||(typeof require==='function'?require('./navigation.js'):null);

const pages=[['overview','Dashboard'],['accounts','Accounts'],['transactions','Activity'],['budget','Budget'],['more','Settings'],['planning','Planning'],['investments','Investments'],['valuations','Asset prices'],['analytics','Reports'],['plan','Savings goals'],['strategy','Investment strategy'],['cashflow','Cash flow'],['settings','Settings'],['appearance','Appearance'],['sync','Synchronization'],['exchangePage','Import & export'],['accountTools','Account tools'],['categoryTools','Categories & rules'],['review','Reconciliation'],['loans','Loans & receivables'],['backupTools','Vault & backups'],['customize','Customize Dashboard'],['accountDetail','Account detail'],['loanDetail','Loan detail'],['assetDetail','Asset detail'],['health','Financial health'],['dataHealth','Database health'],['overviewTools','Net worth analysis'],['portfolioTools','Portfolio tools']];
const mainPages=[['overview','Dashboard'],['transactions','Activity'],['accounts','Accounts'],['investments','Investments'],['planning','Planning']], iconPaths={pencil:['M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1z','M14 6l4 4'],overview:['M3 10 12 3l9 7','M5 9v12h14V9','M9 21v-7h6v7'],accounts:['M3 6h18v14H3z','M3 10h18','M15 15h3'],transactions:['M4 7h16l-4-4','M20 17H4l4 4','M20 7l-4 4','M4 17l4-4'],budget:['M11 3a9 9 0 1 0 10 10H11z','M14 3v7h7a8 8 0 0 0-7-7z'],more:['M5 12h.01','M12 12h.01','M19 12h.01'],investments:['M3 19h18','M4 15l6-6 4 4 6-8','M15 5h5v5'],analytics:['M4 20V10','M10 20V4','M16 20v-7','M22 20H2'],plan:['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18','M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10','M12 12h.01'],settings:['M4 7h16','M4 12h16','M4 17h16','M8 5v4','M16 10v4','M10 15v4'],sync:['M20 8a8 8 0 0 0-13-3L4 8','M4 3v5h5','M4 16a8 8 0 0 0 13 3l3-3','M20 21v-5h-5'],exchangePage:['M12 3v13','M5 9l7 7 7-7','M4 17v4h16v-4'],accountTools:['M3 6h18v14H3z','M3 10h18','M15 15h3'],categoryTools:['M3 3h9l9 9-9 9-9-9z','M7 7h.01'],review:['M4 3h16v18H4z','M8 8h8','M8 12h8','M8 16h5'],backupTools:['M5 10h14v11H5z','M8 10V7a4 4 0 0 1 8 0v3','M12 14v3'],customize:['M3 3h8v8H3z','M13 3h8v5h-8z','M13 10h8v11h-8z','M3 13h8v8H3z'],expense:['M12 4v16','M5 13l7 7 7-7'],income:['M12 20V4','M5 11l7-7 7 7'],add:['M12 5v14','M5 12h14']};
const navIcon=key=>$('span',{className:'nav-icon','aria-hidden':true},$('svg',{viewBox:'0 0 24 24'},(iconPaths[key]||iconPaths.settings).map((d,i)=>$('path',{d,key:i}))));
const ui=window.AxisComponents||require('./components.js');
const {button,fold}=ui.controls({$});
// Keep a hidden manual amount mounted so linking a goal never discards an earlier value.
class Conditional24 extends R.Component{
 constructor(p){super(p);this.state={value:p.value}}
 render(){const {label,name,options,match,children}=this.props;
 return $('div',{className:'stack'},field(label,name,{options,value:this.state.value,required:false,onChange:e=>this.setState({value:e.target.value})}),
  $('div',{hidden:this.state.value!==match},children))}
}
const field=(label,name,opts={})=>$('label',{className:'field',key:name},$('span',null,label),opts.options?$('select',{name,onChange:opts.onChange,defaultValue:opts.value??opts.options[0]?.value,required:opts.required!==false},opts.groupKind?categorySelectOptions(opts.options,opts.groupKind,opts.data):opts.options.map(o=>$('option',{key:o.value??o,value:o.value??o},o.label??o))):$('input',{name,type:opts.type||'text',defaultValue:opts.value??'',required:opts.required!==false,placeholder:opts.placeholder,min:opts.min,max:opts.max,step:opts.step,maxLength:opts.maxLength||100,autoComplete:'off'}));
function amountField(...args){return domains.fields.amountField(...args)}
const num=(label,name,value=0,min=0,max=undefined,step='any')=>field(label,name,{type:'number',value,min,max,step});
const card=(title,sub,...children)=>$('section',{className:'card'},$('div',{className:'card-head'},$('div',null,$('h2',null,title),sub&&$('p',{className:'muted'},sub))),...children);
const metric=(label,value,sub,cls='')=>$('div',{className:'metric'},$('span',{className:'eyebrow'},label),$('strong',{className:cls},value),$('small',null,sub));
function chartScale(...args){return domains.plots.chartScale(...args)}
const axisMoney=v=>{let a=Math.abs(v),digits=a>=1?2:4,format=axis80Format({maximumFractionDigits:digits});return (v<0?'−':'')+'$'+(a>=1e6?format.format(a/1e6)+'m':a>=1000?format.format(a/1000)+'k':format.format(a));};
const chartDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
function gainReadout58(...args){return domains.plots.gainReadout58(...args)}
class ValueChart extends R.Component{
 constructor(p){super(p);this.state={index:null}}
 remember52=node=>{
  if(!node)return;
  node.read52=()=>this.props.dates?.[this.state.index]||null;
  node.restore52=date=>{
   const index=date?this.props.dates?.indexOf(date):-1;
   if(index>=0)this.setState({index});
  };
 }
 render(){
 const {values,labels,dates,priceMode,withoutDividends,color='var(--accent)'}=this.props;
 const W=360,H=this.props.compact?108:this.props.currentAmount?172:195,L=63,T=13,B=H-30,RX=W-11;
 const {percent65,dividends65,staking65,benchmark65,benchmarkName65}=this.props;
 const payouts=staking65?.some(Boolean)?(dividends65?.some(Boolean)?'payouts':'staking'):'dividends';
 const format=percent65?v=>rate341(v,true):v6Sign,axis=percent65?v=>Number(v.toFixed(3))+'%':axisMoney;
 const scale=chartScale(values.concat(withoutDividends||[],benchmark65?.filter(Number.isFinite)||[]));
 const y=v=>B-(B-T)*(v-scale.lo)/(scale.hi-scale.lo),x=i=>L+(RX-L)*i/Math.max(1,values.length-1);
 const points=series=>series.map((v,i)=>[x(i),y(v)]);
 const pathFor=coords=>coords.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
 const pts=points(values),path=pathFor(pts),dashed=withoutDividends&&points(withoutDividends);
 const idx=Math.max(0,Math.min(values.length-1,this.state.index??values.length-1)),p=pts[idx],select=e=>{let rect=e.currentTarget.getBoundingClientRect(),client=e.clientX??e.touches?.[0]?.clientX;if(client==null||!rect.width)return;let xv=(client-rect.left)/rect.width*W;this.setState({index:Math.max(0,Math.min(values.length-1,Math.round((xv-L)/(RX-L)*Math.max(1,values.length-1))))})},dateAt=i=>dates?.[i]||labels?.[Math.round(i/Math.max(1,values.length-1)*Math.max(0,labels.length-1))]||'',short=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v))?new Intl.DateTimeFormat('en-US',{month:'short',...(dates&&dates.length<=92&&Date.parse(dates.at(-1))-Date.parse(dates[0])<=92*86400000?{day:'numeric'}:{year:'2-digit'}),timeZone:'UTC'}).format(new Date(v+'T00:00:00Z')):v;
 const date=dateAt(idx),caption=/^\d{4}-\d{2}-\d{2}$/.test(date)?chartDate.format(new Date(date+'T00:00:00Z')):date;
 const amount=percent65?format(values[idx]):priceMode?displayPrice(values[idx]):usd(values[idx]);
 const benchValue=benchmark65&&(benchmark65[idx]==null?'—':format(benchmark65[idx]));
 const reading=(dashed?'With '+payouts+' '+amount+' · Without '+payouts+' '+format(withoutDividends[idx]):amount)+(benchmark65?' · '+benchmarkName65+' '+benchValue:'');
 const chartLabel=dashed?'Gain / loss, solid with '+payouts+' and dashed without '+payouts:this.props.comparisonName65?this.props.comparisonName65+' versus '+benchmarkName65+' in percent':'Value chart';
 return $('div',{className:'chart','data-memory52':'chart',ref:this.remember52},
  dashed?gainReadout58(caption,values[idx],withoutDividends[idx],format,payouts,dividends65[idx],staking65[idx]):
   $('div',{className:'chart-readout'},$('span',null,caption),idx===values.length-1&&this.props.currentAmount===amount?null:$('b',null,amount)),
  benchmark65&&$('div',{className:'bench65'},benchmarkName65+' · '+benchValue),
  this.props.detail?.(idx),
  $('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`${chartLabel}, ${axis(scale.lo)} to ${axis(scale.hi)}. Use the slider to inspect dates.`,onClick:select,onMouseMove:e=>{if(e.buttons===1)select(e)},onTouchStart:select,onTouchMove:select,style:{touchAction:'pan-y pinch-zoom'}},scale.ticks.filter((_,i,a)=>!this.props.compact||!i||i===a.length-1||i===Math.floor(a.length/2)&&a.length>3).map(v=>$('g',{key:'tick-'+v},$('line',{x1:L,y1:y(v),x2:RX,y2:y(v),stroke:'var(--chart-grid)',strokeWidth:.6,strokeDasharray:'3 4'}),$('text',{x:L-7,y:y(v)+3.5,textAnchor:'end',fill:'var(--muted)',fontSize:12},(priceMode&&Math.abs(v)<.01?displayPrice(v):axis(v))))),
   !dashed&&$('path',{d:path+` L${pts.at(-1)[0]},${B} L${pts[0][0]},${B} Z`,fill:color,fillOpacity:.09}),
   $('path',{d:path,fill:'none',stroke:color,strokeWidth:2.2,strokeLinejoin:'round',strokeLinecap:'round'}),
   benchmark65&&$('path',{d:benchmark65.map((v,i)=>v==null?'':(i&&benchmark65[i-1]!=null?'L':'M')+x(i).toFixed(2)+','+y(v).toFixed(2)).join(' '),
    fill:'none',stroke:'var(--warning)',strokeWidth:2,strokeDasharray:'1 4',strokeLinecap:'round'}),
   benchmark65&&benchmark65.map((v,i)=>v!=null&&(i===idx||benchmark65[i-1]==null&&benchmark65[i+1]==null)&&
    $('circle',{key:'bench'+i,cx:x(i),cy:y(v),r:3,fill:'var(--warning)'})),
   dashed&&$('path',{d:pathFor(dashed),fill:'none',stroke:'var(--muted)',strokeWidth:2,strokeDasharray:'6 4',strokeLinejoin:'round'}),
   $('line',{x1:p[0],x2:p[0],y1:T,y2:B,stroke:'var(--chart-marker)',strokeDasharray:'3 3',strokeWidth:.8}),
   dashed&&$('circle',{cx:p[0],cy:dashed[idx][1],r:3.5,fill:'var(--surface)',stroke:'var(--muted)',strokeWidth:1.7}),
   $('circle',{cx:p[0],cy:p[1],r:3.5,fill:color,stroke:'var(--chart-marker)',strokeWidth:1}),[0,Math.floor((values.length-1)/2),values.length-1].filter((v,i,a)=>a.indexOf(v)===i).map((v,i,a)=>$('text',{key:'date-'+v,x:x(v),y:H-9,fill:'var(--muted)',fontSize:12,textAnchor:i===0?'start':i===a.length-1?'end':'middle'},short(dateAt(v))))),$('input',{type:'range',min:0,max:Math.max(0,values.length-1),step:1,value:idx,'aria-label':'Inspect chart date','aria-valuetext':caption+' · '+reading,onChange:e=>this.setState({index:Number(e.target.value)}),className:'chart-scrubber'}),this.props.onInspect&&button('View '+dateAt(idx)+' transactions',()=>this.props.onInspect(idx),'text'))}}
function chart(...args){return domains.plots.chart(...args)}

function categoryRing(...args){return domains.plots.categoryRing(...args)}

function barPlot(...args){return domains.plots.barPlot(...args)}
function table(...args){return domains.fields.table(...args)}
function progress(...args){return domains.fields.progress(...args)}
function projection(p,start){let mr=Math.pow(1+p.rate/100,1/12)-1, vals=[start],v=start;for(let i=1;i<=Math.round(p.years*12);i++){v=v*(1+mr)+p.monthly;if(i%12===0||i===Math.round(p.years*12))vals.push(v)}return vals}

const exchangeFields=['id','date','destinationDate','type','account','to','amount','symbol','units','price','fee','category','note'];
function csvCells28(...args){return domains.exchange.csvCells28(...args)}

const fingerprint=t=>JSON.stringify(exchangeFields.slice(1).map(k=>t[k]??''));



function accountReview(...args){return domains.exchange.accountReview(...args)}
// exchange preserves original IDs, category definitions and audit metadata.
function axis78ImportAudit(...args){return domains.exchange.axis78ImportAudit(...args)}
function prepareAccounts(...args){return domains.exchange.prepareAccounts(...args)}
function portableImport(...args){return domains.exchange.portableImport(...args)}
function importPreview(...args){return domains.exchange.importPreview(...args)}


function reconciliationPreview(...args){return domains.exchange.reconciliationPreview(...args)}
function exchangeRows(...args){return domains.exchange.exchangeRows(...args)}
function exchangeAccounts(...args){return domains.exchange.exchangeAccounts(...args)}
function portableExport(...args){return domains.exchange.portableExport(...args)}
const hasExchangeChanges=p=>!!(p&&(p.added.length||p.updated?.length||p.newAccounts?.length||p.categoryChanges||p.metadataChanges||p.auditChanges));
function exchangeCSV(...args){return domains.exchange.exchangeCSV(...args)}
function downloadReport(headers,rows,name){const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';downloadText([headers,...rows].map(r=>r.map(cell).join(',')).join('\r\n'),name+'.csv','text/csv')}
function downloadText(text,name,type){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}

// History lives in this unlocked app instance. Keep component selections and
// disclosure paths, never DOM nodes, file contents, form values or credentials.
function landmarks52(){
 const result=new Map(),seen=new Map();
 if(typeof document==='undefined')return result;
 for(const node of document.querySelectorAll('main .content details, main .content [data-memory52]')){
  const parts=[];
  for(let el=node;el&&!el.classList.contains('content');el=el.parentElement){
   if(el.tagName==='DETAILS')parts.unshift(el.querySelector('summary')?.textContent||'');
   else if(el.hasAttribute('aria-label')&&['SECTION','ARTICLE','DIV'].includes(el.tagName))parts.unshift(el.getAttribute('aria-label'));
  }
  const path=JSON.stringify([node.dataset.memory52||'fold',...parts]);
  const i=seen.get(path)||0;seen.set(path,i+1);
  result.set(path+i,node);
 }
 return result;
}
function capture52(){
 const map=new Map();
 for(const [k,node] of landmarks52()){
  if(node.tagName==='DETAILS'){if(node.open)map.set(k,true)}
  else if(node.read52)map.set(k,node.read52());
 }
 return map;
}
function restore52(app,token,scroll,memory){
 const done=new WeakSet();
 function pass(index){
  if(app.routeToken!==token||app.alive===false)return;
  if(memory?.size){
   for(const [k,node] of landmarks52()){
    if(done.has(node)||!memory.has(k))continue;
    done.add(node);
    if(node.tagName==='DETAILS')node.open=true;
    else node.restore52?.(memory.get(k));
   }
  }
  window.scrollTo(0,scroll);
  // Nested lazy sections mount after their parent's toggle.
  if(index<(memory?.size?3:1)&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>pass(index+1));
 }
 pass(0);
}

class App extends R.Component{
 constructor(p){super(p);this.state={data:load(),page:p?.start27==='join'?'sync':p?.start27==='restore'?'backupTools':'overview',axis65BackupTab:p?.start27==='restore'?'restore':'backup',activityView:axis21ActivityView(),accountExpanded:{},dashboardAccountExpanded:{},period:30,historyFrom:'',historyTo:'',activityFrom:'',activityTo:'',activityAccount:'',activitySearch:'',activityPage:0,selectedMonth:month(),modal:null,txType:'expense',toast:'',cloud:null,config:{url:'',key:''},busy:false,saveStatus:'Saved',activityBulk:false,categoryPresentation:categoryPresentation(),v6HomeExtras:(()=>{try{return localStorage.getItem('folio-v6-home-extras')==='true'}catch{return false}})()};if(p?.start27==='join')this.syncDraft={mode:'join'};this.file={current:null};this.backStack=[];this.forwardStack=[];this.syncTimer=null;this.marketKey=window.FolioVault.marketPrefs?.().key||'';this.autoPrices=window.FolioVault.marketPrefs?.().auto!==false;this.lastQuoteAttempt=window.FolioVault.marketPrefs?.().lastAttempt||0;}
 componentDidUpdate(_,prev){
  observe49(this,prev);
  if(prev.page!=='overview'&&this.state.page==='overview'&&this.state.quick49&&this.state.week49!==UX.week()){
   this.setState({quick49:this.tally49||this.state.quick49,week49:UX.week(),start49:0});
  }
 }
 componentDidMount(){this.alive=true;load49(this);this.startupNotBefore=Date.now()+1800;this.syncTick=()=>this.startupPrices();this.startupTimer=setTimeout(this.syncTick,1800);this.syncTimer=setInterval(this.syncTick,30000);window.addEventListener('online',this.syncTick);window.addEventListener('focus',this.syncTick);document.addEventListener('visibilitychange',this.syncTick);}
 componentWillUnmount(){this.alive=false;this.quoteController66?.abort();this.fillController66?.abort();this.marketKey='';clearInterval(this.syncTimer);clearTimeout(this.startupTimer);clearTimeout(this.timer);window.removeEventListener('online',this.syncTick);window.removeEventListener('focus',this.syncTick);document.removeEventListener('visibilitychange',this.syncTick);}
 
 
 
 

 
 
 
 

 notify(msg){this.setState({toast:msg});clearTimeout(this.timer);this.timer=setTimeout(()=>this.setState({toast:''}),4500)}
 async save(data,options){if(this.saving)throw Error('A save is in progress. Please wait.');data=v106Migrate(data);data=options?.forceRecovery&&options?.requireUnlinked?window.AxisActivityAudit.compact(data):window.AxisActivityAudit.record(this.state.data,data,{at:new Date().toISOString(),makeId:()=>crypto.randomUUID(),source:options?.auditSource||'local'});validate(data);this.saving=true;let committed=false;this.setState({busy:true,saveStatus:'Saving encrypted records…'});try{await window.FolioVault.save(data,options);committed=true;this.setState({data,saveStatus:'Saved'});}catch(err){this.setState({saveStatus:'Save failed — records not committed'});throw Error('Could not save: '+(err.name==='QuotaExceededError'?'Device storage is full.':err.message)+'. Records were not confirmed.');}finally{this.saving=false;this.setState({busy:false});if(committed&&window.FolioVault.linked()&&!String(this.state.syncStatus||'').startsWith('Sync paused'))this.setState({syncStatus:'Sync pending · saved on device'});}}
 change(k,arr){return this.save({...this.state.data,[k]:arr})}
 routeSnapshot(){const z=this.state,keys=['page','panel181','start49','axis57Holding','axis163Sort','axis163Direction','axis163HistoricalSort','axis163HistoricalDirection',
  'view33','period41','incomePick182','incomeYear182','quarter182','analysisMonth26','compare41','percent41','trading41','left41','right41','tool41','reportPeriod','axis46InsightsView','date18','axis63ReconcileArchived',
  'flow181','incomeView82','strategy82','calendarEstimates74','include83','find85','edit181','restore18','dashboardChart','dashboardAccountExpanded','accountExpanded','accountSearch','householdOwner','detailAccount','detailPeriod','detailHistoryPage','detailGainPeriod','detailGainMode','detailChartTab','detailAssetTab','detailAssetSort','detailHoldingAccount','detailHoldingSelected','detailOrigin','detailAnalysisMonth','detailAnalysisYear','detailAnalysisLevel','detailAnalysisSelection','assetRange','assetGainMode','assetChartTab','loanId','accountOwner','showArchived','period','historyFrom','historyTo','selectedMonth',...Object.keys(z).filter(k=>/^(activity|perf|valuation|analytics|expenseTimeline|v6BudgetTab|budgetPeriod|intel|cashflow|autoTab|v6TrendKind|v82Timeline|v7Comparison|v7Compare|v7Attribution|planTab|reconcileAccount|axis65HealthTab|axis65BackupTab|axis65SyncTab|axis65ExchangeTab|axis45Month|axis46InsightsView|axis43GoalMonths|axis48TravelFrom|axis48TravelTo|axis48TripFilter|axis48TravelSelected|travelTile25|historyPeriod25|axis49CashOwner|axis50IncomeCategory|axis50IncomeSub|axis50ExpenseCategory|axis50ExpenseSub)/.test(k))];
  return {values:Object.fromEntries([...new Set(keys)].map(k=>[k,z[k]])),scroll:window.scrollY||0,memory:capture52()}
 }
 navigateRoute(values,scroll=0,memory=null){
  const token=this.routeToken=(this.routeToken||0)+1;
  this.replaying52=memory!==null;
  this.setState({...activityDefaults,edit49:false,panel181:false,status18:false,find85:'',flow181:this.state.flow181||'forecast',edit181:false,sort181:false,histSort181:false,detailAccount:'',detailPeriod:30,detailGainPeriod:30,detailGainMode:'total',detailChartTab:'balance',detailAssetTab:'holdings',detailAssetSort:'allocation',detailHoldingAccount:'',detailHoldingSelected:'',detailAnalysisMonth:'all',detailAnalysisYear:iso().slice(0,4),detailAnalysisLevel:'category',detailAnalysisSelection:{},assetRange:30,assetGainMode:'total',assetChartTab:'value',detailHistoryPage:0,loanId:'',dashboardAccountExpanded:{},accountExpanded:{},accountSearch:'',...values,modal:null,quotePreview:null,exportFilters:{},accountReview:null,exchangePreview:null},()=>{
   this.replaying52=false;
   restore52(this,token,scroll,memory);
  });
 }
 go(page,extra={}){if(page==='budget'&&extra.v6BudgetTab==='health')page='health';if(page==='cashflow'&&extra.flow181===undefined)extra={...extra,flow181:extra.cashflowCalendarDay?'calendar':this.state.flow181||'forecast'};if(page==='plan'&&extra.planTab==='cashflow'){page='cashflow';extra={flow181:extra.cashflowCalendarDay?'calendar':'forecast',...extra}}if(this.state.page===page&&!Object.keys(extra).length)return;this.backStack.push(this.routeSnapshot());if(this.backStack.length>100)this.backStack.shift();this.forwardStack=[];this.navigateRoute({page,...(page==='transactions'&&!Object.keys(extra).length?{activityView:axis21ActivityView()}:{}),...extra})}
 goBack(){if(this.state.modal){this.close();return}if(!this.backStack.length)return;this.forwardStack.push(this.routeSnapshot());let prev=this.backStack.pop();this.navigateRoute(prev.values,prev.scroll,prev.memory)}
 goForward(){if(!this.forwardStack.length)return;this.backStack.push(this.routeSnapshot());let next=this.forwardStack.pop();this.navigateRoute(next.values,next.scroll,next.memory)}
 openAccount(a){this.go('accountDetail',{detailAccount:a.id,detailPeriod:30,detailHistoryPage:0,detailOrigin:this.state.page==='investments'||this.state.page==='portfolioTools'?'investments':this.state.page==='accounts'?'accounts':'overview'})}
 openActivity(a){this.go('transactions',{...activityDefaults,activityAccount:a.id,activityYear:'all',activityMonth:'all'})}
 
 open(kind,item=null,draft=null){if(this.saving)return this.notify('Sync in progress. Try again.');this.setState({modal:{kind,item,draft},txType:item?.type==='income'&&isRecovery(item.category)?'reimbursement':item?.type||draft?.type||'expense'})}
 close(){this.setState({modal:null})}
 
 
 
 
 


 
 
 
 
 

 
 
 

 
 
 
 
 
 

 
 
 
 

 
 
 
 

 
 
 

 
  
 
 
 

 
 
 
 
 
 

 

 

 

 
 
 
 
 
 
 
 

}
// view composition. Existing ledger, import, vault and sync contracts remain intact.
const F6=window.FolioFinance,F7=window.FolioV7;
// Keep everyday filters focused on actual account owners; loan-only placeholders remain accessible under All owners and Loans.
const v6OwnerOptions=(s,page,selected='')=>{const eligible=s.accounts.filter(a=>!loanAccount(a)||['loans','loanDetail'].includes(page));const owners=new Set(eligible.map(accountOwner));if(selected)owners.add(selected);return ['',...[...owners].filter(Boolean).sort()]};
const v6Owner=(z)=>['budget','analytics','health','plan','review','accountTools','categoryTools','dataHealth'].includes(z.page)?'':z.householdOwner||'';
const v6OwnerMatch=(a,z)=>!v6Owner(z)||accountOwner(a)===v6Owner(z);
const v6Rows=(s,z)=>{if(!v6Owner(z))return s.transactions;const ids=new Set(s.accounts.filter(a=>v6OwnerMatch(a,z)).map(a=>a.id));return s.transactions.filter(t=>ids.has(t.account))};
const v6Sign=v=>(v>0?'+':'')+usd(v);
const v6Row=(title,subtitle,value,action,icon)=>$('button',{type:'button',className:'v6-row',onClick:action},icon&&navIcon(icon),$('span',{className:'v6-row-main'},$('b',null,title),subtitle&&$('small',null,subtitle)),$('span',{className:'v6-row-value'},value),$('span',{'aria-hidden':true,className:'v6-chevron'},'›'));
const v6Scope=(s,z)=>new Set(s.accounts.filter(a=>v6OwnerMatch(a,z)).map(a=>a.id));
const v6HistoryCache=new WeakMap();
function v6NetHistory(...args){return domains.selectors.v6NetHistory(...args)}
// attribute income to its economic source, independently of its posting account.
const v102LendingPrefix='view:coinbase-lending:',v102Kinds=new Set(['interest','dividend','staking','lending']),v102Fields=['earningsSourceAccount','earningsKind','earningsAttribution'];
const v102Parent=x=>typeof x==='string'&&x.startsWith(v102LendingPrefix)?x.slice(v102LendingPrefix.length):x;
const v102Strip=t=>{const x={...t};for(const k of v102Fields)delete x[k];return x;};
const v102Meta=t=>Object.fromEntries(v102Fields.filter(k=>t[k]!==undefined).map(k=>[k,t[k]]));


function v102Context(...args){return domains.exchange.v102Context(...args)}

function v102Effective(...args){return domains.exchange.v102Effective(...args)}
function v102Migrate(...args){return domains.exchange.v102Migrate(...args)}
function v102Rewards(...args){return domains.exchange.v102Rewards(...args)}

function v101AccountGrowth(...args){return domains.investments.v101AccountGrowth(...args)}
function v101GrowthValue(balance,r,group=false){
 return $('span',{className:'v101-account-amount'},$(group?'strong':'span',{className:'v101-balance'},usd(balance)),r&&$('small',{className:'v111-growth '+color181(r.gain),title:quality41(r),'aria-label':(r.k==='all'?'Lifetime':label41(r.k))+' net earnings and investment growth '+amount41(r)},amount41(r)+' · '+label41(r.k)));
}
function accountCaption84(...args){return domains.accounts.accountCaption84(...args)}

function axis77TransitCard(app,s,z){const rows=F6.pendingTransfers(s.transactions,iso(),v6Scope(s,z)),names=new Map(s.accounts.map(a=>[a.id,a.name]));return rows.length?card('Transfers in transit',rows.length+' incomplete posting pairs in the recorded ledger',...rows.slice(0,8).map(t=>v6Row(names.get(t.source)+' → '+names.get(t.destination),t.direction+' · '+t.sourceDate+' → '+t.destinationDate,usd(t.amount),()=>{const item=s.transactions.find(x=>x.id===t.id);if(item)app.setState({modal:{kind:'transactionDetail',item}});},'transactions')),rows.length>8&&fold('More transfers',...rows.slice(8).map(t=>v7Line(names.get(t.source)+' → '+names.get(t.destination),usd(t.amount)))),$('p',{className:'fine'},'Posting dates only. Not confirmation that funds are pending at the bank.')):null;}

function funding24(app,account){
 const z=app.state,s=z.data,accounts=axis13Scope(s,z,account);
 const virtual=account&&accounts[0]?.virtualLending;
 const fund=F6.cashFunding(s.transactions,new Set(scope29(s,accounts).filter(a=>!a.virtualLending).map(a=>a.id)),'',iso());
 return fold('Recorded funding & income',
  virtual?hint18('Lending deposits and withdrawals are recorded as token purchases and sales.'):v7Line('Lifetime net cash transfers',usd(fund.net)),
  hint18('Transfers exclude trades and may differ from contributions.'),
  v6Row('Trades & dividends','Investment transactions','',()=>app.go('transactions',{...activityDefaults,activityAccount:account,activityInvestment:true,activityOwner:v6Owner(z)}),'transactions'),
  v6Row('Asset prices','Latest saved prices','',()=>app.go('valuations',{valuationSymbol:''}),'investments'))
}
function targetKey26(t){return JSON.stringify([t.account||'',String(t.symbol||'').trim().toUpperCase()])}
function targetsFor26(s,account){return account?(s.targets||[]).filter(t=>t.account===account&&!isYield40(t.symbol)):[]}
function targetAssets65(s,z,account,end=iso()){
 if(!account)return [];
 const assigned=new Set(targetsFor26(s,account).map(t=>t.symbol));
 const holdings=marketSnapshot34(s,z,end,account).holdings;
 return [...new Set(holdings.map(h=>h.symbol).filter(sym=>sym&&!isYield40(sym)))]
  .sort((a,b)=>a.localeCompare(b)).map(symbol=>({symbol,assigned:assigned.has(symbol)}));
}
class TargetAsset65 extends R.Component{
 constructor(props){
  super(props);
  const {s,z,account,symbol}=props;
  const choices=targetAssets65(s,z,account);
  const selected=symbol?choices.some(x=>x.symbol===symbol)?symbol:'_new_':
   choices.some(x=>!x.assigned)?'':'_new_';
  this.state={selected,ticker:selected==='_new_'?symbol:''};
 }
 render(){
  const {s,z,account,symbol}=this.props,{selected,ticker}=this.state;
  const choices=targetAssets65(s,z,account),manual=selected==='_new_';
  return $('div',{className:'stack'},
   $('label',{className:'field'},$('span',null,'Asset'),
    $('select',{'aria-label':'Asset',name:manual?undefined:'symbol',required:true,value:selected,onChange:e=>this.setState({selected:e.target.value})},
     $('option',{value:'',disabled:true},'Select an asset'),
     ...choices.map(x=>{
      const taken=x.assigned&&x.symbol!==symbol;
      return $('option',{value:x.symbol,key:x.symbol,disabled:taken},x.symbol+(taken?' · Target set':''));
     }),
     $('option',{value:'_new_'},'+ Enter another ticker'))),
   manual&&$('label',{className:'field'},$('span',null,'Ticker'),
    $('input',{name:'symbol',type:'text',autoCapitalize:'characters',autoComplete:'off',maxLength:100,required:true,
     value:ticker,onChange:e=>this.setState({ticker:e.target.value})})));
 }
}
function targetRow66(app,account,x,target){
 const {symbol,actual,gap,dollars}=x;
 const delta=gap===null?'—':(gap>0?'+':'')+gap.toFixed(1);
 const cells=[
  $('b',null,symbol),$('span',null,pct(actual)),
  $('span',{className:target?'':'set66'},target?pct(target.weight):'+ Set'),
  $('span',null,delta),$('span',{className:'arrow66','aria-hidden':true},'›'),
  $('span',{className:'track66','aria-hidden':true},
   $('span',{style:{width:pct(actual)}}),
   target&&$('i',{style:{left:pct(target.weight)}}))
 ];
 const label=symbol+', actual '+pct(actual);
 if(!target)return $('button',{key:symbol,type:'button',className:'weight66',
  'aria-label':'Set target for '+label,onClick:()=>app.open('targets',null,{account,symbol})},cells);
 return $('details',{key:symbol},
  $('summary',{className:'weight66','aria-label':label+', target '+pct(target.weight)+', gap '+delta+' percentage points'},cells),
  dollars!==null&&$('div',{className:'adjust66'},'Hypothetical adjustment',$('b',null,v6Sign(dollars))),
  $('div',{className:'actions66'},
   button('Edit',()=>app.open('targets',target),'secondary',{'aria-label':'Edit '+symbol+' target'}),
   button('Remove',()=>app.remove('targets',target),'danger text',{'aria-label':'Remove '+symbol+' target'})));
}
function targets24(app,account,q){
 const s=app.state.data,rows=targetsFor26(s,account),old=s.targets.filter(t=>!t.account&&!isYield40(t.symbol));
 const name=axis13Scope(s,app.state,account)[0]?.name;
 const assigned=new Map(rows.map(t=>[t.symbol,t]));
 const reason=q.missing||q.stale?'Refresh prices to see adjustments.':
  !q.invested?'Adjustments need a positive invested balance.':
  q.drift.some(x=>x.target===null)?'Set a target for each holding, including 0% if needed.':'Targets must total 100% for adjustments.';
 return $('div',{key:account||'all',className:'targets66'},
  !account&&pick18('Target account','',[['','Select account'],...axis13Scope(s,app.state).map(a=>[a.id,a.name])],v=>app.setState(axis79ScopeUpdate(v))),
  account&&q.drift.length>0&&$('div',{className:'weights66',role:'group','aria-label':'Actual versus target portfolio weights'},
   $('div',{className:'weight66 headings66','aria-hidden':true},$('span',null,'Asset'),$('span',null,'Actual'),$('span',null,'Target'),$('span',null,'Gap (pp)')),
   ...q.drift.map(x=>targetRow66(app,account,x,assigned.get(x.symbol)))),
  account&&!q.validTargets&&q.drift.length>0&&hint18(reason),
  account&&$('div',{className:'actions66'},
   button('+ Set target',()=>app.open('targets',null,{account}),'secondary'),
   button('Rebalance ›',()=>app.setState({tool41:'rebalance'}),'primary',{'aria-label':'Rebalance account'})),
  old.length>0&& !v6Owner(app.state)&&fold('Saved portfolio weights',hint18('Reference only. These weights do not affect account targets.'),
   ...old.map(t=>v7Line(t.symbol,pct(t.weight))),
   account&&!rows.length&&button('Copy to '+name,()=>{
    if(app.state.data===s&&confirm('Copy these weights to '+name+'?'))app.structure({...s,targets:[...s.targets,...old.map(t=>({...t,account}))]},'Targets copied to '+name);
   },'secondary')))

}




// adds compact read-only sections to existing screens; no navigation or vault migration.
const v7API={reportingCash:combinedBalances341,marketHolding:h=>!isYield40(h.symbol),priceObservation:observation34,ledger,breakdown,chronological,reviewed,duplicates:F6.duplicates};
// Separate bounded view caches, never serialized or used by validation, import or sync.
const axis80ViewCache=new WeakMap();
function axis80Memo(...args){return domains.selectors.axis80Memo(...args)}
function axis80Snapshot(...args){return domains.selectors.axis80Snapshot(...args)}
function axis80DashboardModel(...args){return domains.selectors.axis80DashboardModel(...args)}
const v7Line=(label,value)=>$('div',{className:'cash-row'},$('span',null,label),$('b',null,value));

function v7PriceCard(app,all=false){const s=app.state.data,z=app.state,accounts=portfolioAccounts(s).filter(a=>v6OwnerMatch(a,z)),account=accounts.find(a=>a.id===z.perfAccount),l=all?ledger(s,iso()):lendingView(s,ledger(s,iso())),ids=new Set(accounts.map(a=>a.id)),hs=l.holdings.filter(h=>h.symbol!==lendingSymbol&&(all||ids.has(h.account)&&(!account||h.account===account.id))),p=F7.priceCoverage(s.transactions,hs,iso(),axis20Ordered(s),t=>observation34(s,t)),names=new Map(displayAccounts(s).map(a=>[a.id,a.name]));return card('Valuation coverage','Latest recorded trade or price observation · as of '+iso(), $('div',{className:'big'},p.percent===null?'—':p.percent.toFixed(1)+'%'),$('small',null,'Share of recorded holdings value priced within 7 calendar days (not live quotes).'),v7Line('Recent value',usd(p.recent)),v7Line('Stale value',usd(p.stale)),v7Line('Stale / missing positions',p.staleCount+' / '+p.missing), (p.staleCount>0||p.missing>0)&&fold('Review stale or missing observations',...p.positions.filter(h=>h.status!=='Recent').slice(0,30).map(h=>v7Line(h.symbol+' · '+(names.get(h.account)||h.account)+' · '+(h.observed||'No observation'),usd(h.value))),button('Download all coverage (CSV)',()=>downloadReport(['Symbol','Account','Value','Observation','Age days','Status'],p.positions.map(h=>[h.symbol,names.get(h.account)||h.account,h.value,h.observed,h.age,h.status]),'axis-price-coverage'),'text')),app.state.page!=='valuations'&&button('Asset prices',()=>app.go('valuations'),'text'));}


// reuse existing compact transaction row style
const v7Row=v6Row;

// compact first-level screens; optional legacy tools keep their existing functionality.

const v8Gain=(v)=>$('b',{className:color181(v)},v6Sign(v));
function v8PeriodComparison(s,end=iso()){
 const accounts=portfolioAccounts(s),one=performanceData(s,1,end),week=performanceData(s,7,end),drows=lendingPerformanceRows(s,one.rows),wrows=lendingPerformanceRows(s,week.rows),l=totals29(s,lendingView(s,ledger(s,end)));
 // Index each period once. Income-only rows never count as positions.
 function byAccount(rows){
  const groups=new Map();
  for(const r of rows)if(r.position){
   if(!groups.has(r.account))groups.set(r.account,[]);
   groups.get(r.account).push(r);
  }
  return groups
 }
 const daily=byAccount(drows),weekly=byAccount(wrows);
 const summarize=(rows,id,cutoff)=>{
  const positions=rows.get(id)||[];
  const priced=positions.filter(r=>!r.stale&&!r.openingStale);
  return {
   gain:priced.length?money(priced.reduce((n,r)=>n+r.values.at(-1)-r.income,0)):null,
   has:priced.length>0,carried:priced.length<positions.length,
   included:priced.length,count:positions.length,
   missingCurrent:positions.filter(r=>r.stale).map(r=>r.symbol),
   missingOpening:positions.filter(r=>r.openingStale).map(r=>r.symbol),
   quotes:positions.filter(r=>r.stale||r.openingStale).map(r=>({symbol:r.symbol,last:r.lastPrice,opening:r.openingQuote,missing:!!r.openingStale,stale:r.stale})),
   earlier:[...new Set(priced.map(r=>r.openingQuote).filter(d=>d&&d<cutoff))].sort()
  };
 };
 return accounts.map(a=>({a,value:l.balances[a.id]||0,daily:summarize(daily,a.id,one.dates[0]),weekly:summarize(weekly,a.id,week.dates[0])}));
}

function priceCoverage32(app,details,keys){
 const summaries=keys.map((k,i)=>{
  const reports=details.map(d=>d.values[i]);
  const total=reports.reduce((n,r)=>n+r.positions,0),fresh=reports.reduce((n,r)=>n+r.covered,0);
  return total?label41(k)+' '+fresh+'/'+total:null;
 }).filter(Boolean);
 const affected=details.filter(d=>d.values.some(r=>r.issues.length||r.earlier||r.invalid||r.counts.staleTransfer));
 if(!affected.length&&!summaries.length)return null;
 return lazy18(['Price coverage',...summaries].join(' · '),()=>{
  const products=new Map(products40(app.state.data).map(p=>[p.id,p.name]));
  return stack18(
   ...affected.map(({a,values})=>{
    const bySymbol=new Map(),notes=[];
    for(const r of values){
     for(const {symbol,reason} of r.issues){
      if(!bySymbol.has(symbol))bySymbol.set(symbol,[]);
      bySymbol.get(symbol).push(label41(r.k)+' '+reason);
     }
     if(r.earlier)notes.push(label41(r.k)+' · Previous close '+r.priorDates.map(date341).join(', '));
     if(r.counts.missingTransfer||r.counts.staleTransfer)notes.push(label41(r.k)+' · '+(r.counts.missingTransfer?'Missing':'Older')+' in-kind transfer price');
    }
    return $('div',{className:'coverage32',key:a.id},$('b',null,a.name),
     ...[...bySymbol].map(([symbol,reasons])=>$('div',{key:symbol},$('strong',null,(products.get(symbol)||symbol===lendingSymbol&&'USDC Lending'||symbol)+' · '),reasons.join(' · '))),
     ...notes.map(note=>sub(note)));
   }),
   summaries.length>0&&sub('Counts show positions with comparable prices, including closed positions. Estimates use the last saved price on or before each date.'),
   button('Update prices now',()=>app.refreshPrices(false),'secondary',{disabled:!!app.state.quoteLoading||!!app.state.busy}),
   button('Review saved prices',()=>app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:details.length===1?details[0].a.id:''}),'text'));
 });
}
function trading27(...args){return domains.investments.trading27(...args)}


// Retain original account editor/activity content, but put it behind optional folds.
// one chart viewport per detail page, with a shared time range.
function v81Children(e){return R.Children?R.Children.toArray(e.props.children).filter(Boolean):(e.children||[]).flat(Infinity).filter(Boolean)}
function v81HistoryPanel(app,s,accounts,sym,observations){
 const z=app.state,period=z.assetRange||30,active=z.assetChartTab||'value',mode=z.assetGainMode||'total';
 const tabs=(name,css,items,current,key)=>$('div',{className:css,role:'group','aria-label':name},
  ...items.map(([value,label])=>button(label,()=>app.setState({[key]:value}),current===value?'selected':'text',{'aria-pressed':current===value})));
 const labels=d=>[d[0],d[Math.floor(d.length/2)],d.at(-1)];
 let description,content;
 if(active==='price'){
  const prices=observations.filter(o=>period==='all'||o.date>=dayShift(iso(),-Number(period))),dates=prices.map(p=>p.date);
  description='Recorded unit prices only';
  content=prices.length?$('div',{className:'chart-frame'},$(ValueChart,{key:sym+'-'+period,values:prices.map(p=>p.price),labels:labels(dates),dates,priceMode:true})):$('p',{className:'fine'},'No recorded prices in this range.');
 }else{
  const h=v8AssetHistory(s,accounts,sym,period);
  if(active==='gain'){
   description=mode==='total'?'Cumulative gain / loss':mode==='realized'?'Trading gains on sold shares':'Price gains on shares still held';
   const detail=i=>{
    const other=money(h.earnings[i]-h.dividends[i]-h.staking[i]);
    if(mode==='total'&&!other)return null;
    const parts=mode==='total'?['Trading '+v6Sign(money(h.realized[i]+h.unrealized[i]))]:
     ['Total '+v6Sign(h.total[i]),'Dividends '+usd(h.dividends[i])];
    if(mode!=='total'&&h.staking[i])parts.push('Staking '+usd(h.staking[i]));
    if(other)parts.push('Other earnings '+v6Sign(other));
    return $('p',{className:'fine',role:'status'},parts.join(' · '));
   };
   content=$('div',null,
    tabs('Gain components','segmented-control account-gain-modes',gainModes58,mode,'assetGainMode'),
    gainPlot58(sym+'-'+period,h,mode,detail));
  }else{
   description=accounts.length===1?'Market value in this account':'Market value across selected accounts';
   content=chart(h.values,labels(h.dates),h.dates);
  }
 }
 return $('section',{className:'card v81-history-panel'},$('h2',null,'History'),
  tabs('Chart type','v81-chart-tabs segmented-control',[['value','Value'],['gain','Gain / loss'],['price','Price']],active,'assetChartTab'),
  tabs('Chart time range','v81-chart-period segmented-control',gainRanges58,period,'assetRange'),
  $('p',{className:'muted v81-chart-description'},description),$('div',{className:'v81-chart-body',key:active},content));
}

function v8AssetHistory(s,account,sym,period=30,end=iso()){
 const accounts=Array.isArray(account)?account:[account],ids=new Set(scope29(s,accounts).map(a=>a.id));
 const sources=new Set(accounts.map(a=>a.virtualLending?a.parent:a.id));
 return axis80Memo(s,['asset-history',[...ids].sort(),sym,period,end],()=>{
  // Replay this symbol across accounts so transfers retain basis and every
  // recorded price remains available. Scope positions and income separately.
  const events=axis20Ordered(s).filter(t=>t.date<=end&&trade(t.type)&&t.symbol===sym);
  const payouts=payouts57(s,ids,new Set([sym]),end).get(sym)||[];
  const tradeDate=events.find(t=>t.type!=='price'&&(sources.has(t.account)||sources.has(t.to)))?.date;
  const first=[tradeDate,payouts[0]?.row.date].filter(Boolean).sort()[0]||null;
  const start=period==='all'?(first?dayShift(first,-1):end):dayShift(end,-Number(period));
  const dates=[],values=[],realized=[],unrealized=[],total=[],withoutDividends=[],dividends=[],staking=[],earnings=[];
  for(let d=start;d<=end;d=dayShift(d,1))dates.push(d);
  let cursor=0,paid=0,staked=0,earned=0;
  const keys=[...sources].map(id=>posKey(id,sym));
  axis96Replay(s,dates,events,true).forEach((l,i)=>{
   // Start with lifetime payouts, even when the chart window starts later.
   while(cursor<payouts.length&&payouts[cursor].row.date<=dates[i]){
    const p=payouts[cursor++];earned+=p.row.amount;
    if(p.kind==='dividend')paid+=p.row.amount;
    if(p.kind==='staking')staked+=p.row.amount;
   }
   const hs=l.holdings.filter(h=>sources.has(h.account));
   const r=money(keys.reduce((n,key)=>n+(l.realizedByPosition[key]||0),0));
   const u=money(hs.reduce((n,h)=>n+h.value-h.basis,0));
   values.push(money(hs.reduce((n,h)=>n+h.value,0)));
   realized.push(r);unrealized.push(u);dividends.push(money(paid));staking.push(money(staked));earnings.push(money(earned));
   total.push(money(r+u+earnings[i]));
   withoutDividends.push(money(total[i]-dividends[i]-staking[i]));
  });
  return {dates,values,total,withoutDividends,realized,unrealized,dividends,staking,earnings,first};
 });
}


// metadata-driven approved category taxonomy. No change to the cash/trade ledger.
function v82Hierarchy(...args){return domains.categories.v82Hierarchy(...args)}
const v82MetaCache=new WeakMap();
function v82MetaIndex(...args){return domains.categories.v82MetaIndex(...args)}
function v82SubOptions(...args){return domains.categories.v82SubOptions(...args)}
function v82Subcategory(...args){return domains.categories.v82Subcategory(...args)}
function v82RecordEdit(...args){return domains.categories.v82RecordEdit(...args)}
function v82CheckMigration(...args){return domains.categories.v82CheckMigration(...args)}
class V82CategoryFields extends R.Component{constructor(p){super(p);const {s,type,initial,reimbursement}=p,opts=v891EditorOptions(s,type,initial,reimbursement);this.state={cat:opts.includes(initial.category)?initial.category:opts[0]||'',sub:v82Subcategory(s,initial)};}render(){const {s,type,initial,reimbursement}=this.props,{cat,sub}=this.state,opts=v891EditorOptions(s,type,initial,reimbursement),subs=v82SubOptions(s,cat),value=subs.length===1?subs[0]:subs.includes(sub)?sub:'';return $('div',{className:'stack v82-classification'},$('label',{className:'field'},$('span',null,'Category'),$('select',{name:'category',value:cat,required:true,onChange:e=>this.setState({cat:e.target.value,sub:''})},categorySelectOptions(opts,type,s))),subs.length===1?$('input',{type:'hidden',name:'subcategory',value}):subs.length>1?$('label',{className:'field'},$('span',null,'Subcategory'),$('select',{name:'subcategory',value,onChange:e=>this.setState({sub:e.target.value})},$('option',{value:''},'Unspecified'),...subs.map(x=>$('option',{key:x,value:x},x)))):null);}}

function v82CategoryTotals(...args){return domains.categories.v82CategoryTotals(...args)}
function v82Drill(...args){return domains.categories.v82Drill(...args)}
function v82Rows(app,groups,kind,range,budgets=null,limitMultiplier=1){return $('div',{className:'category-list'},...groups.map(g=>{const b=budgets?.find(b=>b.category===g.name),suffix=budgets?' / '+(b?usd(money(b.limit*limitMultiplier)):'No limit set'):'';return $('details',{className:'category-group-row',key:g.name},$('summary',null,app.categoryLine(g,suffix),$('span',{className:'category-chevron','aria-hidden':true},'›')),$('div',{className:'category-children'},b&&b.limit>0&&progress(g.value,b.limit*limitMultiplier,g.value>b.limit*limitMultiplier?'#b65b5b':g.color),g.recovered>0&&$('p',{className:'fine'},'Reimbursements: '+usd(g.recovered)),button('View transactions',()=>v82Drill(app,kind,range,g.name),'text'),...(budgets?[button(b?'Edit monthly limit':'Set monthly limit',()=>app.open('budgets',b||{category:g.name}),'text'),b&&button('Remove limit',()=>app.remove('budgets',b),'text')]:[]),...g.rows.map(r=>$('div',{className:'category-sub-row',key:r.key},app.categoryLine(r),button('View transactions',()=>v82Drill(app,kind,range,g.name,r.key),'text')))));}));}





// direct dashboard, activity list, and transaction detail. Advanced screens remain intact.

function v83Cumulative(s,z,dates){const rows=v6Rows(s,z).filter(t=>t.date<=iso()).slice().sort(chronological);let i=0,inc=0,exp=0;const income=[],expenses=[];for(const d of dates){while(i<rows.length&&rows[i].date<=d){const f=breakdown(s,[rows[i++]]);inc+=Math.round(f.income*100);exp+=Math.round(f.expense*100);}income.push(inc/100);expenses.push(exp/100);}return {income,expenses};}
// optional signed balance distribution, using the same display ledger as account rows.
function v86Distribution(...args){return domains.plots.v86Distribution(...args)}
// Area-preserving binary treemap, splitting the longest side near half its weight.
// Coordinates are normalized to a 100 × 70 layout; every nonzero account gets a tile.
function v88Treemap(...args){return domains.plots.v88Treemap(...args)}
function axis80DistributionDetails(s,end=iso(),period=v111Pref('period')){return axis80Memo(s,['distribution-details',end,period],()=>{const current=totals29(s,axis80Snapshot(s,end).l),prior=totals29(s,axis80Snapshot(s,dayShift(end,-1)).l),month=totals29(s,axis80Snapshot(s,dayShift(end,-30)).l),accounts=displayAccounts(s),byReal=new Map(),last=new Map(),hold=new Map(),inv=new Set(portfolioAccounts(s).map(a=>a.id)),returns=v113DashboardReturns(s,accounts.filter(a=>!loanAccount(a)),current,inv,period,end);for(const a of accounts){const id=a.virtualLending?a.parent:a.id;if(!byReal.has(id))byReal.set(id,[]);byReal.get(id).push(a);}for(const t of axis20Ordered(s)){if(t.date>end)break;if(t.type==='price')continue;for(const id of new Set([t.account,t.to].filter(Boolean)))for(const a of byReal.get(id)||[]){if(!matchesDisplayAccount(t,a))continue;const date=accountPostingDate(t,a.virtualLending?a.parent:a.id);if(date<=end&&date>(last.get(a.id)||''))last.set(a.id,date);}}for(const h of current.holdings){const key=v102Parent(h.account),q=hold.get(key)||{count:0,value:0};q.count++;q.value+=h.value;hold.set(key,q);}return new Map(accounts.map(a=>{const value=current.balances[a.id]||0,q=hold.get(a.id),owed=value<0,change=l=>money(owed?Math.max(0,-value)-Math.max(0,-(l.balances[a.id]||0)):value-(l.balances[a.id]||0));return [a.id,{day:change(prior),month:change(month),cash:current.cash[a.id]||0,invested:money(q?.value||0),positions:q?.count||0,growth:returns.has(a.id)?returns.get(a.id):null,growthLabel:period==='year'?'YTD':'Lifetime',last:last.get(a.id)||'',verified:a.virtualLending?'':a.reconciledOn||'',virtual:!!a.virtualLending,owed}];}));});}
function axis80BalanceSlide(app,r,label,details){const a=r.a,q=details.get(a.id),m=(name,value,cls)=>$('div',null,$('small',null,name),$('b',{className:cls||''},value)),gain=(name,value,owed=false)=>m(name,v6Sign(value),value===0?'muted':(owed?value<0:value>0)?'positive':'negative');return $('article',{className:'axis32-slide axis79-balance-slide',key:r.symbol,'aria-label':a.name+' balance card'},$('div',{className:'axis32-asset-head'},$('h3',null,$('i',{className:'axis79-swatch',style:{background:r.color},'aria-hidden':true}),a.name),$('span',{className:'axis32-asset-weight'},pct(r.share))),$('small',null,a.type+' · '+accountOwner(a)+(a.archived?' · '+v111StatusLabel(a):'')),$('div',{className:'axis32-current'},$('small',null,label==='Liabilities'?'Recorded balance · amount owed':'Recorded balance'),$('strong',{className:r.value<0?'negative':''},usd(r.value)),$('small',null,pct(r.share)+' of '+label.toLowerCase())),q&&$('div',{className:'axis32-metrics'},gain(q.owed?'1D debt change':'1D balance change',q.day,q.owed),gain(q.owed?'30D debt change':'30D balance change',q.month,q.owed),q.positions>0&&m('Invested assets',usd(q.invested)),q.positions>0&&m('Cash balance',usd(q.cash)),q.positions>0&&m('Open positions',String(q.positions)),q.growth!==null&&gain(q.growthLabel+' net earnings / growth',q.growth),m('Last posted activity',date341(q.last)||'None recorded'),!q.virtual&&m('Last statement verified',date341(q.verified)||'Not recorded')),q&&$('small',{className:'fine'},q.owed?'Positive debt change means more owed.':'Balance changes include transfers and contributions; they are not investment returns.'),button(loanAccount(a)?'View loans ›':'View account ›',()=>loanAccount(a)?app.go('loans'):app.openAccount(a),'secondary'));}
function tileBox22(...args){return domains.plots.tileBox22(...args)}
function tileLabel22(...args){return domains.plots.tileLabel22(...args)}
function v88DistributionMap(...args){return domains.plots.v88DistributionMap(...args)}
function v86DistributionPanel(...args){return domains.plots.v86DistributionPanel(...args)}

function v83DateRange(...args){return domains.activity.v83DateRange(...args)}
const v89LoanFilter='view:all-loans';
function v89IsLoan(...args){return domains.activity.v89IsLoan(...args)}
function v89Category(...args){return domains.categories.v89Category(...args)}
function v89Subcategory(...args){return domains.categories.v89Subcategory(...args)}
// classify Activity by the approved hierarchy, not the sign of cash movement.
function v891OrdinaryCategories(...args){return domains.categories.v891OrdinaryCategories(...args)}
function v891EditorOptions(...args){return domains.categories.v891EditorOptions(...args)}
function v89QuickMatch(...args){return domains.activity.v89QuickMatch(...args)}
function v891ActivityCategories(...args){return domains.categories.v891ActivityCategories(...args)}
function combined295(...args){return domains.activity.combined295(...args)}
function member295(...args){return domains.activity.member295(...args)}
function v89AccountOptions(s,z){
 const groups=groups29(s).filter(g=>v6OwnerMatch(g.a,z));
 const rows=displayAccounts(s).filter(a=>!loanAccount(a)&&v6OwnerMatch(a,z)&&
  (z.activityAdvanced||z.activityAccount===a.id||!groups.some(g=>member295(g,a.id))));
 return [...groups.map(g=>({value:'view:coinbase-all:'+g.a.id,label:g.a.name+(z.activityAdvanced?' · All':'')})),
  ...rows.map(a=>({value:a.id,label:a.name+(groups.some(g=>g.a.id===a.id&&!g.v)?' · Trading':'')+(a.archived?' · '+v111StatusLabel(a):'')})),{value:v89LoanFilter,label:'Loans'}];
}
const v109ContextCache=new WeakMap();

function v109EarningsSource(...args){return domains.activity.v109EarningsSource(...args)}
function v109ActivityAccountMatch(...args){return domains.activity.v109ActivityAccountMatch(...args)}
function v89AccountLabel(s,t,account,ids=loanIds(s),names=new Map(displayAccounts(s).map(a=>[a.id,a.name]))){if(axis87IsLending(s,t)){const x=axis87Draft(s,t);return [names.get(x.account),names.get(x.to)].filter(Boolean).join(' → ');}const source=v109EarningsSource(s,t);if(source&&names.has(source))return names.get(source);if(v92Enabled(s)&&t.symbol===lendingSymbol&&['buy','sell'].includes(t.type)){const a=lendingAccounts(s).find(a=>a.parent===t.account);if(a)return t.type==='buy'?(names.get(t.account)+' → '+a.name):(a.name+' → '+names.get(t.account));}const name=id=>ids.has(id)?'Loans':names.get(id)||'';return [name(t.account),name(t.to)].filter(Boolean).filter((x,i,a)=>i===0||x!==a[i-1]).join(' → ');}
function v89Description(t){if(t.category==='Reconciliation adjustment')return 'Statement rounding';const raw=String(t.note||'').split(/\s*\|\s*|\r?\n/)[0].trim();return raw.replace(/\s*\(in-kind receipt; no net cash movement\)\s*$/i,'').replace(/\s*;\s*(?:source|owner|statement|audit|original|matched|pending|verified|reconciliation)\b.*$/i,'').slice(0,100)||t.symbol||'';}
function v89PostingDate(...args){return domains.activity.v89PostingDate(...args)}
function v89Amount(t,account,ids,s){const g=s&&combined295(s,account);if(g){const x=axis87Draft(s,t);account=member295(g,x.account)&&member295(g,x.to)?'':member295(g,x.to)?x.to:x.account;}if(s&&axis87IsLending(s,t)){const x=axis87Draft(s,t);return (account===x.account?'−':account===x.to?'+':'')+usd(t.amount);}if(account&&account.startsWith('view:coinbase-lending:')&&t.symbol===lendingSymbol&&['buy','sell'].includes(t.type))return (t.type==='buy'?'+':'−')+usd(t.amount);if(t.type!=='transfer')return txPrimary(t);if(account===v89LoanFilter){if(ids.has(t.to)&&!ids.has(t.account))return '+'+usd(t.amount);if(ids.has(t.account)&&!ids.has(t.to))return '−'+usd(t.amount);}else if(account){if(t.to===account)return '+'+usd(t.amount);if(t.account===account)return '−'+usd(t.amount);}if(v89IsLoan(t,ids)){if(ids.has(t.account)&&!ids.has(t.to))return '+'+usd(t.amount);if(ids.has(t.to)&&!ids.has(t.account))return '−'+usd(t.amount);}return txPrimary(t);}
function activityYears48(...args){return domains.activity.activityYears48(...args)}
function activityPosting48(...args){return domains.activity.activityPosting48(...args)}
function v83ActivityRows(...args){return domains.activity.v83ActivityRows(...args)}
// Index both posting months. The existing account and date filters decide
// which leg belongs in a given view, including delayed and lending transfers.

function axis140ComputeActivityRows(...args){return domains.activity.axis140ComputeActivityRows(...args)}
// Activity-only category map. Use the same filtered rows as Activity,
// except for category/subcategory selection, so the full context stays visible.
function v91ActivityDistribution(...args){return screenModules.activity.helpers.v91ActivityDistribution.apply(this,args)}


// Share the Activity date fields with List. Chart navigation never changes a saved record.
const levels59=[['type','Type'],['category','Category'],['subcategory','Subcategory']];
const parentCount59=level=>Math.max(0,levels59.findIndex(([key])=>key===level));
const periods59=[['week','Week'],['month','Month'],['year','Year'],['all','All'],['custom','Custom']];
function chartPeriod59(...args){return domains.activity.chartPeriod59(...args)}
function chartDates59(...args){return domains.activity.chartDates59(...args)}
function chartRange59(z,set){
 const mode=chartPeriod59(z),today=iso(),{from,to}=v83DateRange(z);
 const within=d=>d&&(!from||d>=from)&&(!to||d<=to);
 const anchor=within(z.activityCalendarDay)?z.activityCalendarDay:within(today)?today:from||to||today;
 const change=k=>{
  if(k===mode)return;
  const patch=chartDates59(k,anchor);
  if(k==='custom')Object.assign(patch,{activityFrom:from||anchor.slice(0,7)+'-01',activityTo:to||today});
  set(patch);
 };
 const move=n=>mode==='week'?dayShift(from,7*n):axis111MonthShift(from.slice(0,7),n*(mode==='month'?1:12))+'-01';
 const step=n=>{
  const d=move(n),label=(n<0?'Previous':'Next')+' activity '+mode;
  return button(n<0?'‹':'›',()=>set(chartDates59(mode,d)),'text',{'aria-label':label,disabled:d<'1900-01-01'||d>today});
 };
 const date=(label,key)=>$('label',{className:'field'},$('span',null,label),$('input',{type:'date',min:'1900-01-01',max:'2200-12-31',value:z[key]||'','aria-label':label,onChange:e=>set({[key]:e.target.value,activityChartPeriod:'custom'})}));
 const caption=mode==='week'?fmt181(from,{month:'short',day:'numeric',...(from.slice(0,4)!==to.slice(0,4)?{year:'numeric'}:{})})+' – '+date341(to):mode==='year'?from.slice(0,4):mode==='month'?fmt181(from,{month:'long',year:'numeric'}):'';
 return $('div',{className:'period59'},
  tabs181('Activity chart period',periods59,mode,change),
  mode==='custom'?$('div',{className:'v83-date'},date('From','activityFrom'),date('To','activityTo')):
  mode==='all'?null:$('div',{className:'step59'},step(-1),$('b',{'aria-live':'polite'},caption),step(1)));
}
function chartGroups59(...args){return domains.activity.chartGroups59(...args)}





// A loan already in progress needs an opening principal, never a fictitious bank deposit.
// OnePay contributions instead track the refundable net amount in restricted savings.
const loanOps54={repay:'Repayment made',received:'Repayment received',borrowed:'Money borrowed',lent:'Money lent',builder:'OnePay Credit Builder payment',balancePayment:'Payment from Credit Builder balance',release:'Credit Builder savings returned'};
const builder54=a=>!!a&&(a.creditBuilder54===true||/credit[ -]?builder/i.test(a.name))&&!loanAccount(a)&&!debt(a.type);
const active54=a=>!!a&&!a.archived&&!a.closed&&owned40(accountOwner(a));
const builderAccount54=a=>builder54(a)&&active54(a)&&!a.virtualLending&&['Savings','HYSA','Other','Cash','Checking'].includes(a.type);
const builderSavings54=a=>builderAccount54(a)&&!cashChoice27(a);
const bank54=(a,builder)=>active54(a)&&!a.virtualLending&&!loanAccount(a)&&(!builder||!builder54(a)&&!debt(a.type)&&['Savings','HYSA','Cash','Checking'].includes(a.type));
const loanMatches54=(a,borrow)=>active54(a)&&loanAccount(a)&&a.name.startsWith(borrow?'Loan payable':'Loan receivable');
// A historic one-account debit is different from a bank contribution. Allow
// this path only on Credit Builder accounts with an actual prior principal debit.
function singleRepayment54(...args){return domains.entry.singleRepayment54(...args)}
function balanceAccounts54(...args){return domains.entry.balanceAccounts54(...args)}

function principal54(...args){return domains.entry.principal54(...args)}




// financial classification is independent of the ledger operation.
function v90Hierarchy(...args){return domains.categories.v90Hierarchy(...args)}
function v90Valid(...args){return domains.categories.v90Valid(...args)}
function v90Activity(...args){return domains.categories.v90Activity(...args)}
function v90Match(...args){return domains.categories.v90Match(...args)}
function v90Categories(...args){return domains.categories.v90Categories(...args)}
function v90Subs(...args){return domains.categories.v90Subs(...args)}
function v107Purpose(...args){return domains.categories.v107Purpose(...args)}
function v107Owner(...args){return domains.categories.v107Owner(...args)}
function v107EarningKind(...args){return domains.categories.v107EarningKind(...args)}
function v107EarningSub(...args){return domains.categories.v107EarningSub(...args)}
function v107RecordOptions(...args){return domains.categories.v107RecordOptions(...args)}
function v90Record(...args){return domains.categories.v90Record(...args)}
// Guarded V5 -> V6 migration; no change to IDs, financial values, or accounts.
function v90Migration(...args){return domains.categories.v90Migration(...args)}

function v90Same(...args){return domains.categories.v90Same(...args)}
function v90Operation(...args){return domains.categories.v90Operation(...args)}
function v90LedgerCategory(...args){return domains.categories.v90LedgerCategory(...args)}
// Transaction entry uses the same account display names and group rules as Accounts.
// Show the brokerage once, while posting to the correct ledger for this operation.
function posting331(...args){return domains.entry.posting331(...args)}
function v105AccountGroups(...args){return domains.accounts.v105AccountGroups(...args)}
function v105GroupedSelect(...args){return domains.fields.v105GroupedSelect(...args)}
function v105FundPurchase(...args){return domains.entry.v105FundPurchase(...args)}
function axis77DuplicateDraft(...args){return domains.entry.axis77DuplicateDraft(...args)}
// read-only recent entry shortcuts and an explicit possible-duplicate check.
function axis95RecentChoices(...args){return domains.entry.axis95RecentChoices(...args)}
function axis95Duplicate(...args){return domains.entry.axis95Duplicate(...args)}
// transaction shortcuts: named encrypted device-local templates, never ledger entries.
function axis95TemplateValid(...args){return domains.entry.axis95TemplateValid(...args)}
function axis95ChangeTemplates(...args){return domains.entry.axis95ChangeTemplates(...args)}
function axis95DescriptionSuggestion(...args){return domains.entry.axis95DescriptionSuggestion(...args)}
function axis95TransferMatches(...args){return domains.entry.axis95TransferMatches(...args)}
function axis95TransferReview(app){
 const s=app.state.data,rows=axis80Memo(s,['axis95-transfer-review'],()=>axis95TransferMatches(s)),names=new Map(s.accounts.map(a=>[a.id,a.name])),line=t=>v6Row(names.get(t.account)||t.account,t.date+' · '+(t.note||''),v6Sign(t.type==='expense'?-t.amount:t.amount),()=>app.setState({modal:{kind:'transactionDetail',item:t}}));
 return fold('Possible transfer matches · '+rows.length,$('p',{className:'fine'},'Last 90 days: opposite cash directions, equal amount, different active accounts, within 3 days. Only explicit internal-transfer classifications are considered. Verify both statements before correcting. No records are merged or changed automatically.'),...rows.slice(0,30).map(({out,list,status})=>$('div',{className:'v7-note',key:out.id},$('b',null,status+' · '+usd(out.amount)),line(out),...list.slice(0,5).map(line),list.length>5&&$('small',null,'More candidates exist; review the account statements.'))),!rows.length&&$('small',null,'No possible transfer pairs in this window.'),rows.length>30&&$('small',null,'First 30 groups shown.'));
}
class Axis95Templates extends R.Component{
 constructor(p){super(p);this.state={rows:[],name:'',busy:false,error:''};}
 componentDidMount(){this.live=true;this.refresh();}componentWillUnmount(){this.live=false;}
 async refresh(){try{const rows=await window.FolioVault.transactionTemplates();if(this.live)this.setState({rows});}catch(e){if(this.live)this.setState({error:'Saved templates unavailable on this device.'});}}
 async change(kind,name){if(this.state.busy)return;this.setState({busy:true,error:''});try{const rows=await window.FolioVault.changeTransactionTemplates({kind,name,pin:this.state.pin,template:this.props.current});if(this.live)this.setState({rows,name:'',busy:false});}catch(e){if(this.live)this.setState({busy:false,error:e.message});}}
 render(){const {s,z,current,apply,draftAccount}=this.props,{rows,name,busy,error}=this.state,usable=r=>axis95TemplateValid(s,z,r,draftAccount),names=new Map(displayAccounts(s).map(a=>[a.id,a.name])),ready=axis95TemplateValid(s,z,{...current,name:name.trim()||'Template'},draftAccount);
 return [rows.some(r=>r.favoriteAmount&&usable(r))&&$('div',{className:'recent26'},...rows.filter(r=>r.favoriteAmount&&usable(r)).map(r=>button('★ '+r.name+' · '+usd(+r.favoriteAmount),()=>apply(r),'secondary',{key:r.name}))),
 $('details',{className:'axis95-recent axis101-favorites'},$('summary',null,$('span',{className:'axis101-star'},axis101Icon('star')),'Favorites & templates'+(rows.length?' · '+rows.length:'')),$('p',{className:'fine'},'Encrypted on this device. A pinned amount remains editable.'),$('label',{className:'fine'},$('input',{type:'checkbox',checked:!!this.state.pin,onChange:e=>this.setState({pin:e.target.checked})}),' Pin with amount'),...rows.filter(r=>usable(r)||!v6Owner(z)).map(r=>$('div',{className:'page-actions axis95-template-row',key:r.name},$('button',{type:'button',className:'axis101-template-choice',disabled:busy||!usable(r),'aria-label':r.name+' · '+(names.get(r.account)||'Unavailable')+(r.to?' → '+(names.get(r.to)||'Unavailable'):''),onClick:()=>apply(r)},$('span',{className:'axis101-field-icon'},axis101Icon(r.to?'wallet':'tag')),$('span',{className:'axis101-template-text'},$('b',null,r.name),$('small',null,(names.get(r.account)||'Unavailable')+(r.to?' → '+(names.get(r.to)||'Unavailable'):' · '+r.type))),$('span',{'aria-hidden':true},'›')),button('Remove',()=>{if(confirm('Remove template '+r.name+'? No transactions change.'))this.change('remove',r.name);},'text',{'aria-label':'Remove template '+r.name,disabled:busy}))),!rows.some(usable)&&$('small',null,'No available templates for this scope.'),$('label',{className:'field'},$('span',null,'Template name'),$('input',{value:name,maxLength:40,onChange:e=>this.setState({name:e.target.value})})),button('Save current setup',()=>{if(rows.some(r=>r.name===name.trim())&&!confirm('Replace this template?'))return;this.change('save',name);},'secondary',{disabled:busy||!ready||!name.trim()||this.state.pin&&!(+current.favoriteAmount>0)}),error&&$('p',{className:'negative',role:'alert'},error))];
 }
}
function axis101Icon(...args){return domains.fields.axis101Icon(...args)}
function axis101FieldRow(...args){return domains.fields.axis101FieldRow(...args)}
function frequent67(...args){return domains.entry.frequent67(...args)}
function suggestEntry67(...args){return domains.entry.suggestEntry67(...args)}

function transferPreview67(s,from,to,amount,date,arrival){
 if(!from||!to||!(Number(amount)>0))return null;
 const name=id=>displayAccounts(s).find(a=>a.id===id)?.name||'Account';
 return $('div',{className:'preview55',role:'status'},pair(name(from),'−'+usd(+amount)),pair(name(to),'+'+usd(+amount)),
  pair('Net worth',usd(0)),arrival&&arrival!==date&&sub(date+' → '+arrival));
}
class Sale67 extends R.Component{
 constructor(p){super(p);this.state={derive:'net',units:p.x.units??'',price:p.x.price??'',fee:p.x.fee??'',net:''}}
 render(){
  const z=this.state,v={...z},fee=+z.fee||0;
  if(z.derive==='units')v.units=+z.price>0&&z.net!==''?money(+z.net+fee)/+z.price:'';
  if(z.derive==='price')v.price=+z.units>0&&z.net!==''?money(+z.net+fee)/+z.units:'';
  if(z.derive==='net')v.net=+z.price>0&&+z.units>0?money(money(+z.units*+z.price)-fee):'';
  const field=(k,label)=>input20(label,'number',v[k],value=>this.setState({[k]:value}),{name:k,step:(k==='fee'||k==='net') ? .01 : 'any',min:k==='fee'||k==='net'?0:1e-12,max:1e12,required:k!=='fee',readOnly:k===z.derive,inputMode:'decimal'});
  return $('div',{className:'purchase55'},pick20('Calculate',z.derive,[['net','Net proceeds'],['price','Price per unit'],['units','Shares / units']],derive=>this.setState({...v,derive})),
   field('units','Shares / units'),field('price','Trade price per unit ($)'),field('fee','Trading fee ($)'),field('net','Net proceeds ($)'));
 }
}
class V90TransactionEditor extends R.Component{
 constructor(p){super(p);const {s,initial:raw,existing}=p,x=existing?axis87Draft(s,raw):raw,a=existing?v90Activity(s,raw):x.route29?x.route29:x.axisDuplicateClassification&&v90Valid(s,x.axisDuplicateClassification)?x.axisDuplicateClassification:x.type&&x.type!=='expense'?v90Activity(s,{...x,category:x.category||'',id:''}):{type:'Expense',category:'',subcategory:''};this.state={type:a.type||'Expense',category:a.category||'',subcategory:a.subcategory||'',direction:x.type==='expense'?'expense':x.type==='asset_transfer'?'asset_transfer':'income',detail:v82MetaIndex(s).get(x.id)?.reimbursed_expense_subcategory||x.detail54||'',account:x.account||(existing?'':s.accounts.filter(k=>!k.archived&&!loanAccount(k)).length===1?s.accounts.find(k=>!k.archived&&!loanAccount(k))?.id:'')||'',to:x.to||'',funding:'',purpose:v82MetaIndex(s).get(x.id)?.spending_purpose||x.axisDuplicatePurpose||'',purchaseLink:v82MetaIndex(s).get(x.id)?.linked_purchase_id||'',tradeDate:x.date||iso(),tradeSymbol:x.symbol||'',note:x.note||'',amount:x.amount==null?'':x.axisDuplicateClassification&&+x.amount===money(+x.amount)?Number(x.amount).toFixed(2):String(x.amount)};}
 render(){const {app,s,initial:raw,existing}=this.props,x=existing?axis87Draft(s,raw):raw,h=v90Hierarchy(s),z=this.state,a={type:z.type,category:z.category,subcategory:z.subcategory},old=existing?raw:null,valid=v90Valid(s,a),op=v90Operation(s,a,old,z.direction),lockedLoan=existing&&v90Activity(s,x).category==='Loans',isTrade=trade(op),market=['buy','sell'].includes(op),isTransfer=['transfer','asset_transfer'].includes(op),mode=op==='transfer'?'lendingTransfer':op==='asset_transfer'?'asset':market?'investment':'all',
 original=existing&&op===v90Operation(s,v90Activity(s,raw),raw,z.direction),
 accounts=v105AccountGroups(s,original?[x.account]:[],mode),
 selected=posting331(s,z.account,mode,original?x.account:''),
 account=accounts.some(g=>g[1].some(o=>o.value===selected))?selected:'',
 destinations=v105AccountGroups(s,original?[x.to]:[],mode,account),
 target=posting331(s,z.to,mode,original?x.to:''),
 to=destinations.some(g=>g[1].some(o=>o.value===target))?target:'',fundingGroups=v105AccountGroups(s,[],'funding',account),funding=fundingGroups.some(g=>g[1].some(o=>o.value===z.funding))?z.funding:'',selection=(label,name,value,opts,change,disabled=false,required=true)=>$('label',{className:'field'},$('span',null,label),$('select',{name,value,onChange:e=>change(e.target.value),disabled,required},...opts.map(v=>$('option',{key:v.value??v,value:v.value??v},v.label??v)))),placeholder={value:'',label:'Select…'},other=a.type==='Other Movement',cash=other&&!['Loans','Investments'].includes(a.category)&&!(a.category==='Internal Transfer'&&a.subcategory==='Between Accounts'),loanNew=!existing&&a.category==='Loans',loanRoute=loanRoute54;
 const quick=!existing&&!x.axisDuplicateClassification&&!x.note&&x.amount==null&&!x.to&&!x.symbol,template={favoriteAmount:z.amount,type:z.type,category:z.category,subcategory:z.subcategory,account,to:op==='transfer'?to:'',note:z.note,direction:z.direction},suggest=quick&&!z.category?suggestEntry67(s,z,account):null;
 const preferred=!existing&&op==='transfer'&&account&&!to?frequent67(s,account,destinations,z.tradeDate):null;
 const marketAccount=groups29(s).find(g=>g.cash?.id===account)?.a||s.accounts.find(v=>v.id===account);
 const allowed67=c=>existing||!marketAccount||z.type!=='Other Movement'||c!=='Investments'||features40(marketAccount).market;
 const choices67=Object.keys(h[z.type]||{}).filter(allowed67);
 const transfer80=a.category==='Internal Transfer'&&a.subcategory==='Between Accounts';
 const classify80=([category,subcategory])=>this.setState({category,subcategory,detail:'',funding:'',purpose:'',purchaseLink:'',direction:category==='Reimbursements'?'income':z.direction});
 const paths80=lockedLoan||transfer80?[]:axis80Memo(s,['classification-paths',z.type,choices67],()=>
  choices67.flatMap(c=>(h[z.type][c]||[]).map(k=>({label:c+' / '+k,value:[c,k]}))));
 const entry80=quick&&!isTrade?quick68(this,s,app,z):[];
 const openEarnings=earningKind=>app.setState({modal:{kind:'earnings106',earningKind,source:groups29(s).find(g=>g.cash?.id===z.account)?.a.id||z.account,entryDate:z.tradeDate,entryAmount:z.amount,entryNote:z.note}});
 const directEntry=!loanNew&&!(!existing&&a.type==='Income'&&a.category==='Investments'&&v107EarningKind(a.subcategory));
 const recent=!existing&&!x.axisDuplicateClassification&&!x.note&&x.amount==null&&!z.category?axis80Memo(s,['axis95-recent',v6Owner(app.state),z.type,account||''],()=>axis95RecentChoices(s,app.state,z.type,account||'')):[];
 if(!existing&&x.axisDuplicateClassification)return repeat181(this,app,s,x,{...z,account},a,op,accounts,valid);return $('form',{className:'axis100-entry axis101-entry',onSubmit:e=>app.v90SaveTransaction(e,a,op,z.detail,old)},!existing&&x.copied181&&hint18('New copy from '+x.copied181+'. Check the accounts, dates and amounts. The original stays unchanged.'),$('div',{className:'axis101-type',role:'group','aria-label':'Activity type'},...['Expense','Income','Transfer','Other Movement'].filter(v=>v==='Transfer'?h['Other Movement']?.['Internal Transfer']?.includes('Between Accounts'):Object.hasOwn(h,v)).map(v=>$('button',{type:'button',key:v,'aria-pressed':v==='Transfer'?transfer80:z.type===v&&!transfer80,disabled:lockedLoan,onClick:()=>{
 if(v==='Transfer')this.setState({type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts',direction:'transfer',detail:'',funding:'',purpose:'',purchaseLink:''});
 else if(z.type!==v||transfer80)this.setState({type:v,category:'',subcategory:'',detail:'',funding:'',purpose:'',purchaseLink:'',to:'',direction:v==='Expense'?'expense':'income'});
 }},v==='Other Movement'?'Other':v))),entry80[0],entry80[1],!existing&&!transfer80&&z.type==='Other Movement'&&$('div',{className:'short40'},...shortcuts40(this,app,h)),!existing&&z.type==='Income'&&button('Register investment earnings',()=>openEarnings(),'text'),directEntry&&axis101FieldRow('wallet',v105GroupedSelect(isTransfer?'From account':market?'Investment account':'Account','account',account,accounts,v=>this.setState({account:v,funding:'',to:z.to===v?'':z.to,tradeSymbol:''}),'Select account…')),directEntry&&!isTrade&&$('div',{className:'axis100-amount',key:'amount-first'},amountField(z.amount,e=>this.setState({amount:e.target.value}),{max:1e12,step:.01,focus:quick})),suggest&&$('div',{className:'v7-note'},$('small',null,suggest.label),button(suggest.category+' · '+suggest.subcategory,()=>this.setState({category:suggest.category,subcategory:suggest.subcategory,purpose:'',detail:'',purchaseLink:''}),'secondary')),axis101FieldRow('tag',searchable80(selection('Category','activity_category',z.category,[placeholder,...choices67],v=>this.setState({category:v,subcategory:(h[z.type]?.[v]||[]).length===1?h[z.type][v][0]:'',detail:'',funding:'',purpose:'',purchaseLink:'',direction:v==='Reimbursements'?'income':z.direction}),lockedLoan),'Categories',paths80,classify80)),axis101FieldRow('tag',selection('Subcategory','activity_subcategory',z.subcategory,[placeholder,...(h[z.type]?.[z.category]||[])],v=>this.setState({subcategory:v,detail:'',funding:'',purpose:'',purchaseLink:''}),lockedLoan)),a.category==='Reimbursements'&&selection('Original expense detail (optional)','reimbursed_expense_subcategory',z.detail,[{value:'',label:'Not specified'},...(h.Expense[z.subcategory]||[])],v=>this.setState({detail:v,purchaseLink:''}),false,false),!existing&&a.type==='Income'&&a.category==='Investments'&&v107EarningKind(a.subcategory)?$('div',{className:'stack'},$('p',{className:'fine'},'Use the earnings form to record the source, receiving account and any reinvestment without double counting.'),button('Continue to earnings',()=>openEarnings(v107EarningKind(a.subcategory)),'primary'),button('Cancel',()=>app.close())):loanNew?$('div',{className:'stack'},$('p',{className:'fine'},'Loans are recorded as principal transfers and retain the counterparty internally.'),button('Continue to loan entry',()=>app.setState({modal:{kind:'v89Loan',operation:loanRoute[a.subcategory],bank:z.account}}),'primary',{disabled:!loanRoute[a.subcategory]}),button('Cancel',()=>app.close())): $('div',{className:'stack'},cash&&(!old||!v90Same(a,v90Activity(s,old)))&&selection('Cash direction','cash_direction',z.direction,[{value:'income',label:'Money in'},{value:'expense',label:'Money out'}],v=>this.setState({direction:v})),other&&a.category==='Internal Transfer'&&a.subcategory==='Between Accounts'&&!old&&selection('Transfer method','transfer_method',z.direction==='asset_transfer'?'asset_transfer':'transfer',[{value:'transfer',label:'Cash transfer'},{value:'asset_transfer',label:'Asset transfer'}],v=>this.setState({direction:v})),other&&old&&!axis87IsLending(s,old)&&v90Same(a,v90Activity(s,old))&&$('p',{className:'fine'},'Recorded ledger operation: '+(labels[op]||op)+'. Classification edits do not silently change the cash direction or create asset holdings.'),x.axisDuplicateClassification&&$('p',{className:'fine'},'New copy. Check dates and accounts.'),isTrade?$('label',{className:'field',key:'date'},$('span',null,'Date'),$('input',{name:'date',type:'date',value:z.tradeDate,max:iso(),required:true,onChange:e=>this.setState({tradeDate:e.target.value})})):axis101FieldRow('calendar',$('label',{className:'field',key:'posting-date'},$('span',null,op==='transfer'?'Withdrawal / source date':'Date'),$('input',{name:'date',type:'date',value:z.tradeDate,max:iso(),required:true,onChange:e=>this.setState({tradeDate:e.target.value})}))),op==='transfer'&&input20('Receipt / destination date (optional)','date',z.arrival??x.destinationDate??'',arrival=>this.setState({arrival}),{name:'destinationDate',max:iso()}),isTransfer&&axis101FieldRow('wallet',v105GroupedSelect('To account','to',to,destinations,v=>this.setState({to:v}),'Select destination…')),op==='transfer'&&account&&to&&button('⇅ Reverse accounts',()=>this.setState({account:to,to:account,funding:''}),'text'),preferred&&button('Frequent transfer · '+preferred.name,()=>this.setState({to:preferred.to}),'text'),
 op==='transfer'&&!axis87Virtual(s,account)&&!axis87Virtual(s,to)&&transferPreview67(s,account,to,z.amount,z.tradeDate,z.arrival??x.destinationDate),
 !existing&&op==='buy'&&v105GroupedSelect('Funding account (optional)','funding_account',funding,fundingGroups,v=>this.setState({funding:v}),'Use cash already in investment account',false),!existing&&op==='buy'&&funding&&$('p',{className:'fine'},'A transfer for the full cash debit will be recorded with this purchase. Leave funding blank if the transfer is already recorded.'),
 op==='buy'?$(Purchase55,{key:'buy55',s,account,date:z.tradeDate,initial:x}):[
 isTrade&&axis81TradeField(s,op,account,z.tradeDate,z.tradeSymbol,v=>this.setState({tradeSymbol:v}),old),op==='sell'?$(Sale67,{x}):isTrade&&num('Shares / units','units',x.units??'',.000000000001,1e12)],
 op==='transfer'&&(axis87Virtual(s,account)||axis87Virtual(s,to))&&$('details',null,$('summary',null,'Optional vault shares'),$('p',{className:'fine'},'Enter exact shares if available; otherwise use the last recorded redemption rate.'),field('Vault shares (optional)','vault_shares',{type:'number',value:'',required:false,min:0,step:'any'})),$('label',{className:'field',key:'note'},$('span',null,'Description'),$('input',{name:'note',placeholder:z.type==='Expense'?'Payee or purchase':z.type==='Income'?'Source or payment':'What was this for?',value:z.note,required:!existing,maxLength:Math.max(500,(x.note||'').length),autoComplete:'off',onChange:e=>this.setState({note:e.target.value})})),entry80[2],a.category==='Reimbursements'&&$('details',null,$('summary',null,'Link original expense (optional)'),$('p',{className:'fine'},'Choose a recent expense in this category, or leave unlinked. Existing links are retained.'),selection('Original expense','linked_purchase_id',z.purchaseLink,[{value:'',label:'Not linked'},...s.transactions.filter(t=>t.id===z.purchaseLink||(t.type==='expense'&&t.id!==x.id&&t.date<=(x.date||iso())&&v90Activity(s,t).type==='Expense'&&v90Activity(s,t).category===a.subcategory&&(!z.detail||v90Activity(s,t).subcategory===z.detail))).sort((l,r)=>Number(r.id===z.purchaseLink)-Number(l.id===z.purchaseLink)||r.date.localeCompare(l.date)).slice(0,100).map(t=>({value:t.id,label:t.date+' · '+usd(t.amount)+' · '+String(t.note||'').slice(0,65)})),...(z.purchaseLink&&!s.transactions.some(t=>t.id===z.purchaseLink)?[{value:z.purchaseLink,label:'Existing link (unavailable)'}]:[])],v=>this.setState({purchaseLink:v}),false,false)),quick&&$('details',{className:'reuse88'},$('summary',null,'Repeat & favorites'),!z.category&&lazy18('Repeat previous activity',()=>$(RepeatPicker54,{key:z.type,app,s,type:z.type,account:x.account||''})),quick&&$(Axis95Templates,{s,z:app.state,current:template,draftAccount:x.account||'',apply:r=>this.setState({amount:r.favoriteAmount||z.amount,type:r.type,category:r.category,subcategory:r.subcategory,account:r.account,to:r.to,note:r.note,direction:r.type==='Other Movement'?(r.to?'transfer':r.direction||'income'):r.type==='Income'?'income':'expense',detail:'',funding:'',purpose:'',purchaseLink:'',tradeSymbol:''})}),recent.length>0&&$('div',{className:'recent26',role:'group','aria-label':'Recent choices'},...recent.map(r=>button($('span',null,r.subcategory||r.category,$('small',{style:{display:'block'}},r.accountName)),()=>this.setState({account:r.account,category:r.category,subcategory:r.subcategory,detail:'',purpose:'',funding:'',purchaseLink:'',to:'',tradeSymbol:''}),'secondary',{key:r.key,'aria-label':r.category+' · '+r.subcategory+' · '+r.accountName,title:r.accountName})))),$('details',null,$('summary',null,'Additional details'),travel56(s,a,z.detail)&&field('Trip label (optional)','trip_label',{value:v82MetaIndex(s).get(x.id)?.trip_label||'',required:false,maxLength:100}),a.type==='Expense'&&selection('Spending purpose','spending_purpose',z.purpose||(s.classificationMetadata.spending_purposes||[]).includes(v107Purpose(a))&&v107Purpose(a)||'Unspecified',s.classificationMetadata.spending_purposes||['Unspecified'],v=>this.setState({purpose:v}),false,false),account&&$('p',{className:'fine'},'Owner: '+accountOwner(displayAccounts(s).find(k=>k.id===account))),...['beneficiary','project','location','reimbursable','frequency','life_stage'].filter(k=>v82MetaIndex(s).get(x.id)?.[k]||k==='project'||(a.type==='Expense'&&(['beneficiary','reimbursable'].includes(k)||k==='location'&&travel56(s,a)))).map(k=>field({beneficiary:'Beneficiary',frequency:'Frequency',project:'Project',location:'Location',life_stage:'Life stage',reimbursable:'Reimbursable'}[k],k,{value:v82MetaIndex(s).get(x.id)?.[k]||'',required:false,maxLength:150}))),!existing&&$('label',{className:'fine'},$('input',{type:'checkbox',name:'again67'}),' Save and add another'),existing&&$('details',{className:'axis100-danger'},$('summary',null,'Manage this activity'),button('Delete transaction',()=>app.deleteTransactions([x.id]),'danger')),$('div',{className:'form-actions axis100-save axis101-save'},button('Cancel',()=>app.close()),$('button',{className:'btn primary',type:'submit','aria-label':'Save',disabled:!valid||app.saving},app.saving?'Saving…':(existing?'Save changes':'Save '+(z.type==='Other Movement'?'movement':z.type.toLowerCase()))+(!isTrade&&Number(z.amount)>0?' · '+usd(Number(z.amount)):'')))));
 }
}






// Reuse dependent selectors in split and bulk edits. No implicit subcategory guesses.
class V90ClassificationFields extends R.Component{constructor(p){super(p);this.state={category:p.category||'',sub:p.subcategory||''};}render(){const {s,type,prefix=''}=this.props,{category,sub}=this.state,h=v90Hierarchy(s)[type]||{};return $('div',{className:'stack'},$('label',{className:'field'},$('span',null,'Category'),$('select',{name:prefix+'category',required:true,value:category,onChange:e=>this.setState({category:e.target.value,sub:''})},$('option',{value:''},'Select…'),...Object.keys(h).map(x=>$('option',{key:x,value:x},x)))),$('label',{className:'field'},$('span',null,'Subcategory'),$('select',{name:prefix+'subcategory',required:true,value:sub,onChange:e=>this.setState({sub:e.target.value})},$('option',{value:''},'Select…'),...(h[category]||[]).map(x=>$('option',{key:x,value:x},x)))));}}


class V90BulkFields extends R.Component{constructor(p){super(p);this.state={action:'category',type:'Expense'};}render(){const {s,app,selected}=this.props,{action,type}=this.state;return $('form',{onSubmit:e=>app.v90BulkEdit(e,selected,type,action)},$('label',{className:'field'},$('span',null,'Action'),$('select',{value:action,onChange:e=>this.setState({action:e.target.value})},$('option',{value:'category'},'Change classification'),$('option',{value:'account'},'Move source account'))),action==='category'?$('div',{className:'stack'},$('label',{className:'field'},$('span',null,'Type'),$('select',{value:type,onChange:e=>this.setState({type:e.target.value})},$('option',{value:'Expense'},'Expense'),$('option',{value:'Income'},'Income'))),$(V90ClassificationFields,{key:type,s,type}),$('p',{className:'fine'},'Bulk classification is limited to ordinary, unlinked expenses or income of the same type. Split purchases and linked activity must be edited individually.')):field('Destination account','destination',{options:realAccounts(s).filter(a=>!a.archived&&!loanAccount(a)).map(a=>({value:a.id,label:a.name}))}),$('button',{className:'btn secondary',type:'submit'},'Preview bulk edit'));}}




// V7.0 classification and account organization. Existing ledger and Dashboard render unchanged.
function v92Enabled(...args){return domains.exchange.v92Enabled(...args)}
function v92Fingerprint(...args){return domains.exchange.v92Fingerprint(...args)}
function v92Migration(...args){return domains.exchange.v92Migration(...args)}
// The subledger uses the original posting IDs. Keep exact source decimals apart
// from cent-denominated cash postings and never credit a conversion twice.
function evidence19(s,t){
 const x=v82MetaIndex(s).get(t.id)?.lending19;
 return x&&x.date===t.date&&x.amount===t.amount&&Number.isFinite(+x.usd)&&+x.usd>=0&&Math.abs(+x.usd-t.amount)<=.005001?x:null;
}
function receipt19(s,t){
 const x=evidence19(s,t);
 return ['payout','claim','morpho'].includes(x?.kind)?+x.usd:t.amount;
}
function lending19(...args){return domains.lending.lending19(...args)}
function savings191(...args){return domains.lending.savings191(...args)}
function savingsCard191(s,a){
 const {total,series,months}=savings191(s,a);
 const label=d=>fmt181(d,{month:'short',year:'numeric'});
 const first=series[0]?.date;
 const start=first&&dayShift(first,-1),end=iso();
 const points=first?[{date:start,value:0},...series]:[];
 if(first&&series.at(-1).date<end)points.push({date:end,value:total});
 const path=points.map((p,i)=>i?'H'+(4+292*(Date.parse(p.date)-Date.parse(start))/(Date.parse(end)-Date.parse(start)))+' V'+(80-73*p.value/total):'M4 80').join(' ');
 return $('section',{key:a.id,className:'card savings191','aria-label':'Savings earnings'},
  $('h2',null,'Interest earned'),v7Line('Lifetime',usd(total)),yieldView23(savingsYield23(s,a)),
  total>0?$('div',null,$('svg',{viewBox:'0 0 300 86',width:'100%',role:'img','aria-label':'Cumulative interest earned · '+usd(total)},
  $('path',{d:path+' V85 H4 Z',fill:'var(--accent)',opacity:.08}),
  $('path',{d:path,fill:'none',stroke:'var(--accent)',strokeWidth:2.4,strokeLinejoin:'round'})),
  $('div',{className:'dates191'},label(first),$('span',null,'Today')),
  fold('Earnings breakdown',...months.map(([m,n])=>v7Line(label(m+'-01'),usd(n))),$('p',{className:'fine'},'Interest credited to this source, including payments received in other accounts. Transfers are excluded.'))):
  $('p',{className:'fine'},'No interest recorded for this account yet.'));
}
function lendingCard19(s,a,compact=false){
 const v=lending19(s,a),p=v.parts,st=v.statement,ys=v.series.map(x=>x.value);
 const lo=Math.min(0,...ys),hi=Math.max(.01,...ys),path=ys.map((y,i)=>(i?'L':'M')+(4+292*i/Math.max(1,ys.length-1))+','+(80-74*(y-lo)/(hi-lo))).join(' ');
 const line=(label,n)=>v7Line(label,usd(n));
 const plot=$('div',null,
  ys.length>1&&$('svg',{viewBox:'0 0 300 86',width:'100%',role:'img','aria-label':'Estimated cumulative earnings at recorded observations'},
   $('path',{d:path+' L296,85 L4,85 Z',fill:'currentColor',opacity:.05}),
   $('path',{d:path,stroke:'var(--accent, #21694f)',strokeWidth:2.4,strokeLinejoin:'round',fill:'none'})),
  ys.length>1&&v7Line(v.series[0].date,v.series.at(-1).date));
 const body=$('div',null,
  line('Net deposits',v.net),line('Vault yield',v.baseEarnings),line('USDC claims',p.claim),line('Coinbase One payouts',p.payout),line('MORPHO at receipt',p.morpho),p.other?line('Other lending rewards',p.other):null,
  line('Total rewards paid',v.rewards),line('Estimated lifetime earnings',v.total),yieldView23(v.apy,true),
  st&&line('Coinbase lifetime · '+st.date,st.reported),
  st&&st.date===v.observed&&v.value===st.balance&&v.series.at(-1)?.date===st.date&&line('Estimate minus Coinbase',money(v.total-st.reported)),
  $('p',{className:'fine'},'Balance less net deposits plus rewards paid once. Reinvestments count as deposits. The chart uses available prices and transactions. Figures are rounded after summing.'),
  fold('Funding details',line('Deposited',v.deposited),line('Withdrawn',v.withdrawn),$('p',{className:'fine'},'USDC valued at $1. Last valuation or trade · '+(v.observed||'None')+'. '+(v.unverified?v.unverified+' estimated share quantities. ':'')+'Lending is not FDIC insured.')));
 return card(a.name,'Lifetime · estimated',line('Lent',v.value),line('Earned',v.total),v7Line('Last verified rate',date341(v.observed)||'Unavailable'),(v.unverified>0||!v.observed||days21(iso(),v.observed)>7)&&hint18('Estimated balance · check the redeemable value before relying on returns.'),v.apy&&v7Line('Earned APY',rate341(v.apy.rate*100)),v.advertised!=null&&v7Line('Advertised APY · '+date341(v.adDate),rate341(v.advertised)),!compact&&plot,fold('Earnings breakdown',compact&&plot,body));
}

// A transactions export is not a backup. Apply only reviewed lending fields
// against matching originals, never replace vault preferences or unrelated rows.
function preview19(...args){return domains.lending.preview19(...args)}

function v92LendingSummary(...args){return domains.lending.v92LendingSummary(...args)}

function v92LendingMovement(...args){return domains.lending.v92LendingMovement(...args)}



// exact V7.1 travel migration and optional reports; no Dashboard changes.
function v93Migration(...args){return domains.exchange.v93Migration(...args)}
function v93ExpenseReport(...args){return domains.reports.v93ExpenseReport(...args)}
function v93PeriodTotals(...args){return domains.reports.v93PeriodTotals(...args)}
function v93TripTotals(...args){return domains.reports.v93TripTotals(...args)}
function v93SavingsReport(...args){return domains.reports.v93SavingsReport(...args)}

// account-local gross income/expense analysis and shared page history.
function v103BackIcon(...args){return domains.fields.v103BackIcon(...args)}
function v103AccountRows(...args){return screenModules.accounts.helpers.v103AccountRows.apply(this,args)}
function v103AccountAnalysis(...args){return screenModules.accounts.helpers.v103AccountAnalysis.apply(this,args)}

// non-destructive earnings attribution and single-entry events.
const v106Extra=['earningsSourceAsset','linkedEventId','earningsEventRole','earningsEventMode'];
const v106Meta=t=>Object.fromEntries(v106Extra.filter(k=>t[k]!==undefined).map(k=>[k,t[k]]));
function v106SameFullExport(...args){return domains.exchange.v106SameFullExport(...args)}
function v106Migrate(...args){return domains.exchange.v106Migrate(...args)}
const dividendLabel57='Dividends included';
function v106AssetPerformance(...args){return domains.investments.v106AssetPerformance(...args)}
function v106SourceGroups(...args){return domains.investments.v106SourceGroups(...args)}
function axis62EarningAssets(...args){return domains.earnings.axis62EarningAssets(...args)}
// Asset entry policy: purchases may introduce symbols; disposals require recorded units.
function axis81SaleAssets(...args){return domains.entry.axis81SaleAssets(...args)}
function axis81RequireExisting(...args){return domains.entry.axis81RequireExisting(...args)}
function axis81TargetAssets(...args){return domains.entry.axis81TargetAssets(...args)}
// Purchases accept either statement cash (fee included) or an execution price.
// Only the existing units, price, net trade amount and fee go into the ledger.
function purchaseNumbers55(...args){return domains.entry.purchaseNumbers55(...args)}
function purchaseAssets55(...args){return domains.entry.purchaseAssets55(...args)}
function purchase55(...args){return domains.entry.purchase55(...args)}
class PurchaseAsset55 extends R.Component{
 constructor(p){super(p);this.state={choice:p.original||'',ticker:''}}
 render(){
  const {s,account,date,original}=this.props,{choice,ticker}=this.state;
  const {held,others}=purchaseAssets55(s,account,date);
  const ready=!!account&&validPostingDate(date),recorded=original&&!held.includes(original)&&!others.includes(original);
  const validChoice=choice===':new'||held.includes(choice)||others.includes(choice)||(original&&choice===original);
  const fallback=held.length||others.length||recorded?'':':new';
  const selected=ready?(validChoice?choice:fallback):'';
  const group=(label,symbols)=>symbols.length>0&&$('optgroup',{label},...symbols.map(v=>$('option',{value:v,key:v},v)));
  return $('div',{className:'asset55'},
   $('label',{className:'field'},$('span',null,'Asset'),
    $('select',{name:'symbol',value:selected,required:true,disabled:!ready,onChange:e=>this.setState({choice:e.target.value})},
     $('option',{value:'',disabled:true},!account?'Select account first':!ready?'Choose a valid date':'Select an asset…'),
     group('Held in this account',held),group('Other holdings for this owner',others),
     recorded&&group('Original asset',[original]),
     $('option',{value:':new'},'+ Add new asset'))),
   ready&&held.length+others.length>=10&&$(Find80,{label:'Assets',items:[...held,...others].map(value=>({label:value,value})),change:choice=>this.setState({choice})}),
   selected===':new'&&$('label',{className:'field'},$('span',null,'New ticker / asset symbol'),
    $('input',{name:'newSymbol',value:ticker,required:true,maxLength:100,placeholder:'e.g. VTI',autoCapitalize:'characters',autoComplete:'off',spellCheck:false,onChange:e=>this.setState({ticker:e.target.value})})));
 }
}
class Purchase55 extends R.Component{
 constructor(p){
  super(p);
  const t=p.initial?.type==='buy'?p.initial:null;
  this.state={buyMode:t?.price?'price':'total',units:String(t?.units??''),price:String(t?.price??''),totalPaid:'',fee:String(t?.fee??'')};
 }
 render(){
  const {s,account,date,initial}=this.props,z=this.state,total=z.buyMode==='total',amountKey=total?'totalPaid':'price';
  const original=initial?.type==='buy'&&initial.account===account?initial.symbol:'';
  let trade,problem;
  if(z.buyMode==='units'?z.totalPaid!==''&&z.price!=='':z.units!==''&&z[amountKey]!==''){
   try{trade=purchaseNumbers55(z)}catch(e){problem=e.message}
  }
  const toggle=mode=>{
   if(mode===z.buyMode)return;
   // Preserve the exact entered execution price across a round trip through cash.
   if(mode==='units'||z.buyMode==='units'){
    this.setState({buyMode:mode,...(trade?{units:String(trade.units),price:String(trade.price),totalPaid:String(money(trade.amount+trade.fee))}:{})});return;
   }
   if(total){
    const same=trade&&Number(z.price)>0&&money(trade.units*Number(z.price))===trade.amount;
    this.setState({buyMode:mode,price:trade?String(same?z.price:trade.price):''});
   }else this.setState({buyMode:mode,totalPaid:trade?String(money(trade.amount+trade.fee)):''});
  };
  const input=(key,label,minimum,step,placeholder)=>$('label',{key,className:'field'},$('span',null,label),
   $('input',{type:'number',inputMode:'decimal',name:key,step,min:minimum,max:1e12,required:key!=='fee',placeholder,
    value:z[key],onChange:e=>this.setState({[key]:e.target.value})}));
  return $('div',{className:'purchase55'},
   $(PurchaseAsset55,{key:account,s,account,date,original}),
   $('div',{className:'axis101-type method55',style:{gridTemplateColumns:'repeat(3,minmax(0,1fr))'},role:'group','aria-label':'Purchase entry'},
    ...[['total','Total paid'],['price','Price per share'],['units','Find units']].map(([mode,label])=>$('button',{type:'button',key:mode,'aria-pressed':mode===z.buyMode,onClick:()=>toggle(mode)},label))),
   $('input',{type:'hidden',name:'buyMode',value:z.buyMode}),
   $('div',{className:'values55'},
    total?input('totalPaid','Total paid ($)',.01,.01,'0.00'):input('price','Price per share ($)',1e-12,'any','0.00'),
    z.buyMode==='units'?input('totalPaid','Total paid ($)',.01,.01,'0.00'):input('units','Shares / units',1e-12,'any','0')),
   input('fee',z.buyMode!=='price'?'Fee included in total ($)':'Trading fee ($)',0,.01,'0.00'),
   $('div',{className:'preview55',role:'status','aria-live':'polite','aria-atomic':true},
    problem?$('span',{className:'negative'},problem):trade?[
     z.buyMode==='units'&&pair('Shares / units',axis80Format({maximumSignificantDigits:12}).format(trade.units)),
     total&&pair('Price per share','$'+axis80Format({maximumSignificantDigits:10}).format(trade.price)),
     trade.fee>0&&pair('Trade value',usd(trade.amount)),
     pair('Cash out',usd(money(trade.amount+trade.fee)))
    ]:z.buyMode==='units'?'Enter the total debit and execution price.':total?'Enter the full debit and shares bought. Include any fee in the total.':'Enter the execution price and shares. Any fee is added to the cost.'));
 }
}
function axis81TradeField(...args){return screenModules.entry.helpers.axis81TradeField.apply(this,args)}
function axis62SourceAssetField(...args){return screenModules.entry.helpers.axis62SourceAssetField.apply(this,args)}
function v106Event(...args){return domains.earnings.v106Event(...args)}
function v106EventRows(...args){return domains.earnings.v106EventRows(...args)}
function v106EventDraft(...args){return domains.earnings.v106EventDraft(...args)}
function reward332(...args){return domains.earnings.reward332(...args)}
function earningKinds40(...args){return domains.earnings.earningKinds40(...args)}
// One user-facing account may have a settlement account, a legacy vault, and
// several products. Resolve the posting IDs here, never from form destinations.

function sources412(...args){return domains.earnings.sources412(...args)}
function assets412(...args){return domains.earnings.assets412(...args)}
function source412(...args){return domains.earnings.source412(...args)}
// Keep the earning at its original settlement account. All subsequent legs
// belong to the same event, including partial distributions and deductions.
function destinations67(...args){return domains.earnings.destinations67(...args)}
function expensePath67(...args){return domains.earnings.expensePath67(...args)}

const clearMove67={moveTo:'',portion:'',sent:'',arrival:''};
const clearCosts67={withheld:'',charge:'',chargePath:'',withholdingPath:''};
function method67(...args){return domains.earnings.method67(...args)}
function extras67(s,z,change,scope={},note=null){
 const move=z.receive==='transfer',buy=z.receive==='reinvest',to=move?destinations67(s,z.source,scope):[];
 const number=(label,k,placeholder='0.00')=>input20(label,'number',z[k]??'',v=>change({[k]:v}),{min:0,step:.01,inputMode:'decimal',placeholder});
 const path=(role,amount)=>{
  const h=v90Hierarchy(s)?.Expense;
  if(!h||!(+amount>0))return null;
  const selected=expensePath67(s,role,z[role+'Path']);
  return pick20(role==='charge'?'Fee category':'Tax category',selected?JSON.stringify([selected.category,selected.subcategory]):'',
   [['','Choose category'],...Object.entries(h).flatMap(([c,subs])=>subs.map(v=>[JSON.stringify([c,v]),c+' / '+v]))],v=>change({[role+'Path']:v}));
 };
 const hint=method67(s,z,scope);
 let preview;
 if(z.source&&z.sourceAsset&&z.receive&&+z.amount>0)try{
  const p=payout67(s,z,scope);
  preview=$('div',{className:'preview55',role:'status'},...p.lines.map(([k,v])=>pair(k,v)),sub(p.count+' record'+(p.count===1?'':'s')+' · 1 income event'));
 }catch(e){preview=sub(e.message)}
 return [
  hint&&(hint.receive!==z.receive||move&&hint.moveTo!==z.moveTo)&&button('Use last method · '+hint.label,()=>change({...clearMove67,receive:hint.receive,moveTo:hint.moveTo,buyUnits:''}),'text'),
  move&&pick20('Transfer to',z.moveTo||'',[['','Choose destination'],...to.map(a=>[a.id,a.name])],moveTo=>change({moveTo})),
  $('details',null,$('summary',null,'Additional details'),note,
   (move||buy)&&number(move?'Transfer amount ($)':'Reinvest amount ($)','portion','All after deductions'),
   move&&input20('Withdrawal date','date',z.sent||z.date,sent=>change({sent}),{min:z.date,max:iso()}),
   move&&input20('Arrival date','date',z.arrival||z.sent||z.date,arrival=>change({arrival}),{min:z.sent||z.date,max:iso()}),
   sub('Enter gross earnings above. Deductions reduce the cash available. Any unused amount stays in cash.'),
   number('Tax withheld ($)','withheld'),path('withholding',z.withheld),number('Fees ($)','charge'),path('charge',z.charge)),
  preview];
}
function earnings412(...args){return domains.earnings.earnings412(...args)}
function draft412(...args){return domains.earnings.draft412(...args)}
function quickEarnings75(...args){return screenModules.earnings.helpers.quickEarnings75.apply(this,args)}

class Earnings412 extends R.Component{
 constructor(props){
  super(props);
  const {app,s,kind,source,product,symbol,draft}=props,kinds=earningKinds40(s);
  const first=kinds.find(([k])=>k===kind)?.[0]||kinds[0]?.[0]||'interest';
  this.state=draft||props.initial77||{kind:first,amount:props.entryAmount||'',date:props.entryDate||iso(),note:props.entryNote||'',...source412(sources412(s,first,app.state),source,product),sourceAsset:symbol||''};
 }
 async submit(e){
  e.preventDefault();
  const {s,app,event}=this.props;
  if(this.pending||app.saving)return;
  this.pending=true;
  try{
   if(app.state.data!==s)throw Error('Records changed. Reopen this form.');
   const another=!event&&this.state.again;
   const old=event?v106EventRows(s,event):[],base=event?deleteTransactionRecords(s,old.map(t=>t.id)):s;
   const {next,records}=earnings412(base,this.state,event||'earnings:'+id(),event?{}:app.state,old.find(t=>t.type==='buy'));
   if(!event&&earning67(this.state.kind)&&records.some(x=>s.transactions.some(t=>t.date===x.date&&t.account===x.account&&t.amount===x.amount&&t.type===x.type&&(x.type!=='transfer'||x.to===t.to)))&&!confirm('A matching amount and date already exist. Save a separate payment?'))return;
   if(event&&!confirm('Replace this linked earnings event?'))return;
   if(!event&&this.props.draft&&!confirm('Save a new earnings event for '+usd(this.state.amount)+' on '+this.state.date+'? Check the receiving method and any reinvestment.'))return;
   await app.save(next);app.structuralUndo={before:s,after:app.state.data};
   if(another){
    const {source,kind,product,date}=this.state;
    app.setState({modal:{kind:'earnings106',earningKind:kind,source,pid:product,entryDate:date,entryId:id()}});
   }else app.close();
   app.notify('Earnings saved. Undo available.');
  }catch(err){app.notify(err.message)}finally{this.pending=false}
 }
 render(){
  const {app,s,event}=this.props,z=this.state,scope=event?{}:app.state,kind=z.kind,lending=kind==='lending';
  const rows=sources412(s,kind,scope),row=rows.find(a=>a.id===z.source),p=row?.routes.find(x=>x.id===z.product);
  const assets=assets412(s,row,z.date),kinds=earningKinds40(s,event);
  const buy=z.receive==='asset'||z.receive==='reinvest'&&kind!=='interest',lend=z.receive==='product';
  const set=(key,value)=>this.setState({[key]:value});
  const segments=(label,items,value,change)=>$('div',{className:'axis101-type axis102-segments',role:'group','aria-label':label,style:{gridTemplateColumns:'repeat('+items.length+',minmax(0,1fr))'}},
   ...items.map(([k,title])=>$('button',{type:'button',key:k,'aria-pressed':k===value,onClick:()=>{if(k!==value)change(k)}},title)));
  const select=(label,key,options,change,placeholder)=>axis101FieldRow(key==='source'?'wallet':'tag',searchable80($('label',{className:'field',key},
   $('span',null,label),$('select',{name:key,required:true,value:z[key],onChange:e=>change(e.target.value)},
   $('option',{value:''},placeholder),...options.map(x=>$('option',{key:x.id,value:x.id},x.name)))),label,options.map(x=>({label:x.name,value:x.id})),change));
  const input=(label,key,type='number',required=true)=>$('label',{className:'field',key},$('span',null,label),
   $('input',{name:key,type,value:z[key],required,...(type==='number'?{min:0,step:'any',inputMode:'decimal'}:type==='date'?{max:iso()}:{maxLength:380}),
    onChange:e=>{const value=e.target.value;if(key==='date'){
     const listed=assets412(s,row,value);
     this.setState({date:value,...(!listed.includes(z.sourceAsset)?{sourceAsset:''}:{}),...(!listed.includes(z.targetAsset)?{targetAsset:''}:{})});
    }else set(key,value)}}));
  const choose=(source,product='')=>this.setState({...clearMove67,...clearCosts67,...source412(rows,source,product),
   ...(z.filled75?{receive:z.receive}:{}),rewardSource:'',vault34:null});
  const types=segments('Earnings type',kinds,kind,k=>this.setState({...clearMove67,...clearCosts67,kind:k,...source412(sources412(s,k,scope)),filled75:false,rewardSource:'',vault34:null}));
  const methods=lending?[['cash','Receive as cash'],['product','Reinvest in lending'],['asset','Receive as asset']]:[['cash','Cash'],['reinvest','Reinvest'],...(earning67(kind)?[['transfer','Transfer']]:[])];
  const assetKey=lending?'targetAsset':'sourceAsset',needAsset=lending?buy:kind!=='interest';
  const symbol=z[assetKey],ready=!!row&&(!lending||!!p)&&(!needAsset||assets.includes(symbol));
  const quick=!event&&!this.props.draft&&quickEarnings75(this,s,scope,z);
  if(!rows.length)return $('div',{className:'axis102-earnings stack'},kinds.length>0&&types,quick,sub(lending?'No active lending products for this selection.':'No eligible accounts for this selection.'),button(lending?'Manage lending products':'View accounts',()=>lending?app.setState({modal:{kind:'catalog40'}}):(app.close(),app.go('accounts')),'secondary'));
  return $('form',{className:'axis100-entry axis101-entry axis102-earnings earnings412',onSubmit:e=>this.submit(e)},
   types,quick,select('Account','source',rows,v=>choose(v),'Choose account…'),
   $('div',{className:'axis100-amount'},amountField(z.amount,e=>set('amount',e.target.value),{focus:!event,step:lending?'any':.01})),
   lending&&row?.routes.length>1&&select('Lending product','product',row.routes,v=>choose(row.id,v),'Choose product…'),
   $('div',{className:'axis102-method'},$('small',null,'Receiving method'),segments('Receiving method',methods,z.receive,v=>this.setState({...clearMove67,receive:v,buyUnits:'',targetAsset:'',shares:''}))),
   row&&needAsset&&(assets.length?select(lending?'Asset to buy':'Source asset',assetKey,assets.map(id=>({id,name:id})),v=>this.setState({...clearMove67,[assetKey]:v,buyUnits:''}),'Choose asset…'):sub('No recorded market assets in this account on this date.')),
   buy&&ready&&input('Units received · '+symbol,'buyUnits'),
   lend&&p?.vault&&$('details',null,$('summary',null,'Vault shares · optional'),input('Shares received','shares','number',false),sub('Leave blank to estimate shares from the last recorded rate.')),
   lend&&p&&!p.vault&&p.method!=='balance'&&input(p.method==='token'?'Tokens received':'Shares received','shares'),
   kind==='interest'&&z.receive==='reinvest'&&sub('Interest stays in this account to compound.'),
   axis101FieldRow('calendar',input('Earnings date','date','date')),
   earning67(kind)?extras67(s,z,p=>this.setState(p),scope,input('Description (optional)','note','text',false)):
    $('details',null,$('summary',null,'Additional details'),input('Description (optional)','note','text',false)),
   !event&&$('label',{className:'fine'},$('input',{type:'checkbox',checked:!!z.again,onChange:e=>set('again',e.target.checked)}),' Save and add another'),
   $('div',{className:'form-actions axis100-save axis101-save'},button('Cancel',()=>app.close()),$('button',{className:'btn primary',type:'submit',value:z.again?'another':'save',disabled:app.saving||!ready},'Save earnings'+(+z.amount>0?' · '+usd(+z.amount):''))));
 }
}

// Compatibility editor for older cross-account, partial and in-kind receipts.
class V106EarningsEditor extends R.Component{
 constructor(p){super(p);this.state=p.event?v106EventDraft(p.s,p.event):{kind:earningKinds40(p.s).find(([kind])=>kind===p.kind)?.[0]||earningKinds40(p.s)[0]?.[0]||'interest',method:'cash',source:p.kind==='lending'?defaults183(p.s,p.source).source:p.source||'',sourceAsset:p.symbol||'',date:iso(),destination:p.kind==='lending'?defaults183(p.s,p.source).destination:'',target:'',targetAsset:p.symbol||'',shares:'',units:'',unitPrice:'',amount:'',buyUnits:'',buyPrice:'',fee:'0',purchaseDate:iso(),note:''};}
 render(){const {app,s,event}=this.props,z=this.state,set=(k,v)=>this.setState({[k]:v}),input=(label,k,type='text',required=true)=>$('label',{className:'field',key:k},$('span',null,label),$('input',{name:k,type,value:z[k],required,...(type==='number'?{min:0,step:'any'}:type==='date'?{max:iso()}:{}),onChange:e=>k==='date'&&reward&&z.purchaseDate===z.date?this.setState({date:e.target.value,purchaseDate:e.target.value}):k==='sourceAsset'?this.setState({sourceAsset:e.target.value,...(!z.targetAsset||z.targetAsset===z.sourceAsset?{targetAsset:e.target.value}:{})}):set(k,e.target.value)})),select=(label,k,opts,change)=>$('label',{className:'field',key:k},$('span',null,label),$('select',{name:k,value:z[k],onChange:e=>change?change(e.target.value):set(k,e.target.value)},...opts.map(([value,label])=>$('option',{key:value,value},label)))),group=(label,k,opts)=>v105GroupedSelect(label,k,z[k],opts,v=>k==='source'?this.setState({source:v,...(z.method==='lend'?defaults183(s,v):{}),sourceAsset:'',...(z.targetAsset===z.sourceAsset?{targetAsset:''}:{})}):k==='target'?this.setState({target:v,targetAsset:axis81TargetAssets(s,v).includes(z.targetAsset)?z.targetAsset:''}):set(k,v),'Select account…'),reward=!z.external34&&z.kind==='lending',lend=reward&&z.method==='reinvest'&&z.targetAsset===lendingSymbol,direct=z.method==='direct',re=z.method==='reinvest'&&!lend,amt=direct?money(Number(z.units)*Number(z.unitPrice)):money(Number(z.amount)),cost=re?money(Number(z.buyUnits)*Number(z.buyPrice)+Number(z.fee)):0;
 const vaults=reward?groups29(s).filter(g=>g.v&&!g.a.archived&&!g.a.closed&&!g.v.archived&&!g.v.closed):[];
 const parent=vaults.find(g=>g.v.id===z.source)?.a;
 const assets=reward?[...new Set(['MORPHO','BTC',...(event&&z.targetAsset&&z.targetAsset!==':other'?[z.targetAsset]:[]),...(parent?axis81TargetAssets(s,parent.id):[])])].filter(v=>v!==lendingSymbol):[];
 const clearUnits={buyUnits:'',buyPrice:'',fee:'0',unitPrice:'',units:'',shares:'',ticker:''};
 const changeMethod=v=>reward?this.setState({...clearUnits,method:v==='vault'?'reinvest':v,targetAsset:v==='vault'?lendingSymbol:v==='direct'&&z.rewardSource==='morpho'?'MORPHO':'',purchaseDate:z.date}):set('method',v);
 const rewardFields=reward&&[
  axis101FieldRow('wallet',select('Account','source',[['','Choose account…'],...vaults.map(g=>[g.v.id,g.a.name])],source=>this.setState({...clearUnits,source,targetAsset:lend?lendingSymbol:''}))),
  (direct||re)&&axis101FieldRow('tag',select('Destination asset','targetAsset',[['','Choose asset…'],...assets.map(v=>[v,v]),[':other','Other…']],targetAsset=>this.setState({...clearUnits,targetAsset}))),
  z.targetAsset===':other'&&input('Asset symbol','ticker'),
  lend&&$('p',{className:'fine'},'The full reward returns to USDC Lending on the earnings date.'),
  lend&&$('details',null,$('summary',null,'Vault shares · optional'),input('Shares received','shares','number',false),sub('Leave blank to estimate shares from the latest saved lending rate.'))
 ];
 const kinds=earningKinds40(s,event),methods=reward?[['cash','Receive as cash'],['direct','Receive as crypto'],['vault','Reinvest in USDC Lending'],['reinvest','Reinvest in another asset']]:[['cash','Cash'],['direct','In kind'],['reinvest','Reinvest']],segments=(label,items,value,change)=>$('div',{className:'axis101-type axis102-segments',role:'group','aria-label':label,style:{gridTemplateColumns:'repeat('+(items===methods&&reward?2:items.length)+',minmax(0,1fr))'}},...items.map(([k,title])=>$('button',{type:'button',key:k,'aria-pressed':k===value,onClick:()=>{if(k!==value)change(k)}},title)));
 if(!kinds.length)return deck(sub('Enable interest, investments or lending on an account to record earnings.'),button('View accounts',()=>{app.close();app.go('accounts')},'secondary'));
 if(reward&&!event&&!vaults.length)return $('div',{className:'stack'},segments('Earnings type',kinds,z.kind,v=>this.setState({kind:v,source:'',method:'cash'})),catalogBody40(app,true));
 return $('form',{className:'axis100-entry axis101-entry axis102-earnings'+(z.kind==='lending'?' lending332':''),onSubmit:async e=>{e.preventDefault();if(app.saving)return;try{const base=event?deleteTransactionRecords(s,v106EventRows(s,event).map(t=>t.id)):s,previous=event?v106EventRows(s,event).find(t=>t.earningsEventRole==='acquisition'):null,
 eventId=event||('earnings:'+id()),result=reward?reward332(base,z,eventId,previous):v106Event(base,z,eventId,previous);if(!confirm((event?'Replace this linked earnings event?':'Save this earnings event?')+'\n\nIncome '+usd(result.amount)+(result.records.length>1?' · '+result.records.length+' linked records':'')+(lend?'\nReinvest full amount in USDC Lending at '+parent.name+(z.shares?'':' · estimated shares'):'')+(re?'\nCash retained: '+usd(result.leftover):'')+'\nNo separate manual entry is needed.'))return;if(app.state.data!==s)throw Error('Ledger changed. Reopen the form.');await app.save(result.next);app.structuralUndo={before:s,after:app.state.data};app.close();app.notify('Earnings event saved. Undo available.');}catch(err){app.notify(err.message);}}},segments('Earnings type',kinds,z.kind,v=>this.setState({kind:v,source:'',sourceAsset:'',...((z.kind==='lending'||v==='lending')?{...clearUnits,external34:false,vault34:null,method:'cash',target:'',targetAsset:'',destination:'',rewardSource:'claim'}:{}),...(v==='lending'?defaults183(s):{})})), reward&&!event&&products40(s).length>0&&button('Other lending products',()=>app.setState({modal:{kind:'catalog40',reward:true}}),'secondary'),$('div',{className:'axis100-amount'},direct?$('div',{className:'axis102-computed-amount'},$('small',null,'Receipt value · USD'),$('strong',null,usd(amt||0))):amountField(z.amount,e=>set('amount',e.target.value),{step:z.kind==='lending'?'any':.01})), $('div',{className:'axis102-method'},$('small',null,'Receiving method'),segments('Receiving method',methods,lend?'vault':z.method,changeMethod)),z.kind==='lending'&&axis101FieldRow('tag',$('label',{className:'field'},$('span',null,'Reward source'),$('select',{name:'rewardSource',value:z.rewardSource??'claim',onChange:e=>this.setState({rewardSource:e.target.value,...(direct&&!z.targetAsset&&e.target.value==='morpho'?{targetAsset:'MORPHO'}:{})})},event&&!['claim','payout','morpho'].includes(z.rewardSource)&&$('option',{value:z.rewardSource},'Original classification'),$('option',{value:'claim'},'USDC claim'),$('option',{value:'payout'},'Coinbase One payout'),$('option',{value:'morpho'},'MORPHO · USD at receipt')))),
 ...(reward?rewardFields:[z.external34&&sub('Original posting accounts retained for this linked reward.'),axis101FieldRow('wallet',group('Source of earnings','source',v106SourceGroups(s,z.kind))),z.kind==='lending'?$('p',{className:'fine'},'Earnings attributed to the lending vault, not the reward token.'):axis101FieldRow('tag',axis62SourceAssetField(s,z.source,z.kind,z.sourceAsset,v=>this.setState({sourceAsset:v,...(!z.targetAsset||z.targetAsset===z.sourceAsset?{targetAsset:v}:{})}))),!direct&&!lend&&axis101FieldRow('wallet',group('Receiving cash account','destination',v105AccountGroups(s,event?[z.destination]:[],'funding'))),(direct||re)&&axis101FieldRow('wallet',group('Receiving investment account','target',v105AccountGroups(s,[],'investment'))),(direct||re)&&axis101FieldRow('tag',$('label',{className:'field',key:'targetAsset'},$('span',null,'Asset '+(direct?'received':'purchased')),$('select',{name:'targetAsset',required:true,value:axis81TargetAssets(s,z.target).includes(z.targetAsset)?z.targetAsset:'',onChange:e=>set('targetAsset',e.target.value)},$('option',{value:''},!z.target?'Select receiving account first':axis81TargetAssets(s,z.target).length?'Select recorded asset…':'No recorded assets · use Buy first'),...axis81TargetAssets(s,z.target).map(v=>$('option',{key:v,value:v},v)))))]),
 axis101FieldRow('calendar',input('Earnings date','date','date')),direct&&input('Units received','units','number'),direct&&input('USD value per unit at receipt','unitPrice','number'),re&&input('Purchase date','purchaseDate','date'),re&&input('Units purchased','buyUnits','number'),re&&input('Purchase price per unit ($)','buyPrice','number'),re&&input('Trading fee ($)','fee','number'),$('details',null,$('summary',null,'Additional details'),input('Description (optional)','note','text',false),$('p',{className:'fine'},'AXIS creates the income, any funding transfer, and the acquisition together. For in-kind receipts, use the actual fair value at receipt; trade fees are included in cost basis.')),re&&$('div',{className:'axis102-receipt-summary'},$('small',null,'Cash retained after purchase'),$('b',null,usd(money(amt-cost)||0))),$('div',{className:'form-actions axis100-save axis101-save'},button('Cancel',()=>app.close()),$('button',{className:'btn primary',type:'submit',disabled:app.saving},app.saving?'Saving…':'Save earnings'+(amt>0?' · '+usd(amt):''))));
 }
}
function v106CanAttribute(...args){return domains.earnings.v106CanAttribute(...args)}
class V106AttributionEditor extends R.Component{
 constructor(p){super(p);const t=p.t;this.state={kind:t.earningsKind||v107EarningKind(v90Activity(p.s,t).subcategory)||'staking',source:t.earningsSourceAccount||'',symbol:t.earningsSourceAsset||''};}
 render(){const {app,s,t}=this.props,z=this.state;return $('form',{className:'stack',onSubmit:async e=>{e.preventDefault();if(app.saving)return;try{const source=z.source,kind=z.kind,sym=z.symbol.trim().toUpperCase(),a=v90Activity(s,t);if(!v106CanAttribute(s,t)||!v106SourceGroups(s,kind,[v102Parent(t.earningsSourceAccount)]).some(g=>g[1].some(o=>o.value===source)))throw Error('Select a valid earnings source.');if((a.subcategory==='Dividends'&&kind!=='dividend')||(a.subcategory==='Interest'&&kind!=='interest'&&kind!=='lending')||(a.subcategory==='Rewards'&&!['staking','lending'].includes(kind))||(v107EarningKind(a.subcategory)&&v107EarningKind(a.subcategory)!==kind))throw Error('Earnings type must match the existing classification.');if(['dividend','staking'].includes(kind)&&!sym)throw Error('Select the source asset.');if(kind!=='lending'&&sym&&!axis62EarningAssets(s,source).includes(sym))throw Error('Select a recorded asset belonging to the source account.');if(sym.length>100)throw Error('Asset symbol is too long.');const obj={...t,earningsKind:kind,earningsSourceAccount:source,earningsAttribution:'explicit'};delete obj.earningsSourceAsset;if(kind==='lending'||sym)obj.earningsSourceAsset=kind==='lending'?lendingSymbol:sym;const next={...s,transactions:s.transactions.map(x=>x.id===t.id?obj:x)};if(app.state.data!==s)throw Error('Ledger changed. Reopen this activity.');await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.close();app.notify('Earnings source updated; no new transactions created.');}catch(err){app.notify(err.message);}}},$('p',{className:'fine'},'Correct the earnings source only. This does not create a payment, acquisition or transfer.'),$('label',{className:'field'},$('span',null,'Earnings type'),$('select',{value:z.kind,onChange:e=>this.setState({kind:e.target.value,source:'',symbol:''})},...['dividend','staking','lending','interest'].map(v=>$('option',{key:v,value:v},v)))),v105GroupedSelect('Source account','source',z.source,v106SourceGroups(s,z.kind,[v102Parent(t.earningsSourceAccount)]),v=>this.setState({source:v,symbol:''}),'Select account…'),z.kind!=='lending'&&axis62SourceAssetField(s,z.source,z.kind,z.symbol,v=>this.setState({symbol:v})),$('div',{className:'form-actions'},button('Cancel',()=>app.close()),$('button',{type:'submit',className:'btn primary'},'Save source')));}
}




function v106PerformanceCard(s,sym,ids,app){
 const x=v106AssetPerformance(s,sym,ids),other=money(x.earnings-x.dividends-x.staking);
 return card('Lifetime gain/loss',x.staking?'Includes staking rewards'+(x.dividends?' and dividends':''):dividendLabel57,
  v7Line('Realized trading P/L',v6Sign(x.realized)),
  v7Line('Unrealized trading P/L',v6Sign(x.unrealized)),
  (!x.staking||x.dividends!==0)&&v7Line('Dividends',v6Sign(x.dividends)),
  x.staking!==0&&v7Line('Staking rewards',v6Sign(x.staking)),
  other!==0&&v7Line('Other asset earnings',v6Sign(other)),
  v7Line('Total gain/loss',v6Sign(x.total)),
  $('p',{className:'fine'},'Trading gains include trade fees. Taxes and unallocated account fees are excluded.'),
  x.rows.length?fold('Earnings history',...x.rows.slice().reverse().map(t=>v6Row(t.date,t.earningsKind,usd(t.amount),()=>app.setState({modal:{kind:'transactionDetail',item:t}})))):$('p',{className:'fine'},'No confirmed asset earnings recorded.'),
  button('Register earnings',()=>app.setState({modal:{kind:'earnings106',source:ids.length===1?ids[0]:'',symbol:sym,earningKind:ids.length===1&&s.accounts.find(a=>a.id===ids[0])?.type==='Crypto'?'staking':'dividend'}}),'text'));
}


const {v110ChartFormat,v110SetChartFormat,v110Arc,axis164PieLines,axis164PieName,axis164PieCaption,v110Chart}=ui.distribution({$,usd,colors,v81Children});
function v110HoldingsChart(...args){return screenModules.holdings.helpers.v110HoldingsChart.apply(this,args)}



// presentation preferences and explicit account lifecycle metadata.
const v111LiabilityColors=['#914c50','#a96160','#b57466','#936c83','#aa8271','#876b68','#846d91','#777e88'];
function v111AssetColor(symbol){return symbolColor(symbol,colors)}
const assetPalette=["#5058B4","#376A88","#397457","#785A90","#92662D","#875156","#3B6972","#617544","#815C45","#625997","#536B87","#286A69","#885773"];
function axis101AssetColor(symbol){return symbolColor(symbol,assetPalette)}
function symbolColor(symbol,palette){
 let hash=2166136261;
 for(const c of String(symbol).trim().toUpperCase())hash=Math.imul(hash^c.charCodeAt(0),16777619);
 return palette[(hash>>>0)%palette.length]
}
const v111Prefs={period:'year',hideZero:false};
function v111Pref(...args){return domains.appearance.v111Pref(...args)}
function v111SetPref(...args){return domains.appearance.v111SetPref(...args)}
function v111HideZero(...args){return domains.accounts.v111HideZero(...args)}
function v111Growth(...args){return domains.accounts.v111Growth(...args)}
// restore V10.1 earnings + trading P/L semantics; use a common period cutoff.
function v113DashboardReturns(...args){return domains.accounts.v113DashboardReturns(...args)}
function v111GrowthLabel(value,label,metric='net worth growth'){return $('small',{className:'v111-growth '+(value>0?'positive':value<0?'negative':'muted'),'aria-label':label+' '+metric+' '+v6Sign(value)},v6Sign(value)+' · '+label);}
function v111Status(...args){return domains.accounts.v111Status(...args)}
function v111StatusLabel(...args){return domains.accounts.v111StatusLabel(...args)}
function v111AccountStatus(...args){return domains.accounts.v111AccountStatus(...args)}
function v111Reconcile(...args){return domains.accounts.v111Reconcile(...args)}
function axis77StatementTimeline(s,a){const rows=F6.statementHistory(a);if(!rows.length)return null;return fold('Statement verification history · '+rows.length,...rows.slice(0,12).map((r,i)=>{const value=v7Cached(s,'statement-ledger-'+r.date,()=>ledger(s,r.date)).balances[a.id]||0,diff=money(value-r.balance);return $('div',{key:r.date+'-'+i,className:'v7-note'},v7Line(r.date,usd(r.balance)),v7Line('Recorded balance now',usd(value)),Math.abs(diff)>.005?$('p',{className:'negative'},'Difference '+usd(diff)+' · review historical transactions'):$('small',{className:'fine'},'Still matches'),r.verifiedAt&&$('small',{className:'fine'},'Verified '+r.verifiedAt.slice(0,10)));}),rows.length>12&&fold('Earlier verifications',...rows.slice(12).map(r=>v7Line(r.date,usd(r.balance)))),$('p',{className:'fine'},'Includes recorded verifications only. Older statements not previously saved cannot be reconstructed.'));}
function accountViews192(s,a){
 const group=groups29(s).find(g=>g.a.id===a.id);
 if(group){
  const parts=group.v?a.name+' — Crypto and '+group.v.name+' together':a.name;
  return sub('Reconcile '+parts+' using the stored account balance.'+(group.cash?' The overview also includes '+group.cash.name+'. Reconcile that cash balance separately.':''))
 }
 const lending=lendingAccounts(s).find(x=>x.parent===a.id);
 if(!lending)return null;
 const crypto=displayAccounts(s).find(x=>x.id===a.id);
 return $('p',{className:'fine'},'Saved as '+a.name+'. Accounts shows this record in two views, '+crypto.name+' and '+lending.name+'. Each balance is counted once.');
}
function v111AccountManagement(app,a){const s=app.state.data,st=v111Status(a),balance=combinedBalances341(s,ledger(s,iso()).balances)[a.id]??ledger(s,iso()).balances[a.id]??0;return $('div',{className:'v111-manage'},accountViews192(s,a),$('p',{className:'fine'},axis64StatementLabel(a)),$('p',{className:'fine'},'Status: '+v111StatusLabel(a)+(a.closedOn?' · Closed '+a.closedOn:'')), $('form',{key:a.id+'-'+st,onSubmit:e=>{e.preventDefault();try{const f=Object.fromEntries(new FormData(e.currentTarget)),next=v111AccountStatus(s,a,f.status,f.closedOn);if(f.status==='closed'&&Math.abs(balance)>.005&&!confirm('This account has a recorded balance of '+usd(balance)+'. Closing it will NOT remove this balance from net worth. Continue?'))return;app.structure({...s,accounts:s.accounts.map(x=>x.id===a.id?next:x)},'Account status updated; history and balance retained.');}catch(err){app.notify(err.message)}}},$(Conditional24,{label:'Account status',name:'status',match:'closed',options:[{value:'active',label:'Active'},{value:'archived',label:'Archived'},{value:'closed',label:'Closed'}],value:st},field('Closing date','closedOn',{type:'date',value:a.closedOn||'',max:iso(),required:false})),$('button',{type:'submit',className:'btn secondary'},'Save account status')), $('p',{className:'fine'},'Archived = hidden from normal entry. Closed = closed at the institution. Both retain history and balances. Existing archived accounts remain archived until explicitly closed.'),$('div',{className:'v111-reconciliation'},$('b',null,'Last balance reconciliation'),$('p',{className:'fine'},a.reconciledOn?a.reconciledOn+' · '+usd(a.reconciledBalance):'Not recorded'),axis77StatementTimeline(s,a),button('Reconcile statement',()=>app.go('review',{autoTab:'balance',reconcileAccount:a.id,reconcileResult:null}),'secondary'), $('p',{className:'fine'},'Enter an independently verified statement balance for the entire stored account (including any lending subaccount). This records a verification, not a transaction or adjustment.')));}
const v111QuoteCache=new WeakMap();
function v111QuoteInfo(...args){return domains.quotes.v111QuoteInfo(...args)}
function v111PriceBadge(s,symbol){const q=v111QuoteInfo(s,symbol);return $('small',{className:q.stale?'v111-stale':'muted',title:'Latest recorded trade or valuation price; stale after 7 calendar days.'},q.date?(q.stale?'Stale price · ':'Price · ')+q.date:'No recorded price');}




// Recovery and diagnostics are deliberately outside the Dashboard.
class AxisRecoveryPanel extends R.Component{
 constructor(props){super(props);this.state={info:null,error:'',busy:false};}
 componentDidMount(){this.live=true;this.refresh();}componentWillUnmount(){this.live=false;}
 async refresh(){try{const info=await window.FolioVault.recoveryInfo();if(this.live)this.setState({info,error:''});}catch(e){if(this.live)this.setState({error:'Recovery information unavailable.'});}}
 async create(){this.setState({busy:true});try{await window.FolioVault.createRecovery();await this.refresh();}catch(e){if(this.live)this.setState({error:'Could not create recovery point. Export an encrypted backup.'});}finally{if(this.live)this.setState({busy:false});}}
 render(){const {info,error,busy}=this.state,fmt=v=>v?new Date(v).toLocaleString():'Not recorded';if(this.props.syncOnly){const x=info?.sync;return card('Sync diagnostics','This device only',v7Line('Last attempt',fmt(x?.lastAttempt)),v7Line('Last successful sync',fmt(x?.lastSuccess)),v7Line('Last result',x?.status||'Not recorded'),button('Refresh status',()=>this.refresh()),$('p',{className:'fine'},'If a conflict occurs, stop editing both devices. Export encrypted backups from both, verify them in Recovery, and compare the affected records before attempting another sync. Do not erase, rejoin or blindly retry. A successful sync here does not by itself verify the other device; compare its latest successful sync and recent activities.'));}return card('Recovery points','Up to five encrypted snapshots on this device',info&&v7Line('Local revision',info.current?'Current when checked':'Changed in another tab — reload before editing'),info&&v7Line('Last backup prepared',fmt(info.backup?.preparedAt)),info&&v7Line('Last backup verified',fmt(info.backup?.verifiedAt)),info&&v7Line('Cloud sync status',info.pending===null?'Not connected':info.pending?'Local changes pending':'No local changes since last recorded sync'),info&&v7Line('Cross-tab write coordination',info.crossTabLock?'Browser lock + revision check':'Revision check only'),info&&v7Line('Last successful sync',fmt(info.sync?.lastSuccess)),info&&$('p',{className:'fine'},'Prepared does not confirm that a file was saved to your device. Verification does not restore records or confirm a backup is the newest copy.'), $('p',{className:'fine'},'Automatically saves the previous ledger before the first edit or sync of each UTC day and before a restore or reset. Keep AXIS open in only one editing tab. Recovery files exclude sync credentials. Export a copy outside this browser for disaster recovery.'),info?.warning&&$('p',{role:'alert'},info.warning),error&&$('p',{role:'alert'},error),button('Create recovery point',()=>this.create(),'secondary',{disabled:busy}),button('Refresh list',()=>this.refresh()),...(info?.points||[]).map(p=>$('div',{key:p.id,className:'page-actions'},$('span',null,fmt(p.createdAt)),button('Download',async()=>{try{await window.FolioVault.downloadRecovery(p.id);}catch{if(this.live)this.setState({error:'Recovery point unavailable.'});}}))),info&&!info.points.length&&$('p',{className:'fine'},'No recovery points yet. Download a point, then use Restore encrypted backup only after reviewing the current ledger.'));}
}



// one canonical location for each tool; retain all existing routes.
// separate everyday financial decisions from workspace administration.


function axisWealthReport(app){
 const z=app.state;
 return $('div',{className:'stack'},card('Wealth attribution','What contributed to household net worth changes?',z.analyticsShowAttribution?axis12AttributionCard(app):button('Calculate wealth attribution',()=>app.setState({analyticsShowAttribution:true}),'secondary'),$('small',{className:'fine'},'Household-wide calculation. Net worth history remains on Dashboard.')),button('View Dashboard',()=>app.go('overview'),'text'));
}


// deterministic, local-only insights. No recommendations change ledger data.
function axis22Insights(...args){return domains.reports.axis22Insights(...args)}




// read-only intelligence over the existing ledger and classifications.
const axis12FmtRate=x=>x===null?'—':x.toFixed(1)+'%';
function axis12Periods(...args){return domains.reports.axis12Periods(...args)}
// A calendar selection and the visible history are deliberately separate.
// Scope and day are part of the cache key. v7Cached is bounded per data revision.
function periodRows47(...args){return domains.reports.periodRows47(...args)}
const trendMetrics47=[['income','Income'],['expense','Net expenses'],['savings','Net savings'],['rate','Savings rate']];
function trendModel47(...args){return domains.reports.trendModel47(...args)}
const trendLabel47=r=>/^\d{4}-\d\d$/.test(r.key)?fmt181(r.from,{month:'short',year:'numeric'}):r.key.replace(/^(\d{4}) (Q\d)$/,'$2 $1');
const span47=r=>fmt181(r.from,r.from.slice(0,4)===r.to.slice(0,4)?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'})+' – '+fmt181(r.to,{month:'short',day:'numeric',year:'numeric'});
const trendValue47=(kind,x)=>kind==='rate'?axis12FmtRate(x):usd(x);
function trendDelta47({prior,current,custom},kind){
 if(!current.count)return 'No recorded activity in this period.';
 if(kind==='rate'&&current.rate===null)return 'Rate unavailable without positive income.';
 if(custom)return 'Totals cover the selected dates.';
 if(!prior||prior[kind]===null)return 'No comparable earlier period.';
 const d=money(current[kind]-prior[kind]);
 return $('span',null,$('b',{style:{color:d===0?'var(--muted)':(d>0)===(kind!=='expense')?'var(--positive)':'var(--danger)'}},
  !d?'No change':kind==='rate'?(d>0?'+':'')+d.toFixed(2)+' pp':v6Sign(d)),' vs '+span47(prior));
}

class TrendDetail47 extends R.Component{
 constructor(p){super(p);this.state={expanded:false}}
 render(){return $('details',{className:'collapse',onToggle:e=>this.setState({expanded:e.currentTarget.open})},
  $('summary',null,this.props.title),this.state.expanded&&$('div',{className:'stack'},this.props.content()))}
}
const detail47=(title,content)=>$(TrendDetail47,{key:title,title,content});
function trendCSV47(...args){return domains.reports.trendCSV47(...args)}


function axis12ComparableRanges(...args){return domains.reports.axis12ComparableRanges(...args)}

function axis12WealthParts(...args){return domains.reports.axis12WealthParts(...args)}
function axis12AttributionCard(...args){return screenModules.reports.helpers.axis12AttributionCard.apply(this,args)}



// budget presentation and cash-health summaries (no ledger migration).
const warningRatio34=.9;
function budgetStatus34(...args){return domains.budget.budgetStatus34(...args)}
function axis121BudgetRange(...args){return domains.budget.axis121BudgetRange(...args)}
function axis121BudgetSummary(...args){return domains.budget.axis121BudgetSummary(...args)}

function axis77BudgetHistory(...args){return domains.budget.axis77BudgetHistory(...args)}



// distinguish recorded lending positions from settled cash.
function axis92LendingLiquidity(s,z,asOf=iso(),raw=null){
 const l=raw||ledger(s,asOf),view=lendingView(s,l),quote=v111QuoteInfo(s,lendingSymbol,asOf),accounts=lendingAccounts(s).filter(a=>!a.closed&&!a.archived&&v6OwnerMatch(a,z)).map(a=>({id:a.id,name:a.name,value:money(view.balances[a.id]||0),observed:lending19(s,a,asOf).observed,stale:!lending19(s,a,asOf).observed||lending19(s,a,asOf).observed<dayShift(asOf,-7)})).filter(a=>a.value>0);
 for(const p of products40(s)){
   if(p.access!=='available'||p.account.archived||p.account.closed||!v6OwnerMatch(p.account,z))continue;
   const q=balance40(s,p,asOf);
   if(q.value>0)accounts.push({id:p.id,name:p.name,value:q.value,observed:q.last,stale:q.last<dayShift(asOf,-7)});
 }
 return {accounts,value:money(accounts.reduce((n,a)=>n+a.value,0)),stale:accounts.some(a=>a.stale)};
}
function axis121HealthSummary(...args){return domains.budget.axis121HealthSummary(...args)}

function axis77EssentialSummary(...args){return domains.budget.axis77EssentialSummary(...args)}



// investment-account boundary, separate from Dashboard growth.
function axis13Scope(...args){return domains.investments.axis13Scope(...args)}
function axis13Range(...args){return domains.investments.axis13Range(...args)}
function observation34(...args){return domains.investments.observation34(...args)}
function axis13Observation(...args){return domains.investments.axis13Observation(...args)}
function axis13Flows(...args){return domains.investments.axis13Flows(...args)}
function axis13Snapshots(...args){return domains.investments.axis13Snapshots(...args)}
function investmentSnapshots341(...args){return domains.investments.investmentSnapshots341(...args)}
// A report-only flag keeps settlement cash in performance. Existing flow logic
// treats purchases and redemptions across the lending boundary as transfers.
function market33(...args){return domains.investments.market33(...args)}
function axis13Report(...args){return domains.investments.axis13Report(...args)}
function report41(...args){return domains.investments.report41(...args)}
function rate341(...args){return domains.investments.rate341(...args)}
const axis13Pct=v=>Number.isFinite(v)?rate341(v*100,true):'—';
function budgetPct341(...args){return domains.budget.budgetPct341(...args)}
function priceChange341(...args){return domains.investments.priceChange341(...args)}
const date341=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)?fmt181(d,{month:'short',day:'numeric',year:'numeric'}):d;
function history25(app,account){
 const z=app.state,k=z.historyPeriod25||'year';
 const market=z.view33!=='all',r=v7Cached(z.data,JSON.stringify([market?'market33':'axis13',v6Owner(z),account,k,iso()]),()=>axis13Report(z.data,z,account,k,iso(),market));

 return stack18(tabs181('Allocation history range',[...periods181,['30','30D'],['90','90D'],['365','365D']],k,
  v=>app.setState({historyPeriod25:v,intelAllocationDate:'',intelAllocationSelected:''})),
  axis13Allocation(app,r))

}

function axis77InvestmentBridge(...args){return domains.investments.axis77InvestmentBridge(...args)}
function axis93ReturnParts(...args){return domains.investments.axis93ReturnParts(...args)}



function axis13AllocationChart(app,items,accounts,date){const chosen=items.find(r=>r.symbol===app.state.intelAllocationSelected),pick=r=>app.setState({intelAllocationSelected:chosen?.symbol===r.symbol?'':r.symbol});return axis79AllocationView(app,items,chosen,pick,accounts,date,{historical:true,region:'Historical allocation carousel',onSelect:symbol=>app.setState({intelAllocationSelected:symbol})});}
function axis13Allocation(app,r){
 const z=app.state,I=window.AxisInvestment,snapshot=r.snapshots.find(p=>p.date===z.intelAllocationDate)||r.snapshots.at(-1),market=r.accounts.some(a=>a.marketOnly),positive=p=>cash33(app.state.data,r.accounts,p.cashByAccount),grossCash=positive(snapshot),allocation=p=>I.allocation(p.holdings,market?0:positive(p)),alloc=allocation(snapshot),rows=alloc.rows.map(x=>({...x,name:x.symbol,color:x.symbol==='Cash'?'#8ca6b8':axis101AssetColor(x.symbol)}));

 const cash=money(snapshot.cash),debt=money(Math.max(0,grossCash-cash));
 return $('div',{className:'stack'},card('Historical allocation',(r.accounts.length===1?r.accounts[0].name:'All investment accounts')+' · '+r.from+' → '+r.to,
 $('div',{className:'metrics'},...[r.snapshots[0],r.snapshots.at(-1)].map((p,i)=>metric(i?'CLOSING VALUE':'OPENING VALUE',p.coverage.missing?'—':usd(p.value),p.date+(p.coverage.stale?' · stale prices':'')))),
 $('small',{className:'fine'},'Account values include transfers. Pick a snapshot below to inspect holdings. This range also sets the CSV dates.'),
 $('label',{className:'field'},$('span',null,'Valuation date'),$('select',{'aria-label':'Valuation date',value:snapshot.date,onChange:e=>app.setState({intelAllocationDate:e.target.value,intelAllocationSelected:''})},...r.snapshots.slice().reverse().map(p=>$('option',{key:p.date,value:p.date},p.date)))),
 rows.length?axis13AllocationChart(app,rows,r.accounts,snapshot.date):$('p',{className:'fine'},market?'No market holdings on this date.':'No positive holdings or cash on this date.'),v7Line('Net cash',usd(cash)),debt>0&&v7Line('Negative cash / margin',usd(debt)),snapshot.transit!==0&&v7Line('Internal transfer clearing',usd(snapshot.transit)),v7Line('Net account value',usd(snapshot.value)),
 $('p',{className:'fine'},market?'Weights use market holdings only. Historical prices may be carried forward.':'Weights include positive brokerage cash. Negative cash and transfer clearing appear separately. Historical prices may be carried forward.'),
 v7Line('Stale / missing positions',snapshot.coverage.stale+' / '+snapshot.coverage.missing)),
 button('Download allocation history (CSV)',()=>downloadReport(['Date','Symbol','Value','Weight %','Stale positions','Missing positions'],r.snapshots.flatMap(p=>allocation(p).rows.map(x=>[p.date,x.symbol,x.value,x.weight,p.coverage.stale,p.coverage.missing])),'axis-allocation-history'),'text'));
}

function axis79ScopeId(accounts,z){const requested=z.perfAccount??z.intelAccount??'';return accounts.some(a=>a.id===requested)?requested:'';}
function axis79ScopeUpdate(account){return {perfAccount:account,intelAccount:account,intelIncomeAccount65:undefined,intelAsset65:'',incomePick182:'',preview181:false,axis60Contribution:0,perfSelected:'',axis57Holding:'',intelAllocationDate:'',intelAllocationSelected:''};}
// Keep saved routes and deep links compatible with earlier releases.
function investmentView35(z){
 const tab=axis79Tab(z.intelTab);
 const sub=['risk','performance'].includes(z.intelTab)?z.intelTab:['risk','income','rebalance'].includes(z.intelAnalysisTab)?z.intelAnalysisTab:'performance';
 return {sub,section:tab!=='analysis'?'portfolio':['risk','rebalance'].includes(sub)?'strategy':'performance'};
}
function axis79Tab(raw){return !raw||raw==='allocation'||raw==='portfolio'?'portfolio':['performance','risk','analysis'].includes(raw)?'analysis':'accounts';}



















// planning records live in the encrypted vault, never in the transaction list.
function cashChoice27(a){
 return typeof a?.cashEligible==='boolean'?a.cashEligible:!/credit[\s-]*(builder|building)|secured[\s-]*savings|restricted[\s-]*(cash|savings)/i.test(a?.name||'');
}
function cashSettings27(a,f){
 if(f.cashEligible==='yes'||f.cashEligible==='no')return {cashEligible:f.cashEligible==='yes'};
 return a?.id?{cashEligible:cashChoice27(a)}:{};
}
function axis14Eligible(...args){return domains.planning.axis14Eligible(...args)}
function planningAccounts34(...args){return domains.planning.planningAccounts34(...args)}
function axis14Scope(...args){return domains.planning.axis14Scope(...args)}
// One cash balance per reporting account. Keep posting IDs intact for audit.
function combinedBalances341(...args){return domains.planning.combinedBalances341(...args)}
function liquidity341(...args){return domains.planning.liquidity341(...args)}
function planningCash34(...args){return domains.planning.planningCash34(...args)}
function planningMap34(...args){return domains.planning.planningMap34(...args)}
function planningSchedules34(...args){return domains.planning.planningSchedules34(...args)}
// Forecast, calendar and management use the same cash IDs. Only editing
// uses the original record. A missing account stays visible in All accounts.

function axis14Candidates(...args){return domains.planning.axis14Candidates(...args)}
function overdue27(...args){return domains.planning.overdue27(...args)}
function axis14Projection(...args){return domains.planning.axis14Projection(...args)}


function scheduleList26(...args){return domains.planning.scheduleList26(...args)}
function forecastPayouts83(...args){return domains.planning.forecastPayouts83(...args)}





// calendar and review-only automation, no new persistent schema.
function orderedAccounts22(...args){return domains.accounts.orderedAccounts22(...args)}
class Order22 extends R.Component{
 constructor(p){super(p);this.state={ids:null}}
 render(){
  const {app,s}=this.props,accounts=managed294(s),byId=new Map(accounts.map(a=>[a.id,a]));
  const changed=this.state.ids&&this.state.base===s;
  const ids=changed?this.state.ids:accounts.map(a=>a.id);
  const move=(i,j)=>{const next=ids.slice();next.splice(j,0,...next.splice(i,1));this.setState({ids:next,base:s})};
  const save=async()=>{
   if(app.state.data!==s||app.saving)return;
   await app.structure(orderedAccounts22(s,ids),'Account order updated.');
  };
  if(ids.length<2)return null;
  return fold('Account order',
   $('p',{className:'fine'},'Choose a position to move an account. Dashboard and Accounts keep their groups and use this order within each group. Linked lending follows its parent.'),
   ...ids.map((id,i)=>{
    const a=byId.get(id);
    return $('label',{key:id,className:'order22'},$('span',null,$('b',null,a.name),$('small',null,a.type+(a.archived?' · Archived':a.closed?' · Closed':''))),
     $('select',{'aria-label':'Position of '+a.name,value:i+1,onChange:e=>move(i,Number(e.target.value)-1)},...ids.map((_,j)=>$('option',{key:j,value:j+1},String(j+1)))));
   }),
   $('div',{className:'page-actions'},button('Save order',save,'primary',{disabled:!changed||app.state.busy}),button('Cancel',()=>this.setState({ids:null}),'text',{disabled:!changed})));
 }
}

// Draw actual signed cash flows around zero. Refunds may exceed gross expenses.
function monthlyCash22(app,h){
 const rows=h.months;if(!rows.length)return null;
 const chosen=rows.find(m=>m.from===app.state.cashMonth22)||rows.at(-1);
 const values=rows.flatMap(m=>[m.income,m.expense]),hi=Math.max(0,...values),lo=Math.min(0,...values),scale=112/(hi-lo||1);
 const bar=(v,color)=>$('i',{style:{height:Math.abs(v)*scale+'px',bottom:(Math.min(0,v)-lo)*scale+'px',background:color}});
 const label=m=>fmt181(m.from,{month:'short',year:'numeric'});
 return $('div',{className:'stack'},
  $('div',{className:'income182 cash22',role:'group','aria-label':'Monthly cash flow chart'},
   ...rows.map(m=>$('button',{type:'button',key:m.from,'aria-pressed':chosen===m,'aria-label':label(m)+' · Income '+usd(m.income)+' · Net expenses '+usd(m.expense),onClick:()=>app.setState({cashMonth22:m.from})},
    $('span',{className:'pair22','aria-hidden':true},$('i',{className:'zero22',style:{bottom:-lo*scale+'px'}}),bar(m.income,'var(--positive)'),bar(m.expense,'var(--danger)')),label(m)))),
  $('div',{className:'cash-row'},$('b',{className:'positive'},'Income'),$('b',null,usd(chosen.income))),
  $('div',{className:'cash-row'},$('b',{className:'negative'},'Net expenses'),$('b',null,usd(chosen.expense))),
  v7Line('Net savings',v6Sign(chosen.savings)),v7Line('Savings rate',axis12FmtRate(axis12Rate(chosen.income,chosen.savings))));
}

function monthGesture22(move){
 return {...swipe22(move),tabIndex:0,onKeyDown:e=>{
  if(e.target!==e.currentTarget||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
 }};
}

function axis15Calendar(...args){return screenModules.activity.helpers.axis15Calendar.apply(this,args)}
function axis15ReviewRows(...args){return domains.review.axis15ReviewRows(...args)}
function axis15Suggestions(...args){return domains.review.axis15Suggestions(...args)}
function axis15Apply(...args){return domains.review.axis15Apply(...args)}
// Checklist and database health previously ran independent searches. Keep both
// matchers and present each set once. Import and statement warnings stay independent.
function duplicateGroups54(...args){return domains.review.duplicateGroups54(...args)}
function axis15Duplicates(...args){return domains.review.axis15Duplicates(...args)}
function changeDuplicate54(...args){return domains.review.changeDuplicate54(...args)}
function duplicatePanel54(app){
 const s=app.state.data,{pending,reviewed}=duplicateGroups54(s,app.state),names=new Map(s.accounts.map(a=>[a.id,a.name]));
 const change=async(key,accept)=>{
  if(app.saving||app.state.data!==s)return;
  try{
   if(accept&&!confirm('Keep every transaction in this group and remove the warning? You can reopen the review later.'))return;
   await app.save(changeDuplicate54(s,key,accept));
   app.notify(accept?'Kept all transactions. Warning cleared.':'Duplicate review reopened.');
  }catch(e){app.notify(e.message)}
 };
 const show=({key,group},accepted)=>{
  const t=group[0],label=t.date+' · '+(v89Description(t)||t.category)+' · '+txPrimary(t)+' × '+group.length;
  return $('details',{key,className:'collapse review54'},$('summary',null,label),$('div',{className:'stack'},
   group.map((r,i)=>v6Row((i+1)+'. '+names.get(r.account)+(r.to?' → '+names.get(r.to):''),
    [r.note||r.category,v89Subcategory(s,r),r.symbol,'ID …'+r.id.slice(-8)].filter(Boolean).join(' · '),txPrimary(r),()=>app.open('transactionDetail',r))),
   button(accepted?'Reopen review':'Mark all as legitimate',()=>change(key,!accepted),accepted?'secondary':'primary',{disabled:app.saving})));
 };
 const list=(entries,accepted)=>[...entries.slice(0,20).map(x=>show(x,accepted)),
  entries.length>20&&lazy18('More groups ('+(entries.length-20)+')',()=>entries.slice(20).map(x=>show(x,accepted)))];
 return card('Possible duplicates',pending.length+(pending.length===1?' group':' groups')+' to review',
  pending.length?sub('Open each entry to compare the details. If all are real, keep them and clear only this warning.'):sub('No same-day duplicate candidates.'),
  list(pending,false),
  reviewed.length>0&&lazy18('Marked legitimate ('+reviewed.length+')',()=>list(reviewed,true)),
  pending.length>0&&button('Download duplicate review (CSV)',()=>downloadReport(['Group','ID','Date','Account','Description','Amount'],
   pending.flatMap(({group},i)=>group.map(t=>[i+1,t.id,t.date,names.get(t.account),t.note,t.amount])),'axis-duplicate-review'),'text'));
}
function axis15StatementLedger(...args){return domains.review.axis15StatementLedger(...args)}
const days21=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
function statementReview21(result,group,balance){
 const exact=[],likely=[],uncertain=[],missing=[];
 for(const x of result.rows)(x.exact?exact:x.status==='candidate'?likely:x.status==='ambiguous'?uncertain:missing).push(x);
 const sum=xs=>money(xs.reduce((n,x)=>n+x.row.amount,0));
 const candidates=balance?.diff?missing.filter(x=>x.row.date<=balance.date&&money(x.row.amount)===balance.diff):[];
 const extra=balance?.diff?result.unmatchedLedger.filter(t=>t.date<=balance.date&&money(-t.amount)===balance.diff):[];
 const hint=candidates.length+extra.length===1&&(candidates[0]?.row||extra[0]);
 return [
  v7Line('Statement activity',result.rows.length+' rows · '+v6Sign(sum(result.rows))),
  missing.length>0&&v7Line('Unmatched statement total',v6Sign(sum(missing))),
  hint&&$('p',{className:'fine'},(candidates.length?'Missing from AXIS? ':'Extra in AXIS? ')+hint.date+' · '+hint.name+' · '+v6Sign(hint.amount)+' could explain the balance difference. Check the original statement.'),
  group('No AXIS entry found',missing),group('Conflicting matches',uncertain),
  group('Check date or description',likely),group('Same date, description and amount',exact)
 ];
}

function axis78ReimbursementRows(...args){return domains.review.axis78ReimbursementRows(...args)}
function axis78LinkReimbursement(...args){return domains.review.axis78LinkReimbursement(...args)}
function axis78ReimbursementPanel(app){const s=app.state.data,items=v7Cached(s,'axis78-reimbursements',()=>window.AxisActivityAudit.matches(axis78ReimbursementRows(s),iso())),tx=new Map(s.transactions.map(t=>[t.id,t])),names=new Map(s.accounts.map(a=>[a.id,a.name])),matched=items.filter(r=>r.candidates.length);return card('Reimbursement matching',matched.length+' unlinked reimbursements with possible expenses', $('p',{className:'fine'},'Same recorded owner and expense category, matching expense detail when present, within 180 days. Partial reimbursements are supported; existing linked reimbursements reduce the available amount. Suggestions are not proof of a match.'),...matched.slice(0,25).map(r=>{const t=tx.get(r.id);return fold(t.date+' · '+(t.note||t.category)+' · '+usd(t.amount),...r.candidates.slice(0,10).map(p=>{const original=tx.get(p.id);return $('div',{className:'v7-note',key:p.id},v7Line(original.note||original.category,usd(p.amount)),$('small',null,p.date+' · '+(names.get(original.account)||'Account')+' · '+(p.exact?'Exact remaining amount':'Partial reimbursement')+' · '+usd(p.remaining)+' available'),button('Inspect expense',()=>app.setState({modal:{kind:'transactionDetail',item:original}}),'text'),button('Link this expense',async()=>{if(app.saving||app.state.data!==s)return app.notify('Records changed. Review again.');if(!confirm('Link this reimbursement to the selected expense? No transaction amount, date or account changes.'))return;try{await app.structure(axis78LinkReimbursement(s,r.id,p.id),'Reimbursement linked. Undo available.');}catch(e){app.notify(e.message);}},'secondary',{disabled:app.state.busy}));}),r.candidates.length>10&&$('p',{className:'fine'},'First 10 candidates shown; use transaction editing for others.'),button('Review reimbursement',()=>app.open('transactions',t),'text'));}),matched.length>25&&$('p',{className:'fine'},'First 25 reimbursements shown.'),!matched.length&&$('p',{className:'fine'},'No eligible matches found. You can still link manually.'),v7Line('Unlinked reimbursements without candidates',String(items.length-matched.length)));}
function axis15SuggestionsPanel(app){
 const s=app.state.data,z=app.state,items=v7Cached(s,'axis15-suggestions-'+v6Owner(z),()=>axis15Suggestions(s,z)),tx=new Map(s.transactions.map(t=>[t.id,t])),names=new Map(s.accounts.map(a=>[a.id,a.name]));
 return $('div',{className:'stack'},duplicatePanel54(app),axis120ReimbursementPanel(app),axis78ReimbursementPanel(app),axis95TransferReview(app),card('Classification suggestions',items.length+' unresolved ordinary activities with consistent history',
 $('p',{className:'fine'},'Uses at least three earlier classified records with the same account, direction and normalized description. All must agree. Valid existing classifications, reimbursements, investments, loans and linked events are not changed.'),
 ...items.slice(0,100).map(x=>{const t=tx.get(x.id);return $('div',{className:'v7-note',key:x.id},v7Line(v89Description(t),v6Sign(t.type==='expense'?-t.amount:t.amount)),$('small',null,t.date+' · '+names.get(t.account)),$('p',null,x.classification.category+' / '+x.classification.subcategory+' · '+x.count+' prior records'),$('div',{className:'page-actions'},button('Review transaction',()=>app.open('transactions',t),'text'),button('Apply suggestion',async()=>{if(app.saving||!confirm('Apply this classification only? Amount, date and account stay unchanged.'))return;try{const current=app.state.data,next=axis15Apply(current,app.state,x);await app.structure(next,'Classification suggestion applied.');}catch(e){app.notify(e.message);}},'secondary')));}),
 !items.length&&$('p',{className:'fine'},'No unresolved activities with a consistent suggestion.'),
 items.length>100&&$('p',{className:'fine'},'First 100 suggestions shown.')));
}
function axis15Alerts(...args){return screenModules.planning.helpers.axis15Alerts.apply(this,args)}



// Activity calendar is a read-only projection of the existing filtered activity list.
function axis151Month(...args){return domains.activity.axis151Month(...args)}

function axis151ActivityCalendar(...args){return domains.activity.axis151ActivityCalendar(...args)}
function axis85DayHeading(app,data){
 const day=data.selected.date;
 const adjacent=n=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
 const prev=adjacent(-1),next=adjacent(1),allowed=d=>d>='1900-01-01'&&d<=data.asOf;
 const jump=d=>{if(allowed(d))app.setState({activityYear:d.slice(0,4),activityMonth:d.slice(5,7),activityFrom:'',activityTo:'',activityCalendarDay:d,activityPage:0,activitySelected:[]});};
 return $('span',{className:'axis85-day-heading'},$('span',{className:'axis85-day-title'},$('span',{className:'sr181'},'Transactions · '+day),fmt181(day,{weekday:'long',month:'short',day:'numeric'})),$('span',{className:'axis85-day-arrows',role:'group','aria-label':'Activity day navigation'},button('‹',()=>jump(prev),'secondary',{'aria-label':'Previous activity day',title:'Previous day',disabled:!allowed(prev)}),button('›',()=>jump(next),'secondary',{'aria-label':'Next activity day',title:'Next day',disabled:!allowed(next)})));
}
// One magnitude scale for both signs within the visible, filtered month.
function balanceDot192(d,peak){
 if(!d?.count)return null;
 const net=d.net;
 const size=net&&peak?4+8*Math.sqrt(Math.min(1,Math.abs(net)/peak)):4;
 return {width:size+'px',height:size+'px',background:net>0?'var(--positive)':net<0?'var(--danger)':'var(--muted)'};
}
function calendar22(...args){return screenModules.activity.helpers.calendar22.apply(this,args)}
function axis151CalendarPanel(app,data,set){
 const {monthKey,days,selected,total,asOf}=data,jump=key=>{if(/^\d{4}-(0[1-9]|1[0-2])$/.test(key)&&key>='1900-01'&&key<='2200-12')set({activityYear:key.slice(0,4),activityMonth:key.slice(5,7),activityFrom:'',activityTo:'',activityCalendarDay:''});},move=n=>{const d=new Date(data.first+'T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);jump(d.toISOString().slice(0,7));};
 const pick=d=>set({activityCalendarDay:d});
 const short=v=>{const a=Math.abs(v),sign=v>0?'+':v<0?'−':'';return sign+'$'+(a>=1000000?(a/1000000).toFixed(a>=10000000?0:1)+'m':a>=1000?(a/1000).toFixed(a>=10000?0:1)+'k':a>=100?Math.round(a).toString():a.toFixed(2).replace(/\.00$/,''));};
 return $('section',{className:'card axis83-calendar-card month22',...monthGesture22(move)},$('h2',{className:'sr181'},'Activity calendar'),
 calendar22(app,data,selected.date,pick,jump,move,false),
 pair(fmt181(selected.date)+' · Day balance',v6Sign(selected.net),color181(selected.net)),fold('Daily & monthly details',$('div',{className:'v7-note axis86-day-summary axis100-day-summary'},$('div',{className:'axis100-day-metrics'},...[["Income",selected.income,usd(selected.income),'positive'],["Expenses",selected.grossExpense,usd(selected.grossExpense),''],["Reimbursements",selected.reimbursements,usd(selected.reimbursements),'positive']].map(([label,value,formatted,cls])=>$('div',{key:label,className:label==='Day balance'?'axis100-day-net':''},$('small',null,label),$('b',{className:value===0?'':cls},formatted))))),
 $('div',{className:'axis83-calendar-totals'},$('div',null,$('small',null,'Month income'),$('b',null,usd(total.income))),$('div',null,$('small',null,'Net expenses'),$('b',null,usd(total.expense))),$('div',null,$('small',null,'Net balance'),$('b',{className:total.net<0?'negative':'positive'},v6Sign(total.net)))),
 fold('Calendar key',sub('Green means a positive day balance, red means negative and gray means zero. Larger dots show larger balances in either direction for this month and these filters. Transfers, trades and loan principal are excluded from the day balance. Reimbursements reduce expenses.'))));
}

// audit: diagnostics only; never repair, overwrite, or publish financial records.
function axis20Audit(...args){return domains.review.axis20Audit(...args)}



// explicit cloud encoding upgrade; local vault and backups remain compatible.



// read-only strategy, scenario modelling and review automation.

function axis25BarChart(...args){return domains.plots.axis25BarChart(...args)}
function axis25Lines(...args){return domains.plots.axis25Lines(...args)}
const riskCache341=new WeakMap();
function axis23Risk(...args){return domains.investments.axis23Risk(...args)}


function axis23RiskPanel(...args){return screenModules.performance.helpers.axis23RiskPanel.apply(this,args)}
function axis24Simulate(...args){return domains.planning.axis24Simulate(...args)}
function axis24CashScenario(...args){return domains.planning.axis24CashScenario(...args)}

 // financial independence projection. Scenario only; no ledger writes.
 const axis130Example=Object.freeze({start:25000,monthly:1500,spending:3000,rate:7,inflation:2.5,years:20});
 function axis130Projection(...args){return domains.planning.axis130Projection(...args)}
 function axis130RecordedInputs(...args){return domains.planning.axis130RecordedInputs(...args)}
 class Axis130Independence extends R.Component{
  constructor(p){super(p);this.state={...axis130Example,advanced:false,recorded:false};}
  render(){const {app,s,z}=this.props,{start,monthly,spending,rate,inflation,years,advanced,recorded}=this.state;
   const change=(key,value)=>this.setState({[key]:value}),numInput=(label,key,value,max,min=0)=>$('label',{className:'field axis130-field'},$('span',null,label),$('input',{type:'number',inputMode:'decimal',min,max,step:.01,value,onChange:e=>change(key,e.target.value===''?'':Number(e.target.value))})),
   range=(label,key,value,min,max,step,unit)=>$('label',{className:'axis130-range'},$('span',{className:'axis130-range-heading'},$('span',null,label),$('strong',null,String(value)+unit)),$('input',{type:'range',min,max,step,value,'aria-label':label,onChange:e=>change(key,Number(e.target.value))}),$('span',{className:'axis130-range-limits'},$('small',null,min+unit),$('small',null,max+unit)));
   let result=null,error='';try{result=axis130Projection(start,monthly,spending,rate,inflation,years);}catch(e){error=e.message;}
   return $('div',{className:'stack axis130'},
    card('Financial independence projection','Hypothetical assumptions · today’s dollars',
     $('div',{className:'axis130-inputs'},
      numInput('Initial investments ($)','start',start,1e12),
      numInput('Monthly contribution ($)','monthly',monthly,1e8),
      numInput('Desired monthly spending in today’s dollars ($)','spending',spending,1e8,.01)),
     $('div',{className:'axis130-sliders'},
      range('Annual return (%)','rate',rate,0,12,.5,'%'),
      range('Annual inflation (%)','inflation',inflation,0,6,.5,'%'),
      range('Investment horizon (years)','years',years,5,40,1,' years')),
     error?$('p',{className:'negative',role:'alert'},error):$('div',{className:'axis130-results','aria-live':'polite'},
      $('div',{className:'axis130-hero'},$('small',null,'Projected investment value'),$('strong',{'data-testid':'fi-nominal'},usd(result.nominal)),$('small',null,'In '+years+' years · nominal dollars')),
      axis25BarChart([{label:'Nominal',values:[result.nominal],colors:['var(--accent)']},{label:'Inflation-adjusted',values:[result.real],colors:['var(--positive)']},{label:'FI target (real)',values:[result.target],colors:['var(--muted)']}],{label:'Projected investment value comparison',format:axisMoney}),
      $('div',{className:'axis130-summary'},
       $('div',{className:'axis130-result-box'},$('span',null,'Value in today’s dollars'),$('strong',{'data-testid':'fi-real'},usd(result.real))),
       $('div',{className:'axis130-result-box'},$('span',null,'FI target at 4% withdrawal'),$('strong',{'data-testid':'fi-target'},usd(result.target)))),
      $('div',{className:'axis130-target'},$('div',{className:'cash-row'},$('b',null,'Target achieved'),$('strong',{'data-testid':'fi-coverage'},result.coverage.toFixed(1)+'%')),
       $('div',{className:'axis130-progress',role:'progressbar','aria-label':'Target achieved','aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':Math.min(100,result.coverage),'aria-valuetext':result.coverage.toFixed(1)+'% of target'},$('div',{style:{width:Math.min(100,result.coverage)+'%'}})),
       $('small',null,result.coverage>=100?'Projected value meets or exceeds the illustrative target.':'Projected shortfall: '+usd(Math.max(0,result.target-result.real))))),
     $('p',{className:'fine'},'Hypothetical constant annual effective returns, monthly compounding and end-of-month contributions. Contributions are fixed nominal dollars. Excludes taxes, fees and volatility. The 4% withdrawal rate is an illustrative assumption, not a guarantee. Only inflation-adjusted value is compared with the real target.'),
     $('div',{className:'page-actions'},button('Reset assumptions',()=>this.setState({...axis130Example}),'text'))));
  }
 }
 function axis24Panel(app){return $(Axis130Independence,{key:'financial-independence',app,s:app.state.data,z:app.state});}

function axis25ScheduleReview(...args){return domains.planning.axis25ScheduleReview(...args)}
function meter25(value,max,color){
 return $('div',{className:'meter25','aria-hidden':true},$('i',{style:{background:color,width:Math.min(100,100*Math.max(0,value)/(max||1))+'%'}}))
}
function cashRows25(s,z,from,to){
 const names=new Map(s.accounts.filter(a=>!loanAccount(a)).map(a=>[a.id,a.name]));
 return Object.entries(F6.cashMovements(s.transactions,v6Scope(s,z),from,to))
  .filter(([id])=>names.has(id)).map(([id,value])=>({id,name:names.get(id),value}))
  .sort((a,b)=>Math.abs(b.value)-Math.abs(a.value))
}
function axis49CashMovements(from,to,z){
 const owner=v6Owner(z),rows=v7Cached(z.data,JSON.stringify(['cash47',owner,from,to]),()=>cashRows25(z.data,z,from,to)),sum=money(rows.reduce((n,x)=>n+x.value,0));
 const group=up=>{
  const list=rows.filter(x=>up?x.value>0:x.value<0);
  return list.length>0&&$('section',{className:'stack'},v7Line(up?'Accounts up':'Accounts down',v6Sign(money(list.reduce((n,x)=>n+x.value,0)))),
   ...list.map(x=>$('div',{key:x.id},v7Line(x.name,v6Sign(x.value)),meter25(Math.abs(x.value),Math.abs(rows[0].value),up?'var(--positive)':'var(--danger)'))))
 };
 return stack18($('small',null,span47({from,to})+' · '+(owner||'All household accounts')),
  $('div',{className:'summary22'},$('small',null,'Net across accounts'),$('strong',null,v6Sign(sum))),
  $('small',{className:'fine'},'Includes transfers, trades and fees. Transfers cancel when both postings are in scope. Loan accounts are excluded.'),
  group(true),group(false),!rows.some(x=>x.value)&&$('small',null,'No net account changes.'),
  button('Download cash movements (CSV)',()=>downloadReport(['Account','Net cash movement'],rows.map(r=>[r.name,r.value]),'axis-account-cash-movements'),'text'))
}
function axis49Checklist(...args){return screenModules.planning.helpers.axis49Checklist.apply(this,args)}


function axis30ReportConsistency(...args){return domains.reports.axis30ReportConsistency(...args)}
function axis30ConsistencyPanel(app){
 const s=app.state.data,z=app.state,open=z.axis30ConsistencyOpen===true;
 return card('Report consistency','Read-only cross-check · all owners',
 button(open?'Hide comparison':'Check financial report totals',()=>app.setState({axis30ConsistencyOpen:!open}),'secondary'),
 open&&(()=>{try{const r=v7Cached(s,'axis30-report-check',()=>axis30ReportConsistency(s,{})),recent=v7Cached(s,'axis30-report-recent',()=>axis30ReportConsistency(s,{},dayShift(iso(),-1),dayShift(iso(),-30))),line=(label,v)=>v7Line(label,v===null?'Not assessed':usd(v));
 return $('div',{className:'stack'},v7Line('Non-price records checked',String(r.count)),line('Recorded income',r.income),line('Net expenses (summary)',r.netExpense),line('Sum of summary categories',r.categoryTotal),line('Detailed spending report',r.details),line('Summary minus category total',r.categoryResidual),line('Summary minus detailed spending',r.detailResidual),line('Last 30 completed days: summary minus detail',recent.detailResidual),v7Line('Excluded bookkeeping records',String(r.excluded)),line('Income tagged as excluded',r.excludedIncome),line('Net expense tagged as excluded',r.excludedExpense),v7Line('Unresolved classifications',String(r.unknown)),
 (r.detailResidual!==null&&Math.abs(r.detailResidual)>.005||Math.abs(r.categoryResidual)>.005)&&$('p',{className:'negative',role:'alert'},'Report totals differ. Review excluded bookkeeping allocations and category metadata before interpreting the discrepancy. No records or report definitions were changed.'),
 $('p',{className:'fine'},'Checks the existing summary and detailed spending paths against one another. Equal totals do not establish bank statement accuracy. Owner-filtered reports and historical statement checks remain separate.'));}catch(e){return $('p',{role:'alert',className:'negative'},'Consistency check could not complete. No records changed.');}})());
}

function axis31Validation(...args){return domains.review.axis31Validation(...args)}

class Axis31BackupVerifier extends R.Component{
 constructor(p){super(p);this.state={busy:false,result:null,error:''};}
 componentDidMount(){this.live=true;}componentWillUnmount(){this.live=false;}
 async verify(e){e.preventDefault();if(this.state.busy)return;const f=e.currentTarget,file=f.elements.verifyBackup.files[0],password=f.elements.verifyPassword.value;if(!file||!password){this.setState({error:'Choose an encrypted backup and enter its local vault password.',result:null});return;}f.elements.verifyPassword.value='';this.setState({busy:true,result:null,error:''});try{
 if(file.size>axis66BackupLimit)throw Error('Backup exceeds the 100 MB file limit.');
 const data=await window.FolioVault.readBackup(JSON.parse(await file.text()),password),current=window.FolioVault.data;if(!current)throw Error('Vault locked.');
 const result={accounts:data.accounts.length,activities:data.transactions.filter(t=>t.type!=='price').length,prices:data.transactions.filter(t=>t.type==='price').length,same:window.FolioSync.eq(window.FolioSync.clean(data),window.FolioSync.clean(current)),date:iso()};
 await window.FolioVault.markBackupVerified?.();if(this.live)this.setState({result});}catch(err){if(this.live)this.setState({error:'Could not verify backup. Check the file, its size (100 MB maximum) and password. No records were changed.'});}finally{if(this.live)this.setState({busy:false});}}
 render(){const {result,error,busy}=this.state;return card('Verify encrypted backup','Read-only recovery rehearsal',
 $('p',{className:'fine'},'Open a backup with its original local vault password and validate its structure. Compare it with the current ledger without restoring, saving or synchronizing it. A different backup can be valid but older.'),
 $('form',{onSubmit:e=>this.verify(e),className:'stack'},$('label',{className:'field'},$('span',null,'Encrypted backup file'),$('input',{name:'verifyBackup',type:'file',accept:'.json,application/json',required:true})),field('Backup password','verifyPassword',{type:'password'}),$('button',{type:'submit',className:'btn primary',disabled:busy},busy?'Verifying…':'Verify without restoring')),
 error&&$('p',{className:'negative',role:'alert'},error),result&&$('div',{className:'stack',role:'status'},$('b',null,'Backup decrypted and validated'),v7Line('Accounts',String(result.accounts)),v7Line('Activities / prices',result.activities+' / '+result.prices),v7Line('Matches current ledger',result.same?'Yes':'No — a different snapshot'),$('p',{className:'fine'},'No replacement or sync was performed. Keep the encrypted file outside the browser.')));}
}

function axis32AssetCards(...args){return domains.investments.axis32AssetCards(...args)}
function axis32SortAssets(...args){return domains.investments.axis32SortAssets(...args)}
function axis32Legend(...args){return domains.plots.axis32Legend(...args)}
function axis32Spark(...args){return domains.plots.axis32Spark(...args)}
function axis32AssetSlide(row,app,a){
 const val=v=>v===null?'—':v6Sign(v),cls=v=>v===null?'muted':v<0?'negative':v>0?'positive':'muted',gain=(label,v)=>$('div',null,$('small',null,label),$('b',{className:cls(v)},val(v)));
 return $('article',{key:row.symbol,className:'axis32-slide','aria-label':row.symbol+' performance card'},
 $('div',{className:'axis32-asset-head'},$('div',null,$('small',null,'ASSET'),$('h3',null,row.symbol)),$('span',{className:'axis32-asset-weight'},pct(row.weight))),
 $('small',{className:row.age===null||row.age>7?'v111-stale':'muted'},row.quote?(row.age>7?'Stale price · ':'Price · ')+row.quote:'No recorded price'),
 $('div',{className:'axis32-current'},$('small',null,'Current value'),$('strong',null,usd(row.value))),
 $('div',{className:'axis32-metrics'},gain('Lifetime gain/loss',row.total),$('div',null,$('small',null,'Open position return'),$('b',{className:cls(row.openReturn)},row.openReturn===null?'—':(row.openReturn>0?'+':'')+pct(row.openReturn)))),
 $('div',{className:'axis32-periods'},...row.periods.map(p=>$('div',{key:p.days},$('small',null,p.days+'D trading P/L'),$('b',{className:cls(p.gain)},val(p.gain)+(p.gain!==null&&p.carried?'*':''))))),
 row.dividends!==0&&$('small',{className:'fine'},dividendLabel57+' · '+usd(row.dividends)),
 row.staking>0&&$('small',{className:'fine'},'Staking included · '+usd(row.staking)),
 axis32Spark(row),
 $('div',{className:'axis32-metrics'},$('div',null,$('small',null,'Shares / units'),$('b',null,displayQuantity(row.shares))),$('div',null,$('small',null,'Average cost'),$('b',null,row.shares>0?displayPrice(row.basis/row.shares):'—')),gain('Realized P/L',row.realized),gain('Unrealized P/L',row.unrealized)),
 button('Details ›',()=>app.go('assetDetail',{perfAccount:a.id,perfSelected:row.symbol,assetRange:30}),'secondary'));
}
// Keep one scroll position per card. A horizontal gesture commits one step,
// while native vertical scrolling and form controls keep their usual behavior.
function swipe22(move){
 let start=null;
 return {
  onTouchStart(e){
   const p=e.touches[0];
   start=e.touches.length===1&&!e.target.closest('input,textarea,select,[contenteditable=true],.axis32-track .axis32-track')?{x:p.clientX,y:p.clientY}:null;
  },
  onTouchCancel(){start=null},
  onTouchEnd(e){
   const p=e.changedTouches[0],a=start;start=null;
   if(!a||!p||e.touches.length)return;
   const dx=p.clientX-a.x;
   if(Math.abs(dx)>=Math.max(36,1.5*Math.abs(p.clientY-a.y))){
    if(e.cancelable)e.preventDefault();
    move(dx<0?1:-1);
   }
  }
 };
}
class Axis32Carousel extends R.Component{
 constructor(p){
  super(p);this.state={index:0};
  this.gesture=swipe22(n=>this.choose(this.state.index+n));
 }
 cards(){return this.props.rows||this.props.items}
 keyOf(x){return x.symbol||x.name}
 current(){return Math.max(0,Math.min(this.state.index,this.cards().length-1))}
 setTrack=t=>{
  this.track=t;
  if(!t)return;
  t.read52=()=>{
   const i=this.current(),row=this.cards()[i];
   return {name:row&&(row.id||this.keyOf(row)||row.label),index:i,selection:this.props.selected};
  };
  t.restore52=saved=>{
   const rows=this.cards();
   const i=saved.name?rows.findIndex(row=>(row.id||this.keyOf(row)||row.label)===saved.name):saved.index;
   if(i<0||i>=rows.length)return;
   // The budget chart owns its selection. The other linked selections use route state.
   if(this.props.select&&saved.selection!==undefined)this.props.select(saved.selection);
   this.setState({index:i},()=>this.align());
  };
 }
 componentDidMount(){
  this.sync();
  if(this.track&&typeof ResizeObserver!=='undefined'){
   this.observer=new ResizeObserver(()=>this.align());
   this.observer.observe(this.track);
  }
 }
 componentWillUnmount(){this.observer?.disconnect()}
 componentDidUpdate(prev){
  if(prev.selected!==this.props.selected||this.current()!==this.state.index)this.sync();
  else this.align();
 }
 sync(){
  const key=this.props.selected,i=key?this.cards().findIndex(x=>this.keyOf(x)===key):-1;
  const next=i<0?this.current():i;
  if(next!==this.state.index)this.setState({index:next});else this.align();
 }
 align(){
  const t=this.track,c=t?.children[this.current()];
  if(!c||c.hidden)return;
  const x=c.offsetLeft-t.children[0].offsetLeft;
  if(Math.abs(t.scrollLeft-x)>1)t.scrollLeft=x;
 }
 choose(i){
  const rows=this.cards(),n=rows.length;if(!n)return;
  const index=UX.wrap(i,n);
  if(index===this.state.index){this.align();return}
  this.setState({index},()=>{
   const card=this.track?.children[index];
   if(card?.animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    card.animate([{opacity:.65},{opacity:1}],{duration:150,easing:'ease-out'});
  });
  (this.props.onSelect||this.props.select)?.(this.keyOf(rows[index]));
 }
 scroll(){
  const t=this.track;if(!t||!t.children[1])return;
  const step=t.children[1].offsetLeft-t.children[0].offsetLeft;
  if(step>0)this.choose(Math.min(t.children.length-1,Math.max(0,Math.round(t.scrollLeft/step))));
 }
 deck(region,unit,renderCard,after){
  const rows=this.cards(),n=rows.length,i=this.current();if(!n)return null;
  const label=unit==='expense'?'':rows[i].label||(productSymbol40(rows[i].symbol)?rows[i].name:rows[i].symbol)||rows[i].name;
  return $('div',{className:'axis32-carousel carousel181',role:'region','aria-roledescription':'carousel','aria-label':region},
   $('div',{className:'axis32-track',role:'group','data-memory52':'cards',ref:this.setTrack,...this.gesture,onScroll:()=>this.scroll(),tabIndex:0,'aria-label':'Swipe through '+unit+' cards','aria-keyshortcuts':'ArrowLeft ArrowRight Home End',
    onKeyDown:e=>{if(e.target===e.currentTarget&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();this.choose(e.key==='Home'?0:e.key==='End'?n-1:i+(e.key==='ArrowRight'?1:-1))}}},
    ...rows.map((row,index)=>{
     const slide=renderCard(row,index,i);
     // Retain native scroll positions while sizing the track to its visible card.
     if(!R.isValidElement?.(slide)||typeof slide.type!=='string')return slide;
     return R.cloneElement(slide,{'aria-roledescription':'slide','data-position52':index+1,
      ...(index===i?{}:{'data-offscreen':'true',inert:'','aria-hidden':true})});
    })),
   n>1&&$('div',{className:'axis32-carousel-nav'},
    button('‹',()=>this.choose(i-1),'secondary',{'aria-label':'Previous '+unit,disabled:n<2}),
    $('div',{className:'position52'},$('span',{'aria-live':'polite','aria-atomic':true},(i+1)+' / '+n+(label&&unit!=='asset'?' · '+label:'')),
     n>1&&n<=10&&$('div',{className:'dots52','aria-hidden':true},rows.map((_,j)=>$('i',{key:j,className:j===i?'current':''})))),
    button('›',()=>this.choose(i+1),'secondary',{'aria-label':'Next '+unit,disabled:n<2})),after);
 }
 render(){return this.deck('Asset performance carousel','asset',h=>axis32AssetSlide(h,this.props.app,this.props.account))}
}
// meaningful chart labels and single-source compact insight drilldowns.
// calendar quarters and metadata-only trip management.
function axis48PeriodKey(...args){return domains.reports.axis48PeriodKey(...args)}
function axis48PeriodRange(...args){return domains.reports.axis48PeriodRange(...args)}
function axis48CompareSummary(ka,kb,a,b,ar,br){
 const rows=[['Income',a.income,b.income],['Net expenses',a.expense,b.expense],['Net savings',a.surplus,b.surplus],['Savings rate',ar,br]],fmt=(v,r)=>r?axis12FmtRate(v):usd(v);
 const delta=money(a.surplus-b.surplus);
 return stack18($('div',{className:'summary22'},$('small',null,'Change in net savings · '+ka+' vs '+kb),
  $('strong',{className:delta<0?'negative':delta>0?'positive':''},v6Sign(delta)),
  $('small',null,'Income '+v6Sign(money(a.income-b.income))+' · Net expenses '+v6Sign(money(a.expense-b.expense)))),
  ...rows.map(([name,x,y],i)=>{
   const d=x===null||y===null?null:money(x-y),rate=i===3,max=Math.max(Math.abs(x),Math.abs(y));
   return $('div',{className:'compare25',key:name},
    $('div',{className:'cash-row'},$('b',null,name),$('strong',{className:!d?'':(i===1?d<0:d>0)?'positive':'negative'},
     d===null?'—':rate?(d>0?'+':'')+d.toFixed(1)+' pp':v6Sign(d))),
    ...[x,y].map((v,j)=>$('div',{className:'line25',key:j},$('small',null,j?kb:ka),
     v===null?$('span'):meter25(Math.abs(v),max,v<0?'var(--danger)':j?'var(--muted)':'var(--accent)'),$('span',null,fmt(v,rate)))))
  }))
}
function axis48CompareChanges(changes,ka,kb,app,a,z){
 const rows=changes.filter(r=>Math.abs(r.value)>=.005).map(r=>({category:r.name,actual:r.x,typical:r.y,delta:r.value,percent:r.y>0?100*r.value/r.y:null})),drill=category=>app.go('transactions',{...activityDefaults,activityFrom:a.from,activityTo:a.to,activityOwner:v6Owner(z),activityCategory:category,activityBudgetNet:true});
 return rows.length?$('div',{className:'stack'},$('small',{className:'fine'},ka+' / '+kb+' · tap a category to inspect'),axis47Changes(rows.slice(0,5),drill,rows,ka+' / '+kb),rows.length>5&&fold('More categories ('+(rows.length-5)+')',axis47Changes(rows.slice(5),drill,rows,ka+' / '+kb))):$('p',{className:'fine'},'No recorded change.');
}

function axis48TravelRows(...args){return domains.reports.axis48TravelRows(...args)}
function axis48AssignTrip(...args){return domains.reports.axis48AssignTrip(...args)}
function travel25(app,trips){
 if(trips.length===1&&trips[0].label==='Unassigned trip')return stack18(
  button('Assign expenses to a trip',e=>{
   const details=Array.from(document.querySelectorAll('details')).find(d=>d.querySelector('summary')?.textContent==='Assign travel expenses');
   if(details){details.open=true;details.scrollIntoView({block:'start'})}
  },'secondary'),
  fold('View allocation',travelMap27(app,trips)));
 return travelMap27(app,trips)
}
function travelMap27(app,trips){
 const positive=trips.filter(x=>x.net>0).sort((a,b)=>b.net-a.net),total=positive.reduce((n,x)=>n+x.net,0);
 if(!total)return null;
 const tiles=v88Treemap(positive.map((x,i)=>({name:x.label,value:x.net,weight:100*x.net/total,color:pref181(i,colors[i%colors.length])})));
 const chosen=tiles.find(x=>x.name===app.state.travelTile25);
 const map=$('div',{className:'v91-map v110-holdings-map',role:'group','aria-label':'Travel allocation treemap'},...tiles.map(r=>
  $('button',{type:'button',key:r.name,className:'v91-tile v110-holding-tile'+(chosen===r?' v91-active':chosen?' v91-dim':''),
   'aria-label':r.name+' '+pct(r.weight),'aria-pressed':chosen===r,style:tileBox22(r,r.color),
   onClick:()=>app.setState({travelTile25:chosen===r?'':r.name})},tileLabel22(r,r.name,r.weight))));
 return stack18(v110Chart(tiles,map,'TRIPS'),chosen&&v7Line(chosen.name,usd(chosen.value)+' · '+pct(chosen.weight)),
  $('small',{className:'fine'},'Share of positive net spending by trip. Tap a segment to highlight it or a trip below for transactions.'))
}

function axis47Legend(...args){return domains.plots.axis47Legend(...args)}
function axis47Changes(rows,drill,all=rows,periodText='last 30 days / typical 30 days'){
 return $('div',{'aria-label':'Net expense changes by category'},$(Axis50Changes,{rows,drill,all,periodText}));
}
class Axis50Changes extends R.Component{
 constructor(p){super(p);this.state={selected:''};}
 render(){const {rows,drill,all,periodText}=this.props,scale=Math.max(1,...all.map(x=>Math.abs(x.delta))),sel=rows.find(x=>x.category===this.state.selected);
 return $('div',{className:'axis47-changes'},...rows.map(x=>$('button',{type:'button',key:x.category,className:'axis47-change'+(sel?.category===x.category?' axis50-selected':''),onClick:()=>this.setState({selected:sel?.category===x.category?'':x.category}),'aria-pressed':sel?.category===x.category,'aria-label':'Inspect '+x.category+' '+v6Sign(x.delta)+'; '+periodText+': '+usd(x.actual)+' / '+usd(x.typical)},$('span',{className:'axis47-change-head'},$('b',null,x.category),$('b',{className:x.delta>0?'negative':'positive'},v6Sign(x.delta)),$('span',{'aria-hidden':true},sel?.category===x.category?'✓':'')),$('span',{className:'axis47-tornado','aria-hidden':true},$('span',{className:'axis47-half axis47-left'},x.delta<0&&$('i',{style:{width:Math.abs(x.delta)/scale*100+'%',background:'var(--positive)'}})),$('span',{className:'axis47-half'},x.delta>0&&$('i',{style:{width:x.delta/scale*100+'%',background:'var(--danger)'}}))),$('small',null,usd(x.actual)+' / '+usd(x.typical)+(x.percent===null?'':' · '+(x.percent>0?'+':'')+x.percent.toFixed(0)+'%')))),sel&&$('div',{className:'axis50-readout','aria-live':'polite'},$('b',null,sel.category),button('View transactions',()=>drill(sel.category),'text',{'aria-label':'View '+sel.category+' transactions'})));
 }
}
function axis50Color(s,kind,name){const keys=Object.keys(v82Hierarchy(s)?.[kind]||{}),i=keys.indexOf(name);return i<0?v111AssetColor(name):[...colors,'#9b805e','#786d9c','#ad776c','#50658b'][i%12];}
function categoryPlot592(...args){return domains.plots.categoryPlot592(...args)}
class Axis50Ring extends R.Component{
 constructor(p){super(p);this.state={selected:p.budget?p.items[0]?.name||'':''};}
 render(){
 const {items,onInspect,onSelect,renderSelected,label='Category distribution',budget=false,summary}=this.props;
 const positive=items.filter(x=>x.value>0),sum=positive.reduce((v,x)=>v+x.value,0),net=money(items.reduce((v,x)=>v+x.value,0));
 const sel=items.find(x=>x.name===(this.props.selected??this.state.selected));
 const choose=x=>{const next=sel?.name===x.name?'':x.name;this.setState({selected:next});if(onSelect)onSelect(next)};
 return $('div',{className:'axis47-spending axis50-ring'},
 categoryPlot592(positive,sum,net,label,sel,choose),
 summary&&$('div',{className:'category-ring-label'},$('span',{className:'muted'},summary==='income'?'TOTAL INCOME':'NET SPENDING'),
  $('strong',null,usd(net)),$('small',{className:'muted'},items.filter(x=>Math.abs(x.value)>1e-9).length+' active categories'),
  sum-net>0.005&&$('small',{className:'muted'},'Only positive amounts appear in the chart.')),
 budget&&items.length>0&&$(Axis61BudgetCarousel,{items,selected:sel?.name||'',select:name=>this.setState({selected:name}),renderSelected}),
 !budget&&!summary&&$('div',{className:'axis47-spending-legend','aria-label':label+' legend'},...items.map(x=>$('button',{type:'button',key:x.name,className:'axis47-spending-row'+(sel?.name===x.name?' axis50-selected':''),onClick:()=>choose(x),'aria-pressed':sel?.name===x.name,'aria-label':'Inspect '+x.name+' '+usd(x.value)},$('i',{style:{background:x.color},'aria-hidden':true}),$('span',null,$('b',null,x.name),$('small',{className:budget&&x.value<0?'positive':undefined},usd(x.value)+(budget?' / '+(x.limit===null?'No limit set':usd(x.limit)):''))),$('strong',null,budget?(x.limit>0?budgetPct341(x.value,x.limit):'—'):(x.value>0?pct(x.value/sum*100):'—')),$('span',{'aria-hidden':true},sel?.name===x.name?'✓':'')))),
 sel&&!summary&&!(budget&&renderSelected)&&(renderSelected?renderSelected(sel):$('div',{className:'axis50-readout','aria-live':'polite'},$('b',null,sel.name),onInspect&&button('View transactions',()=>onInspect(sel),'text',{'aria-label':'View '+sel.name+' transactions'}))));
 }
}
// one selectable budget legend, with on-demand category details.
function axis51BudgetItems(...args){return domains.budget.axis51BudgetItems(...args)}
function axis51BudgetRing(...args){return domains.plots.axis51BudgetRing(...args)}
function axis47Spending(s,r,drill,allActivity){
 const items=[...r.top.map(x=>({name:x.category,value:x.net,color:axis50Color(s,'expense',x.category)})),{name:'Other categories',value:Math.max(0,money(r.positiveTotal-r.top.reduce((v,x)=>v+x.net,0))),color:'#64748b',other:true}].filter(x=>x.value>0);
 return $(Axis50Ring,{items,label:'Spending categories',onInspect:x=>x.other?allActivity():drill(x.name)});
}
function categoryAmount47(...args){return domains.reports.categoryAmount47(...args)}
function axis50CategorySeries(...args){return domains.reports.axis50CategorySeries(...args)}

function axis47ExpenseSlide(x,app){
 const t=app.state.data.transactions.find(t=>t.id===x.id),title=t?.note?.trim()||x.category,scale=Math.max(x.amount,x.median,1);
 return $('article',{className:'axis32-slide axis47-expense',key:x.id},$('div',{className:'axis47-expense-head'},$('small',null,x.category+(x.subcategory?' / '+x.subcategory:'')),$('h3',null,title),$('small',null,x.date)),...[[x.amount,'Recorded expense','var(--accent)'],[x.median,'Typical expense','var(--muted)']].map(([v,label,color])=>$('div',{className:'axis47-expense-bar',key:label},$('div',{className:'axis47-change-head'},$('span',null,label),$('b',null,usd(v))),$('div',{className:'axis47-bar-track'},$('i',{style:{width:v/scale*100+'%',background:color}})))),v7Line('Above typical',v6Sign(money(x.amount-x.median))),$('small',null,'Typical = median of '+x.count+' prior purchases in this category/subcategory.'),button('View transaction',()=>{const item=app.state.data.transactions.find(t=>t.id===x.id);if(item)app.setState({modal:{kind:'transactionDetail',item}})},'secondary'));
}
class Axis47ExpenseCarousel extends Axis32Carousel{
 render(){return this.deck('Unusual expense carousel','expense',x=>axis47ExpenseSlide(x,this.props.app))}
}
function axis33SelectHolding(app,a,symbol){app.setState(prev=>({detailHoldingAccount:a.id,detailHoldingSelected:prev.detailHoldingAccount===a.id&&prev.detailHoldingSelected===symbol?'':symbol}));}
function axis32AccountInvestments(...args){return screenModules.accounts.helpers.axis32AccountInvestments.apply(this,args)}

function axis34QuoteOutcomes(...args){return domains.quotes.axis34QuoteOutcomes(...args)}
function axis34PriceHeader(app){
 const z=app.state,total=v7Cached(z.data,'axis34-active-price-count',()=>quoteTargets(z.data).length),q=z.quoteSummary,phase=q?.phase||'',loading=!!z.quoteLoading,amount=phase==='checking'?q.checked+'/'+q.attempted:phase==='saving'?q.checked+'/'+q.attempted:q?q.updated+'/'+q.total:'—/'+total,label=loading?(phase==='saving'?'Saving':'Checking'):phase==='done'?(q.total===total?'Updated':'Last update'):phase==='failed'?'Not saved':phase==='skipped'?'Skipped':'Last update';
 return $('div',{className:'axis34-price-header'},button(loading?'Updating prices…':'↻ Update prices',()=>app.refreshPrices(false),'primary',{'aria-label':loading?'Updating prices…':'↻ Update prices',title:loading?'Updating prices…':'Update asset prices',disabled:loading||!!z.busy||!total}),$('button',{type:'button',className:'axis83-price-details','aria-label':'Asset prices','aria-describedby':'price-count53',title:'Open saved asset prices and refresh details',onClick:()=>app.go('valuations',{valuationSymbol:''})},$('span',{id:'price-count53',className:'axis34-price-count',role:'status','aria-live':'polite','data-count':amount,title:label+' ('+amount+')'},label+' ('+amount+')')));
}

function axis40ActivityTotals(...args){return domains.activity.axis40ActivityTotals(...args)}
function axis40FilterCaption(...args){return domains.activity.axis40FilterCaption(...args)}
function axis75FilterSnapshot(...args){return domains.activity.axis75FilterSnapshot(...args)}
function axis40ActivitySummary(app,s,z,rows){
 const f=axis40ActivityTotals(s,z,rows),scope=axis40FilterCaption(s,z);
 return fold('Activity at a glance',$('small',{className:'fine'},scope),$('div',{className:'metrics axis40-quick-metrics'},metric('INCOME',usd(f.income)),metric('NET SPENDING',usd(f.expense)),metric('NET BALANCE',v6Sign(f.net),'',f.net<0?'negative':'positive')),
 $('small',{className:'fine'},f.recorded+' recorded movements'+(f.count!==f.recorded?' · '+(f.count-f.recorded)+' future records excluded from totals':'')+' · Matching filters, not account balance change. Reimbursements reduce spending when included.'),
 null);
}
function axis83SavedFilters(app,z){return fold('Saved views',$(Axis76SavedViews,{app,filters:axis75FilterSnapshot(z)}));
}
function axis40AccountMatches(...args){return domains.activity.axis40AccountMatches(...args)}
function axis40InvestmentCoverage(app,account=''){
 const s=app.state.data,z=app.state,p=coverage27(s,z,iso(),account);
 return p.positions&&(p.stale||p.missing)?$('small',{className:'fine axis40-coverage'},p.stale+' stale · '+p.missing+' missing position prices. Balances use recorded values. ',button('Review coverage',()=>app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:account}),'text')):null;
}

function axis41MonthProgress(...args){return domains.selectors.axis41MonthProgress(...args)}
const axis42Levels={focused:{label:'Focused',budget:1,change:100,unusual:100},balanced:{label:'Balanced',budget:warningRatio34,change:50,unusual:0},detailed:{label:'Detailed',budget:.8,change:25,unusual:0}};
function axis42Level(...args){return domains.selectors.axis42Level(...args)}

function axis41Signals(...args){return domains.selectors.axis41Signals(...args)}

function axis41ProgressPanel(app){
 const s=app.state.data,z=app.state,p=v7Cached(s,'axis41-progress-'+v6Owner(z),()=>axis41MonthProgress(s,z)),fmt=k=>p.prior?v6Sign(money(p.current[k]-p.prior[k])):'—';
 return card('Month-to-date progress','Equal completed days · '+(v6Owner(z)||'All owners'),
 p.days>0?$('div',{className:'stack'},$('small',null,p.from+' → '+p.to+' vs '+p.priorFrom+' → '+p.priorTo),
 $('div',{className:'metrics'},metric('INCOME',usd(p.current.income),p.ready?fmt('income')+' vs prior':''),metric('NET SPENDING',usd(p.current.expense),p.ready?fmt('expense')+' vs prior':''),metric('NET SAVINGS',usd(p.current.savings),p.ready?fmt('savings')+' vs prior':'')),
 p.ready&&axis25BarChart([{label:'Income',values:[p.current.income,p.prior.income]},{label:'Net spending',values:[p.current.expense,p.prior.expense]},{label:'Net savings',values:[p.current.savings,p.prior.savings]}],{label:'Matched month-to-date comparison'}),
 p.ready?axis47Legend([['var(--accent)','This month'],['var(--muted)','Previous month']]): $('p',{className:'fine'},'Not enough recorded history in both matching windows for a comparison.'),
 button('View current movements',()=>app.go('transactions',{...activityDefaults,activityFrom:p.from,activityTo:p.to,activityOwner:v6Owner(z)}),'text'),
 button('Compare other periods',()=>app.setState({analyticsTab:'compare',v7ComparisonMode:'month',v7CompareA:p.from.slice(0,7),v7CompareB:p.priorFrom.slice(0,7),analyticsMatchDays:true}),'text')):$('p',{className:'fine'},'No completed days in this month yet.'),
 $('small',{className:'fine'},'Excludes today and uses only the number of days present in both months. Recorded movements, not a forecast. A comparison does not prove complete coverage.'));
}

// read-only goal scenarios. No goal schema changes.
// compact completed-month review; only classified recorded activity.
function axis45MonthlySummary(...args){return domains.reports.axis45MonthlySummary(...args)}

const axis111Tasks=[
 ['reconcile','Reconcile all active accounts','review',{autoTab:'balance'}],
 ['prices','Update investment prices','valuations',{valuationCoverage:'scoped',valuationCoverageAccount:''}],
 ['reimburse','Review pending reimbursements','review',{autoTab:'suggestions'}],
 ['budget','Review budget performance','budget',{}],
 ['plan','Confirm next month’s planned expenses','cashflow',{cashflowHorizon:30,cashflowAccount:''}]
];
function axis111MonthShift(...args){return domains.reports.axis111MonthShift(...args)}
function axis111ChecklistChange(...args){return domains.reports.axis111ChecklistChange(...args)}
function axis111MonthlyReport(...args){return screenModules.reports.helpers.axis111MonthlyReport.apply(this,args)}
class Axis111MonthChecklist extends R.Component{
 constructor(p){super(p);this.state={rows:{},ready:false,busy:false,pendingTask:null,error:''};}
 componentDidMount(){this.live=true;this.load();}
 componentWillUnmount(){this.live=false;}
 async load(){try{const rows=await window.FolioVault.monthlyChecklist();if(this.live)this.setState({rows,ready:true,error:''});}catch(e){if(this.live)this.setState({error:'Checklist unavailable: '+e.message});}}
 async change(task,checked){if(this.pending||!this.state.ready)return;this.pending=true;this.setState({busy:true,pendingTask:{id:task,checked},error:''});try{const rows=await window.FolioVault.changeMonthlyChecklist({month:this.props.month,task,checked});if(this.live)this.setState({rows,busy:false,pendingTask:null});}catch(e){if(this.live)this.setState({busy:false,pendingTask:null,error:e.message});}finally{this.pending=false;}}
 render(){const {app,month}=this.props,{rows,ready,busy,pendingTask,error}=this.state,done=rows[month]||[],next=axis111MonthShift(month,1);
 return card('Month-end checklist','Manual review progress',
 $('div',{className:'cash-row'},$('b',null,ready?done.length+' / '+axis111Tasks.length+' completed':'Loading checklist…'),ready&&done.length===axis111Tasks.length&&$('span',{className:'positive'},'Review complete')),
 $('div',{className:'bar-track',role:'progressbar','aria-label':'Month-end checklist completion','aria-valuemin':0,'aria-valuemax':5,'aria-valuenow':done.length},$('div',{className:'bar-fill',style:{width:done.length/5*100+'%',background:'var(--positive)'}})),
 ...axis111Tasks.map(([id,label,page,extra])=>$('div',{className:'axis111-check-row',key:id},$('label',null,$('input',{type:'checkbox',checked:pendingTask?.id===id?pendingTask.checked:done.includes(id),disabled:!ready||busy,onChange:e=>this.change(id,e.target.checked)}),$('span',null,label)),button('Open ›',()=>app.go(page,{householdOwner:'',...extra,...(id==='budget'?{budgetPeriod:'month',selectedMonth:month}:id==='plan'?{flow181:'calendar',cashflowCalendarMonth:next,cashflowCalendarDay:next+'-01'}:{})}),'text',{'aria-label':'Open '+label}))),
 busy&&$('small',{role:'status',className:'fine'},'Saving checklist…'),error&&$('p',{className:'negative',role:'alert'},error),!ready&&error&&button('Retry',()=>this.load(),'secondary'),
 $('p',{className:'fine'},'Checking an item records that you reviewed it; it does not verify, post, reconcile or change any financial record. Progress is encrypted on this device only, separate from the ledger, and is not synced or backed up.'));
 }
}
function reviewBudget25(q,drill){
 const b=q.budget,remaining=money(b.limit-b.tracked),rows=b.limits.slice().sort((a,c)=>c.spent/c.limit-a.spent/a.limit);
 const color=(spent,limit)=>spent>limit?'var(--danger)':budgetStatus34({spent,limit})==='near'?'var(--warning)':'var(--accent)';
 const category=x=>$('div',{key:x.category},$('div',{className:'cash-row'},button(x.category,()=>drill(x.category),'text'),$('strong',null,usd(x.spent)+' / '+usd(x.limit))),
  meter25(x.spent,x.limit,color(x.spent,x.limit)),x.spent>x.limit&&$('small',{className:'negative'},usd(money(x.spent-x.limit))+' over'));
 return stack18($('div',{className:'summary22'},$('small',null,remaining<0?'Over budget':'Remaining in tracked categories'),
  $('strong',{className:remaining<0?'negative':'positive'},usd(Math.abs(remaining))),meter25(b.tracked,b.limit,color(b.tracked,b.limit)),
  $('small',null,usd(b.tracked)+' of '+usd(b.limit)+' · '+budgetPct341(b.tracked,b.limit))),
  v7Line('Categories over limit',b.over.length+' / '+rows.length),
  ...rows.slice(0,3).map(category),rows.length>3&&fold('Other limits · '+(rows.length-3),...rows.slice(3).map(category)))
}
function observations25(app,q){
 return $(Axis79Carousel,{key:q.key+q.owner,region:'Monthly observations',unit:'observation',rows:q.notes,
  renderCard:(x,i,current)=>$('article',{className:'axis32-slide note25',key:x.id,inert:i===current?undefined:'',
   'aria-hidden':i!==current},$('b',null,x.title),$('strong',{className:x.level==='warning'?'negative':x.level},x.value),
   $('small',null,x.detail),button('Review ›',()=>app.go(x.page,{householdOwner:q.owner,...x.extra}),'text',{'aria-label':'Review '+x.title}))})
}
function savingsExplanation31(q){
 const x=savingsChange31(q.a,q.b);
 if(!x||q.limited)return null;
 return $('div',{className:'guide31'},$('b',null,'Change in savings'),
  pair('Income change',v6Sign(x.income)),pair('Effect of net spending',v6Sign(x.spending)),
  pair('Total change',v6Sign(x.change)),sub('Lower net spending increases savings. Compared with the prior month.'))
}


function axis43GoalRows(...args){return domains.planning.axis43GoalRows(...args)}

function axis43GoalPanel(app){
 const s=app.state.data,z=app.state,months=[3,6,12,24].includes(z.axis43GoalMonths)?z.axis43GoalMonths:12,rows=v7Cached(s,'axis43-goals-'+months,()=>axis43GoalRows(s,iso(),months)),open=rows.filter(x=>!x.complete),done=rows.filter(x=>x.complete);
 const row=x=>$('div',{className:'budget-row',key:x.g.id},$('div',{className:'cash-row'},$('b',null,x.g.name),$('span',null,x.saved===null?'— / '+usd(x.g.target):usd(x.saved)+' / '+usd(x.g.target))),
 $('small',null,x.g.linkedAccount?(x.a?'Linked to '+x.a.name+(x.a.archived?' · archived':''):'Linked account unavailable — edit goal'):'Manual amount'),
 x.saved!==null&&progress(x.saved,x.g.target,x.complete?'var(--positive)':undefined),
 x.complete?$('small',{className:'positive'},'Target reached'):x.gap!==null?v7Line('Remaining',usd(x.gap)):null,
 !x.complete&&x.monthly!==null&&v7Line('Monthly amount for '+months+' months',usd(x.monthly)),
 x.overlap&&$('small',{className:'fine'},'Shares an account with another goal; money may overlap.'),
 x.a&&!axis14Eligible(x.a)&&$('small',{className:'fine'},coinbaseName31(x.a)?'Progress includes the full brokerage balance. Only eligible cash counts toward spending reserves.':'Linked value may not be available as liquid cash.'),
 $('div',{className:'page-actions'},...v81Children(app.editActions('goals',x.g))));
 return $('div',{className:'stack'},button('+ Financial goal',()=>app.open('goals'),'primary'),
 card('Financial goals','All recorded goals · '+open.length+' active · '+done.length+' reached',
 rows.length?$('div',{className:'stack'},$('small',null,'Plan to reach each target in:'),
 tabs181('Goal planning horizon',[3,6,12,24].map(n=>[n,n+' mo']),months,n=>app.setState({axis43GoalMonths:n})),
 ...open.map(row),done.length>0&&fold('Reached goals ('+done.length+')',...done.map(row)),
 $('p',{className:'fine'},'Monthly amounts are simple remaining balances divided over the selected horizon, rounded up to cents. No interest or investment return assumed; not a forecast or combined savings allocation. Linked and manual goals can overlap.')):$('p',{className:'empty'},'Add a goal to track your progress.')),
 button('Review cash flow',()=>app.go('cashflow',{flow181:'forecast'}),'text'));
}

// classify existing income once, using the performance report's source rules.
function axis44Income(...args){return domains.returns.axis44Income(...args)}
function incomeRecords182(...args){return domains.returns.incomeRecords182(...args)}

function axis44IncomePanel(...args){return screenModules.income.helpers.axis44IncomePanel.apply(this,args)}

function axis79Items(...args){return domains.investments.axis79Items(...args)}

function axis79AssetCards(...args){return domains.investments.axis79AssetCards(...args)}

class Axis79Carousel extends Axis32Carousel{
 render(){const {region='Asset carousel',unit='asset',renderCard}=this.props;return this.deck(region,unit,renderCard)}
}
function axis79AssetSlide(x,app,account,historical=false,i=0,count=1){return slide181(x,app,account,historical,i,count)}
function Axis58Carousel(p){
 
 return $(Axis79Carousel,{...p,region:p.region||'Portfolio asset summary carousel',unit:'asset',renderCard:(x,i,current)=>{
  return axis79AssetSlide(x,p.app,p.account,p.historical,i,p.rows.length)
 }})
}

// sort the existing read-only asset metrics, never the allocation geometry or ledger.
function axis79AllocationView(...args){return screenModules.holdings.helpers.axis79AllocationView.apply(this,args)}


/* V6.0 — read-only financial intelligence extensions. */
function axis60BudgetPace(...args){return domains.budget.axis60BudgetPace(...args)}
function axis60BudgetDetail(s,z,x,b){const q=axis60BudgetPace(s,z,x,b);if(!q)return null;return $('div',{className:'v7-note'},$('small',null,'Spending pace · current month'),v7Line('Month elapsed',pct(100*q.days/q.total)),q.perDay!==null&&v7Line('Per day after today',usd(q.perDay)),v7Line('Projected month-end spending',usd(q.projected)),q.projected>x.limit&&$('b',{className:'negative'},'Projected over limit '+usd(q.projected-x.limit)),q.history!==null&&v7Line('Previous 3 complete months · average',usd(q.history)),$('small',{className:'fine'},'Fixed essentials count once. Remaining net spending follows daily pace. Irregular bills and refunds can change the result.'));}
function axis60Attribution(app,r){const s=app.state.data,ids=new Set(scope29(s,r.accounts).map(a=>a.id)),days=Math.round((Date.parse(r.to)-Date.parse(r.from))/86400000)+1,p=v7Cached(s,JSON.stringify(['axis60-attribution',r.from,r.to,[...ids]]),()=>{const raw=performanceData(s,days,r.to),m=new Map();for(const x of lendingPerformanceRows(s,raw.rows)){if(!ids.has(x.account))continue;const a=m.get(x.symbol)||{name:x.symbol===lendingSymbol?'USDC Lending':x.symbol,value:0,income:0};a.value+=x.values.at(-1)-x.income;a.income+=x.income;m.set(x.symbol,a);}return [...m.values()].map(a=>({...a,value:money(a.value),income:money(a.income)})).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value));}),total=money(p.reduce((n,x)=>n+x.value,0)),sel=app.state.axis60AttributionSymbol,selected=p.find(x=>x.name===sel),visible=p.filter(x=>Math.abs(x.value)>.005);
 return card('Asset return contribution',r.from+' → '+r.to+' · trading P/L, excluding distributions',v7Line('Attributed trading gain / loss',v6Sign(total)),!r.invalid&&v7Line('Other account return components',v6Sign(money(r.profit-total))),$('small',{className:'fine'},'Cash earnings, distributions, fees, timing and valuation differences are included in other account return components; not an additional gain. Includes sold positions.'),selected&&v7Line(selected.name,v6Sign(selected.value)),visible.length?$('div',{className:'stack'},...visible.slice(0,8).map(x=>$('button',{type:'button',key:x.name,className:'v6-row','aria-pressed':sel===x.name,onClick:()=>app.setState({axis60AttributionSymbol:sel===x.name?'':x.name})},$('span',{className:'v6-row-main'},$('b',null,x.name),$('div',{className:'bar-track'},$('div',{className:'bar-fill',style:{background:x.value>=0?'var(--positive)':'var(--danger)',width:100*Math.abs(x.value)/(Math.abs(visible[0].value)||1)+'%'}}))),$('b',{className:x.value>=0?'positive':'negative'},v6Sign(x.value)))),visible.length>8&&fold('Other assets',...visible.slice(8).map(x=>v7Line(x.name,v6Sign(x.value))))):$('p',{className:'fine'},'No recorded trading gain or loss in this period.'),$('small',{className:'fine'},'Uses saved prices, which may be incomplete or carried forward.'));}
function axis60Rebalance(...args){return domains.investments.axis60Rebalance(...args)}

function axis60Overlap(...args){return domains.investments.axis60Overlap(...args)}
function axis60OverlapPanel(...args){return screenModules.performance.helpers.axis60OverlapPanel.apply(this,args)}

 // scenario assumptions are view state only; confirmed schedule values remain untouched.
 function axis91ForecastScenario(...args){return domains.planning.axis91ForecastScenario(...args)}
 function forecastHistory35(...args){return domains.planning.forecastHistory35(...args)}
 function axis91ForecastPanel(app,p){
  const z=app.state,s=z.data,history=forecastHistory35(s,p);
  const spending=!p.account&&!v6Owner(z)?spending24(s,z):null,lending=axis80Memo(s,['axis92-forecast-lending',v6Owner(z),p.points[0].date],()=>axis92LendingLiquidity(s,z,p.points[0].date));
  return $('div',{className:'stack axis91-forecast'},
   spending&&!p.estimates?$('div',{className:'stack spend32'},$('h3',null,'Available to spend'),spending.m.ready?$('strong',{className:'big'},usd(spending.m.available)):spendAction32(app,spending.b,spending.m),fold('Spending calculation',axis110SpendCard(app,true))):hint18('Select all owners and all cash accounts for household spending capacity.'),
   $('h3',null,'Projected cash balance'),
   lending.value>0&&$('div',{className:'v7-note'},v7Line('Redeemable lending outside cash forecast',usd(lending.value)),$('small',{className:'fine'},'Owner-scope recorded lending is separate from forecast starting cash. Redeem first and record the withdrawal to an eligible cash account. '+(lending.stale?'Recorded lending valuation is stale.':''))),
   axis25Lines([{label:p.estimates?'Estimated balance':'Scheduled balance',values:p.points.map(x=>x.value),color:'var(--accent)'}],p.points.map(x=>x.date),'Projected cash after scheduled transactions'),
   fold('Cash forecast milestones',...p.points.filter((_,i)=>i%30===0&&i).map(x=>v7Line(fmt181(x.date),usd(x.value)))),
   fold('Forecast assumptions & historical reference',history!==null?v7Line('Average posted net expenses · previous 3 months',usd(history)):$('p',{className:'fine'},'Insufficient recorded history for a three-month spending reference.'),$('p',{className:'fine'},'Historical net expenses may already include scheduled bills and exclude spending posted outside the selected cash accounts, such as credit cards. Do not add the entire historical amount as unscheduled spending. Try additional expenses under Scenario.')));
 }

class Axis61BudgetCarousel extends Axis32Carousel{
 render(){
  const {selected,select,renderSelected}=this.props;
  return this.deck('Budget category carousel','budget category',x=>$('article',{key:x.name,className:'axis32-slide','aria-label':x.name+' budget summary'},renderSelected(x)),
   button('Show total spending',()=>select(''),'text',{disabled:!selected}));
 }
}

function axis63ReconciliationSummary(app,accounts){const s=app.state.data,today=iso(),l=ledger(s,today),verified=accounts.filter(a=>a.reconciledOn),statuses=accounts.map(a=>({a,...F6.statementStatus(a,a.reconciledOn?v7Cached(s,'statement-ledger-'+a.reconciledOn,()=>ledger(s,a.reconciledOn)).balances[a.id]||0:null,today)})),changed=statuses.filter(x=>x.status==='Changed since verification'),old=statuses.filter(x=>x.status==='Older verification');return card('Account verification','Active stored accounts · select an account to compare its statement',v7Line('Verified at least once',verified.length+' / '+accounts.length),v7Line('Not yet verified',String(accounts.length-verified.length)),v7Line('Prior statement now differs',String(changed.length)),v7Line('Verification older than 45 days',String(old.length)),changed.length>0&&$('p',{className:'negative'},'Historical ledger edits changed a previously verified balance. Review the original statement.'),$('label',{className:'check-label'},$('input',{type:'checkbox',checked:!!app.state.axis63ReconcileArchived,onChange:e=>app.setState({axis63ReconcileArchived:e.target.checked,reconcileAccount:'',reconcileResult:null,autoStatementText:'',autoStatementResult:null})}),'Include archived / closed accounts'),fold('Review account status',...statuses.map(({a,status,days})=>v6Row(a.name,status+(a.reconciledOn?' · '+a.reconciledOn+(days!==null?' · '+days+'d ago':''):''),usd(l.balances[a.id]||0),()=>app.setState({reconcileAccount:a.id,reconcileResult:null,autoStatementText:'',autoStatementResult:null})))));}

const axis63Missing='Missing category',axis65MissingSub='Missing subcategory';
function axis63MissingRows(...args){return domains.classification.axis63MissingRows(...args)}
function axis63CategoryChange(...args){return domains.classification.axis63CategoryChange(...args)}

// A path is always within one accounting type. An empty parent means top level.
const editable56=(type,c)=>['Expense','Income'].includes(type)&&!(type==='Income'&&c==='Investments');
const label56=x=>x.category+(x.sub?' / '+x.sub:'');


// Translate an exact path. For a parent rename, keep each original detail.



function editCategory56(...args){return domains.classification.editCategory56(...args)}
function travel56(...args){return domains.classification.travel56(...args)}
// The encrypted preference slots are local only. Undo rewrites just the rows
// still matching this edit. Never overwrite a template the user changed later.
function preferences56(...args){return domains.classification.preferences56(...args)}
function capturePrefs56(...args){return domains.classification.capturePrefs56(...args)}
class CategoryEditor56 extends R.Component{
 constructor(p){
  super(p);
  const {category,sub}=p.source;
  this.state={name:sub||category,parent:sub?category:'',first:'General',review:null,error:''};
 }
 componentDidMount(){this.reveal();}
 componentDidUpdate(_,old){if(!!old.review!==!!this.state.review)this.reveal();}
 reveal(){this.heading?.focus({preventScroll:true});this.heading?.scrollIntoView({block:'center'});}
 review(e){
  e.preventDefault();
  try{
   const {app,s,source}=this.props,{name,parent,first}=this.state;
   if(app.state.data!==s)throw Error('The ledger changed. Reopen this category.');
   this.setState({review:editCategory56(s,{...source,name,parent,first}),error:''});
  }catch(err){this.setState({error:err.message});}
 }
 async save(){
  const {s,app,close}=this.props,{review}=this.state;
  if(!review||app.saving)return;
  if(app.state.data!==s)return this.setState({error:'The ledger changed. Reopen this category.'});
  if(await app.structure(review.next,'Category changes saved. Undo available.',preferences56(review.plan)))close();
 }
 render(){
  const {s,source,close,app}=this.props,{type,category,sub}=source,{name,parent,first,review,error}=this.state;
  const parents=Object.keys(v90Hierarchy(s)[type]).filter(c=>(sub||c!==category)&&editable56(type,c));
  const title=review?'Review changes':sub?'Edit subcategory':'Edit category';
  const input=(key,label,value)=>$('label',{className:'field'},$('span',null,label),$('input',{name:key,required:true,maxLength:100,value,onChange:e=>this.setState({[key]:e.target.value,error:''})}));
  return $('section',{className:'card stack edit56','aria-label':title},
   $('h2',{tabIndex:-1,ref:el=>this.heading=el},title),
   $('div',{className:'fine'},type+' / '+label56(source)),
   review?$('div',{className:'stack'},
    $('div',{className:'path56'},$('small',null,'New classification'),$('strong',null,review.plan.to)),
    v7Line('Activities',String(review.activities)),type==='Expense'&&v7Line('Reimbursements',String(review.refunds)),
    ...review.summary.map((line,i)=>$('p',{key:i,className:!i&&review.plan.demote?'notice56':'fine'},line)),
    $('small',{className:'fine'},'Amounts, dates and balances stay the same. Matching templates and saved views on this device will follow the change.'),
    button(review.plan.demote?(v90Hierarchy(s)[type][category].length>1?'Combine and save':'Move and save'):'Save changes',()=>this.save(),'primary',{disabled:!!app.saving}),
    button('Back to edit',()=>this.setState({review:null,error:''}),'secondary')):
   $('form',{className:'stack',onSubmit:e=>this.review(e)},
    input('name','Name',name),
    $('label',{className:'field'},$('span',null,'Parent group'),
     $('select',{name:'parent',value:parent,onChange:e=>this.setState({parent:e.target.value,error:''})},
      $('option',{value:''},'Top level · '+type),
      $('optgroup',{label:'Under a category'},...parents.map(c=>$('option',{key:c,value:c},c))))),
    !!sub&&!parent&&input('first','First subcategory',first),
    $('small',{className:'fine'},parent?(sub?'Save as a subcategory of '+parent+'.':'This becomes a subcategory. Review how its current subcategories will be combined.'):sub?'This becomes a category. Existing activities go into its first subcategory.':'Keep this as a category or choose a parent to make it a subcategory.'),
    $('button',{type:'submit',className:'btn primary'},'Review changes')),
   error&&$('p',{className:'negative',role:'alert'},error),
   button('Cancel',close,'text',{disabled:!!app.saving}));
 }
}

class Axis63CategoryAdmin extends R.Component{
 constructor(p){super(p);this.state={type:'Expense',create:false};}
 render(){
 const {app,s}=this.props;
 if(this.state.editing)return $(CategoryEditor56,{source:this.state.editing,s:this.state.base,app,close:()=>this.setState({editing:null,base:null})});
 const h=v90Hierarchy(s),type=this.state.type,ids=loanIds(s),counts=new Map(),missing=axis63MissingRows(s);
 for(const t of s.transactions){if(t.type==='price')continue;const a=v90Activity(s,t,ids),k=a.category==='Reimbursements'&&type==='Expense'?a.subcategory:a.type===type?a.category:null;if(k)counts.set(k,(counts.get(k)||0)+1);}
 const submit=(action,cat)=>e=>{e.preventDefault();try{if(app.state.data!==s)throw Error('Ledger changed. Reopen categories.');const f=Object.fromEntries(new FormData(e.currentTarget)),next=axis63CategoryChange(s,type,cat||f.name,f.sub,action);app.structure(next,action==='create'?'Category created.':'Subcategory added.');this.setState({create:false});}catch(err){app.notify(err.message);}};
 const remove=c=>{try{if(app.state.data!==s)throw Error('Ledger changed. Reopen categories.');if(!confirm('Delete '+c+'? '+(counts.get(c)||0)+' activities (including linked reimbursements) will move to Missing category. Transactions and amounts are retained. Category budgets and matching rules will be removed. Database Health will flag affected records until reclassified. Continue?'))return;app.structure(axis63CategoryChange(s,type,c,'','delete'),'Category deleted. Review missing classifications in Database Health.');}catch(e){app.notify(e.message);}};
 const editable=type!=='Other Movement';const removeSub=(c,u)=>{try{if(app.state.data!==s)throw Error('Ledger changed. Reopen categories.');const n=axis65SubcategoryAffected(s,type,c,u).length;if(!confirm('Delete '+c+' / '+u+'? '+n+' activities will need a new subcategory. Parent category, budget and all financial records remain unchanged. Continue?'))return;app.structure(axis63CategoryChange(s,type,c,u,'delete-subcategory'),'Subcategory deleted. Review missing classifications in Database Health.');}catch(e){app.notify(e.message);}};
 const actions=(category,sub='')=>{
  if(!editable56(type,category))return $('small',null,'Protected');
  const path={category,sub,type},label=(sub?'subcategory ':'category ')+label56(path);
  return $('div',{className:'actions56'},
   button('Edit',()=>{if(app.state.toast==='Category changes saved. Undo available.')app.setState({toast:''});this.setState({editing:path,base:s,create:false});},'text',{'aria-label':'Edit '+label}),
   (!sub||axis65CanDeleteSub(type,category,h[type][category],sub))&&button('Delete',()=>sub?removeSub(category,sub):remove(category),'danger text',{'aria-label':'Delete '+label}));
 };
 const entries=Object.entries(h[type]||{}).map(([c,subs])=>$('div',{className:'v7-note category56',key:type+'-'+c},
  $('div',{className:'cash-row'},$('div',null,$('b',null,c),$('small',null,(counts.get(c)||0)+' activities · '+subs.length+' subcategor'+(subs.length===1?'y':'ies'))),actions(c)),
  fold('Subcategories',...subs.map(u=>$('div',{className:'cash-row',key:u},$('span',null,u),actions(c,u))),
   editable&&$('form',{className:'stack',onSubmit:submit('subcategory',c)},field('New subcategory','sub'),$('button',{type:'submit',className:'btn secondary'},'Add subcategory')))));
 return $('div',{className:'stack'},card('Activity categories','Use Edit to rename a category or change its parent. Financial operations are protected.',$('div',{className:'segmented'},...['Expense','Income','Other Movement'].map(k=>button(k,()=>this.setState({type:k,create:false}),type===k?'selected':'text'))),missing.length>0&&button('Review '+missing.length+' missing classifications ›',()=>app.go('dataHealth'),'secondary'),editable&&button(this.state.create?'Cancel new category':'+ Create category',()=>this.setState({create:!this.state.create}),'primary'),this.state.create&&$('form',{className:'stack',onSubmit:submit('create')},field('Category name','name'),field('First subcategory','sub'),$('button',{type:'submit',className:'btn secondary'},'Create category')),...entries),button('Undo structural change',()=>app.undoStructure(),'text'));
 }
}
function axis63MissingPanel(app){
 const s=app.state.data,rows=v7Cached(s,'axis63-missing',()=>axis63MissingRows(s)),n=rows.length,row=t=>v6Row(t.note||t.category,t.date+' · '+(s.accounts.find(a=>a.id===t.account)?.name||'Unknown account')+ ' · '+(v90Activity(s,t).subcategory===axis65MissingSub||v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory===axis65MissingSub?axis65MissingSub:v90Activity(s,t).category||'Missing category'),usd(t.amount),()=>app.open('transactions',t),'transactions');
 return card('Missing classifications',n?n+' activities need review':'No missing categories detected',n>0&&$('div',{className:'stack'},$('p',{className:'negative'},'These records are retained in financial totals but need a valid category or subcategory.'),...rows.slice(0,15).map(row),n>15&&fold('More records ('+(n-15)+')',...rows.slice(15).map(row))),button('Manage categories ›',()=>app.go('categoryTools'),'text'));
}

function axis64StatementLabel(a){return (a?.statementName||a?.name||'Unknown account')+(a?.accountLast4?' · •••• '+a.accountLast4:'');}
function axis64IdentityFields(s,old,name,statement,last4){const nickname=String(name||'').trim(),official=String(statement||'').trim(),digits=String(last4||'').trim();if(!nickname||nickname.length>100||official.length>100||digits&&!/^[0-9]{4}$/.test(digits))throw Error('Enter a nickname, optional statement name and exactly four digits if provided.');if(/^Loan (receivable|payable) · /.test(nickname))throw Error('This prefix is reserved for loan accounts.');if(s.accounts.some(a=>a.id!==old?.id&&[a.name,...(a.aliases||[])].some(x=>x.toLowerCase()===nickname.toLowerCase())))throw Error('Account name or alias already exists.');return {name:nickname,statementName:official,accountLast4:digits,aliases:[...new Set([...(old?.aliases||[]),...(old&&old.name!==nickname?[old.name]:[])])]};}
function axis64IdentityExtra(a){return [
 $('label',{className:'field'},$('span',null,'Cash availability for planning'),
 $('select',{name:'cashEligible',defaultValue:a.id?(cashChoice27(a)?'yes':'no'):'auto'},
 !a.id&&$('option',{value:'auto'},'Use account name initially'),
 $('option',{value:'yes'},'Include if eligible'),$('option',{value:'no'},'Restricted · exclude')),
 $('small',null,'Includes eligible bank, wallet and brokerage cash. A restriction on either linked record excludes their combined cash. Holdings and lending stay outside spendable cash.')),
 field('Name on statement','statementName',{value:a.statementName||'',required:false,placeholder:'Official account name'}),field('Account number · last 4 digits','accountLast4',{value:a.accountLast4||'',required:false,maxLength:4,placeholder:'Optional'}),$('small',{className:'fine'},'Use only the final four digits, not the full account number. Nickname appears in everyday AXIS screens.')];}
function axis64Rename(s,accountId,f){const a=s.accounts.find(x=>x.id===accountId);if(!a||loanAccount(a))throw Error('Account unavailable.');const fields=axis64IdentityFields(s,a,f.name,f.statementName,f.accountLast4),next={...s,accounts:s.accounts.map(x=>x.id===a.id?configure40(s,{...x,...fields,...cashSettings27(a,f),owner:accountOwner(x)},f):x)};validate(next);return next;}



function axis65MissingClassification(...args){return domains.classification.axis65MissingClassification(...args)}
function axis65CanDeleteSub(...args){return domains.classification.axis65CanDeleteSub(...args)}
function axis65SubcategoryAffected(...args){return domains.classification.axis65SubcategoryAffected(...args)}
function axis65DeleteSubcategory(...args){return domains.classification.axis65DeleteSubcategory(...args)}

function axis65Children(e){return R.Children?R.Children.toArray(e.props.children).filter(Boolean):(e.children||[]).flat(Infinity).filter(Boolean);}
function axis65Tabs(app,key,options,content){
 const current=options.some(([k])=>k===app.state[key])?app.state[key]:options[0][0];
 const label={axis65HealthTab:'Database health tools',axis65BackupTab:'Vault and backup tools',axis65SyncTab:'Synchronization tools'}[key]||'Import and export tools';
 return stack18(tabs181(label,options,current,k=>app.setState({[key]:k})),...content(current))
}
function axis78AuditPanel(...args){return screenModules.advanced.helpers.axis78AuditPanel.apply(this,args)}


const axis66BackupLimit=100000000;






// device-local encrypted preferences and explicit, revision-bound sync review.
class Axis76SavedViews extends R.Component{
 constructor(p){super(p);this.state={rows:[],name:'',busy:false,error:''};}
 componentDidMount(){this.live=true;this.refresh();}componentWillUnmount(){this.live=false;}
 async refresh(){try{const rows=await window.FolioVault.activityViews();if(this.live)this.setState({rows,error:''});}catch(e){if(this.live)this.setState({error:'Saved views unavailable. Existing preferences were not changed.'});}}
 async change(kind,name){if(this.state.busy)return;this.setState({busy:true,error:''});try{const rows=await window.FolioVault.changeActivityViews({kind,name,filters:this.props.filters});if(this.live)this.setState({rows,name:'',busy:false});}catch(e){if(this.live)this.setState({busy:false,error:e.message});}}
 render(){const {rows,name,busy,error}=this.state,app=this.props.app;return $('div',{className:'stack'},$('small',{className:'fine'},'Up to five named views, encrypted on this device. They survive reloads, but are not synchronized or included in backups.'),$('form',{className:'stack',onSubmit:e=>{e.preventDefault();if(rows.some(r=>r.name===name.trim())&&!confirm('Replace this saved view?'))return;this.change('save',name);}},$('label',{className:'field'},$('span',null,'View name'),$('input',{value:name,maxLength:40,required:true,onChange:e=>this.setState({name:e.target.value})})),$('button',{className:'btn secondary',type:'submit',disabled:busy},'Save current view')),error&&$('p',{className:'negative',role:'alert'},error),...rows.map(r=>$('div',{className:'page-actions',key:r.name},button(r.name,()=>app.setState({...activityDefaults,...F6.filterView(r.filters),activityFiltersOpen:true,activityPage:0,activitySelected:[],activityBulk:false}),'secondary',{disabled:busy}),button('Delete',()=>{if(confirm('Delete saved view '+r.name+'? No transactions change.'))this.change('remove',r.name);},'danger text',{disabled:busy,'aria-label':'Delete saved view '+r.name}))));}
}
class Axis76ConflictReview extends R.Component{
 constructor(p){super(p);this.state={review:null,choices:{},busy:false,error:'',progress:''};}
 componentDidMount(){this.live=true;}componentWillUnmount(){this.live=false;}
 async inspect(){if(this.state.busy)return;this.setState({review:null,choices:{},busy:true,error:''});try{const review=await window.FolioVault.previewConflicts(progress=>{if(this.live)this.setState({progress});});if(this.live)this.setState({review,busy:false,progress:''});}catch(e){if(this.live)this.setState({busy:false,error:e.message,progress:''});}}
 async apply(){const {review,choices,busy}=this.state;if(busy||!review||!review.conflicts.length||review.conflicts.some(c=>!c.canResolve||!['local','remote'].includes(choices[c.key])))return;if(!confirm('Apply the selected record versions and synchronize? The local ledger is checkpointed first. Cloud history retains earlier encrypted revisions. Review all selections before proceeding.'))return;this.setState({busy:true,error:''});const ok=await this.props.app.syncNow({resolution:{sha:review.sha,revision:review.revision,localHash:review.localHash,baseHash:review.baseHash,choices}});if(this.live)this.setState({busy:false,review:null,choices:{},error:ok?'':'Resolution did not complete. See synchronization status and refresh the comparison.'});}
 render(){const {review,choices,busy,error,progress}=this.state,blocked=review?.conflicts.some(c=>!c.canResolve),ready=review?.conflicts.length>0&&!blocked&&review.conflicts.every(c=>['local','remote'].includes(choices[c.key])),show=x=>x===null?'Deleted / not present':JSON.stringify(x,null,2);return card('Sync conflict review','Read-only comparison until explicitly applied',$('p',{className:'fine'},'Compare conflicting ordinary cash records and their classification together. Trades, linked records and structural conflicts require manual reconciliation. Export and verify encrypted backups first.'),button(busy?'Working…':'Compare conflicting records',()=>this.inspect(),'secondary',{disabled:busy||this.props.app.state.busy||!window.FolioVault.linked()}),progress&&$('p',{role:'status'},progress),error&&$('p',{className:'negative',role:'alert'},error),review&&$('div',{className:'stack'},v7Line('Cloud revision',String(review.revision)),v7Line('Conflicts',String(review.conflicts.length)),!review.conflicts.length&&$('p',{className:'fine'},'No conflicting changes found. Use normal synchronization.'),...review.conflicts.slice(0,100).map(c=>$('div',{className:'v7-note',key:c.key},$('b',null,c.key),c.canResolve?$('div',{className:'stack'},fold('This device',$('pre',{style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},show(c.local))),fold('GitHub copy',$('pre',{style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},show(c.remote))),$('label',{className:'field'},$('span',null,'Keep record version'),$('select',{value:choices[c.key]||'',onChange:e=>this.setState({choices:{...choices,[c.key]:e.target.value}})},$('option',{value:''},'Choose explicitly'),$('option',{value:'local'},'This device'),$('option',{value:'remote'},'GitHub copy')))):$('p',{className:'negative'},'Manual review required; automatic resolution blocked.'))),review.conflicts.length>100&&$('p',{className:'negative'},'More than 100 conflicts. Manual reconciliation required.'),blocked&&$('p',{className:'negative'},'At least one conflict is not eligible. Nothing will be written.'),button('Apply selected versions and sync',()=>this.apply(),'primary',{disabled:busy||this.props.app.state.busy||!ready||review.conflicts.length>100}))); }
}

window.FolioApp=App;window.FolioDemo=demo;window.FolioEmpty=empty;
 // retain existing vault trades and ordinary cash-transfer rows. The optional
 // deterministic route ID links the two without a schema migration or custom account ID.
 const axis87RoutePrefix='axis87-lending-route:';
 function axis87Virtual(...args){return domains.lending.axis87Virtual(...args)}
 function axis87IsLending(...args){return domains.lending.axis87IsLending(...args)}
 function axis87Route(...args){return domains.lending.axis87Route(...args)}
 function axis87RouteTrade(...args){return domains.lending.axis87RouteTrade(...args)}
 function axis87Draft(...args){return domains.lending.axis87Draft(...args)}
 function axis87SaveLending(...args){return domains.lending.axis87SaveLending(...args)}

 // conservative household spending headroom. No changes to ledger or saved plans.
 function householdHealth32(s,asOf){
  return axis80Memo(s,['household-health',asOf],()=>{
   const h=axis121HealthSummary(s,{},asOf);
   return {h,e:axis77EssentialSummary(s,{},h)}
  })
 }
 function axis110CashBase(...args){return domains.budget.axis110CashBase(...args)}
 
 function axis110Spend(...args){return domains.budget.axis110Spend(...args)}
 function spendingIssue32(...args){return domains.budget.spendingIssue32(...args)}
 function spendAction32(app,b,m){
  const label=spendingIssue32(b,m);
  if(!label)return null;
  if(b.obligations===null&&b.eligible&&!b.invalid&&!b.accountShortfalls)return hint18(label);
  return button(label+' ›',event=>{
   if(!b.eligible)return app.go('accountTools');
   if(b.invalid||b.accountShortfalls){
    const selector=b.invalid?'schedules32':'shortfalls32';
    if(app.state.page!=='cashflow')app.go('cashflow',{householdOwner:'',flow181:b.invalid?'recurring':'forecast',cashflowAccount:''});else app.setState({flow181:b.invalid?'recurring':'forecast'});
    requestAnimationFrame(()=>{
     const el=document.querySelector('[data-action="'+selector+'"] details');
     if(el){el.open=true;el.querySelector('summary').focus();el.scrollIntoView({block:'center'})}
    });
    return
   }
   const root=event.currentTarget.closest('.spend32');
   const input=root?.querySelector('[data-reserve="'+(m.reserve===null?'axis110Reserve':'axis110Commitments')+'"]');
   if(!input)return;
   for(let el=input.parentElement;el&&el!==root;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
   input.focus();input.scrollIntoView({block:'center'})
  },'secondary')
 }
 function spending24(...args){return domains.budget.spending24(...args)}
 function axis110SpendCard(...args){return screenModules.dashboard.helpers.axis110SpendCard.apply(this,args)}
 function axis110Wealth(...args){return domains.reports.axis110Wealth(...args)}
 function axis110WealthSummary(a){
  const m=axis110Wealth(a);if(!m)return null;
  return $('div',{className:'v7-note axis110-wealth'},$('h3',null,'Wealth creation efficiency'),$('small',null,'Recorded savings + investment contribution'),$('div',{className:'big '+(m.created<0?'negative':'positive')},v6Sign(m.created)),
   v7Line('Net savings from ordinary income',v6Sign(m.savings)),v7Line('Trading & valuation change',v6Sign(m.valuation)),v7Line('Recorded investment income',v6Sign(m.income)),
   m.share!==null&&$('div',{className:'stack'},$('div',{className:'bar-track',role:'img','aria-label':'Share from savings '+m.share.toFixed(1)+'%, from returns '+(100-m.share).toFixed(1)+'%'},$('div',{className:'bar-fill',style:{width:'100%',background:'var(--positive)'}},$('div',{style:{width:m.share+'%',height:'100%',background:'var(--accent)'}}))),
   v7Line('From saving',m.share.toFixed(1)+'%'),v7Line('From investment returns',(100-m.share).toFixed(1)+'%')),
   m.share===null&&$('p',{className:'fine'},'Contribution shares are not meaningful when either source is negative or combined creation is zero. Signed amounts are retained.'),
   v7Line('Other changes (see full breakdown)',v6Sign(m.other)),v7Line('Total net worth change',v6Sign(a.change)),
   $('p',{className:'fine'},'Savings exclude support, investment income and separately posted financial fees. Investment contribution includes recorded income and valuation changes, net of embedded trading fees; it is not a return rate. Other changes include support, fees, external capital, adjustments and residuals. Missing or stale valuations and incomplete history can affect this calculation.'));
 }
 
 

 // a read-only household briefing. Existing detail views remain canonical.
 function axis90Brief(...args){return screenModules.dashboard.helpers.axis90Brief.apply(this,args)}
 function axis90BriefCard(app){
 const b=axis90Brief(app.state.data,iso(),app.state),levels=['Action required','Worth reviewing','Positive progress','Informational'],rows=b.items.slice(0,3).map(x=>({...x,symbol:x.id,label:x.category||x.title}));
 const slide=x=>$('article',{key:x.id,className:'axis32-slide axis93-insight','aria-label':x.title},$('small',{className:'axis100-insight-status '+(x.priority===0?'negative':x.priority===1?'warning':x.priority===2?'positive':'muted')},levels[x.priority]),$('h3',null,x.category?x.category+' budget':x.title),$('strong',{className:'axis93-value'},x.limit? budgetPct341(x.spent,x.limit):x.value),x.limit&&$('div',{className:'stack'},$('div',{className:'bar-track',role:'progressbar','aria-label':'Budget utilization','aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':Math.min(100,Math.max(0,100*x.spent/x.limit))},$('div',{className:'bar-fill',style:{width:Math.min(100,Math.max(0,100*x.spent/x.limit))+'%',background:x.spent>x.limit?'var(--danger)':'var(--warning)'}})),v7Line('Spent / budget',x.value),v7Line(x.spent>x.limit?'Over budget':'Remaining',usd(Math.abs(x.limit-x.spent)))),$('p',{className:'fine'},x.detail),button('Review details ›',()=>app.go(x.page,x.extra),'secondary'));
 return card('Financial briefing','Household · '+date341(b.asOf),rows.length?$(Axis79Carousel,{key:rows.map(x=>x.id).join('|'),rows,region:'Financial briefing carousel',unit:'insight',renderCard:slide}):$('p',{className:'fine'},'No observations available from the recorded information.'),b.items.length>3&&fold('More observations · '+(b.items.length-3),...b.items.slice(3).map(x=>v6Row(x.title,x.detail,x.value,()=>app.go(x.page,x.extra)))),b.gaps.length>0&&fold('Data limitations · '+b.gaps.length,...b.gaps.map((g,i)=>$('p',{key:i,className:'fine'},g))));
 }
 
 
class ToolFinder32 extends R.Component{
 constructor(p){super(p);this.state={search:''}}
 render(){
  const terms={accountTools:'Rename, archive and cash eligibility',categoryTools:'Categories, subcategories and rules',dataHealth:'Check records and duplicates',valuations:'Review quotes and historical prices',exchangePage:'Import statements or export records',backupTools:'Create or restore a backup',sync:'Sync settings and recovery',loans:'Track loans and repayments',appearance:'Theme, chart style, growth periods and preferences',customize:'Dashboard layout, sections, summary cards and Quick Access'};
  const matches=pages.filter(([id,name])=>terms[id]&&(name+' '+terms[id]).toLowerCase().includes(this.state.search.trim().toLowerCase()));
  return stack18($('input',{type:'search','aria-label':'Search advanced tools',placeholder:'Search prices, backups, categories…',value:this.state.search,onChange:e=>this.setState({search:e.target.value})}),
   ...matches.map(([id,name])=>$('div',{key:id},v6Row(name,terms[id],'',()=>this.props.app.go(id)))),
   !matches.length&&hint18('No match. Try a shorter search.'))
 }
}

 // reviewed transaction operations. Reuse ordinary ledger records and classifications.
 function axis120CashAccount(...args){return domains.review.axis120CashAccount(...args)}
 
 function axis120Ordinary(...args){return domains.review.axis120Ordinary(...args)}
 function axis120SplitGroup(...args){return domains.review.axis120SplitGroup(...args)}
 function axis120Split(...args){return domains.review.axis120Split(...args)}
 class Axis120SplitEditor extends R.Component{
  constructor(p){super(p);this.state={count:2,amounts:[String(money(p.t.amount/2))]};}
  render(){const {app,s,t}=this.props,{count,amounts}=this.state,a=v90Activity(s,t),rest=money(t.amount-amounts.slice(0,count-1).reduce((n,v)=>n+(Number(v)||0),0));
   return card('Split expense',usd(t.amount)+' · '+t.date,$('form',{onSubmit:async e=>{e.preventDefault();try{const f=Object.fromEntries(new FormData(e.currentTarget)),parts=Array.from({length:count},(_,i)=>({amount:i===count-1?rest:Number(amounts[i]),category:f['part'+i+'_category'],subcategory:f['part'+i+'_subcategory']})),next=axis120Split(s,t,parts);if(app.state.data!==s||app.saving)throw Error('Ledger changed. Review again.');if(!confirm('Save '+count+' expense portions? Total and account balance remain unchanged. Each portion can be edited individually; Undo is available after saving.'))return;await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.setState({splitItem:null});app.notify('Expense split. Undo available.');}catch(e){app.notify(e.message);}}},
   ...Array.from({length:count},(_,i)=>$('div',{className:'v7-note',key:i},$('b',null,'Portion '+(i+1)),i===count-1?v7Line('Remaining amount',usd(rest)):$('label',{className:'field'},$('span',null,'Portion '+(i+1)+' amount ($)'),$('input',{type:'number',inputMode:'decimal',min:.01,max:t.amount,step:.01,required:true,value:amounts[i]||'',onChange:e=>this.setState({amounts:amounts.map((v,j)=>i===j?e.target.value:v)})})), $(V90ClassificationFields,{s,type:'Expense',prefix:'part'+i+'_',category:a.category,subcategory:a.subcategory}))),
   $('div',{className:'page-actions'},button('+ Add portion',()=>this.setState({count:count+1,amounts:[...amounts,'']}),'secondary',{disabled:count>=8}),button('Remove last portion',()=>this.setState({count:count-1,amounts:amounts.slice(0,-1)}),'text',{disabled:count<=2})),v7Line('Total purchase',usd(t.amount)), $('button',{type:'submit',className:'btn primary',disabled:rest<=0||app.saving},'Save split'),button('Cancel',()=>app.setState({splitItem:null}),'text')));
  }
 }
 function axis120Bulk(...args){return domains.review.axis120Bulk(...args)}
 function axis120Import(...args){return domains.review.axis120Import(...args)}
 class Axis120StatementImport extends R.Component{
  constructor(p){super(p);this.state={selected:[],busy:false,error:''};}
  render(){const {app,s,account,result}=this.props,{selected,busy,error}=this.state,items=result.rows.filter(x=>x.status==='unmatched'),shown=items.slice(0,100);
   if(!v90Hierarchy(s)||!axis120CashAccount(s.accounts.find(a=>a.id===account)))return null;
   if(!items.length)return null;
   return fold('Import unmatched statement rows · '+items.length,$('p',{className:'fine'},'Select only genuine new ordinary expenses, income or incoming reimbursements. Skip transfers, card payments, security trades, corrections and ambiguous rows. Review the original statement. Nothing is posted automatically. First 100 unmatched rows shown; rerun the match for remaining rows.'),
   $('form',{onSubmit:async e=>{e.preventDefault();if(busy||app.saving)return;try{const f=Object.fromEntries(new FormData(e.currentTarget)),chosen=selected.map(k=>{const row=items.find(x=>x.row.id===k).row,type=f['kind_'+k]||(row.amount<0?'Expense':'Income');return {rowId:k,classification:{type,category:f['row'+k+'_category'],subcategory:f['row'+k+'_subcategory']}};}),next=axis120Import(s,account,result.rows.map(x=>x.row),chosen);if(app.state.data!==s)throw Error('Ledger changed. Match statement again.');if(!confirm('Import '+chosen.length+' reviewed rows into '+s.accounts.find(a=>a.id===account).name+'? This changes recorded balances.'))return;this.setState({busy:true,error:''});await app.save(next,{auditSource:'import'});app.structuralUndo={before:s,after:app.state.data};app.setState({autoStatementResult:null});app.notify(chosen.length+' statement activities imported. Undo available.');}catch(e){this.setState({busy:false,error:e.message});}}},
   ...shown.map(({row})=>$('div',{className:'v7-note',key:row.id},$('label',{className:'axis120-checkbox'},$('input',{type:'checkbox',checked:selected.includes(row.id),onChange:e=>this.setState({selected:e.target.checked?[...selected,row.id]:selected.filter(k=>k!==row.id)})}),$('span',null,row.date+' · '+row.name+' · '+v6Sign(row.amount))),selected.includes(row.id)&&$(Axis120ImportFields,{key:row.id,s,row,account}))),
   !shown.length&&$('p',{className:'fine'},'No unmatched statement rows.'),error&&$('p',{className:'negative',role:'alert'},error),$('button',{type:'submit',className:'btn primary',disabled:!selected.length||busy||app.saving},'Review & import '+selected.length+' rows')));
  }
 }
 class Axis120ImportFields extends R.Component{constructor(p){super(p);this.state={kind:p.row.amount<0?'Expense':'Income'};
   this.hint=suggest20(p.s,{source:p.account,note:p.row.name,kind:this.state.kind.toLowerCase()});
   if(this.hint.category==='Investments')this.hint={};}render(){const {s,row}=this.props,{kind}=this.state;return $('div',{className:'stack'},$('label',{className:'field'},$('span',null,'Import as'),$('select',{name:'kind_'+row.id,value:kind,onChange:e=>this.setState({kind:e.target.value})},$('option',{value:row.amount<0?'Expense':'Income'},row.amount<0?'Expense':'Income'),row.amount>0&&v90Hierarchy(s)['Other Movement']?.Reimbursements?.length>0&&$('option',{value:'Other Movement'},'Incoming reimbursement'))),kind==='Other Movement'?$('div',{className:'stack'},$('input',{type:'hidden',name:'row'+row.id+'_category',value:'Reimbursements'}),$('label',{className:'field'},$('span',null,'Reimbursed category'),$('select',{required:true,name:'row'+row.id+'_subcategory',defaultValue:''},$('option',{value:''},'Select…'),...v90Hierarchy(s)['Other Movement'].Reimbursements.map(x=>$('option',{value:x,key:x},x))))):[this.hint.category&&$('small',null,'Suggested from this account’s history'),$(V90ClassificationFields,{key:kind,s,type:kind,prefix:'row'+row.id+'_',category:this.hint.category,subcategory:this.hint.sub})]);}}
 function axis120Reimbursements(...args){return domains.review.axis120Reimbursements(...args)}
 function axis120MarkExpected(...args){return domains.review.axis120MarkExpected(...args)}
 function axis120ReimbursementPanel(...args){return screenModules.advanced.helpers.axis120ReimbursementPanel.apply(this,args)}
 function axis120SubscriptionHistory(...args){return domains.review.axis120SubscriptionHistory(...args)}
 function axis120SubscriptionPanel(app){const s=app.state.data,z=app.state,rows=v7Cached(s,'v12-subscriptions-'+v6Owner(z),()=>axis120SubscriptionHistory(s,z)),names=new Map(s.accounts.map(a=>[a.id,a.name]));return card('Subscription price history','Recorded charges · last 365 days',...rows.slice(0,30).map(x=>fold(x.name+' · '+usd(x.latest)+' · '+v6Sign(x.delta),$('small',null,(names.get(x.account)||'Account')+' · '+(x.percent===null?'—':x.percent.toFixed(1)+'%')+' vs previous charge'),...x.rows.slice().reverse().map(r=>v7Line(r.date,usd(r.amount))),button('View transactions',()=>app.go('transactions',{...activityDefaults,activityAccount:x.account,activitySearch:x.name,activityYear:'all'}),'text'))),!rows.length&&$('small',null,'No repeated classified subscription charges with distinct months.'),rows.length>30&&$('small',null,'First 30 groups shown.'),$('p',{className:'fine'},'Groups exact normalized descriptions, account and classification; multiple charges in the same month are excluded. Differences may reflect plan changes, taxes or discounts, not a confirmed price increase.'));}
 function axis120ScheduleKey(...args){return domains.planning.axis120ScheduleKey(...args)}
 function axis120ScheduleFingerprint(...args){return domains.planning.axis120ScheduleFingerprint(...args)}
 function axis120MatchChange(...args){return domains.planning.axis120MatchChange(...args)}
 class Axis120PaymentReview extends R.Component{
  constructor(p){super(p);this.state={rows:[],ready:false,busy:false,error:''};}
  componentDidMount(){this.live=true;this.load();}componentWillUnmount(){this.live=false;}
  async load(){try{const rows=await window.FolioVault.paymentReviews();if(this.live)this.setState({rows,ready:true,error:''});}catch(e){if(this.live)this.setState({error:'Payment review unavailable: '+e.message});}}
  async change(x,checked){if(this.state.busy)return;this.setState({busy:true,error:''});try{const rows=await window.FolioVault.changePaymentReview({...x,checked});if(this.live)this.setState({rows,busy:false});}catch(e){if(this.live)this.setState({busy:false,error:e.message});}}
  render(){const {app,s,candidates}=this.props,{rows,ready,busy,error}=this.state;const old=rows.filter(r=>!candidates.some(x=>axis120ScheduleKey(x)===r.key));const confirmed=x=>rows.some(r=>r.key===axis120ScheduleKey(x)&&r.transactionId===x.transactionId&&r.signature===axis120ScheduleFingerprint(s,x)),stale=x=>rows.some(r=>r.key===axis120ScheduleKey(x))&&!confirmed(x);return $('div',{className:'stack'},v7Line('Confirmed matches',ready?String(candidates.filter(confirmed).length):'—'),...candidates.slice(0,30).map(x=>$('div',{className:'v7-note',key:axis120ScheduleKey(x)},v7Line(x.name,usd(x.amount)), $('small',{className:confirmed(x)?'positive':'fine'},x.date+' · '+(confirmed(x)?'Confirmed match':stale(x)?'Changed since confirmation — review again':'Possible unique match')),x.differentDescription&&sub('Different description. Confirmation is local. To release the reserve after verifying the payment, skip this occurrence in Cash flow.'),
  x.differentDescription&&button('Review reserve',()=>app.go('cashflow',{flow181:'forecast',cashflowAccount:''}),'text'),
  button('Review matching transaction',()=>{const t=app.state.data.transactions.find(t=>t.id===x.transactionId);if(t)app.setState({modal:{kind:'transactionDetail',item:t}})},'text'),button(confirmed(x)?'Unconfirm':stale(x)?'Clear outdated match':'Confirm match',()=>{if(!(confirmed(x)||stale(x))||confirm('Clear this review confirmation?'))this.change(x,!(confirmed(x)||stale(x)));},'secondary',{disabled:!ready||busy}))),old.length>0&&fold('Earlier or unavailable confirmations · '+old.length,...old.slice(0,30).flatMap(r=>{let parsed;try{parsed=JSON.parse(r.key);}catch{return [];}if(!Array.isArray(parsed)||parsed.length!==2)return [];return [$('div',{className:'v7-note',key:r.key},v7Line('Recorded occurrence',String(parsed[1])),button('Clear confirmation',()=>{if(confirm('Remove this prior review confirmation?'))this.change({id:parsed[0],date:parsed[1]},false);},'text',{disabled:busy||!ready}))];})),error&&$('p',{className:'negative',role:'alert'},error),!ready&&error&&button('Retry',()=>this.load(),'secondary'),$('p',{className:'fine'},'Confirmed links are encrypted on this device only and excluded from sync and backups. Changes to the schedule or payment invalidate the confirmation. Only unique exact-amount candidates can be confirmed; no posting or changes to forecasts.'));}
 }

 // annual recorded investment activity for statement comparison, not a tax calculation.
 
 const axis140TaxKinds=[['interest','Interest'],['dividend','Dividends'],['staking','Staking rewards'],['lending','Lending rewards'],['other','Other investment income']];
 function axis140TaxYear(...args){return domains.reports.axis140TaxYear(...args)}
 function axis140TaxScope(...args){return domains.reports.axis140TaxScope(...args)}
 function axis140TaxComparison(...args){return domains.reports.axis140TaxComparison(...args)}
 class Axis140TaxCenter extends R.Component{
  constructor(p){super(p);this.state={year:Number(iso().slice(0,4)),owner:'',account:'',documents:{},details:false,showIncome:false,showSales:false};}
  change(extra){this.setState({...extra,documents:{},details:false,showIncome:false,showSales:false});}
  render(){const {s,app}=this.props,{year,owner,account,documents,details,showIncome,showSales}=this.state,years=[...new Set([Number(iso().slice(0,4)),...s.transactions.filter(t=>t.type!=='price'&&t.date<=iso()).map(t=>Number(t.date.slice(0,4))).filter(y=>y>=1900)])].sort((a,b)=>b-a),r=axis80Memo(s,['tax-year',year,iso()],()=>axis140TaxYear(s,year)),owners=[...new Set(r.accounts.map(accountOwner))].sort(),accounts=r.accounts.filter(a=>!owner||accountOwner(a)===owner),scope=axis140TaxScope(r,owner,account),names=new Map(r.accounts.map(a=>[a.id,a.name])),selected=accounts.find(a=>a.id===account),metrics=[...axis140TaxKinds.map(([key,label])=>({key,label,value:scope.earnings[key]})),{key:'gain',label:'Realized gain / loss (ledger)',value:scope.gain}],scopeLabel=selected?selected.name:owner||'All recorded owners';
   const row=(label,value)=>v7Line(label,usd(value)),open=t=>{const x=s.transactions.find(x=>x.id===t.id);if(x)app.setState({modal:{kind:'transactionDetail',item:x}});};
   const choose=(label,value,options,fn)=>$('label',{className:'field'},$('span',null,label),$('select',{'aria-label':label,value,onChange:e=>fn(e.target.value)},...options.map(o=>$('option',{key:String(o.value),value:o.value},o.label))));
   return $('div',{className:'stack axis140-tax'},card('Tax center',r.year+' · Recorded investment activity in USD',
    $('div',{className:'axis140-tax-filters'},choose('Tax year',year,years.map(y=>({value:y,label:String(y)})),v=>this.change({year:Number(v)})),choose('Recorded owner',owner,[{value:'',label:'All owners'},...owners.map(o=>({value:o,label:o}))],v=>this.change({owner:v,account:''})),choose('Account',account,[{value:'',label:'All accounts'},...accounts.map(a=>({value:a.id,label:a.name+' · '+a.type}))],v=>this.change({account:v}))),
    $('small',{className:'fine'},scopeLabel+' · '+r.from+' to '+r.to),
    $('div',{className:'axis140-tax-metrics'},metric('RECORDED INVESTMENT INCOME',usd(scope.total),'Interest, dividends & rewards'),metric('REALIZED GAIN / LOSS',v6Sign(scope.gain),'Recorded average-cost disposals',''+(scope.gain<0?'negative':scope.gain>0?'positive':''))),
    ...axis140TaxKinds.map(([k,label])=>row(label,scope.earnings[k])),
    $('p',{className:'fine'},'Amounts are recorded ledger activity, not taxable amounts. Current account ownership and type are used; retirement and other special accounts require separate review. Reinvested earnings are counted as income once.'),
    ...r.warnings.map((w,i)=>$('p',{className:'warning',key:i},w)),scope.uncertain>0&&$('p',{className:'warning'},scope.uncertain+' income record(s) have uncertain source attribution or an unspecified investment-income kind. Verify against statements.')),
    card('Recorded disposals','Separate ledger gains from receipts',
     row('Gross sale proceeds',scope.proceeds),row('Trade fees',scope.fees),row('Recorded cost basis',scope.basis),row('Realized gain / loss',scope.gain),row('Lending redemption proceeds (separate)',scope.lendingProceeds),row('Lending redemption gain / loss (separate)',scope.lendingGain),
     $('p',{className:'fine'},'Realized gain is calculated by the existing average-cost ledger engine. This is not a tax-lot calculation; no holding-period, wash-sale, tax-basis, eligibility or jurisdiction determination. Lending redemptions are shown separately; their tax treatment is not inferred. Unrealized gains, transfers and acquisition legs are not included.')),
    card('Compare with tax documents','Manual comparison · session only',
     $('p',{className:'fine'},'Choose one account or recorded owner. Enter comparable institution-reported figures in USD for the same period; differences are ledger minus document. Do not combine documents with overlapping totals. A zero difference is not tax verification.'),
     button(details?'Hide document comparison':'Compare document totals',()=>this.setState({details:!details}),'secondary',{'aria-expanded':details}),
     details&&$('div',{className:'stack'},...metrics.map(m=>{const raw=documents[m.key]||'',diff=axis140TaxComparison(raw,m.value);return $('div',{className:'v7-note',key:m.key},row(m.label,m.value),$('label',{className:'field'},$('span',null,'Document '+m.label+' ($)'),$('input',{type:'number',step:.01,value:raw,onChange:e=>{const value=e.target.value;this.setState(prev=>({documents:{...prev.documents,[m.key]:value}}));}})),$('div',{className:'cash-row'},$('span',null,'Difference'),$('b',{'data-testid':'tax-difference-'+m.key,'aria-live':'polite'},raw.trim()?(diff===null?'Invalid amount':v6Sign(diff)):'—')));}),button('Clear document figures',()=>this.setState({documents:{}}),'text'))),
    card('Supporting records',scope.income.length+' income · '+scope.sales.length+' disposals',
     button(showIncome?'Hide income records':'Show income records',()=>this.setState({showIncome:!showIncome}),'text',{'aria-expanded':showIncome}),showIncome&&$('div',{className:'stack'},...scope.income.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,100).map(t=>v6Row(t.description||axis140TaxKinds.find(x=>x[0]===t.kind)?.[1],t.date+' · '+(names.get(t.account)||'Account')+' · '+t.kind,usd(t.amount),()=>open(t))),scope.income.length>100&&$('small',null,'First 100 records shown; export the complete report.')),
     button(showSales?'Hide disposal records':'Show disposal records',()=>this.setState({showSales:!showSales}),'text',{'aria-expanded':showSales}),showSales&&$('div',{className:'stack'},...scope.sales.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,100).map(t=>v6Row(t.symbol,t.date+' · '+(names.get(t.account)||'Account')+(t.lending?' · Lending redemption':''),v6Sign(t.gain),()=>open(t))),scope.sales.length>100&&$('small',null,'First 100 records shown; export the complete report.')),
     $('small',{className:'fine'},'Export contains private ledger details; keep it secure. No documents are uploaded or parsed. Tax center does not replace tax software or professional tax advice.')));
  }
 }

 

 // The manual range preview and the automatic sweep share the completed-day cutoff.
 const axis160Today=()=>[iso(),new Date().toISOString().slice(0,10),new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort()[0];
 class Axis160History extends R.Component{
  constructor(p){super(p);this.state={symbol:p.symbol||'',from:'',to:'',busy:false,preview:null,message:'',accept:false};this.mounted=true;}
  componentDidMount(){this.props.app.historyPanel66=this;}
  componentWillUnmount(){this.mounted=false;this.controller?.abort();this.props.app.historyPanel66=null;}
  get targets(){return v7Cached(this.props.app.state.data,'axis160-targets-'+axis160Today(),()=>window.AxisHistorical.targets(this.props.app.state.data,axis160Today()));}
  selection(){const t=this.targets.find(t=>t.symbol===this.state.symbol)||this.targets.find(t=>t.kind!=='manual')||this.targets[0];return {t,from:this.state.from||(t?.from||''),to:this.state.to||(t?.to||'')};}
  reset(p={}){this.setState({preview:null,accept:false,message:'',...p});}
  async keySave(key){
   const app=this.props.app;if(app.saving||app.quoteBusy||app.marketPrefsPending||this.state.busy)return;
   app.fillController66?.abort();app.marketPrefsPending=true;this.setState({busy:true,message:''});
   try{await window.FolioVault.saveMarketPrefs({...window.FolioVault.marketPrefs(),historyKey:key});if(app.alive)app.setState({fillError66:''});if(this.mounted)this.setState({message:key?'Twelve Data connected for fallback quotes and history.':'Twelve Data key removed.'});}
   catch{if(this.mounted)this.setState({message:'Could not save historical price settings.'});}
   finally{app.marketPrefsPending=false;if(this.mounted)this.setState({busy:false});}
  }
  async retrieve(){
   const app=this.props.app,{t,from,to}=this.selection(),H=window.AxisHistorical,base=app.state.data,today=axis160Today();
   if(this.state.busy||app.saving||app.quoteBusy||app.marketPrefsPending||app.state.busy||app.state.modal)return;
   let jobs;try{jobs=H.plan(t,from,to);}catch(e){return this.setState({message:e.message,preview:null});}
   const key=window.FolioVault.marketPrefs()?.historyKey||'';
   if(t.kind==='stock'&&!key)return this.setState({message:'Save a free Twelve Data key before requesting stocks or ETFs.'});
   if(!jobs.length)return this.setState({message:'No missing candidate dates within the selected holding periods.',preview:null});
   app.fillController66?.abort();this.controller=new AbortController();this.setState({busy:true,preview:null,accept:false,message:'Requesting 0 / '+jobs.length+' windows…'});
   const rows=[],errors=[];let done=0;
   try{
    for(const job of jobs){
     if(this.controller.signal.aborted||!this.mounted)break;
     try{
      if(job.kind==='stock')await reserve66(this.controller.signal);
      rows.push(...await H.fetchWindow(job,key,fetch,this.controller.signal));
     }
     catch(e){errors.push(job.from+' → '+job.to+': '+e.message);if(/rate limit|access denied|cancelled/.test(e.message))break;}
     done++;if(this.mounted)this.setState({message:'Checked '+done+' / '+jobs.length+' windows…'});
    }
    if(!this.mounted||this.controller.signal.aborted)return;
    if(base!==app.state.data||today!==axis160Today())return this.setState({message:'Ledger or date changed. Fetch again before saving.'});
    const prepared=H.prepare(base,rows,today);
    this.setState({preview:{base,today,rows,records:prepared.records,errors,symbol:t.symbol,kind:t.kind,checked:done,total:jobs.length,from,to},message:prepared.count+' new closing prices · '+rows.length+' returned observations · '+errors.length+' request errors.'});
   }catch(e){if(this.mounted)this.setState({message:e.message||'Historical request failed.'});}
   finally{this.controller=null;if(this.mounted)this.setState({busy:false});}
  }
  async apply(){
   const app=this.props.app,p=this.state.preview,H=window.AxisHistorical;
   if(!p||!p.records.length||this.state.busy||app.saving||app.quoteBusy||app.marketPrefsPending||app.state.busy||app.state.modal||p.kind==='stock'&&!this.state.accept)return;
   if(p.base!==app.state.data||p.today!==axis160Today())return this.reset({message:'Ledger changed. Fetch again before saving.'});
   this.setState({busy:true,message:'Saving encrypted price observations…'});
   try{
    const x=H.prepare(app.state.data,p.rows,axis160Today());if(x.count!==p.records.length)throw Error('Price observations changed. Fetch again.');
    await app.save(x.next);
    if(this.mounted)this.setState({preview:null,accept:false,message:x.count+' historical prices saved. Cash, quantities and trade records unchanged.'});
   }catch(e){if(this.mounted)this.setState({message:e.message||'No new prices confirmed saved.'});}
   finally{if(this.mounted)this.setState({busy:false});}
  }
  render(){
   const app=this.props.app,{t,from,to}=this.selection(),p=this.state.preview,busy=this.state.busy,targets=this.targets,key=window.FolioVault.marketPrefs?.()?.historyKey;
   return card('Fill missing prices','Stocks, ETFs and funds via Twelve Data · Crypto via Coinbase Exchange',
    $('p',{className:'fine'},'Daily saving fills missing closes through yesterday for recorded holding periods, including sold assets. Existing prices stay unchanged. You can also preview a range below.'),
    $('details',null,$('summary',null,key?'Twelve Data key connected':'Set up Twelve Data'),$('p',{className:'fine'},'This device uses the same key for automatic fallback quotes and historical prices. Coverage depends on your plan. The encrypted key stays on this device and is used only with Twelve Data. Crypto uses public USD pairs.'),
      $('a',{href:'https://twelvedata.com/register',target:'_blank',rel:'noopener noreferrer',style:{color:'var(--accent)'}},'Create a Twelve Data key'),
      $('form',{onSubmit:e=>{e.preventDefault();const form=e.currentTarget,k=form.elements.historyKey.value.trim();if(k){this.keySave(k);form.reset();}}},
      $('label',{className:'field'},$('span',null,'Twelve Data API key'),$('input',{name:'historyKey',type:'password',autoComplete:'off',maxLength:256,required:true})),
      $('div',{className:'page-actions'},$('button',{type:'submit',className:'btn secondary',disabled:busy},'Save Twelve Data key'),key&&button('Forget Twelve Data key',()=>this.keySave(''),'text',{disabled:busy})))),
    !t?$('p',{className:'fine'},'No recorded investment holding periods.'): $('div',{className:'stack'},
     $('label',{className:'field'},$('span',null,'Asset'),$('select',{'aria-label':'Historical asset',value:t.symbol,disabled:busy,onChange:e=>this.reset({symbol:e.target.value,from:'',to:''})},...targets.map(x=>$('option',{key:x.symbol,value:x.symbol},x.symbol+' · '+(x.kind==='stock'?'Stock / ETF':x.kind==='crypto'?'Crypto':'Manual only'))))),
     v7Line('Recorded holding period',t.from+' → '+t.to),v7Line('Dates with saved prices',String(t.saved)),
     $('div',{className:'filter-grid'},$('label',{className:'field'},$('span',null,'From'),$('input',{type:'date','aria-label':'Historical from',value:from,min:t.from,max:t.to,disabled:busy,onChange:e=>this.reset({from:e.target.value})})), $('label',{className:'field'},$('span',null,'Through'),$('input',{type:'date','aria-label':'Historical through',value:to,min:t.from,max:t.to,disabled:busy,onChange:e=>this.reset({to:e.target.value})}))),
     $('p',{className:'fine'},'Daily closing prices only. Market holidays and unavailable symbols may have gaps. Unadjusted prices require share quantities consistent with historical splits. Lending valuations remain manual.'),
     $('div',{className:'page-actions'},button(busy?'Working…':'Preview missing prices',()=>this.retrieve(),'primary',{disabled:busy||!!app.state.busy||t.kind==='manual'}),busy&&this.controller&&button('Cancel request',()=>{this.controller.abort();this.setState({message:'Request cancelled. Nothing saved.'});},'text')),
     this.state.message&&$('p',{role:'status',className:'fine'},this.state.message),
     p&&$('div',{className:'stack'},$('h3',null,'Review '+p.symbol+' · '+p.records.length+' new prices'),v7Line('Requested range',p.from+' → '+p.to),v7Line('Windows checked',p.checked+' / '+p.total),...p.errors.map((x,i)=>$('p',{key:i,className:'warning'},x)),
       p.records.length>0&&$('div',{className:'stack'},...p.records.slice(0,4).map(r=>v7Line(r.date,displayPrice(r.price))),p.records.length>4&&$('small',null,'… '+(p.records.length-4)+' more; latest '+p.records.at(-1).date+' · '+displayPrice(p.records.at(-1).price)),
       p.kind==='stock'&&$('label',{className:'check-label'},$('input',{type:'checkbox',checked:this.state.accept,onChange:e=>this.setState({accept:e.target.checked})}),'I have checked that recorded share quantities are consistent with historical stock splits.'),
       $('div',{className:'page-actions'},button('Save '+p.records.length+' prices',()=>this.apply(),'primary',{disabled:busy||p.kind==='stock'&&!this.state.accept}),button('Discard preview',()=>this.reset(),'text',{disabled:busy}))))));
  }
 }

const months18='January February March April May June July August September October November December'.split(' ');
// screen components. Drafts belong to the view, never the ledger.
const A18=window.Axis18||(typeof require==='function'?require('./axis18.js'):null);
function pref18(...args){return domains.appearance.pref18(...args)}
function store18(...args){return domains.appearance.store18(...args)}
const hint18=t=>$('small',{className:'fine'},t),stack18=(...kids)=>$('div',{className:'stack a18'},...kids);
function input18(...args){return domains.fields.input18(...args)}
function pick18(...args){return domains.fields.pick18(...args)}
function lazy18(...args){return domains.fields.lazy18(...args)}
class Lazy18 extends R.Component{
 constructor(p){super(p);this.state={open:false}}
 render(){return $('details',{className:'collapse',ref:el=>{if(el)el.ontoggle=()=>this.setState({open:el.open})}},$('summary',null,this.props.title),this.state.open&&stack18(this.props.render()))}
}
class Save18 extends R.Component{
 constructor(p){super(p);this.state={}}
 async refresh(){const k=++this.req;try{const data=await window.FolioVault.recoveryInfo();if(this.req===k)this.setState({data,error:false})}catch{if(this.req===k)this.setState({error:true})}}
 componentDidMount(){this.req=0;this.refresh()}
 componentWillUnmount(){this.req++}
 componentDidUpdate(prev){if(prev.status!==this.props.status||prev.data!==this.props.data)this.refresh()}
 render(){
 const {app}=this.props,{data:d,error}=this.state,when=t=>t?new Date(t).toLocaleString():'No record';
 if(error||!d)return hint18(error?'Status unavailable. Reopen to retry.':'Checking device…');
 return stack18(v7Line('Device',d.current?app.state.saveStatus:'Changed in another tab · reload before editing'),v7Line('Cloud',d.pending===null?'Not linked':d.pending?'Changes pending':d.sync?.status||'No pending changes'),v7Line('Last successful sync',when(d.sync?.lastSuccess)),v7Line('Backup prepared',when(d.backup?.preparedAt)),v7Line('Backup verified',when(d.backup?.verifiedAt)),v7Line('Recovery points',String(d.points.length)),d.warning&&hint18(d.warning),d.pending!==null&&button('Sync now',()=>app.syncNow(),'secondary',{disabled:app.state.busy||!d.current||!navigator.onLine}),button('Recovery and backups ›',()=>app.go('backupTools'),'text'))
 }
}
function growth18(...args){return domains.fields.growth18(...args)}
// Reserve outstanding card debt once, after scheduled card transfers from this scope.
function unpaidCards23(...args){return domains.planning.unpaidCards23(...args)}
function safeCash23(...args){return domains.planning.safeCash23(...args)}
function accountOverlap23(...args){return domains.accounts.accountOverlap23(...args)}
function overlapView23(app,r,account){
 const p=r.snapshots.at(-1),pairs=accountOverlap23(p.holdings,r.accounts),matches=pairs.filter(x=>x.shared.length);
 return card('Portfolio overlap','Matching tickers across accounts · '+date341(p.date),
  p.coverage.missing?hint18('Missing prices prevent a reliable comparison. Review saved prices.'):
  !pairs.length?hint18(account?'Choose All accounts to compare holdings.':'Requires two accounts with positive invested holdings.'):
  !matches.length?hint18('No shared tickers across these accounts.'):
  $('div',null,...matches.map(({a,b,weight,shared})=>fold(a.name+' · '+b.name+' · '+pct(weight*100),
   ...shared.map(x=>$('div',{key:x.symbol},v7Line(x.symbol,pct(x.weight*100)),progress(x.weight,1,axis101AssetColor(x.symbol))))))),
  p.coverage.stale>0&&hint18('Includes prices over seven days old.'),
  hint18('Adds the smaller portfolio weight of each shared ticker. Cash is excluded. Different ETFs may own the same stocks. Use the manual comparison for fund holdings.'),axis60OverlapPanel(app));
}
function yield23(...args){return domains.accounts.yield23(...args)}
function savingsYield23(...args){return domains.accounts.savingsYield23(...args)}
function yieldView23(q,lending=false){
 if(!q)return hint18(lending?'APY needs verified funding before rewards and at least 30 funded days between valuations.':'APY needs 30 funded days and interest backed by a recorded balance during the last three complete months, without overdrafts.');
 return $('div',{className:'insight23'},pair('Estimated effective APY',rate341(q.rate*100)),
  fold('How APY is calculated',hint18(q.from+' → '+q.end+' · '+q.days+' funded days'),
   pair('Average funded balance',usd(q.average)),pair(lending?'Earnings including rewards':'Interest credited',usd(q.earned)),
   hint18('Recorded earnings divided by the sum of daily balances, compounded daily for 365 days. '+(lending?'Uses the last recorded lending value between updates. Rewards can be irregular.':'Uses opening balances over three complete months. Bonuses are excluded.')+' This estimate can differ from an advertised rate.')))
}
const summary24=['Available to spend','Monthly savings','Upcoming payments','Investment performance','Financial runway'];
function visibleCards24(z){
 let ids=z.cards24;
 if(!ids)try{ids=JSON.parse(localStorage.getItem('axis-summary-24'))}catch{}
 const shown=summary24.filter(k=>Array.isArray(ids)&&ids.includes(k));
 return shown.length?shown:summary24
}
function changeCards24(app,cards24){
 try{localStorage.setItem('axis-summary-24',JSON.stringify(cards24))}catch{app.notify('Card preferences apply to this session only.')}
 app.setState({cards24})
}
const homeOptions23=[['budget','Monthly budget'],['balances','Account balances'],['summary','Financial summary'],['distribution','Distribution']];
function homeLayout23(value){
 const allowed=homeOptions23.map(([id])=>id),list=Array.isArray(value)?[...new Set(value.filter(id=>allowed.includes(id)))]:[];
 return list.length?list:allowed;
}
function priorities27(app){
 const s=app.state.data,z=app.state,today=iso();
 if(!window.AxisCashFlow)return null;
 const alerts=v7Cached(s,JSON.stringify(['priorities27',v6Owner(z),today]),()=>{
  const list=[],p=axis14Projection(s,{...z,cashflowHorizon:30,cashflowAccount:''},today);
  const due=overdue27(s,z,today).filter(e=>e.status!=='candidate');
  const route={flow181:'forecast',cashflowHorizon:30,cashflowAccount:''};
  if(due.length)list.push(['Check '+due.length+' unresolved payment'+(due.length===1?'':'s'),usd(due.reduce((n,x)=>n+x.amount,0)),'cashflow',route]);
  const low=p.accountShortfalls[0];
  if(low)list.push([(p.eligible.find(a=>a.id===low.account)?.name||'Cash')+' falls below zero · '+low.firstShortfall,usd(low.low),'cashflow',{...route,cashflowAccount:low.account}]);
  if(p.invalid.length)list.push(['Review excluded schedules',String(p.invalid.length),'cashflow',route]);
  if(window.AxisInvestment){
   const scope=axis13Scope(s,z);
   if(scope.length){
    const c=coverage27(s,z,today);
    if(c.stale+c.missing)list.push([priceIssues34(s,marketSnapshot34(s,z,today)),String(c.stale+c.missing)+' of '+c.positions,'valuations',{valuationCoverage:'scoped',valuationCoverageAccount:'',valuationSymbol:''}])
   }
  }
  return list
 });
 return alerts.length?$('section',{className:'alerts27',key:'attention','aria-label':'Needs attention'},...alerts.map(([title,value,path,route])=>
 $('button',{key:title,type:'button',onClick:()=>app.go(path,route)},$('span',null,title),$('b',null,value+' ›')))):null
}
function marketSnapshot34(...args){return domains.investments.marketSnapshot34(...args)}
function coverage27(...args){return domains.investments.coverage27(...args)}
function priceIssues34(...args){return domains.investments.priceIssues34(...args)}
// Only explicit screen changes contribute to the tally. No account, search,
// amount, transaction, scroll position or other route state goes to storage.
function observe49(app,prev){
 const z=app.state;
 if(app.replaying52||!z.quick49?.learn||!z.quick49.show||z.hidden18||!z.data.accounts.length)return;
 if(prev.page===z.page&&prev.modal===z.modal&&prev.intelTab===z.intelTab&&prev.intelAnalysisTab===z.intelAnalysisTab&&
    prev.analyticsTab===z.analyticsTab&&prev.axis46InsightsView===z.axis46InsightsView&&prev.autoTab===z.autoTab&&
    prev.flow181===z.flow181&&prev.planTab===z.planTab)return;
 if(prev.modal&&!z.modal&&prev.page===z.page)return;
 const tool=s=>UX.destination(s,s.page==='investments'?section41(s):'');
 const id=tool(z);
 if(id&&id!==tool(prev)&&!z.quick49.hidden.includes(id))update49(app,{type:'visit',id});
}
async function load49(app){
 if(!window.FolioVault.navigation49)return;
 try{
  const prefs=await window.FolioVault.navigation49();
  if(app.alive)app.setState({quick49:prefs,week49:UX.week()});
 }catch{if(app.alive)app.setState({quickError49:true})}
}
async function update49(app,op){
 try{
  const prefs=await window.FolioVault.changeNavigation49(op);
  if(!app.alive)return;
  // Keep the same order on screen until the next visit to Dashboard.
  if(op.type==='visit'){app.tally49=prefs;return}
  app.tally49=null;
  app.setState({quick49:prefs,start49:0,quickError49:false,week49:UX.week()});
  if(op.type==='reset')app.notify('Shortcut history cleared. Pins kept.');
 }catch{if(app.alive)app.setState({quickError49:true})}
}
function allowed49(app){
 const s=app.state.data;
 const invests=v7Cached(s,'quick-investments-49',()=>!simple40(s)&&portfolioAccounts(s).length>0);
 return UX.tools.filter(t=>invests||!['investments','valuations'].includes(t.page));
}
function open49(app,t){
 if(t.id==='import')return app.open('scan20');
 app.go(t.page,{...t.extra});
}
function preferences49(app){
 const z=app.state,p=z.quick49;
 if(!p)return hint18(z.quickError49?'Shortcut preferences unavailable. Reopen AXIS to retry.':'Loading shortcuts…');
 const tools=allowed49(app),selected=UX.select(p,tools,z.week49);
 const edit=(type,id,by)=>update49(app,{type,id,by});
 const toggle=(key,label)=>$('label',{className:'check-label'},$('input',{type:'checkbox',checked:p[key],onChange:e=>update49(app,{type:key,value:e.target.checked})}),label);
 const list=[...p.pins.map(id=>UX.tools.find(t=>t.id===id)),...tools.filter(t=>!p.pins.includes(t.id))];
 return $('div',{className:'quick-settings49'},
  toggle('show','Show Quick Access'),
  toggle('learn','Suggest frequently used tools'),
  hint18('Pins come first. Suggestions refresh on Mondays using four weeks of encrypted tool counts on this device. Hiding Quick Access or turning suggestions off pauses counting.'),
  $('div',{className:'line181'},$('b',null,'Pinned · '+p.pins.length+' / 5'),button('Clear history',()=>{if(confirm('Clear usage counts on this device? Your pins will stay.'))edit('reset')},'text')),
  ...list.map(t=>{
   const id=t.id,i=p.pins.indexOf(id),status=i>=0?'pin':p.hidden.includes(id)?'hide':'auto',suggested=i<0&&selected.some(x=>x.id===id);
   return $('div',{className:'quick-option49',key:id},
    $('div',null,$('b',null,t.label),!tools.includes(t)?hint18('Unavailable'):suggested?hint18('Suggested'):null),
    i>0&&button('↑',()=>edit('move',id,-1),'text',{'aria-label':'Move '+t.label+' up'}),
    $('select',{'aria-label':t.label+' shortcut',value:status,onChange:e=>edit(e.target.value,id)},
     $('option',{value:'pin',disabled:i<0&&p.pins.length>=5},'Pinned'),
     $('option',{value:'auto'},p.learn?'Automatic':'Unpinned'),
     $('option',{value:'hide'},'Hidden')));
  }),
  z.quickError49&&$('p',{role:'alert'},'Unable to save shortcut preferences. Try again.'),
  button('Done',e=>{
   const fold=e.currentTarget.closest('details');
   if(fold){fold.open=false;fold.querySelector('summary')?.focus();return}
   app.setState({edit49:false},()=>{
    const target=document.getElementById('edit-shortcuts49')||document.getElementById('workspace53');
    target?.focus();
   });
  },'secondary'));
}
function quick49(app){
 const z=app.state,p=z.quick49;
 if(!p||(!p.show&&!z.edit49))return null;
 const rows=UX.select(p,allowed49(app),z.week49),n=rows.length;
 const index=n>3?UX.wrap(z.start49||0,n):0;
 const move=by=>{if(n>3)app.setState({start49:UX.wrap(index+by,n)})};
 const edit=()=>app.setState({edit49:!z.edit49});
 const keys=e=>{
  if(e.key==='Escape'&&z.edit49){edit();document.getElementById('edit-shortcuts49')?.focus();return}
  if(!n||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const root=e.currentTarget,buttons=Array.from(root.querySelectorAll('[data-quick]')).filter(b=>b.offsetWidth);
  const current=buttons.indexOf(e.target);
  const target=e.key==='Home'?0:e.key==='End'?n-1:UX.wrap(index+Math.max(0,current)+(e.key==='ArrowLeft'?-1:1),n);
  const shown=buttons.find(b=>b.dataset.quick===rows[target].id);
  if(shown)shown.focus();
  else app.setState({start49:target},()=>root.querySelector('[data-quick]')?.focus());
 };
 return $('section',{className:'quick49',role:'region','aria-label':'Quick access','aria-roledescription':'carousel'},
  $('div',{className:'quick-row49',onKeyDown:keys,...swipe22(move)},
   $('div',{className:'quick-list49','aria-live':'polite'},
    n?rows.map((_,i)=>{
     const t=rows[(index+i)%n];
     return button([navIcon(t.icon),$('span',{key:'name'},t.label)],()=>open49(app,t),'secondary',
      {key:i,'data-quick':t.id,'aria-label':'Open '+t.label});
    }):button('Choose shortcuts',edit,'secondary')),
   n>3&&button($('span',null,'›',$('small',null,(index+1)+'/'+n)),()=>move(1),'text',{className:'btn text more49','aria-label':'Next shortcuts'}),
   button(navIcon('pencil'),edit,'text',{id:'edit-shortcuts49','aria-label':'Edit quick access','aria-expanded':!!z.edit49,title:'Edit quick access'})),
  z.edit49&&$('div',{className:'card'},$('h2',null,'Quick access'),preferences49(app)));
}
function compact50(...args){return screenModules.dashboard.helpers.compact50.apply(this,args)}
function layout50(app){
 return pick18('Dashboard layout',compact50(app)?'compact':'standard',[['standard','Standard'],['compact','Compact']],v=>{
  store18('dashboard50',v);app.setState({layout50:v});
 });
}

const homeLayoutKey23='axis-home-layout-23';
function homeOrder23(app){
 let order=app.state.home23;
 if(!order)try{order=JSON.parse(localStorage.getItem(homeLayoutKey23))}catch{}
 return homeLayout23(order);
}
function home23(app,hero,...sections){
 const order=homeOrder23(app);
 return $('div',{className:'stack v83-dashboard axis102-dashboard'+(compact50(app)?' compact50':'')},quick49(app),hero,
  !order.includes('budget')&&priorities27(app),
  ...order.flatMap(id=>{
   const section=sections[homeOptions23.findIndex(([k])=>id===k)]();
   const card=section&&R.cloneElement?R.cloneElement(section,{key:id}):section;
   return id==='budget'?[card,priorities27(app)]:[card]
  }));
}






function Daily18({s,z}){
 const {rows,day}=trading27(s,z);
 const incomplete=rows.some(r=>r.daily.carried);
 return stack18($('strong',{className:'a18-big'},amt181(day,true)+(incomplete&&day!=null?' *':'')),incomplete&&hint18(day==null?'Missing prices':'Partial · see Investments'))
}
// Cash and reinvested income, counted once by source. Principal and trading proceeds stay out.
const sources182=[
 ['hysa','HYSA interest','#267EA1'],['interest','Other interest','#7987C5'],
 ['dividend','Dividends','#16816C'],['staking','Staking','#9965AE'],
 ['lending','Lending','#C6882B'],['promo','Bonuses & promotions','#C35C76'],
 ['other','Other investment income','#78818A']
];
const incomeTabs182=[['month','Month'],['quarter','Quarter'],['year','Year'],['all','All']];
function incomeRange182(...args){return domains.returns.incomeRange182(...args)}
function incomeSeries182(...args){return domains.returns.incomeSeries182(...args)}
function incomeScope65(...args){return domains.returns.incomeScope65(...args)}
function income65(...args){return screenModules.income.helpers.income65.apply(this,args)}



function fixed18(s,b){
 if(!b.rows||!v90Hierarchy(s))return new Map();
 return axis80Memo(s,['fixed18',b.owner,b.from,b.to,iso()],()=>{
 const m=v82MetaIndex(s),out=new Map();
 for(const t of b.rows)if(t.type==='expense'&&m.get(t.id)?.spending_purpose==='Fixed essentials'){
 const c=v90Activity(s,t);if(!c.excluded&&c.type==='Expense')out.set(c.category,(out.get(c.category)||0)+t.amount)
 }
 return out;
 })
}
function pace18(s,b,name,value,days,total){
 const fixed=fixed18(s,b).get(name)||0;
 return A18.estimate(value,fixed,days,total)
}

// One replay for all month ends. Use the same cash eligibility and
// expense baseline for each point so a change in scope cannot mimic growth.
function indicators32(...args){return screenModules.dashboard.helpers.indicators32.apply(this,args)}
function trends32(...args){return screenModules.dashboard.helpers.trends32.apply(this,args)}


class Receipt18 extends R.Component{
 constructor(p){super(p);this.state={busy:true}}
 componentDidMount(){this.live=true;this.run()}
 componentWillUnmount(){this.live=false}
 async run(file){
 this.setState({busy:true,error:''});
 try{const data=await window.FolioVault.receipt18(this.props.id,file);if(this.live)this.setState({data,busy:false})}
 catch(e){if(this.live)this.setState({busy:false,error:e.message})}
 }
 download(){const {data}=this.state;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(data.bytes),c=>c.charCodeAt(0))],{type:data.type}));a.download='receipt.'+data.type.split('/')[1];a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 render(){const {data,busy,error}=this.state;
 return stack18(hint18('Encrypted on this device only. Excluded from sync and backups. Remove separately before deleting this activity.'),error&&$('span',{role:'alert'},error),busy?hint18('Working…'):data?stack18(button('Download receipt',()=>this.download(),'secondary'),button('Remove receipt',()=>{if(confirm('Remove this local receipt?'))this.run(null)},'danger')):$('label',{className:'field'},'Attach PDF, JPEG or PNG · 2 MB max',$('input',{type:'file',accept:'image/jpeg,image/png,application/pdf',onChange:e=>{if(e.target.files[0])this.run(e.target.files[0])}})))
 }
}
function privacy18(...args){return screenModules.settings.helpers.privacy18.apply(this,args)}

function metric18(x,mode){
 if(mode==='weight')return x.weight;
 if(x.isCash)return null;
 if(mode==='total')return x.total;
 if(mode==="lifetime")return x.lifetimeRate;
 if(mode==="return")return x.basis>0?100*x.unrealized/x.basis:null;
 if(mode==='income')return Object.values(x.income||{}).reduce((a,b)=>a+b,0);
 if(mode==='drift')return x.drift;
}
function targets18(app,items){
 const scope=axis79ScopeId(axis13Scope(app.state.data,app.state),app.state);
 if(!scope)return items;
 const targets=new Map(targetsFor26(app.state.data,scope).map(t=>[t.symbol,t.weight]));
 const weights=new Map(holdings33(items,'market').map(x=>[x.symbol,x.weight]));
 return items.map(x=>targets.has(x.symbol)&&weights.has(x.symbol)?{...x,drift:Math.abs(weights.get(x.symbol)-targets.get(x.symbol))}:x)
}
function range18(z,key){
 if(!z.activityFrom&&!z.activityTo&&z.activityMonth!=='all'&&z.activityYear!=='all')return null;
 return {key,range:{activityYear:z.activityYear,activityMonth:z.activityMonth,activityFrom:z.activityFrom,activityTo:z.activityTo,activityChartPeriod:z.activityChartPeriod}}
}

// Compact cards for the mobile roadmap. All amounts are computed from the active view.
const deck=(...c)=>$('div',{className:'deck181'},...c);
const box=(title,...c)=>$('section',{className:'box181'},title&&$('h2',null,title),...c);
const hero=(...c)=>$('section',{className:'box181 hero181'},...c);
const sub=t=>$('small',{className:'sub181'},t),big181=(label,value,detail)=>$('div',{className:'big181'},$('span',null,label),$('strong',null,value),detail&&sub(detail));
const pair=(a,b,cls='')=>$('div',{className:'pair181 '+cls},$('span',null,a),$('b',null,b));
const note=t=>$('div',{className:'note181'},t);
const color181=n=>n>0?'positive':n<0?'negative':'';
const amt181=(x,sign=false)=>Number.isFinite(x)?(sign?v6Sign(x):usd(x)):'—';

const dot181=(c,label)=>$('span',null,$('i',{className:'dot181',style:{background:c}}),label);
function proportions181(parts){
 const used=parts.filter(([v])=>Number.isFinite(v)&&Math.abs(v)>.001);
 return used.length?$('div',{className:'parts181','aria-hidden':true},...used.map(([v,c],key)=>$('i',{key,style:{flex:Math.abs(v),background:c}}))):null
}
const periods181=[['month','Month'],['quarter','Quarter'],['year','YTD'],['all','All']];
const fmt181=(date,opts={month:'short',day:'numeric'})=>new Date(date+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',...opts});
function chart181(...args){return domains.plots.chart181(...args)}
function top181(...args){return domains.fields.top181(...args)}
function growth181(...args){return domains.fields.growth181(...args)}

function analysisDates26(z,today=iso()){
 const first=axis80Memo(z.data,['analysis-start',today],()=>z.data.transactions.reduce((a,t)=>t.date<a?t.date:a,today));
 return incomeRange182([{date:first}],z,today)
}
function scope181(app,account){
 return pick18('Account',account,[['','All accounts'],...axis13Scope(app.state.data,app.state).map(a=>[a.id,a.name])],v=>app.setState(axis79ScopeUpdate(v)))
}
function cash33(s,accounts,balances){
 const groups=groups29(s);
 return money(accounts.reduce((n,a)=>{
  const child=groups.find(g=>g.a.id===a.id)?.cash;
  return n+Math.max(0,(balances[a.id]||0)+(child?balances[child.id]||0:0))
 },0))
}
function holdings33(items,view){
 if(view==='all')return items;
 const rows=items.filter(x=>x.symbol!=='Cash'&&(isYield40(x.symbol))===(view==='yield'));
 const total=rows.reduce((n,x)=>n+Math.max(0,x.value),0);
 return rows.map(x=>({...x,weight:total?100*Math.max(0,x.value)/total:0}))
}
function growth33(s,scoped,groups,end){
 const r=result41(s,scoped,'year',end),market=result41(s,scoped,'year',end,true);
 const income=axis44Income(s,scope29(s,market.accounts),r.from,end),div=income.byKind.dividend||0,staking=income.byKind.staking||0;
 const gain=money(market.profit-r.earnings.fees),lending=money(r.profit-gain-income.total);
 return {div,staking,lending,other:money(income.total-div-staking),gain,total:r.profit,invalid:r.gain==null||market.invalid,stale:r.estimated||market.estimated};
}
function portfolioView40(s,z,account){
 if(['cash','all'].includes(z.view33)||z.view33==='market'&&axis13Scope(s,z,account).some(a=>features40(a).market))return z.view33;
 if(z.view33==='yield'&&axis13Scope(s,z,account).some(a=>a.features40?.lending||a.products40?.length||groups29(s).some(g=>g.v&&g.a.id===a.id)))return 'yield';
 const scoped=axis13Scope(s,z,account);
 return scoped.some(a=>a.features40?.lending)&&!scoped.some(a=>features40(a).market)?'yield':'market';
}

const metrics181={value:'Current value',weight:'Portfolio allocation',day:'Daily gain/loss ($)',percent:'Daily change (%)',total:'Lifetime gain/loss ($)',lifetime:'Total return on purchases (%)',return:'Open position return (%)',income:'Passive income YTD',drift:'Distance from target'};
class Sort181 extends R.Component{
 constructor(p){super(p);this.state={mode:p.mode,direction:p.direction}}
 componentDidMount(){this.el?.focus()}
 render(){
 const {mode,direction}=this.state,p=this.props;
 const group=(label,keys)=>box(label,...keys.map(k=>$('button',{key:k,type:'button',className:'choice181',onClick:()=>this.setState({mode:k}),'aria-pressed':mode===k},metrics181[k],$('b',null,k===mode?'✓':'○'))));
 return $('div',{className:'overlay',onClick:e=>{if(e.target===e.currentTarget)p.close()},onKeyDown:e=>{if(e.key==='Escape')p.close()}},$('section',{className:'modal sort181',role:'dialog','aria-modal':true,'aria-label':'Sort assets',tabIndex:-1,ref:e=>this.el=e},
 deck($('div',{className:'top181'},$('h1',null,'Sort assets'),button('×',p.close,'text',{'aria-label':'Close sorting'})),
 tabs181('Sort direction',[['desc','High to low'],['asc','Low to high']],direction,v=>this.setState({direction:v})),group('Position size',['value','weight']),group('Performance',['day','percent','total','lifetime','return','income','drift']),
 note(mode==='drift'?'Select one investment account to compare its targets in percentage points.':mode==='total'?'Includes dividends and staking rewards':mode==='lifetime'?'Includes dividends and staking rewards. Lifetime gains divided by purchases including fees. Unavailable for external transfers.':'Daily % compares the latest and prior unit prices. Unavailable values sort last.'),
 button('Apply and remember',()=>{p.apply(mode,direction);p.close()},'primary'))))
 }
}
function holdingUnits76(...args){return screenModules.holdings.helpers.holdingUnits76.apply(this,args)}
function holdingsTable65(...args){return screenModules.holdings.helpers.holdingsTable65.apply(this,args)}

function allocation181(app,items,rows,map,chosen,pick,accounts,end,historical,region,onSelect,account,cards,mode,direction,change){
 const z=app.state,open=historical?'histSort181':'sort181',toggle=v=>app.setState({[open]:v});
 const weightsInfo=info79('Weights and prices',sub((items.some(x=>x.symbol==='Cash')?'Positive cash included. ':'Weights exclude cash. ')+'* Older quote. Daily % compares unit prices. Daily $ excludes flows and earnings.'));
 const displayTabs=!historical&&tabs181('Holdings display',[['cards','Cards'],['table','Compare']],z.intelTable65?'table':'cards',v=>app.setState({intelTable65:v==='table'}));
 const val=items.reduce((a,x)=>a+x.value,0);
 return deck(box(null,$('div',{className:'line181 hold181'},$('h2',null,historical?'Allocation':'Holdings'),$('strong',null,usd(val))),
 rows.length?v110Chart(rows,map,historical?'ALLOCATION':'HOLDINGS'):null,
 cards.length>0&&$('div',{className:'sortrow181'},$('button',{type:'button',onClick:()=>toggle(true),'aria-label':historical?'Sort historical assets':'Sort assets'},'Sort assets by',$('b',null,metrics181[mode])),button(direction==='asc'?'↑':'↓',()=>change(mode,direction==='asc'?'desc':'asc'),'text',{'aria-label':historical?'Reverse historical asset sort':'Reverse portfolio asset sort'}))),
 z[open]&&$(Sort181,{mode,direction,apply:change,close:()=>toggle(false)}),
 !z.intelTable65&&displayTabs,
 !historical&&z.intelTable65?holdingsTable65(cards,chosen,pick,app,rows,displayTabs,weightsInfo):$(Axis58Carousel,{key:[historical,end,accounts.map(x=>x.id),mode,direction,cards.map(x=>x.symbol)].join('|'),rows:cards,app,account,selected:chosen?.symbol||'',onSelect,region,historical}),
 chosen&&button('Clear selection',()=>pick(chosen),'text'),(historical||!z.intelTable65)&&weightsInfo)
}
function sharedDetails88(app,key,title,...rows){
 const open=!!app.state[key];
 return $('details',{className:'collapse',open},
  $('summary',{onClick:e=>{e.preventDefault();app.setState({[key]:!open})}},title),
  $('div',{className:'stack'},...rows));
}
function slide181(x,app,account,historical,index,count){
 if(productSymbol40(x.symbol)){const p=products40(app.state.data).find(p=>p.id===x.symbol);return $('article',{className:'axis32-slide asset181',key:x.symbol},p&&(historical?box(p.name,sub(date341(x.end)),usd(x.value)):productPanel40(app,p)))}
 if(x.symbol===lendingSymbol){
  const z=app.state,s=z.data,groups=groups29(s).filter(g=>g.v&&(!account||g.a.id===account)&&v6OwnerMatch(g.a,z));
  const end=x.end||iso(),data=groups.map(g=>lending19(s,g.v,end)),sum=k=>money(data.reduce((n,r)=>n+r[k],0));
  if(data.length)return $('article',{key:x.symbol,className:'axis32-slide box181 hero181 asset181','aria-label':'USDC Lending summary'},
   $('div',{className:'line181'},$('h2',null,x.standalone?'USDC Lending':'USDC Lending · '+pct(x.weight)),!x.standalone&&$('span',{className:'sr181'},(index+1)+' of '+count)),
   $('div',{className:'axis32-current big181'},$('span',null,historical?'Value at '+date341(end):'Current value'),$('strong',null,usd(x.value))),
   data.length===1&&data[0].series.length>1&&[chart181([{label:'Cumulative earnings',dates:data[0].series.map(y=>y.date),values:data[0].series.map(y=>y.value)}],'Estimated cumulative lending earnings'),sub('Cumulative earnings · estimated')],
   pair('Net deposits',usd(sum('net'))),
   pair('Earnings this month · est.',v6Sign(money(sum('total')-groups.reduce((n,g)=>n+lending19(s,g.v,dayShift(end.slice(0,7)+'-01',-1)).total,0)))),
   pair('Earnings YTD · est.',v6Sign(money(sum('total')-groups.reduce((n,g)=>n+lending19(s,g.v,dayShift(end.slice(0,4)+'-01-01',-1)).total,0)))),
   data.length===1&&pair('Earned APY',data[0].apy?rate341(data[0].apy.rate*100):'Insufficient history'),
   pair('Vault yield',v6Sign(sum('baseEarnings')),color181(sum('baseEarnings'))),
   pair('Rewards paid',usd(sum('rewards'))),pair('Lifetime earnings · estimated',v6Sign(sum('total')),color181(sum('total'))),
   ...data.map((q,i)=>pair(data.length===1?'Last verified rate':groups[i].a.name+' · rate date',date341(q.observed)||'Unavailable')),
   data.some(q=>q.unverified||!q.observed||days21(end,q.observed)>7)&&sub('Estimated balance · verify the redeemable value.'),
   sharedDetails88(app,'lendingDetails88','Earnings breakdown',...data.map((q,i)=>$('div',{key:groups[i].v.id},data.length>1&&$('h3',null,groups[i].a.name),
    pair('USDC claims',usd(q.parts.claim)),pair('Coinbase One payouts',usd(q.parts.payout)),pair('MORPHO at receipt',usd(q.parts.morpho)),q.parts.other?pair('Other rewards',usd(q.parts.other)):null,
    data.length>1&&q.apy&&pair('Earned APY',rate341(q.apy.rate*100)),q.advertised!=null&&pair('Advertised APY',rate341(q.advertised)),
    sub('USDC valued at $1. Reinvestments count as deposits.')))),
   ...groups.map(g=>button(groups.length===1?'Lending & earnings':g.v?.name,()=>app.openAccount(g.v),'secondary',{key:g.v?.id})));
 }
 const income=Object.values(x.income||{}).reduce((a,b)=>a+b,0),pctDay=axis163DailyPct(x),star=x.carried?'*':'';
 return $('article',{key:x.symbol,className:'axis32-slide box181 hero181 asset181','aria-label':x.symbol+' summary'},
 $('div',{className:'line181'},$('h2',null,x.symbol+' · '+pct(x.weight)),$('span',{className:'sr181'},(index+1)+' of '+count)),
 !x.isCash&&$('div',{className:'line181'},holdingUnits76(x),x.price>0&&$('span',null,displayPrice(x.price)+' / unit'+star)),
 $('div',{className:'axis32-current big181'},$('span',null,historical?'Value at '+date341(x.end):'Current value'),$('strong',null,usd(x.value))),
 x.isCash&&info79('Brokerage cash',sub('Included in balance. Excluded from trading returns.')),
 !x.isCash&&[x.spark.length>1?chart181([{label:'Unit price',dates:x.spark.map(p=>p.observed),values:x.spark.map(p=>p.price)}],x.symbol+' recorded unit price trend'):sub('Waiting for a second price.'),
 pair('Daily gain/loss',$('span',{className:'daily36'},amt181(x.day,true),pctDay!=null&&$('small',{'aria-label':'Daily unit price change'},rate341(pctDay,true)+star)),color181(x.day)),
 x.day!=null&&x.previousQuote&&x.previousQuote<dayShift(x.end,-1)&&sub('Compared with '+date341(x.previousQuote)),
 x.day==null&&sub(x.carried?'Latest price '+(date341(x.quote)||'unknown')+' · No daily comparison':'Daily comparison unavailable'),
 pair('Lifetime gain/loss',[amt181(x.total,true),Number.isFinite(x.lifetimeRate)&&' · '+pct(x.lifetimeRate)],color181(x.total)),
 x.dividends!==0&&sub(dividendLabel57+' · '+usd(x.dividends)),
 x.staking>0&&sub('Staking included · '+usd(x.staking)),
 sharedDetails88(app,'holdingDetails88','Price, cost basis & earnings',pair('Income YTD',usd(income)),
 x.carried&&x.prior&&pair(['Unit price change',sub(date341(x.prior.observed)+' → '+date341(x.quote))],priceChange341(x.price-x.prior.price)),
 sub((x.quote?'Recorded price at '+date341(x.quote):'No recorded quote')+' · 30-day price trend'),pair('Cost basis',usd(x.basis)),pair('Realized P/L',amt181(x.realized,true)),pair('Unrealized P/L',amt181(x.unrealized,true)),pair('Lifetime attributed earnings',usd(x.earnings)),pair('Open position return',x.basis>0?pct(100*x.unrealized/x.basis):'—'),x.drift!=null&&pair('Distance from target',x.drift.toFixed(2)+' points'),...Object.entries(x.income||{}).map(([k,v])=>pair(k+' YTD',usd(v)))),
 button(historical?'View current asset details ›':'Details ›',()=>app.go('assetDetail',{perfAccount:account,perfSelected:x.symbol,perfMode:'asset'}),'secondary')])
}
function meter181(...args){return domains.fields.meter181(...args)}
function budgetGuide31(...args){return screenModules.budget.helpers.budgetGuide31.apply(this,args)}
function savingsChange31(a,b){
 if(!b)return null;
 const income=money(a.income-b.income),spending=money(b.expense-a.expense);
 return {income,spending,change:money(income+spending)}
}

function duration35(months){
 if(!Number.isFinite(months))return '—';
 return months>=24?(Math.round(months*10/12)/10).toFixed(1)+' years':months.toFixed(1)+' months';
}


class CashComparison extends R.Component{
 state={day:null}
 render(){
  const {plan,scenario,start}=this.props,last=plan.length-1;
  const i=this.state.day??plan.findIndex(p=>p.date===start),a=plan[i],b=scenario[i];
  const all=[...plan,...scenario].map(p=>p.value),min=Math.min(...all),max=Math.max(...all);
  const lo=min===max?min-1:min,hi=min===max?max+1:max;
  const ticks=[hi,(lo+hi)/2,lo].map(v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:hi-lo<10?2:0,minimumFractionDigits:0}));
  const left=Math.max(...ticks.map(t=>t.length))*7+8,right=310,x=j=>left+(right-left)*j/last,y=v=>12+106*(hi-v)/(hi-lo);
  const choose=day=>this.setState({day:Math.min(last,Math.max(0,day))});
  const date=fmt181(a.date,{month:'short',day:'numeric',year:'numeric'});
  return $('div',null,sub('Projected daily cash after scheduled transactions. Tap a date to compare.'),
   $('div',{style:{cursor:'pointer'},role:'slider',tabIndex:0,
    'aria-label':'Projected cash by date','aria-valuemin':0,'aria-valuemax':last,'aria-valuenow':i,
    'aria-valuetext':date+', current plan '+usd(a.value)+', scenario '+usd(b.value),
    onClick:e=>{const el=e.currentTarget.querySelector('svg'),pt=el.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;choose(Math.round((pt.matrixTransform(el.getScreenCTM().inverse()).x-left)*last/(right-left)))},
    onKeyDown:e=>{const target={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i+1,ArrowDown:i-1,Home:0,End:last}[e.key];if(Number.isFinite(target)){e.preventDefault();choose(target)}}},
    $('svg',{viewBox:'0 0 320 148',style:{display:'block',width:'100%'},'aria-hidden':true},
    ...ticks.map((t,j)=>$('g',{key:j},$('text',{x:left-6,y:16+j*53,textAnchor:'end',fontSize:11,fill:'var(--muted)'},t),
     $('path',{d:'M'+left+' '+(12+j*53)+' H'+right,stroke:'var(--line)',strokeDasharray:'4 3'}))),
    ...[0,Math.floor(last/2),last].map((j,k)=>$('text',{key:'d'+j,x:x(j),y:140,textAnchor:['start','middle','end'][k],fontSize:11,fill:'var(--muted)'},fmt181(plan[j].date))),
    $('path',{d:'M'+x(i)+' 8 V122',stroke:'var(--muted)',strokeDasharray:'3 3'}),
    ...[plan,scenario].map((points,k)=>{const color=k?'#338c9d':'var(--accent)';
     return $('g',{key:'p'+k},$('path',{d:points.map((p,j)=>(j?'H'+x(j)+' V':'M'+left+' ')+y(p.value)).join(' '),stroke:color,strokeWidth:k?2:2.6,strokeDasharray:k?'5 3':undefined,fill:'none'}),
      $('circle',{cx:x(i),cy:y(points[i].value),r:k?3:4.5,fill:color,stroke:'var(--surface)'}))}))),
   $('div',{'aria-live':'polite'},$('strong',null,date),pair('Current plan',usd(a.value)),pair('Scenario',usd(b.value)),pair('Difference',v6Sign(money(b.value-a.value)))))
 }
}



// Build a fresh draft using only fields accepted by the destination editor.
// Linked earnings are repeated as a whole, never as one side of a posting.
function repeat54(...args){return domains.entry.repeat54(...args)}
const loanRoute54={'Money Lent':'lent','Money Borrowed':'borrowed','Repayment Received':'received','Repayment Made':'repay'};
function startRepeat54(app,t){
 const s=app.state.data,now=axis140FindTransaction(s,t.id);
 if(app.saving||!now||!F7.equal(t,now))return app.notify('Activity changed. Reopen the saved record.');
 const m=repeat54(s,now);
 if(!m)return app.notify('This record needs a new manual entry.');
 if(m.kind==='transactions')app.open('transactions',null,m.draft);
 else app.setState({modal:m});
}
class RepeatPicker54 extends R.Component{
 constructor(props){super(props);this.state={q:'',limit:5}}
 render(){
  const {s,app,type,account}=this.props,{q,limit}=this.state,search=q.trim().toLowerCase();
  const rows=axis20Ordered(s),names=new Map(s.accounts.map(a=>[a.id,a.name])),out=[],ids=loanIds(s);
  for(let i=rows.length-1;i>=0&&out.length<=limit;i--){
   const t=rows[i];
   if(t.type==='price'||account&&t.account!==account||t.linkedEventId&&t.earningsEventRole!=='income'||axis87RouteTrade(s,t))continue;
   const a=v90Activity(s,t,ids);
   if(a.type!==type||a.excluded)continue;
   const origin=names.get(t.account)||'',dest=names.get(t.to)||'',title=v89Description(t)||a.subcategory||a.category;
   const subtitle=[t.date,origin+(dest?' → '+dest:''),a.subcategory].filter(Boolean).join(' · ');
   if(![title,subtitle,a.category,t.symbol,t.amount].join(' ').toLowerCase().includes(search))continue;
   const source=s.accounts.find(x=>x.id===t.account);
   if(!v6OwnerMatch(source,app.state)||!repeat54(s,t))continue;
   out.push(v6Row(title,subtitle,txPrimary(t),()=>startRepeat54(app,t)));
  }
  return $('div',{className:'stack repeat54'},
   sub('Choose a saved '+type.toLowerCase()+'. You can edit the new entry before saving.'),
   $('input',{type:'search','aria-label':'Find previous activity',placeholder:'Description, account or amount',value:q,
    onChange:e=>this.setState({q:e.target.value,limit:5}),onKeyDown:e=>{if(e.key==='Enter')e.preventDefault()}}),
   out.slice(0,limit),!out.length&&sub('No eligible activity of this type.'),
   out.length>limit&&button('Show more',()=>this.setState({limit:limit+10}),'text'));
 }
}
function repeat181(...args){return screenModules.activity.helpers.repeat181.apply(this,args)}
function pref181(...args){return domains.appearance.pref181(...args)}
function documentSafe181(){return typeof document==='undefined'?'':document.documentElement.dataset.theme}

const statusLabels182={local:'Saved on this device · sync off',ok:'Saved and synced',wait:'Saving, syncing or waiting to sync',error:'Save or sync needs attention'};
function statusKind182(z,linked){
 if(/failed|paused|error/i.test(z.saveStatus||'')||linked&&/failed|paused|error|conflict/i.test(z.syncStatus||''))return 'error';
 if(z.saveStatus!=='Saved')return 'wait';
 return !linked?'local':/^Synced\b/.test(z.syncStatus||'')?'ok':'wait'
}
function saveDot182(app,status){
 const k=statusKind182(app.state,window.FolioVault.linked());
 return $('button',{type:'button',className:'v103-wordmark status182','aria-label':'Save status','aria-expanded':!!app.state.status18,'aria-description':statusLabels182[k],title:status,onClick:()=>app.setState({status18:!app.state.status18})},'AXIS',$('i',{className:'signal182 '+k,'aria-hidden':true}))
}
function statusKey182(){
 return fold('Save and sync colors',...Object.entries(statusLabels182).map(([k,v])=>$('div',{className:'key182',key:k},$('i',{className:'signal182 '+k}),v)))
}
function privacyButton182(app){
 return $('button',{type:'button',className:'eye182',onClick:()=>app.setState({hidden18:true}),'aria-label':'Hide financial information',title:'Hide financial information'},$('svg',{viewBox:'0 0 24 24',width:19,height:19,fill:'none',stroke:'currentColor',strokeWidth:1.8},$('path',{d:'M2 12Q12 -3 22 12Q12 27 2 12Z'}),$('circle',{cx:12,cy:12,r:3})))
}
// Use the same spending and reimbursement rules as Budget, including older category groups.
function budgetSeries182(...args){return domains.budget.budgetSeries182(...args)}

function budgetDashboard182(...args){return screenModules.budget.helpers.budgetDashboard182.apply(this,args)}

// Only the 18:00 Chicago minute is eligible. Never catch up on launch.
const clock183=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function slot183(now){
 const p=Object.fromEntries(clock183.formatToParts(now).map(x=>[x.type,x.value]));
 return p.hour==='18'&&p.minute==='00'?[p.year,p.month,p.day].join('-'):'';
}
function claim183(app){
 const day=slot183(Date.now()),key='axis:scheduled-sync:chicago';
 if(!day||app.daily183===day)return false;
 try{if(localStorage.getItem(key)===day)return false;localStorage.setItem(key,day)}catch{}
 app.daily183=day;return true;
}
function choices183(s,source){
 const vault=lendingAccounts(s).find(a=>a.id===source);
 if(!vault)return [];
 const g=groups29(s).find(x=>x.a.id===vault.parent),internal=g?.cash||g?.a;
 return s.accounts.filter(a=>!a.archived&&!a.closed&&!loanAccount(a)&&(a===internal||['Cash','Checking','Savings','HYSA'].includes(a.type))&&accountOwner(a)===accountOwner(vault)).map(a=>a===internal?{...a,name:g.a.name+' · Cash'}:a);
}
function defaults183(s,source){
 const vaults=lendingAccounts(s).filter(a=>!a.archived&&!a.closed);
 source=vaults.find(v=>v.id===source||v.parent===source)?.id||(vaults.length===1?vaults[0].id:'');
 const g=groups29(s).find(x=>x.v?.id===source);
 const internal=g?.cash||g?.a;
 return {source,destination:choices183(s,source).find(a=>a.id===internal?.id)?.id||''};
}
function lend183(s,z,eventId){
 const a=lendingAccounts(s).find(a=>a.id===z.source&&!a.archived&&!a.closed),amount=Number(z.amount);
 if(!a||!choices183(s,z.source).some(x=>x.id===z.destination))throw Error('Choose a lending source and a matching cash account.');
 if(!Number.isFinite(amount)||amount<.01)throw Error('Enter at least 0.01 USDC.');
 const last=s.transactions.filter(t=>t.account===a.parent&&t.symbol===lendingSymbol&&t.price>0&&t.date<=z.date&&!provisional29(s,t)).sort(chronological).at(-1);
 const exact=String(z.shares||'').trim(),units=exact?Number(exact):amount/(last?.price||0);
 if(!Number.isFinite(units)||units<=0)throw Error('Enter the vault shares received or first record a lending valuation.');
 const r=v106Event(s,{...z,kind:'lending',method:'reinvest',target:a.parent,targetAsset:lendingSymbol,purchaseDate:z.date,buyUnits:units,buyPrice:exact?amount/units:last.price,fee:0,note:z.note||'USDC lending reward reinvested'},eventId);
 const m=r.next.classificationMetadata,acq=r.records.find(t=>t.type==='buy');
 r.next={...r.next,classificationMetadata:{...m,records:m.records.map(t=>t.transaction_id===acq.id?{...t,lending19:{kind:'deposit',usd:String(z.amount),date:z.date,amount:acq.amount},provisional_quantity_or_proceeds:!exact,classification_basis:exact?'Vault shares supplied':'Estimated from lending valuation '+last.date}:t)}};
 validate(r.next);return r;
}
function selection183(s,ids){
 const picked=new Set(ids),events=new Set(),splits=new Set(),routes=new Set(),meta=v82MetaIndex(s);
 const split=t=>meta.get(t.id)?.split_from_transaction_id||t.id;
 const initial=s.transactions.filter(t=>picked.has(t.id));
 if(!picked.size||initial.length!==picked.size)throw Error('Select current activities.');
 for(const t of initial){
  if(t.linkedEventId)events.add(t.linkedEventId);
  splits.add(split(t));routes.add(t.id.startsWith(axis87RoutePrefix)?t.id.slice(axis87RoutePrefix.length):t.id);
 }
 const rows=s.transactions.filter(t=>picked.has(t.id)||events.has(t.linkedEventId)||splits.has(split(t))||routes.has(t.id)||t.id.startsWith(axis87RoutePrefix)&&routes.has(t.id.slice(axis87RoutePrefix.length)));
 if(rows.length>500)throw Error('Choose up to 500 records including linked entries.');
 if(rows.some(t=>t.type==='price'||t.earningsEventMode==='historical'||meta.get(t.id)?.v7_0_bookkeeping_allocation))throw Error('Historical links, price records and bookkeeping allocations are protected.');
 return rows;
}
function batch183(s,ids,z){
 const rows=selection183(s,ids),keys=new Set(rows.map(t=>t.id)),action=z.action;
 if(action==='delete')return deleteTransactionRecords(s,keys);
 if(action==='category'||action==='account')return axis120Bulk(s,[...keys],action,{type:v90Activity(s,rows[0]).type,category:z.cat,subcategory:z.sub},z.dest);
 if(action==='note'&&!z.note.trim())throw Error('Enter a new description.');
 if(action==='date'&&(!validPostingDate(z.day)||z.day>iso()))throw Error('Choose a valid date through today.');
 if(!['date','note'].includes(action))throw Error('Choose an action.');
 const changed=new Map();
 for(const t of rows){
  const x=action==='note'?{...t,note:z.note.trim()}:{...t,date:z.day};
  if(action==='date'&&t.destinationDate){
   x.destinationDate=new Date(Date.parse(z.day)+Date.parse(t.destinationDate)-Date.parse(t.date)).toISOString().slice(0,10);
   if(x.destinationDate>iso()||!validPostingDate(x.destinationDate))throw Error('The corresponding receipt date is invalid or in the future.');
  }
  changed.set(t.id,x);
 }
 const next={...s,transactions:s.transactions.map(t=>changed.get(t.id)||t)},m=s.classificationMetadata;
 if(m&&action==='date')next.classificationMetadata={...m,records:m.records.map(r=>keys.has(r.transaction_id)?{...r,date:z.day}:r)};
 delete next.lastImport;validate(next);ledger(next);return next;
}
class Manage183 extends R.Component{
 constructor(p){
  super(p);this.base=p.s;this.names=new Map(p.s.accounts.map(a=>[a.id,a.name]));
  const loans=loanIds(p.s),meta=v82MetaIndex(p.s);
  this.items=p.s.transactions.filter(t=>t.type!=='price'&&!axis87RouteTrade(p.s,t)&&!meta.get(t.id)?.v7_0_bookkeeping_allocation).sort(chronological).reverse().map(t=>{
   const a=v90Activity(p.s,t,loans),label=[a.category,a.subcategory,t.symbol].filter(Boolean).join(' / ')||t.category;
   const shown=axis87Draft(p.s,t),route=[shown.account,shown.to].filter(Boolean).map(k=>this.names.get(k)||lendingAccounts(p.s).find(x=>x.id===k)?.name||'').join(' → ');
   return {t,label,route,shown,search:[t.date,label,t.note,route,t.amount].join(' ').toLowerCase()};
  });
  this.state={ids:[],q:'',filter:'',limit:40,action:'date',day:iso(),note:'',cat:'',sub:'',dest:'',error:''};
 }
 async apply(){
  const {app,s}=this.props,z=this.state;
  if(app.saving||this.lock)return;
  try{
   if(app.state.data!==this.base)throw Error('Ledger changed. Reopen Manage activity.');
   const rows=selection183(s,z.ids),next=batch183(s,z.ids,z);
   const descriptions={date:'Set date to '+z.day+' (keep transfer receipt offsets)',note:'Replace description with '+z.note,account:'Move to '+this.names.get(z.dest),category:z.cat+' / '+z.sub,delete:'Delete permanently from activity'};
   const list=rows.map(t=>t.date+' · '+this.names.get(t.account)+' · '+(t.symbol||t.category)+' · '+usd(t.amount));
   if(!confirm(descriptions[z.action]+'?\n'+z.ids.length+' selected · '+rows.length+' total records including linked entries\n\n'+list.slice(0,10).join('\n')+(rows.length>10?'\n+ '+(rows.length-10)+' more':'')))return;
   this.lock=true;await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.close();app.notify(rows.length+' records updated. Undo available.');
  }catch(e){this.lock=false;this.setState({error:e.message})}
 }
 render(){
  const {s}=this.props,z=this.state,patch=p=>this.setState({...p,error:''}),selected=new Set(z.ids);
  const filtered=this.items.filter(({t,shown,search})=>z.only?selected.has(t.id):(!z.filter||[shown.account,shown.to].includes(z.filter))&&search.includes(z.q.trim().toLowerCase())),visible=filtered.slice(0,z.limit);
  const first=this.items.find(x=>selected.has(x.t.id)),kind=first&&v90Activity(s,first.t).type,h=v90Hierarchy(s)?.[kind]||{};
  const select=(label,key,options)=>$('label',{className:'field'},label,$('select',{'aria-label':label,value:z[key],onChange:e=>patch({[key]:e.target.value,...(key==='cat'?{sub:''}:{})})},...options.map(([value,l])=>$('option',{value,key:value},l))));
  const accounts=s.accounts.map(a=>[a.id,a.name]),input=(label,key,type)=>$('label',{className:'field'},label,$('input',{type,value:z[key],max:type==='date'?iso():undefined,maxLength:380,onChange:e=>patch({[key]:e.target.value})}));
  return $('div',{className:'stack manage183'},
   !z.only&&input('Search activity','q','search'),!z.only&&select('Account','filter',[['','All accounts'],...accounts,...lendingAccounts(s).map(a=>[a.id,a.name])]),
   $('div',{className:'line181'},$('strong',null,z.ids.length+' selected'),button('Select shown ('+visible.length+')',()=>patch({ids:[...new Set([...z.ids,...visible.map(x=>x.t.id)])]}),'text'),button(z.only?'Show all':'Selected only',()=>patch({only:!z.only}),'text'),button('Clear',()=>patch({ids:[],only:false}),'text')),
   z.ids.length>0&&$('div',{className:'stack'},select('Action','action',[['date','Change date'],['note','Change description'],['category','Change category'],['account','Change account'],['delete','Delete selected']]),
    z.action==='date'&&input('New date','day','date'),z.action==='note'&&input('New description','note','text'),
    z.action==='account'&&select('Move to','dest',[['','Choose account'],...accounts.filter(([k])=>axis120CashAccount(s.accounts.find(a=>a.id===k)))]),
    z.action==='category'&&select('Category','cat',[['','Choose category'],...Object.keys(h).map(c=>[c,c])]),
    z.action==='category'&&select('Subcategory','sub',[['','Choose subcategory'],...(h[z.cat]||[]).map(c=>[c,c])]),
    $('small',null,['category','account'].includes(z.action)?'Only ordinary, unlinked income or expenses.':'Linked earnings, split purchases and lending transfers move together. Selection persists across filters.'),
    z.error&&$('strong',{role:'alert',className:'negative'},z.error),button('Review changes',()=>this.apply(),z.action==='delete'?'danger':'primary')),
   $('small',null,filtered.length+' activities · newest first'),
   ...visible.map(({t,label,route})=>$('label',{key:t.id,className:'pick183'},$('input',{type:'checkbox',checked:selected.has(t.id),onChange:e=>patch({ids:e.target.checked?[...z.ids,t.id]:z.ids.filter(k=>k!==t.id)})}),$('span',null,$('small',null,t.date+' · '+route),$('b',null,label),$('small',null,t.note)),$('b',null,usd(t.amount)))),
   visible.length<filtered.length&&button('Show more',()=>patch({limit:z.limit+40})));
 }
}

// Screenshot import. Images and extracted text live only in the open review.
// Import drafts are local. Resolve assets against the selected investment account only.
const earning67=k=>k==='dividend'||k==='staking';


function rewardOptions67(...args){return domains.imports.rewardOptions67(...args)}

// Use only paths in this ledger. Avoid guessing between similarly named categories.
function category67(...args){return domains.imports.category67(...args)}
const shotKinds20=[['buy','Buy'],['sell','Sell'],['dividend','Dividend'],['staking','Staking reward'],['expense','Expense'],['income','Income'],['refund','Reimbursement'],['out','Transfer out'],['in','Transfer in']];
const norm20=x=>String(x||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function date20(...args){return domains.imports.date20(...args)}
// Some bank layouts put descriptions and values in separate OCR blocks.
// Join only non-overlapping columns sharing a baseline, retaining the lower confidence.
function lines21(...args){return domains.imports.lines21(...args)}
const unposted48=text=>/\b(?:pending|processing|declined|void(?:ed)?|cancell?ed|reversed)\b/i.test(text);

function parse20(...args){return domains.imports.parse20(...args)}
function options20(...args){return domains.imports.options20(...args)}
function importAccounts34(...args){return domains.imports.importAccounts34(...args)}
function accounts20(...args){return domains.imports.accounts20(...args)}
// Scoped to an immutable ledger revision. Never keep OCR input in this index.
function merchant26(...args){return domains.imports.merchant26(...args)}
// Strip payment processor text and long authorization IDs, preserving store numbers.
function merchant67(...args){return domains.imports.merchant67(...args)}
function history21(...args){return domains.imports.history21(...args)}
function suggest20(...args){return domains.imports.suggest20(...args)}

// Integer cents keep the $2 and 2% boundaries identical in both directions.
function closeAmount48(...args){return domains.imports.closeAmount48(...args)}
function duplicates20(...args){return domains.imports.duplicates20(...args)}
// Convert common USD bank CSV layouts to editable drafts. Never trust supplied account IDs.
function csv28(...args){return domains.imports.csv28(...args)}
function pdfLines28(...args){return domains.imports.pdfLines28(...args)}
function pdfRows28(...args){return domains.imports.pdfRows28(...args)}
// Propose pairs only. Review remains explicit, including both source lines.
function matches67(...args){return domains.imports.matches67(...args)}
function group67(...args){return domains.imports.group67(...args)}
function ungroup67(...args){return domains.imports.ungroup67(...args)}
function refundTarget67(...args){return domains.imports.refundTarget67(...args)}
function flagged27(...args){return domains.imports.flagged27(...args)}
function classify27(...args){return domains.imports.classify27(...args)}
function prepare20(...args){return domains.imports.prepare20(...args)}
async function worker20(progress){
 const local=path=>new URL(path,location.href).href;
 if(!window.Tesseract)await new Promise((resolve,reject)=>{
  const tag=document.createElement('script');tag.src=local('tesseract.min.js');tag.onload=resolve;tag.onerror=()=>reject(Error('Connect once to download the local reader.'));document.head.appendChild(tag);
 });
 return window.Tesseract.createWorker('eng',1,{workerPath:local('worker.min.js'),corePath:local('tesseract-core-lstm.js'),langPath:local('./'),workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')progress(Math.round(100*m.progress))},errorHandler:()=>{}});
}
async function image20(file){
 if(file.size>25000000||!/^image\/(png|jpe?g|webp|heic|heif)$/i.test(file.type))throw Error('Choose a screenshot or photo up to 25 MB.');
 const bitmap=await createImageBitmap(file);
 const c=document.createElement('canvas'),scale=Math.min(2,1600/bitmap.width,3600/bitmap.height);
 c.width=Math.round(bitmap.width*scale);c.height=Math.round(bitmap.height*scale);
 const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(bitmap,0,0,c.width,c.height);bitmap.close();
 const data=g.getImageData(0,0,c.width,c.height),p=data.data;
 let sum=0;
 for(let i=0;i<p.length;i+=4){const y=.3*p[i]+.59*p[i+1]+.11*p[i+2];sum+=y;p[i]=p[i+1]=p[i+2]=y}
 const dark=sum/(p.length/4)<120;
 for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=((dark?255-p[i]:p[i])-128)*1.25+128;
 g.putImageData(data,0,0);
 return c;
}
const pick20=(label,value,items,change)=>$('label',{className:'field'},$('span',null,label),$('select',{'aria-label':label,value,onChange:e=>change(e.target.value)},...items.map(([v,l])=>$('option',{key:v,value:v},l))));
const input20=(label,type,value,change,extra={})=>$('label',{className:'field'},$('span',null,label),$('input',{type,value,onChange:e=>change(e.target.value),...extra}));
function similar21(...args){return domains.imports.similar21(...args)}
class Screenshot20 extends R.Component{
 constructor(p){super(p);this.base=p.s;this.state={source:'',date:iso(),rows:[],files:[],texts:[],busy:false,status:'',error:'',batch:{kind:'expense',category:'',sub:''}}}
 componentWillUnmount(){this.gone=true;this.worker?.terminate();this.pdfTask?.destroy().catch(()=>{});this.pdfTask=null}
 combine67(rows,doc){
  const prior=this.state.rows,docs=this.state.docs||[];
  if(prior.length+rows.length>300){this.setState({error:'Keep the combined review under 301 rows.',busy:false,status:''});return}
  const info=statement69(this.base,[doc.name,...doc.texts].join(' '));
  doc={...doc,...info};
  if(!this.state.source&&info.account)rows=rows.map(r=>suggest20(this.base,{...r,source:info.account,ambiguous:true,checked:false}));
  const merged=prior.concat(rows.map(r=>({...r,file69:docs.length,checked:r.source&&r.checked||false,origin:'File '+(docs.length+1)+' · '+(r.origin||'Image '+r.file)})));
  const flags=duplicates20(this.base,merged);
  for(const r of merged.slice(prior.length))if(flags.has(r.id))r.checked=false;
  this.setState({mapping69:null,custom69:false,rows:merged,docs:[...docs,doc],review:true,focus:null,busy:false,status:'',error:''});
 }
 async document28(file,mapped=null){
  const {source,date,invert}=this.state;
  if(!file||this.state.busy)return;
  if(!validPostingDate(date)||file.size>25000000)return this.setState({error:'Select an account, a valid date and a file up to 25 MB.'});
  const pdf=/\.pdf$/i.test(file.name)||file.type==='application/pdf';
  this.setState({busy:true,error:'',status:'Reading on this device…'});
  let task,rows=[],texts=[],notice='';
  try{
   if(!pdf){
    if(file.size>2000000)throw Error('Choose a CSV under 2 MB.');
    const text=await file.text(),meta=csvTable69(text),vault=window.FolioVault;
    const remembered=await vault.csvMaps69?.(),saved=remembered?.find(m=>m.signature===meta.signature);
    const columns=mapped||saved?.columns;
    let out;
    try{
     if(!mapped&&this.state.custom69)throw Error('Select the columns for this export.');
     out=csv28(text,date,source,invert,columns);
    }catch(e){
     this.setState({mapping69:{file,header:meta.header,columns:columns||meta.header.map(h=>headers69.find(x=>norm20(h)===norm20(x))||'')},error:e.message});return;
    }
    if(mapped&&out.rows.length)await vault.saveCsvMap69?.({signature:meta.signature,columns:mapped});
    rows=out.rows;texts=[text];
    if(out.issues.length)notice=out.issues.length+' CSV rows skipped. Check dates, amounts and columns on rows '+out.issues.slice(0,12).join(', ')+(out.issues.length>12?'…':'.');
   }else{
    const reader=await import('./pdf28.js');
    reader.GlobalWorkerOptions.workerSrc=new URL('./pdf28.worker.js',location.href).href;
    if(this.gone)return;
    task=this.pdfTask=reader.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWasm:false,enableXfa:false,stopAtErrors:true});
    const doc=await task.promise;
    if(doc.numPages>30)throw Error('Choose a PDF with at most 30 pages.');
    const skipped=[];
    for(let n=1;n<=doc.numPages&&!this.gone;n++){
     this.setState({status:'Reading PDF page '+n+' of '+doc.numPages});
     const page=await doc.getPage(n);
     // WebKit may support stream readers without supporting async iteration.
     const stream=page.streamTextContent().getReader(),parts=[];
     try{
      while(!this.gone){
       const {done,value}=await stream.read();
       if(done)break;
       parts.push(...value.items);
      }
     }finally{stream.releaseLock()}
     if(this.gone)return;
     let lines=pdfLines28(parts),items=pdfRows28(lines,date,source,n);
     if(!items.length&&!lines.some(l=>/\d[.,]\d{2}\b/.test(l.text))){
      const canvas=document.createElement('canvas'),view=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(2.5,1800/view.width,2600/view.height)});
      try{
       canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
       await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
       if(this.gone)return;
       this.worker??=await worker20(()=>{});
       const {data}=await this.worker.recognize(canvas,{}, {text:true,blocks:true});
       lines=lines21((data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines)));
       items=pdfRows28(lines,date,source,n);
      }finally{canvas.width=canvas.height=0}
     }
     texts.push(lines.map(l=>l.text).join('\n'));
     if(!items.length)skipped.push(n);
     rows.push(...items);page.cleanup();
     if(rows.length>300)break;
    }
    notice='Check every page against the original. Only dated lines with USD amounts are recognized. Verify direction, especially for separate debit and credit columns.'+(skipped.length?' No rows on pages '+skipped.join(', ')+'.':'');
   }
   if(this.gone)return;
   if(!rows.length)throw Error('No activity recognized. Try a screenshot or a CSV with dates, descriptions and amounts. '+notice);
   if(rows.length>300)throw Error('Split this file into smaller files of up to 300 entries. Nothing was imported.');
   rows=rows.map(r=>suggest20(this.base,r));
   const flags=duplicates20(this.base,rows);
   for(const r of rows)r.checked=!flags.has(r.id)&&!flagged27(r);
   this.combine67(rows,{texts,name:file.name,notice});
  }catch(e){
   if(!this.gone)this.setState({error:e.name==='PasswordException'?'Choose an unlocked PDF or use screenshots.':pdf&&!/^(Choose|No activity|Split this)/.test(e.message)?'Cannot read PDF. Connect once for the reader, or try screenshots.':e.message});
  }finally{
   if(!this.gone)this.setState({busy:false,status:''});
   this.worker?.terminate();this.worker=null;
   if(task&&this.pdfTask===task){this.pdfTask=null;await task.destroy().catch(()=>{})}
  }
 }

 async scan(files){
  const {source,date}=this.state;
  if(!files.length)return;
  if(!validPostingDate(date)||files.length>10)return this.setState({error:'Select an account, a valid screenshot date and up to ten images.'});
  this.setState({busy:true,error:'',status:'Preparing on-device reader…'});
  const results=[],texts=[],issues=[];
  let index=0,timer;
  const limit=p=>Promise.race([p,new Promise((_,reject)=>{clearTimeout(timer);timer=setTimeout(()=>reject(Error('Reading timed out. Try a cropped screenshot.')),90000)})]);
  try{
   this.worker=await limit(worker20(percent=>{if(!this.gone)this.setState({status:'Image '+index+' of '+files.length+' · '+percent+'%'})}));
   for(const file of files){
    if(this.gone)break;
    index++;this.setState({status:'Reading image '+index+' of '+files.length});
    let c;
    try{
    c=await image20(file);
    const {data}=await limit(this.worker.recognize(c,{}, {text:true,blocks:true}));
    const lines=(data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines));
    const rows=parse20(lines.length?lines21(lines):data.text.split('\n').map(text=>({text,confidence:0})),date,source,index);
    if(!rows.length)issues.push('No dollar amounts found on image '+index+'.');
    results.push(...rows);texts.push(data.text);
    }catch(err){
     if(this.gone||err.message?.includes('timed out'))throw err;
     issues.push('Image '+index+' could not be read. Check it manually.');texts.push('');
    }finally{if(c)c.width=c.height=0}
   }
  }catch(e){issues.push('Could not finish reading. Try a clear PNG or JPEG, or enter rows manually. The first scan needs an internet connection.')}
  finally{clearTimeout(timer);this.worker?.terminate();this.worker=null}
  if(this.gone)return;
  const rows=results.map(r=>suggest20(this.base,r)),flags=duplicates20(this.base,rows);
  for(const r of rows)r.checked=!flags.has(r.id)&&!flagged27(r);
  this.combine67(rows,{texts,files,notice:issues.join(' ')});
 }
 edit(i,patch){
  const rows=this.state.rows.slice(),r=rows[i];
  if(patch.kind&&patch.kind!==r.kind&&!confirm('Change '+r.note+' from '+r.kind+' to '+patch.kind+'? This can change the direction of the payment.'))return;
  let next={...r,...patch,override:patch.override===true||('reviewed27' in patch&&r.override),reviewed27:patch.reviewed27===true||('override' in patch&&r.reviewed27)};
  if('kind' in patch){
   next={...next,...clearMove67,...clearCosts67,purchaseId:'',sourceAsset:'',assetHint:'',receive:'',buyUnits:'',special:earning67(next.kind)||r.special};
  }
  if('source' in patch||'date' in patch||'note' in patch||'amount' in patch)next.purchaseId='';
  if('source' in patch||'kind' in patch)next={...next,...clearMove67,routeHint:null};
  if(r.suggestion&&('note' in patch||'source' in patch))next={...next,category:'',sub:'',other:'',suggestion:''};
  if('source' in patch||'kind' in patch||earning67(next.kind)&&'date' in patch||'note' in patch&&!next.category&&!next.other&&!next.sourceAsset)next=suggest20(this.base,next);
  rows[i]=next;
  if(r.refundBy&&'category' in patch){
   const k=rows.findIndex(x=>x.id===r.refundBy);
   if(k>=0)rows[k]={...rows[k],category:patch.category,reviewed27:false,override:false};
  }
  if(!('checked' in patch)&&!('override' in patch)&&!('reviewed27' in patch)&&duplicates20(this.base,rows).has(next.id))next.checked=false;
  this.setState({rows,error:''})
 }
 fields(r,change){
  const h=options20(this.base,r.kind),subs=h[r.category]||[];
  const type=pick20('Type',r.kind,shotKinds20.filter(([k])=>(earning67(k)||trade69(k))?!!r.id:v90Hierarchy(this.base)||k!=='refund'),kind=>change({kind,category:'',sub:'',other:'',unsigned:false,suggestion:''}));
  if(trade69(r.kind))return [type,pick20('Investment account',r.source,[['','Select account'],...sources412(this.base,'dividend').map(a=>[a.id,a.name])],source=>change({source})),
   input20('Ticker','text',r.tradeAsset||'',tradeAsset=>change({tradeAsset:tradeAsset.toUpperCase()})),
   input20('Shares / units','number',r.tradeUnits||'',tradeUnits=>change({tradeUnits}),{step:'any'}),
   input20('Fees ($)','number',r.tradeFee??'',tradeFee=>change({tradeFee}),{step:.01,min:0}),sub('Amount is net cash paid or received, including fees. Check the trading account and units.')];
  if(earning67(r.kind)){
   const {accounts,assets}=rewardOptions67(this.base,r);
   return [type,
    pick20('Earning account',accounts.some(a=>a.id===r.source)?r.source:'',[['','Choose account'],...accounts.map(a=>[a.id,a.name])],source=>change({source})),
    pick20('Asset',r.sourceAsset||'',[['','Choose asset'],...assets.map(x=>[x,x])],sourceAsset=>change({sourceAsset,suggestion:''})),
    !assets.length&&$('small',null,'Choose an eligible account with this asset recorded by the payment date.'),
    pick20('Received as',r.receive||'',[['','Choose method'],['cash','Cash'],['reinvest','Reinvested or paid in units'],['transfer','Transfer to account']],receive=>change({...clearMove67,receive})),
    r.receive==='reinvest'&&input20('Units received','number',r.buyUnits||'',buyUnits=>change({buyUnits}),{step:'any',min:0,inputMode:'decimal'}),
    ...extras67(this.base,r,change),
    r.receive==='reinvest'&&$('small',null,'Creates a linked purchase. Skip any separate reinvestment row for this payment.')];
  }
  return [type,
   ['in','out'].includes(r.kind)?pick20(r.kind==='out'?'To account':'From account',r.other||'',[['','Choose account'],...this.accounts.filter(([k])=>k!==r.source)],other=>change({other,suggestion:''})):
   [pick20(r.kind==='refund'?'Reimbursed category':'Category',r.category,[['','Select category'],...Object.keys(h).map(k=>[k,k])],category=>change({category,sub:h[category]?.length===1?h[category][0]:'',suggestion:''})),
    subs.length>0&&pick20('Subcategory',r.sub,[['','Select subcategory'],...subs.map(k=>[k,k])],sub=>change({sub,suggestion:''}))]]
 }
 removeDrafts28(items){
  const ids=new Set(items.map(r=>r.id)),z=this.state,removed=[];
  for(const r of items)if(r.refundBy||r.refundFor)ids.add(r.refundBy||r.refundFor);
  const rows=z.rows.filter((r,i)=>{
   if(!ids.has(r.id))return true;
   removed.push({r,i});return false;
  });
  if(!removed.length)return;
  const focus=z.focus&&rows.some(r=>z.focus.includes(r.id))?z.focus:null;
  this.setState({rows,focus,error:'',undo28:[...(z.undo28||[]),removed]});
 }
 undoDrafts28(){
  const z=this.state,rows=z.rows.slice(),undo28=z.undo28.slice();
  for(const {r,i} of undo28.pop())rows.splice(i,0,r);
  this.setState({rows,focus:null,undo28,error:''});
 }
 row(r,i,flag,matches){
  const change=p=>this.edit(i,p),account=this.accounts.find(([k])=>k===r.source)?.[1],other=this.accounts.find(([k])=>k===r.other)?.[1];
  const refund=refundTarget67(this.base,r);
  const peers=!r.sub&&options20(this.base,r.kind)[r.category]?.length?[]:similar21(this.state.rows,r);
  const issues=[(r.group67||r.refundBy||r.refundFor||r.purchaseId)&&'Check linked records',r.repaired&&'Check corrected digits',r.onHold&&'Check posting status',earning67(r.kind)?'Confirm asset, amount and receipt method':r.special&&'Review asset activity before importing',r.fallback&&'Check date',r.unsigned&&'Check direction',r.ambiguous&&'Check currency or amount',r.confidence<80&&'Low text confidence'].filter(Boolean);
  return $('article',{className:'row20',key:r.id},
   $('div',{className:'head20'},$('input',{type:'checkbox','aria-label':'Include row '+(i+1),checked:r.checked,onChange:e=>change({checked:e.target.checked})}),
   $('b',null,r.note||'Missing description'),$('strong',{className:r.kind==='expense'?'negative':earning67(r.kind)||['income','refund'].includes(r.kind)?'positive':''},(r.unsigned?'':(['expense','out','buy'].includes(r.kind)?'−':'+'))+usd(Number(r.amount)||0))),
   $('div',{className:'draft28'},$('small',null,(r.origin?r.origin+' · ':r.file?'Image '+r.file+' · ':'')+r.date+' · '+account),
    button('Remove',()=>this.removeDrafts28([r]),'text',{'aria-label':'Remove row '+(i+1),title:'Remove from this import'})),
   $('small',null,[shotKinds20.find(x=>x[0]===r.kind)[1],other||r.category,r.sub,earning67(r.kind)&&r.sourceAsset,earning67(r.kind)&&(r.receive==='cash'?'Cash':r.receive==='transfer'?'Transfer · '+(this.accounts.find(([k])=>k===r.moveTo)?.[1]||'Choose destination'):r.receive==='reinvest'?'Reinvested · '+(r.buyUnits||'?')+' units':'Choose method'),r.suggestion].filter(Boolean).join(' · ')),
   $('small',null,flag?'Possible duplicate':issues.length||!r.source?'Needs confirmation':r.suggestion?'Suggested · check classification':'Clear extraction'),
   issues.length>0&&$('b',{className:'negative'},issues.join(' · ')),
   r.group67&&$('small',null,'Paired with '+r.group67.b.date+' · '+r.group67.b.note+' · '+usd(+r.group67.b.amount)),
   (r.group67||r.refundBy||r.refundFor)&&button('Undo grouping',()=>this.setState({rows:ungroup67(this.state.rows,r),focus:null,error:''}),'text'),
   r.purchaseId?button('Unlink original expense',()=>change({purchaseId:'',suggestion:''}),'text'):refund&&button('Link original expense · '+refund.date+' · '+refund.note,()=>change({purchaseId:refund.id,category:v90Activity(this.base,refund).category,suggestion:'Linked to '+refund.date}),'secondary'),
   flag&&$('div',{className:'match28'},$('b',null,flag.split(' · ')[0]),$('span',null,flag.slice(flag.indexOf(' · ')+3)),
    matches?.length>1&&fold('Show '+(matches.length-1)+' more '+(matches.length===2?'match':'matches'),...matches.slice(1).map((m,k)=>$('small',{key:k},m)))),
   flagged27(r)&&r.checked&&$('label',null,$('input',{type:'checkbox',checked:!!r.reviewed27,onChange:e=>change({reviewed27:e.target.checked})}),' I checked the warning and want to include this row'),
   flag&&r.checked&&$('label',null,$('input',{type:'checkbox',checked:!!r.override,onChange:e=>change({override:e.target.checked})}),' Include as a separate transaction'),
   fold('Edit & classify',r.raw&&$('small',{style:{overflowWrap:'anywhere'}},'Source · '+r.raw),input20('Description','text',r.note,note=>change({note}),{maxLength:500}),
    input20('Date','date',r.date,date=>change({date,fallback:false}),{max:iso()}),
    input20('Amount (USD)','number',r.amount,amount=>change({amount,ambiguous:false,repaired:false}),{step:.01,min:.01,inputMode:'decimal'}),
    !earning67(r.kind)&&!trade69(r.kind)&&pick20('Account',r.source,[['','Choose account'],...this.accounts],source=>change({source,other:'',suggestion:''})),
    ...this.fields(r,change),
    r.kind==='out'&&!r.other&&r.routeHint&&button('Frequent transfer · '+r.routeHint.name,()=>change({other:r.routeHint.to,suggestion:'Frequent transfer'}),'text'),
    ['in','out'].includes(r.kind)&&input20('Transfer arrival','date',r.arrival||r.date,arrival=>change({arrival}),{min:r.date,max:iso()}),
    peers.length>0&&button('Copy category to '+peers.length+' similar selected '+(peers.length===1?'row':'rows'),()=>this.setState({rows:this.state.rows.map(x=>peers.includes(x)?{...x,category:r.category,sub:r.sub,suggestion:'Copied from row '+(i+1),override:false}:x)}),'secondary'),
    !earning67(r.kind)&&!trade69(r.kind)&&button('Suggest from history',()=>{
     const hint=suggest20(this.base,{...r,category:'',sub:'',other:'',suggestion:''});
     if(hint.category||hint.other)change({category:hint.category,sub:hint.sub,other:hint.other,suggestion:hint.suggestion});
     else this.setState({error:'No clear category or transfer match for this description.'});
    },'text')))
 }
 async commit(){
  const {app}=this.props,{preview}=this.state;
  if(app.saving||this.state.busy)return;
  if(app.state.data!==this.base)return this.setState({error:'Your records changed. Close and import again.'});
  this.setState({busy:true,error:''});
  try{
   await app.save(preview.next,{auditSource:'import'});
   app.close();app.notify('Imported '+preview.summary.length+' transactions. Undo in Import & export.');
  }catch(e){this.setState({busy:false,error:e.message})}
 }
 render(){
  const {app}=this.props,s=this.base,z=this.state,chosen=z.rows.filter(r=>r.checked),flags=duplicates20(s,z.rows);
  this.accounts=importAccounts34(s,z.components34,[z.source,...z.rows.flatMap(r=>[r.source,r.other])]);
  const close=()=>{if(!z.rows.length||confirm('Discard this activity review?'))app.close()};
  const start=()=>this.setState({focus:false,rows:[],undo28:[],review:false,docs:[],files:[],texts:[],notice:'',docName:'',invert:false,error:'',preview:null});
  const change=e=>{const files=Array.from(e.target.files);e.target.value='';this.scan(files)};
  const sourcePick=pick20('Activity account',z.source,[['','Choose account'],...this.accounts],source=>this.setState({source,error:''}));
  const manual=()=>this.setState({focus:null,rows:[...z.rows,{id:id(),source:z.source,date:z.date,note:'',amount:'',kind:'expense',category:'',sub:'',other:'',checked:true}],review:true});
  const components=groups29(s).length>0&&$('label',{className:'fine'},$('input',{type:'checkbox',checked:!!z.components34,onChange:e=>this.setState({components34:e.target.checked,source:z.review?z.source:''})}),' Show brokerage components for transfers');
  const setup=z.mapping69?[mapping69(this)]:[z.rows.length>0&&button('Return to '+z.rows.length+' drafts',()=>this.setState({review:true,source:z.rows[0].source,error:''}),'text'),sourcePick,components,input20('Capture or statement end date','date',z.date,date=>this.setState({date}),{max:iso()}),
   $('small',null,'Account optional for files. Check the suggested account or assign it in Check balances. Dates use the selected statement end.'),
   ...['Choose screenshots','Take a photo'].map((label,i)=>$('label',{className:'file20 btn '+(i?'secondary':'primary'),key:i},label,$('input',{type:'file',accept:'image/*',multiple:!i,capture:i?'environment':undefined,onChange:change}))),
   $('small',null,'Up to 10 images · English · USD. Photos stay on this device. The first scan downloads the reader.'),
   $('label',{className:'file20 btn secondary'},'Choose PDF or CSV',$('input',{type:'file',accept:'.pdf,.csv,application/pdf,text/csv',onChange:e=>{const file=e.target.files[0];e.target.value='';this.document28(file)}})),
   $('small',null,'PDF up to 30 pages · CSV with date, description or action and USD amounts. Supports dividends and staking. US or ISO dates. Files stay on this device.'),
   $('label',{className:'fine'},$('input',{type:'checkbox',checked:!!z.invert,onChange:e=>this.setState({invert:e.target.checked})}),' My CSV uses positive amounts for purchases (reverse Amount signs)'),
   $('label',{className:'fine'},$('input',{type:'checkbox',checked:!!z.custom69,onChange:e=>this.setState({custom69:e.target.checked})}),' Map CSV columns manually'),
   button('Enter rows manually',manual,'text',{disabled:!z.source})];
  const preview=()=>{
   try{this.setState({preview:prepare20(s,z.rows),error:''})}catch(e){this.setState({focus:null,error:e.message})}
  };
  const buckets=review69(z.rows,flags,this.base);
  const reviewIds=new Set([...buckets.Uncertain,...buckets.Suggested,...buckets.Linked]);
  const needs=r=>reviewIds.has(r.id)||flags.has(r.id)||!r.checked;
  const ready=new Set(buckets.Ready);
  const ordered=z.rows.map((r,i)=>({r,i})).sort((a,b)=>Number(ready.has(a.r.id))-Number(ready.has(b.r.id)));
  const attention=z.rows.filter(needs),focus=z.focus;
  const focusRows=focus&&new Set(focus);
  const selected=chosen.filter(r=>!focusRows||focusRows.has(r.id)),last=z.undo28?.at(-1);
  const groups=focus||!z.review||z.preview?[]:matches67(s,z.rows);
  const review=()=>[components,
   !focus&&$('div',{className:'page-actions'},...Object.entries({Review:[...reviewIds],Duplicates:buckets.Duplicates,Ready:buckets.Ready}).filter(([,ids])=>ids.length).map(([name,ids])=>button(name+' · '+ids.length,()=>this.setState({focus:ids}),'secondary',{key:name}))),
   groups.length>0&&fold('Suggested pairs ('+groups.length+')',sub('Check both lines. Grouping changes only this review. Select and confirm the grouped entries before saving.'),...groups.map(g=>$('div',{className:'row20',key:g.a.id},
    $('b',null,g.label+' · '+usd(+g.a.amount)),...[g.a,g.b].map(x=>$('small',{key:x.id},'Row '+(z.rows.indexOf(x)+1)+' · '+x.date+' · '+x.note)),
    button('Group these rows',()=>this.setState({rows:group67(z.rows,g),error:''}),'secondary')))),
   $('b',null,chosen.length+' of '+z.rows.length+' selected · '+flags.size+' possible duplicate'+(flags.size===1?'':'s')),
   flags.size>0&&$('small',null,'Matches within 7 days. Leave duplicates unchecked.'),
   flags.size>0&&!focus&&button('Review matches ('+flags.size+')',()=>this.setState({focus:[...flags.keys()]}),'secondary'),
   ...(z.docs||[]).map((d,i)=>$('div',{key:i},
    statementPanel69(this,d,i),d.notice&&$('small',{className:'warning'},d.notice),
    fold('File '+(i+1)+' · '+(d.name||'Compare with originals'),...d.texts.map((text,j)=>$('div',{key:j},
     d.files?.[j]&&$('details',null,$('summary',null,'View image '+(j+1)),$(Original20,{file:d.files[j]})),
     $('pre',null,(d.name&&d.texts.length>1?'Page '+(j+1)+' · ':'')+(text||'No text recognized'))))))),
   !focus&&button('Add another statement',()=>this.setState({review:false,source:'',invert:false,error:''}),'text'),
   (focus||attention.length>0&&attention.length<z.rows.length)&&button(focus?'Show all rows':'Needs review ('+attention.length+')',()=>this.setState({focus:focus?null:attention.map(r=>r.id)}),'secondary'),
   focus&&$('small',null,'Remove selected affects visible rows only. Hidden rows keep their selection.'),
   $('small',null,'Check signs, units, dates and amounts under Edit & classify. Enter conversions separately.'),
   !focus&&$('div',{className:'tools20'},button('Select ready rows',()=>this.setState({rows:z.rows.map(r=>({...r,checked:r.checked||(!flags.has(r.id)&&!flagged27(r))}))}),'text'),button('Clear selection',()=>this.setState({rows:z.rows.map(r=>({...r,checked:false,override:false}))}),'text')),
   !focus&&fold('Batch classify',sub('Applies only to selected rows of the same type without recognition warnings. Edit direction individually.'),...this.fields(z.batch,p=>this.setState({batch:{...z.batch,...p}})),button('Apply to '+chosen.filter(r=>r.kind===z.batch.kind&&!flagged27(r)).length+' matching rows',()=>this.setState({rows:classify27(z.rows,z.batch),error:''}),'secondary',{disabled:!chosen.some(r=>r.kind===z.batch.kind&&!flagged27(r))})),
   $('div',{className:'removeBar28'},
    button((focus?'Remove visible selected':'Remove selected')+' ('+selected.length+')',()=>this.removeDrafts28(selected),'text',{disabled:!selected.length}),
    last?button('Undo ('+last.length+')',()=>this.undoDrafts28(),'secondary',{title:'Restore last removed rows'}):$('small',null,'This import only')),
   !z.rows.length&&last&&$('small',{role:'status'},'All rows removed from this review. Undo to restore them.'),
   ...ordered.map(({r,i})=>{
    if(focus&&!focusRows.has(r.id))return null;
    const row=this.row(r,i,flags.get(r.id),flags.details.get(r.id));
    return !focus&&ready.has(r.id)&&r.checked?$('details',{key:r.id,className:'ready80'},$('summary',null,'✓ '+r.note+' · '+usd(+r.amount)),row):row;
   }),button('Add missing row',manual,'text'),button('Start over',()=>{if(!z.rows.length||confirm('Discard current rows?'))start()},'text')];
  const final=()=>{
   const rows=z.preview.summary,sum=t=>usd(money(z.preview.added.filter(x=>x.type===t).reduce((n,x)=>n+x.amount,0)));
   return [$('h3',null,'Review before saving'),v7Line('Incoming incl. refunds',sum('income')),v7Line('Expenses',sum('expense')),v7Line('Internal transfers',sum('transfer')),
    rows.some(x=>x.vault)&&$('small',null,'Lending shares will be estimated using the last recorded conversion rate.'),
    ...rows.map(x=>$('div',{key:x.id,className:'row20'},$('b',null,x.note),$('small',null,x.date+' · '+x.detail),v7Line(x.type,usd(x.amount)),x.lines?.map(([k,v])=>v7Line(k,v)),x.review27&&$('b',{className:'warning'},x.review27),x.warning&&$('small',{className:'negative'},x.warning+' · override'))),
    button('Back to edits',()=>this.setState({preview:null,error:''}),'secondary')];
  };
  return $('div',{className:'overlay'},$('section',{className:'modal scan20',role:'dialog','aria-modal':true,'aria-label':'Import screenshot, PDF or CSV'},
   $('div',{className:'modal-head'},$('h2',null,'Import screenshot, PDF or CSV'),button('✕',close,'text',{'aria-label':'Close activity import',disabled:app.saving})),
   $('div',{className:'stack',key:z.preview?'final':z.review?'review':'setup'},z.busy?$('p',{role:'status'},z.status||'Saving…'):z.preview?final():z.review?review():setup,
   z.error&&$('p',{role:'alert',className:'negative'},z.error),
   !z.busy&&z.review&&button(z.preview?'Confirm import ('+chosen.length+')':'Review selected ('+chosen.length+')',z.preview?()=>this.commit():preview,'primary',{disabled:!chosen.length}))));
 }
}
class Original20 extends R.Component{
 componentDidMount(){
  this.box=this.canvas.parentElement;
  this.box.ontoggle=()=>{if(this.box.open)this.draw();else if(this.canvas)this.canvas.width=0}
 }
 componentWillUnmount(){this.box.ontoggle=null}
 async draw(){
  try{const b=await createImageBitmap(this.props.file),c=this.canvas;if(c&&this.box.open){const scale=Math.min(1,1500/b.width,3600/b.height);c.width=b.width*scale;c.height=b.height*scale;c.getContext('2d').drawImage(b,0,0,c.width,c.height)}b.close()}catch{}
 }
 render(){return $('canvas',{ref:c=>this.canvas=c,style:{width:'100%'}})}
}

// Household and account capabilities. These are optional for pre-V40 records.
const owned40=name=>typeof name==='string'&&!!name.trim()&&name!=='Unassigned';
function members40(s){
 const list=[...(s.household40?.members||[])];
 for(const a of s.accounts)if(owned40(accountOwner(a))&&!list.some(m=>m.name===accountOwner(a)))list.push({id:a.ownerId40||'existing:'+a.id,name:accountOwner(a)});
 return list;
}
function starter40(simple){
 const Expense=simple?{Home:['Rent','Utilities'],Food:['Groceries','Dining'],Other:['General']}:{Home:['Rent','Utilities','Household'],Food:['Groceries','Dining'],Transportation:['Transit','Fuel','Maintenance'],Health:['Medical','Dental','Insurance'],Travel:['Flights','Accommodation','Other'],Shopping:['Personal','Clothing'],Entertainment:['Subscriptions','Dining out'],'Financial fees':['Fees'],Other:['General']};
 const Income={Employment:['Salary','Other'],Investments:['Interest','Dividends','Lending','Staking','Promotional rewards'],Other:['General']};
 const H={Income,Expense,'Other Movement':{'Internal Transfer':['Between Accounts','External Money'],Investments:['Buy','Sell'],Reimbursements:Object.keys(Expense),Reconciling:['Reconciliation Adjustment'],Loans:['Money Lent','Money Borrowed','Repayment Received','Repayment Made','Repayment Reversal']}};
 return {schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:Income,expense:Expense},records:[],v7_0_reorganization:{starter40:true}};
}
function household40(s,f){
 const old=members40(s),members=old.map((m,i)=>({...m,name:(f['person'+i]??m.name).trim()}));
 for(const name of [f.person,f.mode==='shared'?f.partner:''])if(name?.trim())members.push({id:id(),name:name.trim()});
 if(!members.length||members.some(m=>!owned40(m.name)||m.name.length>60||/^(unassigned|all owners|__proto__|constructor|prototype)$/i.test(m.name))||new Set(members.map(m=>m.name.toLowerCase())).size!==members.length)throw Error('Enter distinct names of up to 60 characters.');
 if(f.mode==='shared'&&!members.some(m=>m.name.toLowerCase()==='joint'))members.push({id:id(),name:'Joint'});
 const map=new Map(old.map((m,i)=>[m.name,members[i]])),accounts=s.accounts.map(a=>{const m=map.get(accountOwner(a));return m?{...a,owner:m.name,ownerId40:m.id}:a});
 const h={members,mode:f.mode||'individual',currency:'USD',simple:f.interface==='simple'};
 const meta=s.classificationMetadata;
 const next={...s,accounts,household40:h};
 if(meta?.records)next.classificationMetadata={...meta,records:meta.records.map(r=>map.has(r.account_owner)?{...r,account_owner:map.get(r.account_owner).name}:r)};
 if(!meta&&!s.accounts.length&&!s.transactions.length)next.classificationMetadata=starter40(f.categories==='simple');
 validate(next);return next;
}
const presets40={
 'Standard bank':['Checking','cash'],'Savings':['HYSA','cash','interest'],'Brokerage':['Brokerage','cash','market'],'Crypto exchange':['Crypto','cash','market','staking','lending'],'Coinbase':['Crypto','cash','market','staking','lending'],'Retirement':['IRA','market'],'Lending platform':['Other','cash','lending'],'Custom':['Other','cash']
};
function features40(a){
 const inv=quoteStockTypes.has(a.type)||a.type==='Crypto';
 return a.features40||{cash:!debt(a.type)&&!['Real estate','Vehicle'].includes(a.type),market:inv,staking:a.type==='Crypto',lending:!!a.products40?.length,interest:['HYSA','Savings','CD','Checking'].includes(a.type)};
}
function choices40(a){
 return $('details',{className:'collapse features40'},$('summary',null,'Account features'),$('div',{className:'stack'},
 field('Apply preset','preset40',{required:false,options:[{value:'',label:'Use account type'},...Object.keys(presets40)],onChange:e=>{
 const form=e.target.form,p=presets40[e.target.value];if(!p)return;
 if(form.elements.type)form.elements.type.value=p[0];
 for(const k of ['cash','market','staking','lending','interest'])form.elements['cap'+k].value=p.includes(k)?'on':'off';
 }}),...Object.entries({cash:'Cash balance',market:'Market investments',lending:'Lending',staking:'Staking',interest:'Earns interest'}).map(([k,label])=>field(label,'cap'+k,{value:a.features40?(a.features40[k]?'on':'off'):'auto',options:[{value:'auto',label:'Use account type'},{value:'on',label:'Enabled'},{value:'off',label:'Disabled'}]})),
 sub('Spending eligibility is separate. A restricted account still contributes to net worth.')));
}
function configure40(s,a,f){
 const m=members40(s).find(x=>x.name===a.owner),out={...a,...(m?{ownerId40:m.id}:{ownerId40:undefined})};
 if(!f.capcash)return out;
 const features={...features40({...a,features40:null})};
 for(const k of Object.keys(features))if(['on','off'].includes(f['cap'+k]))features[k]=f['cap'+k]==='on';
 if((features.lending||features.market||features.staking)&&(debt(a.type)||loanAccount(a)))throw Error('Choose an asset account for investment features.');
 if(!features.lending&&a.products40?.length)throw Error('Keep lending enabled while products are linked.');
 if(features.staking&&!features.market)throw Error('Staking needs investment holdings.');
 if(features.lending&&!features.cash)throw Error('Enable settlement cash for lending.');
 if(!features.market&&s.transactions.some(t=>t.account===a.id&&trade(t.type)&&!isYield40(t.symbol)))throw Error('Keep market investments enabled for this account’s history.');
 return {...out,features40:features};
}
function simple40(s){return !!s.household40?.simple&&!portfolioAccounts(s).length}
function setup40(app){
 const s=app.state.data,people=members40(s),first=!s.accounts.length&&!s.household40,mode=s.household40?.mode||(people.length>1?'shared':'individual');
 return $('form',{className:'stack',onSubmit:async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));try{
 const next=household40(s,f);await app.save(next);app.setState({householdOwner:'',modal:null});if(!s.accounts.length)app.open('accounts');else app.notify('Household saved.');
 }catch(err){app.notify(err.message)}}},
 sub(first?'Set up your private USD ledger. You can add another member later.':'Renaming a member keeps their account links. Joint accounts count once.'),
 field('Workspace','mode',{value:mode,onChange:e=>{const slot=e.target.form.querySelector('[data-partner]');if(slot)slot.hidden=e.target.value!=='shared'},options:[{value:'individual',label:'Individual'},{value:'shared',label:'Household • include Joint'}]}),
 ...people.map((m,i)=>field('Member '+(i+1),'person'+i,{value:m.name,maxLength:60})),
 field(people.length?'Add member (optional)':'Your name','person',{required:!people.length,maxLength:60}),
 !people.length&&$('div',{'data-partner':true,hidden:mode!=='shared'},field('Second member (optional)','partner',{required:false,maxLength:60})),
 first&&field('Starter categories','categories',{options:[{value:'standard',label:'Everyday categories'},{value:'simple',label:'Essentials only'}]}),
 field('Navigation','interface',{value:s.household40?.simple===false?'full':'simple',options:[{value:'simple',label:'Show relevant tools'},{value:'full',label:'Show all tools'}]}),
 $('button',{className:'btn primary',type:'submit'},first?'Continue to first account':'Save household'));
}
function dialog40(app,title,body){
 return $('div',{className:'overlay'},$('section',{className:'modal form40',role:'dialog','aria-modal':true,'aria-label':title},$('div',{className:'modal-head'},$('h2',null,title),button('✕',()=>app.close(),'text',{'aria-label':'Close dialog'})),body));
}
function start40(app){
 const s=app.state.data;
 return card('Welcome to AXIS','Private • USD',!s.household40?button('Set up household',()=>app.open('house40'),'primary'):button('Add your first account',()=>app.open('accounts'),'primary'),
 sub('Choose an account type or preset, enter its opening balance, then check it against your statement.'),button('Import existing records',()=>app.go('exchangePage'),'secondary'),button('Vault & backups',()=>app.go('backupTools'),'text'));
}
// New lending positions use unique ledger symbols and ordinary priced units.
// Preserve the original posting IDs and the dedicated historical USDC reader.
const productSymbol40=x=>typeof x==='string'&&/^AXL[0-9A-Z]{16}$/.test(x);
const isYield40=x=>x===lendingSymbol||productSymbol40(x);
function products40(...args){return domains.lending.products40(...args)}
function validate40(...args){return domains.lending.validate40(...args)}
function addProduct40(...args){return domains.lending.addProduct40(...args)}
function balance40(...args){return domains.lending.balance40(...args)}
function post40(...args){return domains.lending.post40(...args)}
function form40(app,s,action,label,content){
 return $('form',{className:'stack',onSubmit:async e=>{
  e.preventDefault();if(app.saving)return;
  try{
   if(app.state.data!==s)throw Error('Records changed. Reopen this form.');
   const f=Object.fromEntries(new FormData(e.currentTarget)),next=action(f);
   if(f.op&&!confirm(label+' · '+usd(+f.amount)+' · '+f.date+'? This only records the activity in AXIS.'))return;
   await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.close();app.notify('Saved. Undo available.');
  }catch(err){app.notify(err.message)}
 }},content,$('div',{className:'form-actions'},button('Cancel',()=>app.close()),$('button',{className:'btn primary',type:'submit'},label)));
}
function rewardModes40(...args){return domains.lending.rewardModes40(...args)}
function productEditor40(app,m){
 const s=app.state.data,a=s.accounts.find(x=>x.id===m.account),p=a.products40?.find(v=>v.id===m.pid);
 return dialog40(app,p?'Edit lending product':'Add lending product',form40(app,s,f=>addProduct40(s,a.id,f,m.pid),p?'Save product':'Add product',[
 sub(a.name+' · Settlement in this account’s cash · USD'),
 field('Product name','product',{value:p?.name,placeholder:'USDC lending',maxLength:60}),
 field('Provider','provider',{value:p?.provider||a.institution||a.name,maxLength:60}),
 p?pair('Underlying asset',p.asset):field('Underlying asset','asset',{value:'USD',maxLength:20}),
 p?pair('Valuation',p.method):field('Valuation','method',{options:[{value:'balance',label:'Balance • statement total in USD'},{value:'shares',label:'Vault shares • USD per share'},{value:'token',label:'Tokens • USD per token'}]}),
 field('Default reward method','receive',{value:p?.receive==='reinvest'?'asset':p?.receive,options:rewardModes40(a)}),
 field('Withdrawals','access',{value:p?.access,options:[{value:'unknown',label:'Unknown'},{value:'available',label:'On demand'},{value:'locked',label:'Locked or delayed'}]}),
 field('Advertised APY (%)','apy',{value:p?.apy,type:'number',min:0,step:'any',required:false}),
 sub('Only on-demand products enter potential liquidity. No lending counts as spendable cash.')]));
}
function entry40(app,m){
 const s=app.state.data,p=products40(s).find(x=>x.id===m.pid),op=m.op,mark=op==='mark';
 if(!p)return null;
 const title={lend:'Lend',withdraw:'Withdraw',mark:'Update value'}[op];
 return dialog40(app,m.draft?'Repeat '+title.toLowerCase():title,form40(app,s,f=>post40(s,p.id,f),({lend:'Record deposit',withdraw:'Record withdrawal',mark:'Save valuation'})[op],[
 sub(p.account.name+' · '+p.name+' · '+p.asset),$('input',{type:'hidden',name:'op',value:op}),
 field('Posting date','date',{type:'date',value:iso(),max:iso()}),
 field(mark?(p.method==='balance'?'Total balance ($)':p.method==='shares'?'USD per share':'USD per token'):'Amount ($)','amount',{type:'number',value:m.draft?.amount??'',min:mark&&p.method!=='balance'?'0.000000000001':.01,step:mark&&p.method!=='balance'?'any':.01}),
 !mark&&p.method!=='balance'&&field(p.method==='shares'?'Vault shares':'Token quantity','units',{type:'number',step:'any',min:0}),
 field('Note','note',{required:false,value:m.draft?.note||''}),
 sub(mark?'Updates the valuation only. Use Register reward for separately paid income.':'This transfers value between this account’s cash and lending. No funds move outside AXIS.')]));
}
function productPanel40(app,p){
 const s=app.state.data,q=balance40(s,p),act=(op,title)=>button(title,()=>app.setState({modal:{kind:'post40',pid:p.id,op}}),'secondary');
 return $('section',{className:'card product40',key:p.id},$('h3',null,p.name),sub([...new Set([p.account.name,p.provider,p.asset])].join(' · ')),big181('Recorded value',usd(q.value),q.last?'Last valuation '+date341(q.last):'Awaiting first deposit'),
 pair('Net deposits',usd(q.net)),pair('Value change',v6Sign(q.change)),pair('Rewards received',usd(q.rewards)),pair('Total growth',v6Sign(q.total)),
 fold('Product details',pair('Access',({available:'On demand',locked:'Locked or delayed',unknown:'Unknown'})[p.access]),pair('Valuation method',p.method),p.method!=='balance'&&pair('Units',String(q.units)),p.apy!=null&&pair('Advertised APY',pct(p.apy)),sub('Growth includes valuation changes and separate rewards. Advertised APY is informational.'),!p.account.closed&&!p.account.archived&&button('Edit product',()=>app.setState({modal:{kind:'product40',account:p.parent,pid:p.id}}),'text')),
 !p.account.closed&&!p.account.archived&&$('div',{className:'controls295'},act('lend','Lend'),q.value>0&&act('withdraw','Withdraw'),act('reward','Register reward'),q.units>0&&act('mark','Update value')));
}
function breakdown40(s,a,l){
 if(!a.products40?.length)return null;
 const lending=money(products40(s).filter(p=>p.parent===a.id).reduce((sum,p)=>sum+balance40(s,p).value,0));
 const market=money(l.holdings.filter(h=>h.account===a.id&&!isYield40(h.symbol)).reduce((sum,h)=>sum+h.value,0));
 return $('div',null,(features40(a).market||market!==0)&&pair('Market investments',usd(market)),pair('Lending',usd(lending)),
 sub(planningAccounts34(s).some(v=>v.id===a.id)?'Only cash enters the spending forecast.':'This balance is outside the spending forecast.'));
}

function shortcuts40(editor,app,h){
 const set=(category,subcategory)=>editor.setState({category,subcategory,direction:category==='Internal Transfer'?'transfer':'expense',detail:'',funding:'',purchaseLink:'',tradeSymbol:'',to:''});
 const list=h['Other Movement']||{};
 return [list['Internal Transfer']?.includes('Between Accounts')&&button('Transfer',()=>set('Internal Transfer','Between Accounts'),'text'),
 app.state.data.accounts.some(a=>!a.archived&&!a.closed&&features40(a).market&&(!editor.state.account||posting331(app.state.data,editor.state.account,'investment')===a.id))&&['Buy','Sell'].map(v=>list.Investments?.includes(v)&&button(v,()=>set('Investments',v),'text')),
 products40(app.state.data).length>0&&button('Lending',()=>app.open('catalog40'),'text'),
 list.Loans&&button('Loan payment',()=>app.setState({modal:{kind:'v89Loan',operation:'repay',bank:editor.state.account}}),'text'),
 list['Internal Transfer']?.includes('Between Accounts')&&button('Credit Builder',()=>app.setState({modal:{kind:'v89Loan',operation:'builder',bank:editor.state.account}}),'text')];
}
function catalogBody40(app,reward=false){
 const s=app.state.data,ps=products40(s).filter(p=>!p.account.archived&&!p.account.closed&&v6OwnerMatch(p.account,app.state));
 return $('div',{className:'stack'},...ps.map(p=>reward?button(p.account.name+' · '+p.name,()=>app.setState({modal:{kind:'post40',op:'reward',pid:p.id}}),'secondary'):productPanel40(app,p)),
 !ps.length&&sub('Add a product to track deposits, valuations and rewards separately from market holdings.'),
 fold('Add lending product',...grouped29(s).filter(a=>!loanAccount(a)&&!a.archived&&!a.closed&&!debt(a.type)&&owned40(accountOwner(a))&&v6OwnerMatch(a,app.state)).map(a=>button(a.name,()=>app.setState({modal:{kind:'product40',account:a.id}}),'secondary'))));
}
function catalog40(app,m){return dialog40(app,m.reward?'Choose a product':'Lending products',catalogBody40(app,m.reward))}
function productReview40(app,t){
 const s=app.state.data,p=products40(s).find(x=>x.id===t.product40),editable=t.linkedEventId&&draft412(s,t.linkedEventId);
 return dialog40(app,'Lending record',deck(pair('Product',p.name),pair('Date',date341(t.date)),pair('Amount',usd(t.amount)),!editable&&sub('To correct this record, remove the complete event and enter the replacement from the product.'),
 editable&&button('Edit earnings',()=>app.setState({modal:{kind:'earnings106',event:t.linkedEventId}}),'secondary'),
 button('Remove event',async()=>{if(!confirm('Remove this complete lending event including any linked acquisition?'))return;
 try{const rows=t.linkedEventId?v106EventRows(s,t.linkedEventId):[t],next=deleteTransactionRecords(s,rows.map(x=>x.id));await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.close();app.notify('Removed. Undo available.')}catch(err){app.notify(err.message)}},'danger')));
}
function exposures40(app,s,z,account=''){
 const l=ledger(s,iso()),providers=new Map(),institutions=new Map();
 const add=(m,k,v)=>{if(v>0)m.set(k,money((m.get(k)||0)+v))};
 const balances=totals29(s,lendingView(s,l)).balances;
 for(const a of axis13Scope(s,z,account))add(institutions,a.institution||a.name,balances[a.id]);
 for(const p of products40(s))if((!account||p.parent===account)&&v6OwnerMatch(p.account,z))add(providers,p.provider,balance40(s,p).value);
 for(const a of lendingAccounts(s))if((!account||a.parent===account)&&v6OwnerMatch(a,z))add(providers,'Coinbase · USDC Lending',lending19(s,a).value);
 const panel=(label,m,k)=>{const total=[...m.values()].reduce((a,b)=>a+b,0),list=[...m].sort((a,b)=>b[1]-a[1]);return total>0&&strategyTool41(app,k,label,list[0][0]+' · '+pct(list[0][1]/total*100),()=>deck(...list.map(([name,v])=>pair(name,usd(v)+' · '+pct(v/total*100))),sub(k==='institutions'?'Share of positive investment balances. Accounts without an institution use their own name.':'Share of recorded lending by provider.')))};
 return [panel('Institution exposure',institutions,'institutions'),panel('Lending exposure',providers,'providers')];
}

// Period reports share one scope, flow classification and valuation engine across screens.
const periods41=[['1','1D'],['7','7D'],['30','30D'],['90','90D'],['year','YTD'],['365','1Y'],['all','All']];
const label41=k=>({custom:'Custom',calendar:'Calendar'})[k]||periods41.find(([key])=>key===k)?.[1]||'YTD';
function selected41(z){
 let key=z.period41;
 if(!key)try{key=localStorage.getItem('axis-period-41')}catch{}
 return periods41.some(([k])=>k===key)?key:v111Pref('period')==='lifetime'?'all':'year';
}
// Investment reporting shares the same inclusive range across tabs. A saved
// rolling window stays relative to today. Calendar dates are session-only.
function validWindow65(...args){return domains.returns.validWindow65(...args)}
function window65(...args){return domains.returns.window65(...args)}
function report65(...args){return domains.returns.report65(...args)}
function periodBar41(app,w,tab){
 const z=app.state,calendar=z.intelWindow65,today=iso(),r=analysisDates26({...z,intelPeriod:calendar||'year'});
 const change=patch=>app.setState({incomePick182:'',...patch});
 const dateField=(label,key,value)=>input18(label,value,v=>change({[key]:v}),{type:'date',min:'1900-01-01',max:today});
 const from=z.intelStart65??w.from,to=z.intelEnd65??w.to;
 const valid=validWindow65(from,to,today);
 const custom=z.intelEdit65??(calendar==='custom');
 return $('div',{className:'time41 range65'},
  tabs181('Performance period',periods41,w.k,period41=>{
   try{localStorage.setItem('axis-period-41',period41)}catch{}
   change({period41,intelWindow65:'',intelPeriod:period41,intelEdit65:false});
  }),
  fold(calendar?'Dates · '+w.label:'Dates',
   tabs181(tab==='income'?'Income period':'Growth period',[['month','Month'],['quarter','Quarter'],['year','Year'],['custom','Custom']],custom?'custom':calendar,v=>{
    if(v==='custom')change({intelEdit65:true,intelStart65:w.from,intelEnd65:w.to});
    else change({intelWindow65:v,intelPeriod:v,intelEdit65:false});
   }),
   custom?deck($('div',{className:'dates65'},dateField('From','intelStart65',from),dateField('To','intelEnd65',to)),
    !valid&&sub('Choose dates in order through today, spanning at most 100 years.'),
    button('Apply dates',()=>change({intelWindow65:'custom',intelFrom65:from,intelTo65:to,intelPeriod:'custom'}),'secondary',{disabled:!valid})):
   calendar==='month'?input20('Analysis month','month',r.from.slice(0,7),v=>change({analysisMonth26:v}),{max:today.slice(0,7)}):
   calendar?$('div',{className:'dates65'},
    pick18(tab==='income'?'Income year':'Performance year',r.year,r.years.map(y=>[y,y]),v=>change({incomeYear182:v,quarter182:null})),
    calendar==='quarter'&&pick18('Quarter',String(r.q),Array.from({length:r.maxQ},(_,i)=>[String(i+1),'Q'+(i+1)]),v=>change({quarter182:v}))):
    sub('Select a calendar period or enter your own dates.')));
}

function result41(...args){return domains.returns.result41(...args)}
function timeline41(...args){return domains.returns.timeline41(...args)}
function trend41(s,r,balance=false){
 if(!balance&&r.gain==null)return sub('More prices are needed for a complete growth chart.');
 const h=timeline41(s,r),d=h.dates;
 return h.missing?sub('Incomplete valuation history.'):chart(balance?h.balances:h.gains,[d[0],d[Math.floor(d.length/2)],d.at(-1)],d);
}
function quality41(...args){return domains.returns.quality41(...args)}
function amount41(...args){return domains.returns.amount41(...args)}
function breakdown41(s,r){
 if(r.gain==null)return sub(quality41(r));
 const income=axis44Income(s,scope29(s,r.accounts),r.from,r.to);
 const lending=r.accounts.some(a=>a.products40?.length||groups29(s).some(g=>g.a.id===a.id&&g.v));
 const market=lending&&!r.trading?result41(s,r.accounts,r.k,r.to,true):null;
 const net=money(r.gain-r.earnings.income+r.earnings.fees);
 const trading=market&&!market.invalid?market.profit:net;
 const labels={dividend:'Dividends',staking:'Staking',interest:'Interest',lending:'Lending rewards',unclassified:'Other income'};
 const row=(label,v)=>pair(label,v6Sign(v),color181(v));
 return deck((trading!==0||r.trading)&&row('Market gains after trading fees',trading),
  market&&!market.invalid&&row('Lending value change',money(net-trading)),
  !r.trading&&Object.entries(income.byKind).map(([kind,v])=>row(labels[kind]||kind,v)),
  !r.trading&&income.total!==r.earnings.income&&row('Other credited income',money(r.earnings.income-income.total)),
  r.earnings.fees>0&&row('Account fees',-r.earnings.fees),
  row(r.trading?'Trading gain / loss':'Net growth',r.gain),
  sub(date341(r.from)+' – '+date341(r.to)+' · Returns use time-weighted estimates adjusted for cash flows.'));
}
function accountMetrics41(...args){return screenModules.accounts.helpers.accountMetrics41.apply(this,args)}
function accountHistory41(...args){return screenModules.accounts.helpers.accountHistory41.apply(this,args)}
function scopeBar41(app,account){
 return $('div',{className:'scope41'},scope181(app,account));
}
function prices65(...args){return screenModules.prices.helpers.prices65.apply(this,args)}
function allocation65(...args){return screenModules.holdings.helpers.allocation65.apply(this,args)}


function comparison65(...args){return domains.returns.comparison65(...args)}
function matched65(...args){return domains.returns.matched65(...args)}


function breakdown65(s,r){
 if(r.gain==null)return sub(quality41(r));
 const scoped=scope29(s,r.accounts),ids=new Set(scoped.map(a=>a.id));
 const values=snap=>{
  const l=lendingView(s,ledger(s,snap.date));
  let realized=0;
  for(const [key,v] of Object.entries(l.realizedByPosition||{})){
   const [id,symbol]=JSON.parse(key);
   if(ids.has(id)&&!isYield40(symbol)&&(!r.symbol||symbol===r.symbol))realized+=v;
  }
  const unrealized=snap.holdings.filter(h=>!isYield40(h.symbol)).reduce((v,h)=>v+h.value-h.basis,0);
  return {realized,unrealized};
 };
 const a=values(r.snapshots[0]),b=values(r.snapshots.at(-1)),byKind={};
 if(r.symbol){for(const p of r.payouts)byKind[p.kind]=money((byKind[p.kind]||0)+p.row.amount)}
 else if(!r.trading)Object.assign(byKind,axis44Income(s,scoped,r.from,r.to).byKind);
 const fees=r.symbol||r.trading?0:r.earnings.fees;
 const rows=[['Realized trading gain',money(b.realized-a.realized)],['Change in unrealized gain',money(b.unrealized-a.unrealized)]];
 if(!r.trading){
  const names={dividend:'Dividends',staking:'Staking',lending:'Lending rewards',interest:'Interest',unclassified:'Other earnings'};
  for(const [k,v] of Object.entries(byKind))rows.push([names[k]||k,v]);
  if(!r.symbol){
   const market=result41(s,r.accounts,r.k,r.to,true,['calendar','custom'].includes(r.k)?r.from:'');
   if(!market.invalid){
    const lending=money(r.gain-r.earnings.income+fees-market.profit);
    if(lending)rows.push(['Lending value change',lending]);
   }
   rows.push(['Account fees',-fees]);
  }
 }
 const residual=money(r.gain-rows.reduce((n,x)=>n+x[1],0));
 if(residual)rows.push(['Transfers and other adjustments',residual]);
 rows.push([r.trading?'Trading gain / loss':'Net growth',r.gain]);
 return deck(...rows.map(([label,value])=>pair(label,v6Sign(value),color181(value))),
  info79('About fees and transfers',sub('Trade fees are included. Transfers can change cost basis.')));
}


function performance65(...args){return screenModules.performance.helpers.performance65.apply(this,args)}


function productYield41(...args){return domains.returns.productYield41(...args)}
function section41(...args){return screenModules.holdings.helpers.section41.apply(this,args)}
function strategyTool41(...args){return screenModules.performance.helpers.strategyTool41.apply(this,args)}



function history68(...args){return domains.entry.history68(...args)}
function quick68(...args){return screenModules.entry.helpers.quick68.apply(this,args)}
function near68(...args){return domains.entry.near68(...args)}

const trade69=k=>k==='buy'||k==='sell';
function postTrade69(...args){return domains.entry.postTrade69(...args)}
function statementPanel69(...args){return screenModules.imports.helpers.statementPanel69.apply(this,args)}
const headers69=['Date','Description','Amount','Debit','Credit','Transaction Type','Symbol','Quantity','Fees','Currency','Status','Category','Subcategory'];
function csvTable69(...args){return screenModules.imports.helpers.csvTable69.apply(this,args)}
function mapping69(...args){return screenModules.imports.helpers.mapping69.apply(this,args)}
function contributions70(s,accounts,today=iso()){
 const ids=new Set(scope29(s,accounts).map(a=>a.id));
 const months=new Map(Array.from({length:12},(_,i)=>[axis111MonthShift(today.slice(0,7),i-11),{inflow:0,outflow:0,purchases:0}]));
 function add(date,k,n){const m=date<=today&&months.get(date.slice(0,7));if(m)m[k]=money(m[k]+n)}
 for(const t of s.transactions){
  if(t.linkedEventId||t.product40||t.date>today)continue;
  if(t.type==='buy'&&ids.has(t.account)&&!isYield40(t.symbol))add(t.date,'purchases',t.amount+(t.fee||0));
  if(t.type!=='transfer'||ids.has(t.account)===ids.has(t.to))continue;
  if(ids.has(t.to))add(receiptDate(t),'inflow',t.amount);else add(t.date,'outflow',t.amount);
 }
 return [...months].reverse();
}
function sourceTools70(app,scope){
 if(scope.source==='savings')return null;
 const a=axis13Scope(app.state.data,app.state,scope.account);
 if(!a.length)return null;
 return deck(lazy18('Last 12 months',()=>deck(info79('What counts',sub('Excludes linked payouts and reinvestments.')),
   ...contributions70(app.state.data,a).map(([date,x])=>v6Row(date,'In '+usd(x.inflow)+' · Out '+usd(x.outflow)+' · Buys '+usd(x.purchases),v6Sign(x.inflow-x.outflow),()=>app.go('transactions',{...activityDefaults,activityAccount:scope.account,activityView:'list',activityYear:date.slice(0,4),activityMonth:date.slice(5,7)}))))));
}
function panel70(app,scope){
 const s=app.state.data,o=derived341(s,['income-outlook87',v6Owner(app.state),scope.source,scope.account],()=>outlook70(s,scope)),label=r=>r.symbol+' · '+r.account;
 const rows=o.upcoming.map(r=>pair(date341(r.date)+' · '+label(r),usd(r.amount)));
 return deck(pair('Next 365 days · estimated',usd(o.annual)),
  info79('How estimates work',sub('Gross dividends and staking from active holdings with at least three regular payments. Uses the median of up to four recent payouts.')),
  fold('Expected payments · next 100 days',...rows,!rows.length&&sub('No regular payout pattern found in this window.')),
  fold('Expected vs received',sub('Last payment compared with the prior pattern.'),...o.comparison.map(r=>pair(label(r)+' · '+r.expectedDate+' → '+r.date,usd(r.expected)+' → '+usd(r.amount))),!o.comparison.length&&sub('Four payment dates needed.')),
  fold('Possible missing payments · '+o.missed.length,...o.missed.map(r=>v6Row(label(r),r.date+' · estimated '+usd(r.amount),'Review',()=>app.go('transactions',{...activityDefaults,activityView:'list',activityAccount:r.sourceId,activityYear:r.date.slice(0,4),activityMonth:r.date.slice(5,7)})))),
  fold('Staking · last 90 days',...o.yields.map(r=>pair(label(r),usd(r.paid)+' · '+(r.rate==null?'—':pct(r.rate)+' est. APY'))),
   sub('Estimated annual yield compounds the daily reward rate on the full recorded token balance. Unstaked units and stale prices affect this estimate.')));
}

function issues71(...args){return domains.review.issues71(...args)}
function panel71(app){
 const z=app.state,s=z.data,groups=derived341(s,['quality71',v6Owner(z)],()=>issues71(s,z));
 return deck(sub(groups.size?'Possible issues only. Review before making changes.':'No issues flagged by these checks.'),
 ...[...groups].map(([name,rows])=>lazy18(name+' · '+rows.length,()=>deck(...rows.slice().reverse().map(r=>v6Row(r.name,r.detail,'Review',()=>{
  if(r.t)return app.setState({modal:{kind:'transactionDetail',item:r.t}});
  if(r.prices)return app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:r.account});
  app.go('transactions',{...activityDefaults,activityView:'list',activityAccount:r.account});
 }))))));
}

function patterns72(...args){return domains.review.patterns72(...args)}


function dailyPanel73(app,p){
 const z=app.state,s=z.data,accounts=p.eligible.filter(a=>!p.account||a.id===p.account);
 return deck(sub(p.estimates?'Preview includes estimates.':'Recorded cash and saved schedules.'),
  ...accounts.map(a=>{
   const base=p.account?p:axis14Projection(s,{...z,cashflowAccount:a.id},p.points[0].date);
   const q=!p.account&&p.estimates?preview83(s,z,base,p.estimates):base;
   const rows=daily73(q),line=r=>$('div',{className:'v7-note',key:r.date},
    pair(r.date+(r.opening?' · Today':''),usd(r.value),r.value<0?'negative':''),
    ...r.events.map(e=>pair(e.name+(e.estimate?' · estimated':''),v6Sign(e.delta))));
   const title=a.name+' · '+usd(q.end)+(q.firstShortfall?' · Shortfall '+q.firstShortfall:'');
   return lazy18(title,()=>deck(pair('Lowest · '+q.lowDate,usd(q.low),q.low<0?'negative':''),
    q.firstShortfall&&$('b',{className:'negative'},'First negative balance · '+q.firstShortfall),
    q.invalid.length>0&&sub('Some schedules need review and may be missing here.'),
    ...rows.filter(r=>r.opening||r.closing||r.events.length).map(line),
    lazy18('Every day · '+p.horizon+' days',()=>deck(...rows.slice(1).map(line)))));
  }));
}

// Wire domain modules once, after all application adapters are available.
const {isDistribution65,incomeRows57,payouts57,assetResult57,payout67,incomeRecords182:buildIncome87}=
 (window.AxisEarnings||require('./earnings.js'))({money,usd,iso,derived341,v102Context,axis20Ordered,v102Effective,validPostingDate,destinations67,posting331,axis80Format,v6OwnerMatch,axis44Income,v90Hierarchy,v90Activity,catName,sources182,receipt19});
const {axis163DailyPct,axis163SortAssets,assetBook65,assetReport65,positionSnapshot65,distributionFlows65,performancePath65,risk65}=
 (window.AxisPerformance||require('./performance.js'))({money,metric18,scope29,derived341,isYield40,axis20Ordered,posKey,axis13Observation,incomeRows57,isDistribution65,axis44Income,dayShift,investmentSnapshots341});
const {earningsIntent77,earningPhrase75,entryParts75,phrase68}=
 (window.AxisEntry||require('./entry.js'))({iso,usd,norm20,date20,validPostingDate,earningKinds40,sources412,assets412,source412,destinations67,earning67,clearMove67,clearCosts67,active54,loanAccount,v6OwnerMatch,posting331,history68,merchant26,category67,options20});
const {ended78,preview83,expected74,median70,cadence70,outlook70,daily73}=
 (window.AxisForecasts||require('./forecasts.js'))({iso,dayShift,days21,money,ledger,isYield40,axis96LedgerSeries,norm20,liquidity341});
const {statement69,reconcile69,review69,inferTrade69}=
 (window.AxisImports||require('./imports.js'))({accounts20,norm20,money,earning67,trade69,options20,flagged27});
const {info79,Find80,searchable80,tabs181}=
 ui({R,$,button,sub});

const domains={
activity:require("../engine/activity.cjs")({A18,F6,accountOwner,accountPostingDate,activityDefaults,axis140ViewRevision,axis87Draft,axis87IsLending,axis87RouteTrade,breakdown,budgetCategoryMatch,catName,dateMatches,dayShift,displayAccounts,groupedCategoryMatch,groups29,incomeCategoryMatch,isClassifiedExpense,isPersonalLoanMovement,isRecovery,iso,loanIds,matchesDisplayAccount,money,months18,n,parentCount59,postingDays48,receiptDate,reviewed,trade,v102Context,v102Effective,v109ContextCache,v6Owner,v6Scope,v7Cached,v82Hierarchy,v82MetaIndex,v82Subcategory,v89AccountLabel,v89Category,v89LoanFilter,v89Subcategory,v90Activity,v90Hierarchy,v90Match,v91MovementValue}),
categories:require("../engine/categories.cjs")({F7,accountOwner,activityDefaults,axis63Missing,axis65MissingSub,axis87IsLending,breakdown,budgetCategoryMatch,budgetKey,categoryList,expenseGroups,groceryAliases,groceryName,incomeGroups,isClassifiedExpense,isRecovery,legacyCombined,lendingSymbol,loanAccount,loanIds,loanLabel,money,nonOperating,oldNames,recoveryTarget,refinedIncome,refundPrefix,retiredCategory,sourceCategory,v82MetaCache,v89IsLoan,v89QuickMatch,v92Enabled,validate}),
classification:require("../engine/classification.cjs")({axis50Color,axis63Missing,axis65MissingSub,breakdown,budgetKey,catName,categoryList,editable56,isRecovery,label56,loanIds,manageableCategory,money,nonOperating,normalizedBudgets,recoveryTarget,refundPrefix,retiredCategory,usd,v107Owner,v82MetaIndex,v89IsLoan,v90Activity,v90Hierarchy,v90Valid,validate}),
budget:require("../engine/budget.cjs")({axis12Rate,axis14Projection,axis14Scope,axis43GoalRows,axis48PeriodKey,axis48PeriodRange,axis50Color,axis80Memo,axis80Snapshot,axis92LendingLiquidity,breakdown,budgetKey,catName,categoryGroup,categoryList,dayShift,derived341,groceryAliases,groceryName,householdHealth32,isRecovery,iso,legacyCombined,liquidity341,money,nonOperating,overdue27,pace18,pct,rate341,recoveryTarget,v6Owner,v6OwnerMatch,v6Rows,v82Hierarchy,v82MetaIndex,v90Activity,v90Hierarchy,warningRatio34}),
reports:require("../engine/reports.cjs")({F7,accountOwner,axis111Tasks,axis121BudgetRange,axis140TaxKinds,axis63Missing,axis65MissingClassification,axis96Replay,breakdown,catName,dayShift,displayAccounts,downloadReport,isClassifiedExpense,isRecovery,isYield40,iso,ledger,loanIds,money,nonOperating,postingDays48,reportTotals47,reviewed,travel56,v102Context,v102Effective,v102Parent,v107EarningKind,v109ActivityAccountMatch,v6Owner,v6OwnerMatch,v6Rows,v6Scope,v7API,v7Cached,v82CategoryTotals,v82MetaIndex,v82Subcategory,v90Activity,v90Hierarchy,v90Valid,v92LendingSummary,validPostingDate}),
planning:require("../engine/planning.cjs")({axis111MonthShift,axis12Periods,axis13Flows,axis13Scope,axis13Snapshots,axis80Snapshot,breakdown,cashChoice27,coinbaseName31,date341,dayShift,derived341,ended78,groups29,incomeRecords182,iso,loanAccount,merchant26,money,outlook70,patterns72,v6Owner,v6OwnerMatch,v6Rows,v6Scope,v7Cached,v89Description,v92Enabled}),
accounts:require("../engine/accounts.cjs")({F6,accountHistoryCache,accountOwner,accountPostingDate,axis13Flows,axis13Range,axis13Snapshots,axis140ViewRevision,axis20Ordered,axis64IdentityFields,axis80Memo,axis96LedgerSeries,axis96Replay,cashChoice27,dayShift,daysAgo,debt,derived341,features40,incomeRows57,isDistribution65,iso,ledger,ledgerTotal,lendingSymbol,loanAccount,matchesDisplayAccount,members40,money,net,posKey,posting331,productSymbol40,products40,receipt19,savings191,trade,usd,v101AccountGrowth,v102LendingPrefix,v102Parent,v111Pref,v6Owner,v6OwnerMatch,v6Scope,v7Cached,v82MetaIndex,v92Enabled,validPostingDate,validate}),
investments:require("../engine/investments.cjs")({F6,accountInvestmentSummary,assetResult57,atomQuantity,axis101AssetColor,axis140ViewRevision,axis20Ordered,axis44Income,axis80Memo,axis80Snapshot,axis96LedgerSeries,balance40,cash33,catName,chronological,combinedBalances341,dayShift,derived341,displayAccounts,displayPrice,features40,groups29,isDailyQuote,isYield40,iso,ledger,lending19,lendingAccounts,lendingPerformanceRows,lendingSymbol,lendingView,money,payouts57,perfCache,portfolioAccounts,posKey,postingDays48,productSymbol40,products40,provisional29,quantityAtoms,quoteStockTypes,receiptDate,riskCache341,scope29,scopedTransit,trade,usd,v102Context,v102Effective,v102Parent,v105AccountGroups,v111QuoteInfo,v6Owner,v6OwnerMatch,v7Cached,v8PeriodComparison,v90Activity,v90Hierarchy,validPostingDate}),
returns:require("../engine/returns.cjs")({analysisDates26,assetBook65,assetReport65,axis111MonthShift,axis13Observation,axis13Pct,axis13Scope,axis13Snapshots,axis20Ordered,axis79ScopeId,axis96LedgerSeries,balance40,buildIncome87,catName,date341,dayShift,derived341,fmt181,grouped29,incomeTabs182,isYield40,iso,label41,market33,money,performancePath65,report41,scope29,selected41,trading27,v102Context,v102Effective,v107EarningKind,v6Owner,v6OwnerMatch,v6Sign,v90Activity,v90Hierarchy,validPostingDate,yield23}),
earnings:require("../engine/earnings.cjs")({accountOwner,active54,axis80Memo,axis81TargetAssets,debt,derived341,earning67,evidence19,groups29,isYield40,iso,ledger,lend183,lendingAccounts,lendingSymbol,loanAccount,money,owned40,payout67,post40,posting331,productSymbol40,products40,receiptDate,v102Kinds,v102Parent,v105AccountGroups,v106SourceGroups,v107EarningSub,v6OwnerMatch,v82MetaIndex,v90Activity,v90Hierarchy,v90Record,validPostingDate,validate}),
entry:require("../engine/entry.cjs")({accountOwner,active54,axis20Ordered,axis62EarningAssets,axis80Memo,axis87Draft,axis87IsLending,axis87Virtual,axis96LedgerSeries,bank54,builder54,builderAccount54,builderSavings54,closeAmount48,dayShift,days21,derived341,displayAccounts,draft412,earning67,groups29,history21,id,isYield40,iso,ledger,lendingSymbol,loanAccount,loanIds,loanMatches54,loanOps54,loanRoute54,merchant26,money,owned40,productSymbol40,products40,receiptDate,reviewed,source412,sources412,suggest20,trade,v105AccountGroups,v107EarningKind,v6Owner,v6OwnerMatch,v7Cached,v82Hierarchy,v82MetaIndex,v82RecordEdit,v90Activity,v90Hierarchy,v90Operation,v90Record,v90Valid,validPostingDate,validate}),
lending:require("../engine/lending.cjs")({F7,accountOwner,axis140FindTransaction,axis20Ordered,axis80Memo,axis87RoutePrefix,chronological,debt,derived341,evidence19,features40,id,isYield40,iso,ledger,lendingAccounts,lendingSymbol,loanAccount,money,owned40,portableExport,productSymbol40,provisional29,receipt19,v102Context,v102Effective,v102LendingPrefix,v107EarningSub,v82MetaIndex,v90Hierarchy,v90Record,v92Enabled,validPostingDate,validate,yield23}),
review:require("../engine/review.cjs")({F6,accountOwner,active54,axis121BudgetSummary,axis12Periods,axis12WealthParts,axis14Scope,axis20Ordered,axis30ReportConsistency,axis65MissingClassification,axis95TransferMatches,axis96LedgerSeries,cadence70,catName,combinedBalances341,dayShift,days21,debt,derived341,ended78,fingerprint,id,incomeRecords182,isRecovery,isYield40,iso,ledger,ledgerTotal,loanAccount,loanIds,median70,merchant26,merchant67,money,nonOperating,owned40,planningMap34,planningSchedules34,receiptDate,reviewed,scopedTransit,usd,v107RecordOptions,v111QuoteInfo,v6Owner,v6OwnerMatch,v6Rows,v6Scope,v7Cached,v82MetaIndex,v89Description,v90Activity,v90Hierarchy,v90LedgerCategory,v90Record,v90Same,v90Valid,v92Fingerprint,validPostingDate,validate}),
exchange:require("../services/exchange.cjs")({F7,accountOwner,applyRule,balanceCorrectionPreview,catName,categoryList,dateMatches,displayAccounts,exchangeFields,fingerprint,id,isRecovery,iso,labels,ledger,lendingSymbol,loanIds,money,net,nonOperating,portfolioAccounts,preview19,receipt19,reviewed,trade,types,v102Fields,v102Kinds,v102LendingPrefix,v102Meta,v102Parent,v102Strip,v106Meta,v107EarningKind,v82CheckMigration,v82Hierarchy,v82MetaIndex,v90Activity,v90Hierarchy,v90Migration,v90Record,v90Valid,validPostingDate,validate}),
quotes:require("../services/quotes.cjs")({axis13Observation,axis20Ordered,calls66,dailyQuoteId,iso,ledger,lendingSymbol,productSymbol40,provisional29,quoteCrypto,quoteStockTypes,quoteTime,v111QuoteCache,v92Enabled,validate}),
imports:require("../services/imports.cjs")({assets412,axis120CashAccount,axis140ViewRevision,axis87Draft,axis87SaveLending,axis87Virtual,axis95DescriptionSuggestion,categoryOptions,clearMove67,csvCells28,dayShift,days21,displayAccounts,earning67,earnings412,fingerprint,frequent67,groups29,id,inferTrade69,isRecovery,iso,ledger,loanIds,member295,money,norm20,payout67,postTrade69,posting331,receiptDate,reviewed,sources412,trade69,unposted48,usd,v106Migrate,v107RecordOptions,v89Description,v90Activity,v90Hierarchy,v90LedgerCategory,v90Record,v90Valid,validPostingDate,validate}),
selectors:require("../state/selectors.cjs")({F6,activityDefaults,axis121BudgetSummary,axis14Projection,axis22Insights,axis42Levels,axis80ViewCache,breakdown,dayShift,grouped29,history,historyCompute,iso,ledger,lendingView,loanAccount,money,portfolioAccounts,scopedTransit,totals29,usd,v111Growth,v111Pref,v113DashboardReturns,v6HistoryCache,v6Owner,v6OwnerMatch,v6Rows,v6Scope,v6Sign,v86Distribution}),
appearance:require("../state/appearance.cjs")({documentSafe181,v111Prefs}),
plots:require("../ui/plots.cjs")({$,Axis50Ring,Axis79Carousel,ValueChart,axis101AssetColor,axis33SelectHolding,axis51BudgetItems,axis60BudgetDetail,axis80BalanceSlide,axis80DistributionDetails,axis80Format,budgetPct341,budgetStatus34,button,color181,colors,displayPrice,fold,grouped29,iso,ledger,lendingView,money,pct,pref181,progress,sub,totals29,usd,v110Chart,v111LiabilityColors,v6OwnerMatch,v7Line,v82Drill,validPostingDate}),
fields:require("../ui/fields.cjs")({$,Lazy18,axis34PriceHeader,big181,box,button,categoryGroup,categoryList,color181,deck,dot181,fmt181,fold,hero,hint18,isRecovery,money,month,navIcon,nonOperating,pair,pct,proportions181,recoveryTarget,searchable80,sub,usd,v6Sign,v82Hierarchy})
};
const screenModules={
dashboard:require("../screens/dashboard.cjs")({$,A18,Axis79Carousel,Daily18,accountCaption84,amt181,axis101Icon,axis121BudgetSummary,axis121HealthSummary,axis12Rate,axis14Projection,axis14Scope,axis22Insights,axis23Risk,axis43GoalRows,axis44Income,axis63MissingRows,axis77EssentialSummary,axis79ScopeUpdate,axis80DashboardModel,axis80Memo,axis96LedgerSeries,axisWealthReport,box,breakdown,budgetDashboard182,budgetStatus34,button,card,changeCards24,chart,dayShift,duration35,fmt181,fold,growth18,hint18,home23,homeLayout23,homeLayoutKey23,homeOptions23,homeOrder23,input18,iso,layout50,lazy18,ledgerTotal,marketSnapshot34,members40,money,overdue27,pct,pick18,planningAccounts34,planningCash34,portfolioAccounts,pref18,preferences49,priceIssues34,scope29,spendAction32,spending24,spendingIssue32,stack18,store18,sub,summary24,usd,v111GrowthLabel,v111HideZero,v6NetHistory,v6Owner,v6Row,v6Rows,v6Sign,v7Line,v82MetaIndex,v86DistributionPanel,v90Activity,v90Hierarchy,visibleCards24}),
activity:require("../screens/activity.cjs")({$,V90BulkFields,activityDefaults,activityPosting48,activityYears48,axis13Scope,axis140FindTransaction,axis151ActivityCalendar,axis151CalendarPanel,axis151Month,axis21RememberActivityView,axis40ActivitySummary,axis40FilterCaption,axis44Income,axis50Color,axis83SavedFilters,axis85DayHeading,axis87Route,axis87RouteTrade,balanceDot192,box,button,card,categoryList,chartGroups59,chartPeriod59,chartRange59,color181,colors,date341,dayShift,deck,deleteTransactionRecords,displayAccounts,expected74,field,fmt181,fold,forecastPayouts83,hero,info79,iso,labels,lazy18,ledger,levels59,loanAccount,loanIds,metric,money,monthGesture22,normalizedBudgets,pair,parentCount59,pct,pref181,range18,realAccounts,repeat54,startRepeat54,sub,symbolColor,tabs181,targetKey26,targetsFor26,tileBox22,tileLabel22,txPrimary,usd,v110Chart,v111LiabilityColors,v6Owner,v6Sign,v7Line,v82SubOptions,v83ActivityRows,v83DateRange,v88Treemap,v891ActivityCategories,v89AccountLabel,v89AccountOptions,v89Amount,v89Category,v89Description,v89IsLoan,v89LoanFilter,v89Subcategory,v90Activity,v90Hierarchy,v90Subs,v91MovementValue}),
entry:require("../screens/entry.cjs")({$,Axis120SplitEditor,Conditional24,F6,Purchase55,Receipt18,Sale67,TargetAsset65,V82CategoryFields,V90TransactionEditor,accountOwner,axis120Bulk,axis120Ordinary,axis120SplitGroup,axis13Scope,axis62EarningAssets,axis64IdentityExtra,axis64IdentityFields,axis78AuditPanel,axis81RequireExisting,axis81SaleAssets,axis87Draft,axis87IsLending,axis87RouteTrade,axis87SaveLending,axis87Virtual,axis95Duplicate,balanceAccounts54,bank54,budgetKey,builderSavings54,button,card,cashSettings27,catName,categoryList,categoryOptions,choices40,configure40,dateLabel,dayShift,debt,dialog40,displayAccounts,earningPhrase75,earningsIntent77,field,fingerprint,fold,groups29,hint18,history68,id,input20,isRecovery,isYield40,iso,labels,lazy18,ledger,loanAccount,loanDisplayTitle,loanIds,loanLabel,loanMatches54,loanOps54,members40,money,n,near68,net,norm20,normalizedBudgets,num,owned40,pair,phrase68,principal54,purchase55,quoteTargets,realAccounts,repeat54,searchable80,singleRepayment54,startRepeat54,sub,targetKey26,trade,txPrimary,types,usd,v102Fields,v103BackIcon,v105FundPurchase,v107RecordOptions,v82Hierarchy,v82MetaIndex,v82RecordEdit,v82Subcategory,v89Category,v89IsLoan,v89Subcategory,v90Activity,v90Hierarchy,v90LedgerCategory,v90Record,v90Same,v90Valid,validPostingDate,validate}),
earnings:require("../screens/earnings.cjs")({$,Earnings412,Manage183,Screenshot20,V106AttributionEditor,V106EarningsEditor,button,displayAccounts,draft412,earningPhrase75,fold,input20,sub,v106CanAttribute,v106EventRows,v81Children,v90Hierarchy}),
accounts:require("../screens/accounts.cjs")({$,Axis32Carousel,Order22,R,accountBalanceHistory,accountCaption84,accountGainHistory,accountInvestmentSummary,accountOwner,accountPostingDate,amount41,axis32AssetCards,axis32Legend,axis32SortAssets,axis33SelectHolding,axis40AccountMatches,axis50Color,axis64StatementLabel,axis77TransitCard,axis80Snapshot,balances,box,breakdown40,breakdown41,button,capturePrefs56,card,chart,coinbase29,color181,date341,debt,deck,displayAccounts,features40,field,fold,gainModes58,gainPlot58,gainRanges58,grouped29,groups29,id,info79,iso,label41,labels,lazy18,ledger,lendingCard19,lendingSymbol,lendingView,loanAccount,loanDisplayTitle,loanIds,managed294,matchesDisplayAccount,mergeAccounts,metric,money,num,pair,pct,portfolioAccounts,pref181,productPanel40,products40,quality41,receipt19,result41,savingsCard191,sub,tabs181,tileBox22,tileLabel22,totals29,trend41,usd,v101GrowthValue,v109ActivityAccountMatch,v110Chart,v110HoldingsChart,v111AccountManagement,v111HideZero,v111StatusLabel,v6OwnerMatch,v6Row,v6Sign,v7Line,v88Treemap,v89Category,v89PostingDate,v89QuickMatch,v89Subcategory,v91MovementValue,v92Enabled,v92LendingSummary,validate}),
holdings:require("../screens/holdings.cjs")({$,Axis79Carousel,accountInvestmentSummary,activePriceRows,allocation181,amount41,axis101AssetColor,axis13Scope,axis163SortAssets,axis20Ordered,axis23RiskPanel,axis34PriceHeader,axis40InvestmentCoverage,axis79AssetCards,axis79Items,axis79ScopeId,axis80Snapshot,big181,box,button,card,chart,clearPortfolioData,color181,dailyObservations,date341,deck,displayAccounts,displayPrice,displayQuantity,dot181,features40,fold,groups29,growth33,hero,history25,holdings33,id,income65,info79,investmentView35,isYield40,iso,ledger,lending19,lendingSymbol,lendingView,market33,money,pair,pct,performance65,periodBar41,planningAccounts34,portfolioAccounts,portfolioScope,portfolioView40,pref18,pref181,prices65,productPanel40,productSymbol40,products40,quality41,report65,result41,scopeBar41,slide181,store18,sub,tabs181,targets18,tileBox22,tileLabel22,totals29,trade,trend41,usd,v106PerformanceCard,v110Chart,v110ChartFormat,v111PriceBadge,v6OwnerMatch,v6Row,v6Sign,v81HistoryPanel,v88Treemap,v92Enabled,window65}),
performance:require("../screens/performance.cjs")({$,A18,Axis160History,ValueChart,amount41,assetBook65,assetReport65,axis101AssetColor,axis13Pct,axis13Scope,axis23Risk,axis25BarChart,axis44Income,axis44IncomePanel,axis60Attribution,axis60Overlap,axis60Rebalance,axis77InvestmentBridge,axis79ScopeId,axis80Memo,axis93ReturnParts,barPlot,box,breakdown65,button,card,cash33,chart,color181,combinePerformance,date341,deck,displayAccounts,downloadReport,exposures40,fold,funding24,groups29,growth181,hero,hint18,incomeRows57,isDistribution65,isYield40,iso,label41,lazy18,ledger,lending19,lendingPerformanceRows,market33,marketSnapshot34,matched65,metric,money,note,overlapView23,pair,pct,performanceBuckets,performanceData,performancePath65,periodBar41,periods41,pick18,portfolioAccounts,priceCoverage32,prices65,quality41,rate341,report41,report65,result41,risk65,scope29,scopeBar41,sourceTools70,sub,tabs181,targets24,targetsFor26,usd,v6Owner,v6OwnerMatch,v6Sign,v7Cached,v7Line,window65}),
income:require("../screens/income.cjs")({$,allocation65,axis13Scope,axis140FindTransaction,axis44Income,axis79ScopeUpdate,axis80Memo,big181,box,button,card,deck,derived341,downloadReport,fmt181,fold,hero,incomeScope65,incomeSeries182,iso,lazy18,lending19,lendingAccounts,lendingCard19,lendingSymbol,money,note,pair,panel70,pct,periodBar41,pick18,productYield41,products40,savingsYield23,scope29,sources182,sub,tabs181,usd,v6Owner,v6OwnerMatch,v7Cached,v7Line,yieldView23}),
prices:require("../screens/prices.cjs")({$,Axis160History,activePriceRows,applyQuoteRows,axis160Today,axis34QuoteOutcomes,button,card,coverage27,dailyAssetHistory,displayPrice,downloadText,fetchQuote,fold,isDailyQuote,iso,portfolioAccounts,quoteDate,quoteTargets,quoteTime,reserve66,slot183,slots66,v6OwnerMatch,v7PriceCard}),
budget:require("../screens/budget.cjs")({$,A18,activityDefaults,amt181,axis110SpendCard,axis121BudgetSummary,axis121HealthSummary,axis12FmtRate,axis13Scope,axis15Duplicates,axis43GoalRows,axis50Color,axis51BudgetRing,axis77BudgetHistory,axis79Items,axis80Memo,big181,box,breakdown,budgetKey,budgetPct341,budgetSeries182,budgetSpending,budgetStatus34,button,card,categoryColor,categoryGroup,categoryItems,categoryRing,color181,deck,duplicatePanel54,duration35,fixed18,fmt181,fold,hero,hint18,holdings33,householdHealth32,input18,iso,lazy18,legacyCombined,meter181,money,month,monthlyCash22,note,pace18,pair,pct,progress,sub,tabs181,trends32,usd,v6Owner,v6Row,v7Cached,v7Line,v82CategoryTotals,v82Drill,v82Hierarchy}),
planning:require("../screens/planning.cjs")({$,A18,CashComparison,F7,ToolFinder32,activityDefaults,axis111MonthShift,axis120ScheduleKey,axis120SubscriptionPanel,axis121BudgetSummary,axis14Projection,axis14Scope,axis15Calendar,axis15ReviewRows,axis20Ordered,axis24Panel,axis41Signals,axis43GoalPanel,axis60BudgetPace,axis90BriefCard,axis91ForecastPanel,big181,box,budgetStatus34,button,card,color181,coverage27,dailyPanel73,date341,dayShift,deck,derived341,dot181,expected74,field,fmt181,fold,forecastPayouts83,hero,info79,input18,iso,lazy18,ledger,lendingView,metric,month,note,observation34,overdue27,pair,patterns72,pick18,planningAccounts34,portfolioAccounts,preview83,scheduleList26,simple40,stack18,sub,tabs181,usd,v6Owner,v6OwnerMatch,v6Row,v6Sign,v7Line}),
reports:require("../screens/reports.cjs")({$,Axis111MonthChecklist,Axis120PaymentReview,Axis140TaxCenter,Axis47ExpenseCarousel,Axis50Ring,Axis79Carousel,F6,F7,ValueChart,accountOwner,activityDefaults,axis110Wealth,axis110WealthSummary,axis111MonthShift,axis121BudgetSummary,axis121HealthSummary,axis12ComparableRanges,axis12FmtRate,axis12Periods,axis12Rate,axis12WealthParts,axis13Scope,axis13Snapshots,axis14Candidates,axis14Projection,axis15Alerts,axis15Duplicates,axis15Suggestions,axis15SuggestionsPanel,axis22Insights,axis25BarChart,axis25ScheduleReview,axis30ReportConsistency,axis41ProgressPanel,axis45MonthlySummary,axis47Changes,axis47Legend,axis47Spending,axis48AssignTrip,axis48CompareChanges,axis48CompareSummary,axis48PeriodRange,axis48TravelRows,axis49CashMovements,axis49Checklist,axis50CategorySeries,axis50Color,axis77EssentialSummary,axis80Memo,axisWealthReport,breakdown,budgetStatus34,button,card,categoryAmount47,categoryGroup,categoryItems,categoryRing,dayShift,detail47,downloadReport,expenseGroups,fmt181,fold,groupCategoryItems,hint18,iso,market33,metric,money,month,monthGesture22,monthlyExpenseHistory,monthlyExpenseValue,observations25,periodRows47,reviewBudget25,savingsExplanation31,span47,stack18,tabs181,travel25,trendCSV47,trendDelta47,trendLabel47,trendMetrics47,trendModel47,trendValue47,txPrimary,usd,v6Owner,v6OwnerOptions,v6Row,v6Rows,v6Scope,v6Sign,v7API,v7Cached,v7Line,v82CategoryTotals,v82Drill,v82Hierarchy,v82MetaIndex,v82Rows,v82SubOptions,v90Hierarchy,v93PeriodTotals,v93SavingsReport,v93TripTotals,validPostingDate}),
settings:require("../screens/settings.cjs")({$,AXIS_RELEASE,button,card,deck,hint18,members40,pick18,pref18,simple40,store18,sub,v110ChartFormat,v110SetChartFormat,v111HideZero,v111Pref,v111SetPref,v6Row}),
advanced:require("../screens/advanced.cjs")({$,Axis31BackupVerifier,Axis76ConflictReview,AxisRecoveryPanel,F7,accountReview,axis120MarkExpected,axis120Reimbursements,axis15Duplicates,axis20Audit,axis30ConsistencyPanel,axis31Validation,axis63MissingPanel,axis65Children,axis65Tabs,axis66BackupLimit,button,card,claim183,deleteTransactionRecords,demo,downloadReport,downloadText,empty,exchangeAccounts,exchangeCSV,exchangeRows,field,fingerprint,fold,hasExchangeChanges,iso,labels,lazy18,metric,money,net,panel71,portableExport,prepareAccounts,progress,table,txDisplay,types,usd,v6Owner,v6Row,v6Scope,v7API,v7Cached,v7Line,v7Row,v82MetaIndex,v89Description,v90Activity,v90Valid}),
categories:require("../screens/categories.cjs")({$,Axis63CategoryAdmin,applyRule,button,card,categoryList,changeCategory,deleteCategory,field,fold,id,isRecovery,manageableCategory,nonOperating,usd,v82Hierarchy,v82RecordEdit,v90Hierarchy}),
imports:require("../screens/imports.cjs")({$,Axis120StatementImport,accounts20,activityDefaults,axis140FindTransaction,axis15StatementLedger,axis63ReconciliationSummary,axis64StatementLabel,axis77StatementTimeline,button,card,csvCells28,days21,downloadReport,field,fold,headers69,input20,iso,ledger,loanAccount,money,norm20,pair,pick20,reconcile69,reconciliationPreview,statementReview21,sub,suggest20,usd,v111Reconcile,v6OwnerMatch,v6Row,v6Sign,v7Line,validPostingDate}),
shell:require("../screens/shell.cjs")({$,AXIS_RELEASE,Save18,accountViews192,axis140MarkRevision,axis64IdentityExtra,axis64Rename,button,card,catalog40,choices40,dialog40,empty,entry40,field,loanAccount,mainPages,members40,navIcon,pages,pref18,privacy18,privacyButton182,productEditor40,productReview40,saveDot182,setup40,simple40,start40,statusKey182,top181,v103BackIcon,v6Owner,v6OwnerOptions})
};
require("./install.cjs")(App,screenModules);
window.FolioLedgerTest={displayQuantity,preview83,ended78,earningPhrase75,expected74,daily73,patterns72,issues71,outlook70,contributions70,cadence70,statement69,reconcile69,postTrade69,review69,phrase68,payout67,method67,group67,matches67,ungroup67,frequent67,fetchQuote,matched65,targetAssets65,window65,report65,assetBook65,assetReport65,performancePath65,comparison65,risk65,incomeScope65,axis79AllocationView,v103AccountAnalysis,travelMap27,chartGroups59,chartDates59,chartPeriod59,v111Pref,v111SetPref,editCategory56,preferences56,travel56,purchase55,purchaseAssets55,purchaseNumbers55,principal54,duplicateGroups54,changeDuplicate54,repeat54,trendModel47,sources412,earnings412,draft412,assets412,result41,timeline41,section41,productYield41,earningKinds40,household40,post40,balance40,products40,addProduct40,features40,configure40,forecastHistory35,duration35,investmentView35,budgetPct341,rate341,priceChange341,date341,liquidity341,combinedBalances341,v7API,importAccounts34,budgetStatus34,marketSnapshot34,coverage27,planningCash34,reward332,holdings33,growth33,defaults183,posting331,v105AccountGroups,indicators32,spendingIssue32,tileBox22,budgetGuide31,savingsChange31,history295,coinbase29,slide181,managed294,groups29,totals29,trading27,overdue27,flagged27,classify27,targetKey26,targetsFor26,analysisDates26,scheduleList26,merchant26,cashRows25,visibleCards24,unpaidCards23,safeCash23,spending24,homeLayout23,accountOverlap23,yield23,savingsYield23,orderedAccounts22,monthlyCash22,similar21,lines21,statementReview21,csv28,pdfRows28,pdfLines28,parse20,prepare20,suggest20,duplicates20,balanceDot192,accountViews192,savings191,lending19,preview19,batch183,lend183,slot183,incomeRecords182,incomeRange182,incomeSeries182,budgetSeries182,statusKind182,axis164PieLines,axis164PieName,axis164PieCaption,v110Chart,axis140TaxYear,axis140TaxScope,axis140TaxComparison,axis140MarkRevision,axis140ComputeActivityRows,axis130Projection,axis130RecordedInputs,axis120Split,axis120Bulk,axis120Import,axis120Reimbursements,axis120MarkExpected,axis120SubscriptionHistory,axis120MatchChange,axis120ScheduleFingerprint,axis111MonthlyReport,axis111ChecklistChange,axis110CashBase,axis110Spend,axis110Wealth,axis96LedgerSeries,axis95TemplateValid,axis95ChangeTemplates,axis95DescriptionSuggestion,axis95TransferMatches,axis95RecentChoices,axis95Duplicate,axis93ReturnParts,axis92LendingLiquidity,axis91ForecastScenario,axis90Brief,axis87SaveLending,axis87Draft,axis87Route,axis87RouteTrade,AXIS_RELEASE,axis80DashboardModel,axis80DistributionDetails,axis80BalanceSlide,axis80Snapshot,axis80Memo,historyCompute,history,v6NetHistory,axis79Tab,axis79ScopeId,axis79Items,axis79AssetCards,axis163SortAssets,axis163DailyPct,axis79AssetSlide,Axis79Carousel,Axis58Carousel,v88DistributionMap,axis78ImportAudit,axis78ReimbursementRows,axis78LinkReimbursement,axis77DuplicateDraft,axis77BudgetHistory,axis77EssentialSummary,axis77InvestmentBridge,axis65DeleteSubcategory,axis65MissingClassification,axis64Rename,axis64IdentityFields,axis64StatementLabel,axis63CategoryChange,axis63MissingRows,axis62EarningAssets,axis81SaleAssets,axis81TargetAssets,axis81RequireExisting,axis81TradeField,axis60BudgetPace,axis60Rebalance,axis60Overlap,axis51BudgetItems,axis50CategorySeries,axis50Color,Axis50Ring,axis48PeriodKey,axis48PeriodRange,axis48TravelRows,axis48AssignTrip,axis45MonthlySummary,axis43GoalRows,axis44Income,axis42Level,axis42Levels,axis41MonthProgress,axis41Signals,axis40ActivityTotals,axis40AccountMatches,axis40FilterCaption,axis34QuoteOutcomes,axis34PriceHeader,axis32AssetCards,axis32SortAssets,axis32Legend,axis32AccountInvestments,Axis32Carousel,axis31Validation,axis30ReportConsistency,axis25BarChart,axis25Lines,axis23Risk,axis24Simulate,axis24CashScenario,axis25ScheduleReview,axis22Insights,axis20Audit,axis20Ordered,axis20Transfers,axis151Month,axis151ActivityCalendar,axis15ReviewRows,axis15Suggestions,axis15Apply,axis15Duplicates,axis15StatementLedger,axis14Eligible,axis14Scope,axis14Projection,axis14Candidates,axis13Scope,axis13Range,axis13Flows,axis13Snapshots,axis13Report,axis121BudgetRange,axis121BudgetSummary,axis121HealthSummary,axis12Periods,axis12Rate,axis12WealthParts,axis12ComparableRanges,v113DashboardReturns,v111Growth,v111Status,v111AccountStatus,v111Reconcile,v111AssetColor,v111QuoteInfo,v109EarningsSource,v109ActivityAccountMatch,v89AccountLabel,v107Purpose,v107Owner,v107RecordOptions,v107EarningKind,v107EarningSub,v106Migrate,v106Event,v106EventDraft,v106AssetPerformance,v106SameFullExport,v105FundPurchase,v103AccountRows,v102Migrate,v102Context,v102Effective,v102Rewards,v101AccountGrowth,v93Migration,v93ExpenseReport,v93PeriodTotals,v93TripTotals,v93SavingsReport,v92LendingMovement,v92Fingerprint,v92Enabled,v92LendingSummary,v92Migration,v91ActivityDistribution,v91MovementValue,v90Activity,v90Valid,v90Match,v90Categories,v90Subs,v90Hierarchy,v90Record,v891OrdinaryCategories,v891EditorOptions,v891ActivityCategories,v89QuickMatch,v89LoanFilter,v89IsLoan,v89Category,v89Subcategory,v89AccountOptions,v89Description,v89PostingDate,v89Amount,v88Treemap,v86Distribution,v6OwnerOptions,v83Cumulative,v83DateRange,v83ActivityRows,v82Hierarchy,v82Subcategory,v82SubOptions,v82CategoryTotals,v82RecordEdit,v82CheckMigration,v8PeriodComparison,v8AssetHistory,accountGainHistory,accountInvestmentSummary,receiptDate,accountPostingDate,dateMatches,ledgerTotal,scopedTransit,deleteCategory,normalizedBudgets,refineBroadCategory,budgetSpending,effectiveBudgets,categoryList,monthlyExpenseHistory,monthlyExpenseValue,isClassifiedExpense,categoryGroup,categoryItems,groupCategoryItems,groupedCategoryMatch,incomeCategoryMatch,loanDisplayTitle,budgetCategoryMatch,budgetDateRange,deleteTransactionRecords,balanceCorrectionPreview,clearPortfolioData,realAccounts,loanIds,isPersonalLoanMovement,matchesDisplayAccount,accountBalanceHistory,reconciliationPreview,ledger,validate,net,flow,money,importPreview,exchangeRows,exchangeCSV,mergeAccounts,changeCategory,breakdown,catName,categoryColor,canonical,accountReview,prepareAccounts,exchangeAccounts,performanceData,combinePerformance,performanceBuckets,portfolioAccounts,portfolioScope,lendingView,lendingAccounts,displayAccounts,lendingPerformanceRows,quoteTargets,applyQuoteRows,dailyObservations,quoteDate,dailyAssetHistory,latestSavedPrices,activePriceRows,portableExport,portableImport,chronological,reviewed};
})();
