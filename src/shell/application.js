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
function refineBroadCategory(t,c){
 const refund=t.type==='income'&&isRecovery(c),base=refund?recoveryTarget(c):c,raw=t.note||'',note=raw.split(' | Original category:')[0];let target=base;
 if(t.type==='income'&&!refund)return c==='Gifts & Family Support received'?refinedIncome:c;
 if(base==='Gifts & Family Support')target='Gifts & Family Support Given';
 if(groceryAliases.has(base))target=groceryName;
 if(base==='Transportation'){
  if(/\b(?:uber|lyft)\b/i.test(note)&&!/\b(?:eats|bike ride)\b/i.test(note))target='Uber / Lyft & Rideshare';
  else if(/Original category:\s*Gas\s*(?:\||$)/i.test(raw)||/\b(?:fuel|gasoline|shell(?=\s*\d)|murphy\d+atwal|phillips 66)\b/i.test(note))target='Gas & Fuel';
  else target='Other Transportation';
 }
 return target!==base?(refund?'Refund / reimbursement · '+target:target):c;
}
const budgetKey=c=>groceryAliases.has(c)?groceryName:c==='Gifts & Family Support'?'Gifts & Family Support Given':(oldNames[c]||c);
function budgetSpending(spent,c){const key=budgetKey(c);return legacyCombined[key]?Object.entries(spent).reduce((v,[k,x])=>v+(categoryGroup(k,'expense')===legacyCombined[key]?x:0),0):(spent[key]||0)}
function normalizedBudgets(s){if(v82Hierarchy(s))return s.budgets;const grocery=s.budgets.filter(b=>groceryAliases.has(b.category)),parent=grocery.find(b=>b.category===groceryName);return [...s.budgets.filter(b=>!groceryAliases.has(b.category)),...(grocery.length?[{category:groceryName,limit:parent?parent.limit:money(grocery.reduce((v,b)=>v+b.limit,0))}]:[])];}
function effectiveBudgets(s){if(v82Hierarchy(s))return s.budgets.filter(b=>categoryList(s).some(c=>c.name===b.category&&c.kind==='expense'&&!c.archived));const budgets=normalizedBudgets(s),parents=new Set(budgets.map(b=>legacyCombined[budgetKey(b.category)]).filter(Boolean));return budgets.filter(b=>legacyCombined[budgetKey(b.category)]||!parents.has(categoryGroup(budgetKey(b.category),'expense')))}
const nonOperating=new Set(["Deposit of own money","Account verification","External deposits of own money","Internal transfer clearing","Rent payment clearing","Currency conversion clearing","Reconciliation adjustment","Closed investment purchases","Closed investment proceeds","Realized investment loss"]);
const loanAccount=a=>/^Loan (receivable|payable) · /.test(a?.name||"");
function loanDisplayTitle(s,a){const payable=a.name.startsWith('Loan payable'),raw=a.name.replace(/^Loan (receivable|payable) · /,'').trim(),person=raw.replace(/\s*\([^)]*\)\s*$/,'').trim(),known=person&&!/^(?:(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+)?(?:19|20)\d{2}$/i.test(person),name=known?person:(payable?'Unknown lender':'Unknown borrower'),moves=s.transactions.filter(t=>t.type==='transfer'&&(payable?t.account===a.id:t.to===a.id)).sort((x,y)=>x.date.localeCompare(y.date)),date=moves[0]?.date,year=date?new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z')):(raw.match(/(?:19|20)\d{2}/)?.[0]||'Year unknown'),opening=Math.abs(Number(a.opening)||0),principal=money(moves.reduce((sum,t)=>sum+t.amount,opening));return name+' · '+year+' · '+(moves.length||opening?usd(principal):'Principal unknown')}
const realAccounts=s=>s.accounts.filter(a=>!loanAccount(a));
const loanIds=s=>new Set(s.accounts.filter(loanAccount).map(a=>a.id));
const isPersonalLoanMovement=(t,ids)=>ids.has(t.account)||ids.has(t.to)||/^(Loan (given|received|repayment (received|made))|Partial loan repayment|.*original loan unlinked)/i.test(t.category||'');
const matchesDisplayAccount=(t,a)=>!!a&& (a.virtualLending?(t.symbol===lendingSymbol&&(t.account===a.parent||t.to===a.parent)):((t.account===a.id||t.to===a.id)&&!(/^view:/.test(a.id))&&!(a.type==='Crypto'&&t.symbol===lendingSymbol&&/ — Crypto$/.test(a.name))));
function budgetCategoryMatch(s,t,name){if(v90Hierarchy(s)){const a=v90Activity(s,t);return a.type==='Expense'&&a.category===name||a.category==='Reimbursements'&&a.subcategory===name;}const c=catName(s,t);return !nonOperating.has(c)&&((t.type==='expense'&&c===name&&categoryList(s).find(x=>x.name===c)?.kind!=='review')||(t.type==='income'&&isRecovery(c)&&(recoveryTarget(c)||'General reimbursement')===name))}
function budgetDateRange(m){const [y,mo]=m.split('-').map(Number);const last=new Date(Date.UTC(y,mo,0)).toISOString().slice(0,10);return {activityFrom:m+'-01',activityTo:last<iso()?last:iso()}}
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
function categoryGroup(name,kind){const groups=kind==='income'?incomeGroups:expenseGroups;return groups.find(g=>g[2].includes(name))?.[0]||groups[groups.length-1][0]}
function incomeCategoryMatch(s,t,name){if(v90Hierarchy(s)){const a=v90Activity(s,t);return a.type==='Income'&&(name===undefined||a.category===name);}const c=catName(s,t);return t.type==='income'&&!nonOperating.has(c)&&!isRecovery(c)&&c!=='Refund / reimbursement - review'&&categoryList(s).find(x=>x.name===c)?.kind!=='review'&&(name===undefined||c===name)}
function groupedCategoryMatch(s,t,name,kind){const c=catName(s,t);return kind==='income'?incomeCategoryMatch(s,t)&&categoryGroup(c,'income')===name:budgetCategoryMatch(s,t,t.type==='income'?(recoveryTarget(c)||'General reimbursement'):c)&&categoryGroup(t.type==='income'?(recoveryTarget(c)||'General reimbursement'):c,'expense')===name}
function categoryItems(s,ts,kind,includeEmpty=false){let values=kind==='income'?{}:breakdown(s,ts).spent;if(kind==='income')for(const t of ts)if(incomeCategoryMatch(s,t)){const c=catName(s,t);values[c]=(values[c]||0)+t.amount}const names=[...new Set([...Object.keys(values),...(includeEmpty?categoryList(s).filter(c=>c.kind==='expense'&&!c.archived).map(c=>c.name):[]),...(includeEmpty?s.budgets.map(b=>budgetKey(b.category)).filter(k=>!legacyCombined[k]):[])])];return names.map(name=>({name,value:values[name]||0,color:categoryColor(s,name)}))}
function groupCategoryItems(items,kind){return (kind==='income'?incomeGroups:expenseGroups).map(([name,color])=>{const rows=items.filter(x=>categoryGroup(x.name,kind)===name);return {name,color,rows,value:rows.reduce((v,x)=>v+x.value,0)}})}
function categoryPresentation(){try{return localStorage.getItem('folio-category-presentation')==='detail'?'detail':'simple'}catch{return 'simple'}}
function categorySelectOptions(options,kind,s){if(v82Hierarchy(s)){const optionsFor=opts=>opts.map(o=>$('option',{key:o.value??o,value:o.value??o},o.label??o));const regular=options.filter(o=>!isRecovery(o.value??o)&&categoryList(s).find(c=>c.name===(o.value??o))?.kind!=='review'),refund=options.filter(o=>isRecovery(o.value??o)),review=options.filter(o=>categoryList(s).find(c=>c.name===(o.value??o))?.kind==='review');return [...optionsFor(regular),refund.length&&$('optgroup',{label:'Reimbursements'},...refund.map(o=>$('option',{key:o.value??o,value:o.value??o},recoveryTarget(o.value??o)||'Other'))),review.length&&$('optgroup',{label:'Accounting'},...optionsFor(review))].filter(Boolean);}const groups=new Map();for(const o of options){const name=o.value??o,entry=categoryList(s).find(c=>c.name===name);let group=entry?.kind==='review'||nonOperating.has(name)?'Accounting / review':kind==='income'&&isRecovery(name)?'Refunds / reimbursements':categoryGroup(name,kind);if(!groups.has(group))groups.set(group,[]);groups.get(group).push(o)}return [...groups].map(([label,opts])=>$('optgroup',{key:label,label},opts.map(o=>$('option',{key:o.value??o,value:o.value??o},o.label??o))))}
// Monthly expense series: use the same classified net-spending calculation as Budget.
function monthlyExpenseHistory(s,ts,from='',to=''){
 const ordered=ts.filter(t=>t.type!=='price').map(t=>t.date).sort();
 const start=from||ordered[0]||to||'',end=to||ordered.at(-1)||from||'';
 if(!start||!end||start>end)return [];
 const [y,m]=start.slice(0,7).split('-').map(Number),[ey,em]=end.slice(0,7).split('-').map(Number),first=y*12+m-1,last=ey*12+em-1;
 if(last-first>1200)throw Error('Select a date range of 100 years or less.');
 const buckets=new Map();for(const t of ts){if(t.date<start||t.date>end)continue;const k=t.date.slice(0,7);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(t)}
 return Array.from({length:last-first+1},(_,i)=>{const v=first+i,year=Math.floor(v/12),mo=v%12+1,key=String(year).padStart(4,'0')+'-'+String(mo).padStart(2,'0'),begin=key+'-01',finish=new Date(Date.UTC(year,mo,0)).toISOString().slice(0,10),a=breakdown(s,buckets.get(key)||[]);return {month:key,from:begin<start?start:begin,to:finish>end?end:finish,total:money(a.expense),spent:a.spent}})
}
function monthlyExpenseValue(row,group='',subcategory=''){return money(subcategory?(row.spent[subcategory]||0):group?Object.entries(row.spent).reduce((v,[name,x])=>v+(categoryGroup(name,'expense')===group?x:0),0):row.total)}
function isClassifiedExpense(s,t){if(v90Hierarchy(s)){const a=v90Activity(s,t);return a.type==='Expense'||a.category==='Reimbursements';}const c=catName(s,t);return budgetCategoryMatch(s,t,t.type==='income'?(recoveryTarget(c)||'General reimbursement'):c)}
function axis21ActivityView(){try{const v=localStorage.getItem('axis-activity-view-v83');return ['list','charts'].includes(v)?v:'calendar'}catch{return 'calendar'}}
function axis21RememberActivityView(view){try{localStorage.setItem('axis-activity-view-v83',view)}catch{}}
const activityDefaults={restore18:null,activityChartLevel:'type',activityChartPeriod:'',activityChartPath:[],activityChartPick:'',activityChartCount:20,activityView:'list',activityFiltersOpen:false,activityCalendarDay:'',activityAdvanced:false,activityAccountDrill:false,activityMonth:null,activityYear:null,activitySubcategory:null,activityExpenseNet:false,activityGroupKind:'',activityIncomeDetail:false,activityBudgetNet:false,activityFrom:'',activityTo:'',activityAccount:'',activitySearch:'',activityPage:0,activityCategory:'',activityType:'',activityOwner:'',activityReview:false,activityMin:'',activityMax:'',activitySort:'date',activitySelected:[],activityBulk:false,activityInvestment:false,activityQuick:''};
const accountHistoryCache=new WeakMap();
function accountBalanceHistory(s,a,period){let cache=accountHistoryCache.get(s);if(!cache){cache=new Map();accountHistoryCache.set(s,cache)}const key=JSON.stringify([a.id,period,iso()]);if(cache.has(key))return cache.get(key);const ordered=axis20Ordered(s),first=ordered.filter(t=>matchesDisplayAccount(t,a)).reduce((d,t)=>{const v=accountPostingDate(t,a.id);return v<d?v:d},iso()),end=iso(),start=period==='all'?first:daysAgo(period),span=Math.max(0,Math.round((Date.parse(end)-Date.parse(start))/86400000)),steps=Math.min(span,90),dates=Array.from({length:steps+1},(_,i)=>new Date(Date.parse(start)+Math.round(span*i/Math.max(1,steps))*86400000).toISOString().slice(0,10));if(dates.length===1)dates.push(dates[0]);const vals=axis96LedgerSeries(s,dates,ordered).map(l=>{if(a.virtualLending)return money(l.holdings.filter(h=>h.account===a.parent&&h.symbol===lendingSymbol).reduce((x,h)=>x+h.value,0));let v=l.balances[a.id]||0;if(a.type==='Crypto'&&/ — Crypto$/.test(a.name))v-=l.holdings.filter(h=>h.account===a.id&&h.symbol===lendingSymbol).reduce((x,h)=>x+h.value,0);return money(v)});const result={dates,vals};cache.set(key,result);return result;}

const loanLabel=(s,from,to)=>{let a=s.accounts.find(x=>x.id===from),b=s.accounts.find(x=>x.id===to);if(loanAccount(a)&&loanAccount(b))return "Transfer";if(loanAccount(a))return a.name.startsWith("Loan payable")?"Loan received":"Loan repayment received";if(loanAccount(b))return b.name.startsWith("Loan payable")?"Loan repayment made":"Loan given";return "Transfer"};
const oldNames={Transport:'Transportation',Health:'Healthcare',Fees:'Taxes & Fees',Salary:'Employment',Bonus:'Employment',Dividend:'Dividends','Personal item sale':'Other income','Primary Income':'Employment','Secondary Income':'Other income','Additional Income':'Other income','Revenue':'Investment cash inflow - review','Investment inflow - review':'Investment cash inflow - review'};
function canonical(t){const c=t.category||'',note=t.note||'',original=note.match(/Original category: (.*?) \|/)?.[1];if(t.type==='expense'){if(/\[Unmatched or ambiguous transfer/i.test(note))return 'Unmatched transfer outflow';if(original==='Investments')return 'Investment cash outflow - review';if(original&&sourceCategory[original]&&(c==='Other'||c==='Housing'))return sourceCategory[original];return oldNames[c]||c||'Other';}if(t.type==='income'){if(c==='Additional Income'){if(/interest payment|interest earned/i.test(note))return 'Interest';if(/cashback|cash back|reward|new checking/i.test(note))return 'Rewards';}if(c==='Primary Income'&&/stipend|scholarship|fellowship/i.test(note))return 'Scholarships';return oldNames[c]||c||'Other income';}return c;}
function applyRule(s,t){let r=(s.rules||[]).find(r=>r.kind===t.type&&(t.note||'').split(' | Original category:')[0].toLowerCase().includes(r.match.toLowerCase())&&categoryList(s).some(c=>c.name===r.category&&c.kind===r.kind&&!c.archived));return r?{...t,category:r.category}:t;}
function resolveCategory(s,c){let seen=new Set();while(!seen.has(c)){seen.add(c);const next=categoryList(s).find(x=>x.name===c)?.mergedInto;if(!next)break;c=next;}return c;}
function catName(s,t){if(t.type!=='income'&&t.type!=='expense')return t.category;if(v82Hierarchy(s))return t.category;let c=refineBroadCategory(t,categoryList(s).some(c=>c.name===t.category)?t.category:canonical(t));if(t.type==='income'&&isRecovery(c)){const base=recoveryTarget(c);if(base){const target=resolveCategory(s,base);if(target!==base)return refundPrefix+target;}}return resolveCategory(s,c)}
function categoryColor(s,name){return categoryList(s).find(c=>c.name===name)?.color||'#94a3b8'}
function categoryOptions(s,kind,current){if(v82Hierarchy(s))return [...new Set([...categoryList(s).filter(c=>(c.kind===kind||c.kind==='review')&&!c.archived).map(c=>c.name),...(current?[current]:[])])];return [...new Set([...categoryList(s).filter(c=>(c.kind===kind||c.kind==='review')&&!c.archived).map(c=>c.name),...(current?[current]:[])])];}

const accountOwner=a=>a?.owner|| (a?.name?.startsWith('S-')?'Sebastian':a?.name?.startsWith('C-')?'Claudia':'Unassigned');
const reviewed=t=>/review|unmatched|ambiguous|unlinked|pending reconciliation|source pending|principal pending|counterpart pending/i.test(t.category);
function breakdown(s,ts){const hierarchy=v90Hierarchy(s),ids=hierarchy?loanIds(s):null;const v={income:0,expense:0,reviewIn:0,reviewOut:0,refund:0,reimbursements:0,nonOperatingIn:0,nonOperatingOut:0,investmentSettlement:0,investmentPerformance:0,spent:{}};for(const t of ts){if(hierarchy){const a=v90Activity(s,t,ids);if(a.type==='Income'){v.income+=t.amount;continue;}if(a.type==='Expense'){v.expense+=t.amount;v.spent[a.category]=(v.spent[a.category]||0)+t.amount;continue;}if(a.category==='Reimbursements'){const x=(t.type==='income'?1:-1)*t.amount;v.reimbursements+=x;v.expense-=x;v.spent[a.subcategory]=(v.spent[a.subcategory]||0)-x;continue;}if(a.type==='Other Movement'&&['income','expense'].includes(t.type)){if(a.category==='Investments')v.investmentSettlement+=(t.type==='income'?1:-1)*t.amount;if(t.type==='income')v.nonOperatingIn+=t.amount;else v.nonOperatingOut+=t.amount;}continue;}const c=catName(s,t);if(nonOperating.has(c)){if(c==='Closed investment purchases'||c==='Closed investment proceeds')v.investmentSettlement+=(t.type==='income'?1:-1)*t.amount;if(c==='Realized investment loss')v.investmentPerformance-=t.amount;if(t.type==='income')v.nonOperatingIn+=t.amount;if(t.type==='expense')v.nonOperatingOut+=t.amount;continue}if(t.type==='income'){if(isRecovery(c)){v.reimbursements+=t.amount;v.expense-=t.amount;let k=recoveryTarget(c)||'General reimbursement';v.spent[k]=(v.spent[k]||0)-t.amount;}else if(c==='Refund / reimbursement - review')v.refund+=t.amount;else if(categoryList(s).find(x=>x.name===c)?.kind==='review')v.reviewIn+=t.amount;else v.income+=t.amount;}if(t.type==='expense'){if(categoryList(s).find(x=>x.name===c)?.kind==='review')v.reviewOut+=t.amount;else {v.expense+=t.amount;v.spent[c]=(v.spent[c]||0)+t.amount;}}}return v;}
// A settlement component keeps its posting key for linked earnings, imports and reconciliation.
function managed294(s){
 const children=new Set(groups29(s).filter(g=>g.cash?.coinbaseParent===g.a.id).map(g=>g.cash.id));
 return s.accounts.filter(a=>!loanAccount(a)&&!children.has(a.id))
}
function mergeAccounts(s,sourceIds,destId){
 const g=groups29(s).find(x=>x.a.id===destId&&x.cash&&sourceIds.length===1&&sourceIds[0]===x.cash.id);
 if(g){
  const {a,cash}=g;
  if(cash.coinbaseParent||accountOwner(a)==='Unassigned'||!['Crypto','Investment','Brokerage'].includes(a.type)||s.targets.some(t=>t.account===cash.id)||s.transactions.some(t=>trade(t.type)&&(t.account===cash.id||t.to===cash.id)))throw Error('Review Coinbase ownership, cash positions and allocation targets before merging.');
  const fields=axis64IdentityFields(s,cash,a.name+' · Cash',cash.statementName||cash.name,cash.accountLast4);
  const next={...s,accounts:s.accounts.map(x=>x.id===cash.id?{...x,...fields,owner:accountOwner(x),cashEligible:cashChoice27(x),coinbaseParent:a.id}:x)};
  validate(next);
  if(!groups29(next).some(x=>x.a.id===a.id&&x.cash?.id===cash.id)||net(s)!==net(next))throw Error('Coinbase balances could not be verified.');
  return next;
 }
 if(s.accounts.some(a=>a.coinbaseParent&&(sourceIds.includes(a.id)||a.id===destId||sourceIds.includes(a.coinbaseParent))))throw Error('This cash balance already belongs to Coinbase.');
 let source=new Set(sourceIds),dest=s.accounts.find(a=>a.id===destId);if(!dest||source.has(destId)||!source.size)throw Error('Choose a destination and source accounts.');let old=s.accounts.filter(a=>source.has(a.id));if(old.length!==source.size||old.some(a=>debt(a.type)!==debt(dest.type)))throw Error('Merge only accounts on the same asset/liability side.');if(s.targets.some(t=>source.has(t.account)))throw Error('Remove allocation targets from source accounts before merging.');let involved=new Set([...source,destId]);if(s.transactions.some(t=>trade(t.type)&&(involved.has(t.account)||involved.has(t.to))))throw Error('Investment account merges require separate position reconciliation.');const map=x=>source.has(x)?destId:x;let next={...s,accounts:s.accounts.filter(a=>!source.has(a.id)).map(a=>a.id===destId?{...a,opening:money(a.opening+old.reduce((v,b)=>v+b.opening,0)),aliases:[...new Set([...(a.aliases||[]),...old.flatMap(b=>[b.name,...(b.aliases||[])])])]}:a),transactions:s.transactions.map(t=>({...t,account:map(t.account),...(t.to?{to:map(t.to)}:{}),...(t.earningsSourceAccount?{earningsSourceAccount:(t.earningsSourceAccount.startsWith(v102LendingPrefix)?v102LendingPrefix:'')+map(v102Parent(t.earningsSourceAccount))}:{})})).filter(t=>!(t.type==='transfer'&&t.account===t.to))};next.goals=s.goals.map(g=>g.linkedAccount&&source.has(g.linkedAccount)?{...g,linkedAccount:destId}:g);delete next.lastImport;validate(next);if(net(s)!==net(next))throw Error('Merge would change net worth.');return next;}
function manageableCategory(c){return !!c&&['expense','income'].includes(c.kind)&&!isRecovery(c.name)&&!nonOperating.has(c.name)&&!retiredCategory.has(c.name)&&!c.mergedInto&&!c.deleted;}
function changeCategory(s,from,to,meta={}){const list=categoryList(s),a=list.find(c=>c.name===from),b=list.find(c=>c.name===to);to=String(to||'').trim();if(!manageableCategory(a)||!to||to.length>100||isRecovery(to)||nonOperating.has(to)||retiredCategory.has(to))throw Error('Choose an active spending or income category. Accounting categories are protected.');if(b&&b.name!==from&&(!manageableCategory(b)||b.kind!==a.kind||b.archived))throw Error('Merge only active categories of the same kind.');if(to===from)return {...s,categories:list.map(c=>c.name===from?{...c,...meta}:c)};
const isExpense=a.kind==='expense',srcRefund=refundPrefix+from,dstRefund=refundPrefix+to,aliases=new Map([[from,to],...(isExpense?[[srcRefund,dstRefund]]:[])]),nextCats=list.map(c=>aliases.has(c.name)?{...c,archived:true,mergedInto:aliases.get(c.name)}:c);if(!b)nextCats.push({...a,...meta,name:to,archived:false});if(isExpense&&!nextCats.some(c=>c.name===dstRefund))nextCats.push({name:dstRefund,kind:'income',color:b?.color||meta.color||a.color});
const budgets=new Map();for(const x of normalizedBudgets(s)){const k=budgetKey(x.category)===from?to:x.category;budgets.set(k,money((budgets.get(k)||0)+x.limit));}const next={...s,categories:nextCats,budgets:[...budgets].map(([category,limit])=>({category,limit})),rules:(s.rules||[]).map(r=>aliases.has(r.category)?{...r,category:aliases.get(r.category)}:r)};delete next.lastImport;const before=breakdown(s,s.transactions),after=breakdown(next,next.transactions);for(const k of ['income','expense','reimbursements','reviewIn','reviewOut'])if(Math.abs(before[k]-after[k])>0.005)throw Error('Category change would alter financial totals.');validate(next);return next;}
function deleteCategory(s,name,destination){const list=categoryList(s),a=list.find(c=>c.name===name);if(!manageableCategory(a))throw Error('Accounting or previously merged categories are protected.');const used=s.transactions.some(t=>catName(s,t)===name||t.type==='income'&&isRecovery(catName(s,t))&&recoveryTarget(catName(s,t))===name)||normalizedBudgets(s).some(b=>budgetKey(b.category)===name)||(s.rules||[]).some(r=>r.category===name||r.category===refundPrefix+name);if(used){if(!destination||destination===name)throw Error('Choose where to move the transactions, reimbursements and budget.');return changeCategory(s,name,destination);}return {...s,categories:list.map(c=>c.name===name||c.name===refundPrefix+name?{...c,archived:true,deleted:true}:c)};}

const empty=()=>({version:2,demo:false,accounts:[],transactions:[],holdings:[],targets:[],budgets:[],goals:[],plan:{initial:null,monthly:500,years:20,rate:6,inflation:2.5}});
function demo(){let s=empty();s.demo=true;s.accounts=[{id:'a',name:'Everyday checking',type:'Checking',opening:3200},{id:'b',name:'Emergency savings',type:'HYSA',opening:15000},{id:'c',name:'ETF portfolio',type:'Brokerage',opening:24000},{id:'d',name:'Digital assets',type:'Crypto',opening:2000},{id:'e',name:'Credit card',type:'Credit card',opening:-450}];s.transactions=[{id:'t1',date:daysAgo(2),type:'income',account:'a',amount:2500,category:'Salary',note:'Example paycheck'},{id:'t2',date:daysAgo(1),type:'expense',account:'a',amount:120,category:'Groceries',note:'Example groceries'},{id:'t3',date:iso(),type:'expense',account:'e',amount:54,category:'Dining',note:'Example dining'},{id:'t4',date:iso(),type:'transfer',account:'a',to:'b',amount:350,category:'Transfer',note:'Example savings transfer'}];s.transactions.push(...[['VTI',40,220,240],['SPMO',80,80,90],['VXUS',80,57,60],['JEPI',20,58,60],['SPHY',48,24,25]].flatMap(([symbol,units,cost,price],i)=>[{id:'buy'+i,date:daysAgo(30),type:'buy',account:'c',symbol,units,price:cost,fee:0,amount:money(units*cost),category:'Investment purchase',note:''},{id:'price'+i,date:iso(),type:'price',account:'c',symbol,units:0,price,fee:0,amount:0,category:'Price update',note:''}]));s.accounts.find(a=>a.id==='c').opening=22072;s.targets=symbols.map((symbol,i)=>({symbol,weight:[40,30,20,5,5][i]}));s.budgets=[{category:'Groceries',limit:450},{category:'Dining',limit:200},{category:'Housing',limit:2000},{category:'Transport',limit:200}];s.goals=[{id:'g1',name:'Emergency fund',target:15000,saved:15000},{id:'g2',name:'Home down payment',target:40000,saved:2500}];return s}
function validatePayouts67(s){
 const groups=new Map();
 for(const t of s.transactions)if(t.linkedEventId&&['payout','withholding','charge'].includes(t.earningsEventRole))groups.set(t.linkedEventId,[]);
 if(!groups.size)return;
 for(const t of s.transactions)groups.get(t.linkedEventId)?.push(t);
 for(const rows of groups.values()){
  const income=rows.find(t=>t.earningsEventRole==='income');
  const linked=rows.filter(t=>['payout','withholding','charge'].includes(t.earningsEventRole));
  const purchase=rows.find(t=>t.earningsEventRole==='acquisition');
  const used=linked.reduce((n,t)=>n+t.amount,(purchase?.amount||0)+(purchase?.fee||0));
  if(!income||!['dividend','staking'].includes(income.earningsKind)||new Set(rows.map(t=>t.earningsEventRole)).size!==rows.length||
    money(used)>income.amount||linked.some(t=>t.account!==income.account||t.earningsEventMode!==income.earningsEventMode||!(t.amount>0)||
      (t.earningsEventRole==='payout'?purchase||t.date<income.date||receiptDate(t)<t.date||t.to===income.account:t.date!==income.date)))
   throw Error('Keep earnings, transfers and deductions together within the gross payment.');
 }
}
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
function activePriceRows(s,until=iso()){const active=new Set(ledger(s,until).holdings.filter(h=>!productSymbol40(h.symbol)&&(!v92Enabled(s)||h.symbol!==lendingSymbol)).map(h=>h.symbol)),latest=new Map();for(const t of axis20Ordered(s)){if(t.date>until)break;if(active.has(t.symbol)&&['buy','sell','price'].includes(t.type)&&t.price>0)latest.set(t.symbol,t);}return [...active].sort((a,b)=>a.localeCompare(b)).map(symbol=>({symbol,observation:latest.get(symbol)||null}));}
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
function quoteTargets(s,until=iso()){const groups=new Map(),types=new Map(s.accounts.map(a=>[a.id,a.type]));for(const h of ledger(s,until).holdings){if(productSymbol40(h.symbol)||v92Enabled(s)&&h.symbol===lendingSymbol)continue;let g=groups.get(h.symbol);if(!g){g={symbol:h.symbol,account:h.account,old:h.price,kinds:new Set()};groups.set(h.symbol,g)}g.kinds.add(types.get(h.account)==='Crypto'?'crypto':quoteStockTypes.has(types.get(h.account))?'stock':'manual')}
return [...groups.values()].sort((a,b)=>a.symbol.localeCompare(b.symbol)).map(g=>({...g,kind:g.kinds.size!==1||g.symbol==='ANT'&&!g.kinds.has('stock')?'manual':g.kinds.has('crypto')?(quoteCrypto.has(g.symbol)?'crypto':'manual'):g.kinds.has('stock')&&/^[A-Z][A-Z0-9.\-]{0,14}$/.test(g.symbol)?'stock':'manual'}))}
async function primaryQuote66(target,key,request=fetch,signal){let {symbol,kind}=target;const fail=reason=>({...target,reason});if(kind==='manual')return fail('Manual price required');if(kind==='stock'&&!key)return fail('Stock API key required');let ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);const cancel=()=>ctrl.abort();signal?.addEventListener('abort',cancel,{once:true});try{const url=kind==='crypto'?'https://api.coinbase.com/v2/prices/'+encodeURIComponent(symbol)+'-USD/spot':'https://finnhub.io/api/v1/quote?symbol='+encodeURIComponent(symbol)+'&token='+encodeURIComponent(key);const r=await request(url,{signal:ctrl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});if(!r.ok)return fail(r.status===429?'Rate limit reached':r.status===401||r.status===403?'Provider access denied':'Quote unavailable');const j=await r.json();let value,asOf,source;if(kind==='crypto'){if(j.data?.base!==symbol||j.data?.currency!=='USD')return fail('Currency or symbol mismatch');value=Number(j.data.amount);asOf=new Date().toISOString();source='Coinbase spot'}else{value=Number(j.c);const ts=Number(j.t)*1000;if(!Number.isFinite(ts)||ts<=0||ts>Date.now()+300000||Date.now()-ts>7*86400000)return fail('Missing or stale market timestamp');asOf=new Date(ts).toISOString();source='Finnhub US quote'}if(!Number.isFinite(value)||value<=0)return fail('No valid positive price');return {...target,value,asOf,source}}catch(e){return fail(e.name==='AbortError'?'Request timed out':'Network or provider error')}finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel)}}
// Reserve Twelve Data requests across refreshes, the daily sweep and manual previews.
// Foreground quotes may wait for a slot. The sweep simply continues on the next tick.
const calls66=[];
function slots66(){
 while(calls66.length&&Date.now()-calls66[0]>=61000)calls66.shift();
 return 8-calls66.length;
}
async function reserve66(signal,waiting){
 while(!slots66()){
  if(signal?.aborted)throw Error('Request cancelled');
  waiting?.();
  await new Promise(resolve=>setTimeout(resolve,Math.min(1000,Math.max(1,calls66[0]+61000-Date.now()))));
 }
 if(signal?.aborted)throw Error('Request cancelled');
 calls66.push(Date.now());
}
async function fetchQuote(target,key,historyKey,request=fetch,signal,waiting){
 const primary=await primaryQuote66(target,key,request,signal);
 if(primary.source||target.kind!=='stock'||!historyKey||signal?.aborted)return primary;
 try{
  await reserve66(signal,waiting);
  const close=await window.AxisHistorical.lastClose(target.symbol,historyKey,request,signal);
  return {...target,value:close.price,observed:close.date,source:close.source};
 }catch(e){
  return {...target,reason:'Finnhub · '+primary.reason+' / Twelve Data · '+e.message};
 }
}
function validQuote66(q){
 return Number.isFinite(q.value)&&q.value>0&&(q.observed!==undefined?
  q.kind==='stock'&&window.AxisHistorical.dateOK(q.observed):Number.isFinite(Date.parse(q.asOf)));
}
// Store one automatic valuation per symbol and observation date. Never create missing daily prices.
const dailyQuoteId=(symbol,date)=>'daily-quote-v1:'+date+':'+symbol;
const quoteTime=t=>Date.parse((t?.note||'').match(/Quote time UTC: ([^ |]+)/)?.[1]||'')||0;
function quoteDate(q,today){if(q.observed)return q.observed;if(q.kind==='crypto')return today;let parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(q.asOf));let d=Object.fromEntries(parts.map(x=>[x.type,x.value]));return d.year+'-'+d.month+'-'+d.day;}
function applyQuoteRows(s,rows,today=iso()){
 let eligible=new Map(quoteTargets(s,today).map(x=>[x.symbol,x])),byId=new Map(s.transactions.map(t=>[t.id,t])),updates=new Map(),historical=new Map();
 const existing=new Set(s.transactions.filter(t=>t.type==='price').map(t=>dailyQuoteId(t.symbol,t.date)));
 for(const q of rows){let h=eligible.get(q.symbol);if(!h||h.kind!==q.kind||!q.source||!validQuote66(q))continue;
 let d=quoteDate(q,today);if(d>today||q.symbol==='ANT'&&d<'2026-11-19')continue;
 // On a weekend, a stock quote may belong to a prior session; only record it if a position or trade existed then.
 if(d!==today){if(!historical.has(d))historical.set(d,new Set(ledger(s,d).holdings.map(x=>x.symbol)));if(!historical.get(d).has(q.symbol)&&!s.transactions.some(t=>t.date===d&&t.symbol===q.symbol&&['buy','sell'].includes(t.type)))continue;}
 const k=dailyQuoteId(q.symbol,d),prev=updates.get(k)||byId.get(k);
 if(q.observed?(existing.has(k)||prev):prev&&quoteTime(prev)>=Date.parse(q.asOf))continue;
 const t={id:k,date:d,type:'price',account:prev?.account||h.account,symbol:q.symbol,units:0,price:q.value,fee:0,amount:0,category:'Update market price',note:q.source+(q.observed?' | Historical close':' | Quote time UTC: '+q.asOf)+' | Daily snapshot'};
 updates.set(k,t);
 }
 if(!updates.size)return {next:s,count:0};
 const next={...s,transactions:[...s.transactions.map(t=>updates.get(t.id)||t),...[...updates.values()].filter(t=>!byId.has(t.id))]};validate(next);return {next,count:updates.size};
}
// Calendar history is derived from recorded transactions; absent quotes are null, not synthetic prices.
function dailyAssetHistory(s,end=iso()){
 const ts=s.transactions.filter(t=>trade(t.type)&&t.date<=end).slice().sort(chronological),pos=new Map(),last=new Map(),rows=[],counts={recorded_valuation:0,trade_execution:0,missing:0},names=new Map(s.accounts.map(a=>[a.id,a.name]));
 if(!ts.length)return {format:'folio-daily-history-v1',as_of:end,currency:'USD',coverage:counts,asset_count:0,rows};
 let i=0;const active=()=>new Set([...pos.values()].filter(p=>p.q>0n).map(p=>p.symbol));const move=(account,symbol,delta)=>{const k=JSON.stringify([account,symbol]);let p=pos.get(k)||{account,symbol,q:0n};p.q+=delta;pos.set(k,p)};
 for(let d=ts[0].date;d<=end;d=dayShift(d,1)){
  let syms=active(),today=new Map();while(i<ts.length&&ts[i].date===d){let t=ts[i++];if(t.type!=='price'){syms.add(t.symbol);let q=quantityAtoms(t.units);move(t.account,t.symbol,t.type==='buy'?q:-q);if(t.type==='asset_transfer')move(t.to,t.symbol,q)}if(t.price>0&&t.type!=='asset_transfer'){let ob={date:d,price:t.price,source:t.type==='price'?'recorded_valuation':'trade_execution',id:t.id};today.set(t.symbol,ob);last.set(t.symbol,ob)}}
  for(const symbol of active())syms.add(symbol);for(const symbol of [...syms].sort()){let o=today.get(symbol),prior=last.get(symbol),source=o?.source||'missing',units=Object.fromEntries([...pos.values()].filter(p=>p.symbol===symbol&&p.q>0n).map(p=>[names.get(p.account)||p.account,atomQuantity(p.q)]));counts[source]++;rows.push({date:d,symbol,units_by_account:units,price_usd:o?.price??null,source,source_record_id:o?.id??null,last_known_price_usd:prior?.price??null,last_known_date:prior?.date??null})}
 }
 return {format:'folio-daily-history-v1',as_of:end,currency:'USD',description:'Daily holding calendar. Missing prices are null; last known prices are stale reference values, not observed closes.',coverage:counts,asset_count:new Set(rows.map(r=>r.symbol)).size,rows};
}
function dailyObservations(s,symbol){let byDay=new Map();for(const t of axis20Ordered(s)){if(t.symbol!==symbol||!['buy','sell','price'].includes(t.type)||!(t.price>0))continue;let source=isDailyQuote(t)?(t.note||'').split(' | ')[0]:t.type==='price'?'Recorded price':'Trade price';byDay.set(t.date,{date:t.date,price:t.price,source});}return [...byDay.values()];}

const perfCache=new WeakMap();
function performanceData(s,days=7,end=iso()){
 const start=dayShift(end,-days),key=days+'|'+end;let cache=perfCache.get(s);if(!cache){cache={short:new Map(),long:null};perfCache.set(s,cache);}if(days<=90&&cache.short.has(key)){const result=cache.short.get(key);cache.short.delete(key);cache.short.set(key,result);return result;}if(days>90&&cache.long?.key===key)return cache.long.result;
 const ordered=axis20Ordered(s),investmentEvents=ordered.filter(t=>trade(t.type)),dates=Array.from({length:days+1},(_,i)=>dayShift(start,i)),rows=new Map(),quotes=new Map(),lastDates=new Map(),flows=new Map(),distributions=new Map(),accounts=new Map(s.accounts.map(a=>[a.id,a])),investIds=new Set(s.accounts.filter(a=>quoteStockTypes.has(a.type)||a.type==='Crypto').map(a=>a.id));
 for(const t of ordered)if(trade(t.type)){investIds.add(t.account);if(t.to)investIds.add(t.to)}
 // A stock's latest saved price marks the opening position across market closures.
 // A trade alone can stand in for a quote only back to the previous weekday.
 const savedMarks=new Set(),oldest=days===1?dayShift(end,-5):days===7?dayShift(start,-5):start;
 let priorWeekday=start;
 if(days===1||days===7)while([0,6].includes(new Date(priorWeekday).getUTCDay()))priorWeekday=dayShift(priorWeekday,-1);
 const pairBuys=new Map(ordered.filter(t=>t.type==='buy'&&t.id.endsWith('-trade')).map(t=>[t.id.slice(0,-6),t]));
 const add=(map,k,v)=>map.set(k,(map.get(k)||0)+v),get=(a,sym,position=true)=>{let k=posKey(a,sym);if(!rows.has(k))rows.set(k,{key:k,account:a,symbol:sym,values:Array(days+1).fill(0),marketValues:Array(days+1).fill(0),basisValues:Array(days+1).fill(0),income:0,opening:0,closing:0,stale:false,observedDays:0,missingDays:0});const row=rows.get(k);if(position)row.position=true;return row};
 let cursor=0;const consume=(t,inside)=>{
  if(trade(t.type)){
   if(t.type==='asset_transfer'){if(inside){let v=t.units*(quotes.get(t.symbol)||0);add(flows,posKey(t.account,t.symbol),v);add(flows,posKey(t.to,t.symbol),-v);get(t.account,t.symbol);get(t.to,t.symbol)}return}
   if(t.type==='buy'||t.type==='sell'){if(inside){get(t.account,t.symbol);add(flows,posKey(t.account,t.symbol),t.type==='buy'?-t.amount-t.fee:t.amount-t.fee)}}
   if(t.price>0){if((days===1||days===7)&&!inside){
     if(t.type==='price')savedMarks.add(t.symbol);else savedMarks.delete(t.symbol);
    }
    quotes.set(t.symbol,t.price);lastDates.set(t.symbol,axis13Observation(t))}return;
  }
  if(inside&&investIds.has(t.account)&&t.type==='income'&&['Dividends','Rewards','Investment Rewards','Interest'].includes(catName(s,t))){let sym=null,n=t.note||'',m=/^IBKR paid cash dividend \| ([A-Z0-9.\-]+)$/.exec(n)||/\bDIV:([A-Z0-9.\-]+)\(/.exec(n);if(m)sym=m[1];else if(t.id.endsWith('-receipt')){let b=pairBuys.get(t.id.slice(0,-8));if(b&&b.account===t.account&&b.date===t.date&&Math.abs(b.amount+b.fee-t.amount)<.011)sym=b.symbol}let r=get(t.account,sym||'(Unallocated income)',false);add(distributions,r.key,t.amount);}
 };
 for(let i=0;i<dates.length;i++){
  let d=dates[i];while(cursor<ordered.length&&ordered[cursor].date<=d){let t=ordered[cursor++];consume(t,t.date>start)}
  // Performance only reads holdings. Reuse full snapshots when available.
  let l=axis140ViewRevision(s)?.ledger.get(d)||ledger(s,d,investmentEvents),hold=new Map(l.holdings.map(h=>[posKey(h.account,h.symbol),h]));
  for(const h of l.holdings){let r=get(h.account,h.symbol);if(lastDates.get(h.symbol)===d)r.observedDays++;else r.missingDays++;if(i===0){r.opening=h.value;r.openingQuote=lastDates.get(h.symbol)||'';
   const stock=quoteStockTypes.has(accounts.get(h.account)?.type);
   const priorMark=(days===7||days===1&&stock)&&
    (savedMarks.has(h.symbol)||stock&&r.openingQuote>=priorWeekday);
   r.openingStale=!r.openingQuote||r.openingQuote<oldest||(r.openingQuote<d&&!priorMark);
  }if(i===days)r.closing=h.value;}
  for(const r of rows.values()){let h=hold.get(r.key);r.marketValues[i]=h?.value||0;r.basisValues[i]=h?.basis||0;r.values[i]=money((h?.value||0)-r.opening+(flows.get(r.key)||0)+(distributions.get(r.key)||0));if(i===days){r.income=money(distributions.get(r.key)||0);r.stale=!!h&&(!lastDates.get(r.symbol)||lastDates.get(r.symbol)<d);r.lastPrice=lastDates.get(r.symbol)||'';}}
 }
 const result={dates,rows:[...rows.values()].filter(r=>r.opening||r.closing||r.marketValues.some(v=>v!==0)||r.values.some(v=>v!==0)||r.income),start,end};if(days<=90){cache.short.set(key,result);while(cache.short.size>4)cache.short.delete(cache.short.keys().next().value);}else cache.long={key,result};return result;
}
function combinePerformance(rows,dates){return {values:dates.map((_,i)=>money(rows.reduce((a,r)=>a+r.values[i],0))),marketValues:dates.map((_,i)=>money(rows.reduce((a,r)=>a+r.marketValues[i],0))),basisValues:dates.map((_,i)=>money(rows.reduce((a,r)=>a+r.basisValues[i],0))),income:money(rows.reduce((a,r)=>a+r.income,0)),stale:rows.filter(r=>r.stale).length,openingStale:rows.filter(r=>r.openingStale).length,missingDays:rows.reduce((a,r)=>a+r.missingDays,0),observedDays:rows.reduce((a,r)=>a+r.observedDays,0)};}
// One reporting account. Preserve the posting IDs and existing virtual lending routes.
function coinbaseName31(a){
 return [a.name,...(a.aliases||[])].some(name=>/^(?:[SCI][- ]+)?Coinbase$/i.test(name.trim()))
}
function groups29(s){
 return v7Cached(s,'groups29',()=>{
  if(!v92Enabled(s))return [];
  const vaults=new Map(lendingAccounts(s).map(v=>[v.parent,v])),out=[];
  const parents=s.accounts.filter(a=>vaults.has(a.id)||(['Crypto','Investment','Brokerage'].includes(a.type)&&coinbaseName31(a)));
  for(const a of parents){
   const v=vaults.get(a.id);
   const owner=accountOwner(a),link=s.classificationMetadata?.coinbase29;
   const candidates=s.accounts.filter(x=>x.id!==a.id&&accountOwner(x)===owner&&['Cash','Checking','Digital wallet'].includes(x.type)&&!x.closed&&!x.archived&&(!x.coinbaseParent||x.coinbaseParent===a.id)&&(x.coinbaseParent===a.id||[x.name,...(x.aliases||[])].some(n=>/^(?:[CSI][- ]+)?Coinbase(?: ·)? Cash$/i.test(n.trim()))));
   const linked=link&&[a.name,...(a.aliases||[])].includes(link.parent)&&candidates.find(x=>[x.name,...(x.aliases||[])].includes(link.cash));
   const cash=candidates.find(x=>x.coinbaseParent===a.id)||linked||(candidates.length===1&&owner!=='Unassigned'&&parents.filter(y=>accountOwner(y)===owner).length===1?candidates[0]:null);
   if(v||cash)out.push({a,v,cash});
  }
  return out
 })
}
function scope29(s,accounts){
 const ids=new Set(accounts.map(a=>a.id)),all=[...accounts],market=accounts.some(a=>a.marketOnly);
 for(const {a,v,cash} of groups29(s))if(ids.has(a.id))for(const x of market?[cash]:[v,cash])if(x&&!ids.has(x.id)){ids.add(x.id);all.push(x)}
 return all
}
function grouped29(s){
 const children=new Set(groups29(s).flatMap(g=>[g.v?.id,g.cash?.id]));
 return displayAccounts(s).filter(x=>!children.has(x.id)).map(x=>{const g=groups29(s).find(g=>g.a.id===x.id);return g?{...g.a,aliases:[...(g.a.aliases||[]),g.v?.name||'',g.cash?.name||'',g.v?'Crypto USDC lending':'']}:x})
}
function totals29(s,l){
 const balances={...l.balances},cash={...l.cash};
 for(const g of groups29(s)){
  const id=g.a.id;
  balances[id]=money((balances[id]||0)+(balances[g.v?.id]||0)+(balances[g.cash?.id]||0));
  cash[id]=money((cash[id]||0)+(cash[g.cash?.id]||0))
 }
 return {...l,balances,cash}
}
function provisional29(s,t){return !!v82MetaIndex(s).get(t.id)?.provisional_quantity_or_proceeds}
function history295(s,g,period,end=iso()){
 return axis80Memo(s,['coinbase-history',g.a.id,period,end],()=>{
  const accounts=[g.a],start=period==='all'?dayShift(axis13Range(s,accounts,'all',end).from,-1):dayShift(end,-Number(period));
  const span=Math.round((Date.parse(end)-Date.parse(start))/86400000),steps=Math.max(1,Math.min(span,90));
  const dates=Array.from({length:steps+1},(_,i)=>dayShift(start,Math.round(i*span/steps)));
  const rows=axis13Snapshots(s,accounts,dates),f=axis13Flows(s,accounts,dayShift(start,1),end);
  const flows=f.flows.sort((a,b)=>a.date.localeCompare(b.date));let k=0,net=0;
  return {dates,rows,invalid:f.counts.missingTransfer||rows.some(r=>r.coverage.missing),gain:rows.map(r=>{
   while(k<flows.length&&flows[k].date<=r.date)net+=flows[k++].amount;
   return money(r.value-rows[0].value-net);
  })};
 })
}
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
function lendingAccounts(s){const r=axis140ViewRevision(s);if(r?.lending)return r.lending.map(a=>({...a}));const sources=new Set(s.transactions.filter(t=>t.symbol===lendingSymbol&&['buy','sell','asset_transfer'].includes(t.type)).flatMap(t=>[t.account,t.to]).filter(Boolean));const rows=s.accounts.filter(a=>sources.has(a.id)&&coinbaseName31(a)).map(a=>({...a,id:'view:coinbase-lending:'+a.id,parent:a.id,name:v92Enabled(s)?a.name+' Lending':a.name+' — High Yield',type:'DeFi lending',group:'USDC Lending',opening:0,virtualLending:true}));if(r)r.lending=rows;return r?rows.map(a=>({...a})):rows;}
function componentStatus341(s,a){
 const parent=groups29(s).find(g=>g.cash?.id===a.id)?.a;
 return parent&&(parent.archived||parent.closed)?{...a,archived:true,closed:!!parent.closed}:a;
}
function displayAccounts(s){let extras=lendingAccounts(s),byParent=new Map(extras.map(a=>[a.parent,a]));return s.accounts.flatMap(a=>byParent.has(a.id)?[{...a,name:a.name+' — Crypto'},byParent.get(a.id)]:[componentStatus341(s,a)]);}
function lendingView(s,l){let cash={...l.cash},balances={...l.balances},realizedByAccount={...l.realizedByAccount},map=new Map(lendingAccounts(s).map(a=>[a.parent,a.id]));let holdings=l.holdings.map(h=>map.has(h.account)&&h.symbol===lendingSymbol?{...h,account:map.get(h.account)}:h);for(const [parent,child] of map){let value=money(holdings.filter(h=>h.account===child).reduce((sum,h)=>sum+h.value,0));cash[child]=0;balances[child]=value;balances[parent]=money(balances[parent]-value);let gain=l.realizedByPosition[JSON.stringify([parent,lendingSymbol])]||0;realizedByAccount[child]=gain;realizedByAccount[parent]=(realizedByAccount[parent]||0)-gain;}for(const p of products40(s))realizedByAccount[p.parent]=(realizedByAccount[p.parent]||0)-(l.realizedByPosition[posKey(p.parent,p.id)]||0);
 return {...l,cash,balances,holdings,realizedByAccount};}
function lendingPerformanceRows(s,rows){let map=new Map(lendingAccounts(s).map(a=>[a.parent,a.id]));return rows.filter(r=>!productSymbol40(r.symbol)).map(r=>map.has(r.account)&&r.symbol===lendingSymbol?{...r,account:map.get(r.account),key:JSON.stringify([map.get(r.account),r.symbol])}:r);}
function portfolioAccounts(s){let ids=new Set();for(const t of s.transactions){if(['buy','sell','asset_transfer'].includes(t.type)){ids.add(t.account);if(t.to)ids.add(t.to)}}return grouped29(s).filter(a=>!loanAccount(a)&&!(v92Enabled(s)&&a.virtualLending)&&(a.virtualLending||features40(a).market||a.products40?.length||features40(a).lending||ids.has(a.id)))}
// Account-local allocation and average-cost trading performance, using the same ledger as Invest.
function accountInvestmentSummary(s,a,l=lendingView(s,ledger(s,iso()))){
 const holdings=l.holdings.filter(h=>h.account===a.id&&!productSymbol40(h.symbol)).slice().sort((x,y)=>y.value-x.value||x.symbol.localeCompare(y.symbol));
 const split=!a.virtualLending&&lendingAccounts(s).some(x=>x.parent===a.id),source=a.virtualLending?a.parent:a.id,realizedBySymbol=new Map();
 for(const [key,gain] of Object.entries(l.realizedByPosition)){const [id,symbol]=JSON.parse(key);if(productSymbol40(symbol)||id!==source||(a.virtualLending&&symbol!==lendingSymbol)||(split&&symbol===lendingSymbol))continue;realizedBySymbol.set(symbol,gain);}
 const value=money(holdings.reduce((v,h)=>v+h.value,0)),basis=holdings.reduce((v,h)=>v+h.basis,0),realized=money(l.realizedByAccount[a.id]||0),unrealized=money(value-basis);
 const held=new Set(holdings.map(h=>h.symbol));return {value,basis,realized,unrealized,total:money(value-basis+(l.realizedByAccount[a.id]||0)),holdings:holdings.map(h=>({...h,weight:value?h.value/value*100:0,unrealized:money(h.value-h.basis),realized:money(realizedBySymbol.get(h.symbol)||0)})),closed:[...realizedBySymbol].filter(([symbol])=>!held.has(symbol)).map(([symbol,gain])=>({symbol,realized:money(gain)})).sort((x,y)=>Math.abs(y.realized)-Math.abs(x.realized))};
}
// Lifetime gains stay cumulative even when the visible range starts after a payout.
function accountGainHistory(s,a,period=30,end=iso()){
 return derived341(s,['account-gains',a.id,period,end],()=>{
  const source=a.virtualLending?a.parent:a.id,split=!a.virtualLending&&lendingAccounts(s).some(x=>x.parent===a.id);
  const matches=sym=>a.virtualLending?sym===lendingSymbol:!productSymbol40(sym)&&(!split||sym!==lendingSymbol);
  const rows=axis20Ordered(s).filter(t=>t.date<=end&&trade(t.type)&&matches(t.symbol));
  const trades=rows.filter(t=>t.type!=='price'&&(t.account===source||t.to===source));
  // Replay other accounts' trades in these symbols too, to carry transfer basis and quotes.
  const symbols=new Set(trades.map(t=>t.symbol)),events=rows.filter(t=>symbols.has(t.symbol));
  const ids=new Set(scope29(s,[a]).map(x=>x.id));
  const payouts=incomeRows57(s).filter(p=>ids.has(p.account)&&p.row.date<=end&&
   (a.virtualLending?p.kind==='lending':isDistribution65(p)));
  const first=[trades[0]?.date,payouts[0]?.row.date].filter(Boolean).sort()[0]||null;
  const start=period==='all'?(first?dayShift(first,-1):end):dayShift(end,-Number(period));
  const dates=[],total=[],withoutDividends=[],realized=[],unrealized=[],dividends=[],staking=[];
  for(let d=start;d<=end;d=dayShift(d,1))dates.push(d);
  let cursor=0,paid=0,staked=0;
  axis96Replay(s,dates,events,true).forEach((l,i)=>{
   while(cursor<payouts.length&&payouts[cursor].row.date<=dates[i]){
    const {row:t,kind}=payouts[cursor++];
    if(kind==='staking')staked+=t.amount;
    else paid+=a.virtualLending?receipt19(s,t):t.amount;
   }
   const hs=l.holdings.filter(h=>h.account===source);
   const value=money(hs.reduce((v,h)=>v+h.value,0)),basis=hs.reduce((v,h)=>v+h.basis,0);
   const gain=l.realizedByAccount[source]||0;
   realized.push(money(gain));unrealized.push(money(value-basis));
   dividends.push(a.virtualLending?0:money(paid));staking.push(money(staked));
   withoutDividends.push(money(value-basis+gain+(a.virtualLending?money(paid):0)));
   total.push(money(withoutDividends[i]+dividends[i]+staking[i]));
  });
  return {dates,total,withoutDividends,realized,unrealized,dividends,staking,first};
 });
}
const gainModes58=[['total','Total'],['realized','Realized'],['unrealized','Unrealized']];
const gainRanges58=[[7,'7D'],[30,'30D'],[90,'90D'],[365,'1Y'],['all','All']];
function gainPlot58(key,h,mode,detail,compare=true){
 const {dates}=h;
 return $('div',{className:'chart-frame'},$(ValueChart,{key,values:h[mode],dates,detail,
  labels:[dates[0],dates[Math.floor(dates.length/2)],dates.at(-1)],
  dividends65:h.dividends,staking65:h.staking,withoutDividends:compare&&mode==='total'?h.withoutDividends:null}));
}

function portfolioScope(s,selected){return portfolioAccounts(s).some(a=>a.id===selected)?selected:''}
function performanceBuckets(rows,mode,groups,accounts){let m=new Map();const put=(id,name,r)=>{if(!m.has(id))m.set(id,{id,name,rows:[]});m.get(id).rows.push(r)};for(const r of rows){if(mode==='account')put(r.account,accounts.get(r.account)||r.account,r);else if(mode==='asset')put(r.symbol,r.symbol,r);else for(const g of groups)if(g.symbols.includes(r.symbol))put(g.id,g.name,r);}if(mode==='group')for(const g of groups)if(!m.has(g.id))m.set(g.id,{id:g.id,name:g.name,rows:[]});return [...m.values()]}

function txDisplay(t){return txPrimary(t)+(txSecondary(t)?' · '+txSecondary(t):'')}
function flow(s,m){let ts=s.transactions.filter(t=>t.date.slice(0,7)===m&&t.date<=iso());return {income:ts.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0),expense:ts.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0),ts}}

const AXIS_RELEASE='V89.0';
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
function amountField(value,onChange,{step,max,focus=false}){
 return $('label',{className:'field'},$('span',null,'Amount · USD'),
  $('span',{className:'axis100-amount-input'},$('span',{'aria-hidden':true},'$'),
   $('input',{name:'amount','aria-label':'Amount · USD',type:'number',inputMode:'decimal',value,onChange,autoFocus:focus&&!value&&typeof matchMedia==='function'&&matchMedia('(pointer:fine)').matches,required:true,min:step==='any'?0:.01,max,step,placeholder:'0.00',autoComplete:'off'})));
}
const num=(label,name,value=0,min=0,max=undefined,step='any')=>field(label,name,{type:'number',value,min,max,step});
const card=(title,sub,...children)=>$('section',{className:'card'},$('div',{className:'card-head'},$('div',null,$('h2',null,title),sub&&$('p',{className:'muted'},sub))),...children);
const metric=(label,value,sub,cls='')=>$('div',{className:'metric'},$('span',{className:'eyebrow'},label),$('strong',{className:cls},value),$('small',null,sub));
function chartScale(values){let lo=Math.min(...values),hi=Math.max(...values);if(!Number.isFinite(lo)||!Number.isFinite(hi))return {lo:0,hi:1,ticks:[0,.25,.5,.75,1]};if(lo===hi){let pad=Math.max(1,Math.abs(lo)*.05);lo-=pad;hi+=pad;}let raw=(hi-lo)/4,pow=Math.pow(10,Math.floor(Math.log10(raw))),step=([1,2,2.5,5,10].find(x=>x*pow>=raw)||10)*pow;lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;if(hi<=lo)hi=lo+step;let ticks=Array.from({length:Math.round((hi-lo)/step)+1},(_,i)=>lo+i*step);return {lo,hi,ticks};}
const axisMoney=v=>{let a=Math.abs(v),digits=a>=1?2:4,format=axis80Format({maximumFractionDigits:digits});return (v<0?'−':'')+'$'+(a>=1e6?format.format(a/1e6)+'m':a>=1000?format.format(a/1000)+'k':format.format(a));};
const chartDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
function gainReadout58(caption,total,without,format,label,dividends,staking){
 const detail=label==='payouts'?usd(dividends)+' dividends · '+usd(staking)+' staking':
  label==='staking'?usd(staking)+' in staking rewards':usd(dividends)+' in dividends';
 const row=(label,value,style)=>$('div',{className:'gain-row58 '+style},
  $('span',null,label),$('strong',{className:color181(value)},format(value)));
 return $('div',{className:'chart-readout gains58'},
  $('div',{className:'gain-date58'},$('span',null,caption),$('span',null,detail)),
  row('With '+label,total,'solid58'),row('Without '+label,without,'dashed58'));
}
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
function chart(values,labels,dates,compact=false,currentAmount){return $('div',{className:'chart-frame'},$(ValueChart,{key:JSON.stringify([values.length,labels,values[0],values.at(-1)]),values,labels,dates,compact,currentAmount}))}

function categoryRing(items,kind){
 return $(Axis50Ring,{items,label:'Category distribution',summary:kind});
}

function barPlot(items,{currency=true,empty='No data yet.'}={}){let rows=items.filter(x=>Number.isFinite(x.value)&&Math.abs(x.value)>1e-9);if(!rows.length)return $('p',{className:'empty'},empty);let max=Math.max(...rows.map(x=>Math.abs(x.value)))||1;return $('div',{className:'bars'},rows.sort((a,b)=>Math.abs(b.value)-Math.abs(a.value)).map((x,i)=>$('div',{className:'bar-row',key:x.name},$('div',{className:'bar-head'},$('span',{className:'bar-label'},x.name),$('span',{className:'bar-value',style:{color:x.value>=0?'var(--positive)':'var(--danger)'}},currency?usd(x.value):String(x.value))),$('div',{className:'bar-track'},$('div',{className:'bar-fill',style:{width:(Math.abs(x.value)/max*100).toFixed(1)+'%',background:x.color||(x.value>=0?'var(--positive)':'var(--danger)')}})))))}
function table(head,rows,emptyText='No records yet.'){return rows.length?$('div',{className:'table-scroll'},$('table',null,$('thead',null,$('tr',null,head.map((a,i)=>$('th',{key:i},a)))),$('tbody',null,rows.map((r,i)=>$('tr',{key:i},r.map((c,j)=>$('td',{key:j},c))))))):$('p',{className:'empty'},emptyText)}
function progress(value,max,color){return $('div',{className:'progress'},$('div',{style:{width:`${Math.min(100,Math.max(0,value/max*100))}%`,background:color||(value>max?'#ef8e9a':undefined)}}))}
function projection(p,start){let mr=Math.pow(1+p.rate/100,1/12)-1, vals=[start],v=start;for(let i=1;i<=Math.round(p.years*12);i++){v=v*(1+mr)+p.monthly;if(i%12===0||i===Math.round(p.years*12))vals.push(v)}return vals}

const exchangeFields=['id','date','destinationDate','type','account','to','amount','symbol','units','price','fee','category','note'];
function csvCells28(text){let rows=[],row=[],v='',quoted=false,closed=false;for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){v+='"';i++}else{quoted=false;closed=true}}else v+=c;continue}if(c==='"'&&!v&&!closed){quoted=true;continue}if(c===','||c==='\n'||c==='\r'){row.push(v);v='';closed=false;if(c!==','){if(c==='\r'&&text[i+1]==='\n')i++;rows.push(row);row=[]}continue}if(closed||c==='"')throw Error('Invalid CSV quoting.');v+=c}if(quoted)throw Error('Unclosed CSV quote.');if(v||row.length||closed){row.push(v);rows.push(row)}rows=rows.filter(r=>r.some(x=>x.trim()));return rows}
function parseCSV(text){const rows=csvCells28(text);let head=rows.shift()?.map(x=>x.trim());if(!head||!['date','type','account'].every(k=>head.includes(k))||new Set(head).size!==head.length||head.some(k=>!exchangeFields.includes(k)))throw Error('CSV needs date, type, account and supported column names.');return rows.map(r=>{if(r.length!==head.length)throw Error('CSV column count mismatch.');return Object.fromEntries(head.map((k,i)=>[k,r[i]]))})}
const fingerprint=t=>JSON.stringify(exchangeFields.slice(1).map(k=>t[k]??''));
function parseExchange(text){text=text.replace(/^\uFEFF/,'').trim();if(!text)throw Error('Paste or select a transaction file.');if(text.length>50000000)throw Error('File too large.');let raw,meta=[];if(text[0]==='{'||text[0]==='['){let x=JSON.parse(text);if(!Array.isArray(x)&&(!x||x.format!=='folio-transactions-v1'))throw Error('Unsupported JSON transaction format.');raw=Array.isArray(x)?x:x.transactions;meta=Array.isArray(x)?[]:x.accounts??[];}else raw=parseCSV(text);if(!Array.isArray(raw)||(!raw.length&&!(meta.length&&text.includes('"folio_export_version":7')))||raw.length>50000)throw Error('Import must contain 1–50,000 transactions.');if(!Array.isArray(meta)||meta.length>10000)throw Error('Invalid account list.');const norm=x=>x.trim().toLowerCase(),metadata=new Map();for(const a of meta){if(!a||typeof a.name!=='string'||!a.name.trim()||a.name.length>100||metadata.has(norm(a.name)))throw Error('Invalid or duplicate exported account name.');if(a.type!==undefined&&!types.includes(a.type))throw Error('Invalid exported account type: '+a.name);metadata.set(norm(a.name),a);}return {raw,metadata};}
function accountMatches(s,x){let v=x.trim().toLowerCase();const exact=s.accounts.filter(a=>a.id===x.trim()||[a.name,...(a.aliases||[])].some(n=>n.trim().toLowerCase()===v));return exact.length?exact:s.accounts.filter(a=>a.statementName&&a.statementName.trim().toLowerCase()===v);}
function suggestedType(name){return /credit card|freedom|bilt|discover|rewards|amazon/i.test(name)?'Credit card':/bask|openbank|onepay.savings|hysa/i.test(name)?'HYSA':/saving/i.test(name)?'Savings':/checking|chase/i.test(name)?'Checking':/coinbase|crypto/i.test(name)?'Crypto':/brokerage|interactive brokers/i.test(name)?'Brokerage':'Other';}
function accountReview(s,text){let {raw,metadata}=parseExchange(text),m=new Map();for(const r of raw){if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Invalid transaction record.');for(const x of [...new Set([r.account,...(['transfer','asset_transfer'].includes(r.type)?[r.to]:[]),...(r.earningsSourceAccount?[v102Parent(r.earningsSourceAccount)]:[])])]){if(typeof x!=='string'||!x.trim()||x.trim().length>100)throw Error('Missing or invalid account name.');let name=x.trim(),key=name.toLowerCase(),row=m.get(key);if(row){row.count++;continue;}let matches=accountMatches(s,name),a=metadata.get(key);m.set(key,{name,count:1,matches:matches.map(x=>x.id),type:a?.type||suggestedType(name),declared:!!a?.type});}}let doc;try{doc=JSON.parse(text)}catch{};if(doc?.folio_export_version===7&&doc.full_history===true)for(const [key,a] of metadata){if(!m.has(key))m.set(key,{name:a.name,count:0,matches:accountMatches(s,a.name).map(x=>x.id),type:a.type||suggestedType(a.name),declared:!!a.type});}return [...m.values()].sort((a,b)=>a.name.localeCompare(b.name));}
// exchange preserves original IDs, category definitions and audit metadata.
function axis78ImportAudit(next,doc){if(doc?.activity_audit===undefined)return next;if(doc.full_history!==true||doc.folio_export_version!==7)throw Error('Activity audit history requires a full portable export.');return window.AxisActivityAudit.compact({...next,activityAudit:window.AxisActivityAudit.forLedger(next,next.activityAudit,doc.activity_audit)});}
function prepareAccounts(s,text,choices){
 let incoming92;try{incoming92=JSON.parse(text)}catch{};if(s.transactions.length&&incoming92?.axis19Migration)return preview19(s,incoming92);if(s.transactions.length&&incoming92?.full_history&&incoming92.classification_metadata?.v7_1_travel_review){const target=incoming92.classification_metadata.v7_1_travel_review;if(s.classificationMetadata?.v7_1_travel_review){if(v106SameFullExport(portableExport(s),incoming92)){const next=axis78ImportAudit(s,incoming92);return {next,added:[],updated:[],skipped:s.transactions,newAccounts:[],categoryChanges:0,metadataChanges:0,auditChanges:(next.activityAudit?.length||0)-(s.activityAudit?.length||0),notes:['Matching travel review records; existing financial records unchanged.']};}throw Error('Travel review already applied or locally edited. Full replacement blocked; preserve newer entries and reconcile separately.');}if(v92Enabled(s))return v93Migration(s,incoming92);}if(s.classificationMetadata?.v7_1_travel_review&&incoming92?.full_history&&!incoming92.classification_metadata?.v7_1_travel_review)throw Error('This full export predates your travel review. Your current vault was preserved.');if(s.transactions.length&&incoming92?.full_history&&incoming92.classification_metadata?.v7_0_reorganization&&!v92Enabled(s))return v92Migration(s,incoming92);if(v92Enabled(s)&&incoming92?.full_history&&!incoming92.classification_metadata?.v7_0_reorganization)throw Error('This full export predates your account reorganization. Keep your current vault.');
 let review=accountReview(s,text),newAccounts=[],mapping=new Map(),names=new Set(s.accounts.flatMap(a=>[a.name,...(a.aliases||[])].map(n=>n.trim().toLowerCase()))),{raw,metadata}=parseExchange(text),doc;try{doc=JSON.parse(text)}catch{};
 const portable=doc?.folio_export_version===7,full=portable&&doc.full_history===true,notes=[];if(full&&v90Hierarchy(s)&&!doc.classification_metadata?.activity_hierarchy)throw Error('This export lacks the activity hierarchy. Keep your classified vault and import an export with the same hierarchy.');if(full&&v82Hierarchy(s)&&!doc.classification_metadata?.category_hierarchy)throw Error('This full export predates the current category hierarchy. Use the revised dataset or a separate vault.');
 for(let i=0;i<review.length;i++){let r=review[i],c=choices[i],source=metadata.get(r.name.toLowerCase());if(!c||!c.target)throw Error('Choose an account for '+r.name);
  if(c.target==='create'){if(r.matches.length||names.has(r.name.toLowerCase()))throw Error('Account name already exists: '+r.name);if(!types.includes(c.type))throw Error('Choose a type for '+r.name);
   let a={id:id(),name:r.name,type:c.type,opening:0,owner:accountOwner({name:r.name}),aliases:[],archived:false};
   if(full&&source){if(typeof source.opening!=='number'||!Number.isFinite(source.opening))throw Error('Invalid exported opening balance: '+r.name);if(typeof source.id==='string'&&!s.accounts.concat(newAccounts).some(x=>x.id===source.id))a.id=source.id;a={...source,...a,opening:source.opening,owner:source.owner??a.owner,aliases:source.aliases??[],archived:source.archived??false};if(!Array.isArray(a.aliases)||a.aliases.some(x=>typeof x!=='string'))throw Error('Invalid account aliases');}
   newAccounts.push(a);names.add(r.name.toLowerCase());mapping.set(r.name.toLowerCase(),a.id);
  }else{let a=s.accounts.find(a=>a.id===c.target);if(!a)throw Error('Invalid existing account for '+r.name);mapping.set(r.name.toLowerCase(),a.id);if(full&&source&&source.opening!==a.opening)notes.push('Existing opening balance retained: '+a.name);}
 }
 let mapped=raw.map(r=>({...r,account:mapping.get(r.account.trim().toLowerCase()),...(['transfer','asset_transfer'].includes(r.type)?{to:mapping.get(r.to.trim().toLowerCase())}:{}),...(r.earningsSourceAccount?{earningsSourceAccount:(r.earningsSourceAccount.startsWith(v102LendingPrefix)?v102LendingPrefix:'')+mapping.get(v102Parent(r.earningsSourceAccount).trim().toLowerCase())}:{})}));
 let next={...s,...(full&&!s.accounts.length&&!s.household40&&doc.household40?{household40:doc.household40}:{}),accounts:[...s.accounts,...newAccounts]},categoryChanges=0;
 if(doc?.categories!==undefined){if(!Array.isArray(doc.categories))throw Error('Invalid imported category registry.');const incoming=doc.categories,existing=s.categories||((s.transactions.length||s.accounts.length)?categoryList(s):[]),byName=new Map(existing.map(c=>[c.name,c]));if(new Set(incoming.map(c=>c?.name)).size!==incoming.length)throw Error('Duplicate imported category names.');for(const c of incoming){if(!c||typeof c.name!=='string'||!c.name.trim()||c.name.length>100||!/^#[0-9a-f]{6}$/i.test(c.color)||!['income','expense','review'].includes(c.kind))throw Error('Invalid imported category definition.');if(!byName.has(c.name)){byName.set(c.name,c);categoryChanges++;}else if(!F7.equal(byName.get(c.name),c))notes.push('Existing category definition retained: '+c.name);}next.categories=[...byName.values()];}
 const sourceMeta=doc?.classification_metadata;
 if(sourceMeta!=null&&sourceMeta?.schema!=='folio-category-metadata-v1')throw Error('Unsupported classification metadata schema.');
 // Set the registry mode before validating legacy imports, without applying stale rules.
 if(full&&sourceMeta?.activity_hierarchy&&s.transactions.length&&!v90Hierarchy(s)){const upgrade=v90Migration(s,next,mapped,doc,notes);if(upgrade)return upgrade;throw Error("Use the original source vault or import this file into a separate empty vault.");}
 if(sourceMeta&&!next.classificationMetadata)next.classificationMetadata={schema:sourceMeta.schema,records:[]};
 const useIds=portable||!!sourceMeta;
 let result=portable?portableImport(next,mapped):importPreview(useIds||v90Hierarchy(next)?{...next,autoRules:false}:next,JSON.stringify(mapped),useIds);
 next=result.next;if(useIds){if(s.autoRules===undefined)delete next.autoRules;else next.autoRules=s.autoRules;}
 let metadataChanges=0;if(sourceMeta){if(full&&v82Hierarchy(s)&&sourceMeta.category_hierarchy){const oldById=v82MetaIndex(s),incomingById=new Map(sourceMeta.records.map(r=>[r.transaction_id,r]));for(const t of result.updated||[]){const a=oldById.get(t.id),b=incomingById.get(t.id);if(a&&b&&!F7.equal(a,b))throw Error('Existing classification has changed. Preserve local edits; use a separate vault for this full dataset.');}}if(full&&sourceMeta.category_hierarchy&&!v82Hierarchy(s)&&s.transactions.length){v82CheckMigration(s,next,sourceMeta,doc);next.categories=doc.categories;next.classificationMetadata=sourceMeta;metadataChanges=sourceMeta.records.length;categoryChanges++;notes.push('Approved taxonomy applied; financial records unchanged. Existing legacy budget limits are retained for review.');}else{const merged=F7.mergeMetadata(s.classificationMetadata,sourceMeta);next.classificationMetadata=merged.value;metadataChanges=merged.changes;notes.push(...merged.notes);}}
 if(v90Hierarchy(next)){for(const t of result.added||[]){if(t.type==='price')continue;const r=v82MetaIndex(next).get(t.id),a=v90Activity(next,t);if((r?.activity_type&&!v90Valid(next,{type:r.activity_type,category:r.activity_category,subcategory:r.activity_subcategory}))||!v90Valid(next,a))throw Error('Imported activity lacks a valid classification: '+t.id+'. Supply Type, Category and Subcategory in the JSON export.');if(!r?.activity_type){next=v90Record(next,t,a,null);metadataChanges++;}}}next=axis78ImportAudit(next,doc);const auditChanges=(next.activityAudit?.length||0)-(s.activityAudit?.length||0);if(auditChanges)notes.push(auditChanges+' historical activity audit entries retained; snapshots use original record and account IDs.');validate(next);return {...result,next,newAccounts,categoryChanges,metadataChanges,auditChanges,notes,accountMappings:review.map(r=>({name:r.name,target:next.accounts.find(a=>a.id===mapping.get(r.name.toLowerCase()))?.name,count:r.count}))};
}
function portableImport(s,rows){const existing=new Map(s.transactions.map(t=>[t.id,t])),ids=new Set(),added=[],skipped=[],updated=[];for(const t of rows){if(!t||typeof t.id!=='string'||!t.id.trim()||ids.has(t.id))throw Error('Invalid or duplicate portable transaction ID.');ids.add(t.id);if(!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||!Number.isFinite(Date.parse(t.date))||new Date(t.date).toISOString().slice(0,10)!==t.date||t.date>iso())throw Error('Invalid portable transaction date: '+t.id);const prev=existing.get(t.id);if(prev){if(F7.equal(prev,t)){skipped.push(t);continue;}if(!F7.equal({...v102Strip(prev),category:t.category},v102Strip(t)))throw Error('Existing transaction differs: '+t.id+'. No changes made.');const oldMeta=v102Meta(prev),newMeta=v102Meta(t);if(Object.keys(oldMeta).length&&Object.keys(newMeta).length&&!F7.equal(oldMeta,newMeta))throw Error('Existing earnings attribution differs: '+t.id+'. No changes made.');const merged={...t,...oldMeta};if(F7.equal(prev,merged))skipped.push(prev);else updated.push(merged);}else added.push(t);}const replacements=new Map(updated.map(t=>[t.id,t]));const next={...s,transactions:[...s.transactions.map(t=>replacements.get(t.id)||t),...added]};validate(next);return {next,added,updated,skipped};}
function importPreview(s,text,keepSourceIds=false){let {raw}=parseExchange(text);let seen=new Map(s.transactions.map(t=>[t.id,t])),prints=new Set(s.transactions.map(fingerprint)),added=[],skipped=[],updated=[];
 const account=x=>{if(typeof x!=='string'||!x.trim())throw Error('Missing account name.');let v=x.trim(),matches=s.accounts.filter(a=>[a.name,...(a.aliases||[])].some(n=>n.trim().toLowerCase()===v.toLowerCase()));let direct=s.accounts.find(a=>a.id===v);if(direct)return direct.id;if(matches.length!==1)throw Error('Unknown or ambiguous account: '+v+'. Create or rename the account first.');return matches[0].id};
 const number=(v,label,min=0)=>{if(v===undefined||v===null||v===''||!['string','number'].includes(typeof v)||!Number.isFinite(Number(v))||Number(v)<min||Number(v)>1e12)throw Error('Invalid '+label);return Number(v)};
 raw.forEach((r,i)=>{try{if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Invalid record.');if(Object.keys(r).some(k=>!exchangeFields.includes(k)))throw Error('Unknown field.');let type=r.type;if(!Object.prototype.hasOwnProperty.call(labels,type))throw Error('Unknown transaction type.');let d=r.date;if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d||d>iso())throw Error('Invalid or future date.');let t={id:r.id||id(),date:d,type,account:account(r.account),amount:0,category:r.category||({income:'Other income',expense:'Other',transfer:'Transfer'}[type]||labels[type]),note:r.note||''};if(typeof t.id!=='string'||!t.id.trim()||typeof t.note!=='string'||typeof t.category!=='string')throw Error('Invalid text field.');if(['income','expense'].includes(type)&&!categoryList(s).some(c=>c.name===t.category&&(c.kind===type||c.kind==='review'))&&!['Transport','Health','Fees','Salary','Bonus','Dividend','Personal item sale','Primary Income','Secondary Income','Additional Income','Revenue','Investment inflow - review'].includes(t.category))throw Error('Unsupported category: '+t.category);if(['transfer','asset_transfer'].includes(type))t.to=account(r.to);if(r.destinationDate!=null&&r.destinationDate!==''){if(type!=='transfer'||!validPostingDate(r.destinationDate))throw Error('Invalid receipt date.');t.destinationDate=r.destinationDate;}if(trade(type)){if(typeof r.symbol!=='string'||!r.symbol.trim())throw Error('Missing symbol.');t.symbol=r.symbol.trim().toUpperCase();t.units=type==='price'?0:number(r.units,'units',1e-12);t.price=type==='asset_transfer'?0:number(r.price,'price',1e-12);t.fee=['buy','sell'].includes(type)?money(number(r.fee===''||r.fee==null?0:r.fee,'fee')):0;if(['buy','sell'].includes(type))t.amount=money(t.units*t.price)}else t.amount=money(number(r.amount,'amount',.01));if(s.autoRules)t=applyRule(s,t);let f=fingerprint(t);if(seen.has(t.id)){let prev=seen.get(t.id);if(fingerprint(prev)!==f){if(fingerprint({...prev,category:t.category})!==f)throw Error('Existing ID has different financial details. Edit the original manually.');updated.push(t);seen.set(t.id,t);return;}skipped.push(t);return}if(prints.has(f)&&!(keepSourceIds&&r.id)){skipped.push(t);return}seen.set(t.id,t);prints.add(f);added.push(t)}catch(e){throw Error('Row '+(i+1)+': '+e.message)}});let replacements=new Map(updated.map(t=>[t.id,t]));let next={...s,transactions:[...s.transactions.map(t=>replacements.has(t.id)?{...t,category:replacements.get(t.id).category}:t),...added]};validate(next);return {added,skipped,updated,next};}
function categoryMigrationPreview(s,p){
 if(!Array.isArray(p.originals)||!Array.isArray(p.replacements)||!Array.isArray(p.accounts)||!Array.isArray(p.categories)||!p.originals.length)throw Error('Invalid category migration.');
 const om=new Map(p.originals.map(t=>[t.id,t])),rm=new Map(p.replacements.map(t=>[t.id,t]));if(om.size!==p.originals.length||rm.size!==p.replacements.length||[...rm.keys()].some(k=>!om.has(k)))throw Error('Invalid migration IDs.');
 const names=new Map(s.accounts.map(a=>[a.id,a.name])),current=new Map(s.transactions.map(t=>[t.id,t]));const normalizeNamed=t=>{let x={...t};if(trade(x.type)){x.units=x.type==='price'?0:Number(x.units);x.price=x.type==='asset_transfer'?0:Number(x.price);x.fee=['buy','sell'].includes(x.type)?money(Number(x.fee||0)):0;x.amount=['buy','sell'].includes(x.type)?money(x.units*x.price):0;}else{x.amount=money(Number(x.amount));}return x;};
 const named=t=>normalizeNamed({...t,account:names.get(t.account),...(t.to?{to:names.get(t.to)}:{})});const matches=(a,b)=>!!a&&!!b&&fingerprint(named(a))===fingerprint(normalizeNamed(b));
 if([...om.keys()].every(k=>rm.has(k)?matches(current.get(k),rm.get(k)):!current.has(k)))return {next:s,already:true,count:0,newAccounts:0};
 for(const [k,t] of om)if(!matches(current.get(k),t))throw Error('Migration stopped: original record differs or is missing ('+k+'). No changes made.');
 let accounts=s.accounts.slice(),byName=new Map(accounts.map(a=>[a.name,a.id])),newAccounts=0;for(const a of p.accounts){if(!byName.has(a.name)){if(!/^Loan (receivable|payable) · /.test(a.name))throw Error('Missing existing account: '+a.name);let acc={id:id(),name:a.name,type:a.type,opening:0,owner:'Unassigned',aliases:[],archived:false};accounts.push(acc);byName.set(a.name,acc.id);newAccounts++;}}
 const getAccount=name=>{if(!byName.has(name))throw Error('Unknown account '+name);return byName.get(name);};
 let transactions=s.transactions.flatMap(t=>{if(!om.has(t.id))return [t];if(!rm.has(t.id))return [];let r=normalizeNamed(rm.get(t.id));r.account=getAccount(r.account);if(r.to)r.to=getAccount(r.to);return [r];});
 const oldToNew={Utilities:'Utilities & Communications',Groceries:'Groceries & Household Supplies',Dining:'Dining & Social',Household:'Home & Furniture',Healthcare:'Health & Fitness',Shopping:'Personal Shopping & Care',Entertainment:'Entertainment & Hobbies',Subscriptions:'Subscriptions & Software','Gifts & Family':'Gifts & Family Support','Taxes & Fees':'Taxes & Financial Fees',Other:'Other & Unclassified',Lifestyle:'Other & Unclassified','Other income':'Other Income','Additional work':'Secondary Employment',Scholarships:'Scholarships & Grants','Gifts received':'Gifts & Family Support received',Rewards:'Cashback & Rewards'};
 const newNames=new Set(p.categories.map(c=>c.name)),oldUsed=new Set(transactions.filter(t=>['income','expense'].includes(t.type)).map(t=>t.category));let categories=[...p.categories,...categoryList(s).filter(c=>!newNames.has(c.name)&&oldUsed.has(c.name))];
 let budgetMap=new Map();for(const b of s.budgets){let k=oldToNew[b.category]||b.category;budgetMap.set(k,(budgetMap.get(k)||0)+b.limit);}
 const next={...s,accounts,transactions,categories,budgets:[...budgetMap].map(([category,limit])=>({category,limit})),classificationMetadata:p.classification_metadata||null};
 // Disable stale rules; they could silently restore legacy categories. Preserve them for manual review.
 if(s.rules?.length){next.preMigrationRules=s.rules;next.rules=[];next.autoRules=false;}delete next.lastImport;
 validate(next);const a=ledger(s),b=ledger(next);for(const k of Object.keys(a.balances))if(a.balances[k]!==b.balances[k])throw Error('Migration would change an existing account balance. No changes made.');if(net(s)!==net(next))throw Error('Migration would change net worth. No changes made.');
 const sortHold=x=>JSON.stringify(x.slice().sort((a,b)=>(a.account+'|'+a.symbol).localeCompare(b.account+'|'+b.symbol)));if(sortHold(a.holdings)!==sortHold(b.holdings)||a.realized!==b.realized)throw Error('Migration would change investment positions. No changes made.');
 return {next,already:false,count:om.size,newAccounts};
}

function reconciliationPreview(s,text){const p=JSON.parse(text);if(p?.format==='folio-balance-correction-v1')return balanceCorrectionPreview(s,p);if(p?.format==='folio-category-migration-v1')return categoryMigrationPreview(s,p);if(p?.format!=='folio-reconciliation-patch-v1'||!Array.isArray(p.originals)||!Array.isArray(p.replacements)||!Array.isArray(p.accounts)||!p.originals.length)throw Error('Invalid reconciliation patch.');const map=new Map(s.transactions.map(t=>[t.id,t])), names=new Map(s.accounts.map(a=>[a.id,a.name])), orig=new Map(p.originals.map(t=>[t.id,t])), nextMap=new Map(p.replacements.map(t=>[t.id,t]));if(orig.size!==p.originals.length||nextMap.size!==p.replacements.length||[...nextMap.keys()].some(k=>!orig.has(k)))throw Error('Invalid reconciliation IDs.');const named=t=>({...t,account:names.get(t.account),...(t.to?{to:names.get(t.to)}:{})});const matches=(a,b)=>!!a&&!!b&&fingerprint(named(a))===fingerprint(b);if([...orig.keys()].every(k=>nextMap.has(k)?matches(map.get(k),nextMap.get(k)):!map.has(k)))return {next:s,already:true,count:0};for(const [k,t] of orig){if(!matches(map.get(k),t))throw Error('Patch stopped: original record differs or is missing ('+k+'). No changes made. Use the latest matching ledger or reconcile that record first.');}const base={...s,autoRules:false,transactions:s.transactions.filter(t=>!orig.has(t.id))};const payload=JSON.stringify({format:'folio-transactions-v1',accounts:p.accounts,transactions:p.replacements});const rows=accountReview(base,payload), choices=rows.map(r=>{if(r.matches.length>1)throw Error('Ambiguous account: '+r.name);if(!r.matches.length&&!/^Loan (receivable|payable) · /.test(r.name))throw Error('Missing existing account: '+r.name);return {target:r.matches[0]||'create',type:r.type}});const result=prepareAccounts(base,payload,choices);if(result.added.length!==p.replacements.length)throw Error('Patch skipped a replacement; no changes made.');let next={...result.next};if(s.autoRules===undefined)delete next.autoRules;else next.autoRules=s.autoRules;delete next.lastImport;const a=ledger(s),b=ledger(next);for(const k of Object.keys(a.balances))if(a.balances[k]!==b.balances[k])throw Error('Patch would change an existing account balance. No changes made.');if(net(s)!==net(next))throw Error('Patch would change total net worth. No changes made.');if(JSON.stringify(a.holdings)!==JSON.stringify(b.holdings)||a.realized!==b.realized)throw Error('Patch would change investment records. No changes made.');validate(next);return {next,already:false,count:p.originals.length,newAccounts:result.newAccounts.length};}
function exchangeRows(s,from,to,account){const names=Object.fromEntries(s.accounts.map(a=>[a.id,a.name]));return s.transactions.filter(t=>dateMatches(t,from,to,account)&&(!account||t.account===account||t.to===account)).map(t=>{let r={};for(let k of exchangeFields)if(t[k]!==undefined)r[k]=k==='account'||k==='to'?names[t[k]]:t[k];return r})}
function exchangeAccounts(s,rows){let refs=new Set(rows.flatMap(r=>[r.account,r.to].filter(Boolean)));return s.accounts.filter(a=>refs.has(a.name)).map(a=>({name:a.name,type:a.type}));}
function portableExport(s,from,to,account){if(window.AxisActivityAudit)s=window.AxisActivityAudit.compact(s);const full=!from&&!to&&!account,names=new Map(s.accounts.map(a=>[a.id,a.name])),rows=s.transactions.filter(t=>dateMatches(t,from,to,account)&&(!account||t.account===account||t.to===account)),refs=new Set(rows.flatMap(t=>[t.account,t.to,v102Parent(t.earningsSourceAccount)].filter(Boolean))),ids=new Set(rows.map(t=>t.id));return {format:'folio-transactions-v1',folio_export_version:7,full_history:full,...(full&&s.household40?{household40:s.household40}:{}),accounts:s.accounts.filter(a=>full||refs.has(a.id)).map(a=>full?{...a}:{name:a.name,type:a.type}),transactions:rows.map(t=>({...t,account:names.get(t.account),...(t.to?{to:names.get(t.to)}:{}),...(t.earningsSourceAccount?{earningsSourceAccount:(t.earningsSourceAccount.startsWith(v102LendingPrefix)?v102LendingPrefix:'')+names.get(v102Parent(t.earningsSourceAccount))}:{})})),categories:s.categories||categoryList(s),...(full&&s.activityAudit?{activity_audit:s.activityAudit}:{}),...(s.classificationMetadata?{classification_metadata:F7.selectMetadata(s.classificationMetadata,ids,full)}:{})};}
const hasExchangeChanges=p=>!!(p&&(p.added.length||p.updated?.length||p.newAccounts?.length||p.categoryChanges||p.metadataChanges||p.auditChanges));
function exchangeCSV(rows){const cell=x=>'"'+String(x??'').replace(/"/g,'""')+'"';return [exchangeFields.join(','),...rows.map(r=>exchangeFields.map(k=>cell(r[k])).join(','))].join('\r\n')}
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
function v6NetHistory(s,z){if(!v6Owner(z))return history(s,z.period,z.historyFrom,z.historyTo);const key=JSON.stringify([z.period,z.historyFrom,z.historyTo,v6Owner(z),iso()]);let cache=v6HistoryCache.get(s);if(!cache){cache=new Map();v6HistoryCache.set(s,cache)}return F6.boundedCache(cache,key,()=>historyCompute(s,z.period,z.historyFrom,z.historyTo,v6Scope(s,z)),8);}
// attribute income to its economic source, independently of its posting account.
const v102LendingPrefix='view:coinbase-lending:',v102Kinds=new Set(['interest','dividend','staking','lending']),v102Fields=['earningsSourceAccount','earningsKind','earningsAttribution'];
const v102Parent=x=>typeof x==='string'&&x.startsWith(v102LendingPrefix)?x.slice(v102LendingPrefix.length):x;
const v102Strip=t=>{const x={...t};for(const k of v102Fields)delete x[k];return x;};
const v102Meta=t=>Object.fromEntries(v102Fields.filter(k=>t[k]!==undefined).map(k=>[k,t[k]]));
function v102LegacyExport(doc){return {...doc,transactions:doc.transactions.map(t=>t.earningsAttribution==='auto-v1'?v102Strip(t):t)};}
function v102SameFullExport(current,incoming){const byId=new Map(current.transactions.map(t=>[t.id,t]));const filled={...incoming,transactions:incoming.transactions.map(t=>{const prior=byId.get(t.id);return prior&&!v102Fields.some(k=>t[k]!==undefined)?{...t,...v102Meta(prior)}:t;})};return v92Fingerprint(current)===v92Fingerprint(filled);}
function v102Context(s){const rows=displayAccounts(s);return {rows,accounts:new Map(rows.map(a=>[a.id,a])),loans:loanIds(s),lending:rows.filter(a=>a.virtualLending),investments:new Set(portfolioAccounts(s).map(a=>a.id))};}
function v102Infer(s,t,ctx){
 if(t.type!=='income')return null;
 const a=v90Hierarchy(s)?v90Activity(s,t,ctx.loans):null,c=catName(s,t),note=(t.note||'').trim(),posted=ctx.accounts.get(t.account);
 if(!posted||a?.excluded||a&&a.type!=='Income'||!a&&(isRecovery(c)||nonOperating.has(c)||reviewed(t)))return null;
 const interest=a?a.category==='Investments'&&a.subcategory==='Interest':c==='Interest';
 const dividend=a?a.category==='Investments'&&a.subcategory==='Dividends':['Dividend','Dividends'].includes(c);
 const reward=a?a.category==='Investments'&&['Rewards','Staking','Lending'].includes(a.subcategory):['Rewards','Investment Rewards'].includes(c);
 const classifiedKind=a?.type==='Income'&&a.category==='Investments'?v107EarningKind(a.subcategory):'';
 if(classifiedKind&&t.earningsKind===classifiedKind&&t.earningsAttribution==='auto-v1'&&t.earningsSourceAccount){const source=ctx.accounts.get(t.earningsSourceAccount)||ctx.accounts.get(v102Parent(t.earningsSourceAccount));if(source&&accountOwner(source)===accountOwner(posted))return v102Meta(t);}
 const lending=ctx.lending.filter(x=>accountOwner(x)===accountOwner(posted)&&(x.parent===posted.id||/^(?:[SC][- ]+)?Coinbase(?: ·)? Cash$/i.test(posted.name)));
 const knownLending=/^(?:Retail Defi Lend (?:Reward Payout|Claim Rewards)|Claimed lending reward|Coinbase One lending reward|Coinbase lending reward|Lending reward)(?:\b|$)/i.test(note);
 if((reward||interest)&&classifiedKind!=='staking'&&lending.length===1&&(knownLending||classifiedKind==='lending'))return {earningsSourceAccount:lending[0].id,earningsKind:'lending',earningsAttribution:'auto-v1'};
 if((reward||interest)&&knownLending&&t.earningsAttribution==='auto-v1'&&t.earningsKind==='lending'&&t.earningsSourceAccount?.startsWith(v102LendingPrefix)&&!ctx.accounts.has(t.earningsSourceAccount)){const parent=ctx.accounts.get(v102Parent(t.earningsSourceAccount));if(parent?.type==='Crypto'&&accountOwner(parent)===accountOwner(posted))return v102Meta(t);}
 if((reward||interest)&&classifiedKind!=='lending'&&(/^Staking Income(?:\b|$)/i.test(note)||classifiedKind==='staking')){
  const crypto=ctx.rows.filter(x=>x.type==='Crypto'&&accountOwner(x)===accountOwner(posted)&&(x.id===posted.id||lending.some(l=>l.parent===x.id)));
  if(crypto.length===1)return {earningsSourceAccount:crypto[0].id,earningsKind:'staking',earningsAttribution:'auto-v1'};
 }
 if(interest&&(['Savings','HYSA','CD'].includes(posted.type)||ctx.investments.has(posted.id)||/Credit[- ]Builder/i.test(posted.name)))return {earningsSourceAccount:posted.id,earningsKind:'interest',earningsAttribution:'auto-v1'};
 if(dividend&&ctx.investments.has(posted.id))return {earningsSourceAccount:posted.id,earningsKind:'dividend',earningsAttribution:'auto-v1'};
 return null;
}
function v102Effective(s,t,ctx){
 if(t.type!=='income')return null;
 // Explicit metadata imported from a reviewed source takes precedence; automatic metadata is re-evaluated after edits.
 if(t.earningsSourceAccount&&t.earningsAttribution!=='auto-v1'){
  const a=v90Hierarchy(s)?v90Activity(s,t,ctx.loans):null,c=catName(s,t);
  return ctx.accounts.has(t.earningsSourceAccount)&&v102Kinds.has(t.earningsKind)&&!a?.excluded&&(!a||a.type==='Income'&&a.category==='Investments')&&!isRecovery(c)&&!nonOperating.has(c)?v102Meta(t):null;
 }
 return v102Infer(s,t,ctx);
}
function v102Migrate(s){const ctx=v102Context(s);let changed=false;const transactions=s.transactions.map(t=>{if(t.type!=='income'&&v102Fields.every(k=>t[k]===undefined))return t;const inferred=v102Effective(s,t,ctx);const scalar=v102Fields.every(k=>(t[k]===undefined||typeof t[k]==='string')&&(inferred?.[k]===undefined||typeof inferred[k]==='string'));if(scalar?v102Fields.every(k=>t[k]===inferred?.[k]):F7.equal(v102Meta(t),inferred||{}))return t;if(t.earningsSourceAccount&&t.earningsAttribution!=='auto-v1'&&t.type==='income')return t;changed=true;return {...v102Strip(t),...(inferred||{})};});return changed?{...s,transactions}:s;}
function v102Rewards(s,source,until=iso()){const ctx=v102Context(s);return money(s.transactions.reduce((v,t)=>{if(t.date>until||t.type!=='income')return v;const e=v102Effective(s,t,ctx);return v+(e?.earningsSourceAccount===source&&e.earningsKind==='lending'?receipt19(s,t):0)},0));}
function investmentFee31(s,t,activity){
 if(t.type!=='expense')return false;
 if(activity)return !activity.excluded&&activity.type==='Expense'&&activity.category==='Taxes & Fees'&&activity.subcategory==='Financial Fees';
 return ['Financial Fees','Taxes & Financial Fees','Investment fees'].includes(catName(s,t))
}
function v101AccountGrowth(s,rows,l,inv,until=iso()){
 const settlement=new Map(groups29(s).filter(g=>g.cash).map(g=>[g.cash.id,g.a.id]));
 const result=new Map(),ctx=v102Context(s),investmentIds=new Set(rows.filter(a=>!a.archived&&a.type!=='Credit card'&&inv.has(a.id)).map(a=>a.id)),savingIds=new Set(rows.filter(a=>!a.archived&&!inv.has(a.id)&&['Savings','HYSA','CD'].includes(a.type)).map(a=>a.id));
 for(const a of rows){if(investmentIds.has(a.id))result.set(a.id,accountInvestmentSummary(s,a,l).total+products40(s).filter(p=>p.parent===a.id).reduce((n,p)=>n+balance40(s,p,until).change,0));else if(savingIds.has(a.id))result.set(a.id,0);}
 for(const t of s.transactions){if(t.date>until||!['income','expense'].includes(t.type))continue;
  if(t.type==='income'){const e=v102Effective(s,t,ctx),source=e?.earningsSourceAccount;if(result.has(source))result.set(source,result.get(source)+t.amount);continue;}
  const id=settlement.get(t.account)||t.account;
  if(investmentIds.has(id)&&investmentFee31(s,t,v90Hierarchy(s)?v90Activity(s,t,ctx.loans):null))
   result.set(id,result.get(id)-t.amount);
 }
 for(const [id,v] of result)result.set(id,money(v));for(const a of rows)if(a.virtualLending&&result.has(a.id))result.set(a.id,lending19(s,a,until).total);for(const g of groups29(s))if(result.has(g.a.id)){
 const q=g.v?lending19(s,g.v,until):{total:0};
 result.set(g.a.id,money(result.get(g.a.id)+q.total+(g.cash?axis44Income(s,[g.cash],'0001-01-01',until).total:0)))
 }return result;
}
function v101GrowthValue(balance,r,group=false){
 return $('span',{className:'v101-account-amount'},$(group?'strong':'span',{className:'v101-balance'},usd(balance)),r&&$('small',{className:'v111-growth '+color181(r.gain),title:quality41(r),'aria-label':(r.k==='all'?'Lifetime':label41(r.k))+' net earnings and investment growth '+amount41(r)},amount41(r)+' · '+label41(r.k)));
}
function accountCaption84(s,z,a){
 const owner=accountOwner(a);
 return (members40(s).length>1&&owner!==v6Owner(z)?owner+' · ':'')+a.type;
}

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
function axis80Memo(s,key,make){let c=axis80ViewCache.get(s);if(!c){c=new Map();axis80ViewCache.set(s,c);}return F6.boundedCache(c,JSON.stringify([iso(),key]),make,16);}
function axis80Snapshot(s,end=iso()){return axis80Memo(s,['snapshot',end],()=>{const raw=ledger(s,end);return {raw,l:lendingView(s,raw)};});}
function axis80DashboardModel(s,z,end=iso()){const period=v111Pref('period');return axis80Memo(s,['dashboard',v6Owner(z),period,end],()=>{const {raw,l:split}=axis80Snapshot(s,end),l=totals29(s,split),ids=v6Scope(s,z),rows=grouped29(s).filter(a=>!a.archived&&!loanAccount(a)&&v6OwnerMatch(a,z)),inv=new Set(portfolioAccounts(s).map(a=>a.id)),d=v86Distribution(s,z,split),g=v111Growth(s,z,raw,period,end),returns=v113DashboardReturns(s,rows,l,inv,period,end);return {raw,l,ids,rows,inv,d,g,returns,transit:scopedTransit(raw,ids)};});}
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
function coverage313(p){
 if(!p.carried)return '';
 return [p.included+' of '+p.count+' included',
  p.missingCurrent.length&&'Missing current price for '+p.missingCurrent.join(', '),
  p.missingOpening.length&&'Missing comparison price for '+p.missingOpening.join(', ')
 ].filter(Boolean).join(' · ')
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
function trading27(s,z,end=iso()){
 return v7Cached(s,JSON.stringify(['trading27',v6Owner(z),end]),()=>{
  const rows=v7Cached(s,'comparison27-'+end,()=>v8PeriodComparison(s,end)).filter(r=>v6OwnerMatch(r.a,z)&&(!r.a.archived||Math.abs(r.value)>.005||r.daily.has||r.weekly.has||r.daily.carried||r.weekly.carried));
  const sum=k=>rows.some(r=>r[k].has)?money(rows.reduce((n,r)=>n+(r[k].gain??0),0)):null;
  return {rows,day:sum('daily'),week:sum('weekly')};
 });
}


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
function v82Hierarchy(s){const h=s?.classificationMetadata?.category_hierarchy;return h&&h.expense&&h.income?h:null;}
const v82MetaCache=new WeakMap();
function v82MetaIndex(s){const m=s.classificationMetadata;if(!m)return new Map();let idx=v82MetaCache.get(m);if(!idx){idx=new Map((m.records||[]).map(r=>[r.transaction_id,r]));v82MetaCache.set(m,idx)}return idx;}
function v82SubOptions(s,c){const h=v82Hierarchy(s);if(!h)return [];return (isRecovery(c)?h.expense[recoveryTarget(c)]:h.expense[c]||h.income[c])||[];}
function v82Subcategory(s,t){if(!v82Hierarchy(s))return '';const r=v82MetaIndex(s).get(t.id),opts=v82SubOptions(s,t.category);return r&&r.category===t.category&&opts.includes(r.subcategory)?r.subcategory:'';}
function v82RecordEdit(s,t,sub,old){if(v90Hierarchy(s)){if(t.type==='price')return s;const a=v90Activity(s,t),r=v82MetaIndex(s).get(t.id);if(old&&old.category!==t.category){const tmp={...s,classificationMetadata:{...s.classificationMetadata,records:s.classificationMetadata.records.filter(x=>x.transaction_id!==t.id)}};Object.assign(a,v90Activity(tmp,t));}if(a.category==='Reimbursements')return v90Record(s,t,a,old,sub);if(v90Hierarchy(s)[a.type]?.[a.category]?.includes(sub))a.subcategory=sub;return v90Record(s,t,a,old);}const m=s.classificationMetadata,prev=v82MetaIndex(s).get(t.id),opts=v82SubOptions(s,t.category);if(sub!==undefined&&sub!==''&&!opts.includes(sub))throw Error('Choose a valid subcategory.');let val=opts.includes(sub)?sub:sub===undefined&&prev?.category===t.category&&opts.includes(prev.subcategory)?prev.subcategory:opts.length===1?opts[0]:'';if(prev&&prev.category===t.category&&prev.subcategory===val&&old&&old.date===t.date&&old.account===t.account&&old.type===t.type)return s;const change={economic_type:prev?.economic_type||'',category:prev?.category??old?.category??'',subcategory:prev?.subcategory??'',date:prev?.date??old?.date??'',source_account:prev?.source_account??'',changed_at:new Date().toISOString()};const record={...prev,transaction_id:t.id,date:t.date,source_account:s.accounts.find(a=>a.id===t.account)?.name||'',account_owner:accountOwner(s.accounts.find(a=>a.id===t.account)),category:t.category,subcategory:val,...(!prev?{classification_basis:'Manual entry',economic_type:isRecovery(t.category)?'Reimbursement':t.type==='expense'?'Expense':t.type==='income'?'Income':'Financial operation'}:{}),...(old&&old.type!==t.type||old&&isRecovery(old.category)!==isRecovery(t.category)?{economic_type:isRecovery(t.category)?'Reimbursement':t.type==='expense'?'Expense':t.type==='income'?'Income':'Financial operation'}:{}),...(prev?{local_classification_history:[change]}:{})};return {...s,classificationMetadata:{...m,records:prev?m.records.map(r=>r.transaction_id===t.id?record:r):[...(m.records||[]),record]}};}
function v82CheckMigration(s,next,source,doc){if(!s.classificationMetadata||!source.category_simplification||s.transactions.length!==next.transactions.length||next.accounts.length!==s.accounts.length)throw Error('The current vault is not the exact source dataset. Import into a separate empty vault.');const before=new Map(s.transactions.map(t=>[t.id,t])),oldRecords=v82MetaIndex(s),newRecords=new Map(source.records.map(r=>[r.transaction_id,r]));if(oldRecords.size!==newRecords.size)throw Error('Audit records differ; use a separate empty vault.');for(const t of next.transactions){const old=before.get(t.id),a=oldRecords.get(t.id),b=newRecords.get(t.id);if(!old||!F7.equal({...old,category:t.category},t)||!a||!b)throw Error('Financial or audit record differs; use a separate empty vault.');const {pre_simplification_classification:prior,...rest}=b;if(prior){if(prior.category!==a.category||(prior.subcategory??null)!==(a.subcategory??null))throw Error('Existing classification differs; use a separate empty vault.');const reverted={...rest,category:a.category};if(prior.subcategory_field_present)reverted.subcategory=a.subcategory;else delete reverted.subcategory;if(!F7.equal(a,reverted))throw Error('Existing audit information differs; use a separate empty vault.');}else if(!F7.equal(a,b))throw Error('Existing audit information differs; use a separate empty vault.');}for(const [k,v] of Object.entries(s.classificationMetadata)){if(['records','expense_categories','income_categories'].includes(k))continue;if(!F7.equal(v,source[k]))throw Error('Existing audit field differs: '+k);}for(const a of s.accounts){const incoming=doc.accounts.find(x=>x.name===a.name);if(!incoming||incoming.opening!==a.opening||incoming.type!==a.type)throw Error('Account definitions differ; use a separate empty vault.');}}
class V82CategoryFields extends R.Component{constructor(p){super(p);const {s,type,initial,reimbursement}=p,opts=v891EditorOptions(s,type,initial,reimbursement);this.state={cat:opts.includes(initial.category)?initial.category:opts[0]||'',sub:v82Subcategory(s,initial)};}render(){const {s,type,initial,reimbursement}=this.props,{cat,sub}=this.state,opts=v891EditorOptions(s,type,initial,reimbursement),subs=v82SubOptions(s,cat),value=subs.length===1?subs[0]:subs.includes(sub)?sub:'';return $('div',{className:'stack v82-classification'},$('label',{className:'field'},$('span',null,'Category'),$('select',{name:'category',value:cat,required:true,onChange:e=>this.setState({cat:e.target.value,sub:''})},categorySelectOptions(opts,type,s))),subs.length===1?$('input',{type:'hidden',name:'subcategory',value}):subs.length>1?$('label',{className:'field'},$('span',null,'Subcategory'),$('select',{name:'subcategory',value,onChange:e=>this.setState({sub:e.target.value})},$('option',{value:''},'Unspecified'),...subs.map(x=>$('option',{key:x,value:x},x)))):null);}}

function v82CategoryTotals(s,ts,kind,includeEmpty=false){const h=v82Hierarchy(s);if(!h)return [];const map=new Map(),make=c=>({name:c,color:categoryColor(s,c),value:0,rows:[],gross:0,recovered:0,sub:new Map()});for(const c of Object.keys(h[kind]))map.set(c,make(c));for(const t of ts){const c=catName(s,t),a=v90Hierarchy(s)?v90Activity(s,t):null,refund=kind==='expense'&&(a?a.category==='Reimbursements':t.type==='income'&&isRecovery(c));if(kind==='income'?!incomeCategoryMatch(s,t):!isClassifiedExpense(s,t))continue;const key=refund?(a?a.subcategory:recoveryTarget(c)||'General reimbursement'):c;if(!map.has(key))map.set(key,make(key));const g=map.get(key),sub=refund&&a?(v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory||''):v82Subcategory(s,t),v=refund?(t.type==='income'?-t.amount:t.amount):t.amount;g.value+=v;if(refund)g.recovered-=v;else g.gross+=t.amount;g.sub.set(sub,(g.sub.get(sub)||0)+v);}for(const g of map.values()){g.value=money(g.value);g.gross=money(g.gross);g.recovered=money(g.recovered);g.rows=[...g.sub].map(([key,value])=>({name:key||'Unspecified',key,value:money(value),color:g.color})).sort((a,b)=>b.value-a.value);delete g.sub;}return [...map.values()].filter(x=>includeEmpty||x.rows.length);}
function v82Drill(app,kind,range,category,sub=null){app.go('transactions',{...activityDefaults,...range,activityCategory:category,activitySubcategory:sub,activityBudgetNet:kind==='expense',activityIncomeDetail:kind==='income'});}
function v82Rows(app,groups,kind,range,budgets=null,limitMultiplier=1){return $('div',{className:'category-list'},...groups.map(g=>{const b=budgets?.find(b=>b.category===g.name),suffix=budgets?' / '+(b?usd(money(b.limit*limitMultiplier)):'No limit set'):'';return $('details',{className:'category-group-row',key:g.name},$('summary',null,app.categoryLine(g,suffix),$('span',{className:'category-chevron','aria-hidden':true},'›')),$('div',{className:'category-children'},b&&b.limit>0&&progress(g.value,b.limit*limitMultiplier,g.value>b.limit*limitMultiplier?'#b65b5b':g.color),g.recovered>0&&$('p',{className:'fine'},'Reimbursements: '+usd(g.recovered)),button('View transactions',()=>v82Drill(app,kind,range,g.name),'text'),...(budgets?[button(b?'Edit monthly limit':'Set monthly limit',()=>app.open('budgets',b||{category:g.name}),'text'),b&&button('Remove limit',()=>app.remove('budgets',b),'text')]:[]),...g.rows.map(r=>$('div',{className:'category-sub-row',key:r.key},app.categoryLine(r),button('View transactions',()=>v82Drill(app,kind,range,g.name,r.key),'text')))));}));}





// direct dashboard, activity list, and transaction detail. Advanced screens remain intact.

function v83Cumulative(s,z,dates){const rows=v6Rows(s,z).filter(t=>t.date<=iso()).slice().sort(chronological);let i=0,inc=0,exp=0;const income=[],expenses=[];for(const d of dates){while(i<rows.length&&rows[i].date<=d){const f=breakdown(s,[rows[i++]]);inc+=Math.round(f.income*100);exp+=Math.round(f.expense*100);}income.push(inc/100);expenses.push(exp/100);}return {income,expenses};}
// optional signed balance distribution, using the same display ledger as account rows.
function v86Distribution(s,z,l=lendingView(s,ledger(s,iso()))){
 l=totals29(s,l);const accounts=grouped29(s).filter(a=>v6OwnerMatch(a,z));
 const rows=accounts.map(a=>({a,value:money(l.balances[a.id]||0)})).filter(r=>Number.isFinite(r.value)&&r.value!==0);
 const group=sign=>{const items=rows.filter(r=>sign*r.value>0).sort((x,y)=>Math.abs(y.value)-Math.abs(x.value)||x.a.name.localeCompare(y.a.name));const total=money(items.reduce((sum,r)=>sum+r.value,0));return {total,items:items.map((r,i)=>({...r,share:Math.abs(r.value/total)*100,color:colors[i%colors.length]}))};};
 return {positive:group(1),negative:group(-1)};
}
// Area-preserving binary treemap, splitting the longest side near half its weight.
// Coordinates are normalized to a 100 × 70 layout; every nonzero account gets a tile.
function v88Treemap(items){const out=[];function split(rows,x,y,w,h){if(!rows.length)return;if(rows.length===1){out.push({...rows[0],x,y,w,h});return;}const total=rows.reduce((a,r)=>a+Math.abs(r.value),0);let sum=0,best=Infinity,k=1,weight=0;for(let i=1;i<rows.length;i++){sum+=Math.abs(rows[i-1].value);const err=Math.abs(total/2-sum);if(err<best){best=err;k=i;weight=sum;}}const f=weight/total;if(w>=h){split(rows.slice(0,k),x,y,w*f,h);split(rows.slice(k),x+w*f,y,w*(1-f),h);}else{split(rows.slice(0,k),x,y,w,h*f);split(rows.slice(k),x,y+h*f,w,h*(1-f));}}split(items,0,0,100,70);return out;}
function axis80DistributionDetails(s,end=iso(),period=v111Pref('period')){return axis80Memo(s,['distribution-details',end,period],()=>{const current=totals29(s,axis80Snapshot(s,end).l),prior=totals29(s,axis80Snapshot(s,dayShift(end,-1)).l),month=totals29(s,axis80Snapshot(s,dayShift(end,-30)).l),accounts=displayAccounts(s),byReal=new Map(),last=new Map(),hold=new Map(),inv=new Set(portfolioAccounts(s).map(a=>a.id)),returns=v113DashboardReturns(s,accounts.filter(a=>!loanAccount(a)),current,inv,period,end);for(const a of accounts){const id=a.virtualLending?a.parent:a.id;if(!byReal.has(id))byReal.set(id,[]);byReal.get(id).push(a);}for(const t of axis20Ordered(s)){if(t.date>end)break;if(t.type==='price')continue;for(const id of new Set([t.account,t.to].filter(Boolean)))for(const a of byReal.get(id)||[]){if(!matchesDisplayAccount(t,a))continue;const date=accountPostingDate(t,a.virtualLending?a.parent:a.id);if(date<=end&&date>(last.get(a.id)||''))last.set(a.id,date);}}for(const h of current.holdings){const key=v102Parent(h.account),q=hold.get(key)||{count:0,value:0};q.count++;q.value+=h.value;hold.set(key,q);}return new Map(accounts.map(a=>{const value=current.balances[a.id]||0,q=hold.get(a.id),owed=value<0,change=l=>money(owed?Math.max(0,-value)-Math.max(0,-(l.balances[a.id]||0)):value-(l.balances[a.id]||0));return [a.id,{day:change(prior),month:change(month),cash:current.cash[a.id]||0,invested:money(q?.value||0),positions:q?.count||0,growth:returns.has(a.id)?returns.get(a.id):null,growthLabel:period==='year'?'YTD':'Lifetime',last:last.get(a.id)||'',verified:a.virtualLending?'':a.reconciledOn||'',virtual:!!a.virtualLending,owed}];}));});}
function axis80BalanceSlide(app,r,label,details){const a=r.a,q=details.get(a.id),m=(name,value,cls)=>$('div',null,$('small',null,name),$('b',{className:cls||''},value)),gain=(name,value,owed=false)=>m(name,v6Sign(value),value===0?'muted':(owed?value<0:value>0)?'positive':'negative');return $('article',{className:'axis32-slide axis79-balance-slide',key:r.symbol,'aria-label':a.name+' balance card'},$('div',{className:'axis32-asset-head'},$('h3',null,$('i',{className:'axis79-swatch',style:{background:r.color},'aria-hidden':true}),a.name),$('span',{className:'axis32-asset-weight'},pct(r.share))),$('small',null,a.type+' · '+accountOwner(a)+(a.archived?' · '+v111StatusLabel(a):'')),$('div',{className:'axis32-current'},$('small',null,label==='Liabilities'?'Recorded balance · amount owed':'Recorded balance'),$('strong',{className:r.value<0?'negative':''},usd(r.value)),$('small',null,pct(r.share)+' of '+label.toLowerCase())),q&&$('div',{className:'axis32-metrics'},gain(q.owed?'1D debt change':'1D balance change',q.day,q.owed),gain(q.owed?'30D debt change':'30D balance change',q.month,q.owed),q.positions>0&&m('Invested assets',usd(q.invested)),q.positions>0&&m('Cash balance',usd(q.cash)),q.positions>0&&m('Open positions',String(q.positions)),q.growth!==null&&gain(q.growthLabel+' net earnings / growth',q.growth),m('Last posted activity',date341(q.last)||'None recorded'),!q.virtual&&m('Last statement verified',date341(q.verified)||'Not recorded')),q&&$('small',{className:'fine'},q.owed?'Positive debt change means more owed.':'Balance changes include transfers and contributions; they are not investment returns.'),button(loanAccount(a)?'View loans ›':'View account ›',()=>loanAccount(a)?app.go('loans'):app.openAccount(a),'secondary'));}
function tileBox22(r,background){
 // Pick the higher contrast text color for a solid palette tile.
 const channel=offset=>{
  const v=parseInt(background.slice(offset,offset+2),16)/255;
  return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4
 };
 const light=0.2126*channel(1)+0.7152*channel(3)+0.0722*channel(5);
 return {color:light>0.179?'#000':'#fff',left:r.x+'%',top:r.y/70*100+'%',width:r.w+'%',height:r.h/70*100+'%',background};
}
function tileLabel22(r,name,share){
 return r.w>=15&&r.h>=10&&$('span',{className:'v91-tile-label'},$('b',null,name),r.w>=20&&r.h>=18&&$('small',null,pct(share)));
}
function v88DistributionMap(app,group,label){const total=usd(Math.abs(group.total)),palette=label==='Assets'?colors:v111LiabilityColors,tiles=v88Treemap(group.items).map((r,i)=>({...r,color:palette[i%palette.length]})),chosen=app.state.dashboardSelected?.[label],selected=tiles.find(r=>r.a.id===chosen),select=id=>app.setState(prev=>({dashboardSelected:{...prev.dashboardSelected,[label]:id}})),choose=r=>select(selected?.a.id===r.a.id?'':r.a.id),cls=r=>'v91-tile v110-holding-tile'+(selected&&selected.a.id!==r.a.id?' v91-dim':'')+(selected?.a.id===r.a.id?' v91-active':'');
 const cards=tiles.map(r=>({...r,symbol:r.a.id,label:r.a.name})),details=axis80DistributionDetails(app.state.data);
 return $('section',{className:'v86-wheel-section','aria-label':label},$('div',{className:'v88-map-heading'},$('h3',null,label),$('b',{className:'v88-map-total'},total)),tiles.length?$('div',{className:'v88-map-body'},v110Chart(tiles,$('div',{className:'v91-map v110-holdings-map',role:'group','aria-label':label+' account treemap'},...tiles.map((r,i)=>$('button',{type:'button',className:cls(r),key:r.a.id,'aria-pressed':selected?.a.id===r.a.id,'aria-label':r.a.name+' '+usd(r.value)+' '+pct(r.share),title:r.a.name+' · '+usd(r.value)+' · '+pct(r.share),onClick:()=>choose(r),style:tileBox22(r,pref181(i,r.color))},tileLabel22(r,r.a.name,r.share))))),$(Axis79Carousel,{key:label+'|'+cards.map(r=>r.symbol).join(','),rows:cards,selected:selected?.a.id||'',onSelect:select,region:label+' distribution carousel',unit:'account',renderCard:r=>axis80BalanceSlide(app,r,label,details)}),selected&&button('Clear selection',()=>select(''),'text')):$('p',{className:'empty'},'No '+label.toLowerCase()+'.'));}
function v86DistributionPanel(app,s,z,l,distribution){const expanded=!!z.dashboardAccountExpanded?.distribution;const d=expanded?(distribution||v86Distribution(s,z,l)):null;return $('section',{className:'card v86-distribution'},$('button',{type:'button',className:'account-group-toggle v86-toggle','aria-expanded':expanded,'aria-controls':'dashboard-distribution',onClick:()=>app.setState(prev=>({dashboardAccountExpanded:{...prev.dashboardAccountExpanded,distribution:!prev.dashboardAccountExpanded?.distribution}}))},$('span',{className:'account-group-chevron','aria-hidden':true},expanded?'⌄':'›'),$('b',null,'Distribution')),$('div',{id:'dashboard-distribution',hidden:!expanded},d&&$('div',{className:'stack v86-content'},v88DistributionMap(app,d.positive,'Assets'),v88DistributionMap(app,d.negative,'Liabilities'),$('p',{className:'fine'},'All nonzero account balances for the selected owner. Liabilities are shown as amounts owed; individual account balances retain their signs. Transfer clearing is not an account.'))));}

function v83DateRange(z){if(z.activityMonth==null&&z.activityYear==null&&(z.activityFrom||z.activityTo))return {from:z.activityFrom||'',to:z.activityTo||''};const y=z.activityYear||iso().slice(0,4),m=z.activityMonth??iso().slice(5,7);if(y==='all')return {from:'',to:''};if(m==='all')return {from:y+'-01-01',to:y+'-12-31'};return {from:y+'-'+m+'-01',to:new Date(Date.UTC(+y,+m,0)).toISOString().slice(0,10)};}
const v89LoanFilter='view:all-loans';
function v89IsLoan(t,ids){return isPersonalLoanMovement(t,ids)||/^(Loan repayment reversal|Debt principal repayment|Loan principal|Principal repayment)/i.test(t.category||'');}
function v89Category(s,t,ids=loanIds(s)){if(v90Hierarchy(s))return v90Activity(s,t,ids).category;return v89IsLoan(t,ids)?'Loans':catName(s,t);}
function v89Subcategory(s,t,ids=loanIds(s)){if(v90Hierarchy(s))return v90Activity(s,t,ids).subcategory;if(!v89IsLoan(t,ids))return v82Subcategory(s,t);const c=t.category||'';if(/^Loan repayment reversal/i.test(c))return 'Repayment reversal';if(/^Debt principal repayment|^Principal repayment/i.test(c))return 'Principal repayment';if(/^Loan given/i.test(c))return 'Money lent';if(/^Loan received/i.test(c))return 'Money borrowed';if(/^Loan repayment received/i.test(c))return 'Repayment received';if(/^Loan repayment made/i.test(c))return 'Repayment made';const from=s.accounts.find(a=>a.id===t.account),to=s.accounts.find(a=>a.id===t.to);if(loanAccount(from)&&!loanAccount(to))return from.name.startsWith('Loan payable')?'Money borrowed':'Repayment received';if(loanAccount(to)&&!loanAccount(from))return to.name.startsWith('Loan payable')?'Repayment made':'Money lent';return c||'Other loan activity';}
// classify Activity by the approved hierarchy, not the sign of cash movement.
function v891OrdinaryCategories(s,kind){const h=v82Hierarchy(s);return h?Object.keys(h[kind]||{}):categoryList(s).filter(c=>c.kind===kind&&!c.archived&&!c.deleted&&!c.mergedInto&&!isRecovery(c.name)&&!nonOperating.has(c.name)).map(c=>c.name);}
function v891EditorOptions(s,type,initial,reimbursement){const h=v82Hierarchy(s);if(!h)return categoryOptions(s,type,initial.type===type?initial.category:'').filter(c=>type!=='income'||(reimbursement?isRecovery(c):!isRecovery(c)));const opts=reimbursement?Object.keys(h.expense).map(c=>refundPrefix+c):v891OrdinaryCategories(s,type);const current=initial.id&&initial.type===type&&(!reimbursement?!isRecovery(initial.category):isRecovery(initial.category))&&s.transactions.some(t=>t.id===initial.id&&t.category===initial.category)?initial.category:'';return [...new Set([...opts,...(current?[current]:[])])];}
function v89QuickMatch(s,t,q,ids){if(v90Hierarchy(s))return v90Match(s,t,q,ids);const isLoan=v89IsLoan(t,ids);if(!q)return true;if(q==='loan')return isLoan;if(isLoan)return false;const c=catName(s,t);if(q==='refund')return t.type==='income'&&isRecovery(c);if(q==='income'||q==='expense'){if(t.type!==q)return false;const h=v82Hierarchy(s);return h?Object.prototype.hasOwnProperty.call(h[q],c):q==='income'?incomeCategoryMatch(s,t):isClassifiedExpense(s,t);}return t.type===q;}
function v891ActivityCategories(s,quick,ids=loanIds(s)){if(v90Hierarchy(s))return v90Categories(s,quick);if(quick==='income'||quick==='expense')return v891OrdinaryCategories(s,quick).sort();if(quick==='refund'&&v82Hierarchy(s))return Object.keys(v82Hierarchy(s).expense).map(c=>refundPrefix+c).sort();if(quick==='loan')return ['Loans'];return [...new Set(s.transactions.filter(t=>t.type!=='price'&&v89QuickMatch(s,t,quick,ids)).map(t=>v89Category(s,t,ids)))].filter(Boolean).sort();}
function combined295(s,key){return key?.startsWith('view:coinbase-all:')?groups29(s).find(g=>'view:coinbase-all:'+g.a.id===key):null}
function member295(g,id){return !!id&&(id===g.a.id||id===g.v?.id||id===g.cash?.id)}
function v89AccountOptions(s,z){
 const groups=groups29(s).filter(g=>v6OwnerMatch(g.a,z));
 const rows=displayAccounts(s).filter(a=>!loanAccount(a)&&v6OwnerMatch(a,z)&&
  (z.activityAdvanced||z.activityAccount===a.id||!groups.some(g=>member295(g,a.id))));
 return [...groups.map(g=>({value:'view:coinbase-all:'+g.a.id,label:g.a.name+(z.activityAdvanced?' · All':'')})),
  ...rows.map(a=>({value:a.id,label:a.name+(groups.some(g=>g.a.id===a.id&&!g.v)?' · Trading':'')+(a.archived?' · '+v111StatusLabel(a):'')})),{value:v89LoanFilter,label:'Loans'}];
}
const v109ContextCache=new WeakMap();
function v109Context(s){let ctx=v109ContextCache.get(s);if(!ctx){ctx=v102Context(s);v109ContextCache.set(s,ctx);}return ctx;}
function v109EarningsSource(s,t,ctx){if(t.type!=='income')return '';ctx=ctx||v109Context(s);const source=v102Effective(s,t,ctx)?.earningsSourceAccount;return source&&ctx.accounts.has(source)?source:'';}
function v109ActivityAccountMatch(s,t,a,ctx){if(!a)return false;if(axis87IsLending(s,t)){const x=axis87Draft(s,t);return x.account===a.id||x.to===a.id;}const source=v109EarningsSource(s,t,ctx);return source?source===a.id:matchesDisplayAccount(t,a);}
function v89AccountLabel(s,t,account,ids=loanIds(s),names=new Map(displayAccounts(s).map(a=>[a.id,a.name]))){if(axis87IsLending(s,t)){const x=axis87Draft(s,t);return [names.get(x.account),names.get(x.to)].filter(Boolean).join(' → ');}const source=v109EarningsSource(s,t);if(source&&names.has(source))return names.get(source);if(v92Enabled(s)&&t.symbol===lendingSymbol&&['buy','sell'].includes(t.type)){const a=lendingAccounts(s).find(a=>a.parent===t.account);if(a)return t.type==='buy'?(names.get(t.account)+' → '+a.name):(a.name+' → '+names.get(t.account));}const name=id=>ids.has(id)?'Loans':names.get(id)||'';return [name(t.account),name(t.to)].filter(Boolean).filter((x,i,a)=>i===0||x!==a[i-1]).join(' → ');}
function v89Description(t){if(t.category==='Reconciliation adjustment')return 'Statement rounding';const raw=String(t.note||'').split(/\s*\|\s*|\r?\n/)[0].trim();return raw.replace(/\s*\(in-kind receipt; no net cash movement\)\s*$/i,'').replace(/\s*;\s*(?:source|owner|statement|audit|original|matched|pending|verified|reconciliation)\b.*$/i,'').slice(0,100)||t.symbol||'';}
function v89PostingDate(t,account,ids,s){const g=s&&combined295(s,account);if(g){const x=axis87Draft(s,t);return member295(g,x.to)&&!member295(g,x.account)?receiptDate(x):x.date;}if(s&&axis87IsLending(s,t))return accountPostingDate(axis87Draft(s,t),account);if(account===v89LoanFilter&&ids.has(t.to))return receiptDate(t);return accountPostingDate(t,account);}
function v89Amount(t,account,ids,s){const g=s&&combined295(s,account);if(g){const x=axis87Draft(s,t);account=member295(g,x.account)&&member295(g,x.to)?'':member295(g,x.to)?x.to:x.account;}if(s&&axis87IsLending(s,t)){const x=axis87Draft(s,t);return (account===x.account?'−':account===x.to?'+':'')+usd(t.amount);}if(account&&account.startsWith('view:coinbase-lending:')&&t.symbol===lendingSymbol&&['buy','sell'].includes(t.type))return (t.type==='buy'?'+':'−')+usd(t.amount);if(t.type!=='transfer')return txPrimary(t);if(account===v89LoanFilter){if(ids.has(t.to)&&!ids.has(t.account))return '+'+usd(t.amount);if(ids.has(t.account)&&!ids.has(t.to))return '−'+usd(t.amount);}else if(account){if(t.to===account)return '+'+usd(t.amount);if(t.account===account)return '−'+usd(t.amount);}if(v89IsLoan(t,ids)){if(ids.has(t.account)&&!ids.has(t.to))return '+'+usd(t.amount);if(ids.has(t.to)&&!ids.has(t.account))return '−'+usd(t.amount);}return txPrimary(t);}
function activityYears48(s){
 return v7Cached(s,'activityYears48',()=>{
  const years=new Set();
  for(const t of s.transactions){
   years.add(t.date.slice(0,4));
   if(t.type==='transfer')years.add(receiptDate(t).slice(0,4));
  }
  return [...years];
 });
}
function activityPosting48(s,z,ids){
 const account=z.activityAccount||'',owner=z.activityOwner||v6Owner(z),{from,to}=v83DateRange(z);
 const scope=!account&&owner?v6Scope(s,{householdOwner:owner}):null;
 const dates=new Map();
 return t=>{
  if(account||t.type!=='transfer')return v89PostingDate(t,account,ids,s);
  if(!dates.has(t))dates.set(t,postingDays48(t,scope).find(d=>(!from||d>=from)&&(!to||d<=to))||'');
  return dates.get(t);
 };
}
function v83ActivityRows(s,z){const revision=axis140ViewRevision(s);if(!revision)return axis140ComputeActivityRows(s,z);const fields=['page','householdOwner','activityOwner','activityAccount','activityQuick','activityCategory','activitySubcategory','activityGroupKind','activityIncomeDetail','activityBudgetNet','activityExpenseNet','activityType','activityReview','activityInvestment','activityMin','activityMax','activitySearch','activitySort','activityAccountDrill','activityYear','activityMonth','activityFrom','activityTo'];const key=JSON.stringify([iso(),...fields.map(k=>z[k]??null)]);if(!revision.activity)revision.activity=new Map();return F6.boundedCache(revision.activity,key,()=>axis140ComputeActivityRows(s,z),8).slice();}
// Index both posting months. The existing account and date filters decide
// which leg belongs in a given view, including delayed and lending transfers.
function monthRows21(s,from,to){
 const rev=axis140ViewRevision(s);
 if(!rev||!from||!to||from.slice(0,7)!==to.slice(0,7))return s.transactions;
 if(!rev.months){
  const buckets=new Map(),add=(k,t)=>{if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(t)};
  for(const t of s.transactions){
   if(t.type==='price')continue;
   const x=axis87Draft(s,t),key=x.date.slice(0,7);
   add(key,t);
   if(x.type==='transfer'){
    const end=receiptDate(x).slice(0,7);
    if(end!==key)add(end,t);
   }
  }
  rev.months=buckets;
 }
 return rev.months.get(from.slice(0,7))||[];
}
function axis140ComputeActivityRows(s,z){
 const {from,to}=v83DateRange(z),account=z.activityAccount||'',ids=loanIds(s);
 const display=displayAccounts(s),combined=combined295(s,account),a=display.find(x=>x.id===account);
 const names=new Map(display.map(a=>[a.id,a.name])),owner=z.activityOwner||v6Owner(z);
 const owners=new Map(s.accounts.map(a=>[a.id,accountOwner(a)]));
 const quick=z.activityQuick||'',c=z.activityCategory||'',sort=z.activitySort||'date';
 const name=t=>v89AccountLabel(s,t,account,ids,names),posting=activityPosting48(s,z,ids);
 const match=z.activitySearch&&A18.search(z.activitySearch);
 const matchesAccount=t=>{
  if(!account)return true;
  if(account===v89LoanFilter)return v89IsLoan(t,ids);
  if(combined)return [combined.a,combined.cash,combined.v].some(x=>v109ActivityAccountMatch(s,t,x));
  return v109ActivityAccountMatch(s,t,a);
 };
 const inRange=t=>{
  if(!account&&t.type==='transfer')return !!posting(t);
  if(!combined&&account!==v89LoanFilter)return dateMatches(axis87Draft(s,t),from,to,account);
  const d=posting(t);
  return (!from||d>=from)&&(!to||d<=to);
 };
 const matchesOwner=t=>{
  if(!owner||owners.get(t.account)===owner||owners.get(t.to)===owner)return true;
  if(!axis87IsLending(s,t))return false;
  const draft=axis87Draft(s,t);
  return owners.get(draft.account)===owner||owners.get(draft.to)===owner;
 };
 const matchesCategory=t=>{
  if(!c)return true;
  if(z.activityGroupKind)return groupedCategoryMatch(s,t,c,z.activityGroupKind);
  if(z.activityIncomeDetail)return incomeCategoryMatch(s,t,c);
  if(z.activityBudgetNet)return budgetCategoryMatch(s,t,c);
  return v89Category(s,t,ids)===c||(!v90Hierarchy(s)&&catName(s,t)===c);
 };
 const subcategory=t=>{
  if(v90Hierarchy(s)&&!z.activityBudgetNet&&!z.activityIncomeDetail)return v89Subcategory(s,t,ids);
  if(v90Hierarchy(s)&&z.activityBudgetNet&&v90Activity(s,t,ids).category==='Reimbursements')
   return v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory||'';
  return c==='Loans'?v89Subcategory(s,t,ids):v82Subcategory(s,t);
 };
 const rawNames=match&&new Map(s.accounts.map(a=>[a.id,a.name]));
 const rows=monthRows21(s,from,to).filter(t=>{
  if(t.type==='price'||axis87RouteTrade(s,t)||!inRange(t)||!matchesAccount(t))return false;
  if(z.activityAccountDrill){
   const d=posting(t);
   if(d>iso()||z.activityYear==='all'&&z.activityMonth&&z.activityMonth!=='all'&&d.slice(5,7)!==z.activityMonth)return false;
  }
  if(!matchesOwner(t)||!v89QuickMatch(s,t,quick,ids)||!matchesCategory(t))return false;
  if(z.activitySubcategory!=null&&subcategory(t)!==z.activitySubcategory)return false;
  if(z.activityExpenseNet&&!isClassifiedExpense(s,t))return false;
  if(z.activityType&&!(v90Hierarchy(s)?v90Match(s,t,z.activityType,ids):t.type===z.activityType))return false;
  if(z.activityReview&&!reviewed(t))return false;
  if(z.activityInvestment&&!trade(t.type)&&!(t.type==='income'&&['Dividends','Investment Rewards','Interest','Investments'].includes(catName(s,t))))return false;
  if(z.activityMin&&t.amount<n(z.activityMin)||z.activityMax&&t.amount>n(z.activityMax))return false;
  if(!match)return true;
  const d=posting(t);
  return match(t.amount,[d,months18[+d.slice(5,7)-1],t.date,t.note,catName(s,t),v89Subcategory(s,t,ids),name(t),rawNames.get(t.account),rawNames.get(t.to),t.symbol]);
 });
 return rows.sort((a,b)=>{
  if(sort==='amount')return b.amount-a.amount;
  if(sort==='account')return name(a).localeCompare(name(b));
  if(sort==='category')return v89Category(s,a,ids).localeCompare(v89Category(s,b,ids));
  return posting(b).localeCompare(posting(a));
 });
}
// Activity-only category map. Use the same filtered rows as Activity,
// except for category/subcategory selection, so the full context stays visible.
function v91ActivityDistribution(...args){return screenModules.activity.helpers.v91ActivityDistribution.apply(this,args)}


// Share the Activity date fields with List. Chart navigation never changes a saved record.
const levels59=[['type','Type'],['category','Category'],['subcategory','Subcategory']];
const parentCount59=level=>Math.max(0,levels59.findIndex(([key])=>key===level));
const periods59=[['week','Week'],['month','Month'],['year','Year'],['all','All'],['custom','Custom']];
function chartPeriod59(z){
 if(z.activityYear==='all')return 'all';
 if(z.activityMonth==='all')return 'year';
 if(z.activityYear||z.activityMonth)return 'month';
 if(z.activityChartPeriod==='custom')return 'custom';
 if(z.activityFrom||z.activityTo)return z.activityChartPeriod==='week'?'week':'custom';
 return 'month';
}
function chartDates59(mode,anchor){
 const patch={activityChartPeriod:mode,activityFrom:'',activityTo:'',activityYear:null,activityMonth:null};
 if(mode==='week'){
  const monday=dayShift(anchor,-((new Date(anchor+'T00:00:00Z').getUTCDay()+6)%7));
  return {...patch,activityFrom:monday,activityTo:dayShift(monday,6)};
 }
 if(mode==='all')return {...patch,activityYear:'all',activityMonth:'all'};
 if(mode==='custom')return {...patch,activityFrom:anchor,activityTo:anchor};
 return {...patch,activityYear:anchor.slice(0,4),activityMonth:mode==='year'?'all':anchor.slice(5,7)};
}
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
function chartGroups59(s,z,rows,asOf=iso()){
 const ids=loanIds(s),posting=activityPosting48(s,z,ids),groups=new Map();
 const depth=parentCount59(z.activityChartLevel)+1;
 const scope=(z.activityChartPath||[]).slice(0,depth-1);
 const [type='',category='']=scope;
 // Collect parent choices before filtering groups. The empty key means all types.
 const parents=new Map([['',new Set()]]);
 const addParent=(t,c)=>{
  if(!parents.has(t))parents.set(t,new Set());
  if(c){parents.get(t).add(c);parents.get('').add(c)}
 };
 // Keep the selected scope visible even in a period with no matching entries.
 addParent(type,category);
 let total=0,count=0,future=0;
 for(const t of rows){
  const d=posting(t);
  if(!d||d>asOf){future++;continue}
  const a=v90Activity(s,t,ids);
  if(a.excluded)continue;
  const path=[a.type||'Unspecified',a.category||'Uncategorized',a.subcategory||(!v90Hierarchy(s)&&v82Subcategory(s,t))||'Unspecified'].slice(0,depth);
  if(depth>1)addParent(path[0],path[1]);
  if((type&&path[0]!==type)||(category&&path[1]!==category))continue;
  const key=JSON.stringify(path),r=groups.get(key)||{key,path,name:path.at(-1),value:0,records:[]};
  const amount=v91MovementValue(t);
  r.value+=amount;r.records.push(t);groups.set(key,r);total+=amount;count++;
 }
 const items=[...groups.values()].map(r=>({...r,value:money(r.value),share:total?r.value/total*100:0}))
  .sort((a,b)=>b.value-a.value||a.key.localeCompare(b.key));
 return {items,total:money(total),count,depth,scope,future,parents};
}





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
function singleRepayment54(s,t,ids){
 if(t.type!=='expense'||t.to||t.date>iso()||t.symbol||t.linkedEventId||t.earningsSourceAccount||t.product40)return false;
 const a=v90Activity(s,t,ids);
 return !a.excluded&&a.type==='Other Movement'&&a.category==='Loans'&&a.subcategory==='Repayment Made'&&v90Valid(s,a);
}
function balanceAccounts54(s){
 return v7Cached(s,'balanceAccounts54',()=>{
  const ids=loanIds(s),accounts=s.accounts.filter(builderAccount54);
  return accounts.filter(a=>s.transactions.some(t=>t.account===a.id&&singleRepayment54(s,t,ids)));
 });
}
function checkPrincipal54(s,loan,amount,posting,borrow,message){
 // A backdated payment must also fit before any later advance.
 const days=new Set([posting]);
 for(const t of s.transactions){
  if(t.account===loan.id&&t.date>posting)days.add(t.date);
  if(t.to===loan.id&&receiptDate(t)>posting)days.add(receiptDate(t));
 }
 const balances=axis96LedgerSeries(s,[...days].sort());
 if(balances.some(l=>amount>money((l.balances[loan.id]||0)*(borrow?-1:1))))throw Error(message);
}
function principal54(s,op,f){
 if(!Object.hasOwn(loanOps54,op))throw Error('Choose a loan activity.');
 const amount=Number(f.amount),date=f.date;
 if(!validPostingDate(date))throw Error('Check the payment date. It must be no later than today.');
 if(!Number.isFinite(amount)||amount<=0||amount!==money(amount)||amount>1e12)throw Error('Enter a positive amount in dollars and cents.');
 if(op==='balancePayment'){
  const loan=balanceAccounts54(s).find(a=>a.id===f.loan);
  if(!loan||f.bank||f.destinationDate||f.opening)throw Error('Choose an existing Credit Builder account with a previous balance payment.');
  checkPrincipal54(s,loan,amount,date,false,'Payment exceeds the recorded Credit Builder balance. Check the amount and date.');
  const t={id:id(),type:'expense',date,account:loan.id,amount,category:'Debt principal repayment',note:String(f.note||'').trim()||'Credit Builder payment'};
  const next=v90Record({...s,transactions:[...s.transactions,t]},t,{type:'Other Movement',category:'Loans',subcategory:'Repayment Made'},null);
  validate(next);
  return {next,t,loan,created:false};
 }
 const credit=op==='builder'||op==='release',borrow=op==='borrowed'||op==='repay',pay=op==='received'||op==='repay';
 const fromLoan=['borrowed','received','release'].includes(op),bank=s.accounts.find(a=>a.id===f.bank&&bank54(a,credit));
 if(!bank)throw Error('Select an active financial account with an assigned owner.');
 const receipt=f.destinationDate||date,owner=accountOwner(bank);
 if(!validPostingDate(receipt)||receipt<date)throw Error('Check both posting dates. Receipt must be on or after withdrawal and no later than today.');
 let loan=s.accounts.find(a=>a.id===f.loan),accounts=s.accounts;
 const create=(name,type,opening,extra={})=>{
  if(accounts.some(a=>a.name.trim().toLowerCase()===name.toLowerCase()))throw Error('This account already exists. Check the name and archived accounts.');
  loan={id:id(),name,type,opening,owner,...(bank.ownerId40?{ownerId40:bank.ownerId40}:{}),aliases:[],archived:false,...extra};
  accounts=[...accounts,loan];
 };
 if(credit){
  if(f.loan==='__builder'&&op==='builder'){
   if(s.accounts.some(a=>builder54(a)&&accountOwner(a)===owner))throw Error('A Credit Builder account already exists. Check its status and cash availability before using it.');
   const name='OnePay Credit Builder';
   create(s.accounts.some(a=>a.name===name)?name+' · '+owner:name,'Savings',0,{cashEligible:false,creditBuilder54:true,institution:'OnePay'});
  }
  if(!builderSavings54(loan)||owner!==accountOwner(loan))throw Error('Select restricted Credit Builder savings for the same owner.');
 }else{
  if(f.loan===(pay?'__opening':'__new')){
   const person=String(f.counterparty||'').trim(),opening=pay?Number(f.opening):0;
   if(!person||person.length>100)throw Error('Enter a loan name or counterparty.');
   if(pay&&(!Number.isFinite(opening)||opening<=0||opening!==money(opening)||opening>1e12))throw Error('Enter the outstanding principal before this payment.');
   create((borrow?'Loan payable · ':'Loan receivable · ')+person,borrow?'Loan':'Other',borrow&&opening?-opening:opening);
  }
  if(!loanMatches54(loan,borrow))throw Error('Select a matching active loan.');
 }
 if(pay||op==='release')checkPrincipal54({...s,accounts},loan,amount,fromLoan?date:receipt,borrow,credit?'Return exceeds recorded Credit Builder savings.':'Payment exceeds the outstanding principal. Check the amount and posting dates.');
 const category=credit?'Internal transfers':fromLoan?(borrow?'Loan received':'Loan repayment received'):(borrow?'Loan repayment made':'Loan given');
 const t={id:id(),type:'transfer',date,account:fromLoan?loan.id:bank.id,to:fromLoan?bank.id:loan.id,amount,category,
  note:String(f.note||'').trim()||(credit?loanOps54[op]:loan.name.replace(/^Loan (receivable|payable) · /,'')),...(receipt!==date?{destinationDate:receipt}:{})};
 let next={...s,accounts,transactions:[...s.transactions,t]};
 if(v90Hierarchy(s))next=v90Record(next,t,v90Activity(next,t),null);
 else if(v82Hierarchy(s))next=v82RecordEdit(next,t,'',null);
 validate(next);
 return {next,t,loan,bank,created:accounts!==s.accounts,fromLoan};
}




// financial classification is independent of the ledger operation.
function v90Hierarchy(s){return s?.classificationMetadata?.activity_hierarchy||null;}
function v90Valid(s,a){return !!v90Hierarchy(s)?.[a?.type]?.[a?.category]?.includes(a?.subcategory);}
function v90Activity(s,t,ids=loanIds(s)){
 if(t.type==='price')return {type:null,category:null,subcategory:null,excluded:true};
 const r=v82MetaIndex(s).get(t.id),h=v90Hierarchy(s),a={type:r?.activity_type,category:r?.activity_category,subcategory:r?.activity_subcategory};
 if((v92Enabled(s)&&t.symbol===lendingSymbol||t.product40&&t.symbol===t.product40)&&['buy','sell'].includes(t.type))return {type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'};
 if(h&&(v90Valid(s,a)||a.subcategory===axis65MissingSub&&['Income','Expense'].includes(a.type)&&Object.hasOwn(h[a.type]||{},a.category)||a.category===axis63Missing&&['Income','Expense'].includes(a.type)||a.type==='Other Movement'&&a.category==='Reimbursements'&&a.subcategory===axis63Missing))return r?.v7_0_bookkeeping_allocation?{...a,excluded:true}:a;
 const c=t.category||'',make=(type,category,subcategory)=>({type,category,subcategory});
 if(v89IsLoan(t,ids)){let sub=/reversal/i.test(c)?'Repayment Reversal':/principal|repayment made/i.test(c)?'Repayment Made':/repayment received/i.test(c)?'Repayment Received':/loan received/i.test(c)?'Money Borrowed':/loan given/i.test(c)?'Money Lent':null;if(!sub){const from=s.accounts.find(a=>a.id===t.account),to=s.accounts.find(a=>a.id===t.to);sub=loanAccount(from)?(from.name.startsWith('Loan payable')?'Money Borrowed':'Repayment Received'):(to?.name.startsWith('Loan payable')?'Repayment Made':'Money Lent');}return make('Other Movement','Loans',sub);}
 if(isRecovery(c))return make('Other Movement','Reimbursements',recoveryTarget(c));
 if(t.type==='buy'||/Closed investment purchases/i.test(c))return make('Other Movement','Investments','Buy');
 if(t.type==='sell'||/Closed investment proceeds/i.test(c))return make('Other Movement','Investments','Sell');
 if(/currency conversion/i.test(c))return make('Other Movement','Reconciling','Currency Conversion');
 if(/reconciliation adjustment/i.test(c))return make('Other Movement','Reconciling','Reconciliation Adjustment');
 if(/account verification/i.test(c))return make('Other Movement','Internal Transfer','Account Verification');
 if(/deposit of own money|deposits of own money/i.test(c))return make('Other Movement','Internal Transfer','External Money');
 if(['transfer','asset_transfer'].includes(t.type)||/transfer clearing|rent payment clearing/i.test(c))return make('Other Movement','Internal Transfer','Between Accounts');
 const type=t.type==='income'?'Income':'Expense',opts=h?.[type]?.[c]||[];return make(type,c,opts.includes(r?.subcategory)?r.subcategory:opts.length===1?opts[0]:'');
}
function v90Match(s,t,q,ids){const a=v90Activity(s,t,ids);return !a.excluded&&(!q||q==='income'&&a.type==='Income'||q==='expense'&&a.type==='Expense'||q==='other'&&a.type==='Other Movement'||q==='loan'&&a.category==='Loans'||q==='refund'&&a.category==='Reimbursements');}
function v90Categories(s,q){const h=v90Hierarchy(s);return [...new Set((q==='income'?[h.Income]:q==='expense'?[h.Expense]:q==='other'?[h['Other Movement']]:q==='loan'?[{Loans:[]}]:q==='refund'?[{Reimbursements:[]}]:Object.values(h)).flatMap(Object.keys))].sort();}
function v90Subs(s,q,c){const h=v90Hierarchy(s);return [...new Set((q==='income'?[h.Income]:q==='expense'?[h.Expense]:q==='other'||q==='loan'||q==='refund'?[h['Other Movement']]:Object.values(h)).flatMap(x=>x[c]||[]))];}
function v107Purpose(a){if(a.type!=='Expense')return 'Not applicable';const c=a.category,u=a.subcategory;if(['Rent','Insurance','Internet & Phone','Vehicle Insurance'].includes(u))return 'Fixed essentials';if(c==='Groceries & Household Supplies'||['Utilities','Medical & Dental','Gas','Transit','Maintenance & Repairs'].includes(u))return 'Variable essentials';if(['Furniture & Appliances','Vehicle Purchase'].includes(u))return 'Exceptional purchases';if(c==='Education & Career')return 'Personal and professional development';if(c==='Lifestyle'||c==='Travel'||c==='Gifts & Support'||['Clothing','Personal Shopping','Electronics'].includes(u))return 'Discretionary spending';return 'Unspecified';}
function v107Owner(s,t){const from=s.accounts.find(x=>x.id===t.account),to=s.accounts.find(x=>x.id===t.to);return accountOwner(loanAccount(from)&&to&&!loanAccount(to)?to:from);}
function v107EarningKind(sub){return {Interest:'interest',Dividends:'dividend',Staking:'staking',Lending:'lending'}[sub]||'';}
function v107EarningSub(s,kind){const name={interest:'Interest',dividend:'Dividends',staking:'Staking',lending:'Lending'}[kind];return v90Hierarchy(s)?.Income?.Investments?.includes(name)?name:kind==='staking'||kind==='lending'?'Rewards':name;}
function v107RecordOptions(s,t,a,f){const m=s.classificationMetadata,prev=m.records.find(r=>r.transaction_id===t.id),patch={};if(!prev)throw Error('Missing activity classification.');if(a.type==='Expense'&&Object.hasOwn(f,'spending_purpose')){const p=String(f.spending_purpose||'');if(!(m.spending_purposes||['Unspecified']).includes(p))throw Error('Select a valid spending purpose.');patch.spending_purpose=p;}for(const k of ['beneficiary','frequency','project','location','life_stage','reimbursable'])if(Object.hasOwn(f,k)){const v=String(f[k]||'').trim();if(v.length>150)throw Error('Optional detail is too long.');if(v||Object.hasOwn(prev,k))patch[k]=v;}if(a.category==='Reimbursements'&&Object.hasOwn(f,'linked_purchase_id')){const link=String(f.linked_purchase_id||'').trim();if(link&&link!==prev.linked_purchase_id){const purchase=s.transactions.find(x=>x.id===link),pa=purchase&&v90Activity(s,purchase);if(!purchase||purchase.id===t.id||pa.type!=='Expense'||pa.category!==a.subcategory||purchase.date>t.date)throw Error('Select an earlier expense in the reimbursed category.');if(prev.reimbursed_expense_subcategory&&pa.subcategory!==prev.reimbursed_expense_subcategory)throw Error('Linked expense and reimbursement detail must match.');patch.reimbursed_expense_subcategory=pa.subcategory;patch.subcategory=pa.subcategory;}patch.linked_purchase_id=link;}return {...s,classificationMetadata:{...m,records:m.records.map(r=>r.transaction_id===t.id?{...r,...patch}:r)}};}
function v90Record(s,t,a,old,detail){if(v92Enabled(s)&&t.symbol===lendingSymbol&&['buy','sell'].includes(t.type))a={type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'};const m=s.classificationMetadata,prev=v82MetaIndex(s).get(t.id);if(!v90Valid(s,a))throw Error('Choose a valid activity type, category and subcategory.');const candidate=detail===undefined?prev?.reimbursed_expense_subcategory||'':detail;const legacySub=a.category==='Reimbursements'?(v90Hierarchy(s).Expense[a.subcategory]?.includes(candidate)?candidate:''):a.subcategory;const history=prev?{category:prev.category,subcategory:prev.subcategory,economic_type:prev.economic_type,activity_type:prev.activity_type,activity_category:prev.activity_category,activity_subcategory:prev.activity_subcategory,changed_at:new Date().toISOString()}:null;const r={...prev,transaction_id:t.id,date:t.date,source_account:s.accounts.find(x=>x.id===t.account)?.name||'',account_owner:v107Owner(s,t),spending_purpose:prev?.spending_purpose&&old&&v90Same(a,v90Activity(s,old))?prev.spending_purpose:v107Purpose(a),category:t.category,subcategory:legacySub,activity_type:a.type,activity_category:a.category,activity_subcategory:a.subcategory,activity_excluded:false,economic_type:prev?.economic_type&&old&&v90Same(a,v90Activity(s,old))?prev.economic_type:a.category==='Reimbursements'?'Reimbursement':a.type==='Other Movement'?'Financial operation':a.type,...(!prev?{classification_basis:'Manual entry'}:{}),...(a.category==='Reimbursements'?{reimbursed_expense_subcategory:legacySub}:{}),...(history?{local_classification_history:[history]}:{})};return {...s,classificationMetadata:{...m,records:prev?m.records.map(x=>x.transaction_id===t.id?r:x):[...(m.records||[]),r]}};}
// Guarded V5 -> V6 migration; no change to IDs, financial values, or accounts.
function v90Migration(s,next,mapped,doc,notes){const src=doc.classification_metadata,old=s.classificationMetadata;if(!old||v90Hierarchy(s)||!src?.activity_hierarchy||!src.v6_review_summary||!src.records.every(r=>r.v6_previous_classification))return null;
 const fail=()=>{throw Error('Classification upgrade requires the unchanged source dataset. Local records differ; keep your existing vault and export a backup. No records were overwritten.');};
 if(s.transactions.length!==mapped.length||s.accounts.length!==doc.accounts.length||old.records.length!==src.records.length||next.accounts.length!==s.accounts.length)fail();
 if(!F7.equal(s.categories,[{"name":"Home","kind":"expense","color":"#6486b8"},{"name":"Groceries","kind":"expense","color":"#6aab85"},{"name":"Lifestyle","kind":"expense","color":"#d5a35a"},{"name":"Transport","kind":"expense","color":"#8c98b8"},{"name":"Personal","kind":"expense","color":"#ba83ac"},{"name":"Travel","kind":"expense","color":"#719daf"},{"name":"Education & Career","kind":"expense","color":"#8a83bd"},{"name":"Gifts & Support","kind":"expense","color":"#b69b77"},{"name":"Taxes & Fees","kind":"expense","color":"#86938f"},{"name":"Other","kind":"expense","color":"#929292"},{"name":"Employment","kind":"income","color":"#299e77"},{"name":"Support","kind":"income","color":"#299e77"},{"name":"Investments","kind":"income","color":"#299e77"},{"name":"Cashback & Bonuses","kind":"income","color":"#299e77"},{"name":"Other Income","kind":"income","color":"#299e77"},{"name":"Refund / reimbursement · Home","kind":"income","color":"#6486b8"},{"name":"Refund / reimbursement · Groceries","kind":"income","color":"#6aab85"},{"name":"Refund / reimbursement · Lifestyle","kind":"income","color":"#d5a35a"},{"name":"Refund / reimbursement · Transport","kind":"income","color":"#8c98b8"},{"name":"Refund / reimbursement · Personal","kind":"income","color":"#ba83ac"},{"name":"Refund / reimbursement · Travel","kind":"income","color":"#719daf"},{"name":"Refund / reimbursement · Education & Career","kind":"income","color":"#8a83bd"},{"name":"Refund / reimbursement · Gifts & Support","kind":"income","color":"#b69b77"},{"name":"Refund / reimbursement · Taxes & Fees","kind":"income","color":"#86938f"},{"name":"Refund / reimbursement · Other","kind":"income","color":"#929292"},{"name":"Account verification","kind":"review","color":"#94a3b8"},{"name":"Closed investment proceeds","kind":"review","color":"#94a3b8"},{"name":"Closed investment purchases","kind":"review","color":"#94a3b8"},{"name":"Currency conversion clearing","kind":"review","color":"#94a3b8"},{"name":"External deposits of own money","kind":"review","color":"#94a3b8"},{"name":"Household transfer — source pending","kind":"review","color":"#94a3b8"},{"name":"Internal transfer clearing","kind":"review","color":"#94a3b8"},{"name":"Partial loan repayment — principal pending","kind":"review","color":"#94a3b8"},{"name":"Pending reconciliation","kind":"review","color":"#94a3b8"},{"name":"Realized investment loss","kind":"review","color":"#94a3b8"},{"name":"Reconciliation adjustment","kind":"review","color":"#94a3b8"},{"name":"Rent payment clearing","kind":"review","color":"#94a3b8"},{"name":"Debt principal repayment","kind":"review","color":"#94a3b8"},{"name":"Sale of personal belongings","kind":"review","color":"#94a3b8"}])||!F7.equal(old.category_hierarchy,{"expense":{"Home":["Rent","Insurance","Utilities","Internet & Phone","Furniture","Appliances"],"Groceries":["Groceries & Household"],"Lifestyle":["Dining","Coffee","Social","Entertainment","Hobbies","Streaming","Subscriptions"],"Transport":["Gas","Transit","Rideshare","Parking & Tolls","Vehicle Purchase","Maintenance & Insurance"],"Personal":["Clothing","Personal Care","Electronics","Medical & Dental","Pharmacy","Fitness"],"Travel":["Transportation","Accommodation","Other Travel"],"Education & Career":["Education","Professional","Immigration & Legal","Software"],"Gifts & Support":["Gifts & Donations","Family Support"],"Taxes & Fees":["Taxes","Financial Fees"],"Other":["Other Expenses"]},"income":{"Employment":["Main Employment","Secondary Employment"],"Support":["Scholarships & Grants","Gifts","Family Support"],"Investments":["Interest","Dividends","Rewards"],"Cashback & Bonuses":["Cashback","Bonuses"],"Other Income":["Other Income"]},"reimbursements":{"prefix":"Refund / reimbursement · ","targets":["Home","Groceries","Lifestyle","Transport","Personal","Travel","Education & Career","Gifts & Support","Taxes & Fees","Other"],"subcategories_inherit_expense":true},"internal_accounting_groups":{"Reimbursements":"Expense recoveries; not operating income","Transfers":"Existing transfer and clearing labels retained","Loans":"Existing loan and principal labels retained","Trades":"Existing trade, valuation and investment settlement labels retained","Capital":"Existing own-money contributions and clearing labels retained","Asset Sales":"Existing personal asset sale label retained","Adjustments":"Existing reconciliation and verification labels retained"}})||!F7.equal(old.expense_categories,["Home","Groceries","Lifestyle","Transport","Personal","Travel","Education & Career","Gifts & Support","Taxes & Fees","Other"]))fail();
 const before=new Map(s.transactions.map(t=>[t.id,t])),meta=v82MetaIndex(s),incoming=new Map(src.records.map(r=>[r.transaction_id,r]));
 if(incoming.size!==mapped.length)fail();
 for(const t of mapped){const prev=before.get(t.id),a=meta.get(t.id),b=incoming.get(t.id),prior=b?.v6_previous_classification;if(!prev||!a||!prior)fail();if(!F7.equal(prev,{...t,category:prior.transaction_category,note:b.v6_original_note??t.note}))fail();if((a.category??null)!==(prior.category??null)||(a.subcategory??null)!==(prior.subcategory??null)||(a.economic_type??null)!==(prior.economic_type??null))fail();const ignore=new Set(['category','subcategory','economic_type','v6_previous_classification','v6_classification_basis','activity_type','activity_category','activity_subcategory','activity_excluded','reimbursed_expense_subcategory','v6_original_note']);for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!ignore.has(k)&&!F7.equal(a[k],b[k]))fail();if(t.type==='price'?!b.activity_excluded:!src.activity_hierarchy[b.activity_type]?.[b.activity_category]?.includes(b.activity_subcategory))fail();}
 for(const a of s.accounts){const b=doc.accounts.find(x=>x.name===a.name);if(!b||!F7.equal(a,b))fail();}
 for(const k of Object.keys(old)){if(['records','category_hierarchy','expense_categories','audit_history'].includes(k))continue;if(!F7.equal(old[k],src[k]))fail();}if(!F7.equal(old.audit_history,src.audit_history?.slice(0,-1)))fail();
 // Preserve workspace settings; only replace the reviewed ledger classifications and registry.
 const updated=mapped.filter(t=>!F7.equal(t,before.get(t.id))),out={...s,transactions:mapped,categories:doc.categories,classificationMetadata:src};validate(out);notes.push('Classification upgrade verified against the original ledger and audit. Existing settings, budgets, goals and accounts retained.');return {next:out,added:[],updated,skipped:mapped.filter(t=>F7.equal(t,before.get(t.id))),newAccounts:[],categoryChanges:1,metadataChanges:src.records.length,notes,accountMappings:[]};}

function v90Same(a,b){return a?.type===b?.type&&a?.category===b?.category&&a?.subcategory===b?.subcategory;}
function v90Operation(s,a,old,dir){if(axis87IsLending(s,old)&&a.type==='Other Movement'&&a.category==='Internal Transfer'&&a.subcategory==='Between Accounts')return 'transfer';if(old&&v90Same(a,v90Activity(s,old)))return old.type;if(a.type==='Income')return 'income';if(a.type==='Expense')return 'expense';if(a.category==='Investments')return a.subcategory==='Buy'?'buy':'sell';if(a.category==='Internal Transfer'&&a.subcategory==='Between Accounts')return dir==='asset_transfer'?'asset_transfer':'transfer';if(a.category==='Loans')return old?.type||'loan';return dir==='expense'?'expense':'income';}
function v90LedgerCategory(s,a,op,t,old){if(a.type==='Income'||a.type==='Expense')return a.category;if(a.category==='Reimbursements')return op==='income'?refundPrefix+a.subcategory:a.subcategory;if(old&&v90Same(a,v90Activity(s,old))&&op===old.type)return old.category;if(a.category==='Investments')return op==='buy'?'Investment purchases':op==='sell'?'Investment sales':a.subcategory==='Buy'?'Closed investment purchases':'Closed investment proceeds';if(a.category==='Internal Transfer')return a.subcategory==='Account Verification'?'Account verification':a.subcategory==='External Money'?'External deposits of own money':op==='transfer'?'Internal transfers':op==='asset_transfer'?'Asset transfer':'Internal transfer clearing';if(a.category==='Reconciling')return a.subcategory==='Currency Conversion'?'Currency conversion clearing':'Reconciliation adjustment';if(a.category==='Loans')return old?.category||loanLabel(s,t.account,t.to);throw Error('Invalid activity classification.');}
// Transaction entry uses the same account display names and group rules as Accounts.
// Show the brokerage once, while posting to the correct ledger for this operation.
function posting331(s,id,mode,original=''){
 if(!id)return id;
 const group=groups29(s).find(g=>g.a.id===id||g.cash?.id===id);
 if(!group?.cash)return id;
 if(original===group.a.id||original===group.cash.id)return original;
 return mode==='investment'||mode==='asset'?group.a.id:group.cash.id;
}
function v105AccountGroups(s,include=[],mode='all',exclude=''){
 const inv=new Set(portfolioAccounts(s).map(a=>a.id)), keep=new Set(include),groups=[['Checking',[]],['Savings & HYSA',[]],['Credit cards',[]],['Investments',[]],['Other accounts',[]]];
 for(const a of displayAccounts(s)){
  if((a.virtualLending&&mode!=='lendingTransfer')||a.id===exclude||((a.archived||loanAccount(a))&&!keep.has(a.id)))continue;
  const g=groups29(s).find(x=>x.cash?.id===a.id||x.a.id===a.id);
  if(mode==='funding'&&g?.cash?.id!==a.id&&!keep.has(a.id)&&(a.archived||loanAccount(a)||debt(a.type)||!(a.features40?.cash??['Checking','Savings','HYSA','CD','Cash','Brokerage','Crypto','401(k)','IRA','Roth IRA','HSA'].includes(a.type))))continue;
  if(mode==='investment'&&a.features40&&!a.features40.market&&!keep.has(a.id))continue;
  if(mode==='investment'&&(!inv.has(a.id)||a.type==='Credit card')&&!keep.has(a.id))continue;
  if(g&&posting331(s,a.id,mode,include[0])!==a.id)continue;
  const label=g?g.a.name:a.name;
  const group=a.archived||loanAccount(a)?4:a.type==='Credit card'?2:g||inv.has(a.id)?3:a.type==='Checking'?0:['Savings','HYSA','CD'].includes(a.type)?1:4;
  groups[group][1].push({value:a.id,label:label+(a.archived?' · '+v111StatusLabel(a):'')});
 }
 return groups.filter(g=>g[1].length);
}
function v105GroupedSelect(label,name,value,groups,change,placeholder,required=true){return searchable80($('label',{className:'field',key:name},$('span',null,label),$('select',{name,value,required,onChange:e=>change(e.target.value)},$('option',{value:''},placeholder),...groups.map(([label,options])=>$('optgroup',{key:label,label},...options.map(o=>$('option',{key:o.value,value:o.value},o.label)))))),label,groups.flatMap(g=>g[1]),change);}
function v105FundPurchase(s,trade,source,transferId){
 if(trade.type!=='buy'||trade.symbol===lendingSymbol||!v105AccountGroups(s,[],'funding',trade.account).some(g=>g[1].some(a=>a.value===source))||!v105AccountGroups(s,[],'investment').some(g=>g[1].some(a=>a.value===trade.account)))throw Error('Choose an eligible funding account different from the investment account.');
 const amount=money(trade.amount+trade.fee);if(!Number.isFinite(amount)||amount<=0)throw Error('Enter a valid purchase amount and fee.');
 const t={id:transferId,type:'transfer',date:trade.date,account:source,to:trade.account,amount,category:'Internal transfers',note:'Funding '+trade.symbol+' purchase · trade '+trade.id};
 return v90Record({...s,transactions:[...s.transactions,t]},t,{type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'},null);
}
function axis77DuplicateDraft(s,t,today=iso()){if(!v90Hierarchy(s)||!['income','expense'].includes(t.type)||t.linkedEventId||t.earningsSourceAccount||t.symbol)return null;const c=v90Activity(s,t),m=v82MetaIndex(s).get(t.id),account=s.accounts.find(a=>a.id===t.account);if(!v90Valid(s,c)||c.excluded||c.type!==(t.type==='expense'?'Expense':'Income')||c.category==='Investments'||m?.linked_purchase_id||!account||account.archived||account.closed||loanAccount(account))return null;return {type:t.type,date:today,account:t.account,amount:t.amount,note:t.note,axisDuplicateClassification:{type:c.type,category:c.category,subcategory:c.subcategory},axisDuplicatePurpose:m?.spending_purpose||''};}
// read-only recent entry shortcuts and an explicit possible-duplicate check.
function axis95RecentChoices(s,z,type,account='',asOf=iso()){
 if(!['Income','Expense'].includes(type))return [];
 const accounts=new Map(s.accounts.filter(a=>!a.archived&&!a.closed&&!loanAccount(a)&&owned40(accountOwner(a))&&v6OwnerMatch(a,z)&&(!account||a.id===account)).map(a=>[a.id,a])),seen=new Set(),out=[],ordered=axis20Ordered(s),kind=type==='Expense'?'expense':'income';
 for(let i=ordered.length-1;i>=0&&out.length<3;i--){const t=ordered[i];if(t.date>asOf||t.type!==kind||!accounts.has(t.account))continue;const draft=axis77DuplicateDraft(s,t,asOf);if(!draft)continue;const c=draft.axisDuplicateClassification,key=JSON.stringify([t.account,c.category,c.subcategory]);if(seen.has(key))continue;seen.add(key);out.push({key,account:t.account,accountName:accounts.get(t.account).name,category:c.category,subcategory:c.subcategory});}
 return out;
}
function axis95Duplicate(s,t){const norm=x=>String(x||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('en-US');return ['income','expense'].includes(t.type)&&s.transactions.some(x=>x.id!==t.id&&x.type===t.type&&x.account===t.account&&x.date===t.date&&money(x.amount)===money(t.amount)&&norm(x.note)===norm(t.note));}
// transaction shortcuts: named encrypted device-local templates, never ledger entries.
function axis95TemplateValid(s,z,row,draftAccount=''){
 if(!row||!v90Valid(s,row)||typeof row.name!=='string'||!row.name.trim()||row.name.length>40||typeof row.note!=='string'||row.note.length>500)return false;
 const accounts=displayAccounts(s),eligible=a=>a&&!a.archived&&!a.closed&&!loanAccount(a)&&owned40(accountOwner(a)),a=accounts.find(a=>a.id===row.account),b=accounts.find(a=>a.id===row.to);
 if(!eligible(a)||!v6OwnerMatch(a,z)||(draftAccount&&draftAccount!==row.account))return false;
 if(row.type==='Other Movement'){if(row.category==='Internal Transfer'&&row.subcategory==='Between Accounts')return eligible(b)&&a.id!==b.id&&!(a.virtualLending&&b.virtualLending)&&(!a.virtualLending||!!axis87Virtual(s,a.id))&&(!b.virtualLending||!!axis87Virtual(s,b.id));return !a.virtualLending&&!row.to&&!['Investments','Loans'].includes(row.category)&&['income','expense'].includes(row.direction);}
 return ['Income','Expense'].includes(row.type)&&row.category!=='Investments'&&!a.virtualLending&&!row.to;
}
function axis95ChangeTemplates(s,rows,op){
 if(!Array.isArray(rows)||rows.length>10)throw Error('Invalid saved templates.');
 const name=String(op?.name||'').trim();if(!name||name.length>40)throw Error('Enter a template name of up to 40 characters.');
 const next=rows.filter(r=>r.name!==name);
 if(op.kind==='remove')return next;
 if(op.kind!=='save')throw Error('Unknown template action.');
 const x=op.template||{},row={name,...(op.pin&&+x.favoriteAmount>0&&+x.favoriteAmount<=1e12&&money(+x.favoriteAmount)===+x.favoriteAmount?{favoriteAmount:String(x.favoriteAmount)}:{}),type:x.type,category:x.category,subcategory:x.subcategory,account:x.account,to:x.to||'',note:String(x.note||'').trim(),...(x.type==='Other Movement'&&['income','expense'].includes(x.direction)?{direction:x.direction}:{})};
 if(!axis95TemplateValid(s,{},row))throw Error('Choose valid active accounts and a supported classification.');
 if(next.length>=10)throw Error('Delete a template before saving another (maximum 10).');
 return [...next,row];
}
function axis95DescriptionSuggestion(s,z,type,account,note,asOf=iso()){
 const normalized=merchant26,query=normalized(note);
 if(!account||query.length<3||!['Income','Expense'].includes(type))return null;
 const a=s.accounts.find(a=>a.id===account);if(!a||a.archived||a.closed||!v6OwnerMatch(a,z))return null;
 const matches=(history21(s).merchants.get(query)||[]).filter(t=>t.account===account&&t.date<=asOf&&t.type===(type==='Expense'?'expense':'income'));
 const prior=matches.filter(t=>!reviewed(t)&&!!v82MetaIndex(s).get(t.id)).map(t=>axis77DuplicateDraft(s,t,asOf)).filter(Boolean).map(x=>x.axisDuplicateClassification);
 return prior.length>=3&&new Set(prior.map(x=>JSON.stringify(x))).size===1?{...prior[0],count:prior.length}:null;
}
function axis95TransferMatches(s,asOf=iso()){
 // Only explicitly classified standalone transfer-like cash legs, never ordinary purchases, refunds or linked trades.
 if(!v90Hierarchy(s))return [];
 const names=new Map(s.accounts.filter(a=>!a.archived&&!a.closed&&!loanAccount(a)&&owned40(accountOwner(a))).map(a=>[a.id,a.name])),meta=v82MetaIndex(s),ids=loanIds(s),from=dayShift(asOf,-90),rows=s.transactions.filter(t=>t.date>=from&&t.date<=asOf&&t.amount>0&&names.has(t.account)&&['income','expense'].includes(t.type)&&!t.linkedEventId&&!t.earningsSourceAccount&&!t.symbol&&!meta.get(t.id)?.linked_purchase_id&&!reviewed(t)).filter(t=>{const c=v90Activity(s,t,ids);return !c.excluded&&v90Valid(s,c)&&c.type==='Other Movement'&&c.category==='Internal Transfer'&&['External Money','Between Accounts'].includes(c.subcategory);});
 const incoming=new Map(),outgoing=rows.filter(t=>t.type==='expense'),reverse=new Map(),candidates=[];
 for(const t of rows)if(t.type==='income'){const k=money(t.amount);if(!incoming.has(k))incoming.set(k,[]);incoming.get(k).push(t);}
 for(const t of outgoing){const list=(incoming.get(money(t.amount))||[]).filter(u=>u.account!==t.account&&Math.abs(Date.parse(u.date)-Date.parse(t.date))<=3*86400000);if(list.length){candidates.push({out:t,list});for(const u of list)reverse.set(u.id,(reverse.get(u.id)||0)+1);}}
 return candidates.sort((a,b)=>b.out.date.localeCompare(a.out.date)).map(({out,list})=>({out,list,status:list.length===1&&reverse.get(list[0].id)===1?'Possible match':'Ambiguous'}));
}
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
function axis101Icon(name){const paths={wallet:['M4 6h15v14H4z','M4 6l12-3v3M15 12h5v4h-5z'],tag:['M3 4h8l10 10-7 7L3 10z','M7 8h.01'],calendar:['M4 5h16v16H4z','M8 3v4M16 3v4M4 10h16'],star:['M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.5l-5.7 3 1.1-6.3L2.8 9.7l6.4-.9z']};return $('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},...(paths[name]||paths.tag).map((d,i)=>$('path',{d,key:i})));}
function axis101FieldRow(icon,field){return $('div',{className:'axis101-field-row'},$('span',{className:'axis101-field-icon'},axis101Icon(icon)),field);}
function frequent67(s,from,options,asOf){
 const allowed=new Map(options.flatMap(([,list])=>list.map(o=>[o.value,o.label])));
 const counts=new Map();
 for(const t of s.transactions){
  if(t.type!=='transfer'||t.account!==from||t.linkedEventId||!allowed.has(t.to)||t.date>asOf||!active54(s.accounts.find(a=>a.id===t.to)))continue;
  counts.set(t.to,(counts.get(t.to)||0)+1);
 }
 const [win,next]=[...counts].sort((a,b)=>b[1]-a[1]);
 return win&&win[1]>=2&&win[1]>(next?.[1]||0)?{to:win[0],name:allowed.get(win[0])}:null;
}
function suggestEntry67(s,z,account){
 if(!account||!['Expense','Income'].includes(z.type)||z.note.trim().length<3)return null;
 const r=suggest20(s,{kind:z.type.toLowerCase(),source:account,note:z.note,category:'',sub:''});
 if(!r.category||!r.sub||!v90Valid(s,{type:z.type,category:r.category,subcategory:r.sub}))return null;
 return {category:r.category,subcategory:r.sub,label:r.suggestion};
}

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
function v92Enabled(s){return !!s?.classificationMetadata?.v7_0_reorganization;}
function v92Fingerprint(doc){
 const sort=(xs,key)=>(xs||[]).slice().sort((a,b)=>String(a[key]).localeCompare(String(b[key]),'en'));
 const meta={...doc.classification_metadata,records:sort(doc.classification_metadata?.records,'transaction_id')};
 const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])):v;
 const text=JSON.stringify(canon({accounts:sort(doc.accounts,'id'),transactions:sort(doc.transactions,'id'),categories:sort(doc.categories,'name'),classification_metadata:meta}));
 // Two independent 32-bit checksums guard against accidental overwrites, not authentication.
 let h1=2166136261,h2=0x9e3779b9;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);h1=Math.imul(h1^c,16777619);h2=Math.imul(h2^c,2246822519);h2^=h2>>>13;}return text.length+':'+(h1>>>0).toString(16)+':'+(h2>>>0).toString(16);
}
function v92Migration(s,doc){
 const fail=()=>{throw Error('Account split requires the exact reviewed source ledger. Your vault may contain newer or changed records. Nothing was overwritten. Export a backup and use a separate empty vault, or reconcile your newer data first.');};
 const marker=doc.classification_metadata.v7_0_reorganization;
 if(!marker.source_fingerprint||v92Fingerprint(v102LegacyExport(portableExport(s)))!==marker.source_fingerprint)fail();
 const names=new Map(doc.accounts.map(a=>[a.name,a.id]));if(names.size!==doc.accounts.length)fail();
 const mapped=doc.transactions.map(t=>({...t,account:names.get(t.account),...(t.to?{to:names.get(t.to)}:{})}));
 const old=new Map(s.transactions.map(t=>[t.id,t])),oldAccounts=new Set(s.accounts.map(a=>a.id));
 const newIds=new Set(mapped.map(t=>t.id));if(!s.transactions.every(t=>newIds.has(t.id)))fail();
 const out={...s,accounts:doc.accounts,transactions:mapped,categories:doc.categories,classificationMetadata:doc.classification_metadata};
 validate(out);if(net(out)!==net(s))fail();
 for(const t of out.transactions)if(t.type!=='price'&&!v90Valid(out,v90Activity(out,t)))fail();
 return {next:out,v92Reorganization:true,added:mapped.filter(t=>!old.has(t.id)),updated:mapped.filter(t=>old.has(t.id)&&!F7.equal(t,old.get(t.id))),skipped:mapped.filter(t=>old.has(t.id)&&F7.equal(t,old.get(t.id))),newAccounts:out.accounts.filter(a=>!oldAccounts.has(a.id)),categoryChanges:2,metadataChanges:out.classificationMetadata.records.length,notes:['Source verified. Travel, lending classification and statement-backed OnePay split applied; settings retained.'],accountMappings:[]};
}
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
function lending19(s,a,until=iso()){
 return axis80Memo(s,['lending19',a.id,until],()=>{
  const ctx=v102Context(s),parts={claim:0,payout:0,morpho:0,other:0},days=new Map();
  let advertised=null,adDate=null;let deposits=0,withdrawals=0,rewards=0,statement=null,unverified=0;
  for(const t of s.transactions){
   if(t.date>until)continue;
   const position=t.account===a.parent&&t.symbol===lendingSymbol;
   if(!position&&t.type!=='income')continue;
   const x=evidence19(s,t),item=days.get(t.date)||{flow:0,paid:0,units:0};
   if(position){
    if(t.type==='price'){
     const v=v82MetaIndex(s).get(t.id)?.lending19;
     if(Number.isFinite(v?.advertised)&&(!adDate||t.date>=adDate)){advertised=v.advertised;adDate=t.date}
     if(v?.kind==='balance'&&t.date===v.date&&Number.isFinite(v.reported)&&(!statement||v.date>=statement.date))statement=v;
    }else if(['buy','sell'].includes(t.type)){
     const buy=t.type==='buy',amount=x?.kind===(buy?'deposit':'withdrawal')?+x.usd:t.amount;
     if(buy)deposits+=amount+t.fee;else withdrawals+=amount-t.fee;
     item.flow+=(buy?amount:-amount)+t.fee;item.units+=buy?t.units:-t.units;
     if(v82MetaIndex(s).get(t.id)?.provisional_quantity_or_proceeds)unverified++;
    }else continue;
    if(!provisional29(s,t)&&(!item.last||chronological(item.last,t)<=0))item.last=t;
   }else{
    const e=v102Effective(s,t,ctx);
    if(e?.earningsKind!=='lending'||e.earningsSourceAccount!==a.id)continue;
    const kind=['claim','payout','morpho'].includes(x?.kind)?x.kind:/MORPHO/i.test(t.earningsSourceAsset||t.note)?'morpho':/Coinbase One|Reward Payout/i.test(t.note)?'payout':/claim/i.test(t.note)?'claim':'other';
    const paid=receipt19(s,t);parts[kind]+=paid;item.paid+=paid;rewards+=paid;
   }
   days.set(t.date,item);
  }
  const h=ledger(s,until).holdings.find(h=>h.account===a.parent&&h.symbol===lendingSymbol);
  const value=h?.value||0,net=deposits-withdrawals,base=value-net,total=base+rewards;
  let shares=0,rate=0,earned=0,observed=null,prior=null,exposure=0,funded=0,atMark=null,firstFunding=null;
  const series=[...days.keys()].sort().map(date=>{
   const d=days.get(date);
   if(prior&&shares>0&&rate>0){
    const span=(Date.parse(date)-Date.parse(prior))/86400000;
    exposure+=shares*rate*span;funded+=span
   }
   prior=date;shares+=d.units;earned+=d.paid-d.flow;
   if(d.last){
    if(!firstFunding&&shares>0)firstFunding=date;
    rate=d.last.price;observed=date;
    atMark=yield23(money(earned+shares*rate),exposure,funded)
   }
   return {date,value:money(earned+shares*rate)};
  });
  if(series.length)series.at(-1).value=money(total);
  const earlyReward=series.some(point=>point.date<firstFunding&&days.get(point.date).paid>0);
  const estimate=unverified||earlyReward?null:atMark;
  return {advertised,adDate,apy:estimate&&{...estimate,from:firstFunding,end:observed},parts,series,statement,unverified,value,shares:h?.shares||0,observed,net:money(net),deposited:money(deposits),withdrawn:money(withdrawals),baseEarnings:money(base),rewards:money(rewards),total:money(total)};
 });
}
function savings191(s,a,today=iso()){
 return axis80Memo(s,['savings191',a.id,today],()=>{
  const ctx=v102Context(s),days=new Map(),months=new Map();
  for(const t of s.transactions){
   if(t.type!=='income'||t.date>today)continue;
   const e=v102Effective(s,t,ctx);
   if(e?.earningsSourceAccount!==a.id||e.earningsKind!=='interest')continue;
   const m=t.date.slice(0,7);
   days.set(t.date,money((days.get(t.date)||0)+t.amount));
   months.set(m,money((months.get(m)||0)+t.amount));
  }
  let total=0;
  const series=[...days.keys()].sort().map(date=>({date,value:total=money(total+days.get(date))}));
  return {total,series,months:[...months.keys()].sort().reverse().map(m=>[m,months.get(m)])};
 });
}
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
function preview19(s,doc){
 const {originals,quote}=doc.axis19Migration,raw=new Map(doc.transactions.map(t=>[t.id,t])),meta=new Map(doc.classification_metadata.records.map(m=>[m.transaction_id,m]));
 const old=new Map(originals.map(t=>[t.id,t])),named=new Map(portableExport(s).transactions.map(t=>[t.id,t]));
 const conflict=()=>{throw Error('Lending records changed or this file is incomplete. No changes applied. Reconcile against a fresh export.')};
 if(!old.size||old.size!==originals.length||raw.size!==doc.transactions.length||old.has(quote))conflict();
 const q=raw.get(quote),a=lendingAccounts(s).find(a=>s.accounts.find(b=>b.id===a.parent)?.name===q?.account),v=meta.get(quote)?.lending19;
 if(!a||!q||typeof quote!=='string'||q.type!=='price'||q.symbol!==lendingSymbol||!validPostingDate(q.date)||q.date>iso()||v?.kind!=='balance'||v.date!==q.date||!Number.isFinite(v.balance)||v.balance<=0||!Number.isFinite(v.reported)||q.amount!==0||q.units!==0||q.fee!==0||!(q.price>0))conflict();
 const updated=[],added=[],changes=new Map(),existing=v82MetaIndex(s),already=named.has(quote);
 if(already&&!F7.equal(named.get(quote),q))conflict();
 for(const [id,t] of named){
  if(t.date<=q.date&&((t.account===q.account&&t.symbol===lendingSymbol&&t.type!=='price')||(t.earningsKind==='lending'&&t.earningsSourceAccount===v102LendingPrefix+q.account))&&!old.has(id))conflict();
  if(!already&&t.account===q.account&&t.symbol===lendingSymbol&&t.type==='price'&&t.date>=q.date)conflict();
 }
 const transactions=s.transactions.map(t=>{
  if(!old.has(t.id))return t;
  const before=old.get(t.id),after=raw.get(t.id),m=existing.get(t.id),x=meta.get(t.id)?.lending19;
  if(!after||!m||!x||x.date!==t.date||x.amount!==t.amount||Math.abs(+x.usd-t.amount)>.005001||!(+x.usd>=0)||!F7.equal(named.get(t.id),already?after:before))conflict();
  let row=t,r={...m,lending19:x};
  if(t.type==='income'){
   if(before.earningsSourceAccount!==v102LendingPrefix+q.account||before.earningsKind!=='lending'||!['general','claim','morpho','payout'].includes(x.kind))conflict();
   if(x.kind==='general'){
    row={...t,earningsKind:'interest',earningsSourceAccount:t.account,earningsAttribution:'explicit',earningsSourceAsset:'USDC'};
    r={...r,subcategory:'Interest',activity_subcategory:'Interest'};
   }
  }else{
   if(!['buy','sell'].includes(t.type)||t.account!==a.parent||t.symbol!==lendingSymbol||x.kind!==(t.type==='buy'?'deposit':'withdrawal'))conflict();
   if(before.units!==after.units||before.price!==after.price){
    if(!(after.units>0&&after.price>0)||Math.abs(after.units/before.units-1)>.05||money(after.units*after.price)!==t.amount)conflict();
    row={...t,units:after.units,price:after.price,note:after.note};
    r={...r,provisional_quantity_or_proceeds:x.asset==='STEAKUSDC',classification_basis:'Coinbase statement '+x.ref};
   }
  }
  if(!F7.equal({...row,account:before.account,...(row.earningsSourceAccount?{earningsSourceAccount:x.kind==='general'?before.account:before.earningsSourceAccount}:{})},after))conflict();
  if(already&&!F7.equal(m.lending19,x))conflict();
  if(!already){changes.set(t.id,r);if(row!==t)updated.push(row)}
  return row;
 });
 if([...old.keys()].some(id=>!named.has(id)))conflict();
 if(already)return {next:s,skipped:s.transactions,updated,added,newAccounts:[],notes:['Lending evidence already installed.']};
 const obs={id:quote,account:a.parent,type:'price',symbol:lendingSymbol,units:0,price:q.price,date:q.date,note:q.note,category:'Market price observation',amount:0,fee:0};
 added.push(obs);transactions.push(obs);
 const records=s.classificationMetadata.records.map(m=>changes.get(m.transaction_id)||m);
 records.push({transaction_id:quote,date:q.date,source_account:q.account,account_owner:accountOwner(a),category:obs.category,subcategory:'',economic_type:'Valuation',activity_excluded:true,activity_type:null,activity_category:null,activity_subcategory:null,classification_basis:'Coinbase screenshot',lending19:v});
 const next={...s,transactions,classificationMetadata:{...s.classificationMetadata,records}};
 validate(next);
 if(lending19(next,a,q.date).value!==v.balance)conflict();
 return {next,added,updated,skipped:s.transactions.filter(t=>!changes.has(t.id)),metadataChanges:changes.size+1,newAccounts:[],lending19:true,notes:['Lending statement precision, reward sources and a balance observation. No cash added or removed.']};
}

function v92LendingSummary(s,a,until=iso()){
 return lending19(s,a,until);
}

function v92LendingMovement(s,a,op,amount,unitsInput,date,recordId){
 if(!['buy','sell'].includes(op)||!validPostingDate(date)||date>iso()||!Number.isFinite(amount)||money(amount)!==amount||amount<=0)throw Error('Enter a valid date and positive USDC amount (to cents).');
 const p=ledger(s,date).holdings.find(h=>h.account===a.parent&&h.symbol===lendingSymbol),last=s.transactions.filter(t=>t.account===a.parent&&t.symbol===lendingSymbol&&t.price>0&&t.date<=date).slice().sort(chronological).at(-1),rate=last?.price||0,actual=String(unitsInput??'').trim()!=='',units=actual?Number(unitsInput):rate>0?amount/rate:0;
 if(!Number.isFinite(units)||units<=0)throw Error('Enter the actual number of vault shares shown in the transaction, or first record a redemption valuation.');
 if(op==='sell'&&(!p||units>p.shares+Math.max(1e-12,p.shares*1e-12)))throw Error('Withdrawal exceeds recorded lending holdings. Supply the exact shares redeemed.');
 const t={id:recordId,date,type:op,account:a.parent,amount,category:op==='buy'?'Investment purchases':'Investment sales',note:(op==='buy'?'Lent USDC':'Withdrew lent USDC')+' | USD/USDC assumed 1; '+(actual?'Actual vault shares supplied.':'PROVISIONAL: Shares estimated from last recorded vault conversion rate.'),symbol:lendingSymbol,units,price:amount/units,fee:0};
 let next=v90Record({...s,transactions:[...s.transactions,t]},t,{type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'},null);const m=next.classificationMetadata;next={...next,classificationMetadata:{...m,records:m.records.map(r=>r.transaction_id===t.id?{...r,provisional_quantity_or_proceeds:!actual,classification_basis:'Manual stablecoin lending transfer; underlying USDC amount'}:r)}};validate(next);return next;
}



// exact V7.1 travel migration and optional reports; no Dashboard changes.
function v93Migration(s,doc){
 const fail=()=>{throw Error('Travel review requires the exact reviewed source ledger. Your vault may contain newer or changed records. Nothing was overwritten. Export a backup and reconcile newer entries first.');};
 const marker=doc.classification_metadata.v7_1_travel_review;
 if(!marker?.source_fingerprint||v92Fingerprint(v102LegacyExport(portableExport(s)))!==marker.source_fingerprint)fail();
 const names=new Map(doc.accounts.map(a=>[a.name,a.id]));if(names.size!==doc.accounts.length)fail();
 const mapped=doc.transactions.map(t=>({...t,account:names.get(t.account),...(t.to?{to:names.get(t.to)}:{})}));
 const old=new Map(s.transactions.map(t=>[t.id,t])),newIds=new Set(mapped.map(t=>t.id));if(newIds.size!==mapped.length||!s.transactions.every(t=>newIds.has(t.id)))fail();
 const out={...s,accounts:doc.accounts,transactions:mapped,categories:doc.categories,classificationMetadata:doc.classification_metadata};
 validate(out);const before=ledger(s),after=ledger(out);if(net(out)!==net(s)||!F7.equal(before.balances,after.balances)||!F7.equal(before.holdings,after.holdings))fail();
 const groups=rows=>{const m=new Map();for(const t of rows){const k=JSON.stringify([t.date,t.type,t.account,t.to||'',t.symbol||'']);m.set(k,money((m.get(k)||0)+t.amount));}return Object.fromEntries(m);};
 if(!F7.equal(groups(s.transactions),groups(mapped)))fail();for(const t of mapped)if(t.type!=='price'&&!v90Valid(out,v90Activity(out,t)))fail();
 return {next:out,v92Reorganization:true,v93TravelReview:true,added:mapped.filter(t=>!old.has(t.id)),updated:mapped.filter(t=>old.has(t.id)&&!F7.equal(t,old.get(t.id))),skipped:mapped.filter(t=>old.has(t.id)&&F7.equal(t,old.get(t.id))),newAccounts:[],categoryChanges:1,metadataChanges:out.classificationMetadata.records.length,notes:['Source verified. Approved Travel review, one split and Health & Care added. Daily ledger balances preserved.']};
}
function v93ExpenseReport(s,rows){
 const h=v90Hierarchy(s);if(!h)return [];
 const totals=new Map(Object.keys(h.Expense).map(c=>[c,{category:c,gross:0,recovery:0,net:0}])),ids=loanIds(s);
 for(const t of rows){const a=v90Activity(s,t,ids);if(a.excluded)continue;const c=a.type==='Expense'?a.category:a.category==='Reimbursements'?a.subcategory:null;if(c===axis63Missing&&!totals.has(c))totals.set(c,{category:c,gross:0,recovery:0,net:0});if(!totals.has(c))continue;const r=totals.get(c);if(a.type==='Expense')r.gross+=t.amount;else r.recovery+=(t.type==='income'?1:-1)*t.amount;}
 return [...totals.values()].map(r=>({...r,gross:money(r.gross),recovery:money(r.recovery),net:money(r.gross-r.recovery)}));
}
function v93PeriodTotals(s,z,from,to){
 const rows=v6Rows(s,z).filter(t=>t.date>=from&&t.date<=to);
 const total=v93ExpenseReport(s,rows).reduce((n,r)=>n+r.net,0);
 const travel=money(v93TripTotals(s,rows).reduce((n,r)=>n+r.net,0));
 return {everyday:money(total-travel),travel};
}
function v93TripTotals(s,rows){const m=new Map(),meta=v82MetaIndex(s);for(const t of rows){const a=v90Activity(s,t),expense=a.type==='Expense';if(a.excluded||!travel56(s,a,meta.get(t.id)?.reimbursed_expense_subcategory))continue;const label=String(meta.get(t.id)?.trip_label||'').trim()||'Unassigned trip';let r=m.get(label)||{label,gross:0,recovery:0,count:0};if(expense)r.gross+=t.amount;else r.recovery+=(t.type==='income'?1:-1)*t.amount;r.count++;m.set(label,r);}return [...m.values()].map(r=>({...r,gross:money(r.gross),recovery:money(r.recovery),net:money(r.gross-r.recovery)})).sort((a,b)=>b.gross-a.gross);}
function v93SavingsReport(s,z,from,to){const end=ledger(s,to),rows=v6Rows(s,z),accounts=displayAccounts(s).filter(a=>v6OwnerMatch(a,z)&&!a.archived&&(['Savings','HYSA','CD'].includes(a.type)));return accounts.map(a=>{if(a.virtualLending){const x=v92LendingSummary(s,a,to),y=v92LendingSummary(s,a,dayShift(from,-1));return {name:a.name,balance:x.value,earnings:money(x.total-y.total),note:'Estimated vault yield plus distributed rewards',observed:x.observed};}return {name:a.name,balance:end.balances[a.id]||0,earnings:money(rows.filter(t=>v109ActivityAccountMatch(s,t,a)&&t.date>=from&&t.date<=to&&v90Activity(s,t).type==='Income'&&v90Activity(s,t).category==='Investments'&&v90Activity(s,t).subcategory==='Interest').reduce((v,t)=>v+t.amount,0)),note:'Recorded interest postings',observed:null};});}

// account-local gross income/expense analysis and shared page history.
function v103BackIcon(){return $('svg',{width:24,height:24,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},$('path',{d:'M15 5l-7 7 7 7'}));}
function v103AccountRows(...args){return screenModules.accounts.helpers.v103AccountRows.apply(this,args)}
function v103AccountAnalysis(...args){return screenModules.accounts.helpers.v103AccountAnalysis.apply(this,args)}

// non-destructive earnings attribution and single-entry events.
const v106Extra=['earningsSourceAsset','linkedEventId','earningsEventRole','earningsEventMode'];
const v106Meta=t=>Object.fromEntries(v106Extra.filter(k=>t[k]!==undefined).map(k=>[k,t[k]]));
function v106SameFullExport(current,incoming){
 const by=new Map(current.transactions.map(t=>[t.id,t]));
 const filled={...incoming,transactions:incoming.transactions.map(t=>{const old=by.get(t.id);return old?{...v106Meta(old),...t}:t;})};
 return v102SameFullExport(current,filled);
}
function v106Migrate(input){
 const s=v102Migrate(input),patches=new Map();let by=null;
 const patch=(t,meta)=>{const next={...t,...patches.get(t.id),...meta};if(!F7.equal(next,t))patches.set(t.id,next);};
 for(const t of s.transactions){
  if(t.type!=='income'||!t.earningsKind){if(t.earningsSourceAsset!==undefined){const clean={...t};delete clean.earningsSourceAsset;patches.set(t.id,clean);}continue;}if(t.earningsAttribution==='explicit'||t.linkedEventId)continue;
  let asset='',pair=null;
  if(t.earningsKind==='dividend')asset=(t.note.match(/\bDIV:([A-Z0-9.\-]+)\(/i)||t.note.match(/^IBKR paid cash dividend\s*\|\s*([A-Z0-9.\-]+)\s*$/i)||[])[1]||'';
  if(['staking','lending'].includes(t.earningsKind)&&t.id.endsWith('-receipt')){
   if(!by)by=new Map(s.transactions.map(t=>[t.id,t]));const base=t.id.slice(0,-8),candidate=by.get(base+'-trade')||by.get(base+'-acquisition');
   if(candidate?.type==='buy'&&candidate.account===t.account&&candidate.date===t.date&&candidate.amount===t.amount&&candidate.fee===0&&!candidate.linkedEventId&&candidate.symbol)pair=candidate;
  }
  if(t.earningsKind==='staking'&&pair)asset=pair.symbol;
  if(t.earningsKind==='lending'&&t.earningsSourceAccount.startsWith(v102LendingPrefix))asset=lendingSymbol;
  if(asset&&!t.earningsSourceAsset)patch(t,{earningsSourceAsset:asset.toUpperCase()});
  if(pair){const event='historical-earnings:'+t.id;patch(t,{linkedEventId:event,earningsEventRole:'income',earningsEventMode:'historical'});patch(pair,{linkedEventId:event,earningsEventRole:'acquisition',earningsEventMode:'historical'});}
 }
 return patches.size?{...s,transactions:s.transactions.map(t=>patches.get(t.id)||t)}:s;
}
const dividendLabel57='Dividends included';
function v106AssetPerformance(s,symbol,accounts,until=iso(),l=lendingView(s,ledger(s,until))){
 const sym=symbol.toUpperCase(),ids=new Set(accounts),hs=l.holdings.filter(h=>ids.has(h.account)&&h.symbol===sym);
 const payouts=payouts57(s,ids,new Set([sym]),until).get(sym)||[];
 // Trade fees are already included in the ledger.
 const sources=new Set([...ids].map(v102Parent));
 const realized=money([...sources].reduce((v,id)=>v+(l.realizedByPosition[posKey(id,sym)]||0),0));
 const unrealized=money(hs.reduce((v,h)=>v+h.value-h.basis,0));
 const result=assetResult57(realized,unrealized,payouts);
 return {symbol:sym,value:money(hs.reduce((v,h)=>v+h.value,0)),...result,rows:payouts.map(p=>p.row)};
}
function v106SourceGroups(s,kind,include=[]){
 const groups=v105AccountGroups(s,include,kind==='interest'?'funding':'investment');
 if(kind==='lending'){return [['Lending',displayAccounts(s).filter(a=>a.virtualLending).map(a=>({value:a.id,label:a.name}))]].filter(g=>g[1].length);}
 if(kind==='interest')return groups.map(([g,opts])=>[g,opts.filter(o=>include.includes(o.value)||s.accounts.find(a=>a.id===o.value)?.features40?.interest!==false)]).filter(g=>g[1].length);
 if(kind==='staking')return groups.map(([g,opts])=>[g,opts.filter(o=>features40(s.accounts.find(a=>a.id===o.value)||{}).staking)]).filter(g=>g[1].length);
 return groups;
}
function axis62EarningAssets(s,source){if(!source)return [];const account=v102Parent(source),symbols=new Set(),add=v=>{if(!productSymbol40(v)&&typeof v==='string'&&v.trim())symbols.add(v.trim().toUpperCase());};for(const t of s.transactions||[]){if(['buy','sell','asset_transfer'].includes(t.type)&&(t.account===account||t.type==='asset_transfer'&&t.to===account))add(t.symbol);}for(const h of s.holdings||[])if(h.account===account)add(h.symbol);return [...symbols].sort((a,b)=>a.localeCompare(b));}
// Asset entry policy: purchases may introduce symbols; disposals require recorded units.
function axis81SaleAssets(s,account,date=iso(),old=null){if(!account)return [];const symbols=new Set(ledger(s,date).holdings.filter(h=>h.account===account&&h.shares>0&&!productSymbol40(h.symbol)).map(h=>h.symbol));if(old&&old.account===account&&['sell','asset_transfer'].includes(old.type)&&old.symbol)symbols.add(old.symbol);return [...symbols].sort((a,b)=>a.localeCompare(b));}
function axis81RequireExisting(s,op,account,symbol,date,old=null){if(['sell','asset_transfer'].includes(op)&&!axis81SaleAssets(s,account,date,old).includes(symbol))throw Error('Select an asset held in the source account on the transaction date.');}
function axis81TargetAssets(s,account,old=null){const symbols=new Set(axis62EarningAssets(s,account));if(old?.account===account&&old.symbol)symbols.add(old.symbol);return [...symbols].sort((a,b)=>a.localeCompare(b));}
// Purchases accept either statement cash (fee included) or an execution price.
// Only the existing units, price, net trade amount and fee go into the ledger.
function purchaseNumbers55(f){
 if(f.buyMode==='units'){
  if(!(Number(f.price)>0))throw Error('Enter a positive price per share.');
  const units=money(Number(f.totalPaid)-Number(f.fee||0))/Number(f.price);
  const trade=purchaseNumbers55({...f,units,buyMode:'total'});
  if(money(trade.units*Number(f.price))!==trade.amount)throw Error('Check the calculated shares.');
  return {...trade,price:Number(f.price)};
 }
 const units=Number(f.units),fee=Number(f.fee??0);
 const positive=n=>Number.isFinite(n)&&n>=1e-12&&n<=1e12;
 if(!positive(units))throw Error('Enter a positive number of shares or units.');
 if(!Number.isFinite(fee)||fee<0||fee>1e12||money(fee)!==fee)throw Error('Enter a nonnegative fee in dollars and cents.');
 let amount,price;
 if(f.buyMode==='total'){
  const total=Number(f.totalPaid);
  if(!Number.isFinite(total)||total<=0||total>1e12||money(total)!==total)throw Error('Enter the total paid in dollars and cents.');
  if(total<=fee)throw Error('The total paid must be greater than the fee.');
  amount=(Math.round(total*100)-Math.round(fee*100))/100;
  price=amount/units;
  if(!positive(price)||money(units*price)!==amount||money(amount+fee)!==total)throw Error('Check the total, shares and fee. The unit price is out of range.');
 }else if(f.buyMode==='price'){
  price=Number(f.price);
  if(!positive(price))throw Error('Enter a positive price per share.');
  amount=money(price*units);
  if(amount<.01||money(amount+fee)>1e12)throw Error('Check the purchase amount. The shares must cost at least $0.01.');
 }else throw Error('Choose how to enter the purchase.');
 return {units,price,amount,fee};
}
function purchaseAssets55(s,account,date){
 const selected=s.accounts.find(a=>a.id===account);
 if(!selected||!validPostingDate(date))return {held:[],others:[]};
 return derived341(s,['buy-symbols',account,date],()=>{
  const owner=accountOwner(selected),held=new Set(),others=new Set();
  const allowed=new Set(s.accounts.filter(a=>active54(a)&&!loanAccount(a)&&accountOwner(a)===owner).map(a=>a.id));
  for(const h of ledger(s,date).holdings){
   if(h.shares<=0||isYield40(h.symbol)||h.symbol==='CASH')continue;
   if(h.account===account)held.add(h.symbol);
   else if(allowed.has(h.account))others.add(h.symbol);
  }
  for(const symbol of held)others.delete(symbol);
  return {held:[...held].sort(),others:[...others].sort()};
 });
}
function purchase55(s,f,original){
 if(!validPostingDate(f.date)||!s.accounts.some(a=>a.id===f.account))throw Error('Select an account and a valid trade date.');
 const adding=f.symbol===':new';
 const symbol=String((adding?f.newSymbol:f.symbol)||'').trim().toUpperCase();
 if(!symbol||symbol.length>100||symbol===':NEW'||isYield40(symbol)||symbol==='CASH')throw Error('Enter a market asset symbol. Cash and lending use separate entries.');
 const keep=original?.type==='buy'&&original.account===f.account&&original.symbol===symbol;
 if(!adding&&!keep){
  const {held,others}=purchaseAssets55(s,f.account,f.date);
  if(!held.includes(symbol)&&!others.includes(symbol))throw Error('Select a current asset or choose Add new asset.');
 }
 return {symbol,...purchaseNumbers55(f)};
}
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
function v106Event(s,f,eventId,previousAcquisition=null,allowNewToken=false){
 const kind=String(f.kind),method=String(f.method),source=String(f.source),date=String(f.date),symbol=String(f.sourceAsset||'').trim().toUpperCase(),asset=String(f.targetAsset||'').trim().toUpperCase(),destination=String(f.destination||''),target=String(f.target||''),purchaseDate=method==='reinvest'?String(f.purchaseDate||date):date;
 const num=x=>Number(x),amount=method==='direct'?money(num(f.units)*num(f.unitPrice)):money(num(f.amount)),fee=method==='reinvest'?money(num(f.fee||0)):0,units=method==='direct'?num(f.units):method==='reinvest'?num(f.buyUnits):0,price=method==='direct'?num(f.unitPrice):method==='reinvest'?num(f.buyPrice):0;
 const allowed=(groups,x)=>groups.some(g=>g[1].some(o=>o.value===x));
 if(!v102Kinds.has(kind)||!['cash','direct','reinvest'].includes(method)||!allowed(v106SourceGroups(s,kind),source))throw Error('Select the account generating the earnings.');if([v102Parent(source),...(method==='direct'?[target]:method==='reinvest'?[destination,target]:[destination])].some(a=>!owned40(accountOwner(s.accounts.find(x=>x.id===a)))))throw Error('Choose source and receiving accounts with an assigned owner.');
 if(!validPostingDate(date)||date>iso()||!validPostingDate(purchaseDate)||purchaseDate<date||purchaseDate>iso())throw Error('Enter valid earnings and purchase dates.');
 if(!Number.isFinite(amount)||amount<=0)throw Error('Earnings must be at least $0.01 at recorded precision.');
 if(['dividend','staking'].includes(kind)&&!symbol)throw Error('Select the asset generating the earnings.');
 if(kind!=='lending'&&symbol&&!axis62EarningAssets(s,source).includes(symbol))throw Error('Select a recorded asset belonging to the source account.');
 if(symbol.length>100||asset.length>100)throw Error('Asset symbol is too long.');
 // A market-only account can settle its own earnings on its internal cash ledger.
 const ownSettlement=['dividend','staking'].includes(kind)&&destination===posting331(s,source,'funding');
 if(method!=='direct'&&!ownSettlement&&!allowed(v105AccountGroups(s,f.external34?[destination]:[],'funding'),destination))throw Error('Select the receiving cash account.');
 if(method!=='cash'&&(!allowed(v105AccountGroups(s,[],'investment'),target)||!asset||!Number.isFinite(units)||units<=0||!Number.isFinite(price)||price<=0||!Number.isFinite(fee)||fee<0))throw Error('Enter a valid acquisition account, asset, units, price and fee.');
 if(method!=='cash'&&!axis81TargetAssets(s,target,previousAcquisition).includes(asset)&&!(allowNewToken&&kind==='lending'&&asset!==lendingSymbol&&/^[A-Z0-9][A-Z0-9._-]{0,29}$/.test(asset)))throw Error('Select a recorded asset in the receiving investment account. Use Buy to add a new asset.');
 const cost=method==='cash'?0:money(units*price);if(method!=='cash'&&cost<=0)throw Error('Acquisition value must be at least $0.01.');
 if(method==='reinvest'&&money(cost+fee)>amount)throw Error('Reinvestment including fees exceeds the earnings. Use a separate purchase for extra contributions.');
 const note=String(f.note||'').trim().slice(0,380),records=[],meta={linkedEventId:eventId,earningsEventMode:kind==='interest'&&method==='cash'&&f.compound?'reinvest':method},srcAsset=kind==='lending'?lendingSymbol:symbol;
 const income={...meta,earningsEventRole:'income',id:eventId+':income',date,type:'income',account:method==='direct'?target:destination,amount,category:'Investments',note:note||('Investment earnings · '+kind+(srcAsset?' · '+srcAsset:'')),earningsSourceAccount:source,earningsKind:kind,earningsAttribution:'explicit',...(srcAsset?{earningsSourceAsset:srcAsset}:{})};
 records.push([income,{type:'Income',category:'Investments',subcategory:v107EarningSub(s,kind)}]);
 if(method==='reinvest'&&destination!==target)records.push([{...meta,earningsEventRole:'funding',id:eventId+':funding',date:purchaseDate,type:'transfer',account:destination,to:target,amount:money(cost+fee),category:'Internal transfers',note:'Reinvestment funding · '+asset},{type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'}]);
 if(method!=='cash')records.push([{...meta,earningsEventRole:'acquisition',id:eventId+':acquisition',date:purchaseDate,type:'buy',account:target,symbol:asset,units,price,fee,amount:cost,category:'Investment purchases',note:method==='direct'?'In-kind earnings acquisition · '+asset:'Reinvested earnings · '+asset},{type:'Other Movement',category:'Investments',subcategory:'Buy'}]);
 if(records.some(([t])=>s.transactions.some(x=>x.id===t.id||x.linkedEventId===eventId)))throw Error('This earnings event already exists.');
 let next=s;for(const [t,a] of records){
  next={...next,transactions:[...next.transactions,t]};
  if(v90Hierarchy(next))next=v90Record(next,t,a,null);
 }
 if(kind==='lending'&&next.classificationMetadata&&f.rewardSource){
  const m=next.classificationMetadata,usd=method==='direct'?String(units*price):String(f.amount);
  next={...next,classificationMetadata:{...m,records:m.records.map(r=>r.transaction_id===income.id?{...r,lending19:{kind:f.rewardSource,usd,date,amount}}:r)}};
 }
 const prior=f.vault34,acq=records.find(([t])=>t.earningsEventRole==='acquisition')?.[0];
 if(prior&&acq?.symbol===lendingSymbol&&next.classificationMetadata){
  const same=prior.account===acq.account&&prior.date===acq.date&&prior.amount===acq.amount&&prior.units===acq.units&&prior.price===acq.price;
  const m=next.classificationMetadata;
  next={...next,classificationMetadata:{...m,records:m.records.map(r=>r.transaction_id!==acq.id?r:{
   ...r,provisional_quantity_or_proceeds:prior.estimated,
   ...(same&&prior.basis?{classification_basis:prior.basis}:{}),
   ...(same&&prior.deposit?{lending19:prior.deposit}:{})
  })}};
 }
 validate(next);ledger(next);return {next,records:records.map(([t])=>t),amount,cost,fee,leftover:method==='reinvest'?money(amount-cost-fee):method==='cash'?amount:0};
}
function v106EventRows(s,event){return s.transactions.filter(t=>t.linkedEventId===event);}
function v106EventDraft(s,event){const rows=v106EventRows(s,event),i=rows.find(t=>t.earningsEventRole==='income'),b=rows.find(t=>t.earningsEventRole==='acquisition');if(!i||i.earningsEventMode==='historical')throw Error('Historical linked receipts cannot be rebuilt automatically.');const vault=b?.symbol===lendingSymbol,meta=vault?v82MetaIndex(s).get(b.id):null;
 const group=i.earningsKind==='lending'&&groups29(s).find(g=>g.v?.id===i.earningsSourceAccount);
 const internal=group&&(i.earningsEventMode==='direct'?i.account===group.a.id:i.account===(group.cash||group.a).id)&&(!b||b.account===group.a.id);
 const full=!vault||i.earningsEventMode==='reinvest'&&b.date===i.date&&b.amount===i.amount&&!b.fee;
 return {external34:!!(i.earningsKind==='lending'&&(!internal||!full)),shares:vault&&!meta?.provisional_quantity_or_proceeds?b.units:'',vault34:vault?{
  estimated:!!meta?.provisional_quantity_or_proceeds,basis:meta?.classification_basis,deposit:meta?.lending19,
  amount:b.amount,date:b.date,units:b.units,price:b.price,account:b.account
 }:null,rewardSource:evidence19(s,i)?.kind||'',kind:i.earningsKind,method:i.earningsEventMode,source:i.earningsSourceAccount,sourceAsset:i.earningsSourceAsset||'',date:i.date,destination:i.account,target:b?.account||'',targetAsset:b?.symbol||'',units:b?.units||'',unitPrice:b?.price||'',amount:evidence19(s,i)?.usd||i.amount,buyUnits:b?.units||'',buyPrice:b?.price||'',fee:b?.fee||0,purchaseDate:b?.date||i.date,note:i.note};}
function reward332(s,z,eventId,previous=null){
 const g=groups29(s).find(x=>x.v&&x.v.id===z.source);
 if(!g||g.a.archived||g.a.closed||g.v.archived||g.v.closed)throw Error('Choose an active lending account.');
 const destination=(g.cash||g.a).id;
 const targetAsset=z.targetAsset===':other'?String(z.ticker||'').trim().toUpperCase():z.targetAsset;
 const fields={...z,kind:'lending',rewardSource:z.rewardSource??'claim',destination,target:g.a.id,targetAsset};
 const old=z.vault34;
 if(old&&previous&&z.method==='reinvest'&&targetAsset===lendingSymbol&&old.account===g.a.id&&old.date===z.date&&
    Number(z.amount)===Number(old.amount)&& (old.estimated?!z.shares:Number(z.shares)===old.units)){
  return v106Event(s,{...fields,buyUnits:old.units,buyPrice:old.price,fee:0,purchaseDate:old.date},eventId,previous);
 }
 if(z.method==='reinvest'&&z.targetAsset===lendingSymbol)return lend183(s,fields,eventId);
 if(z.method!=='cash'&&z.targetAsset===':other'&&!/^[A-Z0-9][A-Z0-9._-]{0,29}$/.test(targetAsset))throw Error('Enter a valid asset symbol.');
 if(z.method!=='cash'&&(!targetAsset||targetAsset.toUpperCase()===lendingSymbol))throw Error('Choose a destination asset.');
 return v106Event(s,fields,eventId,previous,true);
}
function earningKinds40(s,event=false){
 const kinds=[['dividend','Dividend'],['staking','Staking'],['lending','Lending'],['interest','Interest']];
 if(event||!s.household40?.simple)return kinds;
 return kinds.filter(([kind])=>kind==='lending'?lendingAccounts(s).some(a=>!a.closed&&!a.archived)||products40(s).some(p=>!p.account.closed&&!p.account.archived):v106SourceGroups(s,kind).length>0);
}
// One user-facing account may have a settlement account, a legacy vault, and
// several products. Resolve the posting IDs here, never from form destinations.
function lendingSources412(s,scope={}){
 const byAccount=new Map();
 const add=(a,route)=>{
  if(!a||a.archived||a.closed||loanAccount(a)||debt(a.type)||!owned40(accountOwner(a))||!v6OwnerMatch(a,scope))return;
  if(!byAccount.has(a.id))byAccount.set(a.id,{id:a.id,name:a.name,account:a,routes:[]});
  byAccount.get(a.id).routes.push(route);
 };
 for(const g of groups29(s))if(g.v&&!g.v.closed&&!g.v.archived)add(g.a,{id:g.v.id,name:'USDC Lending',vault:true});
 for(const p of products40(s))add(p.account,p);
 return [...byAccount.values()];
}
function sources412(s,kind,scope={}){
 if(kind==='lending')return lendingSources412(s,scope);
 const eligible=new Set(v106SourceGroups(s,kind).flatMap(([,options])=>options.map(o=>o.value)));
 return s.accounts.filter(a=>eligible.has(a.id)&&!a.closed&&!a.archived&&owned40(accountOwner(a))&&v6OwnerMatch(a,scope))
  .map(a=>({id:a.id,name:groups29(s).find(g=>g.cash?.id===a.id)?.a.name||a.name,account:a,routes:[]}));
}
function assets412(s,row,date){
 if(!row||row.account.features40?.market===false||!validPostingDate(date))return [];
 return derived341(s,['earnings-assets',row.id,date],()=>axis62EarningAssets({...s,transactions:s.transactions.filter(t=>t.date<=date)},row.id)
  .filter(symbol=>!isYield40(symbol)&&symbol!=='CASH'));
}
function source412(rows,source='',product=''){
 const row=rows.find(x=>x.id===source||x.routes.some(p=>p.id===source||p.id===product))||(!source&&!product&&rows.length===1?rows[0]:null);
 const p=row?.routes.find(x=>x.id===product||x.id===source)||(row?.routes.length===1?row.routes[0]:null);
 return {source:row?.id||'',product:p?.id||'',receive:p?.receive==='product'?'product':['asset','reinvest'].includes(p?.receive)?'asset':'cash',
  sourceAsset:'',targetAsset:'',buyUnits:'',shares:''};
}
// Keep the earning at its original settlement account. All subsequent legs
// belong to the same event, including partial distributions and deductions.
function destinations67(s,source,scope={}){
 const settlement=posting331(s,source,'funding');
 const allowed=new Set(v105AccountGroups(s,[],'funding',settlement).flatMap(([,opts])=>opts.map(x=>x.value)));
 return s.accounts.filter(a=>a.id!==source&&a.id!==settlement&&allowed.has(a.id)&&active54(a)&&v6OwnerMatch(a,scope));
}
function expensePath67(s,role,selection){
 const h=v90Hierarchy(s)?.Expense;
 if(!h)return {type:'Expense',category:role==='withholding'?'Taxes & Fees':'Financial Fees',subcategory:''};
 const paths=Object.entries(h).flatMap(([category,subs])=>subs.map(subcategory=>({type:'Expense',category,subcategory})));
 const test=role==='withholding'?/tax|withhold/i:/fee|commission/i;
 return paths.find(a=>JSON.stringify([a.category,a.subcategory])===selection)||
  paths.find(a=>test.test(a.subcategory))||paths.find(a=>test.test(a.category)&&!(/fee/i.test(a.subcategory)&&role==='withholding'))||
  paths.find(a=>a.category==='Other'&&a.subcategory==='General');
}
function append67(s,event,key,z,plan){
 const {settlement,sent,arrival,used,tax,fee,leftover}=plan;
 let next=event.next;
 const records=event.records.slice();
 function add(role,t,a){
  const item={...t,id:key+':'+role,account:settlement,linkedEventId:key,earningsEventMode:records[0].earningsEventMode,earningsEventRole:role};
  if(next.transactions.some(x=>x.id===item.id))throw Error('This payment already exists.');
  next={...next,transactions:[...next.transactions,item]};
  if(v90Hierarchy(s))next=v90Record(next,item,a,null);
  records.push(item);
 }
 for(const [role,value,label] of [['withholding',tax,'Tax withheld'],['charge',fee,'Investment fee']]){
  if(!value)continue;
  const a=expensePath67(s,role,z[role+'Path']);
  if(!a||z[role+'Path']&&v90Hierarchy(s)&&JSON.stringify([a.category,a.subcategory])!==z[role+'Path'])throw Error('Choose an expense category for '+label.toLowerCase()+'.');
  add(role,{type:'expense',category:a.category,date:z.date,amount:value,note:label+' · '+z.sourceAsset},a);
 }
 if(z.receive==='transfer')add('payout',{type:'transfer',date:sent,to:z.moveTo,...(sent===arrival?{}:{destinationDate:arrival}),
  amount:used,category:'Internal transfers',note:(z.kind==='staking'?'Staking':'Dividend')+' transfer · '+z.sourceAsset},
  {type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'});
 if(records.length!==event.records.length)validate(next);
 return {...event,next,records,leftover};
}
const clearMove67={moveTo:'',portion:'',sent:'',arrival:''};
const clearCosts67={withheld:'',charge:'',chargePath:'',withholdingPath:''};
function method67(s,z,scope={}){
 if(!earning67(z.kind)||!z.sourceAsset||!z.source)return null;
 const history=axis80Memo(s,['receiptMethods67'],()=>{
  const byAsset=new Map(),payouts=new Map();
  for(const t of s.transactions){
   if(!t.linkedEventId)continue;
   if(t.earningsEventRole==='payout')payouts.set(t.linkedEventId,t);
   if(t.type!=='income'||!earning67(t.earningsKind)||!['cash','reinvest'].includes(t.earningsEventMode))continue;
   const k=JSON.stringify([t.earningsSourceAccount,t.earningsSourceAsset,t.earningsKind]);
   if(!byAsset.has(k))byAsset.set(k,[]);
   byAsset.get(k).push(t);
  }
  for(const list of byAsset.values())list.reverse().sort((a,b)=>b.date.localeCompare(a.date));
  return {byAsset,payouts};
 });
 const last=history.byAsset.get(JSON.stringify([z.source,z.sourceAsset,z.kind]))?.find(t=>t.date<=z.date);
 if(!last)return null;
 const move=history.payouts.get(last.linkedEventId);
 const dest=move&&destinations67(s,z.source,scope).find(a=>a.id===move.to);
 if(move&&!dest)return null;
 const receive=dest?'transfer':last.earningsEventMode;
 return {receive,moveTo:dest?.id||'',label:dest?'Transfer to '+dest.name:receive==='cash'?'Cash':'Reinvest'};
}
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
function earnings412(s,z,key,scope={},previous=null){
 const {kind,source,date,receive}=z,lending=kind==='lending',amount=money(Number(z.amount));
 const row=sources412(s,kind,scope).find(a=>a.id===source),product=row?.routes.find(p=>p.id===z.product);
 if(!row||lending&&!product)throw Error('Choose an active account and its lending product.');
 if(!(lending?['cash','asset','product']:earning67(kind)?['cash','reinvest','transfer']:['cash','reinvest']).includes(receive))throw Error('Choose a receiving method.');
 if(!Number.isFinite(amount)||amount<=0||!validPostingDate(date)||date>iso())throw Error('Enter a positive amount and a valid earnings date.');
 if(s.transactions.some(t=>t.linkedEventId===key))throw Error('This earnings event already exists.');
 if(!['dividend','staking','interest','lending'].includes(kind))throw Error('Choose an earnings type.');
 const sourceAsset=lending||kind==='interest'?'':z.sourceAsset;
 const buy=receive==='asset'||receive==='reinvest'&&kind!=='interest';
 const symbol=buy?(lending?z.targetAsset:sourceAsset):'';
 if((buy||['dividend','staking'].includes(kind))&&!assets412(s,row,date).includes(symbol||sourceAsset))throw Error('Choose an asset recorded in this account by the earnings date.');
 const units=Number(z.buyUnits);
 if(buy&&(!Number.isFinite(units)||units<=0))throw Error('Enter the number of units received.');
 if(lending&&!product.vault){
  const next=post40(s,product.id,{op:'reward',date,amount,note:z.note,receive:buy?'reinvest':receive,ticker:symbol,units:buy?units:z.shares},key);
  return {next,records:v106EventRows(next,key),amount};
 }
 const plan=earning67(kind)?payout67(s,z,scope):null;
 const fields={kind,date,amount:z.amount,note:z.note,sourceAsset,source:lending?product.id:source,
  destination:posting331(s,source,'funding'),target:source,targetAsset:receive==='product'?lendingSymbol:symbol,
  method:buy||receive==='product'?'reinvest':'cash',buyUnits:buy?units:0,buyPrice:buy?(plan?plan.used:amount)/units:0,purchaseDate:date,fee:0};
 if(lending)return reward332(s,{...fields,shares:z.shares,rewardSource:z.rewardSource||'',vault34:z.vault34},key,previous);
 // Account interest compounds in cash. A second posting would double the balance.
 const event=v106Event(s,{...fields,compound:kind==='interest'&&receive==='reinvest'},key,previous);
 return plan?append67(s,event,key,z,plan):event;
}
function draft412(s,event){
 const rows=v106EventRows(s,event),i=rows.find(t=>t.earningsEventRole==='income'),b=rows.find(t=>t.earningsEventRole==='acquisition');
 if(!i||!['cash','reinvest'].includes(i.earningsEventMode)||b&&(b.fee||b.date!==i.date||b.amount!==i.amount&&!earning67(i.earningsKind)))return null;
 const leg=k=>rows.find(t=>t.earningsEventRole===k),move=leg('payout'),tax=leg('withholding'),fee=leg('charge');
 const path=t=>{if(!t)return '';const a=v90Activity(s,t);return JSON.stringify([a.category,a.subcategory])};
 const net=money(i.amount-(tax?.amount||0)-(fee?.amount||0)),used=move?.amount??b?.amount;
 const kind=i.earningsKind,lending=kind==='lending',source=v102Parent(i.earningsSourceAccount);
 const product=lending?i.product40||i.earningsSourceAccount:'';
 // Keep original cross-account, partial, deferred and direct receipts editable
 // through their original editor. Never silently relocate a historical posting.
 if(i.account!==(i.product40?source:posting331(s,source,'funding'))||b&&b.account!==source||
    kind==='interest'&&(i.earningsSourceAsset||b)||!lending&&b&&b.symbol!==i.earningsSourceAsset)return null;
 const row=sources412(s,kind).find(r=>r.id===source),route=row?.routes.find(p=>p.id===product);
 if(!row||lending&&!route)return null;
 const lend=lending&&b&&b.symbol===(i.product40||lendingSymbol);
 const receive=lend?'product':lending&&b?'asset':i.earningsEventMode;
 if(b&&!lend&&!assets412({...s,transactions:s.transactions.filter(t=>t.linkedEventId!==event)},row,i.date).includes(b.symbol))return null;
 const legacy=route?.vault?v106EventDraft(s,event):null;
 return {kind,source,product,receive:move?'transfer':receive,date:i.date,amount:legacy?.amount??i.amount,note:i.note,
  ...(earning67(kind)?{moveTo:move?.to||'',sent:move?.date||'',arrival:move?receiptDate(move):'',portion:used&&used!==net?used:'',
   withheld:tax?.amount||'',charge:fee?.amount||'',withholdingPath:path(tax),chargePath:path(fee)}:{}),
  sourceAsset:lending?'':i.earningsSourceAsset||'',targetAsset:receive==='asset'?b.symbol:'',
  buyUnits:b&&!lend?b.units:'',shares:legacy?.shares??(lend?b.units:''),rewardSource:legacy?.rewardSource,vault34:legacy?.vault34};
}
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
function v106CanAttribute(s,t){if(!t||t.type!=='income')return false;const a=v90Hierarchy(s)?v90Activity(s,t):null;return !!(a&&a.type==='Income'&&a.category==='Investments'&&!a.excluded);}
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
function v111Pref(key){try{const val=localStorage.getItem('folio-v111-'+key);if(key==='period'&&['year','lifetime'].includes(val))return val;if(key==='hideZero'&&(val==='true'||val==='false'))return val==='true';}catch{}return v111Prefs[key];}
function v111SetPref(key,val){v111Prefs[key]=val;try{localStorage.setItem('folio-v111-'+key,String(val))}catch{}}
function v111HideZero(){return v111Pref('hideZero');}
function v111Growth(s,z,raw=ledger(s,iso()),period=v111Pref('period'),until=iso()){const cutoff=period==='year'?String(Number(until.slice(0,4))-1)+'-12-31':'0000-00-00',before=ledger(s,cutoff),start=lendingView(s,before),end=lendingView(s,raw),ids=v6Scope(s,z),accounts=new Map(displayAccounts(s).filter(a=>v6OwnerMatch(a,z)).map(a=>[a.id,money((end.balances[a.id]||0)-(start.balances[a.id]||0))]));return {period,cutoff,label:period==='year'?'YTD':'Lifetime',net:money(ledgerTotal(raw,ids)-ledgerTotal(before,ids)),accounts};}
// restore V10.1 earnings + trading P/L semantics; use a common period cutoff.
function v113DashboardReturns(s,rows,l,inv,period=v111Pref('period'),until=iso()){
 const current=v101AccountGrowth(s,rows,l,inv,until);
 if(period!=='year')return current;
 const cutoff=String(Number(until.slice(0,4))-1)+'-12-31';
 const prior=v101AccountGrowth(s,rows,lendingView(s,ledger(s,cutoff)),inv,cutoff);
 return new Map([...current].map(([id,value])=>[id,money(value-(prior.get(id)||0))]));
}
function v111GrowthLabel(value,label,metric='net worth growth'){return $('small',{className:'v111-growth '+(value>0?'positive':value<0?'negative':'muted'),'aria-label':label+' '+metric+' '+v6Sign(value)},v6Sign(value)+' · '+label);}
function v111Status(a){return a.closed===true?'closed':a.archived?'archived':'active';}
function v111StatusLabel(a){const x=v111Status(a);return x[0].toUpperCase()+x.slice(1);}
function v111AccountStatus(s,a,status,closedOn='',until=iso()){if(!['active','archived','closed'].includes(status))throw Error('Invalid account status.');if(status==='closed'&&closedOn&&(!validPostingDate(closedOn)||closedOn>until))throw Error('Enter a valid closing date no later than today.');const next={...a,archived:status!=='active',closed:status==='closed'};delete next.closedOn;if(status==='closed'&&closedOn)next.closedOn=closedOn;return next;}
function v111Reconcile(s,a,date,observed,until=iso()){if(!validPostingDate(date)||date>until||!Number.isFinite(observed)||a.reconciledOn&&date<a.reconciledOn)throw Error('Enter a valid statement date (not earlier than the last reconciliation) and balance.');const computed=ledger(s,date).balances[a.id]||0;if(Math.abs(computed-observed)>.005)throw Error('Statement balance differs from recorded balance ('+usd(computed)+'). No reconciliation saved.');return F6.recordStatement(a,date,money(observed),new Date().toISOString());}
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
function v111QuoteInfo(s,symbol,until=iso()){let cache=v111QuoteCache.get(s);if(!cache||cache.until!==until){const dates=new Map();for(const t of axis20Ordered(s))if(t.date<=until&&['buy','sell','price'].includes(t.type)&&t.price>0&&!(t.symbol===lendingSymbol&&provisional29(s,t)))dates.set(t.symbol,{date:axis13Observation(t),type:t.type});cache={until,dates};v111QuoteCache.set(s,cache);}const q=cache.dates.get(symbol);const age=q?Math.round((Date.parse(until)-Date.parse(q.date))/86400000):null;return {date:q?.date||'',type:q?.type||'',age,stale:age===null||age>7};}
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
function axis22Insights(s,z,asOf=iso()){
 const to=dayShift(asOf,-1),from=dayShift(asOf,-30),priorFrom=dayShift(asOf,-120),priorTo=dayShift(asOf,-31),ids=loanIds(s),h=v90Hierarchy(s),scope=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=to);
 const first=scope.reduce((d,t)=>t.date<d?t.date:d,asOf);
 const recent=[],prior=[],coverage=[0,0,0];for(const t of scope){if(t.date>=from)recent.push(t);else if(t.date>=priorFrom){prior.push(t);const i=Math.floor((Date.parse(t.date)-Date.parse(priorFrom))/86400000/30);if(i>=0&&i<3)coverage[i]++;}}
 const ready=first<=priorFrom&&coverage.every(n=>n>0),current=breakdown(s,recent),base=breakdown(s,prior),summary=f=>({income:money(f.income),expense:money(f.expense),savings:money(f.income-f.expense)}),now=summary(current),avg=ready?summary({income:base.income/3,expense:base.expense/3}):null;
 const categoryTotals=rows=>h?Object.fromEntries(v93ExpenseReport(s,rows).map(r=>[r.category,r.net])):breakdown(s,rows).spent;
 const c=categoryTotals(recent),b=categoryTotals(prior),detailResidual=money(current.expense-Object.values(c).reduce((v,x)=>v+x,0)),changes=ready?Object.keys({...c,...b}).map(category=>{const actual=money(c[category]||0),typical=money((b[category]||0)/3),delta=money(actual-typical);return {category,actual,typical,delta,percent:typical>0?100*delta/typical:null};}).filter(x=>Math.abs(x.delta)>=.01).sort((x,y)=>Math.abs(y.delta)-Math.abs(x.delta)||x.category.localeCompare(y.category)):[];
 const positive=Object.entries(c).filter(([,v])=>v>0).sort((x,y)=>y[1]-x[1]),total=positive.reduce((n,[,v])=>n+v,0),top=positive.slice(0,3).map(([category,net])=>({category,net:money(net),share:total>0?100*net/total:0}));
 const expense=t=>{if(t.type!=='expense'||!(t.amount>0))return null;if(h){const a=v90Activity(s,t,ids);return a.type==='Expense'&&!a.excluded&&v90Valid(s,a)?[a.category,a.subcategory]:null;}return isClassifiedExpense(s,t)?[catName(s,t),v82Subcategory(s,t)||'']:null;};
 const samples=new Map();for(const t of prior){const c=expense(t);if(!c)continue;const key=JSON.stringify(c);if(!samples.has(key))samples.set(key,[]);samples.get(key).push(t.amount);}
 const medians=new Map();for(const [k,v] of samples){if(v.length<5)continue;v.sort((a,b)=>a-b);medians.set(k,{median:(v[Math.floor((v.length-1)/2)]+v[Math.ceil((v.length-1)/2)])/2,count:v.length});}
 const unusual=[];for(const t of recent){const c=expense(t);if(!c)continue;const sample=medians.get(JSON.stringify(c));if(!sample||sample.median<=0||t.amount<2*sample.median||t.amount-sample.median<50)continue;unusual.push({id:t.id,date:t.date,category:c[0],subcategory:c[1],amount:t.amount,median:money(sample.median),count:sample.count,delta:money(t.amount-sample.median)});}
 unusual.sort((a,b)=>b.delta-a.delta||a.id.localeCompare(b.id));
 return {from,to,priorFrom,priorTo,ready,coverage,recentCount:recent.length,priorCount:prior.length,now,avg,changes,top,positiveTotal:money(total),detailResidual,unusual};
}




// read-only intelligence over the existing ledger and classifications.
const axis12FmtRate=x=>x===null?'—':x.toFixed(1)+'%';
function axis12Periods(s,z,mode='month',from='',to=iso()){
 const scope=v6Owner(z)?v6Scope(s,z):null,buckets=new Map();
 let first=to;
 for(const t of s.transactions){
  if(t.type==='price')continue;
  let previous;
  for(const d of postingDays48(t,scope)){
   if(d>to)continue;
   if(d<first)first=d;
   if(from&&d<from)continue;
   const key=axis48PeriodKey(d,mode);
   if(key===previous)continue;
   previous=key;
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(t);
  }
 }
 const start=from||first;
 if(!validPostingDate(start)||!validPostingDate(to)||start>to)throw Error('Choose a valid date range.');
 const date=new Date((mode==='year'?start.slice(0,4)+'-01-01':mode==='quarter'?start.slice(0,4)+'-'+String(Math.floor((Number(start.slice(5,7))-1)/3)*3+1).padStart(2,'0')+'-01':start.slice(0,7)+'-01')+'T00:00:00Z'),out=[];
 while(date.toISOString().slice(0,10)<=to){
  if(out.length>=1201)throw Error('Select a date range of 100 years or less.');
  const key=axis48PeriodKey(date.toISOString().slice(0,10),mode),r=axis48PeriodRange(key,to),a=r.from<start?start:r.from,b=r.to,f=breakdown(s,buckets.get(key)||[]);
  out.push({key,from:a,to:b,...reportTotals47(f.income,f.expense),partial:r.partial||a!==r.from||a<first,count:(buckets.get(key)||[]).length});
  if(mode==='year')date.setUTCFullYear(date.getUTCFullYear()+1);else date.setUTCMonth(date.getUTCMonth()+(mode==='quarter'?3:1));
 }
 return out;
}
// A calendar selection and the visible history are deliberately separate.
// Scope and day are part of the cache key. v7Cached is bounded per data revision.
function periodRows47(s,z,mode,from,to){
 return v7Cached(s,JSON.stringify(['periods47',v6Owner(z),mode,from,to]),()=>axis12Periods(s,z,mode,from,to));
}
const trendMetrics47=[['income','Income'],['expense','Net expenses'],['savings','Net savings'],['rate','Savings rate']];
function trendModel47(s,z,today=iso()){
 const mode=['month','quarter','year','custom'].includes(z.analyticsFrequency)?z.analyticsFrequency:'month',custom=mode==='custom',unit=custom?'month':mode;
 const from=custom?z.analyticsFrom||'':'',to=custom?z.analyticsTo||today:today;
 const rows=periodRows47(s,z,unit,from,to),anchor=custom?to:z.analyticsAnchor||today;
 const index=custom?-1:anchor>to?rows.length-1:rows.findIndex(r=>r.to>=anchor);
 const current=custom?v7Cached(s,JSON.stringify(['range47',v6Owner(z),from,to]),()=>{
  const sum=k=>rows.reduce((n,r)=>n+r[k],0);
  // A transfer crossing a month boundary is still one activity in the range.
  const scope=v6Owner(z)?v6Scope(s,z):null;
  const count=s.transactions.reduce((n,t)=>n+Number(t.type!=='price'&&postingDays48(t,scope).some(d=>d>=rows[0].from&&d<=to)),0);
  return {key:'Custom',from:rows[0].from,to,count,...reportTotals47(sum('income'),sum('expense'))};
 }):rows[index];
 let prior=index>0?rows[index-1]:null;
 // Never treat a truncated start of recorded history as a complete baseline.
 if(prior?.partial||!prior?.count||!current.count)prior=null;
 if(prior&&current.partial){
  const [a,b]=axis12ComparableRanges(current,prior);
  prior=a.to===current.to?periodRows47(s,z,unit,b.from,b.to)[0]:null;
  if(!prior?.count)prior=null;
 }
 return {rows,index,current,prior,mode,unit,custom};
}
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
function trendCSV47(rows,name){
 downloadReport(['Period','From','To','Income','Net expenses','Net savings','Savings rate %','Partial'],rows.map(r=>[r.key,r.from,r.to,r.income,r.expense,r.savings,r.rate===null?'':r.rate.toFixed(2),r.partial??'']),'axis-'+name);
}


function axis12ComparableRanges(a,b,match=true){
 if(!match||!(a.partial||b.partial))return [a,b];
 const duration=r=>Math.floor((Date.parse(r.to)-Date.parse(r.from))/86400000)+1,days=Math.min(duration(a),duration(b));
 return [a,b].map(r=>({...r,to:dayShift(r.from,days-1)}));
}

function axis12WealthParts(s,from,to){
 const a=F7.attribution(s,from,to,v7API),rows=s.transactions.filter(t=>t.date>=from&&t.date<=to),ids=loanIds(s),h=v90Hierarchy(s);
 const selected=(predicate)=>rows.filter(t=>predicate(h?v90Activity(s,t,ids):null,t));
 const sumIncome=rs=>money(breakdown(s,rs).income),sumNon=rs=>{const f=breakdown(s,rs);return money(f.nonOperatingIn-f.nonOperatingOut);};
 const earnings=sumIncome(selected((c,t)=>c?c.type==='Income'&&c.category==='Investments':t.type==='income'&&['Interest','Dividends'].includes(catName(s,t))));
 const support=sumIncome(selected(c=>c?.type==='Income'&&c.category==='Support'));
 const fees=money(breakdown(s,selected((c,t)=>c?c.type==='Expense'&&c.subcategory==='Financial Fees':t.type==='expense'&&catName(s,t)==='Financial Fees')).expense);
 const external=sumNon(selected(c=>c?.category==='Internal Transfer'&&c.subcategory==='External Money'));
 const adjustment=sumNon(selected(c=>c?.category==='Reconciling'));
 const parts=[['Savings excluding investment income, support and explicit financial fees',money(a.surplus-earnings-support+fees)],['Recorded investment income',earnings],['Scholarships, gifts and family support',support],['Explicit financial fees',money(-fees)],['Trading & valuation change (trade fees included)',a.investments],['External capital movements',external],['Currency conversion & reconciliation',adjustment],['Other non-operating cash movements',money(a.nonOperating-external-adjustment)],['Review / unclassified movements',a.review],['Unexplained residual',a.residual]];
 return {...a,parts,check:money(a.change-parts.reduce((n,[,v])=>n+v,0))};
}
function axis12AttributionCard(...args){return screenModules.reports.helpers.axis12AttributionCard.apply(this,args)}



// budget presentation and cash-health summaries (no ledger migration).
const warningRatio34=.9;
function budgetStatus34(x){
 if(x.spent>x.limit)return 'over';
 return x.limit>0&&Math.round(x.spent*100)*100>=Math.round(x.limit*100)*Math.round(warningRatio34*100)?'near':'ok';
}
function axis121BudgetRange(period,m,asOf=iso()){
 if(period==='365')return {from:dayShift(asOf,-364),to:asOf,multiplier:12,label:'365-day budget'};
 if(period==='ytd')return {from:asOf.slice(0,4)+'-01-01',to:asOf,multiplier:12,label:'YTD budget'};
 const monthKey=/^\d{4}-(0[1-9]|1[0-2])$/.test(m||'')&&m<=asOf.slice(0,7)?m:asOf.slice(0,7);
 if(period==='quarter'){const key=axis48PeriodKey(monthKey+'-01','quarter'),r=axis48PeriodRange(key,asOf);return {...r,month:monthKey,multiplier:3,label:'Quarterly budget · '+key};}
 const [year,monthNumber]=monthKey.split('-').map(Number),last=new Date(Date.UTC(year,monthNumber,0)).toISOString().slice(0,10);
 return {from:monthKey+'-01',to:last<asOf?last:asOf,multiplier:1,label:'Monthly budget',month:monthKey};
}
function axis121BudgetSummary(s,z,period,m,asOf=iso()){
 return derived341(s,['axis121BudgetSummary',v6Owner(z),period,m||asOf.slice(0,7),asOf],()=>computeAxis121BudgetSummary(s,z,period,m,asOf));
}
function computeAxis121BudgetSummary(s,z,period,m,asOf=iso()){
 const range=axis121BudgetRange(period,m,asOf),rows=v6Rows(s,z).filter(t=>t.date>=range.from&&t.date<=range.to),f=breakdown(s,rows),budgets=effectiveBudgets(s);
 const limits=budgets.map(b=>({category:b.category,monthly:b.limit,limit:money(b.limit*range.multiplier),spent:money(v82Hierarchy(s)?f.spent[b.category]||0:budgetSpending(f.spent,b.category))}));
 const limit=money(limits.reduce((n,b)=>n+b.limit,0)),tracked=money(limits.reduce((n,b)=>n+b.spent,0)),spent=money(f.expense);
 return {...range,owner:v6Owner(z),rows,budgets,limits,limit,tracked,spent,remaining:money(limit-tracked),unlimitedSpending:money(spent-tracked),reimbursements:money(f.reimbursements)};
}
function axis77BudgetHistory(s,z,asOf=iso()){const rows=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=asOf),first=rows.reduce((d,t)=>t.date<d?t.date:d,asOf),end=dayShift(asOf.slice(0,7)+'-01',-1),out=[];for(let i=0;i<6;i++){const d=new Date(end.slice(0,7)+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-i);const m=d.toISOString().slice(0,7),b=axis121BudgetSummary(s,z,'month',m,asOf);if(b.from<first||!b.rows.some(t=>t.type!=='price')||!b.limit)continue;out.push({month:m,from:b.from,to:b.to,tracked:b.tracked,limit:b.limit,over:b.limits.filter(x=>x.spent>x.limit).length});}return out;}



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
function axis121HealthSummary(s,z,asOf=iso()){
 return derived341(s,['axis121HealthSummary',v6Owner(z),asOf],()=>computeAxis121HealthSummary(s,z,asOf));
}
function computeAxis121HealthSummary(s,z,asOf=iso()){
 const l=axis80Snapshot(s,asOf).raw,accounts=s.accounts.filter(a=>v6OwnerMatch(a,z)),rows=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=asOf), {accounts:cashAccounts,balances,cash,overdrafts,cardDebt,available}=liquidity341(s,z,asOf);
 const eligibleIds=new Set(cashAccounts.map(a=>a.id)),eligible=a=>eligibleIds.has(a.id),otherDebt=money(accounts.filter(a=>a.type!=='Credit card'&&!eligible(a)).reduce((n,a)=>n+Math.max(0,-(l.balances[a.id]||0)),0));
 const end=dayShift(asOf.slice(0,7)+'-01',-1),first=rows.reduce((d,t)=>t.date<d?t.date:d,asOf),months=[];
 for(let i=0;i<3;i++){const d=new Date(asOf.slice(0,7)+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-i-1);const from=d.toISOString().slice(0,10);d.setUTCMonth(d.getUTCMonth()+1);const to=dayShift(d.toISOString().slice(0,10),-1);if(from<first)continue;const f=breakdown(s,rows.filter(t=>t.date>=from&&t.date<=to));months.unshift({from,to,income:money(f.income),expense:money(f.expense),savings:money(f.income-f.expense)});}
 const avg=k=>months.length?money(months.reduce((n,r)=>n+r[k],0)/months.length):null,avgIncome=avg('income'),avgExpense=avg('expense'),avgSavings=months.length?money(avgIncome-avgExpense):null;
 const lending=axis92LendingLiquidity(s,z,asOf,l),potentialLiquidity=money(cash+lending.value),netLiquidity=money(available+lending.value);
 return {cash,overdrafts,cardDebt,otherDebt,available,lending,potentialLiquidity,netLiquidity,potentialRunway:avgExpense>0?Math.max(0,netLiquidity)/avgExpense:null,cashAccounts:cashAccounts.map(a=>({name:a.name,value:money(balances[a.id]||0)})),months,from:months[0]?.from||null,to:months.length?end:null,avgIncome,avgExpense,avgSavings,savingsRate:months.length?axis12Rate(avgIncome,avgSavings):null,runway:avgExpense>0?Math.max(0,available)/avgExpense:null};
}
function axis77EssentialSummary(s,z,h){
 return derived341(s,['essentials',v6Owner(z),h.from,h.to,h.months.length],()=>computeEssential341(s,z,h));
}
function computeEssential341(s,z,h){if(!h.months.length||!v90Hierarchy(s))return null;const m=v82MetaIndex(s),rows=v6Rows(s,z).filter(t=>t.type==='expense'&&t.date>=h.from&&t.date<=h.to),known=new Set(['Fixed essentials','Variable essentials','Exceptional purchases','Personal and professional development','Discretionary spending']);let gross=0,fixed=0,variable=0,classified=0;for(const t of rows){const c=v90Activity(s,t);if(c.excluded||c.type!=='Expense')continue;gross+=t.amount;const p=m.get(t.id)?.spending_purpose;if(known.has(p))classified+=t.amount;if(p==='Fixed essentials')fixed+=t.amount;if(p==='Variable essentials')variable+=t.amount;}const count=h.months.length,avg=money((fixed+variable)/count),coverage=gross>0?classified/gross:null;return {fixed:money(fixed/count),avg,coverage,runway:avg>0&&coverage!==null&&coverage>=.999999?Math.max(0,h.available)/avg:null,potentialRunway:avg>0&&coverage!==null&&coverage>=.999999?Math.max(0,h.netLiquidity)/avg:null,fixedRatio:h.avgIncome>0&&coverage!==null&&coverage>=.999999?fixed/count/h.avgIncome:null};}


// investment-account boundary, separate from Dashboard growth.
function axis13Scope(s,z,account=''){
 const accounts=portfolioAccounts(s).filter(a=>v6OwnerMatch(a,z));
 return accounts.filter(a=>!account||a.id===account);
}
function axis13Range(s,accounts,period,end=iso()){
 let first=end;
 if(period==='all'){
  const ids=new Set(scope29(s,accounts).flatMap(a=>a.virtualLending?[a.id,a.parent]:[a.id])),ctx=v102Context(s);
  for(const t of s.transactions){
   for(const d of postingDays48(t,ids))if(d<first)first=d;
   // A payout can reach a bank before the first posting at the source broker.
   if(t.type==='income'&&t.date<first&&ids.has(v102Effective(s,t,ctx)?.earningsSourceAccount))first=t.date;
  }
 }
 const from=period==='month'?end.slice(0,7)+'-01':period==='quarter'?end.slice(0,4)+'-'+String(1+3*Math.floor((+end.slice(5,7)-1)/3)).padStart(2,'0')+'-01':period==='all'?first:period==='year'?end.slice(0,4)+'-01-01':dayShift(end,-(['1','7','30','90','365'].includes(period)?Number(period)-1:29));
 return {from,to:end};
}
function observation34(s,t){
 return t.symbol===lendingSymbol&&provisional29(s,t)?null:axis13Observation(t);
}
function axis13Observation(t){const m=t.type==='price'&&/Quote time UTC: (\d{4}-\d{2}-\d{2})/.exec(t.note||'');return m&&m[1]<t.date&&validPostingDate(m[1])?m[1]:t.date;}
function axis13Flows(s,accounts,from,to,trading=false){
 accounts=scope29(s,accounts);const marketOnly=accounts.some(a=>a.marketOnly),ids=new Set(accounts.map(a=>a.id)),virtual=new Map(lendingAccounts(s).map(a=>[a.parent,a.id])),holdingId=(id,sym)=>marketOnly&&isYield40(sym)?null:sym===lendingSymbol&&virtual.has(id)?virtual.get(id):id,ctx=v102Context(s),ordered=axis20Ordered(s),quotes=new Map(),flows=[],warnings=new Set(),counts={missingTransfer:0,staleTransfer:0,unattributed:0},earnings={income:0,fees:0};
 const add=(date,amount,kind)=>{if(date>=from&&date<=to&&Math.abs(amount)>.000001)flows.push({date,amount:money(amount),kind});};
 for(const t of ordered){
  if(t.type==='transfer'){
   const a=ids.has(t.account),b=ids.has(t.to);if(a!==b){if(a)add(t.date,-t.amount,'Cash withdrawal');else add(receiptDate(t),t.amount,'Cash contribution');}continue;
  }
  if(t.date>to)continue;
  const posted=ids.has(t.account);
  if(t.type==='asset_transfer'){
   const a=ids.has(holdingId(t.account,t.symbol)),b=ids.has(holdingId(t.to,t.symbol));
   if(a!==b&&t.date>=from){const q=quotes.get(t.symbol);if(!q){counts.missingTransfer++;warnings.add('Missing valuation on an in-kind transfer.');}else{if(window.AxisInvestment.days(q.date,t.date)>7){counts.staleTransfer++;warnings.add('An in-kind transfer uses an older recorded price.');}add(t.date,t.units*q.price*(b?1:-1),'In-kind transfer');}}continue;
  }
  if(t.type==='buy'||t.type==='sell'){
   const held=ids.has(holdingId(t.account,t.symbol));
   if(posted!==held){const amount=t.type==='buy'?t.amount+t.fee:t.amount-t.fee;add(t.date,amount*(t.type==='buy'?(held?1:-1):(posted?1:-1)),'Lending boundary transfer');}
  }
  if(['buy','sell','price'].includes(t.type)&&t.price>0)quotes.set(t.symbol,{date:axis13Observation(t),price:t.price});
  if(t.date<from||!['income','expense'].includes(t.type))continue;
  if(trading){if(posted)add(t.date,t.type==='income'?t.amount:-t.amount,'Non-trading movement');continue;}
  const a=v90Hierarchy(s)?v90Activity(s,t,ctx.loans):null,c=catName(s,t),e=t.type==='income'?v102Effective(s,t,ctx):null;
  if(e){const source=!(marketOnly&&t.product40)&&ids.has(e.earningsSourceAccount);if(source)earnings.income+=t.amount;if(source!==posted)add(t.date,source?-t.amount:t.amount,source?'Distributed investment income':'Income from outside scope');continue;}
  if(t.type==='income'&&posted&&(a?a.type==='Income'&&a.category==='Investments'&&!a.excluded:['Interest','Dividends','Dividend','Rewards','Investment Rewards'].includes(c))){earnings.income+=t.amount;counts.unattributed++;warnings.add('Some investment income uses its posting account because source attribution is absent.');continue;}
  if(posted&&investmentFee31(s,t,a)){earnings.fees+=t.amount;continue;}
  if(posted)add(t.date,t.type==='income'?t.amount:-t.amount,'Other account cash movement');
 }
 return {flows,warnings:[...warnings],counts,earnings:{income:money(earnings.income),fees:money(earnings.fees)}};
}
function axis13Snapshots(s,accounts,dates){
 if(dates.length!==1)return investmentSnapshots341(s,accounts,dates);
 return derived341(s,['investment',dates[0],accounts.map(a=>[a.id,!!a.marketOnly])],()=>investmentSnapshots341(s,accounts,dates));
}
function investmentSnapshots341(s,accounts,dates,trackPrices=false){
 accounts=scope29(s,accounts);const ids=new Set(accounts.map(a=>a.id)),ordered=axis20Ordered(s),quotes=new Map(),rows=[],snapshots=axis96LedgerSeries(s,dates,ordered);let cursor=0,index=0;
 for(const date of dates){
  while(cursor<ordered.length&&ordered[cursor].date<=date){const t=ordered[cursor++];if(['buy','sell','price'].includes(t.type)&&t.price>0&&!(t.symbol===lendingSymbol&&provisional29(s,t)))quotes.set(t.symbol===lendingSymbol?posKey(t.account,t.symbol):t.symbol,axis13Observation(t));}
  const marks=trackPrices?[]:null;
  const l=lendingView(s,snapshots[index++]),market=accounts.some(a=>a.marketOnly),holdings=l.holdings.filter(h=>ids.has(h.account)&&(!market||!isYield40(h.symbol))),cash=money(accounts.reduce((n,a)=>n+(l.cash[a.id]||0),0)),transit=scopedTransit(l,ids),value=money(accounts.reduce((n,a)=>n+(l.balances[a.id]||0),0)+transit-(market?l.holdings.reduce((n,h)=>n+(ids.has(h.account)&&isYield40(h.symbol)?h.value:0),0):0)),coverage=holdings.reduce((a,h)=>{const q=quotes.get(h.symbol===lendingSymbol?posKey(v102Parent(h.account),h.symbol):h.symbol);if(marks)marks.push({symbol:h.symbol,observed:q});a.positions++;if(!q){a.missing++;}else if(window.AxisInvestment.days(q,date)>7){a.stale++;a.staleValue+=h.value;}else{a.recent++;a.recentValue+=h.value;}return a;},{positions:0,missing:0,stale:0,recent:0,staleValue:0,recentValue:0});
  rows.push({date,value,cash,transit,holdings,coverage,...(marks&&{marks}),cashByAccount:combinedBalances341(s,Object.fromEntries(accounts.map(a=>[a.id,l.cash[a.id]||0])))});
 }
 return rows;
}
// A report-only flag keeps settlement cash in performance. Existing flow logic
// treats purchases and redemptions across the lending boundary as transfers.
function market33(accounts){return accounts.filter(a=>!a.virtualLending).map(a=>({...a,marketOnly:true}))}
function axis13Report(s,z,account,period,end=iso(),market=false){
 return report41(s,market?market33(axis13Scope(s,z,account)):axis13Scope(s,z,account),period,end,false);
}
function report41(s,accounts,period,end,trading,from=''){
 const I=window.AxisInvestment,range=from?{from,to:end}:axis13Range(s,accounts,period,end),dates=I.boundaries(range.from,range.to),f=axis13Flows(s,accounts,range.from,range.to,trading),snapshots=investmentSnapshots341(s,accounts,dates,true),quality=snapshots.reduce((n,r)=>({positions:n.positions+r.coverage.positions,stale:n.stale+r.coverage.stale,missing:n.missing+r.coverage.missing,recent:n.recent+r.coverage.recent}),{positions:0,stale:0,missing:0,recent:0}),invalid=!!(quality.missing||f.counts.missingTransfer),result=I.analyse(snapshots,f.flows,{invalid});
 return {...result,...range,accounts,snapshots,quality,invalid,...f};
}
function rate341(points,signed=false){
 if(!Number.isFinite(points))return '—';
 const value=points.toFixed(2);
 return Number(value)===0?'0.00%':(signed&&points>0?'+':'')+value+'%';
}
const axis13Pct=v=>Number.isFinite(v)?rate341(v*100,true):'—';
function budgetPct341(spent,limit){
 if(!(limit>0))return '—';
 const points=100*spent/limit;
 for(const threshold of [90,100]){
  if(Math.round(spent*100)*100===Math.round(limit*100)*threshold||Number(points.toFixed(1))!==threshold)continue;
  if(Number(points.toFixed(2))!==threshold)return rate341(points);
  return (points<threshold?'<':'>')+threshold+'%';
 }
 return pct(points);
}
function priceChange341(value){
 if(!Number.isFinite(value))return '—';
 if(Math.abs(value)<5e-13)return usd(0);
 return (value>0?'+':'')+displayPrice(Number(value.toPrecision(12)));
}
const date341=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)?fmt181(d,{month:'short',day:'numeric',year:'numeric'}):d;
function history25(app,account){
 const z=app.state,k=z.historyPeriod25||'year';
 const market=z.view33!=='all',r=v7Cached(z.data,JSON.stringify([market?'market33':'axis13',v6Owner(z),account,k,iso()]),()=>axis13Report(z.data,z,account,k,iso(),market));

 return stack18(tabs181('Allocation history range',[...periods181,['30','30D'],['90','90D'],['365','365D']],k,
  v=>app.setState({historyPeriod25:v,intelAllocationDate:'',intelAllocationSelected:''})),
  axis13Allocation(app,r))

}

function axis77InvestmentBridge(s,r){if(r.invalid)return null;const ids=new Set(scope29(s,r.accounts).map(a=>a.id)),summary=date=>{const l=lendingView(s,ledger(s,date));return {realized:money([...ids].reduce((n,id)=>n+(l.realizedByAccount[id]||0),0)),unrealized:money(l.holdings.filter(h=>ids.has(h.account)&&(!r.accounts.some(a=>a.marketOnly)||!isYield40(h.symbol))).reduce((n,h)=>n+h.value-h.basis,0))};};return window.AxisInvestment.returnBridge(r.profit,summary(r.snapshots[0].date),summary(r.to),r.earnings.income,r.earnings.fees);}
function axis93ReturnParts(r,q,income){
 if(r.invalid||!q)return null;
 const labels={dividend:'Dividends',staking:'Staking',lending:'Lending',interest:'Interest',unclassified:'Other income'},parts=[['Realized trading P/L',q.realized],['Unrealized P/L change',q.unrealized],...Object.entries(income.byKind).map(([k,v])=>[labels[k]||k,v]),['Separately posted fees',-q.fees]];
 const residual=money(r.profit-parts.reduce((n,x)=>n+x[1],0));parts.push(['Other / reconciliation',residual]);return {parts,capital:money(r.start+r.contributions-r.withdrawals),residual};
}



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
function axis14Eligible(a){
 return !a.archived&&!a.closed&&['Cash','Checking','Savings','HYSA','Digital wallet'].includes(a.type)&&cashChoice27(a);
}
function planningAccounts34(s){
 return v7Cached(s,'planningAccounts34',()=>{
  const pairs=groups29(s),byParent=new Map(pairs.map(g=>[g.a.id,g])),byChild=new Map(pairs.filter(g=>g.cash).map(g=>[g.cash.id,g]));
  return s.accounts.flatMap(a=>{
   if(a.closed||a.archived||!cashChoice27(a)||a.features40&&!a.features40.cash||loanAccount(a))return [];
   const g=byChild.get(a.id);
   if(g)return !g.a.closed&&!g.a.archived&&cashChoice27(g.a)?[{...a,type:'Cash',name:g.a.name,brokerage34:g.a.id}]:[];
   if(byParent.get(a.id)?.cash)return [];
   if(a.features40?.cash&&!['IRA','Roth IRA','401(k)','HSA','CD'].includes(a.type)&&(a.cashEligible===true||a.features40.lending)||v92Enabled(s)&&['Crypto','Brokerage','Investment'].includes(a.type)&&coinbaseName31(a))
    return [{...a,type:'Cash',brokerage34:a.id}];
   return axis14Eligible(a)?[a]:[];
  });
 });
}
function axis14Scope(s,z){return planningAccounts34(s).filter(a=>v6OwnerMatch(a,z))}
// One cash balance per reporting account. Keep posting IDs intact for audit.
function combinedBalances341(s,cash){
 const out={...cash};
 for(const {a,cash:child} of groups29(s))if(child&&Object.hasOwn(out,a.id)&&Object.hasOwn(out,child.id)){
  out[a.id]=money(out[a.id]+out[child.id]);delete out[child.id];
 }
 return out;
}
function liquidity341(s,z,date){
 return derived341(s,['liquidity',v6Owner(z),date],()=>{
  const raw=axis80Snapshot(s,date).raw,accounts=axis14Scope(s,z),balances=planningCash34(s,raw);
  const cash=money(accounts.reduce((n,a)=>n+Math.max(0,balances[a.id]||0),0));
  const overdrafts=money(accounts.reduce((n,a)=>n+Math.max(0,-(balances[a.id]||0)),0));
  const cardDebt=money(s.accounts.filter(a=>a.type==='Credit card'&&v6OwnerMatch(a,z)).reduce((n,a)=>n+Math.max(0,-(raw.balances[a.id]||0)),0));
  return {accounts,balances,cash,overdrafts,cardDebt,available:money(cash-cardDebt-overdrafts)};
 });
}
function planningCash34(s,ledger){
 const cash={...ledger.cash};
 for(const a of planningAccounts34(s))if(a.brokerage34&&a.brokerage34!==a.id){
  cash[a.id]=money((cash[a.id]||0)+(cash[a.brokerage34]||0));
  cash[a.brokerage34]=0;
 }
 return cash;
}
function planningMap34(s){
 return new Map(planningAccounts34(s).filter(a=>a.brokerage34&&a.id!==a.brokerage34).map(a=>[a.brokerage34,a.id]));
}
function planningSchedules34(s){
 return v7Cached(s,'planningSchedules34',()=>{
  const ids=planningMap34(s),rows=s.cashFlowSchedules||[];
  return ids.size?rows.map(r=>({...r,account:ids.get(r.account)||r.account,...(r.to?{to:ids.get(r.to)||r.to}:{})})):rows;
 });
}
// Forecast, calendar and management use the same cash IDs. Only editing
// uses the original record. A missing account stays visible in All accounts.
function scopedSchedules48(s,z,account){
 const rows=planningSchedules34(s);
 if(account)return rows.filter(r=>r.account===account||r.to===account);
 if(!v6Owner(z))return rows;
 const scope=v6Scope(s,z);
 return rows.filter(r=>scope.has(r.account)||scope.has(r.to));
}
function axis14Candidates(s,z,asOf=iso()){
 return patterns72(s,z,asOf).filter(r=>!r.saved);
}
function overdue27(s,z,asOf=iso()){
 if(!window.AxisCashFlow||!s.cashFlowSchedules?.length)return [];
 return v7Cached(s,JSON.stringify(['due27',v6Owner(z),asOf]),()=>{
  const ids=new Set(axis14Scope(s,z).map(a=>a.id)),plans=new Map(planningSchedules34(s).map(r=>[r.id,r]));
  return axis25ScheduleReview(s,z,asOf).flatMap(e=>{
   const r=plans.get(e.id);
   if(!ids.has(r.account)||e.kind==='income'||e.kind==='transfer'&&ids.has(r.to))return [];
   // Review confirmations are device-local. A mismatched description keeps
   // the reserve until the occurrence is explicitly skipped in the schedule.
   return [{...e,status:e.differentDescription?'different':e.status,account:r.account,to:r.to,delta:-e.amount}];
  });
 });
}
function axis14Projection(s,z,asOf=iso()){
 return v7Cached(s,JSON.stringify(['projection27',asOf,v6Owner(z),z.cashflowAccount||'',+z.cashflowHorizon||30]),()=>project27(s,z,asOf))
}
function project27(s,z,asOf){
 const C=window.AxisCashFlow,{accounts:eligible,balances}=liquidity341(s,z,asOf);
 const account=eligible.find(a=>a.id===z.cashflowAccount||z.cashflowAccount&&a.brokerage34===z.cashflowAccount)?.id||'';
 const scope=eligible.filter(a=>!account||a.id===account).map(a=>a.id);
 const horizon=[30,60,90].includes(Number(z.cashflowHorizon))?Number(z.cashflowHorizon):30;
 const known=s.accounts.filter(a=>!a.archived&&!a.closed).map(a=>a.id),from=C.shift(asOf,1),to=C.shift(asOf,horizon);
 const schedules=scopedSchedules48(s,z,account);
 const forecast=C.forecast(schedules,balances,from,to,scope,known);
 // A formerly spendable account can still be active. Its bill needs review.
 // Transfers can legitimately reference other active accounts such as cards.
 for(const r of schedules)if(r.kind!=='transfer'&&!scope.includes(r.account)&&known.includes(r.account)&&C.expand(r,from,to).length)
  forecast.invalid.push(r);
 return {...forecast,accountShortfalls:C.accountShortfalls(schedules,balances,from,to,scope,known),eligible,account,horizon,from,to,schedules};
}

function scheduleList26(rows,from,account){
 const C=window.AxisCashFlow,to=C.shift(from,366);
 return rows.filter(x=>!account||x.account===account||x.to===account).map(r=>{
  const next=r.paused?'':C.expand(r,from,to)[0]?.date||'';
  const done=ended78(r,from);
  const status=done?'Schedule ended':r.paused?'Paused':next?'Next '+date341(next):'No payment in the next year';
  return {r,next,status,rank:r.paused?2:next?0:done?3:1}
 }).sort((a,b)=>a.rank-b.rank||a.next.localeCompare(b.next)||a.r.name.localeCompare(b.r.name));
}
function forecastPayouts83(s,z,today){
 return derived341(s,['calendar74',v6Owner(z),today],()=>{
  const rows=incomeRecords182(s,z,today).filter(r=>['staking','dividend'].includes(r.kind)&&r.symbol);
  return rows.length?outlook70(s,{rows},today,true).upcoming:[];
 });
}





// calendar and review-only automation, no new persistent schema.
function orderedAccounts22(s,ids){
 const byId=new Map(managed294(s).map(a=>[a.id,a]));
 if(ids.length!==byId.size||new Set(ids).size!==ids.length||ids.some(id=>!byId.has(id)))throw Error('Account list changed. Reopen account order.');
 let i=0;
 return {...s,accounts:s.accounts.map(a=>!byId.has(a.id)?a:byId.get(ids[i++]))};
}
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
function axis15ReviewRows(s,z){
 const loans=loanIds(s),names=new Map(s.accounts.map(a=>[a.id,a])),meta=v82MetaIndex(s);
 return v6Rows(s,z).filter(t=>t.date<=iso()&&['income','expense'].includes(t.type)&&!t.linkedEventId&&!t.earningsSourceAccount&&!loanAccount(names.get(t.account))).flatMap(t=>{
  const a=v90Activity(s,t,loans),r=meta.get(t.id),kind=t.type==='income'?'Income':'Expense',ordinary=!a.excluded&&a.type===kind&&a.category!=='Investments'&&!isRecovery(t.category)&&!nonOperating.has(t.category)&&!r?.linked_purchase_id&&!r?.v7_0_bookkeeping_allocation,valid=v90Valid(s,a);
  if(!ordinary)return [];
  return [{id:t.id,account:t.account,kind:t.type,date:t.date,name:v89Description(t),amount:t.amount,classification:{type:a.type,category:a.category,subcategory:a.subcategory},trusted:valid&&!!r&&!reviewed(t),review:!valid}];
 });
}
function axis15Suggestions(s,z){return v90Hierarchy(s)?window.AxisAutomation.classify(axis15ReviewRows(s,z)):[];}
function axis15Apply(s,z,suggestion){
 const current=axis15Suggestions(s,z).find(r=>r.id===suggestion.id&&v90Same(r.classification,suggestion.classification)),old=s.transactions.find(t=>t.id===suggestion.id);
 if(!current||!old)throw Error('Suggestion is no longer applicable. Review the current transaction.');
 const a=current.classification,t={...old,category:a.category},next=v90Record({...s,transactions:s.transactions.map(x=>x.id===t.id?t:x)},t,a,old);
 validate(next);return next;
}
// Checklist and database health previously ran independent searches. Keep both
// matchers and present each set once. Import and statement warnings stay independent.
function duplicateGroups54(s,z={}){
 return v7Cached(s,'duplicates54-'+v6Owner(z),()=>{
  const tx=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=iso()),byId=new Map(tx.map(t=>[t.id,t]));
  const rows=tx.filter(t=>['income','expense','transfer'].includes(t.type)&&!t.linkedEventId&&!t.earningsSourceAccount)
   .map(t=>({id:t.id,account:t.account,to:t.to,kind:t.type,date:t.date,received:t.type==='transfer'?receiptDate(t):'',name:v89Description(t),amount:t.amount}));
  const groups=window.AxisAutomation.duplicates(rows).map(g=>g.map(x=>byId.get(x.id)));
  const membership=new Map();
  for(const g of groups)for(const t of g)membership.set(t.id,g);
  for(const g of F6.duplicates(tx)){
   const covered=membership.get(g[0].id);
   if(!covered||!g.every(t=>membership.get(t.id)===covered))groups.push(g);
  }
  const known=new Set(s.duplicateReviews54||[]),pending=[],reviewed=[],meta=v82MetaIndex(s);
  for(const group of groups.sort((a,b)=>b[0].date.localeCompare(a[0].date))){
   const records=group.map(t=>meta.get(t.id)).filter(Boolean);
   const key=v92Fingerprint({transactions:group,classification_metadata:{records}});
   (known.has(key)?reviewed:pending).push({key,group});
  }
  return {pending,reviewed};
 });
}
function axis15Duplicates(s,z){return duplicateGroups54(s,z).pending.map(x=>x.group)}
function changeDuplicate54(s,key,accept){
 const {pending,reviewed}=duplicateGroups54(s);
 if(!(accept?pending:reviewed).some(r=>r.key===key))throw Error('This group changed. Review the current records.');
 const keys=reviewed.filter(r=>r.key!==key).map(r=>r.key);
 if(accept)keys.push(key);
 return {...s,duplicateReviews54:keys.sort()};
}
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
function axis15StatementLedger(s,account,today=iso()){
 // Apply the cutoff to the selected account's posting date, including early receipts.
 const entries=s.transactions.flatMap(t=>{let amount,date=t.date;
 if(t.type==='transfer'){if(t.account===account)amount=-t.amount;else if(t.to===account){amount=t.amount;date=receiptDate(t);}else return [];}
 else if(t.account===account&&['income','expense'].includes(t.type))amount=(t.type==='income'?1:-1)*t.amount;else return [];
 return date<=today?[{id:t.id,date,amount,name:v89Description(t)||t.category}]:[];});
 const meta=v82MetaIndex(s),by=new Map(entries.map(t=>[t.id,t])),groups=new Map();for(const t of entries){const parent=meta.get(t.id)?.split_from_transaction_id;if(parent&&by.has(parent)){if(!groups.has(parent))groups.set(parent,[]);groups.get(parent).push(t);}}const consumed=new Set(),merged=new Map();for(const [parent,children] of groups){const root=by.get(parent);if(root.amount<0&&children.every(x=>x.amount<0&&x.date===root.date&&x.name===root.name&&!groups.has(x.id))){children.forEach(x=>consumed.add(x.id));merged.set(parent,{...root,amount:money(root.amount+children.reduce((n,x)=>n+x.amount,0)),matchName:root.name,name:root.name+' · split purchase'});}}return entries.filter(t=>!consumed.has(t.id)).map(t=>merged.get(t.id)||t);
}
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

function axis78ReimbursementRows(s){if(!v90Hierarchy(s))return [];const owners=new Map(s.accounts.map(a=>[a.id,accountOwner(a)])),metadata=v82MetaIndex(s),out=[];for(const t of s.transactions){if(!['income','expense'].includes(t.type))continue;const c=v90Activity(s,t),m=metadata.get(t.id),owner=owners.get(t.account);if(c.category==='Reimbursements'&&m?.linked_purchase_id){out.push({id:t.id,kind:'reimbursement',direction:t.type,date:t.date,amount:t.amount,owner,category:c.subcategory,subcategory:m?.reimbursed_expense_subcategory||'',link:m.linked_purchase_id});continue;}if(c.excluded||!owner||owner==='Unassigned')continue;if(c.type==='Expense'&&t.type==='expense'&&v90Valid(s,c))out.push({id:t.id,kind:'expense',date:t.date,amount:t.amount,owner,category:c.category,subcategory:c.subcategory});else if(c.category==='Reimbursements'&&v90Valid(s,c))out.push({id:t.id,kind:'reimbursement',direction:t.type,date:t.date,amount:t.amount,owner,category:c.subcategory,subcategory:m?.reimbursed_expense_subcategory||'',link:m?.linked_purchase_id||''});}return out;}
function axis78LinkReimbursement(s,reimbursementId,purchaseId,asOf=iso()){const row=window.AxisActivityAudit.matches(axis78ReimbursementRows(s),asOf).find(r=>r.id===reimbursementId);if(!row?.candidates.some(p=>p.id===purchaseId))throw Error('Reimbursement suggestion is no longer applicable. Review again.');const t=s.transactions.find(t=>t.id===reimbursementId),a=v90Activity(s,t);const next=v107RecordOptions(s,t,a,{linked_purchase_id:purchaseId});validate(next);return next;}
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
function axis151Month(z){
 const current=iso().slice(0,7),year=/^\d{4}$/.test(z.activityYear||'')?z.activityYear:'',m=/^(0[1-9]|1[0-2])$/.test(z.activityMonth||'')?z.activityMonth:'',linked=/^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(z.activityFrom||'')?z.activityFrom.slice(0,7):'';
 const key=year?(year+'-'+(m||(year===current.slice(0,4)?current.slice(5,7):'01'))):linked||current;
 return key>='1900-01'&&key<='2200-12'?key:current;
}
function axis151ComputeMonth(s,z,monthKey,asOf){
 const cal=window.AxisAutomation.calendar(monthKey),scope={...z,activityYear:monthKey.slice(0,4),activityMonth:monthKey.slice(5,7),activityFrom:'',activityTo:''},ids=loanIds(s),byDate=new Map(),days=cal.cells.filter(c=>c.inMonth);
 // Same account-source attribution and posting dates as the existing Activity list.
 const posting=activityPosting48(s,scope,ids);
 for(const t of v83ActivityRows(s,scope)){const d=posting(t);if(d<cal.first||d>cal.last||d>asOf)continue;if(!byDate.has(d))byDate.set(d,[]);byDate.get(d).push(t);}
 const totals=rows=>{const f=breakdown(s,rows);return {income:money(f.income),expense:money(f.expense),grossExpense:money(f.expense+f.reimbursements),reimbursements:money(f.reimbursements),net:money(f.income-f.expense),count:rows.length};};
 const all=[];for(const c of days){const rows=byDate.get(c.date)||[];all.push(...rows);byDate.set(c.date,{date:c.date,rows,...totals(rows)});}
 return {...cal,monthKey,days:byDate,total:totals(all),asOf};
}
function axis151ActivityCalendar(s,z,monthKey=axis151Month(z),asOf=iso()){
 const filters=['householdOwner','activityOwner','activityAccount','activityQuick','activityCategory','activitySubcategory','activityGroupKind','activityIncomeDetail','activityBudgetNet','activityExpenseNet','activityType','activityReview','activityInvestment','activityMin','activityMax','activitySearch','activitySort','activityAccountDrill'];
 const key=JSON.stringify(['axis20-activity-calendar',monthKey,asOf,...filters.map(k=>z[k]??null)]),data=v7Cached(s,key,()=>axis151ComputeMonth(s,z,monthKey,asOf));
 const selectedDate=data.days.has(z.activityCalendarDay)&&z.activityCalendarDay<=asOf?z.activityCalendarDay:asOf.slice(0,7)===monthKey?asOf:data.first;
 return {...data,selected:data.days.get(selectedDate)};
}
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
function axis20Audit(s,asOf=iso()){
 const tx=s.transactions,accounts=s.accounts,ids=new Set(accounts.map(a=>a.id)),txIds=new Set(tx.map(t=>t.id)),metadata=s.classificationMetadata,records=metadata?.records||[],metaIds=new Set(records.map(r=>r.transaction_id)),loans=loanIds(s),hierarchy=v90Hierarchy(s),owners=accounts.filter(a=>!owned40(accountOwner(a))).length;
 let unclassified=0,bookkeeping=0,invalidRefs=0,future=0;
 for(const t of tx){if(!ids.has(t.account)||t.to&&!ids.has(t.to))invalidRefs++;if(t.date>asOf)future++;if(t.type!=='price'&&hierarchy){const a=v90Activity(s,t,loans);if(a.excluded)bookkeeping++;if(axis65MissingClassification(s,t,a))unclassified++;}}
 const missing=metadata?tx.filter(t=>!metaIds.has(t.id)).length:0,orphan=records.filter(r=>!txIds.has(r.transaction_id)).length,duplicateMeta=records.length-metaIds.size,duplicates=tx.length-txIds.size,accountDuplicates=accounts.length-ids.size,invalidSchedules=(s.cashFlowSchedules||[]).filter(r=>!r.paused&&(!accounts.some(a=>a.id===r.account&&!a.archived&&!a.closed)||r.kind==='transfer'&&!accounts.some(a=>a.id===r.to&&!a.archived&&!a.closed))).length;
 const l=ledger(s,asOf),physical=money(Object.values(l.balances).reduce((n,v)=>n+v,0)),clearing=scopedTransit(l),total=ledgerTotal(l),residual=money(total-physical-clearing);
 const clean={...s};delete clean.lastImport;delete clean._folioSync;delete clean._folioMarket;
 // AES-GCM adds 16 bytes and base64 expands the ciphertext. Conservative envelope overhead.
 const plainBytes=new TextEncoder().encode(JSON.stringify(clean)).byteLength,estimatedBytes=Math.ceil((plainBytes+16)/3)*4+512,limit=25*1024*1024;
 return {records:tx.length,activities:tx.filter(t=>t.type!=='price').length,prices:tx.filter(t=>t.type==='price').length,accounts:accounts.length,owners,unclassified,hierarchy:!!hierarchy,missing,orphan,duplicateMeta,duplicates,accountDuplicates,invalidRefs,invalidSchedules,future,bookkeeping,residual,plainBytes,estimatedBytes,limit,ratio:estimatedBytes/limit};
}



// explicit cloud encoding upgrade; local vault and backups remain compatible.



// read-only strategy, scenario modelling and review automation.
function axis30PlotLabel(v,format){if(format===usd&&Math.abs(v)>=1000000)return axis80Format({style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2}).format(v);return format(v);}
function axis25BarChart(rows,{label='Comparison',format=usd}={}){
 const W=360,L=4,R=104,top=6,step=54,H=top+rows.length*step+18,values=rows.flatMap(r=>r.values).filter(Number.isFinite),lo=Math.min(0,...values),hi=Math.max(0,...values),x=v=>L+(W-L-R)*(v-lo)/(hi-lo||1),zero=x(0),palette=['var(--accent)','var(--muted)'];
 if(!rows.length||!values.length)return null;
 return $('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':label,style:{display:'block',width:'100%',height:'auto',maxWidth:'660px',margin:'auto'}},...rows.map((r,i)=>$('g',{key:i},$('title',null,r.label+' · '+r.values.filter(Number.isFinite).map(format).join(' / ')),$('text',{x:L,y:top+i*step+12,fontSize:11,fontWeight:600,fill:'currentColor'},r.label.length>42?r.label.slice(0,41)+'…':r.label),$('line',{x1:zero,x2:zero,y1:top+i*step+17,y2:top+i*step+49,stroke:'var(--chart-grid)'}),...r.values.map((v,j)=>Number.isFinite(v)?$('g',{key:j},$('rect',{x:Math.min(zero,x(v)),y:top+i*step+19+j*15,width:Math.abs(x(v)-zero),height:11,rx:2,fill:r.colors?.[j]||palette[j%2]},$('title',null,r.label+' · '+format(v))),$('text',{x:W-3,y:top+i*step+28+j*15,textAnchor:'end',fontSize:11,fill:'currentColor'},axis30PlotLabel(v,format))):null))),$('text',{x:L,y:H-3,fontSize:12,fill:'var(--muted)'},axis30PlotLabel(lo,format)),$('text',{x:W-R,y:H-3,textAnchor:'end',fontSize:12,fill:'var(--muted)'},axis30PlotLabel(hi,format)));
}
function axis25Lines(series,labels,label,format=usd){
 const W=360,H=195,L=80,R=W-12,T=12,B=H-28,values=series.flatMap(s=>s.values).filter(Number.isFinite),rawLo=Math.min(0,...values),rawHi=Math.max(0,...values),lo=rawLo===rawHi?rawLo-1:rawLo,hi=rawLo===rawHi?rawHi+1:rawHi,dates=labels.every(validPostingDate)?labels.map(d=>Date.parse(d)):null,duration=dates?dates.at(-1)-dates[0]:0,x=i=>L+(R-L)*(duration>0?(dates[i]-dates[0])/duration:i/Math.max(1,labels.length-1)),y=v=>B-(B-T)*(v-lo)/(hi-lo);
 if(!labels.length||!values.length)return null;
 return $('div',{className:'stack'},$('svg',{viewBox:'0 0 360 195',role:'img','aria-label':label,style:{display:'block',width:'100%',height:'auto',maxWidth:'660px',margin:'auto'}},
 ...[lo,(lo+hi)/2,hi,0].filter((v,i,a)=>a.indexOf(v)===i).map((v,i)=>$('g',{key:i},$('line',{x1:L,x2:R,y1:y(v),y2:y(v),stroke:'var(--chart-grid)'}),$('text',{x:L-5,y:y(v)+3,textAnchor:'end',fontSize:12,fill:'var(--muted)'},axis30PlotLabel(v,format)))),
 ...series.map(s=>$('g',{key:s.label},...s.values.slice(1).map((v,i)=>Number.isFinite(v)&&Number.isFinite(s.values[i])?$('line',{key:i,x1:x(i),x2:x(i+1),y1:y(s.values[i]),y2:y(v),stroke:s.color,strokeWidth:2,strokeDasharray:s.dash||undefined}):null),...s.values.map((v,i)=>Number.isFinite(v)&&(i===0||i===s.values.length-1)?$('circle',{key:i,cx:x(i),cy:y(v),r:3,fill:s.color},$('title',null,s.label+' · '+labels[i]+': '+format(v))):null))),
 $('text',{x:L,y:H-7,fontSize:12,fill:'var(--muted)'},labels[0]),$('text',{x:R,y:H-7,textAnchor:'end',fontSize:12,fill:'var(--muted)'},labels.at(-1))),
 $('div',{className:'page-actions'},...series.map(s=>$('small',{key:s.label,style:{color:s.color}},'● '+s.label))),
 fold('Chart values',...series.map(s=>$('div',{key:s.label},$('b',null,s.label),v7Line(labels[0],Number.isFinite(s.values[0])?format(s.values[0]):'Unavailable'),v7Line(labels.at(-1),Number.isFinite(s.values.at(-1))?format(s.values.at(-1)):'Unavailable')))));
}
const riskCache341=new WeakMap();
function axis23Risk(snapshot,targets=[],{showTargets=false,shock=20}={}){
 let cache=riskCache341.get(snapshot);
 if(!cache)riskCache341.set(snapshot,cache=new Map());
 return F6.boundedCache(cache,JSON.stringify([showTargets,shock,targets]),()=>computeRisk341(snapshot,targets,showTargets,shock),8);
}
function computeRisk341(snapshot,targets,showTargets,shock){
 const rows=window.AxisInvestment.allocation(snapshot.holdings,0).rows,invested=money(rows.reduce((v,r)=>v+r.value,0)),cash=money(snapshot.cash),grossCash=money(Object.values(snapshot.cashByAccount||{}).reduce((v,x)=>v+Math.max(0,x),0)),margin=money(Math.max(0,grossCash-cash)),missing=snapshot.coverage.missing,stale=snapshot.coverage.stale,weightTotal=targets.reduce((v,t)=>v+t.weight,0),hhi=rows.reduce((v,r)=>v+(r.weight/100)**2,0),targetMap=new Map(targets.map(t=>[t.symbol,t.weight])),actualMap=new Map(rows.map(r=>[r.symbol,r])),validTargets=showTargets&&Math.abs(weightTotal-100)<.001&&targets.length>0&&invested>0&&!missing&&!stale&&rows.every(r=>targetMap.has(r.symbol));
 const drift=showTargets?[...new Set([...rows.map(r=>r.symbol),...targets.map(t=>t.symbol)])].map(symbol=>{const actual=actualMap.get(symbol)?.weight||0,target=targetMap.has(symbol)?targetMap.get(symbol):null;return {symbol,actual,target,gap:target===null?null:actual-target,value:actualMap.get(symbol)?.value||0,dollars:validTargets&&target!==null?money(invested*target/100-(actualMap.get(symbol)?.value||0)):null};}).sort((a,b)=>Math.abs(b.gap??0)-Math.abs(a.gap??0)||a.symbol.localeCompare(b.symbol)):[];
 shock=Math.min(100,Math.max(0,Number(shock)||0));const impact=money(-invested*shock/100);
 return {rows,invested,cash,margin,missing,stale,hhi,effective:hhi>0?1/hhi:null,topOne:rows[0]?.weight||0,topThree:rows.slice(0,3).reduce((v,r)=>v+r.weight,0),drift,validTargets,weightTotal,shock,impact,stressValue:money(snapshot.value+impact),netValue:snapshot.value};
}

function axis23RiskPanel(...args){return screenModules.performance.helpers.axis23RiskPanel.apply(this,args)}
function axis24Simulate(start,monthly,years,rates){
 if(!Number.isFinite(start)||start<0||start>1e12||!Number.isFinite(monthly)||monthly<0||monthly>1e8||!Number.isInteger(years)||years<1||years>40||rates.some(r=>!Number.isFinite(r)||r<=-100||r>100))throw Error('Use starting balances of $0–1 trillion, monthly contributions of $0–100 million, 1–40 years and annual returns above −100% up to 100%.');
 const months=years*12,series=rates.map(rate=>{const m=Math.pow(1+rate/100,1/12)-1,values=[money(start)];let value=start;for(let i=1;i<=months;i++){value=value*(1+m)+monthly;if(i%12===0)values.push(money(value));}return {rate,values,end:values.at(-1),growth:money(value-start-months*monthly)};});
 return {start,monthly,years,contributions:money(monthly*months),series};
}
function axis24CashScenario(points,adjustment){
 if(!Number.isFinite(adjustment)||Math.abs(adjustment)>1e7)throw Error('Monthly adjustment is out of range.');
 return points.map((p,i)=>({date:p.date,value:money(p.value+adjustment*i/30)}));
}

 // financial independence projection. Scenario only; no ledger writes.
 const axis130Example=Object.freeze({start:25000,monthly:1500,spending:3000,rate:7,inflation:2.5,years:20});
 function axis130Projection(start,monthly,spending,rate,inflation,years){
  if(![start,monthly,spending,rate,inflation,years].every(x=>typeof x==='number'&&Number.isFinite(x))||start<0||start>1e12||monthly<0||monthly>1e8||spending<=0||spending>1e8||rate<0||rate>12||inflation<0||inflation>6||!Number.isInteger(years)||years<5||years>40)throw Error('Enter valid nonnegative investment amounts, positive monthly spending, return 0–12%, inflation 0–6%, and 5–40 years.');
  const m=Math.pow(1+rate/100,1/12)-1,months=years*12,discount=Math.pow(1+inflation/100,years),target=spending*12/.04;
  let nominal=start;for(let i=0;i<months;i++)nominal=nominal*(1+m)+monthly;
  const real=nominal/discount,coverage=100*real/target;
  return {nominal,real,target,coverage,contributions:start+months*monthly,withdrawalReal:real*.04/12};
 }
 function axis130RecordedInputs(s,z={},asOf=iso()){
  const accounts=axis13Scope(s,z),snapshot=axis13Snapshots(s,accounts,[asOf])[0],current=asOf.slice(0,7),from=axis111MonthShift(current,-3)+'-01',to=dayShift(current+'-01',-1),rows=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=to),hasHistory=rows.some(t=>t.date<=from),periods=hasHistory?axis12Periods(s,z,'month',from,to):[],covered=periods.length===3&&periods.every(p=>!p.partial&&p.count>0),spending=covered?money(periods.reduce((n,p)=>n+p.expense,0)/3):null,flows=covered&&accounts.length?axis13Flows(s,accounts,from,to).flows.filter(f=>['Cash contribution','Cash withdrawal'].includes(f.kind)):[],net=covered&&accounts.length?money(flows.reduce((n,f)=>n+f.amount,0)/3):null;
  return {start:accounts.length&&snapshot.coverage.missing===0&&snapshot.value>=0?snapshot.value:null,stale:snapshot.coverage.stale,missing:snapshot.coverage.missing,spending:spending>0?spending:null,monthly:net!==null&&net>=0&&flows.length?net:null,from,to,accounts:accounts.length};
 }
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

function axis25ScheduleReview(s,z,asOf=iso()){
 const settlement=planningMap34(s),C=window.AxisCashFlow;
 const ids=new Set(axis14Scope(s,z).map(a=>a.id));
 const known=new Set(s.accounts.filter(a=>!a.archived&&!a.closed).map(a=>a.id));
 const from=dayShift(asOf,-29),earliest=dayShift(from,-3);
 const schedules=planningSchedules34(s).filter(r=>!r.paused&&known.has(r.account)&&
  (r.kind!=='transfer'||known.has(r.to))&&(ids.has(r.account)||r.kind==='transfer'&&ids.has(r.to)));
 // Include neighbors beyond both boundaries so a payment cannot be claimed twice.
 const events=schedules.flatMap(r=>C.expand(r,dayShift(from,-6),dayShift(asOf,3)));
 const links=new Map(),uses=new Map(),byKey=new Map();
 const key=(kind,account,to,amount)=>JSON.stringify([kind,settlement.get(account)||account,
  kind==='transfer'?(settlement.get(to)||to):'',Math.round(amount*100)]);
 for(const t of s.transactions){
  if(t.date<earliest||t.date>asOf||!['income','expense','transfer'].includes(t.type))continue;
  const k=key(t.type,t.account,t.to,t.amount);
  if(!byKey.has(k))byKey.set(k,[]);
  byKey.get(k).push(t);
 }
 for(const e of events){
  const k=key(e.kind,e.account,e.to,e.amount);
  const candidates=(byKey.get(k)||[]).filter(t=>Math.abs(t.amount-e.amount)<.005&&Math.abs(C.days(e.date,t.date))<=3);
  links.set(e,candidates);
  for(const t of candidates)uses.set(t.id,(uses.get(t.id)||0)+1);
 }
 return events.filter(e=>e.date>=from&&e.date<=asOf).map(e=>{
  const list=links.get(e),match=list.length===1&&uses.get(list[0].id)===1?list[0]:null;
  // Matching cents alone must not release an unrelated household bill.
  // For transfers the destination already identifies the other account.
  const label=merchant26(e.name);
  const different=match&&e.kind==='expense'&&(!label||label!==merchant26(v89Description(match)));
  const status=match?'candidate':list.length?'ambiguous':'unmatched';
  return {id:e.id,date:e.date,name:e.name,amount:e.amount,kind:e.kind,status,transactionId:match?.id||null,...(different?{differentDescription:true}:{})};
 }).sort((a,b)=>b.date.localeCompare(a.date)||a.name.localeCompare(b.name));
}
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


function axis30ReportConsistency(s,z={},asOf=iso(),from='',prepared=null){
 const rows=prepared||v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=asOf&&(!from||t.date>=from)),f=breakdown(s,rows),h=v90Hierarchy(s),ids=loanIds(s),detailed=h?v93ExpenseReport(s,rows):[],details=h?money(detailed.reduce((v,r)=>v+r.net,0)):null;
 const categoryTotal=money(Object.values(f.spent).reduce((v,x)=>v+x,0));let excluded=0,excludedIncome=0,excludedExpense=0,unknown=0;
 if(h)for(const t of rows){const c=v90Activity(s,t,ids);if(c.excluded){excluded++;if(c.type==='Income')excludedIncome+=t.amount;else if(c.type==='Expense')excludedExpense+=t.amount;else if(c.category==='Reimbursements')excludedExpense-=(t.type==='income'?1:-1)*t.amount;}if(axis65MissingClassification(s,t,c))unknown++;}
 return {from,to:asOf,count:rows.length,income:money(f.income),netExpense:money(f.expense),categoryTotal,details,categoryResidual:money(f.expense-categoryTotal),detailResidual:details===null?null:money(f.expense-details),excluded,excludedIncome:money(excludedIncome),excludedExpense:money(excludedExpense),unknown};
}
function axis30ConsistencyPanel(app){
 const s=app.state.data,z=app.state,open=z.axis30ConsistencyOpen===true;
 return card('Report consistency','Read-only cross-check · all owners',
 button(open?'Hide comparison':'Check financial report totals',()=>app.setState({axis30ConsistencyOpen:!open}),'secondary'),
 open&&(()=>{try{const r=v7Cached(s,'axis30-report-check',()=>axis30ReportConsistency(s,{})),recent=v7Cached(s,'axis30-report-recent',()=>axis30ReportConsistency(s,{},dayShift(iso(),-1),dayShift(iso(),-30))),line=(label,v)=>v7Line(label,v===null?'Not assessed':usd(v));
 return $('div',{className:'stack'},v7Line('Non-price records checked',String(r.count)),line('Recorded income',r.income),line('Net expenses (summary)',r.netExpense),line('Sum of summary categories',r.categoryTotal),line('Detailed spending report',r.details),line('Summary minus category total',r.categoryResidual),line('Summary minus detailed spending',r.detailResidual),line('Last 30 completed days: summary minus detail',recent.detailResidual),v7Line('Excluded bookkeeping records',String(r.excluded)),line('Income tagged as excluded',r.excludedIncome),line('Net expense tagged as excluded',r.excludedExpense),v7Line('Unresolved classifications',String(r.unknown)),
 (r.detailResidual!==null&&Math.abs(r.detailResidual)>.005||Math.abs(r.categoryResidual)>.005)&&$('p',{className:'negative',role:'alert'},'Report totals differ. Review excluded bookkeeping allocations and category metadata before interpreting the discrepancy. No records or report definitions were changed.'),
 $('p',{className:'fine'},'Checks the existing summary and detailed spending paths against one another. Equal totals do not establish bank statement accuracy. Owner-filtered reports and historical statement checks remain separate.'));}catch(e){return $('p',{role:'alert',className:'negative'},'Consistency check could not complete. No records changed.');}})());
}

function axis31Validation(s,asOf=iso()){
 const rows=s.transactions.filter(t=>t.type!=='price'&&t.date<=asOf),ownerMap=new Map(s.accounts.map(a=>[a.id,accountOwner(a)||'Unassigned'])),years=new Map(),owners=new Map(),add=(m,k,t)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(t);},first=rows.reduce((d,t)=>t.date<d?t.date:d,asOf);
 for(const t of rows){add(years,t.date.slice(0,4),t);add(owners,ownerMap.get(t.account)||'Unassigned',t);}
 const total=axis30ReportConsistency(s,{},asOf,'',rows),yearly=[...years].sort(([a],[b])=>b.localeCompare(a)).map(([label,r])=>({label,...axis30ReportConsistency(s,{},asOf,label+'-01-01',r)})),byOwner=[...owners].sort(([a],[b])=>a.localeCompare(b)).map(([label,r])=>({label,...axis30ReportConsistency(s,{},asOf,'',r)}));
 const integrity=axis20Audit(s,asOf),budget=['month','quarter','365','ytd'].map(k=>{const b=axis121BudgetSummary(s,{},k,asOf.slice(0,7),asOf),report=axis30ReportConsistency(s,{},b.to,b.from);return {label:b.label,from:b.from,to:b.to,residual:money(b.spent-report.netExpense),allocationResidual:money(b.spent-b.tracked-b.unlimitedSpending),limitResidual:money(b.limit-b.tracked-b.remaining)};});
 const trend=axis12Periods(s,{},'year',first,asOf),quarters=axis12Periods(s,{},'quarter',first,asOf),wealth=axis12WealthParts(s,first,asOf),quarterExpenseResidual=money(total.netExpense-quarters.reduce((n,r)=>n+r.expense,0)),quarterIncomeResidual=money(total.income-quarters.reduce((n,r)=>n+r.income,0)),annualResidual=money(total.netExpense-trend.reduce((n,r)=>n+r.expense,0)),ownerResidual=money(total.netExpense-byOwner.reduce((n,r)=>n+r.netExpense,0)),ownerIncomeResidual=money(total.income-byOwner.reduce((n,r)=>n+r.income,0)),annualIncomeResidual=money(total.income-trend.reduce((n,r)=>n+r.income,0));
 const checks=[['Account ID duplicates',integrity.accountDuplicates],['Transaction ID duplicates',integrity.duplicates],['Invalid account references',integrity.invalidRefs],['Unassigned / unsupported owners',integrity.owners],['Missing metadata',integrity.hierarchy?integrity.missing:null],['Orphan metadata',integrity.orphan],['Duplicate metadata',integrity.duplicateMeta],['Invalid classifications',integrity.hierarchy?integrity.unclassified:null],['Unavailable schedule accounts',integrity.invalidSchedules],['Future records',integrity.future],['Ledger clearing residual',integrity.residual],['Annual expense residual',annualResidual],['Annual income residual',annualIncomeResidual],['Quarterly expense residual',quarterExpenseResidual],['Quarterly income residual',quarterIncomeResidual],['Wealth attribution residual',wealth.residual],['Wealth attribution arithmetic',wealth.check],['Owner expense residual',ownerResidual],['Owner income residual',ownerIncomeResidual],['Summary category residual',total.categoryResidual],['Summary vs detailed expense',total.detailResidual],['Annual periods with report differences',total.details===null?null:yearly.filter(r=>Math.abs(r.detailResidual)>.005||Math.abs(r.categoryResidual)>.005).length],['Owners with report differences',total.details===null?null:byOwner.filter(r=>Math.abs(r.detailResidual)>.005||Math.abs(r.categoryResidual)>.005).length],...budget.flatMap(b=>[[b.label+' vs summary',b.residual],[b.label+' spending allocation',b.allocationResidual],[b.label+' remaining arithmetic',b.limitResidual]])];
 return {asOf,first,count:rows.length,checks,yearly,byOwner,budget,total,integrity,review:checks.filter(([,v])=>v!==null&&Math.abs(v)>.005).length,unassessed:checks.filter(([,v])=>v===null).length};
}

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

function axis32AssetCards(s,a,x,end=iso()){
 const results=v7Cached(s,'axis32-periods-'+end,()=>[1,7,30].map(days=>{const r=performanceData(s,days,end);return new Map(lendingPerformanceRows(s,r.rows).map(p=>[p.key,p]));})),symbols=new Set(x.holdings.map(h=>h.symbol)),observations=new Map(),cut=dayShift(end,-30);
 for(const t of axis20Ordered(s)){if(t.date>end)break;if(!symbols.has(t.symbol)||!['buy','sell','price'].includes(t.type)||!(t.price>0))continue;if(!observations.has(t.symbol))observations.set(t.symbol,new Map());observations.get(t.symbol).set(t.date,{date:t.date,observed:axis13Observation(t),price:t.price});}
 const payouts=payouts57(s,new Set([a.id]),symbols,end);
 return x.holdings.map(h=>{const list=[...(observations.get(h.symbol)?.values()||[])],last=list.at(-1),age=last?Math.round((Date.parse(end)-Date.parse(last.observed))/86400000):null,periods=results.map((m,i)=>{const p=m.get(posKey(a.id,h.symbol));return {days:[1,7,30][i],gain:p&&last&&!p.stale&&!p.openingStale&&age===0?money(p.values.at(-1)-p.income):null,carried:!!p&&(p.stale||p.openingStale||age>0)};});return {...h,...assetResult57(h.realized,h.unrealized,payouts.get(h.symbol)),openReturn:h.basis>0&&last?100*h.unrealized/h.basis:null,quote:last?.observed||'',age,periods,spark:list.filter(q=>q.date>=cut&&q.observed>=cut).filter((q,i,v)=>i===v.length-1||q.observed!==v[i+1].observed)};});
}
function axis32SortAssets(rows,sort){return rows.slice().sort((a,b)=>sort==='gain'?b.total-a.total||a.symbol.localeCompare(b.symbol):sort==='name'?a.symbol.localeCompare(b.symbol):b.value-a.value||a.symbol.localeCompare(b.symbol));}
function axis32Legend(app,a,x,selected='',pick=symbol=>axis33SelectHolding(app,a,symbol)){
 const sum=x.holdings.reduce((n,h)=>n+Math.max(0,h.value),0);
 return $('div',{className:'axis32-legend',role:'group','aria-label':'Compact holdings legend'},...x.holdings.map(h=>$('button',{type:'button',key:h.symbol,className:'axis32-legend-row'+(selected===h.symbol?' axis33-selected':selected?' axis33-dim':''),'aria-pressed':selected===h.symbol,onClick:()=>pick(h.symbol),'aria-label':'Select asset '+h.symbol+' '+(sum&&h.value>0?pct(h.value/sum*100):'0%')},$('i',{'aria-hidden':true,style:{background:axis101AssetColor(h.symbol)}}),$('span',null,h.symbol),$('b',null,sum&&h.value>0?pct(h.value/sum*100):'0%'))));
}
function axis32Spark(row){
 const data=row.spark;if(data.length<2)return $('p',{className:'fine axis32-spark-empty'},'Not enough recorded prices for a 30-day trend.');
 const values=data.map(p=>p.price),lo=Math.min(...values),hi=Math.max(...values),span=Date.parse(data.at(-1).observed)-Date.parse(data[0].observed),x=(p,i)=>5+290*(span>0?(Date.parse(p.observed)-Date.parse(data[0].observed))/span:i/(data.length-1)),y=p=>hi===lo?25:45-40*(p.price-lo)/(hi-lo),color=values.at(-1)>=values[0]?'var(--positive)':'var(--danger)';
 return $('div',{className:'axis32-spark'},$('div',{className:'axis32-spark-label'},$('small',null,'Recorded unit price · 30D'),$('b',null,displayPrice(values.at(-1)))), $('svg',{viewBox:'0 0 300 50',role:'img','aria-label':row.symbol+' recorded unit price trend',style:{width:'100%',height:'auto'}},$('polyline',{points:data.map((p,i)=>x(p,i)+','+y(p)).join(' '),fill:'none',stroke:color,strokeWidth:2,strokeLinejoin:'round',strokeLinecap:'round'})), $('div',{className:'axis32-spark-label'},$('small',null,data[0].observed),$('small',null,data.at(-1).observed)));
}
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
function axis48PeriodKey(date,mode){return mode==='year'?date.slice(0,4):mode==='quarter'?date.slice(0,4)+' Q'+Math.ceil(Number(date.slice(5,7))/3):date.slice(0,7);}
function axis48PeriodRange(key,to){const m=/^(\d{4}) Q([1-4])$/.exec(key);if(!m)return F7.periodRange(key,to);const year=Number(m[1]),q=Number(m[2]),from=m[1]+'-'+String((q-1)*3+1).padStart(2,'0')+'-01',last=new Date(Date.UTC(year,q*3,0)).toISOString().slice(0,10);return {from,to:to<last?to:last,partial:to<last};}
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
function axis48TravelEligible(s,t){const a=v90Activity(s,t);return !a.excluded&&['income','expense'].includes(t.type)&&travel56(s,a,v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory);}
function axis48TravelRows(s,z,from='',to=iso()){const idx=v82MetaIndex(s);return v6Rows(s,z).filter(t=>t.date>=from&&t.date<=to&&axis48TravelEligible(s,t)&&idx.has(t.id)).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));}
function axis48AssignTrip(s,ids,label,z={},from='',to=iso()){
 const name=String(label||'').trim();if(name.length>100||name==='Unassigned trip')throw Error('Enter a trip name of up to 100 characters, or leave blank to unassign.');
 const selected=new Set(ids),allowed=new Set(axis48TravelRows(s,z,from,to).map(t=>t.id));if(!selected.size||[...selected].some(k=>!allowed.has(k)))throw Error('Select valid travel transactions within the current scope.');
 const m=s.classificationMetadata;return {...s,classificationMetadata:{...m,records:m.records.map(r=>selected.has(r.transaction_id)?{...r,trip_label:name}:r)}};
}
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

function axis47Legend(items){return $('div',{className:'axis47-legend','aria-label':'Chart legend'},...items.map(([color,label])=>$('span',{key:label},$('i',{style:{background:color},'aria-hidden':true}),label)));}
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
function categoryPlot592(positive,sum,net,label,sel,choose){
 const readout={name:sel?.name||'TOTAL',value:sel?sel.value:net,
  detail:!sel?'':sel.value>0?pct(sel.value/sum*100):sel.value<0?'Net refund':'No net spending'};
 const tiles=v88Treemap(positive);
 const map=$('div',{className:'v91-map v110-holdings-map',role:'group','aria-label':label+' treemap'},...tiles.map(x=>{
  const selected=sel?.name===x.name,share=x.value/sum*100;
  return $('button',{type:'button',key:x.name,className:'v91-tile v110-holding-tile'+(selected?' v91-active':sel?.value>0?' v91-dim':''),
   'aria-label':'Select '+x.name,'aria-pressed':selected,title:x.name+' · '+usd(x.value)+' · '+pct(share),
   onClick:()=>choose(x),style:tileBox22(x,x.color)},tileLabel22(x,x.name,share));
 }));
 const plot=tiles.length?v110Chart(tiles,map,readout):null;
 return $('div',{className:'category-plot592'},
  (!plot||plot===map)&&$('div',{className:'category-value592','aria-live':'polite'},
   $('b',null,readout.name),$('strong',null,usd(readout.value)),readout.detail&&$('small',null,readout.detail)),
  plot||$('small',{className:'fine'},'No positive category amounts to plot.'));
}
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
function axis51BudgetItems(s,groups,b){
 const limits=new Map(b.limits.map(l=>[l.category,l.limit]));
 return groups.map(g=>({...g,color:axis50Color(s,'expense',g.name),limit:limits.has(g.name)?limits.get(g.name):null})).sort((a,b)=>(a.limit>0&&b.limit>0?b.value/b.limit-a.value/a.limit:a.limit>0?-1:b.limit>0?1:0)||a.name.localeCompare(b.name));
}
function axis51BudgetRing(app,s,groups,b,range){
 const items=axis51BudgetItems(s,groups,b),detail=x=>{
  const limit=b.budgets.find(l=>l.category===x.name),remaining=x.limit===null?null:money(x.limit-x.value);
  return $('div',{className:'axis51-budget-detail'},$('div',{className:'axis32-asset-head'},$('div',{style:{display:'flex',alignItems:'center',gap:'8px',minWidth:0}},$('i',{'aria-hidden':true,style:{background:x.color,width:12,height:12,borderRadius:4,flexShrink:0}}),$('h3',null,x.name)),x.limit>0&&$('span',{className:'axis32-asset-weight'+(x.value>x.limit?' negative':budgetStatus34({spent:x.value,limit:x.limit})==='near'?' warning':'')},budgetPct341(x.value,x.limit))),$('div',{className:'axis32-current'},$('small',null,'Net spending / '+(b.multiplier===1?'monthly':'period')+' limit'),$('strong',null,usd(x.value)+(x.limit===null?' · No limit set':' / '+usd(x.limit)))),
   remaining!==null&&v7Line(remaining<0?'Over limit':'Remaining',usd(Math.abs(remaining))),
   x.limit>0&&progress(Math.max(0,x.value),x.limit,x.value>x.limit?'var(--danger)':budgetStatus34({spent:x.value,limit:x.limit})==='near'?'var(--warning)':x.color),
   x.recovered>0&&v7Line('Reimbursements',usd(x.recovered)),axis60BudgetDetail(s,app.state,x,b),
   $('div',{className:'page-actions'},button('View transactions',()=>v82Drill(app,'expense',range,x.name),'text',{'aria-label':'View '+x.name+' transactions'}),button(limit?'Edit monthly limit':'Set monthly limit',()=>app.open('budgets',limit||{category:x.name}),'text')),
   x.rows.length>0&&fold('Subcategories',...x.rows.map(r=>$('div',{key:r.key,className:'cash-row'},$('span',null,r.name),$('b',null,usd(r.value))))));
 };
 return $('div',{className:'stack'},$(Axis50Ring,{key:JSON.stringify([range.activityOwner,b.from,b.to,b.multiplier]),items,label:'Budget spending categories',budget:true,renderSelected:detail}),$('small',{className:'fine'},'Swipe categories in descending budget utilization. Tap the chart to jump to a category. The total button restores the full chart. Categories without positive spending remain available in the carousel.'));
}
function axis47Spending(s,r,drill,allActivity){
 const items=[...r.top.map(x=>({name:x.category,value:x.net,color:axis50Color(s,'expense',x.category)})),{name:'Other categories',value:Math.max(0,money(r.positiveTotal-r.top.reduce((v,x)=>v+x.net,0))),color:'#64748b',other:true}].filter(x=>x.value>0);
 return $(Axis50Ring,{items,label:'Spending categories',onInspect:x=>x.other?allActivity():drill(x.name)});
}
function categoryAmount47(groups,category,sub){
 const g=groups.find(g=>g.name===category);
 return money(!category?groups.reduce((n,g)=>n+g.value,0):sub===null?g?.value||0:g?.rows.find(x=>x.key===sub)?.value||0);
}
function axis50CategorySeries(s,ts,rows,kind,category='',sub=null){
 const buckets=new Map();for(const t of ts){if(!rows.length||t.date<rows[0].from||t.date>rows.at(-1).to)continue;const first=rows[0].key,mode=first.includes(' Q')?'quarter':first.length===4?'year':'month',k=axis48PeriodKey(t.date,mode);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(t);}
 return rows.map(r=>({...r,value:categoryAmount47(v82CategoryTotals(s,buckets.get(r.key)||[],kind),category,sub)}));
}

function axis47ExpenseSlide(x,app){
 const t=app.state.data.transactions.find(t=>t.id===x.id),title=t?.note?.trim()||x.category,scale=Math.max(x.amount,x.median,1);
 return $('article',{className:'axis32-slide axis47-expense',key:x.id},$('div',{className:'axis47-expense-head'},$('small',null,x.category+(x.subcategory?' / '+x.subcategory:'')),$('h3',null,title),$('small',null,x.date)),...[[x.amount,'Recorded expense','var(--accent)'],[x.median,'Typical expense','var(--muted)']].map(([v,label,color])=>$('div',{className:'axis47-expense-bar',key:label},$('div',{className:'axis47-change-head'},$('span',null,label),$('b',null,usd(v))),$('div',{className:'axis47-bar-track'},$('i',{style:{width:v/scale*100+'%',background:color}})))),v7Line('Above typical',v6Sign(money(x.amount-x.median))),$('small',null,'Typical = median of '+x.count+' prior purchases in this category/subcategory.'),button('View transaction',()=>{const item=app.state.data.transactions.find(t=>t.id===x.id);if(item)app.setState({modal:{kind:'transactionDetail',item}})},'secondary'));
}
class Axis47ExpenseCarousel extends Axis32Carousel{
 render(){return this.deck('Unusual expense carousel','expense',x=>axis47ExpenseSlide(x,this.props.app))}
}
function axis33SelectHolding(app,a,symbol){app.setState(prev=>({detailHoldingAccount:a.id,detailHoldingSelected:prev.detailHoldingAccount===a.id&&prev.detailHoldingSelected===symbol?'':symbol}));}
function axis32AccountInvestments(...args){return screenModules.accounts.helpers.axis32AccountInvestments.apply(this,args)}

function axis34QuoteOutcomes(base,next,rows,today=iso()){
 const before=new Map(base.transactions.map(t=>[t.id,t])),after=new Map(next.transactions.map(t=>[t.id,t]));
 return rows.map(q=>{
  if(!q.source)return {...q,outcome:q.reason||'Unavailable'};
  if(!validQuote66(q))return {...q,outcome:'Not saved — invalid quote'};
  const k=dailyQuoteId(q.symbol,quoteDate(q,today)),old=before.get(k),current=after.get(k);
  const recorded=q.observed?base.transactions.some(t=>t.type==='price'&&t.symbol===q.symbol&&t.date===q.observed):old&&quoteTime(old)>=Date.parse(q.asOf);
  return {...q,outcome:current&&current!==old?'Saved':recorded?'Already recorded':'Not saved — observation not eligible'};
 });
}
function axis34PriceHeader(app){
 const z=app.state,total=v7Cached(z.data,'axis34-active-price-count',()=>quoteTargets(z.data).length),q=z.quoteSummary,phase=q?.phase||'',loading=!!z.quoteLoading,amount=phase==='checking'?q.checked+'/'+q.attempted:phase==='saving'?q.checked+'/'+q.attempted:q?q.updated+'/'+q.total:'—/'+total,label=loading?(phase==='saving'?'Saving':'Checking'):phase==='done'?(q.total===total?'Updated':'Last update'):phase==='failed'?'Not saved':phase==='skipped'?'Skipped':'Last update';
 return $('div',{className:'axis34-price-header'},button(loading?'Updating prices…':'↻ Update prices',()=>app.refreshPrices(false),'primary',{'aria-label':loading?'Updating prices…':'↻ Update prices',title:loading?'Updating prices…':'Update asset prices',disabled:loading||!!z.busy||!total}),$('button',{type:'button',className:'axis83-price-details','aria-label':'Asset prices','aria-describedby':'price-count53',title:'Open saved asset prices and refresh details',onClick:()=>app.go('valuations',{valuationSymbol:''})},$('span',{id:'price-count53',className:'axis34-price-count',role:'status','aria-live':'polite','data-count':amount,title:label+' ('+amount+')'},label+' ('+amount+')')));
}

function axis40ActivityTotals(s,z,rows,asOf=iso()){
 const posting=activityPosting48(s,z,loanIds(s)),actual=rows.filter(t=>{const d=posting(t);return d&&d<=asOf}),f=breakdown(s,actual);
 return {count:rows.length,recorded:actual.length,income:money(f.income),expense:money(f.expense),net:money(f.income-f.expense),reimbursements:money(f.reimbursements)};
}
function axis40FilterCaption(s,z){
 const r=v83DateRange(z),account=z.activityAccount||'',name=account===v89LoanFilter?'Loans':combined295(s,account)?.a.name||displayAccounts(s).find(a=>a.id===account)?.name,owner=z.activityOwner||v6Owner(z),other=[z.activityQuick?({'income':'Income','expense':'Expenses','other':'Other movements','refund':'Reimbursements','loan':'Loans'}[z.activityQuick]||z.activityQuick):'',z.activityCategory,z.activitySubcategory,z.activityType,z.activityReview?'Review only':'',z.activityInvestment?'Investment movements':'',z.activityMin||z.activityMax?'Amount range':'',z.activitySearch?'Search active':''].filter(Boolean);
 return [(r.from||r.to)?(r.from||'Beginning')+' → '+(r.to||'Today'):'All dates',owner||'All owners',name||'All accounts',...other].join(' · ');
}
function axis75FilterSnapshot(z){return F6.filterView({...activityDefaults,...z,householdOwner:v6Owner(z)});}
function axis40ActivitySummary(app,s,z,rows){
 const f=axis40ActivityTotals(s,z,rows),scope=axis40FilterCaption(s,z);
 return fold('Activity at a glance',$('small',{className:'fine'},scope),$('div',{className:'metrics axis40-quick-metrics'},metric('INCOME',usd(f.income)),metric('NET SPENDING',usd(f.expense)),metric('NET BALANCE',v6Sign(f.net),'',f.net<0?'negative':'positive')),
 $('small',{className:'fine'},f.recorded+' recorded movements'+(f.count!==f.recorded?' · '+(f.count-f.recorded)+' future records excluded from totals':'')+' · Matching filters, not account balance change. Reimbursements reduce spending when included.'),
 null);
}
function axis83SavedFilters(app,z){return fold('Saved views',$(Axis76SavedViews,{app,filters:axis75FilterSnapshot(z)}));
}
function axis40AccountMatches(rows,query){
 const terms=String(query||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 return terms.length?rows.filter(a=>terms.every(t=>[a.name,a.statementName||'',a.accountLast4||'',a.type,accountOwner(a),...(Array.isArray(a.aliases)?a.aliases:[])].join(' ').toLowerCase().includes(t))):rows;
}
function axis40InvestmentCoverage(app,account=''){
 const s=app.state.data,z=app.state,p=coverage27(s,z,iso(),account);
 return p.positions&&(p.stale||p.missing)?$('small',{className:'fine axis40-coverage'},p.stale+' stale · '+p.missing+' missing position prices. Balances use recorded values. ',button('Review coverage',()=>app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:account}),'text')):null;
}

function axis41MonthProgress(s,z,asOf=iso()){
 const first=asOf.slice(0,7)+'-01',end=dayShift(asOf,-1),prevEnd=dayShift(first,-1),prevFirst=prevEnd.slice(0,7)+'-01',days=Math.min(Number(asOf.slice(-2))-1,Number(prevEnd.slice(-2))),from=first,to=days>0?dayShift(first,days-1):null,priorTo=days>0?dayShift(prevFirst,days-1):null,rows=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=end),earliest=rows.reduce((v,t)=>t.date<v?t.date:v,asOf);
 const calc=(a,b)=>{const list=b?rows.filter(t=>t.date>=a&&t.date<=b):[],f=breakdown(s,list);return {income:money(f.income),expense:money(f.expense),savings:money(f.income-f.expense),count:list.length};};
 const current=calc(from,to),prior=calc(prevFirst,priorTo),ready=days>0&&earliest<=prevFirst&&current.count>0&&prior.count>0;
 return {days,from,to,priorFrom:prevFirst,priorTo,current,prior:ready?prior:null,ready};
}
const axis42Levels={focused:{label:'Focused',budget:1,change:100,unusual:100},balanced:{label:'Balanced',budget:warningRatio34,change:50,unusual:0},detailed:{label:'Detailed',budget:.8,change:25,unusual:0}};
function axis42Level(value){return Object.hasOwn(axis42Levels,value)?value:'balanced'}

function axis41Signals(s,z,asOf=iso(),insights=null,level='balanced'){
 const pref=axis42Levels[axis42Level(level)],r=insights||axis22Insights(s,z,asOf),b=axis121BudgetSummary(s,z,'month',asOf.slice(0,7),asOf),out=[],add=(id,title,detail,value,page,extra)=>out.push({id,title,detail,value,page,extra});
 if(window.AxisCashFlow){const p=axis14Projection(s,{...z,cashflowAccount:'',cashflowHorizon:30},asOf);
 if(p.eligible.length&&p.firstShortfall)add('cash','Projected cash shortfall',p.firstShortfall+' · confirmed schedules only',usd(p.low),'plan',{planTab:'cashflow',cashflowAccount:'',cashflowHorizon:30});else if(p.accountShortfalls.length){const x=p.accountShortfalls[0];add('cash','Individual cash account shortfall',(p.eligible.find(a=>a.id===x.account)?.name||'Account')+' · '+x.firstShortfall,usd(x.low),'plan',{planTab:'cashflow',cashflowAccount:x.account,cashflowHorizon:30});}}
 if(Math.abs(r.detailResidual)>.005)add('consistency','Report totals differ','Summary vs detailed spending',usd(r.detailResidual),'dataHealth',{});
 const limits=b.limits.filter(x=>x.limit>0&&x.spent>=pref.budget*x.limit).sort((a,b)=>b.spent/b.limit-a.spent/a.limit||a.category.localeCompare(b.category));
 if(limits.length){const x=limits[0];add('budget',limits.length+' budget '+(limits.length===1?'category':'categories')+' at '+Math.round(pref.budget*100)+'% or more',x.category+' · '+(v6Owner(z)?'shared limit':'monthly limit'),usd(x.spent)+' / '+usd(x.limit),'budget',{v6BudgetTab:'month',budgetPeriod:'month',selectedMonth:asOf.slice(0,7)});}
 const unusual=r.unusual.filter(x=>Math.abs(x.amount)>=pref.unusual);if(unusual.length){const x=unusual[0];add('unusual',unusual.length+' unusual '+(unusual.length===1?'expense':'expenses'),x.category+' · '+x.date,usd(x.amount),'transactions',{...activityDefaults,activityFrom:r.from,activityTo:r.to,activityOwner:v6Owner(z),activityCategory:x.category,activityExpenseNet:true});}
 if(r.ready){const x=r.changes.find(x=>Math.abs(x.delta)>=pref.change);if(x)add('change','Largest material spending change',x.category+' · versus usual 30 days',v6Sign(x.delta),'transactions',{...activityDefaults,activityFrom:r.from,activityTo:r.to,activityOwner:v6Owner(z),activityCategory:x.category,activityBudgetNet:true});}
 return out;
}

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
function axis45MonthlySummary(s,z,asOf=iso(),selected=''){
 const current=asOf.slice(0,7),last=dayShift(current+'-01',-1).slice(0,7),key=/^\d{4}-(0[1-9]|1[0-2])$/.test(selected)&&selected<=last&&selected>='1900-01'?selected:last;
 const range=axis121BudgetRange('month',key,asOf),prevKey=dayShift(range.from,-1).slice(0,7),prior=axis121BudgetRange('month',prevKey,asOf),scope=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=range.to),earliest=scope.reduce((v,t)=>t.date<v?t.date:v,asOf);
 const calc=r=>{const rows=scope.filter(t=>t.date>=r.from&&t.date<=r.to),f=breakdown(s,rows);return {count:rows.length,...reportTotals47(f.income,f.expense),spent:f.spent}};
 const a=calc(range),b=calc(prior),comparable=earliest<=prior.from&&a.count>0&&b.count>0;
 const changes=comparable?[...new Set([...Object.keys(a.spent),...Object.keys(b.spent)])].map(category=>({category,delta:money((a.spent[category]||0)-(b.spent[category]||0))})).filter(x=>Math.abs(x.delta)>.005).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)||a.category.localeCompare(b.category)):[];
 return {key,last,range,prior,a,b:comparable?b:null,changes,comparable,limited:earliest>range.from};
}

const axis111Tasks=[
 ['reconcile','Reconcile all active accounts','review',{autoTab:'balance'}],
 ['prices','Update investment prices','valuations',{valuationCoverage:'scoped',valuationCoverageAccount:''}],
 ['reimburse','Review pending reimbursements','review',{autoTab:'suggestions'}],
 ['budget','Review budget performance','budget',{}],
 ['plan','Confirm next month’s planned expenses','cashflow',{cashflowHorizon:30,cashflowAccount:''}]
];
function axis111MonthShift(key,n){const d=new Date(key+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7);}
function axis111ChecklistChange(rows,op,asOf=iso()){
 const valid=k=>typeof k==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(k)&&k>='1900-01'&&k<asOf.slice(0,7),ids=axis111Tasks.map(x=>x[0]);
 if(!rows||typeof rows!=='object'||Array.isArray(rows)||Object.keys(rows).length>4000||Object.entries(rows).some(([k,v])=>!valid(k)||!Array.isArray(v)||v.length>ids.length||new Set(v).size!==v.length||v.some(i=>!ids.includes(i))))throw Error('Monthly checklist data is invalid.');
 if(!op||!valid(op.month)||!ids.includes(op.task)||typeof op.checked!=='boolean')throw Error('Choose a completed month and a valid checklist item.');
 const next={...rows},set=new Set(next[op.month]||[]);if(op.checked)set.add(op.task);else set.delete(op.task);
 if(set.size)next[op.month]=ids.filter(i=>set.has(i));else delete next[op.month];return next;
}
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


function axis43GoalRows(s,asOf=iso(),months=12){
 return derived341(s,['axis43GoalRows',asOf,months],()=>computeAxis43GoalRows(s,asOf,months));
}
function computeAxis43GoalRows(s,asOf=iso(),months=12){
 const horizon=[3,6,12,24].includes(months)?months:12,balances=axis80Snapshot(s,asOf).raw.balances,accounts=new Map(s.accounts.map(a=>[a.id,a])),uses=new Map();
 const parent=new Map(groups29(s).filter(g=>g.cash).map(g=>[g.cash.id,g.a.id])),link=g=>parent.get(g.linkedAccount)||g.linkedAccount;
 const combined=combinedBalances341(s,balances);
 for(const g of s.goals)if(g.linkedAccount)uses.set(link(g),(uses.get(link(g))||0)+1);
 return s.goals.map(g=>{const a=accounts.get(link(g)),missing=!!g.linkedAccount&&!a,saved=missing?null:g.linkedAccount?Math.max(0,combined[link(g)]||0):Math.max(0,g.saved||0),gap=saved===null?null:money(Math.max(0,g.target-saved)),complete=gap===0;return {g,a,saved,gap,complete,overlap:!!g.linkedAccount&&uses.get(link(g))>1,monthly:gap===null?null:Math.ceil(Math.round(gap*100)/horizon)/100};}).sort((a,b)=>Number(a.complete)-Number(b.complete)||Number(b.saved===null)-Number(a.saved===null)||a.g.name.localeCompare(b.g.name));
}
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
function axis44Income(s,accounts,from,to){
 return derived341(s,['axis44Income',accounts.map(a=>[a.id,!!a.marketOnly]).sort(),from,to],()=>computeAxis44Income(s,accounts,from,to));
}
function incomeRecords182(s,z,today=iso()){
 return derived341(s,['income-records87',v6Owner(z),today],()=>buildIncome87(s,z,today));
}
function computeAxis44Income(s,accounts,from,to){
 const ids=new Set(accounts.map(a=>a.id)),ctx=v102Context(s),byKind={},byAccount={},byMonth={},rows=[];let unattributed=0;
 const marketOnly=accounts.some(a=>a.marketOnly);
 const income=derived341(s,['income-only87'],()=>s.transactions.filter(t=>t.type==='income'));
 for(const t of income){if(t.product40&&marketOnly||t.date<from||t.date>to)continue;const e=v102Effective(s,t,ctx),a=v90Hierarchy(s)?v90Activity(s,t,ctx.loans):null,c=catName(s,t),posted=ids.has(t.account),fallback=a?a.type==='Income'&&a.category==='Investments'&&!a.excluded:['Interest','Dividends','Dividend','Rewards','Investment Rewards'].includes(c);
 if(e?!ids.has(e.earningsSourceAccount):!(posted&&fallback))continue;
 const kind=e?.earningsKind|| (a?v107EarningKind(a.subcategory):({Interest:'interest',Dividend:'dividend',Dividends:'dividend'}[c]))||'unclassified',source=e?.earningsSourceAccount||t.account;
 if(!e)unattributed++;
 const month=t.date.slice(0,7);byKind[kind]=(byKind[kind]||0)+t.amount;byAccount[source]=(byAccount[source]||0)+t.amount;byMonth[month]=(byMonth[month]||0)+t.amount;rows.push({id:t.id,amount:t.amount,date:t.date,kind,source});
 }
 const rounded=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,money(v)]));
 return {total:money(rows.reduce((n,t)=>n+t.amount,0)),count:rows.length,unattributed,byKind:rounded(byKind),byAccount:rounded(byAccount),byMonth:rounded(byMonth),rows};
}
function axis44IncomePanel(...args){return screenModules.income.helpers.axis44IncomePanel.apply(this,args)}

function axis79Items(s,accounts,end=iso(),allCash=false){return axis80Memo(s,['items',end,allCash,accounts.map(a=>a.id).sort()],()=>axis80ItemsCompute(s,accounts,end,allCash));}
function axis80ItemsCompute(s,accounts,end,allCash){const ids=new Set(scope29(s,accounts).map(a=>a.id)),l=axis80Snapshot(s,end).l,by=new Map();for(const h of l.holdings)if(ids.has(h.account)){const x=by.get(h.symbol)||{symbol:h.symbol,name:products40(s).find(p=>p.id===h.symbol)?.name||h.symbol,value:0,basis:0,color:axis101AssetColor(h.symbol)};x.value+=h.value;x.basis+=h.basis;by.set(h.symbol,x);}if(allCash||accounts.length===1&&groups29(s).some(g=>g.a.id===accounts[0].id)){
 const cash=cash33(s,accounts,l.cash);if(cash>0)by.set('Cash',{symbol:'Cash',name:'Available balance',value:cash,basis:cash,color:'var(--positive)'});
 }const total=[...by.values()].reduce((n,h)=>n+Math.max(0,h.value),0);return [...by.values()].map(h=>({...h,value:money(h.value),weight:total?100*Math.max(0,h.value)/total:0})).sort((a,b)=>b.value-a.value||a.symbol.localeCompare(b.symbol));}
function axis79AssetCards(s,accounts,items,end=iso()){if(!items.length)return [];
 return axis80Memo(s,['asset-cards',end,accounts.map(a=>a.id).sort(),items],()=>axis80AssetCardsCompute(s,accounts,items,end));}
function axis80AssetCardsCompute(s,accounts,items,end){const ids=new Set(scope29(s,accounts).map(a=>a.id)),symbols=new Set(items.filter(x=>x.symbol!=='Cash').map(x=>x.symbol)),l=axis80Snapshot(s,end).l,p=v7Cached(s,'axis79-daily-'+end,()=>lendingPerformanceRows(s,performanceData(s,1,end).rows)),daily=new Map(),basis=new Map(),purchases18=new Map(),transferred18=new Set(),realized=new Map(),prices=new Map(),income=new Map(),payouts=payouts57(s,ids,symbols,end),ctx=v102Context(s),add=(m,k,v)=>m.set(k,(m.get(k)||0)+v);
 const units76=new Map();
 for(const h of l.holdings)if(ids.has(h.account)&&symbols.has(h.symbol)){
  add(basis,h.symbol,h.basis);
  if(!isYield40(h.symbol))units76.set(h.symbol,(units76.get(h.symbol)||0n)+quantityAtoms(h.shares));
 }
 // Aggregate the unrounded sale results before rounding once for this scope.
 for(const [key,gain] of Object.entries(l.realizedByPosition)){
  const [account,symbol]=JSON.parse(key);
  if(ids.has(account)&&symbols.has(symbol)&&!productSymbol40(symbol))add(realized,symbol,gain);
 }
 for(const y of p)if(ids.has(y.account)&&symbols.has(y.symbol)){const rs=daily.get(y.symbol)||[];rs.push(y);daily.set(y.symbol,rs);}
 for(const t of axis20Ordered(s)){if(t.date>end)break;if(symbols.has(t.symbol)&&['buy','sell','price'].includes(t.type)&&t.price>0){if(!prices.has(t.symbol))prices.set(t.symbol,new Map());prices.get(t.symbol).set(t.date,{date:t.date,observed:axis13Observation(t),price:t.price});}if(symbols.has(t.symbol)){if(t.type==='buy'&&ids.has(t.account))add(purchases18,t.symbol,t.amount+(t.fee||0));if(t.type==='asset_transfer'&&ids.has(t.account)!==ids.has(t.to))transferred18.add(t.symbol)}if(t.type!=='income')continue;const e=v102Effective(s,t,ctx);if(!e||!ids.has(e.earningsSourceAccount))continue;const explicit=String(t.earningsSourceAsset||'').toUpperCase(),m=/^IBKR paid cash dividend \| ([A-Z0-9.\-]+)$/.exec(t.note||'')||/\bDIV:([A-Z0-9.\-]+)\(/.exec(t.note||''),sym=explicit||String(m?.[1]||'').toUpperCase();if(t.date>=end.slice(0,4)+'-01-01'&&symbols.has(sym)&&['dividend','staking','lending','interest'].includes(e.earningsKind)){const x=income.get(sym)||{};x[e.earningsKind]=money((x[e.earningsKind]||0)+t.amount);income.set(sym,x);}}
 return items.map(x=>{if(x.symbol==='Cash')return {...x,isCash:true,end};const list=[...(prices.get(x.symbol)?.values()||[])],last=list.at(-1),rs=daily.get(x.symbol)||[],age=last?Math.round((Date.parse(end)-Date.parse(last.observed))/86400000):null,cost=basis.get(x.symbol)??x.basis??0,real=money(realized.get(x.symbol)||0),unreal=money(x.value-cost),result=assetResult57(real,unreal,payouts.get(x.symbol));return {...x,end,shares:units76.has(x.symbol)?atomQuantity(units76.get(x.symbol)):null,basis:cost,...result,lifetimeRate:!transferred18.has(x.symbol)&&purchases18.get(x.symbol)>0?100*result.total/purchases18.get(x.symbol):null,price:last?.price,age,quote:last?.observed,prior:list.findLast(p=>p.observed<last?.observed),previousQuote:rs.find(y=>y.openingQuote)?.openingQuote,day:rs.length&&last&&age===0&&!rs.some(y=>y.stale||y.openingStale)?money(rs.reduce((n,y)=>n+(y.values.at(-1)||0)-y.income,0)):null,carried:age>0||rs.some(y=>y.stale||y.openingStale),spark:list.filter(q=>q.observed>=dayShift(end,-30)).filter((q,i,v)=>i===v.length-1||q.observed!==v[i+1].observed),income:income.get(x.symbol)||{}};});}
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
function axis60BudgetPace(s,z,x,b,today=iso()){
 if(b.month!==today.slice(0,7)||b.multiplier!==1||!(x.limit>0))return null;
 const days=Number(today.slice(-2)),total=Number(new Date(Date.UTC(+today.slice(0,4),+today.slice(5,7),0)).toISOString().slice(8,10)),last=dayShift(b.from,-1),first=dayShift(last.slice(0,7)+'-01',-1).slice(0,7)+'-01',priorFirst=dayShift(first,-1).slice(0,7)+'-01',records=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date<=last),earliest=records.reduce((d,t)=>t.date<d?t.date:d,today),history=earliest<=priorFirst?breakdown(s,records.filter(t=>t.date>=priorFirst)).spent[x.name]/3:null;
 const projected=pace18(s,b,x.name,x.value,days,total),remaining=money(x.limit-x.value);
 return {days,total,projected,remaining,perDay:total>days?money(Math.max(0,remaining)/(total-days)):null,history:Number.isFinite(history)?money(history):earliest<=priorFirst?0:null};
}
function axis60BudgetDetail(s,z,x,b){const q=axis60BudgetPace(s,z,x,b);if(!q)return null;return $('div',{className:'v7-note'},$('small',null,'Spending pace · current month'),v7Line('Month elapsed',pct(100*q.days/q.total)),q.perDay!==null&&v7Line('Per day after today',usd(q.perDay)),v7Line('Projected month-end spending',usd(q.projected)),q.projected>x.limit&&$('b',{className:'negative'},'Projected over limit '+usd(q.projected-x.limit)),q.history!==null&&v7Line('Previous 3 complete months · average',usd(q.history)),$('small',{className:'fine'},'Fixed essentials count once. Remaining net spending follows daily pace. Irregular bills and refunds can change the result.'));}
function axis60Attribution(app,r){const s=app.state.data,ids=new Set(scope29(s,r.accounts).map(a=>a.id)),days=Math.round((Date.parse(r.to)-Date.parse(r.from))/86400000)+1,p=v7Cached(s,JSON.stringify(['axis60-attribution',r.from,r.to,[...ids]]),()=>{const raw=performanceData(s,days,r.to),m=new Map();for(const x of lendingPerformanceRows(s,raw.rows)){if(!ids.has(x.account))continue;const a=m.get(x.symbol)||{name:x.symbol===lendingSymbol?'USDC Lending':x.symbol,value:0,income:0};a.value+=x.values.at(-1)-x.income;a.income+=x.income;m.set(x.symbol,a);}return [...m.values()].map(a=>({...a,value:money(a.value),income:money(a.income)})).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value));}),total=money(p.reduce((n,x)=>n+x.value,0)),sel=app.state.axis60AttributionSymbol,selected=p.find(x=>x.name===sel),visible=p.filter(x=>Math.abs(x.value)>.005);
 return card('Asset return contribution',r.from+' → '+r.to+' · trading P/L, excluding distributions',v7Line('Attributed trading gain / loss',v6Sign(total)),!r.invalid&&v7Line('Other account return components',v6Sign(money(r.profit-total))),$('small',{className:'fine'},'Cash earnings, distributions, fees, timing and valuation differences are included in other account return components; not an additional gain. Includes sold positions.'),selected&&v7Line(selected.name,v6Sign(selected.value)),visible.length?$('div',{className:'stack'},...visible.slice(0,8).map(x=>$('button',{type:'button',key:x.name,className:'v6-row','aria-pressed':sel===x.name,onClick:()=>app.setState({axis60AttributionSymbol:sel===x.name?'':x.name})},$('span',{className:'v6-row-main'},$('b',null,x.name),$('div',{className:'bar-track'},$('div',{className:'bar-fill',style:{background:x.value>=0?'var(--positive)':'var(--danger)',width:100*Math.abs(x.value)/(Math.abs(visible[0].value)||1)+'%'}}))),$('b',{className:x.value>=0?'positive':'negative'},v6Sign(x.value)))),visible.length>8&&fold('Other assets',...visible.slice(8).map(x=>v7Line(x.name,v6Sign(x.value))))):$('p',{className:'fine'},'No recorded trading gain or loss in this period.'),$('small',{className:'fine'},'Uses saved prices, which may be incomplete or carried forward.'));}
function axis60Rebalance(q,amount){if(!q.validTargets||!Number.isFinite(amount)||amount<0||amount>1e9)return null;const deficit=q.drift.map(x=>({...x,need:Math.max(0,(q.invested+amount)*x.target/100-x.value)})),sum=deficit.reduce((n,x)=>n+x.need,0);let left=money(amount);const positive=deficit.filter(x=>x.need>0).sort((a,b)=>b.need-a.need);return positive.map((x,i)=>{const add=i===positive.length-1?left:Math.min(left,money(amount*x.need/sum));left=money(left-add);return {...x,add,after:100*(x.value+add)/(q.invested+amount)};});}

function axis60Overlap(a,b){const parse=t=>{const m=new Map();for(const line of t.trim().split(/\r?\n/)){if(!line.trim())continue;const parts=line.trim().split(/[,;\t]+/),k=parts[0].trim().toUpperCase(),v=Number((parts[1]||'').replace('%',''));if(parts.length!==2||!k||!Number.isFinite(v)||v<=0||v>100||m.has(k))throw Error('Use one unique security identifier and positive weight percentage per line.');m.set(k,v);}const sum=[...m.values()].reduce((n,v)=>n+v,0);if(sum>100.1)throw Error('Holdings weights exceed 100%.');return {m,sum};};const x=parse(a),y=parse(b);return {a:x.sum,b:y.sum,rows:[...x.m].filter(([k])=>y.m.has(k)).map(([symbol,v])=>({symbol,value:Math.min(v,y.m.get(symbol))})).sort((a,b)=>b.value-a.value)};}
function axis60OverlapPanel(...args){return screenModules.performance.helpers.axis60OverlapPanel.apply(this,args)}

 // scenario assumptions are view state only; confirmed schedule values remain untouched.
 function axis91ForecastScenario(p,adjustment,buffer){
  if(!Number.isFinite(adjustment)||Math.abs(adjustment)>1e7||!Number.isFinite(buffer)||buffer<0||buffer>1e7||!p.points.length)return null;
  const points=axis24CashScenario(p.points,adjustment),low=points.reduce((a,x)=>x.value<a.value?x:a,points[0]),first=points.find(x=>x.value<0),breach=points.find(x=>x.value<buffer);
  return {points,end:points.at(-1).value,low:low.value,lowDate:low.date,firstShortfall:first?.date||null,firstBufferBreach:breach?.date||null,headroom:money(Math.max(0,low.value-buffer)),buffer,adjustment};
 }
 function forecastHistory35(s,p){
  const ids=new Set();
  for(const a of p.eligible){
   if(p.account&&p.account!==a.id)continue;
   ids.add(a.id);
   if(a.brokerage34)ids.add(a.brokerage34);
  }
  const asOf=p.points[0].date;
  return derived341(s,['cash-history',asOf,[...ids].sort()],()=>{
   const start=axis111MonthShift(asOf.slice(0,7),-3)+'-01',end=dayShift(asOf.slice(0,7)+'-01',-1);
   const rows=s.transactions.filter(t=>ids.has(t.account)&&t.type!=='price'&&t.date<=end);
   return rows.some(t=>t.date<=start)?money(breakdown(s,rows.filter(t=>t.date>=start)).expense/3):null;
  });
 }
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
function axis63MissingRows(s){if(!v90Hierarchy(s))return [];const ids=loanIds(s);return s.transactions.filter(t=>{if(t.type==='price')return false;const a=v90Activity(s,t,ids);return axis65MissingClassification(s,t,a);});}
function axis63CategoryChange(s,type,name,sub,action){
 const m=s.classificationMetadata,h=v90Hierarchy(s),kind=type==='Income'?'income':'expense',c=String(name||'').trim(),u=String(sub||'').trim();
 if(!h||!['Income','Expense'].includes(type)||!c||c.length>100||[axis63Missing,'__proto__','constructor','prototype'].includes(c)||isRecovery(c)||nonOperating.has(c))throw Error('Choose a valid income or expense category name.');
 const hh={...h,[type]:{...h[type]}},legacy={...m.category_hierarchy,[kind]:{...m.category_hierarchy[kind]}},registry=[...(s.categories||[])],other={...hh['Other Movement']};
 let next={...s,classificationMetadata:{...m,activity_hierarchy:hh,category_hierarchy:legacy}},tx=s.transactions,records=m.records||[];
 if(action==='create'){
  if(!u||u===axis65MissingSub||u.length>100||Object.keys(h[type]).some(x=>x.toLowerCase()===c.toLowerCase())||registry.some(x=>x.name.toLowerCase()===c.toLowerCase())||Object.keys(h[type==='Income'?'Expense':'Income']).some(x=>x.toLowerCase()===c.toLowerCase()))throw Error('Enter a new unique category and its first subcategory.');
  hh[type][c]=[u];legacy[kind][c]=[u];const color=axis50Color(s,kind,c);next.categories=[...registry,{name:c,kind,color},...(type==='Expense'?[{name:refundPrefix+c,kind:'income',color}]:[])];
  if(type==='Expense'){other.Reimbursements=[...new Set([...(other.Reimbursements||[]),c])];hh['Other Movement']=other;}
 }else if(action==='subcategory'){
  if(!Object.hasOwn(h[type],c)||!u||u===axis65MissingSub||u.length>100||h[type][c].some(x=>x.toLowerCase()===u.toLowerCase()))throw Error('Enter a unique subcategory name.');hh[type][c]=[...h[type][c],u];legacy[kind][c]=hh[type][c].slice();
 }else if(action==='delete-subcategory'){
  return axis65DeleteSubcategory(s,type,c,u);
 }else if(action==='delete'){
  if(!Object.hasOwn(h[type],c)||(type==='Income'&&c==='Investments'))throw Error('This category is protected or unavailable.');
  delete hh[type][c];delete legacy[kind][c];if(type==='Expense'){other.Reimbursements=(other.Reimbursements||[]).filter(x=>x!==c);hh['Other Movement']=other;}
  const affected=new Map(),ids=loanIds(s);for(const t of tx){if(t.type==='price')continue;const a=v90Activity(s,t,ids);if(a.type===type&&a.category===c)affected.set(t.id,{a,category:axis63Missing,sub:''});else if(type==='Expense'&&a.category==='Reimbursements'&&a.subcategory===c)affected.set(t.id,{a,category:'Reimbursements',sub:axis63Missing});}
  const recordMap=new Map(records.map(x=>[x.transaction_id,x])),stamp=new Date().toISOString();
  next.transactions=tx.map(t=>{const q=affected.get(t.id);return q?{...t,category:q.category==='Reimbursements'&&t.type==='income'?refundPrefix+axis63Missing:axis63Missing}:t;});
  const replacement=new Map();for(const t of next.transactions){const q=affected.get(t.id);if(!q)continue;const prev=recordMap.get(t.id)||{},history={activity_type:q.a.type,activity_category:q.a.category,activity_subcategory:q.a.subcategory,category:prev.category,subcategory:prev.subcategory,changed_at:stamp};replacement.set(t.id,{...prev,transaction_id:t.id,date:t.date,source_account:s.accounts.find(a=>a.id===t.account)?.name||'',account_owner:v107Owner(s,t),category:t.category,subcategory:'',activity_type:q.a.type,activity_category:q.category,activity_subcategory:q.sub,...(q.category==='Reimbursements'?{reimbursed_expense_subcategory:''}:{}),local_classification_history:[history]});}
  next.classificationMetadata={...next.classificationMetadata,records:[...records.map(x=>replacement.get(x.transaction_id)||x),...[...replacement].filter(([k])=>!recordMap.has(k)).map(([,x])=>x)]};
  next.categories=registry.filter(x=>x.name!==c&&!(type==='Expense'&&x.name===refundPrefix+c));next.budgets=type==='Expense'?s.budgets.filter(x=>x.category!==c):s.budgets;next.rules=(s.rules||[]).filter(x=>x.category!==c&&x.category!==refundPrefix+c);delete next.lastImport;
 }else throw Error('Unknown category operation.');
 validate(next);return next;
}

// A path is always within one accounting type. An empty parent means top level.
const editable56=(type,c)=>['Expense','Income'].includes(type)&&!(type==='Income'&&c==='Investments');
const label56=x=>x.category+(x.sub?' / '+x.sub:'');
function checkName56(value){
 const name=String(value??'').trim();
 if(!name||name.length>100||/[\x00-\x1f]/.test(name)||[axis63Missing,axis65MissingSub,'prototype',...Object.getOwnPropertyNames(Object.prototype)].some(n=>n.toLowerCase()===name.toLowerCase()))throw Error('Choose a different name of 1–100 characters.');
 return name;
}
function categoryPlan56(s,{type,category,sub='',parent='',name,first='General'}){
 const h=v90Hierarchy(s),group=h?.[type],kind=type?.toLowerCase();
 if(!editable56(type,category)||!group||!Object.hasOwn(group,category)||sub&&!group[category].includes(sub))throw Error('This classification is protected or no longer available.');
 if(parent&&(!Object.hasOwn(group,parent)||!editable56(type,parent)||!sub&&parent===category))throw Error('Select a different parent in the same group.');
 name=checkName56(name);
 const same=x=>x.toLowerCase()===name.toLowerCase(),demote=!sub&&!!parent,promote=!!sub&&!parent;
 if(parent){
  if(group[parent].some(x=>!(parent===category&&x===sub)&&same(x)))throw Error('This parent already has a subcategory with that name.');
 }else{
  const taken=Object.keys(group).filter(c=>sub||c!==category).concat(Object.keys(h[type==='Income'?'Expense':'Income']),Object.keys(h['Other Movement']||{}),[...nonOperating],'Investments','Reimbursements','Loans');
  if(taken.some(same)||isRecovery(name)||name.toLowerCase().startsWith(refundPrefix.toLowerCase())||v89IsLoan({category:name},new Set())||/^(currency conversion|closed investment (purchases|proceeds)|reconciliation adjustment|account verification|external deposits of own money|internal transfer clearing|rent payment clearing)$/i.test(name))throw Error('Choose a unique category name outside protected financial operations.');
  if(type==='Expense'&&(refundPrefix+name).length>100)throw Error('Use up to '+(100-refundPrefix.length)+' characters for an expense category.');
  const names=new Set([name,...(type==='Expense'?[refundPrefix+name]:[])].map(x=>x.toLowerCase()));
  if((s.categories||[]).some(c=>!(!sub&&(c.name===category&&c.kind===kind||type==='Expense'&&c.name===refundPrefix+category))&&names.has(c.name.toLowerCase()))||type==='Expense'&&s.budgets.some(b=>(sub||b.category!==category)&&same(b.category)))throw Error('A registered category or budget already uses that name.');
 }
 const target=parent||name,detail=parent?name:promote?checkName56(first):'';
 if(name===(sub||category)&&parent===(sub?category:''))throw Error('Change the name or parent group before reviewing.');
 const updated={...group};
 let replacement='';
 if(sub){
  if(parent===category)updated[category]=group[category].map(u=>u===sub?name:u);
  else{
   updated[category]=group[category].filter(u=>u!==sub);
   if(!updated[category].length){
    replacement=sub.toLowerCase()==='general'?'Other':'General';
    updated[category]=[replacement];
   }
   if(promote)updated[target]=[detail];
   else updated[target]=[...group[target],detail];
  }
 }else if(demote){
  delete updated[category];
  updated[target]=[...group[target],detail];
 }else{
  return finishPlan(Object.fromEntries(Object.entries(group).map(([c,list])=>[c===category?target:c,list])));
 }
 return finishPlan(updated);
 function finishPlan(groups){
  return {type,kind,category,sub,target,detail,demote,promote,replacement,groups,
   to:label56({category:target,sub:detail})};
 }
}
// Translate an exact path. For a parent rename, keep each original detail.
function path56(p,category,sub){
 if(category!==p.category||p.sub&&p.sub!==sub)return null;
 return {category:p.target,sub:p.detail||sub};
}
function updateHierarchy56(s,p){
 const m=s.classificationMetadata,h=m.activity_hierarchy,hh={...h,[p.type]:p.groups};
 const next={...m,activity_hierarchy:hh,category_hierarchy:{...m.category_hierarchy,[p.kind]:p.groups}};
 if(p.type==='Expense'){
  const other=h['Other Movement'],choices=other.Reimbursements||[];
  hh['Other Movement']={...other,Reimbursements:[...new Set([...choices.map(c=>!p.sub&&c===p.category?p.target:c),p.target])]};
  if(Array.isArray(m.expense_categories)&&m.expense_categories.every(x=>typeof x==='string'))next.expense_categories=Object.keys(p.groups);
  const travel=m.travelPath56||{category:'Travel',sub:''},moved=path56(p,travel.category,travel.sub);
  if(moved)next.travelPath56=moved;
 }
 return next;
}
function updateReferences56(s,next,p,summary){
 const expense=p.type==='Expense',registry=s.categories||[],fromRefund=refundPrefix+p.category,toRefund=refundPrefix+p.target;
 const renamed=(kind,name)=>!p.sub&&kind===p.kind&&name===p.category?p.target:!p.sub&&expense&&kind==='income'&&name===fromRefund?toRefund:name;
 const cats=[];
 for(const c of registry){
  const name=renamed(c.kind,c.name);
  if(p.demote&&name!==c.name)continue;
  const mergedInto=renamed(c.kind,c.mergedInto);
  cats.push(name===c.name&&mergedInto===c.mergedInto?c:{...c,name,...(mergedInto?{mergedInto}:{})});
 }
 // Starter households can have a hierarchy without a separate color registry.
 if(!p.sub||p.promote){
  const color=cats.find(x=>x.name===p.target)?.color||axis50Color(s,p.kind,p.promote?p.target:p.category);
  if(!cats.some(x=>x.name===p.target))cats.push({name:p.target,kind:p.kind,color});
  if(expense&&!cats.some(x=>x.name===toRefund))cats.push({name:toRefund,kind:'income',color});
  next.categories=cats;
 }
 if(expense){
  const source=s.budgets.find(x=>x.category===p.category),dest=s.budgets.find(x=>x.category===p.target);
  if(source&&!p.sub){
   const limit=money(source.limit+(dest?.limit||0));
   next.budgets=s.budgets.filter(x=>x!==dest).map(x=>x===source?{...source,...dest,category:p.target,limit}:x);
   summary.push('Monthly budget for '+p.target+' will be '+usd(limit)+(dest?' combined.':'.'));
  }else if(p.sub&&p.target!==p.category&&(source||dest))summary.push('Monthly limits stay with their categories. No budget is split off.');
 }
 if(s.rules){
  let n=0;
  next.rules=s.rules.map(r=>{
   const name=renamed(r.kind,r.category);
   if(name===r.category)return r;
   n++;
   return {...r,category:name};
  });
  if(n)summary.push(n+' saved rule'+(n===1?'':'s')+' will follow the new category.');
 }
}
function editCategory56(s,input){
 const p=categoryPlan56(s,input),metadata=updateHierarchy56(s,p),next={...s,classificationMetadata:metadata};
 const summary=[],records=s.classificationMetadata.records||[],idx=v82MetaIndex(s),ids=loanIds(s),patch=new Map();
 if(p.demote){
  const children=v90Hierarchy(s)[p.type][p.category];
  const names=children.slice(0,4).join(', ')+(children.length>4?' and '+(children.length-4)+' more':'');
  summary.push(children.length===1
   ?'Activities in “'+children[0]+'” will move to “'+p.detail+'”. The old subcategory will no longer be listed separately.'
   :'AXIS has two levels. These '+children.length+' subcategories will become “'+p.detail+'” — '+names+'. Move any you want to keep separately first.');
 }
 if(p.replacement)summary.push(p.category+' will keep a new '+p.replacement+' subcategory because the last one is moving.');
 updateReferences56(s,next,p,summary);
 let activities=0,refunds=0;
 const purchases=new Map();
 for(const t of s.transactions){
  if(t.type==='price')continue;
  const a=v90Activity(s,t,ids);
  if(a.type===p.type&&a.category===p.category){
   const path=path56(p,a.category,a.subcategory);
   if(path)purchases.set(t.id,path);
  }
 }
 next.transactions=s.transactions.map(t=>{
  if(t.type==='price')return t;
  const r=idx.get(t.id),a=v90Activity(s,t,ids);
  let path=purchases.get(t.id),refund=false;
  if(p.type==='Expense'&&a.type==='Other Movement'&&a.category==='Reimbursements'){
   refund=true;
   const detail=r?.reimbursed_expense_subcategory||r?.subcategory||'';
   path=purchases.get(r?.linked_purchase_id)||path56(p,a.subcategory,detail);
  }
  if(!path)return t;
  if(refund)refunds++;else activities++;
  const category=refund&&t.type==='income'?refundPrefix+path.category:path.category;
  const sub=path.sub||(!refund?axis65MissingSub:'');
  const row={...(!r?{date:t.date,account_owner:v107Owner(s,t),source_account:s.accounts.find(x=>x.id===t.account)?.name||''}:r),
   transaction_id:t.id,category,subcategory:sub,activity_type:a.type,activity_category:refund?'Reimbursements':path.category,
   activity_subcategory:refund?path.category:sub,...(refund?{reimbursed_expense_subcategory:sub}:{})};
  patch.set(t.id,row);
  return category===t.category?t:{...t,category};
 });
 metadata.records=records.map(r=>patch.get(r.transaction_id)||r);
 for(const [id,r] of patch)if(!idx.has(id))metadata.records.push(r);
 delete next.lastImport;
 validate(next);
 const before=breakdown(s,s.transactions),after=breakdown(next,next.transactions);
 if(['income','expense','reimbursements','nonOperatingIn','nonOperatingOut'].some(k=>before[k]!==after[k]))throw Error('This change would alter financial totals. Check the classifications first.');
 return {next,plan:p,activities,refunds,summary};
}
function travel56(s,a,detail=''){
 const path=s.classificationMetadata?.travelPath56||{category:'Travel'};
 const refund=a.type==='Other Movement'&&a.category==='Reimbursements';
 return (refund||a.type==='Expense')&&path.category===(refund?a.subcategory:a.category)&&(!path.sub||path.sub===(refund?detail:a.subcategory));
}
// The encrypted preference slots are local only. Undo rewrites just the rows
// still matching this edit. Never overwrite a template the user changed later.
function preferences56(p){
 return (slot,row)=>{
  const template=slot==='templates',path=row.filters?.activityChartPath;
  if(!template&&!p.sub&&path?.[1]===p.category&&(!path[0]||path[0]===p.type)){
   row={...row,filters:{...row.filters,activityChartPath:[path[0],p.target]}};
  }
  const x=template?row:row.filters;
  const category=template?x.category:x.activityCategory,sub=template?x.subcategory:x.activitySubcategory;
  if(category==='Reimbursements'&&p.type==='Expense'&&!p.sub&&sub===p.category){
   return template?{...row,subcategory:p.target}:{...row,filters:{...x,activitySubcategory:p.target}};
  }
  const type=template?x.type:x.activityBudgetNet||x.activityExpenseNet?'Expense':x.activityIncomeDetail?'Income':x.activityQuick||x.activityType;
  if(type&&type.toLowerCase()!==p.kind||x.activityGroupKind)return row;
  const dest=path56(p,category,sub);
  if(!dest)return row;
  return template?{...row,category:dest.category,subcategory:dest.sub}:{...row,filters:{...x,activityCategory:dest.category,activitySubcategory:dest.sub||''}};
 };
}
function capturePrefs56(change){
 const reverse=new Map();
 return {
  apply:(slot,row)=>{
   const after=change(slot,row);
   if(after!==row)reverse.set(JSON.stringify([slot,after]),row);
   return after;
  },
  undo:(slot,row)=>reverse.get(JSON.stringify([slot,row]))||row
 };
}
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



function axis65MissingClassification(s,t,a=v90Activity(s,t)){return (!v90Valid(s,a)&&(!a.excluded||a.category===axis63Missing||[axis63Missing,axis65MissingSub].includes(a.subcategory)))||v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory===axis65MissingSub;}
function axis65CanDeleteSub(type,c,subs,u){return ['Income','Expense'].includes(type)&&!(type==='Income'&&c==='Investments')&&subs.length>1&&subs.includes(u);}
function axis65SubcategoryAffected(s,type,c,u){const ids=loanIds(s),meta=v82MetaIndex(s);return s.transactions.filter(t=>{if(t.type==='price')return false;const a=v90Activity(s,t,ids);return a.type===type&&a.category===c&&a.subcategory===u||type==='Expense'&&a.category==='Reimbursements'&&a.subcategory===c&&meta.get(t.id)?.reimbursed_expense_subcategory===u;});}
function axis65DeleteSubcategory(s,type,c,u){const h=v90Hierarchy(s),m=s.classificationMetadata,subs=h?.[type]?.[c]||[];if(!axis65CanDeleteSub(type,c,subs,u))throw Error('Keep at least one subcategory. Core accounting classifications are protected.');const kind=type==='Income'?'income':'expense',remaining=subs.filter(x=>x!==u),affected=new Set(axis65SubcategoryAffected(s,type,c,u).map(t=>t.id)),meta=v82MetaIndex(s),tx=new Map(s.transactions.map(t=>[t.id,t])),stamp=new Date().toISOString(),ids=loanIds(s);
 const records=(m.records||[]).map(r=>{if(!affected.has(r.transaction_id))return r;const a=v90Activity(s,tx.get(r.transaction_id),ids),history={activity_type:a.type,activity_category:a.category,activity_subcategory:a.subcategory,category:r.category,subcategory:r.subcategory,reimbursed_expense_subcategory:r.reimbursed_expense_subcategory,changed_at:stamp};return {...r,subcategory:axis65MissingSub,...(a.category==='Reimbursements'?{reimbursed_expense_subcategory:axis65MissingSub}:{activity_subcategory:axis65MissingSub}),local_classification_history:[history]};});
 const next={...s,classificationMetadata:{...m,activity_hierarchy:{...h,[type]:{...h[type],[c]:remaining}},category_hierarchy:{...m.category_hierarchy,[kind]:{...m.category_hierarchy[kind],[c]:remaining}},records}};validate(next);return next;}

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
 function axis87Virtual(s,key){return v92Enabled(s)&&lendingAccounts(s).find(a=>a.id===key);}
 function axis87IsLending(s,t){return !!(t&&v92Enabled(s)&&t.symbol===lendingSymbol&&['buy','sell'].includes(t.type)&&lendingAccounts(s).some(a=>a.parent===t.account));}
 function axis87Route(s,t){if(!axis87IsLending(s,t))return undefined;const r=axis140FindTransaction(s,t.linkedEventId&&t.earningsEventRole==='acquisition'?t.linkedEventId+':funding':axis87RoutePrefix+t.id);return r?.type==='transfer'&&(t.type==='buy'?r.to===t.account:r.account===t.account)?r:undefined;}
 function axis87RouteTrade(s,t){if(t?.earningsEventRole==='funding'&&t.linkedEventId){const pair=axis140FindTransaction(s,t.linkedEventId+':acquisition');return axis87Route(s,pair)?.id===t.id?pair:undefined;}if(!t||t.type!=='transfer'||!t.id.startsWith(axis87RoutePrefix))return undefined;const trade=axis140FindTransaction(s,t.id.slice(axis87RoutePrefix.length));return axis87Route(s,trade)?.id===t.id?trade:undefined;}
 function axis87Draft(s,t){if(!axis87IsLending(s,t))return t;const a=lendingAccounts(s).find(a=>a.parent===t.account),r=axis87Route(s,t),buy=t.type==='buy';return {...t,type:'transfer',account:buy?r?.account||a.parent:a.id,to:buy?a.id:r?.to||a.parent,date:buy?r?.date||t.date:t.date,destinationDate:buy?t.date:r?.destinationDate||t.date,amount:t.amount};}
 function axis87SaveLending(s,f,old,recordId){
  const from=axis87Virtual(s,f.account),to=axis87Virtual(s,f.to),vault=from||to,buy=!!to,other=s.accounts.find(a=>a.id===(buy?f.account:f.to)),date=f.date,receipt=f.destinationDate||date,amount=Number(f.amount),classification={type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'};
  if(!vault||from&&to||!other||other.archived||loanAccount(other)||debt(other.type)||!owned40(accountOwner(other))||!owned40(accountOwner(vault)))throw Error('Choose one lending account and an eligible owned cash account.');
  if(!validPostingDate(date)||!validPostingDate(receipt)||date>iso()||receipt>iso()||receipt<date)throw Error('Use valid posting dates, with receipt on or after withdrawal.');
  if(other.id===vault.parent&&date!==receipt)throw Error('Use the same posting date for a transfer within the Coinbase parent account.');
  if(old&&(!axis87IsLending(s,old)||old.linkedEventId||old.fee))throw Error('This historical movement has fees or linked earnings and requires individual reconciliation.');
  const route=axis87Route(s,old),remove=new Set([old?.id,route?.id].filter(Boolean)),base={...s,transactions:s.transactions.filter(t=>!remove.has(t.id)),classificationMetadata:{...s.classificationMetadata,records:s.classificationMetadata.records.filter(r=>r.transaction_id!==route?.id)}},tradeDate=buy?receipt:date;
  const retained=old&&old.type===(buy?'buy':'sell')&&old.account===vault.parent&&old.date===tradeDate&&old.amount===amount;
  const entered=String(f.vault_shares||'').trim(),shares=entered||(retained?String(old.units):'');
  let next=v92LendingMovement(base,vault,buy?'buy':'sell',amount,shares,tradeDate,recordId);
  const original=next.transactions.find(t=>t.id===recordId),trade={...original,note:String(f.note||'').trim()||original.note};
  // Preserve original vault-share uncertainty when just correcting a destination.
  const provisional=entered?false:retained?!!v82MetaIndex(s).get(old.id)?.provisional_quantity_or_proceeds:true;
  next={...next,transactions:next.transactions.map(t=>t.id===recordId?trade:t),classificationMetadata:{...next.classificationMetadata,records:next.classificationMetadata.records.map(r=>r.transaction_id===recordId?{...r,provisional_quantity_or_proceeds:provisional}:r)}};
  if(other.id!==vault.parent){const cash={id:axis87RoutePrefix+recordId,type:'transfer',account:buy?other.id:vault.parent,to:buy?vault.parent:other.id,date,amount,category:'Internal transfers',note:'Linked lending cash settlement'};if(receipt!==date)cash.destinationDate=receipt;next=v90Record({...next,transactions:[...next.transactions,cash]},cash,classification,null);}
  validate(next);return next;
 }

 // conservative household spending headroom. No changes to ledger or saved plans.
 function householdHealth32(s,asOf){
  return axis80Memo(s,['household-health',asOf],()=>{
   const h=axis121HealthSummary(s,{},asOf);
   return {h,e:axis77EssentialSummary(s,{},h)}
  })
 }
 function axis110CashBase(s,asOf=iso(),horizon=30){
  return axis80Memo(s,['v11-cash-base',asOf,horizon],()=>{
   const z={householdOwner:'',cashflowHorizon:horizon},l=axis80Snapshot(s,asOf).raw,accounts=s.accounts,eligible=axis14Scope(s,z),ids=new Set(eligible.map(a=>a.id)),cardRemaining=new Map(accounts.filter(a=>a.type==='Credit card').map(a=>[a.id,money(Math.max(0,-(l.balances[a.id]||0)))]));
   const {balances,cash,overdrafts:overdraft,cardDebt}=liquidity341(s,z,asOf);
   const {h,e:ess}=householdHealth32(s,asOf),suggestedReserve=h.months.length===3&&ess&&ess.coverage!==null&&ess.coverage>=.999999&&ess.avg>0?money(3*ess.avg):null;
   const goals=(s.goals||[]).length,goalRows=axis43GoalRows(s,asOf),linked=new Map();
   for(const x of goalRows)if(x.a&&x.saved!==null){
    const account=eligible.find(a=>a.id===x.a.id||a.brokerage34===x.a.id);
    if(account)linked.set(account.id,Math.max(linked.get(account.id)||0,Math.min(x.saved,Math.max(0,balances[account.id]||0),Math.max(0,x.g.target))));
   };
   const linkedGoals=money([...linked.values()].reduce((n,v)=>n+v,0));
   if(!window.AxisCashFlow)return {asOf,cash,overdraft,cardDebt,obligations:null,coveredCardPayments:0,scheduled:0,invalid:0,eligible:eligible.length,suggestedReserve,goals,linkedGoals,accountShortfalls:0};
   const p=axis14Projection(s,z,asOf);let obligations=0,coveredCardPayments=0,scheduled=0;
   const recent=overdue27(s,z,asOf),pending=recent.filter(e=>e.status!=='candidate');
   for(const e of [...pending,...p.events]){if(e.delta>=0)continue;let amount=money(-e.delta);scheduled++;if(e.kind==='transfer'&&cardRemaining.has(e.to)){const covered=Math.min(amount,cardRemaining.get(e.to));cardRemaining.set(e.to,money(cardRemaining.get(e.to)-covered));coveredCardPayments=money(coveredCardPayments+covered);amount=money(amount-covered);}obligations=money(obligations+amount);}
   return {asOf,cash,overdraft,cardDebt,obligations,pending,coveredCardPayments,scheduled,invalid:p.invalid.length,eligible:eligible.length,suggestedReserve,goals,linkedGoals,accountShortfalls:p.accountShortfalls.length};
  });
 }
 function axis110Amount(value){if(value===null||value===undefined||String(value).trim()==='')return null;const n=Number(value);return Number.isFinite(n)&&n>=0&&n<=1e10?money(n):null;}
 function axis110Spend(base,reserve,commitments){
  const r=axis110Amount(reserve),g=axis110Amount(commitments),before=base.obligations===null?null:money(base.cash-base.overdraft-base.cardDebt-base.obligations);
  const ready=base.eligible>0&&!base.invalid&&before!==null&&r!==null&&g!==null;
  const headroom=ready?money(before-r-g):null;
  return {reserve:r,commitments:g,before,ready,headroom,available:ready?Math.max(0,headroom):null,shortfall:ready?Math.max(0,-headroom):null};
 }
 function spendingIssue32(b,m){
  if(!b.eligible)return 'Choose a cash account';
  if(b.invalid)return 'Review excluded schedules';
  if(b.accountShortfalls)return b.accountShortfalls===1?'One account may fall below zero':b.accountShortfalls+' accounts may fall below zero';
  if(b.obligations===null)return 'Forecast unavailable';
  if(m.reserve===null)return 'Set emergency reserve';
  if(m.commitments===null)return 'Set savings commitments';
  return ''
 }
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
 function spending24(s,z,asOf=iso()){
  const horizon=[30,60,90].includes(+z.cashflowHorizon)?+z.cashflowHorizon:30;
  const b=axis110CashBase(s,asOf,horizon),r=z.axis110Reserve??b.suggestedReserve??'',g=z.axis110Commitments??(b.goals?'':'0');
  const m=axis110Spend(b,r,g);
  if(b.accountShortfalls)Object.assign(m,{ready:false,available:null,headroom:null,shortfall:null});
  return {b,r,g,m,horizon}
 }
 function axis110SpendCard(...args){return screenModules.dashboard.helpers.axis110SpendCard.apply(this,args)}
 function axis110Wealth(a){
  const parts=new Map(a.parts),savings=parts.get('Savings excluding investment income, support and explicit financial fees'),income=parts.get('Recorded investment income'),valuation=parts.get('Trading & valuation change (trade fees included)');
  if(![savings,income,valuation,a.change].every(Number.isFinite))return null;
  const returns=money(income+valuation),created=money(savings+returns),other=money(a.change-created),share=created>0&&savings>=0&&returns>=0?savings/created*100:null;
  return {savings,income,valuation,returns,created,other,share};
 }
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
 function axis120CashAccount(a){return !!a&&!a.archived&&!a.closed&&!loanAccount(a)&&['Cash','Checking','Savings','HYSA','Digital wallet','Credit card','CD'].includes(a.type);}
 function axis120Related(s,t){const m=v82MetaIndex(s),r=m.get(t.id);return !!(t.linkedEventId||t.earningsSourceAccount||t.earningsKind||t.earningsSourceAsset||r?.linked_purchase_id||r?.v7_0_bookkeeping_allocation||(s.classificationMetadata?.records||[]).some(x=>x.linked_purchase_id===t.id));}
 function axis120Ordinary(s,t){const a=v90Activity(s,t);return ['income','expense'].includes(t.type)&&!axis120Related(s,t)&&!a.excluded&&a.type===(t.type==='expense'?'Expense':'Income')&&!(a.type==='Income'&&a.category==='Investments')&&axis120CashAccount(s.accounts.find(x=>x.id===t.account));}
 function axis120SplitGroup(s,t){return v82MetaIndex(s).get(t.id)?.split_from_transaction_id||((s.classificationMetadata?.records||[]).some(r=>r.split_from_transaction_id===t.id)?t.id:'');}
 function axis120Split(s,original,parts,makeId=id){
  const t=s.transactions.find(x=>x.id===original.id),meta=v82MetaIndex(s).get(original.id);
  if(!t||fingerprint(t)!==fingerprint(original)||!axis120Ordinary(s,t)||t.type!=='expense'||axis120SplitGroup(s,t)||String(meta?.reimbursable||'').trim()&&!/^(no|false|0|n\/a)$/i.test(String(meta.reimbursable).trim()))throw Error('Split only an unlinked ordinary expense that has not already been split or marked reimbursable.');
  if(!Array.isArray(parts)||parts.length<2||parts.length>8||parts.some(p=>!Number.isFinite(p.amount)||p.amount<=0||money(p.amount)!==p.amount||!v90Valid(s,{type:'Expense',category:p.category,subcategory:p.subcategory}))||parts.reduce((n,p)=>n+Math.round(p.amount*100),0)!==Math.round(t.amount*100))throw Error('Use 2–8 positive cent-exact portions that sum to the original amount, with valid expense classifications.');
  const rows=parts.map((p,i)=>({...t,id:i?makeId():t.id,amount:p.amount,category:p.category}));let next={...s,transactions:s.transactions.flatMap(x=>x.id===t.id?rows:[x])};
  for(let i=0;i<rows.length;i++){const x=rows[i],p=parts[i],a={type:'Expense',category:p.category,subcategory:p.subcategory};next=v90Record(next,x,a,i?null:t);if(i){const m=next.classificationMetadata;next={...next,classificationMetadata:{...m,records:m.records.map(r=>r.transaction_id===x.id?{...r,split_from_transaction_id:t.id,...Object.fromEntries(['beneficiary','frequency','project','location','life_stage','trip_label'].filter(k=>meta?.[k]!==undefined).map(k=>[k,meta[k]]))}:r)}};}}
  delete next.lastImport;validate(next);return next;
 }
 class Axis120SplitEditor extends R.Component{
  constructor(p){super(p);this.state={count:2,amounts:[String(money(p.t.amount/2))]};}
  render(){const {app,s,t}=this.props,{count,amounts}=this.state,a=v90Activity(s,t),rest=money(t.amount-amounts.slice(0,count-1).reduce((n,v)=>n+(Number(v)||0),0));
   return card('Split expense',usd(t.amount)+' · '+t.date,$('form',{onSubmit:async e=>{e.preventDefault();try{const f=Object.fromEntries(new FormData(e.currentTarget)),parts=Array.from({length:count},(_,i)=>({amount:i===count-1?rest:Number(amounts[i]),category:f['part'+i+'_category'],subcategory:f['part'+i+'_subcategory']})),next=axis120Split(s,t,parts);if(app.state.data!==s||app.saving)throw Error('Ledger changed. Review again.');if(!confirm('Save '+count+' expense portions? Total and account balance remain unchanged. Each portion can be edited individually; Undo is available after saving.'))return;await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.setState({splitItem:null});app.notify('Expense split. Undo available.');}catch(e){app.notify(e.message);}}},
   ...Array.from({length:count},(_,i)=>$('div',{className:'v7-note',key:i},$('b',null,'Portion '+(i+1)),i===count-1?v7Line('Remaining amount',usd(rest)):$('label',{className:'field'},$('span',null,'Portion '+(i+1)+' amount ($)'),$('input',{type:'number',inputMode:'decimal',min:.01,max:t.amount,step:.01,required:true,value:amounts[i]||'',onChange:e=>this.setState({amounts:amounts.map((v,j)=>i===j?e.target.value:v)})})), $(V90ClassificationFields,{s,type:'Expense',prefix:'part'+i+'_',category:a.category,subcategory:a.subcategory}))),
   $('div',{className:'page-actions'},button('+ Add portion',()=>this.setState({count:count+1,amounts:[...amounts,'']}),'secondary',{disabled:count>=8}),button('Remove last portion',()=>this.setState({count:count-1,amounts:amounts.slice(0,-1)}),'text',{disabled:count<=2})),v7Line('Total purchase',usd(t.amount)), $('button',{type:'submit',className:'btn primary',disabled:rest<=0||app.saving},'Save split'),button('Cancel',()=>app.setState({splitItem:null}),'text')));
  }
 }
 function axis120Bulk(s,ids,action,a,destination){
  const selected=new Set(ids),rows=s.transactions.filter(t=>selected.has(t.id));if(!rows.length||rows.length!==selected.size||rows.length>500||rows.some(t=>!axis120Ordinary(s,t)||axis120SplitGroup(s,t)))throw Error('Select up to 500 ordinary, unlinked, unsplit cash activities. Edit linked events, transfers and split purchases individually.');
  if(action==='category'&&(!v90Valid(s,a)||a.type==='Income'&&a.category==='Investments'||rows.some(t=>v90Activity(s,t).type!==a.type)))throw Error('Select one activity type and a valid ordinary classification.');
  if(action==='account'&&(!axis120CashAccount(s.accounts.find(x=>x.id===destination))||rows.some(t=>accountOwner(s.accounts.find(x=>x.id===t.account))!==accountOwner(s.accounts.find(x=>x.id===destination)))))throw Error('Bulk moves require an active cash/card account with the same recorded owner.');
  if(!['category','account'].includes(action))throw Error('Unknown bulk action.');
  let next={...s,transactions:s.transactions.map(t=>!selected.has(t.id)?t:action==='category'?{...t,category:a.category}:{...t,account:destination})};for(const t of next.transactions.filter(t=>selected.has(t.id))){const old=s.transactions.find(x=>x.id===t.id);next=v90Record(next,t,action==='category'?a:v90Activity(s,old),old);}
  validate(next);return next;
 }
 function axis120Import(s,account,statement,chosen,makeId=id,asOf=iso()){
  if(!v90Hierarchy(s)||!axis120CashAccount(s.accounts.find(a=>a.id===account)))throw Error('Select an active cash or credit account with a classification hierarchy.');
  if(!Array.isArray(chosen)||!chosen.length||chosen.length>100||new Set(chosen.map(x=>x.rowId)).size!==chosen.length)throw Error('Select 1–100 distinct statement rows.');
  const review=window.AxisAutomation.match(statement,axis15StatementLedger(s,account),3),by=new Map(review.rows.map(x=>[x.row.id,x])),seen=new Set(),rows=[];
  for(const choice of chosen){const item=by.get(choice.rowId),r=item?.row,a=choice.classification;if(!r||item.status!=='unmatched'||!validPostingDate(r.date)||r.date>asOf||!r.name.trim()||!v90Valid(s,a))throw Error('Only reviewed unmatched rows with valid classifications can be imported.');
   const type=r.amount<0?'expense':'income',ordinary=a.type===(type==='expense'?'Expense':'Income')&&!(a.type==='Income'&&a.category==='Investments'),refund=a.type==='Other Movement'&&a.category==='Reimbursements'&&type==='income';
   if(!ordinary&&!refund)throw Error('Import ordinary income, expenses or incoming reimbursements only. Record internal transfers and investment movements separately.');
   const key=JSON.stringify([r.date,Math.round(r.amount*100),window.AxisAutomation.norm(r.name)]);if(seen.has(key))throw Error('Identical selected statement rows require individual review.');seen.add(key);
   const t={id:makeId(),date:r.date,account,type,amount:money(Math.abs(r.amount)),note:r.name,category:''};t.category=v90LedgerCategory(s,a,type,t,null);rows.push({t,a});
  }
  let next={...s,transactions:[...s.transactions,...rows.map(x=>x.t)]};for(const {t,a} of rows)next=v90Record(next,t,a,null);delete next.lastImport;validate(next);return next;
 }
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
 function axis120Reimbursements(s,z={},asOf=iso()){
  const meta=v82MetaIndex(s),scope=v6Scope(s,z),rows=axis78ReimbursementRows(s),linked=new Map();for(const r of rows)if(r.kind==='reimbursement'&&r.link&&r.date<=asOf)linked.set(r.link,money((linked.get(r.link)||0)+(r.direction==='income'?r.amount:-r.amount)));
  return s.transactions.filter(t=>t.date<=asOf&&scope.has(t.account)&&t.type==='expense'&&v90Activity(s,t).type==='Expense'&&!v90Activity(s,t).excluded).flatMap(t=>{const marker=String(meta.get(t.id)?.reimbursable||'').trim(),m=/^Expected USD: (\d+(?:\.\d{1,2})?)$/.exec(marker),expected=m?Number(m[1]):/^(yes|true|y|1)$/i.test(marker)?t.amount:null;if(expected===null||expected<=0)return [];const received=linked.get(t.id)||0,remaining=money(expected-received),invalid=expected>t.amount||received<0||received>t.amount;return [{t,expected,received,remaining:Math.max(0,remaining),invalid}];}).sort((a,b)=>Number(b.invalid)-Number(a.invalid)||b.remaining-a.remaining||b.t.date.localeCompare(a.t.date));
 }
 function axis120MarkExpected(s,txId,value){
  const t=s.transactions.find(t=>t.id===txId),a=t&&v90Activity(s,t);if(!t||t.type!=='expense'||a.type!=='Expense'||a.excluded||!v90Valid(s,a)||!Number.isFinite(value)||value<0||value>t.amount||money(value)!==value)throw Error('Choose an ordinary expense and an expected amount between zero and the expense total.');
  const next=v107RecordOptions(s,t,a,{reimbursable:value?'Expected USD: '+value.toFixed(2):'No'});validate(next);return next;
 }
 function axis120ReimbursementPanel(...args){return screenModules.advanced.helpers.axis120ReimbursementPanel.apply(this,args)}
 function axis120SubscriptionHistory(s,z={},asOf=iso()){
  const groups=new Map(),from=dayShift(asOf,-365),splitIds=new Set((s.classificationMetadata?.records||[]).filter(r=>r.split_from_transaction_id).flatMap(r=>[r.transaction_id,r.split_from_transaction_id]));
  for(const r of axis15ReviewRows(s,z)){if(r.date<from||r.date>asOf||!r.trusted||r.kind!=='expense'||!r.name.trim()||!/subscription|streaming|software/i.test(r.classification.category+' '+r.classification.subcategory)||splitIds.has(r.id))continue;const k=JSON.stringify([r.account,window.AxisAutomation.norm(r.name),r.classification.category,r.classification.subcategory]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
  return [...groups.values()].flatMap(list=>{list.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));if(list.length<2||new Set(list.map(x=>x.date.slice(0,7))).size!==list.length)return [];const last=list.at(-1),prior=list.at(-2),delta=money(last.amount-prior.amount);return [{name:last.name,account:last.account,rows:list,latest:last.amount,delta,percent:prior.amount>0?100*delta/prior.amount:null}];}).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)||a.name.localeCompare(b.name));
 }
 function axis120SubscriptionPanel(app){const s=app.state.data,z=app.state,rows=v7Cached(s,'v12-subscriptions-'+v6Owner(z),()=>axis120SubscriptionHistory(s,z)),names=new Map(s.accounts.map(a=>[a.id,a.name]));return card('Subscription price history','Recorded charges · last 365 days',...rows.slice(0,30).map(x=>fold(x.name+' · '+usd(x.latest)+' · '+v6Sign(x.delta),$('small',null,(names.get(x.account)||'Account')+' · '+(x.percent===null?'—':x.percent.toFixed(1)+'%')+' vs previous charge'),...x.rows.slice().reverse().map(r=>v7Line(r.date,usd(r.amount))),button('View transactions',()=>app.go('transactions',{...activityDefaults,activityAccount:x.account,activitySearch:x.name,activityYear:'all'}),'text'))),!rows.length&&$('small',null,'No repeated classified subscription charges with distinct months.'),rows.length>30&&$('small',null,'First 30 groups shown.'),$('p',{className:'fine'},'Groups exact normalized descriptions, account and classification; multiple charges in the same month are excluded. Differences may reflect plan changes, taxes or discounts, not a confirmed price increase.'));}
 function axis120ScheduleKey(x){return JSON.stringify([x.id,x.date]);}
 function axis120ScheduleFingerprint(s,x){const t=s.transactions.find(t=>t.id===x.transactionId),r=(s.cashFlowSchedules||[]).find(r=>r.id===x.id);return t&&r?JSON.stringify([r.id,r.kind,r.account,r.to||'',r.amount,r.frequency,r.start,r.end||'',r.paused,r.skip||[],t.id,t.type,t.account,t.to||'',t.date,t.destinationDate||'',t.amount]):null;}
 function axis120MatchChange(s,rows,op,asOf=iso()){
  if(!Array.isArray(rows)||rows.length>5000||rows.some(r=>!r||typeof r.key!=='string'||typeof r.transactionId!=='string'||typeof r.signature!=='string')||new Set(rows.map(r=>r.key)).size!==rows.length)throw Error('Invalid saved payment review.');
  const key=axis120ScheduleKey(op);if(op.checked===false)return rows.filter(r=>r.key!==key);
  const x=axis25ScheduleReview(s,{},asOf).find(x=>axis120ScheduleKey(x)===key&&x.status==='candidate'&&x.transactionId===op.transactionId);if(!x||op.checked!==true)throw Error('Payment candidate changed. Review again.');
  const signature=axis120ScheduleFingerprint(s,x);if(!signature||rows.some(r=>r.key!==key&&r.transactionId===x.transactionId))throw Error('This recorded payment is already confirmed for another occurrence.');
  const next=[...rows.filter(r=>r.key!==key),{key,transactionId:x.transactionId,signature}];if(next.length>5000)throw Error('Payment review storage limit reached.');return next;
 }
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
 function axis140TaxYear(s,year,asOf=iso()){
  if(!Number.isInteger(year)||year<1900||year>Number(asOf.slice(0,4)))throw Error('Select a valid recorded tax year.');
  const from=year+'-01-01',to=year===Number(asOf.slice(0,4))?asOf:year+'-12-31',ctx=v102Context(s),income=[],sales=[],warnings=[],accounts=new Map(s.accounts.map(a=>[a.id,a])),h=v90Hierarchy(s);
  for(const t of s.transactions){if(t.date<from||t.date>to||t.type!=='income')continue;
   const a=h?v90Activity(s,t,ctx.loans):null,c=catName(s,t),eligible=a?a.type==='Income'&&a.category==='Investments'&&!a.excluded:['Interest','Dividend','Dividends','Investment Rewards','Rewards'].includes(c)&&!reviewed(t)&&!isRecovery(c)&&!nonOperating.has(c);
   if(!eligible)continue;
   const e=v102Effective(s,t,ctx),fallback=a?v107EarningKind(a.subcategory):c==='Interest'?'interest':['Dividend','Dividends'].includes(c)?'dividend':'',kind=axis140TaxKinds.some(x=>x[0]===e?.earningsKind)?e.earningsKind:fallback||'other',source=e?.earningsSourceAccount,posted=accounts.get(t.account),src=source&&(ctx.accounts.get(source)||accounts.get(v102Parent(source))),sameOwner=src&&accountOwner(src)===accountOwner(posted),account=sameOwner?v102Parent(source):t.account;
   income.push({id:t.id,date:t.date,account,owner:accountOwner(accounts.get(account)),kind,amount:t.amount,description:t.note,sourceUncertain:!sameOwner||kind==='other'});
  }
  if(s.transactions.some(t=>t.type==='sell'&&t.date>=from&&t.date<=to))axis96Replay(s,[to],null,false,(t,basis,gain)=>{if(t.date<from)return;sales.push({id:t.id,date:t.date,account:t.account,owner:accountOwner(accounts.get(t.account)),symbol:t.symbol,proceeds:t.amount,fees:t.fee,basis,gain,lending:isYield40(t.symbol)});});
  const first=s.transactions.filter(t=>t.type!=='price'&&t.date<=to).reduce((d,t)=>!d||t.date<d?t.date:d,null);
  if(!first||first>from)warnings.push('Recorded history does not establish full-year coverage. Missing statements or opening cost basis may affect the totals.');
  if(year===Number(asOf.slice(0,4)))warnings.push('Current year is partial through '+to+'.');
  return {year,from,to,income,sales,warnings,accounts:[...accounts.values()]};
 }
 function axis140TaxScope(r,owner='',account=''){
  const income=r.income.filter(x=>(!owner||x.owner===owner)&&(!account||x.account===account)),sales=r.sales.filter(x=>(!owner||x.owner===owner)&&(!account||x.account===account)),ordinary=sales.filter(x=>!x.lending),lending=sales.filter(x=>x.lending),sum=(rows,k)=>money(rows.reduce((v,x)=>v+x[k],0)),earnings=Object.fromEntries(axis140TaxKinds.map(([k])=>[k,sum(income.filter(x=>x.kind===k),'amount')]));
  return {income,sales,earnings,total:sum(income,'amount'),proceeds:sum(ordinary,'proceeds'),fees:sum(ordinary,'fees'),basis:sum(ordinary,'basis'),gain:sum(ordinary,'gain'),lendingGain:sum(lending,'gain'),lendingProceeds:sum(lending,'proceeds'),uncertain:income.filter(x=>x.sourceUncertain).length};
 }
 function axis140TaxComparison(value,recorded){if(typeof value!=='string'||!value.trim())return null;const n=Number(value);return /^[-+]?\d+(?:\.\d{1,2})?$/.test(value.trim())&&Number.isFinite(n)&&Math.abs(n)<=1e12?money(recorded-n):null;}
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
function pref18(k,def=''){try{return localStorage.getItem('axis18-'+k)||def}catch{return def}}
function store18(k,v){try{localStorage.setItem('axis18-'+k,v)}catch{}}
const hint18=t=>$('small',{className:'fine'},t),stack18=(...kids)=>$('div',{className:'stack a18'},...kids);
function input18(label,value,set,props={}){return $('label',{className:'field'},$('span',null,label),$('input',{type:'number',min:0,max:1e9,step:0.01,...props,value,onChange:e=>set(e.target.value)}))}
function pick18(label,value,options,set){return $('label',{className:'field'},$('span',null,label),$('select',{'aria-label':label,value,onChange:e=>set(e.target.value)},...options.map(([v,t])=>$('option',{value:v,key:v},t))))}
function lazy18(title,render){return $(Lazy18,{title,render})}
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
function growth18(z,h){
 const label=({ytd:'YTD',all:'All',custom:'Range',365:'1Y'})[z.period]||z.period+'D';
 const start=h?.vals[0],change=h?.vals.length?money(h.vals.at(-1)-start):null;
 const value=change===null?'—':v6Sign(change),rate=start>0&&change!==null?pct(100*change/start):'—';
 return $('div',{className:'growth25','aria-label':label+' net worth growth '+value+' · '+rate},
  $('span',null,label),$('strong',{className:change<0?'negative':change>0?'positive':''},value),$('span',null,rate))
}
// Reserve outstanding card debt once, after scheduled card transfers from this scope.
function unpaidCards23(s,z,p){
 if(p.account)return 0;
 const balances=axis80Snapshot(s,p.points[0].date).raw.balances;
 const due=new Map(s.accounts.filter(a=>a.type==='Credit card'&&v6OwnerMatch(a,z)).map(a=>[a.id,Math.max(0,-(balances[a.id]||0))]));
 for(const e of p.events)if(e.kind==='transfer'&&e.delta<0&&due.has(e.to))due.set(e.to,Math.max(0,due.get(e.to)+e.delta));
 return money([...due.values()].reduce((a,b)=>a+b,0))
}
function safeCash23(p,scenario,cards=0){
 if(!scenario||!p.eligible.length||p.invalid.length||p.accountShortfalls.length)return null;
 const extra=money(-scenario.adjustment*p.horizon/30);
 const left=money(p.start-p.outflow-cards-extra-scenario.buffer);
 return {left,extra,daily:Math.floor(Math.max(0,Math.round(left*100))/p.horizon)/100};
}
function accountOverlap23(holdings,accounts){
 const buckets=new Map(accounts.map(a=>[a.id,{a,total:0,values:new Map()}]));
 for(const h of holdings){
  const b=buckets.get(h.account);
  if(!b||!(h.value>0)||!h.symbol)continue;
  b.total+=h.value;b.values.set(h.symbol,(b.values.get(h.symbol)||0)+h.value);
 }
 const rows=[...buckets.values()].filter(x=>x.total>0),pairs=[];
 for(const [i,a] of rows.entries())for(const b of rows.slice(i+1)){
  const shared=[];
  for(const [symbol,v] of a.values)if(b.values.has(symbol))shared.push({symbol,weight:Math.min(v/a.total,b.values.get(symbol)/b.total)});
  shared.sort((x,y)=>y.weight-x.weight);
  pairs.push({a:a.a,b:b.a,shared,weight:shared.reduce((n,x)=>n+x.weight,0)});
 }
 return pairs.sort((x,y)=>y.weight-x.weight);
}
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
function yield23(earned,exposure,days){
 if(!Number.isInteger(days)||days<30||!(exposure>0)||!Number.isFinite(exposure)||!Number.isFinite(earned)||earned<=-exposure)return null;
 const rate=Math.expm1(365*Math.log1p(earned/exposure));
 return Number.isFinite(rate)?{earned,average:exposure/days,days,rate}:null;
}
function savingsYield23(s,a,today=iso()){
 return axis80Memo(s,['yield23',a.id,today],()=>{
  const end=dayShift(today.slice(0,7)+'-01',-1),month=new Date(today.slice(0,7)+'-01T00:00:00Z');
  month.setUTCMonth(month.getUTCMonth()-3);
  const from=month.toISOString().slice(0,10),dates=[];
  for(let d=from;d<=end;d=dayShift(d,1))dates.push(d);
  const earnings=savings191(s,a,end).series;
  if(!earnings.some(x=>x.date>=from))return null;
  const earned=money(earnings.at(-1).value-(earnings.filter(x=>x.date<from).at(-1)?.value||0));
  // Use prior close so interest credits start compounding on the following day.
  const balances=axis96LedgerSeries(s,dates.map(d=>dayShift(d,-1))).map(x=>x.cash[a.id]);
  // Interest received before any measured principal cannot be attributed to this window.
  const firstFunded=balances.findIndex(x=>x>0);
  if(firstFunded<0||balances.some(x=>!Number.isFinite(x)||x<0)||ledger(s,end).cash[a.id]<0||
    earnings.some(x=>x.date>=from&&x.date<dates[firstFunded]))return null;
  const q=yield23(earned,balances.reduce((sum,x)=>sum+x,0),balances.filter(v=>v>0).length);
  return q&&{...q,from,end}
 })
}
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
function marketSnapshot34(s,z,date,account=''){
 return v7Cached(s,JSON.stringify(['market-snapshot',v6Owner(z),date,account]),()=>
  axis13Snapshots(s,market33(axis13Scope(s,z,account)),[date])[0]);
}
function coverage27(s,z,date,account=''){return marketSnapshot34(s,z,date,account).coverage}
function priceIssues34(s,p){
 const names=[...new Set(p.holdings.filter(h=>v111QuoteInfo(s,h.symbol,p.date).stale).map(h=>h.symbol))];
 return 'Stale or missing market prices · '+names.slice(0,3).join(', ')+(names.length>3?' +'+(names.length-3):'');
}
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
function incomeRange182(rows,z,today=iso()){
 const now=today.slice(0,4),first=rows[0]?.date.slice(0,4)||now;
 const years=Array.from({length:+now- +first+1},(_,i)=>String(+now-i));
 const period=incomeTabs182.some(([k])=>k===z.intelPeriod)?z.intelPeriod:'year';
 const year=years.includes(z.incomeYear182)?z.incomeYear182:now;
 const qNow=Math.ceil(+today.slice(5,7)/3),maxQ=year===now?qNow:4;
 const q=Math.min(maxQ,+z.quarter182||maxQ);
 let from=now+'-01-01',to=today,unit='month',end=today;
 if(period==='month'){
  const month=validPostingDate(z.analysisMonth26+'-01')&&z.analysisMonth26<=today.slice(0,7)?z.analysisMonth26:today.slice(0,7);
  from=month+'-01';end=dayShift(axis111MonthShift(month,1)+'-01',-1);unit='day'
 }
 if(period==='year'){from=year+'-01-01';end=year+'-12-31'}
 if(period==='quarter'){
  from=year+'-'+String(q*3-2).padStart(2,'0')+'-01';
  end=dayShift(axis111MonthShift(from.slice(0,7),3)+'-01',-1)
 }
 if(period==='all'){from=first+'-01-01';unit=first===now?'month':'year'}
 if(end<to)to=end;
 return {period,year,years,q,maxQ,from,to,end,unit}
}
function incomeSeries182(rows,r){
 const {unit,from,to,end}=r,groups=[],size=unit==='year'?4:unit==='month'?7:10;
 const totals=()=>({total:0,parts:{},records:[]}),all=totals();
 const add=(g,x)=>{g.total=money(g.total+x.amount);g.parts[x.kind]=money((g.parts[x.kind]||0)+x.amount);g.records.push(x)};
 for(let key=from.slice(0,size);key<=end.slice(0,size);key=unit==='month'?axis111MonthShift(key,1):unit==='year'?String(+key+1):dayShift(key,1)){
  const label=unit==='year'?key:unit==='day'?fmt181(key):fmt181(key+'-01',{month:'long',year:'numeric'});
  groups.push({...totals(),key,label,future:key>to.slice(0,size)})
 }
 const byKey=new Map(groups.map(g=>[g.key,g]));
 for(const x of rows)if(x.date>=from&&x.date<=to){add(byKey.get(x.date.slice(0,size)),x);add(all,x)}
 return {groups,all}
}
function incomeScope65(s,z,today=iso()){
 const owner=v6Owner(z),source=z.intelSource65||'all';
 const receipts=incomeRecords182(s,z,today);
 const accounts=axis13Scope(s,z),investments=new Set(accounts.map(a=>a.id));
 const byId=new Map();
 for(const a of grouped29(s).filter(a=>v6OwnerMatch(a,z)))for(const component of scope29(s,[a]))byId.set(component.id,a);
 const savings=a=>['Savings','HYSA','CD'].includes(a.type);
 const allowed=a=>source==='savings'?savings(a):source==='investments'?investments.has(a.id):true;
 const recorded=new Set(receipts.map(x=>byId.get(x.sourceId)?.id));
 const options=[...new Set(byId.values())].filter(a=>allowed(a)&&(savings(a)||investments.has(a.id)||recorded.has(a.id)));
 const requested=z.intelIncomeAccount65??axis79ScopeId(accounts,z);
 const account=options.find(a=>a.id===requested);
 const rows=receipts.filter(x=>{
  const a=byId.get(x.sourceId);
  return a&&allowed(a)&&(!account||account.id===a.id);
 });
 return {source,options,account:account?.id||'',rows};
}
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
function chart181(rows,label){
 const all=rows.flatMap(x=>x.values).filter(Number.isFinite);
 if(all.length<2)return sub('More history is needed for a trend.');
 const lo=Math.min(...all),hi=Math.max(...all),y=v=>hi===lo?50:92-84*(v-lo)/(hi-lo);
 return $('svg',{viewBox:'0 0 320 100',role:'img','aria-label':label,className:'curve181'},...([8,50,92].map(v=>$('path',{key:v,d:'M5 '+v+' H315',stroke:'var(--line)',strokeDasharray:'4 3'}))),
 ...rows.map((r,i)=>{const times=r.dates?.map(Date.parse),span=times?.at(-1)-times?.[0],p=r.values.map((v,j)=>[5+310*(span>0?(times[j]-times[0])/span:j/Math.max(1,r.values.length-1)),y(v)]),c=r.color||'var(--accent)';
 return $('g',{key:'series'+i},$('title',null,r.label+' · '+usd(r.values[0])+' → '+usd(r.values.at(-1))),rows.length===1&&$('polygon',{points:'5,100 '+p.map(v=>v.join(',')).join(' ')+' 315,100',fill:c,opacity:.12}),$('polyline',{points:p.map(v=>v.join(',')).join(' '),stroke:c,strokeWidth:2.6,strokeLinejoin:'round',fill:'none'}),$('circle',{cx:p.at(-1)[0],cy:p.at(-1)[1],r:4,fill:c}))}))
}
function top181(app,page,title){
 const z=app.state,info=page==='transactions'?'Activity':page==='investments'?'Investments':page==='budget'?'Budget':page==='cashflow'?'Cash flow':title;
 const count=[z.activityQuick||z.activityType,z.activityCategory,z.activitySubcategory,z.activityAccount,z.activitySearch,z.activityInvestment,z.activityReview,z.activityMin||z.activityMax].filter(Boolean).length;
 return $('header',{className:'top181'},$('h1',null,info),page==='transactions'&&button('Filters'+(count?' · '+count:''),()=>app.setState({activityFiltersOpen:!z.activityFiltersOpen}),'text',{'aria-label':'Filters','aria-expanded':!!z.activityFiltersOpen,'aria-controls':'axis40-activity-filters'}),
 page==='budget'&&['quarter','month'].includes(z.budgetPeriod||'month')&&$('label',{className:'month181'},fmt181((z.selectedMonth||month())+'-01',{month:'long',year:'numeric'}),$('input',{'aria-label':'Budget month',type:'month',max:month(),value:z.selectedMonth||month(),onChange:e=>app.setState({selectedMonth:e.target.value||month()})})),
 page==='investments'&&$('div',{className:'price181'},axis34PriceHeader(app)),
 button(z.panel181?'×':navIcon('more'),()=>app.setState({panel181:!z.panel181}),'text',{'aria-label':'Privacy and owner',title:'Privacy and owner','aria-expanded':!!z.panel181}))
}
function growth181(app,r,q,m){
 const change=money(r.end-r.start),gainC=r.profit<0?'var(--danger)':'var(--positive)',parts=m?.parts||[];
 const trading=parts.filter(([l])=>/trading|Unrealized/.test(l)).reduce((n,x)=>n+x[1],0);
 const other=parts.filter(([l,v])=>!/trading|Unrealized/.test(l)&&Math.abs(v)>.004);
 return deck(hero(big181('Ending portfolio',usd(r.end),(r.invalid?'Incomplete valuations · ':v6Sign(change)+' since ')+fmt181(r.from,{month:'short',day:'numeric',year:'numeric'})),
 !r.invalid&&proportions181([[r.net,'var(--accent)'],[r.profit,gainC]]),pair(dot181('var(--accent)','Net contributions'),v6Sign(r.net)),pair(dot181(gainC,'Investment gains'),r.invalid?'—':v6Sign(r.profit),color181(r.profit)),(r.net<0||r.profit<0)&&sub('Bar lengths compare absolute amounts.'),r.quality.stale>0&&sub('Includes carried prices. Review coverage below.')),
 box('What changed?',pair('Starting portfolio',usd(r.start)),pair('Contributions & inflows',v6Sign(r.contributions)),pair('Withdrawals & outflows',v6Sign(-r.withdrawals)),m?[pair('Market appreciation',v6Sign(trading),color181(trading)),...other.map(([k,v])=>pair(k,v6Sign(v),color181(v)))]:hint18('A required valuation or transfer price is missing.'),pair('Ending portfolio',usd(r.end)),fold('Calculation details',sub('Market appreciation combines realized trading results and changes in unrealized gains, net of trading fees. Inflows and outflows include transfers across the selected accounts.'),...parts.slice(0,2).map(([k,v])=>pair(k,v6Sign(v))))))
}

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
 const displayTabs=!historical&&tabs181('Holdings display',[['cards','Cards'],['table','Compare']],z.intelTable65?'table':'cards',v=>app.setState({intelTable65:v==='table'}));
 const val=items.reduce((a,x)=>a+x.value,0);
 return deck(box(null,$('div',{className:'line181 hold181'},$('h2',null,historical?'Allocation':'Holdings'),$('strong',null,usd(val))),
 rows.length?v110Chart(rows,map,historical?'ALLOCATION':'HOLDINGS'):null,
 cards.length>0&&$('div',{className:'sortrow181'},$('button',{type:'button',onClick:()=>toggle(true),'aria-label':historical?'Sort historical assets':'Sort assets'},'Sort assets by',$('b',null,metrics181[mode])),button(direction==='asc'?'↑':'↓',()=>change(mode,direction==='asc'?'desc':'asc'),'text',{'aria-label':historical?'Reverse historical asset sort':'Reverse portfolio asset sort'}))),
 z[open]&&$(Sort181,{mode,direction,apply:change,close:()=>toggle(false)}),
 !z.intelTable65&&displayTabs,
 !historical&&z.intelTable65?holdingsTable65(cards,chosen,pick,app,rows,displayTabs):$(Axis58Carousel,{key:[historical,end,accounts.map(x=>x.id),mode,direction,cards.map(x=>x.symbol)].join('|'),rows:cards,app,account,selected:chosen?.symbol||'',onSelect,region,historical}),
 chosen&&button('Clear selection',()=>pick(chosen),'text'),info79('Weights and prices',sub((items.some(x=>x.symbol==='Cash')?'Positive cash included. ':'Weights exclude cash. ')+'* Older quote. Daily % compares unit prices. Daily $ excludes flows and earnings.')))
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
function meter181(value,limit,forecast=value,color='var(--accent)'){
 const max=Math.max(1,limit,forecast,value);
 return $('div',{className:'meter181'},$('i',{style:{background:color,width:100*Math.max(0,value)/max+'%'}}),forecast>limit&&$('b',{style:{left:100*limit/max+'%'}}))
}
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
function repeat54(s,t,today=iso()){
 if(!t||t.type==='price'||t.date>today||!v90Hierarchy(s))return null;
 const lookup=k=>s.accounts.find(a=>a.id===k),a=v90Activity(s,t);
 if(a.excluded||!active54(lookup(t.account))||t.to&&!active54(lookup(t.to)))return null;
 const base={date:today,amount:t.amount,note:t.note||'',copied181:t.date};
 if(t.linkedEventId){
  const draft=draft412(s,t.linkedEventId);
  if(!draft)return null;
  const {kind,source,product,receive,amount,note,sourceAsset,targetAsset,buyUnits}=draft;
  return {kind:'earnings106',draft:{kind,source,product,receive,date:today,amount,note:note||'',sourceAsset,targetAsset,buyUnits,shares:'',
   ...(earning67(kind)?{moveTo:draft.moveTo,portion:draft.portion,withheld:draft.withheld,charge:draft.charge,chargePath:draft.chargePath,withholdingPath:draft.withholdingPath}:{})}};
 }
 if(t.type==='income'&&(t.earningsSourceAccount||a.type==='Income'&&a.category==='Investments'&&v107EarningKind(a.subcategory))){
  const kind=t.earningsKind||v107EarningKind(a.subcategory),source=t.earningsSourceAccount||t.account;
  const fields=source412(sources412(s,kind),source,t.product40);
  if(!kind||!fields.source||!fields.product&&kind==='lending')return null;
  return {kind:'earnings106',draft:{...fields,kind,date:today,amount:t.amount,note:t.note||'',receive:'cash',sourceAsset:kind==='lending'?'':t.earningsSourceAsset||''}};
 }
 if(t.product40){
  const p=products40(s).find(k=>k.id===t.product40);
  return p&&t.symbol===p.id&&['buy','sell'].includes(t.type)?{kind:'post40',op:t.type==='buy'?'lend':'withdraw',pid:p.id,draft:base}:null;
 }
 if(!v90Valid(s,a))return null;
 const simple=axis77DuplicateDraft(s,t,today);
 if(simple)return {kind:'transactions',draft:{...simple,copied181:t.date}};
 const x=axis87Draft(s,t),from=lookup(x.account),to=lookup(x.to);
 if(x.type==='transfer'&&(builderSavings54(from)||builderSavings54(to))){
  const release=builderSavings54(from),loan=release?from:to,bank=release?to:from;
  if(bank54(bank,true)&&accountOwner(bank)===accountOwner(loan))
   return {kind:'v89Loan',operation:release?'release':'builder',bank:bank.id,loan:loan.id,draft:base};
 }
 if(a.category==='Loans'){
  if(singleRepayment54(s,t)){
   if(balanceAccounts54(s).some(k=>k.id===t.account))
    return {kind:'v89Loan',operation:'balancePayment',loan:t.account,draft:base};
   // An old bank debit has no counterparty. Require an explicit loan selection.
   if(bank54(from,true))return {kind:'v89Loan',operation:'repay',bank:from.id,draft:base};
   return null;
  }
  const operation=loanRoute54[a.subcategory],inbound=['received','borrowed'].includes(operation),loan=inbound?from:to,bank=inbound?to:from;
  if(t.type!=='transfer'||!operation||!loanMatches54(loan,['borrowed','repay'].includes(operation))||!bank54(bank,false))return null;
  return {kind:'v89Loan',operation,loan:loan.id,bank:bank.id,draft:base};
 }
 if(t.symbol===lendingSymbol&&!axis87IsLending(s,t)||loanAccount(from)||loanAccount(to))return null;
 if(!['income','expense','transfer','asset_transfer','buy','sell'].includes(x.type)||v90Operation(s,a,null,x.type)!==x.type)return null;
 const draft={...base,type:x.type,route29:{type:a.type,category:a.category,subcategory:a.subcategory},account:x.account};
 if(x.to)draft.to=x.to;
 if(trade(x.type))Object.assign(draft,{symbol:x.symbol,units:x.units,price:x.price,fee:x.fee});
 if(a.category==='Reimbursements')draft.detail54=v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory||'';
 return {kind:'transactions',draft};
}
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
function pref181(i,fallback){
 const theme=documentSafe181();
 return theme==='light'||!theme?['#5058b4','#327987','#7365af','#43688c','#378077','#65539e','#6a618a'][i%7]:fallback
}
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
function budgetSeries182(s,z,today=iso()){
 return axis80Memo(s,['budget-series',v6Owner(z),today],()=>computeBudgetSeries31(s,z,today))
}
function computeBudgetSeries31(s,z,today){
 const m=today.slice(0,7),b=axis121BudgetSummary(s,z,'month',m,today);
 const days=new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate();
 const grouped=Array.from({length:+today.slice(8)},()=>[]);
 for(const t of b.rows)grouped[+t.date.slice(8)-1].push(t);
 let running=0;
 const points=grouped.map(rows=>{
  if(rows.length){
   const f=breakdown(s,rows);
   running+=b.limits.length?b.limits.reduce((v,x)=>v+(v82Hierarchy(s)?f.spent[x.category]||0:budgetSpending(f.spent,x.category)),0):f.expense
  }
  return money(running)
 });
 points[points.length-1]=b.limits.length?b.tracked:b.spent;
 return {b,days,points}
}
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
function detect67(text,action=''){
 if(/\b(?:tax|withholding|withheld|fee|reversal|reversed|adjustment|sold|buy|sell|bought|unstaking|transfer|payment in lieu|yield projection)\b/i.test(text))return '';
 if(/^(staking|stacking)$/i.test(action))return 'staking';
 if(/\b(?:dividends?|cash div|qualified div|div paid|drip)\b/i.test(text))return 'dividend';
 if(/\b(?:staking|stacking|staked)\s+(?:income|rewards?|payouts?|earnings?)\b|\b(?:rewards? for staking|staking reward|staking payout)\b/i.test(text)||/^(?:staking|stacking)$/i.test(text.trim()))return 'staking';
 return '';
}
function reward67(r,text,asset='',units='',kind=detect67(text)){
 if(!kind||['in','out','refund'].includes(r.kind)||r.kind==='expense'&&!r.unsigned)return r;
 const reinvest=/\b(?:reinvest(?:ed|ment)?|drip)\b/i.test(text);
 return {...r,kind,special:true,assetHint:asset.trim().toUpperCase(),sourceAsset:'',
  receive:reinvest||kind==='staking'&&units?'reinvest':kind==='staking'?'':'cash',buyUnits:units};
}
function rewardOptions67(s,r){
 const accounts=sources412(s,r.kind),row=accounts.find(a=>a.id===r.source);
 return {accounts,assets:assets412(s,row,r.date)};
}
function rewardSuggestion67(s,r){
 const parent=groups29(s).find(g=>g.cash?.id===r.source)?.a.id;
 const draft=parent?{...r,source:parent}:r;
 const {assets}=rewardOptions67(s,draft),words=draft.note.toUpperCase().match(/[A-Z0-9]+(?:[.-][A-Z0-9]+)*/g)||[];
 const candidates=assets.filter(a=>draft.assetHint?a===draft.assetHint:words.includes(a)&&a.length>1&&!['DIV','CASH','PAID','IN','ON','FOR','USD','DRIP'].includes(a));
 return {...draft,sourceAsset:candidates.length===1?candidates[0]:'',suggestion:candidates.length===1?'Matched account asset':'Choose the earning asset'};
}
// Use only paths in this ledger. Avoid guessing between similarly named categories.
function category67(s,r){
 if(!['expense','income'].includes(r.kind)||r.special)return r;
 const paths=Object.entries(options20(s,r.kind)).flatMap(([category,subs])=>
  (subs.length?subs:['']).map(sub=>({category,sub})));
 const pick=(matches,label)=>{
  if(!matches.length||new Set(matches.map(x=>x.category)).size!==1)return null;
  return {...r,category:matches[0].category,sub:matches.length===1?matches[0].sub:'',suggestion:label};
 };
 if(r.categoryHint){
  const match=pick(paths.filter(x=>(norm20(x.category)===norm20(r.categoryHint)||norm20(x.sub)===norm20(r.categoryHint))&&(!r.subHint||norm20(x.sub)===norm20(r.subHint))),'CSV category');
  if(match)return match;
 }
 const note=norm20(r.note),rules=r.kind==='income'?[
  [/\b(payroll|salary|paycheck|direct deposit)\b/,/^(main employment|salary|paycheck|payroll|wages)$/]
 ]:[
  [/\b(grocer(?:y|ies)|supermarket|aldi|trader joe s|whole foods|kroger|safeway)\b/,/\bgroceries\b/],
  [/\b(restaurant|cafe|starbucks|doordash|uber eats|grubhub|chipotle)\b/,/^(dining out|restaurants?|eating out|dining|food delivery)$/],
  [/\b(netflix|spotify|hulu|disney plus)\b/,/\b(streaming|subscriptions)\b/],
  [/\b(gas station|fuel|exxon|chevron)\b/,/^(gas|gasoline|fuel)$/],
  [/\b(rent payment|monthly rent|apartment rent)\b/,/^rent$/],
  [/\b(pharmacy|prescription)\b/,/^(pharmacy|medication|medications|prescriptions)$/],
  [/\b(uber|lyft)\b(?! eats)/,/^(rideshare|ride sharing|taxi|uber lyft)$/]
 ];
 const hints=rules.filter(([pattern])=>pattern.test(note)).map(([,match])=>match);
 const relevant=label=>hints.some(re=>re.test(norm20(label)));
 const exact=label=>norm20(label).length>=4&&(' '+note+' ').includes(' '+norm20(label)+' ');
 const sub=paths.filter(x=>relevant(x.sub)||!hints.length&&exact(x.sub));
 return pick(sub.length?sub:paths.filter(x=>relevant(x.category)||!hints.length&&exact(x.category)),'Suggested from description')||r;
}
const shotKinds20=[['buy','Buy'],['sell','Sell'],['dividend','Dividend'],['staking','Staking reward'],['expense','Expense'],['income','Income'],['refund','Reimbursement'],['out','Transfer out'],['in','Transfer in']];
const norm20=x=>String(x||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function date20(line,ref,stripWeekday=true){
 const m=line.match(/\b(today|yesterday|\d{4}-\d\d-\d\d|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:,?\s+\d{4})?)\b/i);
 if(!m)return null;
 const token=m[0].toLowerCase(),nums=token.match(/\d+/g)||[];
 let date;
 if(!nums.length)date=token==='today'?ref:dayShift(ref,-1);
 else if(token.includes('-'))date=token;
 else{
  const named=!token.includes('/'),month=named?'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(token.slice(0,3))+1:+nums.shift(),day=+nums.shift();
  const end='-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
  const year=nums.length?(nums[0].length===2?'20':'')+nums[0]:Number(ref.slice(0,4))-(end>ref.slice(4)?1:0);
  date=year+end;
 }
 const remainder=line.replace(m[0],'');
 return {date,line:(stripWeekday?remainder.replace(/^(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s*/i,''):remainder).trim()};
}
// Some bank layouts put descriptions and values in separate OCR blocks.
// Join only non-overlapping columns sharing a baseline, retaining the lower confidence.
function lines21(lines){
 if(!lines.every(l=>l.bbox&&l.bbox.y1>l.bbox.y0))return lines;
 const out=[];
 for(const l of [...lines].sort((a,b)=>a.bbox.y0-b.bbox.y0||a.bbox.x0-b.bbox.x0)){
  const prev=out.at(-1),a=prev?.bbox,b=l.bbox;
  if(a&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>=.65*Math.min(a.y1-a.y0,b.y1-b.y0)&&(a.x1<=b.x0||b.x1<=a.x0)){
   prev.text=a.x0<b.x0?prev.text.trim()+' '+l.text.trim():l.text.trim()+' '+prev.text.trim();
   prev.confidence=Math.min(prev.confidence,l.confidence);
   a.x0=Math.min(a.x0,b.x0);a.x1=Math.max(a.x1,b.x1);
  }else out.push({text:l.text,confidence:l.confidence,bbox:{...b}});
 }
 return out;
}
const unposted48=text=>/\b(?:pending|processing|declined|void(?:ed)?|cancell?ed|reversed)\b/i.test(text);
function quantity67(text){
 const m=text.match(/(?:^|\s)\+?(\d+(?:\.\d+)?)\s+(shares?|units?|[A-Z][A-Z0-9.-]{1,11})\b/);
 if(!m||/^(USD|DR|CR|AM|PM|DIVIDEND|STAKING|REWARD|REWARDS)$/.test(m[2])||!(Number(m[1])>0))return null;
 return {units:m[1],asset:/^(shares?|units?)$/i.test(m[2])?'':m[2],token:m[0]};
}
function parse20(lines,ref,source,file){
 const rows=[];let date='',carry='',pending=null,trailing=false,onHold=false;
 for(const l of lines){
  let line=l.text.trim().replace(/[−–—]/g,'-').replace(/\s+/g,' ');
  if(!line)continue;
  if(/^(?:posted|completed)(?: transactions)?$/i.test(line)||/^\w+(?: transactions)?$/i.test(line)&&unposted48(line)){
   onHold=unposted48(line);carry='';pending=null;continue;
  }
  if(/^(?:available credit|(?:daily |remaining |running |previous |new )?balance|account total|total (?:credits|debits)|minimum payment|amount due|credit limit)\b/i.test(line)){carry='';pending=null;continue}
  line=line.replace(/(\d)\s*\.\s*(\d\d)(?!\d)/g,'$1.$2');
  const stamp=date20(line,ref);
  if(stamp){
   date=stamp.date;line=stamp.line;
   if(pending&&(pending.fallback||trailing)&&(!line||/^[+\-]?\s*[\d.]+ (USDC|USD|BTC|ETH|MORPHO|SOL|ATOM)\b/i.test(line))){trailing=true;pending.date=date;pending.fallback=false}
   pending=null;
   if(!line){carry='';if(trailing)date='';continue}
   carry='';
  }
  if(/^(?:available |current |opening |closing |statement |ending |total )?balance\b|^total\b|^transactions?$|^posted$|^activity$|^pending$|^this month$|^account summary/i.test(line))continue;
  const quantity=quantity67(line);
  if(quantity&&quantity.token.trim()===line&&pending&&earning67(pending.kind)){
   pending.buyUnits=quantity.units;pending.assetHint=quantity.asset||pending.assetHint;
   pending.receive='reinvest';pending.raw+=' · '+line;
   pending.confidence=Math.min(pending.confidence,l.confidence);continue;
  }
  const hasReward=detect67(carry+' '+line);
  if(quantity&&(hasReward||/\b(?:sell|sold|buy|bought|reinvest(?:ed|ment)?)\b/i.test(line)&&/\$/.test(line))){
   if(!/\$|\bUSD\b/i.test(line)&&line.replace(quantity.token,' ').match(/\d\.\d\d\b/)===null){
    carry=(carry+' '+line).trim();continue;
   }
   line=line.replace(quantity.token,' ').trim();
  }
  if(/^[+\-]?\s*[\d,.]+\s*(?:USDC|BTC|ETH|MORPHO|SOL|ATOM|shares?)\b/i.test(line))continue;
  // Preserve a warning whenever a character repair changes the parsed number.
  const corrected=line.replace(/(\$\s*[-+]?\s*)([\dOo,]+\.([\dOo]{2}))(?!\w)/g,(_,prefix,value)=>prefix+value.replace(/[oO]/g,'0'));
  const repaired=corrected!==line;
  line=corrected;
  const amounts=[...line.matchAll(/(?:\(\s*)?[+\-]?\s*\$?\s*[+\-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}(?!\d)\s*\)?/g)];
  if(!amounts.length){
   if(line.length>2&&!/^\d{1,2}:\d{2}/.test(line)){
    carry=detect67(carry)&&/^[A-Z][A-Z.-]{1,10}$/.test(line)?carry+' '+line:line;
    pending=null;
   }
   continue;
  }
  const explicit=amounts.filter(m=>m[0].includes('$'));
  // Avoid treating a per-share price as the payout or a balance as a debit.
  const chosen=explicit.find(m=>!/^(?:per |\/)(?:share|unit)\b/i.test(line.slice(m.index+m[0].length).trim())&&!/(?:\bat|@|price)\s*$/i.test(line.slice(0,m.index)))||explicit[0]||amounts[0];
  const raw=chosen[0],amount=raw.replace(/[^\d.]/g,''),suffix=line.slice(chosen.index+raw.length).trim();
  const prefix=line.slice(0,chosen.index).trim();
  const note=carry&&detect67(carry)&&!detect67(prefix)?(carry+' '+prefix).trim():prefix||carry||suffix;
  const plus=raw.includes('+')||/^(?:(?:CR|credit)\b|\+)/i.test(suffix),minus=/[-(]/.test(raw)||/^(?:(?:DR|debit)\b|-)/i.test(suffix);
  const incoming=plus||(!minus&&/payroll|direct deposit|refund|lending withdrawal|reward|interest paid|received|(?:transfer|xfer) from/i.test(note));
  const transfer=/\b(?:transfer|xfer|lent usdc|lending withdrawal|card payment|payment thank you|payment received thank you)\b/i.test(note);
  const kind=transfer?(incoming?'in':'out'):/refund|reimbursement/i.test(note)&&!minus?'refund':incoming?'income':'expense';
  const special=/\b(?:bought|sold|staking|dividends?|reinvestment|reinvest|buy|sell|conversion|morpho|trade)\b/i.test(note);
  pending={id:id(),source,file,date:date||ref,fallback:!date,note,amount,kind,category:'',sub:'',other:'',confidence:l.confidence,onHold:onHold||unposted48(line+' '+note),repaired,ambiguous:repaired||amounts.length>1||plus&&minus||!/[$]/.test(raw),unsigned:!plus&&!minus,special,checked:false};
  if(kind==='expense'&&quantity){pending.tradeAsset=quantity.asset;pending.tradeUnits=quantity.units}
  pending.raw=[carry,l.text].filter(Boolean).join(' · ');
  if(detect67(note)&&!minus){
   const received=quantity||quantity67(carry);
   pending=reward67(pending,note,received?.asset,received?.units);
   if(earning67(pending.kind)&&received)pending.receive='reinvest';
  }
  pending=inferTrade69(pending,note,quantity?.asset||'',quantity?.units||'');
  rows.push(pending);carry='';
 }
 return rows;
}
function options20(s,kind){
 const h=v90Hierarchy(s);
 if(kind==='in'||kind==='out')return {};
 if(kind==='refund')return Object.fromEntries((h?.['Other Movement']?.Reimbursements||[]).map(c=>[c,[]]));
 if(!h)return Object.fromEntries(categoryOptions(s,kind).filter(c=>!isRecovery(c)).map(c=>[c,[]]));
 return h[kind==='expense'?'Expense':'Income']||{};
}
function importAccounts34(s,advanced=false,keep=[]){
 const groups=groups29(s);
 return accounts20(s).flatMap(a=>{
  const g=groups.find(x=>member295(x,a.id));
  if(!g)return [[a.id,a.name]];
  const settlement=(g.cash||g.a).id;
  if(a.id===settlement)return [[a.id,g.a.name+(advanced?' · Cash':'')]];
  if(!advanced&&!keep.includes(a.id))return [];
  return [[a.id,a.id===g.a.id?g.a.name+' · Trading':a.name]];
 });
}
function accounts20(s){
 return displayAccounts(s).filter(a=>!a.archived&&!a.closed&&(axis120CashAccount(a)||a.virtualLending||a.type==='Crypto'||a.type==='Brokerage'));
}
// Scoped to an immutable ledger revision. Never keep OCR input in this index.
function merchant26(text){
 // Strip only explicit reference suffixes. Keep store numbers and account names.
 return norm20(text).replace(/ (?:ref|reference|auth|authorization|trace|confirmation) (?:no |number )?[a-z0-9]{5,}$/,'')
}
// Strip payment processor text and long authorization IDs, preserving store numbers.
function merchant67(text){
 const name=merchant26(text).replace(/^(?:(?:pos|debit card|visa|mastercard|recurring|online|card|checkcard|purchase|tst|sq|paypal) )+/,'')
  .replace(/ (?:[a-z]{0,3}\d{7,}|x{2,}\d{4})$/,'').trim();
 return name.length>=5&&!/^(?:payment|transfer|purchase|deposit|withdrawal|online|debit|credit|refund)$/.test(name)?name:'';
}
function history21(s){
 const rev=axis140ViewRevision(s);
 if(rev?.reviewIndex)return rev.reviewIndex;
 const notes=new Map(),postings=new Map(),merchants=new Map(),stores=new Map();
 function add(map,key,t){if(!map.has(key))map.set(key,[]);map.get(key).push(t)}
 for(const t of s.transactions){
  if(t.type==='price')continue;
  const key=norm20(t.note);
  if(key.length>=3){add(notes,key,t);add(merchants,merchant26(t.note),t);const store=merchant67(t.note);if(store)add(stores,store,t)}
  const x=axis87Draft(s,t);
  add(postings,x.date,x);
  if(x.type==='transfer'&&receiptDate(x)!==x.date)add(postings,receiptDate(x),x);
 }
 const index={notes,postings,merchants,stores};
 if(rev)rev.reviewIndex=index;
 return index;
}
function suggest20(s,r){
 if(trade69(r.kind))return {...r,source:posting331(s,r.source,'investment')};
 if(earning67(r.kind))return rewardSuggestion67(s,r);
 const note=norm20(r.note),index=history21(s),history=index.notes.get(note)||[];
 if(!history.length&&!r.special&&v90Hierarchy(s)&&['expense','income'].includes(r.kind)){
  const choice=axis95DescriptionSuggestion(s,{},r.kind==='income'?'Income':'Expense',r.source,r.note);
  if(choice)return {...r,category:choice.category,sub:choice.subcategory,suggestion:'From '+choice.count+' matching descriptions'};
 }
 const routes=history.filter(t=>t.type==='transfer'&&(t.account===r.source||t.to===r.source));
 if(r.kind==='in'||r.kind==='out'){
  const from=r.kind==='out';
  const ids=new Set(routes.filter(t=>(from?t.account:t.to)===r.source).map(t=>from?t.to:t.account));
  const accounts=accounts20(s).filter(a=>a.id!==r.source);
  const named=accounts.filter(a=>[a.name,a.statementName,...(Array.isArray(a.aliases)?a.aliases:[])].some(label=>{
   const key=norm20(label);return key.length>=4&&(' '+note+' ').includes(' '+key+' ');
  }));
  const other=ids.size===1?accounts.find(a=>ids.has(a.id)&&(!named.length||named.includes(a))):!ids.size&&named.length===1?named[0]:null;
  if(other&&posting331(s,other.id,'all')===other.id)return {...r,other:other.id,suggestion:'Suggested transfer'};
  if(!named.length&&!ids.size&&from){
   const pick=frequent67(s,r.source,[['',accounts.map(a=>({value:a.id,label:a.name}))]],r.date);
   if(pick)return {...r,routeHint:pick};
  }
  return r;
 }
 const categories=options20(s,r.kind),matches=new Map(),recent69=[],loans=loanIds(s);
 const merchant=merchant26(r.note);
 const related=merchant.length>=3?index.merchants.get(merchant)||[]:[];
 const eligible=t=>t.account===r.source&&t.type===(r.kind==='refund'?'income':r.kind)&&!reviewed(t)&&t.date<=iso()&&!t.linkedEventId&&!t.earningsKind;
 const exact=history.some(eligible),reference=related.some(eligible);
 const pool=exact?history:reference?related:index.stores.get(merchant67(r.note))||[];
 let votes=0;
 for(const t of pool){
  if(!eligible(t))continue;
  const a=v90Hierarchy(s)?v90Activity(s,t,loans):{category:t.category,subcategory:''};
  if(a.excluded||v90Hierarchy(s)&&(r.kind==='refund'?a.category!=='Reimbursements':a.type!==(r.kind==='expense'?'Expense':'Income')))continue;
  const category=r.kind==='refund'?a.subcategory:a.category,sub=r.kind==='refund'?'':a.subcategory||'';
  if(Object.hasOwn(categories,category)&&(!categories[category].length||categories[category].includes(sub))){
   matches.set(JSON.stringify([category,sub]),{category,sub});votes++;
   recent69.push({date:t.date,category,sub});
  }
 }
 if(matches.size>1){
  recent69.sort((a,b)=>b.date.localeCompare(a.date));
  const {category,sub}=recent69[0];
  if(exact&&recent69.length>=3&&recent69.slice(0,3).every(x=>x.category===category&&x.sub===sub))
   return {...r,category,sub,suggestion:'Last three matching entries · older categories differ',ambiguous:true,checked:false};
  return {...r,suggestion:'Past categories differ · choose one'};
 }
 if(matches.size===1&&(exact||reference||votes>=2))return {...r,...matches.values().next().value,suggestion:exact?'From history':'Matching merchant · '+votes};
 return category67(s,r);
}
function route20(r){
 return r.kind==='in'?[r.other,r.source]:[r.source,r.other];
}
// Integer cents keep the $2 and 2% boundaries identical in both directions.
function closeAmount48(a,b){
 const gap=Math.abs(a-b);
 return gap<=200&&gap*100<=2*Math.min(a,b);
}
function duplicates20(s,rows){
 const flags=new Map(),details=new Map(),batch=new Map(),byMerchant=new Map();
 flags.details=details;
 if(!rows.length)return flags;
 const {postings}=history21(s),names=new Map(s.accounts.map(a=>[a.id,a.name]));
 const name=k=>names.get(k)||k||'Unknown account';
 const incoming=k=>earning67(k)||['in','income','refund','sell'].includes(k);
 for(const [i,r] of rows.entries()){
  const amount=Math.round(Number(r.amount)*100);
  if(!(amount>0)||!validPostingDate(r.date))continue;
  const merchant=merchant26(r.note),hits=[],credit=incoming(r.kind);
  for(let d=-7;d<=7;d++){
   const date=dayShift(r.date,d);
   for(const x of postings.get(date)||[]){
    const move=x.type==='transfer',other=move?receiptDate(x):x.date;
    if(move&&other!==x.date){
     const a=Math.abs(days21(x.date,r.date)),b=Math.abs(days21(other,r.date));
     if(date!==(a<b||a===b&&r.source!==x.to?x.date:other))continue;
    }
    const cents=Math.round(Math.abs(x.amount)*100),diff=Math.abs(cents-amount);
    if(!cents||!closeAmount48(cents,amount))continue;
    const label=v89Description(x)||x.category||x.type,sameLabel=merchant.length>=3&&merchant===merchant26(label);
    if(diff&&!sameLabel)continue;
    const same=x.account===r.source||move&&x.to===r.source;
    const direction=move||incoming(x.type)===credit;
    const reason=[diff?'Similar amount and label':'Same amount',!same&&'different account',!direction&&'opposite direction',d?Math.abs(d)+'d apart':'same day'].filter(Boolean).join(' · ');
    const account=name(x.account)+(move?' → '+name(x.to):'');
    const title=move?'Recorded transfer':!diff&&same&&direction&&!d?'Likely match':'Possible match';
    hits.push({rank:(diff?50:0)+(direction?0:20)+(same?0:4)+(sameLabel?0:3)+Math.abs(d),
     text:title+' · '+account+' · '+date+' · '+label+' · '+x.type+' '+usd(cents/100)+' · '+reason});
   }
  }
  // Check near matches once per pair, in either import order. Equal
  // amounts still warn across merchants, directions and accounts.
  const candidates=batch.get(amount)||[],related=merchant.length>=3?byMerchant.get(merchant)||[]:[];
  for(const prior of [...candidates,...related.filter(x=>x.amount!==amount)]){
   const diff=Math.abs(prior.amount-amount);
   if(!closeAmount48(prior.amount,amount)||Math.abs(days21(prior.r.date,r.date))>7)continue;
   hits.push({rank:diff?60:10,text:'Similar entry in this import · see row '+prior.n+' · '+name(prior.r.source)+' · '+prior.r.date+' · '+prior.r.note+' · '+usd(prior.amount/100)});
  }
  const entry={r,n:i+1,amount};
  candidates.push(entry);batch.set(amount,candidates);
  if(merchant.length>=3){related.push(entry);byMerchant.set(merchant,related)}
  if(r.group67){
   const b=r.group67.b,other=duplicates20(s,[b]);
   for(const text of other.details.get(b.id)||[])hits.push({rank:0,text:'Paired row · '+text});
  }
  if(hits.length){
   const matches=hits.sort((a,b)=>a.rank-b.rank).map(h=>h.text);
   flags.set(r.id,matches[0]);details.set(r.id,matches);
  }
 }
 return flags;
}
// Convert common USD bank CSV layouts to editable drafts. Never trust supplied account IDs.
function csv28(text,ref,source,invert=false,columns=null){
 const table=csvCells28(text.replace(/^\uFEFF/,'')),rows=[],issues=[];
 if(columns){
  const header=table.findIndex(x=>x.length>1);
  if(header<0||columns.length!==table[header].length||!columns.includes('Date')||new Set(columns.filter(Boolean)).size!==columns.filter(Boolean).length)throw Error('Map Date and use each field only once.');
  table[header]=columns;
 }
 const dateKeys=['run date','timestamp','trade date','transaction date','date','posting date','posted date','post date','trans date','effective date'];
 const start=table.findIndex(row=>row.some(x=>dateKeys.includes(norm20(x))));
 if(start<0)throw Error('CSV needs a Date or Transaction Date column.');
 const header=table[start].map(norm20);
 const col=keys=>keys.map(k=>header.indexOf(k)).find(i=>i>=0)??-1;
 const date=col(dateKeys),desc=col(['description','transaction description','details','merchant','payee','name','memo','transaction','notes','action','transaction type']),value=col(['amount usd','usd amount','net amount usd','total inclusive of fees and or spread','total inclusive of fees and or spread usd','total usd','net amount','amount','transaction amount','signed amount','subtotal']),debit=col(['debit','debits','withdrawal','withdrawals','debit amount','money out']),credit=col(['credit','credits','deposit','deposits','credit amount','money in']),status=col(['status','transaction status']),type=col(['action','transaction type','type','debit credit','credit debit']);
 const asset=col(['symbol','ticker','asset','instrument']),qty=col(['quantity transacted','quantity','shares','units','quantity shares']),
 currency=col(['price currency','spot price currency','currency']),category=col(['category','transaction category']),sub=col(['subcategory','sub category']);
 const fees=col(['fees','fee','fees usd','commission','commission usd','fees and or spread']),price=col(['price at transaction','spot price at transaction','price usd','unit price usd']);
 const split=debit>=0&&credit>=0;
 if(desc<0||!split&&value<0&&(price<0||qty<0))throw Error('CSV needs Description and either Amount or both Debit and Credit.');
 if([date,desc,type,asset,qty,currency,price,...(split?[debit,credit]:[value])].some(i=>i>=0&&header.lastIndexOf(header[i])!==i))throw Error('Remove duplicate CSV column names first.');
 const number=raw=>{
  const v=raw.trim().replace(/\s/g,'').replace(/−/g,'-');
  if(!v)return 0;
  if(!/^(?:\(\$?|[+-]?\$?|\$[+-]?)(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?(?:\)|CR|DR|-)?$/i.test(v)||v.startsWith('(')!==v.endsWith(')'))return NaN;
  return Number(v.replace(/[^\d.]/g,''))*(/[-(]|DR$/i.test(v)?-1:1);
 };
 for(let n=start+1;n<table.length;n++){
  const cells=table[n].map(x=>x.trim());
  const bad=()=>issues.push(n+1);
  if(cells.length!==header.length){bad();continue}
  const stamp=date20(cells[date].replace(/(?:T|\s+)\d\d?:\d\d(?::\d\d(?:\.\d+)?)?(?:\s*(?:UTC|Z|[+-]\d\d:?\d\d))?$/i,''),ref);
  const action=cells[type]||'',symbol=cells[asset]||'',rawQty=(cells[qty]||'').replace(/^\+/,'');
  const units=/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(rawQty)&&Number(rawQty.replace(/,/g,''))>0?rawQty.replace(/,/g,''):'';
  const note=cells[desc]||action,context=[action,note].join(' ').trim();
  const reward=detect67(context,action);
  if(cells[currency]&&!/^usd$/i.test(cells[currency])&&!header[value]?.includes('usd')){bad();continue}
  if(!stamp||stamp.line||!validPostingDate(stamp.date)||!note){bad();continue}
  let amount;
  const mode=norm20(cells[type]);
  if(split){
   const a=number(cells[debit]),b=number(cells[credit]);
   if(!Number.isFinite(a+b)||!!a===!!b){bad();continue}
   amount=b?Math.abs(b):-Math.abs(a);
  }else{
   const raw=cells[value]||'';
   amount=number(raw);
   if(reward&&/^\+?\$?\d+\.\d{3,}$/.test(raw))amount=money(Number(raw.replace('$','')));
   if(reward&&!raw&&units&&/^\$?\d+(?:\.\d+)?$/.test(cells[price]||''))amount=money(Number(units)*Number(cells[price].replace('$','')));
   if(!reward&&(!raw||qty>=0&&header[value]==='subtotal'&&type>=0)){bad();continue}
   if(invert&&!reward)amount=-amount;
   if(/^(?:debit|dr|withdrawal|purchase|sale|expense)$/.test(mode))amount=-Math.abs(amount);
   if(/^(?:credit|cr|deposit|refund|income)$/.test(mode))amount=Math.abs(amount);
  }
  if(!Number.isFinite(amount)||!amount){bad();continue}
  const transfer=/\b(transfer|xfer|(?:credit )?card payment|payment thank you|payment received thank you)\b/i.test(note+' '+mode);
  const kind=transfer?(amount<0?'out':'in'):amount<0?'expense':/refund|reimburse/i.test(note+' '+mode)?'refund':'income';
  const draft={id:id(),source,date:stamp.date,note,categoryHint:cells[category],subHint:cells[sub],amount:Math.abs(amount).toFixed(2),kind,category:'',sub:'',other:'',origin:'CSV row '+(n+1),confidence:100,
   onHold:unposted48([cells[status],mode,note].join(' ')),special:/\b(buy|sell|sold|bought|trade|conversion|convert|reinvestment|reinvest|staking|dividends?)\b/i.test(context)};
  const fee=number(cells[fees]||'');
  if(!Number.isFinite(fee)){bad();continue}
  const row=reward?reward67(draft,context,symbol,units,reward):inferTrade69(draft,context,symbol,units||(/^-[\d.]+$/.test(rawQty)?rawQty.slice(1):''),Math.abs(fee));
  if(earning67(row.kind)&&row.receive==='cash'&&units)row.receive='';
  if(row.kind==='expense'){row.tradeAsset=symbol.toUpperCase();row.tradeUnits=units}
  row.raw=[cells[date],action!==note?action:'',note,symbol,rawQty,split?cells[debit]||cells[credit]:cells[value]||cells[price]].filter(Boolean).join(' · ');
  rows.push(row);
 }
 return {rows,issues};
}
function pdfLines28(items){
 const lines=[];
 for(const item of items.filter(i=>i.str?.trim()).sort((a,b)=>b.transform[5]-a.transform[5])){
  const y=item.transform[5];
  if(!lines.length||Math.abs(lines.at(-1).y-y)>Math.max(2,Math.min(5,item.height*.38)))lines.push({y,items:[]});
  lines.at(-1).items.push(item);
 }
 return lines.map(l=>({text:l.items.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str.trim()).join(' '),confidence:99}));
}
function pdfRows28(lines,ref,source,page){
 const result=[];
 for(let i=0;i<lines.length;i++){
  let line=lines[i];
  const stamp=date20(line.text,ref);
  if(!stamp||!validPostingDate(stamp.date)||!/^\s*(?:\d|[a-z]{3,9}\.?\s+\d)/i.test(line.text))continue;
  let text=stamp.line.replace(/^\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s+/,'');
  if(/^(?:(?:beginning|opening|previous|ending|closing|new|available|daily) )?(?:balance|total|summary)\b/i.test(text))continue;
  // Join a wrapped row only up to its first amount and never past the next date.
  let wrapped=false;
  for(let j=i+1;j<=i+2&&j<lines.length&&!/\d\.\d\d\b/.test(text);j++){
   const part=lines[j];
   if(date20(part.text,ref)||/^(?:balance|total|summary|page|ending|opening|closing|available|daily)\b/i.test(part.text.trim()))break;
   text=(text+' '+part.text).trim();wrapped=true;
   line={...line,confidence:Math.min(line.confidence,part.confidence)};
  }
  const [r]=parse20([{...line,text:stamp.date+' '+text}],ref,source,page);
  if(r&&r.note&&Number(r.amount)>0){
   r.origin='PDF page '+page;
   if(!/\$/.test(text)&&!r.unsigned&&!r.repaired&&(text.match(/\.\d{2}\b/g)||[]).length===1)r.ambiguous=false;
   if(wrapped)r.ambiguous=true;
   result.push(r);
  }
 }
 return result;
}
// Propose pairs only. Review remains explicit, including both source lines.
function matches67(s,rows){
 const candidates=[],freq=new Map(),names=new Map(s.accounts.map(a=>[a.id,a.name]));
 function offer(a,b,label,patch){
  candidates.push({a,b,label,patch});
  for(const row of [a,b])freq.set(row,(freq.get(row)||0)+1);
 }
 const pool=rows.filter(r=>!r.group67&&!r.onHold&&!r.refundFor&&!r.refundBy&&validPostingDate(r.date)&&+r.amount>0);
 const payment=r=>/\b(?:withdrawal|deposit|payment thank you|card payment|autopay|credit card|transfer|xfer|ach credit|ach debit)\b/i.test(r.raw||r.note);
 const merchant=r=>merchant67(r.note.replace(/\b(?:refund|returned|reimbursement|credit|purchase|refund issued)\b/ig,' '));
 for(const a of pool){
  const source=posting331(s,a.source,'funding');
  for(const b of pool){
   if(a===b||b.date<a.date||+a.amount!==+b.amount)continue;
   const days=Math.abs(days21(a.date,b.date));
   if(a.kind==='expense'&&b.kind==='refund'&&a.source===b.source&&days<=60&&merchant(a)&&merchant(a)===merchant(b)){
    offer(a,b,'Link purchase and reimbursement',{refund:true});continue;
   }
   if(days>7)continue;
   if(earning67(a.kind)&&[a.source,source].includes(b.source)){
    if(b.kind==='out'&&b.other!==source){
     offer(a,b,'Transfer earnings'+(b.other?' to '+names.get(b.other):''),{receive:'transfer',moveTo:b.other||'',sent:b.date,arrival:b.arrival||b.date});
    }else if(!days&&['buy','expense'].includes(b.kind)&&/\b(?:bought|buy|purchase|reinvest(?:ed|ment)?|drip)\b/i.test(b.raw||b.note)){
     const symbol=b.tradeAsset||a.sourceAsset;
     if(!symbol||a.sourceAsset&&a.sourceAsset!==symbol||!b.tradeAsset&&!b.note.toUpperCase().split(/\s+/).includes(symbol))continue;
     offer(a,b,'Reinvest in '+symbol,{receive:'reinvest',sourceAsset:symbol,buyUnits:b.tradeUnits||a.buyUnits||''});
    }
   }
   if(a.source===b.source||!names.has(a.source)||!names.has(b.source)||a.other&&a.other!==b.source||b.other&&b.other!==a.source)continue;
   if((a.kind==='out'||a.kind==='expense'&&payment(a))&&(b.kind==='in'||b.kind==='income'&&payment(b))){
    offer(a,b,'Transfer · '+names.get(a.source)+' → '+names.get(b.source),{kind:'out',other:b.source,arrival:b.date,category:'',sub:''});
   }
  }
 }
 return candidates.filter(({a,b})=>freq.get(a)===1&&freq.get(b)===1);
}
function group67(rows,{a,b,label,patch}){
 const review={checked:false,override:false,reviewed27:false,suggestion:label};
 if(patch.refund)return rows.map(r=>r===a?{...a,...review,refundBy:b.id}:r===b?{...b,...review,refundFor:a.id,category:a.category}:r);
 return rows.filter(r=>r!==b).map(r=>r===a?{...a,...clearMove67,...patch,...review,group67:{a,b,label,patch}}:r);
}
function ungroup67(rows,r){
 const original=x=>({...x,checked:false,override:false,reviewed27:false,refundBy:'',refundFor:'',suggestion:''});
 if(r.group67)return rows.flatMap(x=>x===r?[original(r.group67.a),original(r.group67.b)]:x);
 return rows.map(x=>[r.id,r.refundBy,r.refundFor].includes(x.id)?original(x):x);
}
function refundTarget67(s,r){
 if(r.kind!=='refund'||r.refundFor)return null;
 const key=merchant67(r.note.replace(/\b(?:refund|returned|reimbursement|credit)\b/ig,' '));
 if(!key)return null;
 const hits=s.transactions.filter(t=>t.account===r.source&&t.type==='expense'&&!t.linkedEventId&&t.amount===+r.amount&&t.date<=r.date&&Math.abs(days21(t.date,r.date))<=60&&merchant67(t.note)===key&&v90Activity(s,t).type==='Expense');
 return hits.length===1?hits[0]:null;
}
function flagged27(r){
 return !!(trade69(r.kind)||r.group67||r.refundBy||r.refundFor||r.purchaseId||earning67(r.kind)||r.onHold||r.special||r.unsigned||r.fallback||r.ambiguous||r.repaired||r.confidence<80);
}
function classify27(rows,batch){
 return rows.map(r=>r.checked&&r.kind===batch.kind&&!flagged27(r)?{...r,...batch,override:false,suggestion:''}:r);
}
function prepare20(s,rows,makeId=id){
 const chosen=rows.filter(r=>r.checked),acc=accounts20(s),allowed=new Set(acc.map(a=>a.id)),names=new Map(acc.map(a=>[a.id,a.name])),flags=duplicates20(s,rows);
 if(!chosen.length||chosen.length>100)throw Error('Choose between 1 and 100 transactions.');
 let next=s;const summary=[],posted=new Map();
 const ordered=chosen.slice().sort((a,b)=>Number(!!a.refundFor)-Number(!!b.refundFor));
 for(const [i,r] of ordered.entries()){
  const fail=message=>{throw Error((r.note||'Selected row '+(i+1)).slice(0,50)+' · '+message)};
  if(r.group67){
   const {a,b,patch}=r.group67;
   if(r.kind!==(patch.kind||a.kind)||r.source!==a.source||r.date!==a.date||+r.amount!==+a.amount||patch.receive&&r.receive!==patch.receive||
      patch.other&&r.other!==patch.other||patch.sourceAsset&&r.sourceAsset!==patch.sourceAsset||patch.moveTo&&r.moveTo!==patch.moveTo)
    fail('Undo grouping before changing the matched transaction.');
   if(earning67(r.kind)&&payout67(s,r).used!==+b.amount)fail('The amount no longer matches the paired row. Undo grouping first.');
  }
  if(r.refundBy&&!chosen.some(x=>x.id===r.refundBy&&x.refundFor===r.id&&x.kind==='refund'&&r.kind==='expense'&&x.source===r.source&&Number(x.amount)===Number(r.amount)))fail('Select the linked reimbursement too, or unlink the pair.');
  if(r.refundFor&&(!posted.has(r.refundFor)||r.kind!=='refund'))fail('Select the original expense too, or unlink the pair.');
  if(flagged27(r)&&!r.reviewed27)fail('Confirm the warning on this row before importing.');
  if(flags.has(r.id)&&!r.override)fail('Review the possible duplicate before including it.');
  const amount=Number(r.amount),note=r.note.trim(),date=r.date,kind=r.kind;
  if(!validPostingDate(date)||!note||note.length>500||!Number.isFinite(amount)||amount<=0||amount>1e12||money(amount)!==amount||(!earning67(kind)&&!trade69(kind)&&!allowed.has(r.source)))fail('Check account, date, description and positive dollar amount.');
  if(trade69(kind)){
   try{next=postTrade69(next,r,makeId())}catch(e){fail(e.message)}
   summary.push({id:r.id,date,note,amount,type:kind,warning:flags.get(r.id),review27:'Trade reviewed',detail:[names.get(r.source),r.tradeAsset,r.tradeUnits+' units','Fees '+usd(+r.tradeFee||0)].join(' · ')});
   continue;
  }
  if(earning67(kind)){
   if(!r.receive||!r.sourceAsset)fail('Choose an asset and how you received the earnings.');
   if(note.length>380)fail('Shorten the earnings description to 380 characters.');
   try{
    const event=earnings412(next,{...r,amount,note},'earnings:'+makeId());
    const plan=payout67(next,r);
    next=event.next;
    const account=s.accounts.find(a=>a.id===r.source);
    summary.push({id:r.id,date,note,amount,type:'income',warning:flags.get(r.id),review27:'Earnings reviewed',
     lines:plan.lines,detail:[account.name,kind==='staking'?'Staking':'Dividend',r.sourceAsset,r.receive==='cash'?'Cash':r.receive==='transfer'?'Transfer to '+names.get(r.moveTo):'Reinvested · '+r.buyUnits+' units'].join(' · ')});
   }catch(e){fail(e.message)}
   continue;
  }
  const [from,to]=route20(r),transfer=kind==='out'||kind==='in',vault=axis87Virtual(s,from)||axis87Virtual(s,to);
  if(transfer&&(!allowed.has(to)||!allowed.has(from)||from===to))fail('Choose two different accounts.');
  if(!transfer&&(vault||!['expense','income','refund'].includes(kind)))fail('Use transfers for lending principal. Record rewards in the receiving account.');
  const a=transfer?{type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'}:kind==='refund'?{type:'Other Movement',category:'Reimbursements',subcategory:r.category}:{type:kind==='expense'?'Expense':'Income',category:r.category,subcategory:r.sub};
  if(!transfer&&!Object.hasOwn(options20(s,kind),r.category)||v90Hierarchy(s)&&!v90Valid(s,a))fail('Choose a category and subcategory.');
  const type=transfer?'transfer':kind==='expense'?'expense':'income',t={id:makeId(),account:from,date,type,amount,note,...(transfer?{to}:{})};
  if(transfer&&r.arrival&&r.arrival!==date){
   if(vault||!validPostingDate(r.arrival)||r.arrival<date)fail('Check the transfer arrival date.');
   t.destinationDate=r.arrival;
  }
  posted.set(r.id,t.id);
  t.category=v90LedgerCategory(s,a,type,t,null);
  if(vault)next=axis87SaveLending(next,t,null,t.id);
  else{
   next={...next,transactions:[...next.transactions,t]};
   if(v90Hierarchy(s)){
    next=v90Record(next,t,a,null);
    const purchase=posted.get(r.refundFor)||r.purchaseId;
    if(kind==='refund'&&purchase)next=v107RecordOptions(next,t,a,{linked_purchase_id:purchase});
   }
  }
  summary.push({review27:flagged27(r)?(r.onHold?'Posting status reviewed':'Manually reviewed'):null,warning:flags.get(r.id),id:r.id,date,note,amount,type,detail:names.get(from)+(transfer?' → '+names.get(to):' · '+[r.category,r.sub].filter(Boolean).join(' / ')),vault:!!vault});
 }
 next=v106Migrate(next);validate(next);ledger(next);
 const added=next.transactions.slice(s.transactions.length);
 return {next:{...next,lastImport:added.map(t=>({id:t.id,fingerprint:fingerprint(t)}))},summary,added};
}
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
function similar21(rows,r){
 if(!r.category||!r.checked||r.special||!['income','expense','refund'].includes(r.kind))return [];
 const note=norm20(r.note);
 if(note.length<3)return [];
 return rows.filter(x=>x!==r&&x.checked&&!x.category&&!x.special&&x.kind===r.kind&&x.source===r.source&&norm20(x.note)===note);
}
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
function products40(s){
 return derived341(s,['products40'],()=>s.accounts.flatMap(a=>(a.products40||[]).map(p=>({...p,parent:a.id,account:a}))));
}
function validate40(s){
 const h=s.household40;
 if(h!==undefined){
  const ms=h?.members;
  if(!Array.isArray(ms)||!ms.length||!['individual','shared'].includes(h.mode)||typeof h.simple!=='boolean'||h.currency!=='USD'||ms.some(m=>!owned40(m?.name)||!owned40(m.id)||m.name!==m.name.trim()||m.name.length>60)||new Set(ms.map(m=>m.id)).size!==ms.length||new Set(ms.map(m=>m.name.toLowerCase())).size!==ms.length)throw Error('Check household names, member IDs and settings.');
 }
 const refs=new Map();
 for(const a of s.accounts){
  if(a.features40!==undefined&&['cash','market','lending','staking','interest'].some(k=>typeof a.features40?.[k]!=='boolean'))throw Error('Invalid account features.');
  if(a.products40!==undefined&&!Array.isArray(a.products40))throw Error('Invalid lending products.');
  for(const p of a.products40||[]){
   if(!p||p.apy!=null&&(!Number.isFinite(p.apy)||p.apy<0)||p.receive!=null&&!['cash','asset','reinvest','product'].includes(p.receive)||!productSymbol40(p.id)||refs.has(p.id)||!p.name?.trim()||!p.provider?.trim()||!p.asset?.trim()||!['balance','shares','token'].includes(p.method)||!['available','locked','unknown'].includes(p.access)||debt(a.type))throw Error('Invalid or duplicate lending product.');
   refs.set(p.id,a.id);
  }
 }
 const events=new Map();
 for(const t of s.transactions){
  if(productSymbol40(t.symbol)&&t.product40!==t.symbol)throw Error('Use the lending product to manage this position.');
  if(!t.product40)continue;
  if(!refs.has(t.product40)||refs.get(t.product40)!==t.account||!['income','buy','sell','price'].includes(t.type))throw Error('Lending record has no matching product on this account.');
  if(t.type==='income'&&(!t.linkedEventId||t.earningsKind!=='lending'||t.earningsSourceAccount!==t.account))throw Error('Invalid lending reward.');
  if(t.linkedEventId){
   if(!events.has(t.linkedEventId))events.set(t.linkedEventId,[]);
   events.get(t.linkedEventId).push(t);
  }else if(t.symbol!==t.product40)throw Error('Invalid lending transfer.');
 }
 for(const rows of events.values()){
  const i=rows.find(t=>t.type==='income'),b=rows.find(t=>t.type==='buy');
  if(!i||rows.length!==(i.earningsEventMode==='cash'?1:2)||rows.length===2&&(!b||b.date!==i.date||b.product40!==i.product40||b.amount>i.amount))throw Error('Keep linked lending rewards and acquisitions together.');
 }
}
function addProduct40(s,account,f,pid){
 const a=s.accounts.find(x=>x.id===account);
 if(!a||a.closed||a.archived||debt(a.type)||loanAccount(a)||!owned40(accountOwner(a)))throw Error('Choose an active asset account with an owner.');
 const old=pid&&a.products40?.find(p=>p.id===pid);
 if(pid&&!old)throw Error('Reopen this product.');
 const receive=f.receive||'cash';
 if(!features40(a).market&&['asset','reinvest'].includes(receive))throw Error('Enable market investments to receive an asset.');
 const p={id:old?.id||'AXL'+id().replaceAll('-','').slice(0,16).toUpperCase(),name:f.product.trim(),provider:f.provider.trim(),asset:old?.asset||f.asset.trim().toUpperCase(),method:old?.method||f.method,receive,access:f.access,apy:f.apy===''?null:Number(f.apy)};
 if(p.apy!==null&&(!Number.isFinite(p.apy)||p.apy<0))throw Error('Check the advertised APY.');
 if(a.products40?.some(x=>x.id!==pid&&x.name.toLowerCase()===p.name.toLowerCase()))throw Error('Use a different name on this account.');
 const accounts=s.accounts.map(x=>x!==a?x:{...x,features40:{...features40(x),cash:true,lending:true},products40:old?x.products40.map(v=>v.id===pid?p:v):[...(x.products40||[]),p]});
 return validate({...s,accounts});
}
function balance40(s,p,date=iso()){
 return derived341(s,['product',p.id,date],()=>{
 const h=ledger(s,date).holdings.find(x=>x.account===p.parent&&x.symbol===p.id);
 let net=0,rewards=0,last='',rate=null;
 for(const t of axis20Ordered(s)){
  if(t.date>date)break;
  if(t.product40!==p.id)continue;
  if(t.type==='income')rewards+=t.amount;
  if(t.symbol===p.id){
   net+=t.type==='buy'?t.amount:t.type==='sell'?-t.amount:0;
   last=t.date;rate=t.price;
  }
 }
 const value=h?.value||0;
 return {value,units:h?.shares||0,rate,last,net:money(net),rewards:money(rewards),change:money(value-net),total:money(value-net+rewards)};
 });
}
function post40(s,pid,f,key=id()){
 const p=products40(s).find(x=>x.id===pid),a=p?.account,date=f.date,op=f.op;
 if(!p||a.closed||a.archived||!owned40(accountOwner(a))||!validPostingDate(date)||date>iso())throw Error('Choose an active product and a valid posting date.');
 const q=balance40(s,p,date),amount=op==='mark'&&p?.method!=='balance'?+f.amount:money(+f.amount),reward=op==='reward',mode=f.receive;
 if(!['lend','withdraw','mark','reward'].includes(op)||!(amount>0&&Number.isFinite(amount)))throw Error('Enter a positive USD value.');
 const common={date,product40:pid,account:a.id,note:f.note?.trim()||p.name+' · '+({lend:'Deposit',withdraw:'Withdrawal',mark:'Valuation',reward:'Reward'})[op]};
 const internal={type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'};
 let next=s;
 function add(t,classification){
  const row={...common,...t};next={...next,transactions:[...next.transactions,row]};
  if(v90Hierarchy(next)&&classification)next=v90Record(next,row,classification,null);
 }
 const linked=reward?{linkedEventId:key,earningsEventMode:mode==='cash'?'cash':mode==='asset'?'direct':'reinvest'}:{};
 if(reward){
  if(!['cash','asset','product','reinvest'].includes(mode))throw Error('Choose a receiving method.');
  add({...linked,id:key+':income',type:'income',amount,category:'Investments',earningsSourceAccount:a.id,earningsKind:'lending',earningsAttribution:'explicit',earningsSourceAsset:p.name,earningsEventRole:'income'},{type:'Income',category:'Investments',subcategory:v107EarningSub(s,'lending')});
 }
 if(op==='mark'){
  if(!q.units)throw Error('Record the deposit before updating its value.');
  add({id:key,type:'price',category:'Market price observation',amount:0,fee:0,units:0,symbol:pid,price:p.method==='balance'?amount/q.units:amount});
 }else if(!reward||mode!=='cash'){
  const other=reward&&['asset','reinvest'].includes(mode),symbol=other?String(f.ticker||'').trim().toUpperCase():pid;
  if(other&&(!features40(a).market||!(/^[A-Z0-9][A-Z0-9._-]{0,29}$/).test(symbol)||isYield40(symbol)||symbol==='CASH'))throw Error('Enable holdings and choose a market asset.');
  const cost=other&&mode==='reinvest'&&f.cost?money(+f.cost):amount;
  if(!(cost>0&&cost<=amount))throw Error('Purchase cost must fit within the reward.');
  const units=other||p.method!=='balance'?Number(f.units):cost/(q.rate||1);
  if(!Number.isFinite(units)||units<=0)throw Error('Enter the units received or redeemed.');
  if(op==='withdraw'&&(units>q.units+1e-12||p.method==='balance'&&amount>q.value))throw Error('Withdrawal exceeds the recorded balance.');
  add({...linked,id:reward?key+':acquisition':key,...(reward?{earningsEventRole:'acquisition'}:{}),type:op==='withdraw'?'sell':'buy',category:op==='withdraw'?'Investment sales':'Investment purchases',symbol,units,price:cost/units,fee:0,amount:cost},other?{type:'Other Movement',category:'Investments',subcategory:'Buy'}:internal);
 }
 validate(next);return next;
}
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
function rewardModes40(a){
 return [{value:'cash',label:'Receive as cash'},{value:'product',label:'Reinvest in lending'},...(features40(a).market?[{value:'asset',label:'Receive as asset'}]:[])];
}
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
function validWindow65(from,to,today){
 if(!validPostingDate(from)||!validPostingDate(to)||from<'1900-01-01'||from>to||to>today)return false;
 return (+to.slice(0,4)- +from.slice(0,4))*12+ +to.slice(5,7)- +from.slice(5,7)<1200;
}
function window65(z,today=iso()){
 const calendar=z.intelWindow65,k=selected41(z);
 if(calendar==='custom'&&validWindow65(z.intelFrom65,z.intelTo65,today)){
  const from=z.intelFrom65,to=z.intelTo65,span=window.AxisInvestment.days(from,to);
  return {k:'custom',period:'custom',from,to,end:to,label:'Custom',unit:span<31?'day':span<730?'month':'year'};
 }
 if(['month','quarter','year'].includes(calendar)){
  const r=analysisDates26({...z,intelPeriod:calendar},today);
  return {...r,k:'calendar',label:calendar==='year'?r.year:calendar==='quarter'?'Q'+r.q+' '+r.year:fmt181(r.from,{month:'short',year:'numeric'})};
 }
 const all=k==='all',r=analysisDates26({...z,incomeYear182:'',intelPeriod:all?'all':'year'},today);
 if(!all&&k!=='year'){
  r.from=dayShift(today,1-Number(k));r.end=today;r.unit=Number(k)<=31?'day':'month';
 }
 return {...r,k,period:k,label:label41(k)};
}
function report65(s,accounts,w,trading=false){
 return result41(s,accounts,w.k,w.to,trading,['calendar','custom'].includes(w.k)?w.from:'');
}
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

function result41(s,rows,k,end=iso(),trading=false,from=''){
 const accounts=trading?market33(rows):rows;
 return derived341(s,['period41',accounts.map(a=>a.id).sort(),k,end,trading,from],()=>{
  const r=report41(s,accounts,k,end,trading,from);
  const short=k==='1'||k==='7',key=k==='1'?'daily':'weekly';
  const ids=new Set(rows.map(a=>a.id));
  const checks=short?trading27(s,{},end).rows.filter(x=>ids.has(x.a.id)).map(x=>x[key]):[];
  const covered=checks.reduce((n,x)=>n+x.included,0),positions=checks.reduce((n,x)=>n+x.count,0);
  const partial=covered<positions,issues=[],opening=r.snapshots[0].date;
  // The ledger already carries the last recorded mark forward at each boundary.
  // Keep the same flow-adjusted numerator and invested capital for both displays.
  const issue=(symbol,reason)=>issues.push({symbol,reason});
  for(const x of checks)for(const q of x.quotes){
   if(q.missing)issue(q.symbol,q.opening?'opening price from '+date341(q.opening):'opening price missing');
   if(q.stale)issue(q.symbol,q.last?'last price from '+date341(q.last):'closing price missing');
  }
  const history=new Map();
  for(const snap of r.snapshots)for(const {symbol,observed} of snap.marks){
   // Short market comparisons already account for previous trading days.
   if(short&&!isYield40(symbol)&&observed&&(snap.date===opening||snap.date===end))continue;
   const age=observed?window.AxisInvestment.days(observed,snap.date):Infinity;
   if(age<=7&&!(snap.date===end&&age>0&&!isYield40(symbol)))continue;
   if(snap.date===opening||snap.date===end){
    const side=snap.date===opening?'opening':'closing';
    issue(symbol,side+(observed?' price from '+date341(observed):' price missing'));
   }else history.set(symbol,observed);
  }
  for(const [symbol,observed] of history)issue(symbol,observed?'older month-end prices':'missing month-end price');
  const priorDates=[...new Set(checks.flatMap(x=>x.earlier))].sort();
  const estimated=partial||issues.length>0||r.counts.staleTransfer>0;
  // A carried balance alone cannot establish a flat return. Keep actual flat
  // observations, price movements, realized results, and recorded net income.
  const noEvidence=!covered&&!r.profit&&!r.earnings.income&&!r.earnings.fees&&
   (partial||!short&&r.snapshots.at(-1).marks.some(x=>!isYield40(x.symbol)))&&
   !r.snapshots.some(snap=>snap.marks.some(q=>q.observed>opening))&&
   !checks.some(x=>x.quotes.some(q=>q.last>opening));
  const unavailable=r.invalid||noEvidence;
  return {...r,k,trading,gain:unavailable?null:r.profit,rate:unavailable?null:r.twr,
   partial,covered,positions,earlier:priorDates.length>0,priorDates,estimated,issues};
 });
}
function timeline41(s,r){
 return derived341(s,['trend41',r.accounts.map(a=>a.id).sort(),r.from,r.to,r.trading],()=>{
  const first=r.snapshots[0].date,span=window.AxisInvestment.days(first,r.to),n=Math.max(1,Math.min(span,90));
  const dates=Array.from({length:n+1},(_,i)=>dayShift(first,Math.round(i*span/n)));
  const rows=axis13Snapshots(s,r.accounts,dates),flows=[...r.flows].sort((a,b)=>a.date.localeCompare(b.date));
  let net=0,j=0;
  const gains=rows.map(x=>{
   while(j<flows.length&&flows[j].date<=x.date)net+=flows[j++].amount;
   return money(x.value-r.start-net);
  });
  return {dates,balances:rows.map(x=>x.value),gains,missing:rows.some(x=>x.coverage.missing)};
 });
}
function trend41(s,r,balance=false){
 if(!balance&&r.gain==null)return sub('More prices are needed for a complete growth chart.');
 const h=timeline41(s,r),d=h.dates;
 return h.missing?sub('Incomplete valuation history.'):chart(balance?h.balances:h.gains,[d[0],d[Math.floor(d.length/2)],d.at(-1)],d);
}
function quality41(r){
 if(r.invalid)return 'Missing valuation or transfer price';
 if(r.gain==null)return 'No comparable prices in this period';
 if(r.estimated)return '* Estimated with older prices';
 return r.earlier?'Uses previous available close':'';
}
function amount41(r,percent=false){
 if(!Number.isFinite(percent?r.rate:r.gain))return '—';
 return (percent?axis13Pct(r.rate):v6Sign(r.gain))+(r.estimated?'*':'');
}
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

function benchmarkQuotes65(s,symbol,end){
 return derived341(s,['reference-prices',symbol,end],()=>{
  // Prefer a closing mark over a trade on the same day. Repeated saves of
  // one observation must never turn it into two different prices.
  const byDate=new Map();
  for(const t of axis20Ordered(s)){
   if(t.date>end)break;
   if(t.symbol!==symbol||!['buy','sell','price'].includes(t.type)||!(t.price>0))continue;
   const date=axis13Observation(t);
   if(t.type==='price'||byDate.get(date)?.type!=='price')byDate.set(date,{symbol,date,price:t.price,type:t.type});
  }
  return [...byDate.values()].sort((a,b)=>a.date.localeCompare(b.date));
 });
}
function comparison65(s,benchmark,points,quotes){
 if(!benchmark||!points.length)return null;
 const b=window.AxisInvestment.benchmark(quotes||benchmarkQuotes65(s,benchmark,points.at(-1).date),benchmark,points.map(x=>x.date));
 if(b.points[0].observed===b.points.at(-1).observed)return null;
 return b;
}
function matched65(s,r,symbol){
 if(!symbol)return null;
 return derived341(s,['matched65',r.accounts.map(a=>a.id),r.trading,r.symbol,r.from,r.to,symbol],()=>{
  const I=window.AxisInvestment,quotes=benchmarkQuotes65(s,symbol,r.to);
  const first=r.fundedFrom,last=r.fundedTo;
  const available=quotes.filter(q=>q.date<=last);
  const prior=available.findLast(q=>q.date<=first),recent=prior&&I.days(prior.date,first)<=7;
  const opening=recent?first:available.find(q=>q.date>=first)?.date,end=available.at(-1)?.date;
  if(!opening||!end||opening>=end)return {missing:true,first:quotes[0]?.date,last:quotes.at(-1)?.date};
  // Recalculate flows and capital between the two shared valuation dates.
  let selected=r;
  if(opening!==r.snapshots[0].date||end!==r.to){
   selected=result41(s,r.accounts,'custom',end,r.trading,I.shift(opening,1));
   if(r.symbol){
    const position=assetBook65(s,selected).get(r.symbol);
    selected=position?assetReport65(s,selected,position):null;
   }
  }
  const aligned=selected&&selected.fundedFrom===opening&&selected.fundedTo===end;
  const rate=aligned?selected.rate:null;
  const path=rate!=null?performancePath65(s,selected):[];
  const points=path.length?path:[{date:opening},{date:end}];
  const ref=comparison65(s,symbol,points,available);
  if(ref?.return==null)return {missing:true,first:quotes[0]?.date,last:quotes.at(-1)?.date};
  const series=path.length&&path.every(p=>Number.isFinite(p.rate))?path:null;
  return {opening,end,partial:opening!==first||end!==last,price:ref.return,rate,
   observed:ref.points[0].observed,estimated:!!selected?.estimated,series,
   tradePrice:available.some(q=>(q.date===ref.points[0].observed||q.date===end)&&q.type!=='price'),
   benchmark:ref.points.map(p=>p.return==null?null:100*p.return)};
 });
}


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


function productYield41(s,p){
 return derived341(s,['product-yield41',p.id],()=>{
  const dates=[...new Set(axis20Ordered(s).filter(t=>t.product40===p.id&&t.date<=iso()).map(t=>t.date))];
  if(dates.length<2)return null;
  const snapshots=axis96LedgerSeries(s,dates);
  let days=0,exposure=0;
  for(let i=1;i<dates.length;i++){
   const value=snapshots[i-1].holdings.find(h=>h.symbol===p.id)?.value||0;
   if(value>0){const n=window.AxisInvestment.days(dates[i-1],dates[i]);days+=n;exposure+=value*n}
  }
  const first=balance40(s,p,dates[0]),q=yield23(money(balance40(s,p).total-first.total),exposure,days);
  return q&&{...q,from:dates[0],end:dates.at(-1)};
 });
}
function section41(...args){return screenModules.holdings.helpers.section41.apply(this,args)}
function strategyTool41(...args){return screenModules.performance.helpers.strategyTool41.apply(this,args)}



function history68(s,scope){
 return axis80Memo(s,['merchants68',v6Owner(scope)],()=>{
  const accounts=new Map(s.accounts.filter(a=>active54(a)&&!loanAccount(a)&&v6OwnerMatch(a,scope)).map(a=>[a.id,a.name]));
  const map=new Map(),loans=loanIds(s);
  for(const t of s.transactions){
   if(!accounts.has(t.account)||!t.note||!['expense','income'].includes(t.type)||t.date>iso()||t.linkedEventId||t.earningsKind||reviewed(t))continue;
   const a=v90Activity(s,t,loans);
   if(a.excluded||a.type!==(t.type==='income'?'Income':'Expense')||!v90Valid(s,a)||a.category==='Investments')continue;
   const name=merchant26(t.note),key=JSON.stringify([name,t.account,a.type,a.category,a.subcategory]);
   const prior=map.get(key);
   map.set(key,{...a,name,account:t.account,label:accounts.get(t.account),count:(prior?.count||0)+1,
    note:prior&&prior.date>t.date?prior.note:t.note,date:prior&&prior.date>t.date?prior.date:t.date});
  }
  return [...map.values()].sort((a,b)=>b.count-a.count||b.date.localeCompare(a.date));
 });
}
function quick68(...args){return screenModules.entry.helpers.quick68.apply(this,args)}
function near68(s,t){
 return s.transactions.find(x=>x.account===t.account&&x.type===t.type&&x.to===t.to&&x.symbol===t.symbol&&Math.abs(days21(x.date,t.date))<=7&&
  (t.type==='transfer'||trade(t)||merchant26(t.note).length>=3&&merchant26(t.note)===merchant26(x.note))&&t.amount>0&&closeAmount48(Math.round(t.amount*100),Math.round(x.amount*100)));
}

const trade69=k=>k==='buy'||k==='sell';
function postTrade69(s,r,key){
 const symbol=(r.tradeAsset||'').trim().toUpperCase(),units=Number(r.tradeUnits),fee=Number(r.tradeFee||0),sale=r.kind==='sell';
 const account=posting331(s,r.source,'investment'),net=+r.amount;
 if(!sources412(s,'dividend').some(a=>a.id===account)||!symbol||symbol.length>100||isYield40(symbol)||symbol==='CASH')throw Error('Check the investment account and market symbol.');
 if(!Number.isFinite(units)||units<1e-12||units>1e12||!Number.isFinite(fee)||fee<0||money(fee)!==fee)throw Error('Check units and fees.');
 const amount=money(net+(sale?fee:-fee)),price=amount/units;
 if(!(amount>0)||price>1e12||price<1e-12||money(price*units)!==amount)throw Error('Check net cash, shares and fee.');
 if(sale)axis81RequireExisting(s,'sell',account,symbol,r.date,null);
 const t={id:key,account,type:r.kind,symbol,amount,price,units,fee,date:r.date,note:r.note.trim(),category:sale?'Investment sales':'Investment purchases'};
 let next={...s,transactions:[...s.transactions,t]};
 if(v90Hierarchy(s))next=v90Record(next,t,{type:'Other Movement',category:'Investments',subcategory:sale?'Sell':'Buy'},null);
 return next;
}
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

function issues71(s,z,today=iso()){
 const groups=new Map(),ids=loanIds(s),meta=v82MetaIndex(s),book=ledger(s,today);
 const accounts=new Map(s.accounts.filter(a=>active54(a)&&v6OwnerMatch(a,z)).map(a=>[a.id,a]));
 const add=(group,account,detail,t=null,prices=false)=>{
  if(!accounts.has(account))return;
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push({account,name:accounts.get(account).name,detail,t,prices});
 };
 for(const h of book.holdings){
  if(isYield40(h.symbol))continue;
  const q=v111QuoteInfo(s,h.symbol,today);
  if(q.stale)add('Missing or older prices',h.account,h.symbol+' · '+(q.date?'Last observed '+q.date:'No price')+' · Update prices',null,true);
 }
 const cash71=combinedBalances341(s,book.cash);
 for(const a of accounts.values())if(!debt(a.type)&&!loanAccount(a)&&cash71[a.id]<0)
  add('Negative cash',a.id,usd(cash71[a.id])+' · Check opening cash and transfers');
 const rows=axis20Ordered(s).filter(t=>t.date<=today&&accounts.has(t.account)),byId=new Map(rows.map(t=>[t.id,t]));
 const seen=new Map(),recent=new Map(),expenses=new Map(),buys=[],linked=new Set();
 for(const m of meta.values())if(m.linked_purchase_id)linked.add(m.linked_purchase_id);
 for(const r of incomeRecords182(s,z,today)){
  const t=byId.get(r.id);if(!t)continue;
  const label=r.date+' · '+(r.symbol||r.kind)+' · '+usd(r.amount);
  if(r.kind==='dividend'&&!r.symbol)add('Dividends without an asset',r.sourceId,label+' · Assign the paying asset',t);
  const k=JSON.stringify([r.sourceId,r.kind,r.symbol,r.date,r.amount]);
  if(seen.has(k))add('Possible duplicate earnings',r.sourceId,label+' · Compare both receipts',t);
  else seen.set(k,t);
 }
 const merchant=t=>merchant67((t.note||'').replace(/\b(?:refund|returned|reimbursement|credit|purchase|refund issued)\b/ig,' '));
 const expenseKey=(amount,category)=>JSON.stringify([Math.round(amount*100),category]);
 // Reserve explicit links before attempting one-to-one matches, including same-day receipts.
 for(const t of rows){
  if(t.type!=='expense'||linked.has(t.id)||!v90Hierarchy(s))continue;
  const c=v90Activity(s,t,ids);
  if(c.excluded||c.type!=='Expense')continue;
  const k=expenseKey(t.amount,c.category);
  if(!expenses.has(k))expenses.set(k,[]);
  expenses.get(k).push({date:t.date,name:merchant(t),sub:c.subcategory});
 }
 const matches=new Set(axis95TransferMatches(s,today).flatMap(m=>[m.out.id,...m.list.map(t=>t.id)]));
 for(const t of rows){
  if(t.type==='buy'&&!t.linkedEventId&&!linked.has(t.id)&&!isYield40(t.symbol))buys.push(t);
  if(!['expense','income'].includes(t.type)||!v90Hierarchy(s))continue;
  const c=v90Activity(s,t,ids),label=t.date+' · '+usd(t.amount)+' · ';
  if(c.category==='Internal Transfer'&&!t.linkedEventId&&!reviewed(t)&&!matches.has(t.id)&&c.subcategory==='Between Accounts')
   add('Unmatched transfer entries',t.account,label+'Check the other account',t);
  if(c.excluded)continue;
  if(c.category==='Reimbursements'&&t.type==='income'){
   const m=meta.get(t.id),purchase=byId.get(m?.linked_purchase_id);
   if(!m?.linked_purchase_id){
    const pool=expenses.get(expenseKey(t.amount,c.subcategory))||[],who=merchant(t);
    const index=pool.findLastIndex(x=>x.date<=t.date&&days21(t.date,x.date)<=90&&who&&who===x.name&&
     (!m?.reimbursed_expense_subcategory||m.reimbursed_expense_subcategory===x.sub));
    if(index>=0)pool.splice(index,1);
    else add('Reimbursements without an exact expense',t.account,label+'Check the merchant, category or split',t);
   }else if(!purchase||purchase.type!=='expense')add('Reimbursements without an exact expense',t.account,label+'Check the linked purchase',t);
  }
  const name=merchant26(t.note||'');
  if(!name||!['Expense','Income'].includes(c.type))continue;
  const key=JSON.stringify([t.account,t.type,name]),prev=recent.get(key),path=[c.category,c.subcategory].filter(Boolean).join(' / ');
  if(prev&&prev.path!==path&&prev.n>=3)add('Classification changes',t.account,label+name+' · Previously '+prev.path+' · Now '+path,t);
  recent.set(key,{path,n:prev?.path===path?prev.n+1:1});
 }
 const dates=[...new Set(buys.map(t=>t.date))].sort(),balances=new Map();
 axis96LedgerSeries(s,dates).forEach((b,i)=>balances.set(dates[i],combinedBalances341(s,b.cash)));
 for(const t of buys)if(balances.get(t.date)[t.account]<0)
  add('Check purchase funding',t.account,t.date+' · '+t.symbol+' · Cash ended negative. Check deposits and fees',t);
 return groups;
}
function panel71(app){
 const z=app.state,s=z.data,groups=derived341(s,['quality71',v6Owner(z)],()=>issues71(s,z));
 return deck(sub(groups.size?'Possible issues only. Review before making changes.':'No issues flagged by these checks.'),
 ...[...groups].map(([name,rows])=>lazy18(name+' · '+rows.length,()=>deck(...rows.slice().reverse().map(r=>v6Row(r.name,r.detail,'Review',()=>{
  if(r.t)return app.setState({modal:{kind:'transactionDetail',item:r.t}});
  if(r.prices)return app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:r.account});
  app.go('transactions',{...activityDefaults,activityView:'list',activityAccount:r.account});
 }))))));
}

function patterns72(s,z,today=iso()){
 return derived341(s,['recurring87',v6Owner(z),today],()=>recurring87(s,z,today));
}
function recurring87(s,z,today){
 const scope=new Set(axis14Scope(s,z).map(a=>a.id)),map=planningMap34(s),accounts=new Map(s.accounts.filter(active54).map(a=>[a.id,a]));
 const key=r=>JSON.stringify([r.kind,r.account,r.to||'',merchant26(r.name)]),groups=new Map(),plans=new Map(planningSchedules34(s).filter(r=>!ended78(r,today)).map(r=>[key(r),r]));
 const ids=loanIds(s),out=new Map(),linked=new Set([...v82MetaIndex(s).values()].map(m=>m.linked_purchase_id).filter(Boolean));
 for(const t of axis20Ordered(s)){
  const account=map.get(t.account)||t.account;
  if(!scope.has(account)||t.date>today||days21(today,t.date)>1200||!(t.amount>0)||t.linkedEventId||linked.has(t.id))continue;
  let name=(t.note||'').trim(),kind=t.type,amount=t.amount,to='';
  if(kind==='transfer'){
   to=map.get(t.to)||t.to;
   const a=accounts.get(to);
   if(!a||to===account||!v6OwnerMatch(a,z))continue;
   name=(a.type==='Credit card'?'Payment · ':'Transfer · ')+a.name;
  }else if(kind==='buy'&&!isYield40(t.symbol)){
   name='Investment · '+t.symbol;kind='expense';amount=money(t.amount+(t.fee||0));
  }else if(['income','expense'].includes(kind)){
   const c=v90Hierarchy(s)?v90Activity(s,t,ids):null,category=c?.category||catName(s,t);
   if(c?(c.excluded||c.type!==(kind==='expense'?'Expense':'Income')||category==='Investments'):kind==='income'&&(isRecovery(category)||nonOperating.has(category)||reviewed(t)))continue;
   if(!name)name=[c?.subcategory,category].find(x=>x&&/salary|payroll|rent\b|insurance|interest|subscription/i.test(x));
  }else continue;
  if(!name||name.length>100)continue;
  const item={name,account,amount,kind,to},k=key(item);
  if(!groups.has(k))groups.set(k,new Map());
  const days=groups.get(k);
  days.set(t.date,{...item,amount:money((days.get(t.date)?.amount||0)+amount)});
 }
 for(const [k,days] of groups){
  const cadence=cadence70([...days.keys()]);if(!cadence||days21(today,cadence.start)>cadence.days*1.7)continue;
  const list=[...days.values()].slice(-7),last=list.at(-1),base=money(median70(list.slice(0,-1).map(r=>r.amount)));
  const changed=Math.abs(last.amount-base)>=Math.max(1,base*.1),saved=plans.get(k);
  if(saved&&(!changed||saved.paused))continue;
  let n=1;while(cadence.date(n)<=today)n++;
  const frequency=['weekly','biweekly','monthly','yearly'].includes(cadence.frequency)?cadence.frequency:'once';
  out.set(k,{...last,frequency,start:cadence.date(n),count:list.length,pattern:cadence.frequency,last:cadence.start,saved,
   change:changed?'Latest '+usd(last.amount)+' · Previous median '+usd(base):''});
 }
 return [...out.values()].sort((a,b)=>Number(!!b.change)-Number(!!a.change)||a.start.localeCompare(b.start));
}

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
window.FolioLedgerTest={displayQuantity,preview83,ended78,earningPhrase75,expected74,daily73,patterns72,issues71,outlook70,contributions70,cadence70,statement69,reconcile69,postTrade69,review69,phrase68,payout67,method67,group67,matches67,ungroup67,frequent67,fetchQuote,matched65,targetAssets65,window65,report65,assetBook65,assetReport65,performancePath65,comparison65,risk65,incomeScope65,axis79AllocationView,v103AccountAnalysis,travelMap27,chartGroups59,chartDates59,chartPeriod59,v111Pref,v111SetPref,editCategory56,preferences56,travel56,purchase55,purchaseAssets55,purchaseNumbers55,principal54,duplicateGroups54,changeDuplicate54,repeat54,trendModel47,sources412,earnings412,draft412,assets412,result41,timeline41,section41,productYield41,earningKinds40,household40,post40,balance40,products40,addProduct40,features40,configure40,forecastHistory35,duration35,investmentView35,budgetPct341,rate341,priceChange341,date341,liquidity341,combinedBalances341,v7API,importAccounts34,budgetStatus34,marketSnapshot34,coverage27,planningCash34,reward332,holdings33,growth33,defaults183,posting331,v105AccountGroups,indicators32,spendingIssue32,tileBox22,budgetGuide31,savingsChange31,history295,coinbase29,slide181,managed294,groups29,totals29,trading27,overdue27,flagged27,classify27,targetKey26,targetsFor26,analysisDates26,scheduleList26,merchant26,cashRows25,visibleCards24,unpaidCards23,safeCash23,spending24,homeLayout23,accountOverlap23,yield23,savingsYield23,orderedAccounts22,monthlyCash22,similar21,lines21,statementReview21,csv28,pdfRows28,pdfLines28,parse20,prepare20,suggest20,duplicates20,balanceDot192,accountViews192,savings191,lending19,preview19,batch183,lend183,slot183,incomeRecords182,incomeRange182,incomeSeries182,budgetSeries182,statusKind182,axis164PieLines,axis164PieName,axis164PieCaption,v110Chart,axis140TaxYear,axis140TaxScope,axis140TaxComparison,axis140MarkRevision,axis140ComputeActivityRows,axis130Projection,axis130RecordedInputs,axis120Split,axis120Bulk,axis120Import,axis120Reimbursements,axis120MarkExpected,axis120SubscriptionHistory,axis120MatchChange,axis120ScheduleFingerprint,axis111MonthlyReport,axis111ChecklistChange,axis110CashBase,axis110Spend,axis110Wealth,axis96LedgerSeries,axis95TemplateValid,axis95ChangeTemplates,axis95DescriptionSuggestion,axis95TransferMatches,axis95RecentChoices,axis95Duplicate,axis93ReturnParts,axis92LendingLiquidity,axis91ForecastScenario,axis90Brief,axis87SaveLending,axis87Draft,axis87Route,axis87RouteTrade,AXIS_RELEASE,axis80DashboardModel,axis80DistributionDetails,axis80BalanceSlide,axis80Snapshot,axis80Memo,historyCompute,history,v6NetHistory,axis79Tab,axis79ScopeId,axis79Items,axis79AssetCards,axis163SortAssets,axis163DailyPct,axis79AssetSlide,Axis79Carousel,Axis58Carousel,v88DistributionMap,axis78ImportAudit,axis78ReimbursementRows,axis78LinkReimbursement,axis77DuplicateDraft,axis77BudgetHistory,axis77EssentialSummary,axis77InvestmentBridge,axis65DeleteSubcategory,axis65MissingClassification,axis64Rename,axis64IdentityFields,axis64StatementLabel,axis63CategoryChange,axis63MissingRows,axis62EarningAssets,axis81SaleAssets,axis81TargetAssets,axis81RequireExisting,axis81TradeField,axis60BudgetPace,axis60Rebalance,axis60Overlap,axis51BudgetItems,axis50CategorySeries,axis50Color,Axis50Ring,axis48PeriodKey,axis48PeriodRange,axis48TravelRows,axis48AssignTrip,axis45MonthlySummary,axis43GoalRows,axis44Income,axis42Level,axis42Levels,axis41MonthProgress,axis41Signals,axis40ActivityTotals,axis40AccountMatches,axis40FilterCaption,axis34QuoteOutcomes,axis34PriceHeader,axis32AssetCards,axis32SortAssets,axis32Legend,axis32AccountInvestments,Axis32Carousel,axis31Validation,axis30ReportConsistency,axis25BarChart,axis25Lines,axis23Risk,axis24Simulate,axis24CashScenario,axis25ScheduleReview,axis22Insights,axis20Audit,axis20Ordered,axis20Transfers,axis151Month,axis151ActivityCalendar,axis15ReviewRows,axis15Suggestions,axis15Apply,axis15Duplicates,axis15StatementLedger,axis14Eligible,axis14Scope,axis14Projection,axis14Candidates,axis13Scope,axis13Range,axis13Flows,axis13Snapshots,axis13Report,axis121BudgetRange,axis121BudgetSummary,axis121HealthSummary,axis12Periods,axis12Rate,axis12WealthParts,axis12ComparableRanges,v113DashboardReturns,v111Growth,v111Status,v111AccountStatus,v111Reconcile,v111AssetColor,v111QuoteInfo,v109EarningsSource,v109ActivityAccountMatch,v89AccountLabel,v107Purpose,v107Owner,v107RecordOptions,v107EarningKind,v107EarningSub,v106Migrate,v106Event,v106EventDraft,v106AssetPerformance,v106SameFullExport,v105AccountGroups,v105FundPurchase,v103AccountRows,v102Migrate,v102Context,v102Effective,v102Rewards,v101AccountGrowth,v93Migration,v93ExpenseReport,v93PeriodTotals,v93TripTotals,v93SavingsReport,v92LendingMovement,v92Fingerprint,v92Enabled,v92LendingSummary,v92Migration,v91ActivityDistribution,v91MovementValue,v90Activity,v90Valid,v90Match,v90Categories,v90Subs,v90Hierarchy,v90Record,v891OrdinaryCategories,v891EditorOptions,v891ActivityCategories,v89QuickMatch,v89LoanFilter,v89IsLoan,v89Category,v89Subcategory,v89AccountOptions,v89Description,v89PostingDate,v89Amount,v88Treemap,v86Distribution,v6OwnerOptions,v83Cumulative,v83DateRange,v83ActivityRows,v82Hierarchy,v82Subcategory,v82SubOptions,v82CategoryTotals,v82RecordEdit,v82CheckMigration,v8PeriodComparison,v8AssetHistory,accountGainHistory,accountInvestmentSummary,receiptDate,accountPostingDate,dateMatches,ledgerTotal,scopedTransit,deleteCategory,normalizedBudgets,refineBroadCategory,budgetSpending,effectiveBudgets,categoryList,monthlyExpenseHistory,monthlyExpenseValue,isClassifiedExpense,categoryGroup,categoryItems,groupCategoryItems,groupedCategoryMatch,incomeCategoryMatch,loanDisplayTitle,budgetCategoryMatch,budgetDateRange,deleteTransactionRecords,balanceCorrectionPreview,clearPortfolioData,realAccounts,loanIds,isPersonalLoanMovement,matchesDisplayAccount,accountBalanceHistory,reconciliationPreview,ledger,validate,net,flow,money,importPreview,exchangeRows,exchangeCSV,history,mergeAccounts,changeCategory,breakdown,catName,categoryColor,canonical,accountReview,prepareAccounts,exchangeAccounts,performanceData,combinePerformance,performanceBuckets,portfolioAccounts,portfolioScope,lendingView,lendingAccounts,displayAccounts,lendingPerformanceRows,quoteTargets,applyQuoteRows,dailyObservations,quoteDate,dailyAssetHistory,latestSavedPrices,activePriceRows,portableExport,portableImport,chronological,reviewed};
})();
