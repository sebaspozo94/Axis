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
function axis21ActivityView(){try{return localStorage.getItem('axis-activity-view-v83')==='list'?'list':'calendar'}catch{return 'calendar'}}
function axis21RememberActivityView(view){try{localStorage.setItem('axis-activity-view-v83',view==='calendar'?'calendar':'list')}catch{}}
const activityDefaults={restore18:null,activityView:'list',activityFiltersOpen:false,activityCalendarDay:'',activityAdvanced:false,activityAccountDrill:false,activityMonth:null,activityYear:null,activitySubcategory:null,activityExpenseNet:false,activityGroupKind:'',activityIncomeDetail:false,activityBudgetNet:false,activityFrom:'',activityTo:'',activityAccount:'',activitySearch:'',activityPage:0,activityCategory:'',activityType:'',activityOwner:'',activityReview:false,activityMin:'',activityMax:'',activitySort:'date',activitySelected:[],activityBulk:false,activityInvestment:false,activityQuick:''};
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
function validate(s){if(s?.accounts?.some?.(a=>a?.cashEligible!==undefined&&typeof a.cashEligible!=='boolean'))throw Error('Invalid cash eligibility.');if(s?.activityAudit!==undefined)window.AxisActivityAudit.validate(s.activityAudit);if(s?.cashFlowSchedules!==undefined)window.AxisCashFlow.validate(s.cashFlowSchedules);if(s?.assetGroups!==undefined&&(!Array.isArray(s.assetGroups)||s.assetGroups.length>100||s.assetGroups.some(g=>!g||typeof g.id!=='string'||typeof g.name!=='string'||!g.name.trim()||g.name.length>80||!Array.isArray(g.symbols)||!g.symbols.length||g.symbols.length>500||g.symbols.some(x=>typeof x!=='string'||!x.trim()||x.length>100)||new Set(g.symbols).size!==g.symbols.length)||new Set(s.assetGroups.map(g=>g.id)).size!==s.assetGroups.length))throw Error('Invalid asset groups.');if(s?.rules&&(!Array.isArray(s.rules)||s.rules.some(r=>!r||typeof r.id!=='string'||typeof r.match!=='string'||!r.match.trim()||!['income','expense'].includes(r.kind)||typeof r.category!=='string')))throw Error('Invalid categorization rules.');if(s?.categories&&(!Array.isArray(s.categories)||s.categories.some(c=>!c||typeof c.name!=='string'||!c.name.trim()||c.name.length>100||!/^#[0-9a-f]{6}$/i.test(c.color)||!['income','expense','review'].includes(c.kind))||new Set(s.categories.map(c=>c.name)).size!==s.categories.length))throw Error('Invalid category registry.');if(!s||s.version!==2||!['accounts','transactions','holdings','targets','budgets','goals'].every(k=>Array.isArray(s[k]))||!s.plan)throw Error('Invalid or unsupported backup.');const valid=x=>typeof x==='number'&&Number.isFinite(x),str=x=>typeof x==='string'&&x.length<=500, unique=(arr,key)=>new Set(arr.map(x=>x[key])).size===arr.length; if(!unique(s.accounts,'id')||!unique(s.transactions,'id')||!unique(s.holdings,'id')||!unique(s.goals,'id')||new Set(s.targets.map(targetKey26)).size!==s.targets.length||!unique(s.budgets,'category'))throw Error('Duplicate records in backup.');for(const a of s.accounts)if(!a||!str(a.id)||!str(a.name)||!types.includes(a.type)||!valid(a.opening))throw Error('Invalid account.');for(const a of s.accounts){if(a.statementName!==undefined&&(typeof a.statementName!=='string'||a.statementName.length>100)||a.accountLast4!==undefined&&(typeof a.accountLast4!=='string'||a.accountLast4!==''&&!/^[0-9]{4}$/.test(a.accountLast4)))throw Error('Invalid account statement identity.');if(a.closed!==undefined&&typeof a.closed!=='boolean'||a.closed===true&&!a.archived||a.closedOn!==undefined&&(!a.closed||!validPostingDate(a.closedOn))||a.reconciledOn!==undefined&&(!validPostingDate(a.reconciledOn)||!valid(a.reconciledBalance)))throw Error('Invalid account lifecycle metadata.');if(a.reconciliationHistory!==undefined&&(!Array.isArray(a.reconciliationHistory)||a.reconciliationHistory.length>10000||a.reconciliationHistory.some(r=>!r||!validPostingDate(r.date)||!valid(r.balance)||r.verifiedAt!==undefined&&(typeof r.verifiedAt!=='string'||!Number.isFinite(Date.parse(r.verifiedAt))))))throw Error('Invalid statement verification history.');}const ids=new Set(s.accounts.map(a=>a.id));for(const t of s.transactions)if(!t||!str(t.id)||!str(t.note)||!str(t.category)||!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||!['income','expense','transfer','buy','sell','price','asset_transfer'].includes(t.type)||!ids.has(t.account)||!valid(t.amount)||(['price','asset_transfer'].includes(t.type)?t.amount!==0:t.amount<=0)||(['transfer','asset_transfer'].includes(t.type)&&(!ids.has(t.to)||t.to===t.account))||(['buy','sell','price','asset_transfer'].includes(t.type)&&(!str(t.symbol)||!t.symbol.trim()||!valid(t.units)||!valid(t.price)||!valid(t.fee)||t.fee<0||(t.type==='price'?(t.price<=0||t.units!==0):t.units<=0)||( ['buy','sell'].includes(t.type)&&(t.price<=0||t.amount!==money(t.units*t.price)||t.type==='sell'&&t.fee>t.amount)))))throw Error('Invalid transaction.');for(const t of s.transactions)if(v102Fields.some(k=>t[k]!==undefined)&&(t.type!=='income'||typeof t.earningsSourceAccount!=='string'||!ids.has(v102Parent(t.earningsSourceAccount))||!v102Kinds.has(t.earningsKind)||(t.earningsAttribution!==undefined&&!['auto-v1','explicit'].includes(t.earningsAttribution))))throw Error('Invalid earnings source metadata.');for(const t of s.transactions){if(t.earningsSourceAsset!==undefined&&(t.type!=='income'||!t.earningsSourceAccount||typeof t.earningsSourceAsset!=='string'||!t.earningsSourceAsset.trim()||t.earningsSourceAsset.length>100))throw Error('Invalid earnings source asset.');if(t.linkedEventId!==undefined&&(typeof t.linkedEventId!=='string'||!t.linkedEventId||t.linkedEventId.length>500||!['income','acquisition','funding'].includes(t.earningsEventRole)||!['cash','direct','reinvest','historical'].includes(t.earningsEventMode)||({income:'income',acquisition:'buy',funding:'transfer'})[t.earningsEventRole]!==t.type))throw Error('Invalid linked earnings record.');}for(const t of s.transactions)if(t.destinationDate!==undefined&&(t.type!=='transfer'||!validPostingDate(t.destinationDate)))throw Error('Invalid transfer receipt date.');for(const x of s.holdings)if(!x||!str(x.id)||!str(x.symbol)||![x.shares,x.price,x.cost].every(v=>valid(v)&&v>=0))throw Error('Invalid holding.');for(const x of s.targets)if((x.account!==undefined&&(!str(x.account)||!x.account))||!str(x.symbol)||!valid(x.weight)||x.weight<0||x.weight>100)throw Error('Invalid target.');for(const x of s.budgets)if(!str(x.category)||!valid(x.limit)||x.limit<=0)throw Error('Invalid budget.');for(const x of s.goals)if(!str(x.id)||!str(x.name)||!valid(x.target)||x.target<=0||!valid(x.saved)||x.saved<0)throw Error('Invalid goal.');if(!(s.plan.initial===null||valid(s.plan.initial)&&s.plan.initial>=0)||!valid(s.plan.monthly)||s.plan.monthly<0||!valid(s.plan.years)||s.plan.years<1||s.plan.years>60||!valid(s.plan.rate)||s.plan.rate<=-100||s.plan.rate>100||!valid(s.plan.inflation)||s.plan.inflation<=-100||s.plan.inflation>100)throw Error('Invalid projection settings.');validate40(s);ledger(s);return s}
function load(){return window.FolioVault.data}
const money=v=>Math.round((v+Number.EPSILON)*100)/100;
// Store position quantities in decimal atoms while calculating the ledger. The
// persisted transaction schema and original units/prices remain unchanged.
const QUANTITY_SCALE=24,DUST_TOLERANCE=1e-5;
function quantityAtoms(value){
 const [mantissa,exponent='0']=String(value).toLowerCase().split('e');
 const [whole,fraction='']=mantissa.split('.');
 const digits=BigInt(whole+fraction), shift=QUANTITY_SCALE+Number(exponent)-fraction.length;
 if(shift>=0)return digits*10n**BigInt(shift);
 const divisor=10n**BigInt(-shift);return (digits+divisor/2n)/divisor;
}
const atomQuantity=atoms=>Number(atoms.toString()+"e-"+QUANTITY_SCALE);
const negligiblePosition=(shares,price)=>shares<DUST_TOLERANCE&&shares*price<DUST_TOLERANCE;
const displayQuantity=v=>axis80Format({maximumFractionDigits:18,useGrouping:false}).format(v);
const compactQuantity=v=>{let a=Math.abs(v);if(a===0)return '0';let digits=a>=1000?2:a>=100?2:a>=1?3:a>=0.01?4:6;return axis80Format({maximumFractionDigits:digits,useGrouping:false}).format(v)};

const displayPrice=v=>axis80Format({style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:12}).format(v);

const labels={income:'Income / sale',expense:'Expense / purchase',transfer:'Transfer / card payment',buy:'Buy',sell:'Sell',price:'Price update',asset_transfer:'Asset transfer'};
const isDailyQuote=t=>t?.type==='price'&&String(t.id).startsWith('daily-quote-v1:');
const chronological=(a,b)=>a.date.localeCompare(b.date)||Number(isDailyQuote(a))-Number(isDailyQuote(b));
function latestSavedPrices(s,until=iso()){const latest=new Map();for(const t of s.transactions.filter(t=>t.type==='price'&&t.date<=until&&t.price>0).sort(chronological))latest.set(t.symbol,t);return [...latest.values()].sort((a,b)=>a.symbol.localeCompare(b.symbol));}
// Active prices are a derived view; closed assets remain in the original ledger.
function activePriceRows(s,until=iso()){const active=new Set(ledger(s,until).holdings.filter(h=>!productSymbol40(h.symbol)&&(!v92Enabled(s)||h.symbol!==lendingSymbol)).map(h=>h.symbol)),latest=new Map();for(const t of axis20Ordered(s)){if(t.date>until)break;if(active.has(t.symbol)&&['buy','sell','price'].includes(t.type)&&t.price>0)latest.set(t.symbol,t);}return [...active].sort((a,b)=>a.localeCompare(b)).map(symbol=>({symbol,observation:latest.get(symbol)||null}));}
const trade=t=>['buy','sell','price','asset_transfer'].includes(t);
function deleteTransactionRecords(s,ids){const removed=new Set(ids);if(!removed.size||[...removed].some(id=>!s.transactions.some(t=>t.id===id)))throw Error('Selection changed. Select the records again.');const next={...s,transactions:s.transactions.filter(t=>!removed.has(t.id))};if(s.classificationMetadata){const m=s.classificationMetadata;next.classificationMetadata={...m,records:(m.records||[]).filter(r=>!removed.has(r.transaction_id)).map(r=>removed.has(r.linked_purchase_id)?{...r,linked_purchase_id:'',review_note:((r.review_note||'')+' | Linked transaction deleted.').trim()}:r),...(Array.isArray(m.pending_financial_record_ids)?{pending_financial_record_ids:m.pending_financial_record_ids.filter(id=>!removed.has(id))}:{}),...(Array.isArray(m.accepted_financial_exceptions)?{accepted_financial_exceptions:m.accepted_financial_exceptions.filter(r=>!removed.has(r.transaction_id))}:{})};}delete next.lastImport;validate(next);return next;}
function balanceCorrectionPreview(s,p){if(!Array.isArray(p.originals)||!p.originals.length||!p.addition||!p.metadata||!Number.isFinite(p.expected_balance)||typeof p.as_of!=='string')throw Error('Invalid balance correction.');const a=s.accounts.find(a=>a.name===p.account),names=new Map(s.accounts.map(a=>[a.id,a.name]));if(!a)throw Error('Correction account not found.');const named=t=>({...t,account:names.get(t.account),...(t.to?{to:names.get(t.to)}:{})}),orig=new Map(p.originals.map(t=>[t.id,t])),current=new Map(s.transactions.map(t=>[t.id,t]));if(orig.size!==p.originals.length||orig.has(p.addition.id)||p.addition.account!==p.account||p.addition.category!=='Reconciliation adjustment'||!['expense','income'].includes(p.addition.type)||p.metadata.transaction_id!==p.addition.id||p.addition.date!==p.as_of||p.originals.some(t=>t.account!==p.account||t.type!=='expense'))throw Error('Invalid correction records.');let remove=[];for(const [id,t] of orig){const existing=current.get(id);if(existing){if(fingerprint(named(existing))!==fingerprint(t))throw Error('Original differs: '+id+'. No changes made.');remove.push(id);}}const existing=current.get(p.addition.id);if(existing&&fingerprint(named(existing))!==fingerprint(p.addition))throw Error('Existing adjustment differs. No changes made.');if(!remove.length&&existing)return {next:s,already:true,count:0,newAccounts:0};let next=remove.length?deleteTransactionRecords(s,remove):s;if(!existing){const result=importPreview({...next,autoRules:false},JSON.stringify([p.addition]),true);if(result.added.length!==1)throw Error('Adjustment was not added. No changes made.');next={...result.next};if(s.autoRules===undefined)delete next.autoRules;else next.autoRules=s.autoRules;if(next.classificationMetadata)next.classificationMetadata={...next.classificationMetadata,records:[...(next.classificationMetadata.records||[]),p.metadata]};}const b=ledger(next,p.as_of).balances[a.id];if(money(b)!==money(p.expected_balance))throw Error('Corrected balance would be '+usd(b)+' instead of '+usd(p.expected_balance)+'. Review newer records before applying. No changes made.');const before=ledger(s),after=ledger(next);for(const k of Object.keys(before.balances))if(k!==a.id&&before.balances[k]!==after.balances[k])throw Error('Other account would change.');if(JSON.stringify(before.holdings)!==JSON.stringify(after.holdings)||before.realized!==after.realized)throw Error('Investment records would change.');validate(next);return {next,already:false,count:remove.length+Number(!existing),newAccounts:0,balanceCorrection:true,message:'Remove '+remove.length+' duplicate records and '+(existing?'retain':'add')+' the documented '+usd(p.addition.amount)+' balance-only adjustment? '+p.account+' balance as of '+p.as_of+': '+usd(ledger(s,p.as_of).balances[a.id])+' → '+usd(b)+'. Other accounts and investments are unchanged. This change may synchronize to your other devices.'};}
function clearPortfolioData(s){if(s.transactions.some(t=>t.product40&&t.type==='buy'&&t.symbol!==t.product40))throw Error('Review linked lending rewards before clearing market investments.');const removed=new Set(s.transactions.filter(t=>trade(t.type)&&(!productSymbol40(t.symbol)&&(!v92Enabled(s)||t.symbol!==lendingSymbol))).map(t=>t.id));let next={...s,transactions:s.transactions.filter(t=>!removed.has(t.id)),holdings:[]};if(s.classificationMetadata){const m=s.classificationMetadata;next.classificationMetadata={...m,records:(m.records||[]).filter(r=>!removed.has(r.transaction_id)),...(Array.isArray(m.pending_financial_record_ids)?{pending_financial_record_ids:m.pending_financial_record_ids.filter(id=>!removed.has(id))}:{})};}delete next.lastImport;validate(next);return next;}
const receiptDate=t=>t.type==='transfer'?(t.destinationDate||t.date):t.date;
const validPostingDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d<=iso();
const accountPostingDate=(t,account)=>t.type==='transfer'&&account===t.to?receiptDate(t):t.date;
const dateMatches=(t,from,to,account)=>{const inRange=d=>(!from||d>=from)&&(!to||d<=to);return t.type==='transfer'&&!account?inRange(t.date)||inRange(receiptDate(t)):inRange(accountPostingDate(t,account));};
const dateLabel=t=>t.type==='transfer'&&receiptDate(t)!==t.date?t.date+' sent · '+receiptDate(t)+' received':t.date;
function scopedTransit(l,ids){return money((l.inTransit||[]).filter(t=>!ids||(ids.has(t.account)&&ids.has(t.to))).reduce((v,t)=>v+t.adjustment,0));}
function ledgerTotal(l,ids){return money(Object.entries(l.balances).reduce((v,[k,b])=>v+(!ids||ids.has(k)?b:0),0)+scopedTransit(l,ids));}
// reuse chronological order for immutable transaction arrays. All edits replace the array.
const axis20OrderCache=new WeakMap(),axis20TransferCache=new WeakMap();
function axis20Ordered(s){const ts=s.transactions,hit=axis20OrderCache.get(ts);if(hit&&hit.length===ts.length)return hit.rows;const rows=ts.slice().sort(chronological);axis20OrderCache.set(ts,{length:ts.length,rows});return rows;}
function axis20Transfers(rows){const hit=axis20TransferCache.get(rows);if(hit&&hit.length===rows.length)return hit.transfers;const transfers=rows.filter(t=>t.type==='transfer');axis20TransferCache.set(rows,{length:rows.length,transfers});return transfers;}
function axis96Replay(s,dates,ordered,incremental,onSale=null){
 const quoteKey=x=>x.symbol===lendingSymbol?posKey(x.account,x.symbol):x.symbol;const cash=Object.fromEntries(s.accounts.map(a=>[a.id,money(a.opening)])), positions=new Map(), quotes=new Map(), unitAtoms=new Map(),realizedByAccount={},realizedByPosition={};let realized=0;
 const get=(account,symbol)=>{const k=JSON.stringify([account,symbol]);if(!positions.has(k))positions.set(k,{account,symbol,shares:0,basis:0});const p=positions.get(k);if(!unitAtoms.has(p))unitAtoms.set(p,0n);return p};
 const setUnits=(p,atoms)=>{unitAtoms.set(p,atoms);p.shares=atomQuantity(atoms)};
 const move=(a,v)=>{cash[a]=money(cash[a]+v)};
 const rows=ordered||axis20Ordered(s),transfers=axis20Transfers(rows),out=[];let cursor=0,transferCursor=0;
 // Keep only transfers with exactly one posted leg between snapshots.
 // Index order preserves the single-date ledger's transfer ordering.
 const legs=[],pending=new Set();
 if(incremental){
  for(let i=0;i<transfers.length;i++){
   const t=transfers[i];
   legs.push({date:t.date,account:t.account,amount:-t.amount,i},{date:receiptDate(t),account:t.to,amount:t.amount,i});
  }
  legs.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
 }
 for(const until of dates){
 const inTransit=[];
 if(incremental){
  while(transferCursor<legs.length&&legs[transferCursor].date<=until){
   const leg=legs[transferCursor++];
   move(leg.account,leg.amount);
   if(!pending.delete(leg.i))pending.add(leg.i);
  }
 }
 const unsettled=incremental?[...pending].sort((a,b)=>a-b).map(i=>transfers[i]):transfers;
 for(const t of unsettled){
  const sent=t.date<=until,received=receiptDate(t)<=until;
  if(!incremental){if(sent)move(t.account,-t.amount);if(received)move(t.to,t.amount);}
  if(sent!==received)inTransit.push({id:t.id,account:t.account,to:t.to,sourceDate:t.date,destinationDate:receiptDate(t),amount:t.amount,adjustment:sent?t.amount:-t.amount});
 }
 for(;cursor<rows.length;cursor++){const t=rows[cursor];if(t.date>until)break;
  if(t.type==='income')move(t.account,t.amount);
  if(t.type==='expense')move(t.account,-t.amount);
  if(!trade(t.type))continue;
  if(t.type==='price'){quotes.set(quoteKey(t),t.price);continue}
  const p=get(t.account,t.symbol);
  if(t.type==='buy'){move(t.account,-t.amount-t.fee);setUnits(p,unitAtoms.get(p)+quantityAtoms(t.units));p.basis+=t.amount+t.fee;quotes.set(quoteKey(t),t.price);continue}
  if(p.shares<=0||t.units>p.shares+Math.max(1e-15,p.shares*1e-12))throw Error(`Not enough ${t.symbol} units in the source account on ${t.date}. Check the transaction history.`);
  const available=unitAtoms.get(p),requested=quantityAtoms(t.units),taken=requested>available?available:requested;const basis=taken===available?p.basis:p.basis*(Number(taken)/Number(available));setUnits(p,available-taken);p.basis-=basis;if(unitAtoms.get(p)===0n){p.basis=0}
  if(t.type==='sell'){move(t.account,t.amount-t.fee);const gain=t.amount-t.fee-basis;if(onSale)onSale(t,basis,gain);realized+=gain;realizedByAccount[t.account]=(realizedByAccount[t.account]||0)+gain;const k=JSON.stringify([t.account,t.symbol]);realizedByPosition[k]=(realizedByPosition[k]||0)+gain;quotes.set(quoteKey(t),t.price)}
  if(t.type==='asset_transfer'){const dest=get(t.to,t.symbol);setUnits(dest,unitAtoms.get(dest)+taken);dest.basis+=basis}
 }
 const holdings=[...positions.values()].filter(p=>p.shares>0&&!negligiblePosition(p.shares,quotes.get(quoteKey(p))||0)).map(p=>({...p,price:quotes.get(quoteKey(p))||0,cost:p.basis/p.shares,value:money(p.shares*(quotes.get(quoteKey(p))||0))}));
 const balances={...cash};for(const p of holdings)balances[p.account]=money(balances[p.account]+p.value);
 out.push({cash:{...cash},holdings,balances,inTransit,realized:money(realized),realizedByAccount:{...realizedByAccount},realizedByPosition:{...realizedByPosition}});
 }
 return out;
}
// read-only view revision cache. Uncommitted candidates and explicit replay orders remain uncached.
// Computed views belong to one immutable render revision. Drafts and validation
// use fresh results. Bound retained periods independently of the screen caches.
function derived341(s,key,compute){
 const rev=axis140ViewRevision(s);
 if(!rev)return compute();
 return F6.boundedCache(rev.derived??=new Map(),JSON.stringify([iso(),...key]),compute,64);
}
const axis140ViewRevisions=new WeakMap();
function axis140MarkRevision(s){const hit=axis140ViewRevisions.get(s);if(!hit||hit.accounts!==s.accounts||hit.transactions!==s.transactions||hit.metadata!==s.classificationMetadata||hit.transactionCount!==s.transactions.length||hit.accountCount!==s.accounts.length)axis140ViewRevisions.set(s,{accounts:s.accounts,transactions:s.transactions,metadata:s.classificationMetadata,transactionCount:s.transactions.length,accountCount:s.accounts.length,ledger:new Map(),index:null,lending:null});}
function axis140ViewRevision(s){const r=axis140ViewRevisions.get(s);return r&&r.accounts===s.accounts&&r.transactions===s.transactions&&r.metadata===s.classificationMetadata&&r.transactionCount===s.transactions.length&&r.accountCount===s.accounts.length?r:null;}
function axis140LedgerCopy(x){return {...x,cash:{...x.cash},balances:{...x.balances},holdings:x.holdings.map(h=>({...h})),inTransit:x.inTransit.map(t=>({...t})),realizedByAccount:{...x.realizedByAccount},realizedByPosition:{...x.realizedByPosition}};}
function ledger(s,until='9999-99-99',ordered=null){const r=!ordered&&axis140ViewRevision(s);if(!r)return axis96Replay(s,[until],ordered,false)[0];return axis140LedgerCopy(F6.boundedCache(r.ledger,until,()=>axis96Replay(s,[until],null,false)[0],8));}
function axis140FindTransaction(s,key){const r=axis140ViewRevision(s);if(!r)return s.transactions.find(t=>t.id===key);if(!r.index)r.index=new Map(s.transactions.map(t=>[t.id,t]));return r.index.get(key);}
// For cent-exact cash values, addition order is immaterial within this conservative bound.
// Fractional-cent fees or unusually large totals use the original per-date replay.
function axis96LedgerSeries(s,dates,ordered=axis20Ordered(s)){
 if(dates.length===1&&ordered===axis20Ordered(s))return [ledger(s,dates[0])];
 if(dates.length<2||dates.some((d,i)=>i>0&&d<dates[i-1]))return dates.map(d=>ledger(s,d,ordered));
 let sum=0;const safe=v=>Number.isFinite(v)&&money(v)===v&&(sum+=Math.abs(v))<=1e9;
 if(!s.accounts.every(a=>safe(a.opening))||!ordered.every(t=>safe(t.amount)&&(!['buy','sell'].includes(t.type)||safe(t.fee))))return dates.map(d=>ledger(s,d,ordered));
 return axis96Replay(s,dates,ordered,true);
}
function balances(s,until='9999-99-99'){return ledger(s,until).balances}
function net(s,until){return ledgerTotal(ledger(s,until))}
const historyCache=new WeakMap();
function history(s,period,from,to){const cacheKey=JSON.stringify([period,from,to,iso()]);let cache=historyCache.get(s);if(!cache){cache=new Map();historyCache.set(s,cache);}return F6.boundedCache(cache,cacheKey,()=>historyCompute(s,period,from,to),6);}
function historyCompute(s,period,from,to,ids){
 const end=iso(),ordered=axis20Ordered(s);
 let first=end;
 if(period==='all'||(period==='custom'&&!from)){
  for(const t of ordered){
   if(t.date<first)first=t.date;
   if(receiptDate(t)<first)first=receiptDate(t);
  }
 }
 // The first point is the closing balance before the first included day.
 const b=period==='custom'&&to&&to<end?to:end;
 const startDay=period==='custom'?from||first:period==='all'?first:period==='ytd'?end.slice(0,4)+'-01-01':null;
 if(startDay&&startDay>b)return null;
 const a=startDay?dayShift(startDay,-1):daysAgo(period);
 const start=Date.parse(a+'T00:00:00Z'),span=(Date.parse(b+'T00:00:00Z')-start)/86400000,steps=Math.min(span,365);
 const dates=Array.from({length:steps+1},(_,i)=>new Date(start+Math.round(span*i/Math.max(1,steps))*86400000).toISOString().slice(0,10));
 if(dates.length===1)dates.push(dates[0]);
 const vals=axis96LedgerSeries(s,dates,ordered).map(l=>ledgerTotal(l,ids));
 return {a,b,dates,vals};
}
const sig3=v=>axis80Format({maximumSignificantDigits:3,useGrouping:false}).format(v);
function txPrimary(t){if(t.type==='price')return '$'+sig3(t.price);if(t.type==='asset_transfer')return sig3(t.units);return (t.type==='buy'||t.type==='expense'?'-':t.type==='sell'||t.type==='income'?'+':'')+usd(t.type==='buy'?t.amount+t.fee:t.type==='sell'?t.amount-t.fee:t.amount)}
function txSecondary(t){return t.type==='price'?t.symbol:['buy','sell','asset_transfer'].includes(t.type)?sig3(t.units)+' '+t.symbol:''}

// Market quotes are valuation events, not trades or cash movements.
const quoteCrypto=new Set(['BTC','ETH','SOL','ATOM','MORPHO','CBETH','USDC','USDT','ADA','AVAX','LINK','DOGE','XRP','LTC','BCH','UNI','AAVE','ALGO','ETC','XLM','NEAR','FIL','SUI','APT','HBAR','ARB','OP']);
const quoteStockTypes=new Set(['Brokerage','401(k)','IRA','Roth IRA','HSA']);
function quoteTargets(s,until=iso()){const groups=new Map(),types=new Map(s.accounts.map(a=>[a.id,a.type]));for(const h of ledger(s,until).holdings){if(productSymbol40(h.symbol)||v92Enabled(s)&&h.symbol===lendingSymbol)continue;let g=groups.get(h.symbol);if(!g){g={symbol:h.symbol,account:h.account,old:h.price,kinds:new Set()};groups.set(h.symbol,g)}g.kinds.add(types.get(h.account)==='Crypto'?'crypto':quoteStockTypes.has(types.get(h.account))?'stock':'manual')}
return [...groups.values()].sort((a,b)=>a.symbol.localeCompare(b.symbol)).map(g=>({...g,kind:g.kinds.size!==1||g.symbol==='ANT'&&!g.kinds.has('stock')?'manual':g.kinds.has('crypto')?(quoteCrypto.has(g.symbol)?'crypto':'manual'):g.kinds.has('stock')&&/^[A-Z][A-Z0-9.\-]{0,14}$/.test(g.symbol)?'stock':'manual'}))}
async function fetchQuote(target,key,request=fetch){let {symbol,kind}=target;const fail=reason=>({...target,reason});if(kind==='manual')return fail('Manual price required');if(kind==='stock'&&!key)return fail('Stock API key required');let ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);try{const url=kind==='crypto'?'https://api.coinbase.com/v2/prices/'+encodeURIComponent(symbol)+'-USD/spot':'https://finnhub.io/api/v1/quote?symbol='+encodeURIComponent(symbol)+'&token='+encodeURIComponent(key);const r=await request(url,{signal:ctrl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});if(!r.ok)return fail(r.status===429?'Rate limit reached':r.status===401||r.status===403?'Provider access denied':'Quote unavailable');const j=await r.json();let value,asOf,source;if(kind==='crypto'){if(j.data?.base!==symbol||j.data?.currency!=='USD')return fail('Currency or symbol mismatch');value=Number(j.data.amount);asOf=new Date().toISOString();source='Coinbase spot'}else{value=Number(j.c);const ts=Number(j.t)*1000;if(!Number.isFinite(ts)||ts<=0||ts>Date.now()+300000||Date.now()-ts>7*86400000)return fail('Missing or stale market timestamp');asOf=new Date(ts).toISOString();source='Finnhub US quote'}if(!Number.isFinite(value)||value<=0)return fail('No valid positive price');return {...target,value,asOf,source}}catch(e){return fail(e.name==='AbortError'?'Request timed out':'Network or provider error')}finally{clearTimeout(timer)}}
// Store one automatic valuation per symbol and observation date. Never create missing daily prices.
const dailyQuoteId=(symbol,date)=>'daily-quote-v1:'+date+':'+symbol;
const quoteTime=t=>Date.parse((t?.note||'').match(/Quote time UTC: ([^ |]+)/)?.[1]||'')||0;
function quoteDate(q,today){if(q.kind==='crypto')return today;let parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(q.asOf));let d=Object.fromEntries(parts.map(x=>[x.type,x.value]));return d.year+'-'+d.month+'-'+d.day;}
function applyQuoteRows(s,rows,today=iso()){
 let eligible=new Map(quoteTargets(s,today).map(x=>[x.symbol,x])),byId=new Map(s.transactions.map(t=>[t.id,t])),updates=new Map(),historical=new Map();
 for(const q of rows){let h=eligible.get(q.symbol);if(!h||h.kind!==q.kind||!q.source||!Number.isFinite(Date.parse(q.asOf))||!Number.isFinite(q.value)||q.value<=0)continue;
 let d=quoteDate(q,today);if(d>today||q.symbol==='ANT'&&d<'2026-11-19')continue;
 // On a weekend, a stock quote may belong to a prior session; only record it if a position or trade existed then.
 if(d!==today){if(!historical.has(d))historical.set(d,new Set(ledger(s,d).holdings.map(x=>x.symbol)));if(!historical.get(d).has(q.symbol)&&!s.transactions.some(t=>t.date===d&&t.symbol===q.symbol&&['buy','sell'].includes(t.type)))continue;}
 const k=dailyQuoteId(q.symbol,d),prev=updates.get(k)||byId.get(k),stamp=Date.parse(q.asOf);if(prev&&quoteTime(prev)>=stamp)continue;
 const t={id:k,date:d,type:'price',account:prev?.account||h.account,symbol:q.symbol,units:0,price:q.value,fee:0,amount:0,category:'Update market price',note:q.source+' | Quote time UTC: '+q.asOf+' | Daily snapshot'};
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
const posKey=(a,s)=>JSON.stringify([a,s]);
const dayShift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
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
const lendingSymbol='SIRLOINUSDC';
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
// Historical lifetime trading gains for one displayed investment account.
// Replay the same average-cost ledger at each end-of-day cutoff; never use future quotes.
const accountGainCache=new WeakMap();
function accountGainHistory(s,a,period=30,end=iso()){
 let cache=accountGainCache.get(s);if(!cache){cache=new Map();accountGainCache.set(s,cache)}
 const key=JSON.stringify([a.id,period,end]);if(cache.has(key))return cache.get(key);
 const source=a.virtualLending?a.parent:a.id,split=!a.virtualLending&&lendingAccounts(s).some(x=>x.parent===a.id),symbolMatches=sym=>a.virtualLending?sym===lendingSymbol:!productSymbol40(sym)&&(!split||sym!==lendingSymbol);
 const events=s.transactions.filter(t=>trade(t.type)&&t.date<=end).slice().sort(chronological),first=events.find(t=>t.type!=='price'&&(t.account===source||t.to===source)&&symbolMatches(t.symbol))?.date;
 const start=period==='all'?(first?dayShift(first,-1):end):dayShift(end,-Number(period)),dates=[],total=[],realized=[],unrealized=[];
 for(let d=start;d<=end;d=dayShift(d,1)){
  const l=ledger(s,d,events),hs=l.holdings.filter(h=>h.account===source&&symbolMatches(h.symbol)),value=money(hs.reduce((v,h)=>v+h.value,0)),basis=hs.reduce((v,h)=>v+h.basis,0);
  let gain=l.realizedByAccount[source]||0;const lendingGain=l.realizedByPosition[posKey(source,lendingSymbol)]||0;if(a.virtualLending)gain=lendingGain;else{if(split)gain-=lendingGain;for(const p of a.products40||[])gain-=l.realizedByPosition[posKey(source,p.id)]||0;}
  dates.push(d);realized.push(money(gain));unrealized.push(money(value-basis));total.push(money(value-basis+gain+(a.virtualLending?v102Rewards(s,a.id,d):0)));
 }
 const result={dates,total,realized,unrealized,first:first||null};cache.set(key,result);return result;
}
function accountGainCard(app,a){
 const s=app.state.data,z=app.state,period=z.detailPeriod||z.detailGainPeriod||30,mode=['total','realized','unrealized'].includes(z.detailGainMode)?z.detailGainMode:'total',h=accountGainHistory(s,a,period),values=h[mode],labels=[h.dates[0],h.dates[Math.floor(h.dates.length/2)],h.dates.at(-1)],current=values.at(-1);
 return $('section',{className:'card account-gain-history'},$('div',{className:'card-head'},$('div',null,$('h2',null,'Gain / loss history'),$('p',{className:'muted'},a.virtualLending?'Total includes distributed lending rewards; realized/unrealized show trading components':'Cumulative trading gains · this account only'))),$('div',{className:'segmented'},[7,30,90,365,'all'].map(v=>button(v==='all'?'All':v===365?'1Y':v+'D',()=>app.setState({detailGainPeriod:v}),period===v?'selected':'text',{'aria-pressed':period===v}))),$('div',{className:'segmented account-gain-modes'},[['total','Total'],['realized','Realized'],['unrealized','Unrealized']].map(([v,label])=>button(label,()=>app.setState({detailGainMode:v}),mode===v?'selected':'text',{'aria-pressed':mode===v}))),$('div',{className:'account-gain-history-value'},$('b',{className:current>=0?'positive':'negative'},v6Sign(current))),h.first?chart(values,labels,h.dates):$('p',{className:'empty'},'No recorded trades yet.'),fold('Calculation details',$('small',{className:'muted'},a.virtualLending?'Total includes attributed distributed rewards through each date. Rewards do not change redeemable balance or realized/unrealized trading gains. Missing daily prices use the last recorded quote.':'Lifetime cumulative trading gains at each date. Realized gains include closed positions; unrealized gains use remaining average cost. Fees included. Cash transfers and separately recorded income excluded. Missing daily prices use the last recorded quote.')));
}
function accountInvestmentCard(s,a,l,app){if(app)return axis32AccountInvestments(s,a,l,app);const x=accountInvestmentSummary(s,a,l),gain=(label,v)=>$('div',null,$('small',null,label),$('b',{className:color181(v)},v6Sign(v))),positive=x.holdings.filter(h=>h.value>0),sum=positive.reduce((v,h)=>v+h.value,0);let offset=0;const parts=positive.map((h,i)=>{const start=offset;offset+=100*h.value/sum;return axis101AssetColor(h.symbol)+' '+start+'% '+offset+'%'});const colorMap=new Map(positive.map(h=>[h.symbol,axis101AssetColor(h.symbol)]));return card('Holdings & performance','Current allocation · lifetime trading gains', $('div',{className:'account-investment-performance'},!app&&$('div',{className:'account-gain-total'},gain('Total trading gain / loss',x.total)),$('div',{className:'v6-pair'},gain('Unrealized',x.unrealized),gain('Realized',x.realized))),x.holdings.length>0&&(app?v110HoldingsChart(positive,app,a):$('div',{className:'v6-allocation-wheel'},$('div',{className:'donut',role:'img','aria-label':'Asset allocation by market value',style:{background:sum?'conic-gradient('+parts.join(',')+')':'var(--track)'}},$('div',null,$('span',null,'HOLDINGS'),$('b',null,usd(x.value)))))),...x.holdings.map(h=>$(app?'button':'div',{className:'account-investment-row'+(app?' v8-asset-link':''),key:h.symbol,...(app?{type:'button',onClick:()=>app.go('assetDetail',{perfAccount:a.id,perfSelected:h.symbol,assetRange:30}), 'aria-label':'Open '+h.symbol}: {})},$('i',{style:{background:colorMap.get(h.symbol)||'var(--track)'}}),$('div',{className:'account-investment-name'},$('b',null,h.symbol),$('small',null,displayQuantity(h.shares)+' units · '+h.weight.toFixed(1)+'%'),$('small',null,'Realized: ', $('span',{className:h.realized>=0?'positive':'negative'},v6Sign(h.realized))),v111PriceBadge(s,h.symbol)),$('div',{className:'account-investment-value'},$('b',null,usd(h.value)),$('small',{className:h.unrealized>=0?'positive':'negative'},v6Sign(h.unrealized)+' unrealized'),app&&$('small',{className:'muted'},'Details ›')))),!x.holdings.length&&$('p',{className:'empty'},'No open positions.'),x.closed.length>0&&fold('Closed positions · realized gains',...x.closed.map(h=>app?v6Row(h.symbol,'Closed position',v6Sign(h.realized),()=>app.go('assetDetail',{perfAccount:a.id,perfSelected:h.symbol,assetRange:30})):$('div',{className:'cash-row',key:h.symbol},$('span',null,h.symbol),$('b',{className:h.realized>=0?'positive':'negative'},v6Sign(h.realized))))),$('small',{className:'muted'},'Allocation excludes cash. Tap an asset for its history.'));
}
function portfolioScope(s,selected){return portfolioAccounts(s).some(a=>a.id===selected)?selected:''}
function performanceBuckets(rows,mode,groups,accounts){let m=new Map();const put=(id,name,r)=>{if(!m.has(id))m.set(id,{id,name,rows:[]});m.get(id).rows.push(r)};for(const r of rows){if(mode==='account')put(r.account,accounts.get(r.account)||r.account,r);else if(mode==='asset')put(r.symbol,r.symbol,r);else for(const g of groups)if(g.symbols.includes(r.symbol))put(g.id,g.name,r);}if(mode==='group')for(const g of groups)if(!m.has(g.id))m.set(g.id,{id:g.id,name:g.name,rows:[]});return [...m.values()]}

function txDisplay(t){return txPrimary(t)+(txSecondary(t)?' · '+txSecondary(t):'')}
function flow(s,m){let ts=s.transactions.filter(t=>t.date.slice(0,7)===m&&t.date<=iso());return {income:ts.filter(t=>t.type==='income').reduce((a,t)=>a+t.amount,0),expense:ts.filter(t=>t.type==='expense').reduce((a,t)=>a+t.amount,0),ts}}

const AXIS_RELEASE='V48.0';

const pages=[['overview','Dashboard'],['accounts','Accounts'],['transactions','Activity'],['budget','Budget'],['more','Settings'],['planning','Planning'],['investments','Investments'],['valuations','Asset prices'],['analytics','Reports'],['plan','Savings goals'],['cashflow','Cash flow'],['settings','Settings'],['appearance','Appearance'],['sync','Synchronization'],['exchangePage','Import & export'],['accountTools','Account tools'],['categoryTools','Categories & rules'],['review','Reconciliation'],['loans','Loans & receivables'],['backupTools','Vault & backups'],['customize','Customize Home'],['accountDetail','Account detail'],['loanDetail','Loan detail'],['assetDetail','Asset detail'],['health','Financial health'],['dataHealth','Database health'],['overviewTools','Net worth analysis'],['portfolioTools','Portfolio tools']];
const mainPages=[['overview','Dashboard'],['transactions','Activity'],['accounts','Accounts'],['investments','Investments'],['planning','Planning']], iconPaths={overview:['M3 10 12 3l9 7','M5 9v12h14V9','M9 21v-7h6v7'],accounts:['M3 6h18v14H3z','M3 10h18','M15 15h3'],transactions:['M4 7h16l-4-4','M20 17H4l4 4','M20 7l-4 4','M4 17l4-4'],budget:['M11 3a9 9 0 1 0 10 10H11z','M14 3v7h7a8 8 0 0 0-7-7z'],more:['M5 12h.01','M12 12h.01','M19 12h.01'],investments:['M3 19h18','M4 15l6-6 4 4 6-8','M15 5h5v5'],analytics:['M4 20V10','M10 20V4','M16 20v-7','M22 20H2'],plan:['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18','M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10','M12 12h.01'],settings:['M4 7h16','M4 12h16','M4 17h16','M8 5v4','M16 10v4','M10 15v4'],sync:['M20 8a8 8 0 0 0-13-3L4 8','M4 3v5h5','M4 16a8 8 0 0 0 13 3l3-3','M20 21v-5h-5'],exchangePage:['M12 3v13','M5 9l7 7 7-7','M4 17v4h16v-4'],accountTools:['M3 6h18v14H3z','M3 10h18','M15 15h3'],categoryTools:['M3 3h9l9 9-9 9-9-9z','M7 7h.01'],review:['M4 3h16v18H4z','M8 8h8','M8 12h8','M8 16h5'],backupTools:['M5 10h14v11H5z','M8 10V7a4 4 0 0 1 8 0v3','M12 14v3'],customize:['M3 3h8v8H3z','M13 3h8v5h-8z','M13 10h8v11h-8z','M3 13h8v8H3z'],expense:['M12 4v16','M5 13l7 7 7-7'],income:['M12 20V4','M5 11l7-7 7 7'],add:['M12 5v14','M5 12h14']};
const navIcon=key=>$('span',{className:'nav-icon','aria-hidden':true},$('svg',{viewBox:'0 0 24 24'},(iconPaths[key]||iconPaths.settings).map((d,i)=>$('path',{d,key:i}))));
const dashboardDefaults=['assets','liabilities','income','expenses','surplus','accounts','activity'];const dashboardOptions=[['assets','Assets'],['liabilities','Liabilities'],['income','Monthly income'],['expenses','Monthly spending'],['surplus','Net savings / surplus'],['investments','Investment value'],['cash','Cash & savings'],['review','Needs review'],['distribution','Asset allocation'],['accounts','Account balances'],['activity','Recent activity']];function dashboardPrefs(){try{let p=JSON.parse(localStorage.getItem('folio-dashboard-v5')||'null');return Array.isArray(p)?[...new Set(p.map(x=>x==='savingsRate'?'surplus':x))].filter(x=>dashboardOptions.some(y=>y[0]===x)):dashboardDefaults.slice()}catch{return dashboardDefaults.slice()}};
const fold=(title,...content)=>$('details',{className:'collapse'},$('summary',null,title),$('div',{className:'stack'},...content));

const button=(label,fn,cls='secondary',props={})=>$('button',{type:'button',className:'btn '+cls,onClick:fn,...props},label);
// Keep a hidden manual amount mounted so linking a goal never discards an earlier value.
class Conditional24 extends R.Component{
 constructor(p){super(p);this.state={value:p.value}}
 render(){const {label,name,options,match,children}=this.props;
 return $('div',{className:'stack'},field(label,name,{options,value:this.state.value,required:false,onChange:e=>this.setState({value:e.target.value})}),
  $('div',{hidden:this.state.value!==match},children))}
}
const field=(label,name,opts={})=>$('label',{className:'field',key:name},$('span',null,label),opts.options?$('select',{name,onChange:opts.onChange,defaultValue:opts.value??opts.options[0]?.value,required:opts.required!==false},opts.groupKind?categorySelectOptions(opts.options,opts.groupKind,opts.data):opts.options.map(o=>$('option',{key:o.value??o,value:o.value??o},o.label??o))):$('input',{name,type:opts.type||'text',defaultValue:opts.value??'',required:opts.required!==false,placeholder:opts.placeholder,min:opts.min,max:opts.max,step:opts.step,maxLength:opts.maxLength||100,autoComplete:'off'}));
function amountField(value,onChange,{step,max}){
 return $('label',{className:'field'},$('span',null,'Amount · USD'),
  $('span',{className:'axis100-amount-input'},$('span',{'aria-hidden':true},'$'),
   $('input',{name:'amount',type:'number',inputMode:'decimal',value,onChange,required:true,min:.01,max,step,placeholder:'0.00',autoComplete:'off'})))
}
const num=(label,name,value=0,min=0,max=undefined,step='any')=>field(label,name,{type:'number',value,min,max,step});
const card=(title,sub,...children)=>$('section',{className:'card'},$('div',{className:'card-head'},$('div',null,$('h2',null,title),sub&&$('p',{className:'muted'},sub))),...children);
const metric=(label,value,sub,cls='')=>$('div',{className:'metric'},$('span',{className:'eyebrow'},label),$('strong',{className:cls},value),$('small',null,sub));
function chartScale(values){let lo=Math.min(...values),hi=Math.max(...values);if(!Number.isFinite(lo)||!Number.isFinite(hi))return {lo:0,hi:1,ticks:[0,.25,.5,.75,1]};if(lo===hi){let pad=Math.max(1,Math.abs(lo)*.05);lo-=pad;hi+=pad;}let raw=(hi-lo)/4,pow=Math.pow(10,Math.floor(Math.log10(raw))),step=([1,2,2.5,5,10].find(x=>x*pow>=raw)||10)*pow;lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;if(hi<=lo)hi=lo+step;let ticks=Array.from({length:Math.round((hi-lo)/step)+1},(_,i)=>lo+i*step);return {lo,hi,ticks};}
const axisMoney=v=>{let a=Math.abs(v),digits=a>=1?2:4,format=axis80Format({maximumFractionDigits:digits});return (v<0?'−':'')+'$'+(a>=1e6?format.format(a/1e6)+'m':a>=1000?format.format(a/1000)+'k':format.format(a));};
const chartDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
class ValueChart extends R.Component{
 constructor(p){super(p);this.state={index:null}}
 render(){
 const {values,labels,dates,priceMode,color='var(--accent)'}=this.props, W=360,H=195,L=63,T=13,B=H-30,RX=W-11,scale=chartScale(values),y=v=>B-(B-T)*(v-scale.lo)/(scale.hi-scale.lo),x=i=>L+(RX-L)*i/Math.max(1,values.length-1),pts=values.map((v,i)=>[x(i),y(v)]),path=pts.map((p,i)=>`${i?'L':'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' '),idx=Math.max(0,Math.min(values.length-1,this.state.index??values.length-1)),p=pts[idx],select=e=>{let rect=e.currentTarget.getBoundingClientRect(),client=e.clientX??e.touches?.[0]?.clientX;if(client==null||!rect.width)return;let xv=(client-rect.left)/rect.width*W;this.setState({index:Math.max(0,Math.min(values.length-1,Math.round((xv-L)/(RX-L)*Math.max(1,values.length-1))))})},dateAt=i=>dates?.[i]||labels?.[Math.round(i/Math.max(1,values.length-1)*Math.max(0,labels.length-1))]||'',short=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v))?new Intl.DateTimeFormat('en-US',{month:'short',...(dates&&dates.length<=92&&Date.parse(dates.at(-1))-Date.parse(dates[0])<=92*86400000?{day:'numeric'}:{year:'2-digit'}),timeZone:'UTC'}).format(new Date(v+'T00:00:00Z')):v;
 const date=dateAt(idx),caption=/^\d{4}-\d{2}-\d{2}$/.test(date)?chartDate.format(new Date(date+'T00:00:00Z')):date;
 const amount=priceMode?displayPrice(values[idx]):usd(values[idx]);
 return $('div',{className:'chart'},
  $('div',{className:'chart-readout'},$('span',null,caption),$('b',null,amount)),
  $('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`Value chart, ${usd(scale.lo)} to ${usd(scale.hi)}. Use the slider to inspect dates.`,onClick:select,onMouseMove:e=>{if(e.buttons===1)select(e)},onTouchStart:select,onTouchMove:select,style:{touchAction:'pan-y pinch-zoom'}},scale.ticks.map(v=>$('g',{key:v},$('line',{x1:L,y1:y(v),x2:RX,y2:y(v),stroke:'var(--chart-grid)',strokeWidth:.6,strokeDasharray:'3 4'}),$('text',{x:L-7,y:y(v)+3.5,textAnchor:'end',fill:'var(--muted)',fontSize:12},(priceMode&&Math.abs(v)<.01?displayPrice(v):axisMoney(v))))),$('path',{d:path+` L${pts.at(-1)[0]},${B} L${pts[0][0]},${B} Z`,fill:color,fillOpacity:.09}),$('path',{d:path,fill:'none',stroke:color,strokeWidth:2.2,strokeLinejoin:'round',strokeLinecap:'round'}),$('line',{x1:p[0],x2:p[0],y1:T,y2:B,stroke:'var(--chart-marker)',strokeDasharray:'3 3',strokeWidth:.8}),$('circle',{cx:p[0],cy:p[1],r:3.5,fill:color,stroke:'var(--chart-marker)',strokeWidth:1}),[0,Math.floor((values.length-1)/2),values.length-1].filter((v,i,a)=>a.indexOf(v)===i).map((v,i,a)=>$('text',{key:v,x:x(v),y:H-9,fill:'var(--muted)',fontSize:12,textAnchor:i===0?'start':i===a.length-1?'end':'middle'},short(dateAt(v))))),$('input',{type:'range',min:0,max:Math.max(0,values.length-1),step:1,value:idx,'aria-label':'Inspect chart date','aria-valuetext':caption+' · '+amount,onChange:e=>this.setState({index:Number(e.target.value)}),className:'chart-scrubber'}),this.props.onInspect&&button('View '+dateAt(idx)+' transactions',()=>this.props.onInspect(idx),'text'))}}
function chart(values,labels,dates){return $('div',{className:'chart-frame'},$(ValueChart,{key:JSON.stringify([values.length,labels,values[0],values.at(-1)]),values,labels,dates}))}

function categoryRing(items,kind){const positive=items.reduce((a,x)=>a+Math.max(0,x.value),0),net=items.reduce((a,x)=>a+x.value,0);let offset=0;const parts=items.filter(x=>x.value>0).map(x=>{const start=offset;offset+=x.value/positive*100;return `${x.color} ${start}% ${offset}%`});return $('div',{className:'category-ring-wrap'},$('div',{className:'category-ring-label'},$('span',{className:'muted'},kind==='income'?'TOTAL INCOME':'NET SPENDING'),$('strong',null,usd(net)),$('small',{className:'muted'},items.filter(x=>Math.abs(x.value)>1e-9).length+' active categories'),positive-net>0.005&&$('small',{className:'muted'},'Wheel shows positive amounts only.')),$('div',{className:'donut category-ring',role:'img','aria-label':'Category distribution',style:{background:positive?`conic-gradient(${parts.join(',')})`:'var(--track)'}},$('div',null,$('span',null,'BREAKDOWN'),$('b',null,items.length+' categories'))))}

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
function axis78ImportAudit(next,doc){if(doc?.activity_audit===undefined)return next;if(doc.full_history!==true||doc.folio_export_version!==7)throw Error('Activity audit history requires a full portable export.');return {...next,activityAudit:window.AxisActivityAudit.union(next.activityAudit,doc.activity_audit)};}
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
function portableExport(s,from,to,account){const full=!from&&!to&&!account,names=new Map(s.accounts.map(a=>[a.id,a.name])),rows=s.transactions.filter(t=>dateMatches(t,from,to,account)&&(!account||t.account===account||t.to===account)),refs=new Set(rows.flatMap(t=>[t.account,t.to,v102Parent(t.earningsSourceAccount)].filter(Boolean))),ids=new Set(rows.map(t=>t.id));return {format:'folio-transactions-v1',folio_export_version:7,full_history:full,...(full&&s.household40?{household40:s.household40}:{}),accounts:s.accounts.filter(a=>full||refs.has(a.id)).map(a=>full?{...a}:{name:a.name,type:a.type}),transactions:rows.map(t=>({...t,account:names.get(t.account),...(t.to?{to:names.get(t.to)}:{}),...(t.earningsSourceAccount?{earningsSourceAccount:(t.earningsSourceAccount.startsWith(v102LendingPrefix)?v102LendingPrefix:'')+names.get(v102Parent(t.earningsSourceAccount))}:{})})),categories:s.categories||categoryList(s),...(full&&s.activityAudit?{activity_audit:s.activityAudit}:{}),...(s.classificationMetadata?{classification_metadata:F7.selectMetadata(s.classificationMetadata,ids,full)}:{})};}
const hasExchangeChanges=p=>!!(p&&(p.added.length||p.updated?.length||p.newAccounts?.length||p.categoryChanges||p.metadataChanges||p.auditChanges));
function exchangeCSV(rows){const cell=x=>'"'+String(x??'').replace(/"/g,'""')+'"';return [exchangeFields.join(','),...rows.map(r=>exchangeFields.map(k=>cell(r[k])).join(','))].join('\r\n')}
function downloadReport(headers,rows,name){const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';downloadText([headers,...rows].map(r=>r.map(cell).join(',')).join('\r\n'),name+'.csv','text/csv')}
function downloadText(text,name,type){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}

class App extends R.Component{
 constructor(p){super(p);this.state={data:load(),page:p?.start27==='join'?'sync':p?.start27==='restore'?'backupTools':'overview',axis65BackupTab:p?.start27==='restore'?'restore':'backup',activityView:axis21ActivityView(),accountExpanded:{},dashboardAccountExpanded:{},period:30,historyFrom:'',historyTo:'',activityFrom:'',activityTo:'',activityAccount:'',activitySearch:'',activityPage:0,selectedMonth:month(),modal:null,txType:'expense',toast:'',cloud:null,config:{url:'',key:''},busy:false,saveStatus:'Saved',dashboard:dashboardPrefs(),activityBulk:false,categoryPresentation:categoryPresentation(),v6HomeExtras:(()=>{try{return localStorage.getItem('folio-v6-home-extras')==='true'}catch{return false}})()};if(p?.start27==='join')this.syncDraft={mode:'join'};this.file={current:null};this.backStack=[];this.forwardStack=[];this.syncTimer=null;this.marketKey=window.FolioVault.marketPrefs?.().key||'';this.autoPrices=window.FolioVault.marketPrefs?.().auto!==false;this.lastQuoteAttempt=window.FolioVault.marketPrefs?.().lastAttempt||0;}
 componentDidMount(){this.alive=true;this.startupNotBefore=Date.now()+1800;this.syncTick=()=>this.startupPrices();this.startupTimer=setTimeout(this.syncTick,1800);this.syncTimer=setInterval(this.syncTick,30000);window.addEventListener('online',this.syncTick);window.addEventListener('focus',this.syncTick);document.addEventListener('visibilitychange',this.syncTick);}
 componentWillUnmount(){this.alive=false;this.marketKey='';clearInterval(this.syncTimer);clearTimeout(this.startupTimer);clearTimeout(this.timer);window.removeEventListener('online',this.syncTick);window.removeEventListener('focus',this.syncTick);document.removeEventListener('visibilitychange',this.syncTick);}
 async startupPrices(){if(this.startupBusy||!this.alive||document.hidden||!navigator.onLine||Date.now()<(this.startupNotBefore||0)||this.state.modal||this.saving||this.state.busy)return;this.startupBusy=true;try{if(window.FolioVault.linked()&&slot183(Date.now()))await this.syncNow(undefined,true);if(this.alive&&this.autoPrices&&!String(this.state.syncStatus||'').startsWith('Sync paused'))await this.refreshPrices(true);}finally{this.startupBusy=false;}}
 async syncNow(opts,scheduled=false){if(!this.alive||this.saving||this.quoteBusy||this.state.quotePreview||this.state.modal||this.state.exchangePreview||this.state.accountReview||(!opts&&(!window.FolioVault.linked()||document.hidden||!navigator.onLine)))return;if(!claim183(this)&&scheduled)return;this.saving=true;this.setState({busy:true,syncStatus:'Syncing…'});try{let data=await window.FolioVault.sync(opts,status=>{if(this.alive)this.setState({syncStatus:status});});if(this.alive)this.setState({data,syncStatus:'Synced · '+new Date().toLocaleTimeString()});return true;}catch(e){if(this.alive)this.setState({syncStatus:'Sync paused · '+e.message});}finally{this.saving=false;if(this.alive)this.setState({busy:false});}}

 syncDraftFrom(opts){this.syncDraft={owner:String(opts.owner||''),repo:String(opts.repo||'folio-data'),mode:opts.mode||'publish'};}
 async linkSync(e){e.preventDefault();const f=e.currentTarget,opts=Object.fromEntries(new FormData(f));this.syncDraftFrom(opts);if(!window.FolioVault.linked()&&!confirm(opts.mode==='publish'?'Publish an encrypted copy of this device’s ledger?':'Join the existing encrypted ledger? Only an empty or identical local ledger can join.'))return;const ok=await this.syncNow(opts);if(ok){f.reset();this.syncDraft=null;}}
 async testSync(f,write=false){if(this.saving||this.state.busy)return;const opts=Object.fromEntries(new FormData(f));this.syncDraftFrom(opts);if(write&&!confirm('Create and remove a tiny non-financial test file in your private repository? This adds test commits but does not touch the financial vault.'))return;this.saving=true;this.setState({busy:true,syncStatus:write?'Testing write access…':'Testing connection…'});try{const progress=status=>{if(this.alive)this.setState({syncStatus:status});};if(write){const result=await window.FolioSync.testWrite(opts,progress);if(this.alive)this.setState({syncStatus:'Write verified · '+(result.cleaned?'Test file removed':'Cleanup failed; remove '+result.name+' manually')});return;}const r=await window.FolioSync.testConnection(opts,progress);if(this.alive)this.setState({syncStatus:'Connection verified · '+r.branch+' · '+(r.exists?'Existing vault found':'No vault yet')+(r.push?' · Write permission not tested':' · Repository reports no push access')});}catch(e){if(this.alive)this.setState({syncStatus:'Connection test failed · '+e.message});}finally{this.saving=false;if(this.alive)this.setState({busy:false});}}
 syncConnectionPanel(){let linked=window.FolioVault.linked(),d=this.syncDraft||{};return card('GitHub synchronization',linked?'Connected · 6 PM Chicago time':'Not connected',$('p',{className:'fine',role:'status','aria-live':'polite'},this.state.syncStatus||'Not yet synced'),linked&&button('Sync now',()=>this.syncNow(),'primary',{disabled:this.state.busy}),$('details',{open:!linked||undefined},$('summary',null,linked?'Update access token':'Connect GitHub'),$('form',{onSubmit:e=>this.linkSync(e)},field('GitHub username','owner',{placeholder:'Your GitHub username',value:d.owner||''}),field('Private repository','repo',{value:d.repo||'folio-data'}),field('Fine-grained access token','token',{type:'password',maxLength:512}),!linked&&field('Shared passphrase (16+ characters)','phrase',{type:'password'}),!linked&&field('Mode','mode',{value:d.mode||'publish',options:[{value:'publish',label:'Publish this ledger'},{value:'join',label:'Join existing ledger'}]}),$('button',{type:'button',className:'btn',disabled:this.state.busy,onClick:e=>this.testSync(e.currentTarget.form)},'Test Connection'),$('button',{type:'button',className:'btn',disabled:this.state.busy,onClick:e=>this.testSync(e.currentTarget.form,true)},'Test Write Access'),$('button',{type:'submit',className:'btn primary',disabled:this.state.busy},linked?'Update token':'Connect'))),$('p',{className:'fine'},'Test Connection is read-only. Test Write Access creates and removes a non-financial test file (two commits); neither test needs a passphrase. New vaults use lossless compression when supported; update all devices. Private repository · Contents read/write only. Never share your token. Edits are saved immediately in the encrypted device vault. Daily sync runs at 6 PM Chicago time when open, unlocked, online and idle. If missed, use Sync now or wait for tomorrow. Use Sync now before switching devices. Conflicts pause sync to protect both copies.'));}

 notify(msg){this.setState({toast:msg});clearTimeout(this.timer);this.timer=setTimeout(()=>this.setState({toast:''}),4500)}
 async save(data,options){if(this.saving)throw Error('A save is in progress. Please wait.');data=v106Migrate(data);if(!(options?.forceRecovery&&options?.requireUnlinked))data=window.AxisActivityAudit.record(this.state.data,data,{at:new Date().toISOString(),makeId:()=>crypto.randomUUID(),source:options?.auditSource||'local',skipCreates:options?.auditSource==='import'&&!this.state.data.transactions.length});validate(data);this.saving=true;let committed=false;this.setState({busy:true,saveStatus:'Saving encrypted records…'});try{await window.FolioVault.save(data,options);committed=true;this.setState({data,saveStatus:'Saved'});}catch(err){this.setState({saveStatus:'Save failed — records not committed'});throw Error('Could not save: '+(err.name==='QuotaExceededError'?'Device storage is full.':err.message)+'. Records were not confirmed.');}finally{this.saving=false;this.setState({busy:false});if(committed&&window.FolioVault.linked()&&!String(this.state.syncStatus||'').startsWith('Sync paused'))this.setState({syncStatus:'Sync pending · saved on device'});}}
 change(k,arr){return this.save({...this.state.data,[k]:arr})}
 routeSnapshot(){const z=this.state,keys=['page','flow181','edit181','restore18','dashboardChart','dashboardAccountExpanded','accountExpanded','accountSearch','householdOwner','detailAccount','detailPeriod','detailHistoryPage','detailGainPeriod','detailGainMode','detailChartTab','detailAssetTab','detailAssetSort','detailHoldingAccount','detailHoldingSelected','detailOrigin','detailAnalysisMonth','detailAnalysisYear','detailAnalysisLevel','detailAnalysisSelection','assetRange','assetGainMode','assetChartTab','loanId','accountOwner','showArchived','period','historyFrom','historyTo','selectedMonth',...Object.keys(z).filter(k=>/^(activity|perf|valuation|analytics|expenseTimeline|v6BudgetTab|budgetPeriod|intel|cashflow|autoTab|v6TrendKind|v82Timeline|v7Comparison|v7Compare|v7Attribution|planTab|reconcileAccount|axis65HealthTab|axis65BackupTab|axis65SyncTab|axis65ExchangeTab|axis45Month|axis46InsightsView|axis43GoalMonths|axis48TravelFrom|axis48TravelTo|axis48TripFilter|axis48TravelSelected|travelTile25|historyPeriod25|axis49CashOwner|axis50IncomeCategory|axis50IncomeSub|axis50ExpenseCategory|axis50ExpenseSub)/.test(k))];const folds=typeof document==='undefined'?[]:Array.from(document.querySelectorAll('main .content details')).map(e=>({label:e.querySelector('summary')?.textContent||'',open:e.open}));return {values:Object.fromEntries([...new Set(keys)].map(k=>[k,z[k]])),scroll:window.scrollY||0,folds}}
 navigateRoute(values,scroll=0,folds=[]){const token=this.routeToken=(this.routeToken||0)+1;this.setState({...activityDefaults,panel181:false,status18:false,flow181:'forecast',edit181:false,sort181:false,histSort181:false,repeat181:false,detailAccount:'',detailPeriod:30,detailGainPeriod:30,detailGainMode:'total',detailChartTab:'balance',detailAssetTab:'holdings',detailAssetSort:'allocation',detailHoldingAccount:'',detailHoldingSelected:'',detailAnalysisMonth:'all',detailAnalysisYear:iso().slice(0,4),detailAnalysisLevel:'category',detailAnalysisSelection:{},assetRange:30,assetGainMode:'total',assetChartTab:'value',detailHistoryPage:0,loanId:'',dashboardAccountExpanded:{},accountExpanded:{},accountSearch:'',...values,modal:null,quotePreview:null,exportFilters:{},accountReview:null,exchangePreview:null},()=>{if(typeof document!=='undefined'&&folds.length)Array.from(document.querySelectorAll('main .content details')).forEach((e,i)=>{if(folds[i]?.label===(e.querySelector('summary')?.textContent||''))e.open=folds[i].open});window.scrollTo(0,scroll);if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{if(this.routeToken===token)window.scrollTo(0,scroll)})})}
 go(page,extra={}){if(page==='budget'&&extra.v6BudgetTab==='health')page='health';if(page==='cashflow'&&extra.flow181===undefined)extra={...extra,flow181:'forecast'};if(page==='plan'&&extra.planTab==='cashflow'){page='cashflow';extra={flow181:'forecast',...extra}}if(this.state.page===page&&!Object.keys(extra).length)return;this.backStack.push(this.routeSnapshot());if(this.backStack.length>100)this.backStack.shift();this.forwardStack=[];this.navigateRoute({page,...(page==='transactions'&&!Object.keys(extra).length?{activityView:axis21ActivityView()}:{}),...extra})}
 goBack(){if(this.state.modal){this.close();return}if(!this.backStack.length)return;this.forwardStack.push(this.routeSnapshot());let prev=this.backStack.pop();this.navigateRoute(prev.values,prev.scroll,prev.folds)}
 goForward(){if(!this.forwardStack.length)return;this.backStack.push(this.routeSnapshot());let next=this.forwardStack.pop();this.navigateRoute(next.values,next.scroll,next.folds)}
 openAccount(a){this.go('accountDetail',{detailAccount:a.id,detailPeriod:30,detailHistoryPage:0,detailOrigin:this.state.page==='investments'||this.state.page==='portfolioTools'?'investments':this.state.page==='accounts'?'accounts':'overview'})}
 openActivity(a){this.go('transactions',{...activityDefaults,activityAccount:a.id,activityYear:'all',activityMonth:'all'})}
 loanMovement(a,fromLoan){const bank=realAccounts(this.state.data).find(x=>!x.archived&&x.type==='Checking')||realAccounts(this.state.data).find(x=>!x.archived);if(!bank)return this.notify('Create a real bank account first.');this.open('transactions',null,{type:'transfer',account:fromLoan?a.id:bank.id,to:fromLoan?bank.id:a.id,loanId:a.id,fromLoan})}

 open(kind,item=null,draft=null){if(this.saving)return this.notify('Sync in progress. Try again.');this.setState({modal:{kind,item,draft},txType:item?.type==='income'&&isRecovery(item.category)?'reimbursement':item?.type||draft?.type||'expense'})}
 close(){this.setState({modal:null})}
 async deleteTransactionSet(ids){if(this.saving||this.quoteBusy||this.state.busy)return this.notify('Finish the current save first.');let s=this.state.data;try{const next=deleteTransactionRecords(s,ids),rows=s.transactions.filter(t=>ids.includes(t.id)),a=ledger(s),b=ledger(next),names=new Map(s.accounts.map(a=>[a.id,a.name])),diff=Object.keys(a.balances).filter(k=>a.balances[k]!==b.balances[k]).slice(0,8).map(k=>names.get(k)+': '+usd(a.balances[k])+' → '+usd(b.balances[k])).join('\n'),label=rows.length===1?rows[0].date+' · '+(rows[0].note||rows[0].category)+' · '+txPrimary(rows[0]):rows.length+' selected transactions';if(!confirm('Are you sure you want to delete '+label+'?\n\n'+(diff||'No current balance change.')+'\n\nThis changes ledger history and may sync to other devices. A transfer is removed from both accounts. Cancel to keep the records.'))return;if(this.state.data!==s||this.saving)throw Error('Ledger changed. Try again.');await this.save(next);this.structuralUndo={before:s,after:this.state.data};this.setState({modal:null,activitySelected:[],activityBulk:false});this.notify(rows.length+' transaction'+(rows.length===1?'':'s')+' deleted. Undo last change is available until the next edit or sync.');}catch(e){this.notify(e.message)}}
 async remove(kind,item){if(kind==='transactions')return this.deleteTransactions([item.id]);let s=this.state.data;if(kind==='accounts'&&s.transactions.some(t=>t.account===item.id||t.to===item.id)){this.notify('Delete or move linked transactions before deleting this account.');return}if(kind==='accounts'&&targetsFor26(s,item.id).length)return this.notify('Remove this account’s allocation targets first.');if(!confirm('Delete this record?'))return;if(kind==='budgets'){try{await this.change(kind,normalizedBudgets(s).filter(x=>x.category!==item.category));this.notify('Budget limit removed')}catch(err){this.notify(err.message)}return}const key=x=>kind==='targets'?targetKey26(x):kind==='budgets'?x.category:x.id;try{await this.change(kind,s[kind].filter(x=>key(x)!==key(item)));this.notify('Record deleted')}catch(err){this.notify(err.message)}}
 editActions(kind,item){return $('div',{className:'actions'},button('Edit',()=>this.open(kind,item),'text'),button('Delete',()=>this.remove(kind,item),'danger text'))}
 async onSubmit(e){e.preventDefault();if(this.saving)return;let f=Object.fromEntries(new FormData(e.currentTarget)),{kind,item}=this.state.modal,s=this.state.data,obj;try{if(kind==='transactions'&&f.type==='reimbursement')f.type='income';if(kind==='accounts'){if(!members40(s).some(m=>m.name===f.owner))throw Error('Set up a member in Settings → Household, then select an owner.');let name=f.name.trim();if((this.state.modal.draft?.loanNew||loanAccount(item))&&(!/^Loan (receivable|payable) · .+/.test(name)||f.type!==(name.startsWith('Loan payable')?'Loan':'Other')))throw Error('Keep the loan prefix and matching loan type, and enter a person or loan name.');if(s.accounts.some(a=>a.id!==item?.id&&[a.name,...(a.aliases||[])].some(x=>x.toLowerCase()===name.toLowerCase())))throw Error('Account name or alias already exists.');if(item&&debt(item.type)!==debt(f.type)&&!confirm('Change asset/liability classification? Verify the opening balance.'))return;obj={...item,id:item?.id||id(),name,type:f.type,opening:debt(f.type)?-Math.abs(n(f.opening)):n(f.opening),owner:f.owner||'Unassigned',institution:f.institution.trim(),group:f.group.trim(),color:f.color,aliases:[...new Set([...(item?.aliases||[]),...(item&&item.name!==name?[item.name]:[])])],archived:item?.archived||false};if(!loanAccount(obj))obj={...obj,...axis64IdentityFields(s,item||null,name,f.statementName,f.accountLast4),...cashSettings27(item,f)};obj=configure40(s,obj,f);}if(kind==='transactions'){if(this.state.modal.draft?.activePriceOnly&&(f.type!=='price'||!quoteTargets(s).some(t=>t.symbol===String(f.symbol||'').trim().toUpperCase())))throw Error('Select a currently held asset.');if(['transfer','asset_transfer'].includes(f.type)&&f.account===f.to)throw Error('Choose two different accounts.');if(f.date>iso())throw Error('Future transactions are not supported.');let isTrade=trade(f.type),market=['buy','sell'].includes(f.type);obj={...item,id:item?.id||id(),date:f.date,type:f.type,account:f.account,to:['transfer','asset_transfer'].includes(f.type)?f.to:undefined,amount:market?money(n(f.units)*n(f.price)):isTrade?0:money(n(f.amount)),category:f.type==='transfer'?(item?.type==='transfer'&&item.account===f.account&&item.to===f.to&&item.category!=='Transfer'?item.category:loanLabel(s,f.account,f.to)):isTrade?labels[f.type]:f.category,note:f.note.trim()};delete obj.destinationDate;for(const k of ['symbol','units','price','fee'])delete obj[k];if(f.type==='transfer'&&f.destinationDate){if(!validPostingDate(f.destinationDate))throw Error('Invalid receipt date.');if(f.destinationDate!==f.date)obj.destinationDate=f.destinationDate;}if(isTrade){Object.assign(obj,{symbol:String(f.symbol||'').trim().toUpperCase(),units:f.type==='price'?0:n(f.units),price:f.type==='asset_transfer'?0:n(f.price),fee:market?money(n(f.fee)):0});axis81RequireExisting(s,f.type,obj.account,obj.symbol,obj.date,item);}}
 if(kind==='holdings')obj={id:item?.id||id(),symbol:f.symbol.trim().toUpperCase(),shares:n(f.shares),price:n(f.price),cost:n(f.cost)};if(kind==='targets'){
 const account=item?.account||this.state.modal.draft?.account;
 if(!account||!axis13Scope(s,this.state,account).length)throw Error('Choose an investment account.');
 if(!f.weight?.trim()||!Number.isFinite(+f.weight))throw Error('Enter a percentage from 0 to 100.');
 obj={account,symbol:f.symbol.trim().toUpperCase(),weight:+f.weight};
 if(isYield40(obj.symbol))throw Error('USDC Lending is tracked under Yield and excluded from market targets.');
}if(kind==='budgets'){const budgets=normalizedBudgets(s),key=v82Hierarchy(s)?f.category:budgetKey(f.category);if(budgets.some(b=>b.category!==item?.category&&(v82Hierarchy(s)?b.category:budgetKey(b.category))===key))throw Error('A budget already exists for this category.');await this.save({...s,budgets:[...budgets.filter(b=>b.category!==item?.category),{category:f.category,limit:n(f.limit)}]});this.close();this.notify('Saved successfully');return};if(kind==='goals')obj={id:item?.id||id(),name:f.name.trim(),target:n(f.target),saved:n(f.saved),...(f.linkedAccount?{linkedAccount:f.linkedAccount}:{})};if(kind==='plan'){await this.save({...s,plan:{initial:f.initial===''?null:n(f.initial),monthly:n(f.monthly),years:n(f.years),rate:n(f.rate),inflation:n(f.inflation)}});this.close();return}if(!obj||('name'in obj&&!obj.name)||('symbol'in obj&&!obj.symbol))throw Error('Enter a name or symbol.');const key=x=>kind==='targets'?targetKey26(x):kind==='budgets'?x.category:x.id;let next=s[kind].filter(x=>!item||key(x)!==key(item));if(next.some(x=>key(x)===key(obj)))throw Error('This record already exists. Edit it instead.');if(kind==='transactions'){const rows=item?s.transactions.map(x=>x.id===item.id?obj:x):[...next,obj],base={...s,transactions:rows},updated=v82Hierarchy(s)?v82RecordEdit(base,obj,f.subcategory,item):base;if(item&&!confirm('Save changes to this transaction? This may change account balances and financial reports.'))return;await this.save(updated);if(item)this.structuralUndo={before:s,after:this.state.data};this.close();this.notify(item?'Transaction updated. Undo available.':'Saved successfully');return;}if(item&&['transactions','accounts'].includes(kind)){await this.change(kind,s[kind].map(x=>x.id===item.id?obj:x))}else await this.change(kind,[...next,obj]);this.close();this.notify('Saved successfully')}catch(err){this.notify(err.message)}}
 baseEditor(){let m=this.state.modal;if(!m)return null;let {kind,item:x}=m;x=x||m.draft||{};let fields=[],s=this.state.data,linkedLoan=s.accounts.find(a=>loanAccount(a)&&(a.id===x.account||a.id===x.to)),loanId=m.draft?.loanId||linkedLoan?.id,acc=s.accounts.filter(a=>(!a.archived||a.id===x.account||a.id===x.to)&&(!loanAccount(a)||a.id===loanId)).map(a=>({value:a.id,label:a.name})),sourceOpts=m.draft?.loanId?acc.filter(a=>m.draft.fromLoan?a.value===loanId:a.value!==loanId):acc,destOpts=m.draft?.loanId?acc.filter(a=>m.draft.fromLoan?a.value!==loanId:a.value===loanId):acc;if(kind==='accounts')fields=[field(loanAccount(x)||m.draft?.loanNew?'Loan name':'Nickname / display name','name',{value:x.name}),...(!loanAccount(x)&&!m.draft?.loanNew?axis64IdentityExtra(x):[]),!m.draft?.loanNew&&!loanAccount(x)&&choices40(x),field('Account type','type',{value:x.type,options:types}),num('Opening cash ($) · enter the amount owed for debt','opening',x.opening??0,-1e12,1e12),field('Owner','owner',{options:[{value:'',label:'Select owner…'},...members40(s).map(m=>m.name)],value:owned40(accountOwner(x.name?x:null))?accountOwner(x):members40(s)[0]?.name||''}),field('Institution','institution',{value:x.institution,required:false}),x.group?field('Group / purpose','group',{value:x.group,required:false}):$('input',{type:'hidden',name:'group',value:''}),field('Account color','color',{type:'color',value:x.color||'#51d6a0'})];if(kind==='transactions'){let uiType=this.state.txType,type=uiType==='reimbursement'?'income':uiType,isTrade=trade(type),isTransfer=['transfer','asset_transfer'].includes(type),market=['buy','sell'].includes(type),assetAccount=m.assetAccount??x.account??sourceOpts[0]?.value??'',assetDate=m.assetDate??x.date??iso(),assetSymbol=m.assetSymbol??x.symbol??'',assetSet=patch=>this.setState({modal:{...m,...patch}});fields=[isTrade&&type!=='price'?$('label',{className:'field',key:'date'},$('span',null,'Date'),$('input',{name:'date',type:'date',value:assetDate,max:iso(),required:true,onChange:e=>assetSet({assetDate:e.target.value})})):field(type==='transfer'?'Withdrawal / source date':'Date','date',{type:'date',value:x.date||iso(),max:iso()}),type==='transfer'&&field('Receipt / destination date (optional)','destinationDate',{type:'date',value:x.destinationDate||'',max:iso(),required:false}),type==='transfer'&&$('p',{className:'fine'},'Leave receipt date blank for a same-day transfer. Use the actual posting date in each account.'),$('label',{className:'field'},$('span',null,'Type'),$('select',{name:'type',value:uiType,onChange:e=>this.setState({txType:e.target.value})},Object.entries({...labels,reimbursement:'Reimbursement'}).filter(([t])=>loanId?t==='transfer':this.state.txType==='price'?t==='price':t!=='price').map(([t,label])=>$('option',{key:t,value:t},label)))),isTrade&&type!=='price'?$('label',{className:'field',key:'account'},$('span',null,isTransfer?'From account':'Account'),$('select',{name:'account',value:assetAccount,required:true,onChange:e=>assetSet({assetAccount:e.target.value,assetSymbol:''})},...sourceOpts.map(a=>$('option',{key:a.value,value:a.value},a.label)))):field(isTransfer?'From account':'Account','account',{options:sourceOpts,value:x.account}),isTransfer&&field('To account','to',{options:destOpts,value:x.to||destOpts[1]?.value}),isTrade&&(type==='price'?field('Ticker / asset symbol','symbol',{value:x.symbol,...(m.draft?.activePriceOnly?{options:quoteTargets(s).map(t=>t.symbol)}:{})}):axis81TradeField(s,type,assetAccount,assetDate,assetSymbol,v=>assetSet({assetSymbol:v}),m.item)),isTrade&&type!=='price'&&num('Shares / units','units',x.units??'',.000000000001,1e12),isTrade&&type!=='asset_transfer'&&num(type==='price'?'Current price per unit ($)':'Trade price per unit ($)','price',x.price??'',.000000000001,1e12),market&&num('Trading fee ($)','fee',x.fee??0,0,1e12,.01),!isTrade&&num('Amount ($)','amount',x.amount??'',.01,1e12,.01),!isTrade&&!isTransfer&&(v82Hierarchy(s)?$(V82CategoryFields,{key:'classification-'+uiType,s,type,initial:x,reimbursement:uiType==='reimbursement'}):field('Category','category',{options:categoryOptions(s,type,x.category?catName(s,{...x,type}):'').filter(c=>type!=='income'||(uiType==='reimbursement'?isRecovery(c):!isRecovery(c))),value:x.category?catName(s,{...x,type}):'',groupKind:type,data:s})),field('Detail / original description','note',{value:x.note,required:false,maxLength:Math.max(500,(x.note||'').length)}),isTrade&&$('p',{className:'fine'},'Trade prices update the last recorded market price for this symbol. Use Price update for a new valuation without moving cash.')];}
 if(kind==='holdings')fields=[field('Ticker / asset symbol','symbol',{value:x.symbol}),num('Shares or units','shares',x.shares??''),num('Current price per unit ($)','price',x.price??''),num('Average cost per unit ($)','cost',x.cost??'')];if(kind==='targets')fields=[hint18(axis13Scope(s,this.state,x.account)[0]?.name||'Select an account'),field('Ticker','symbol',{value:x.symbol}),num('Target allocation (%)','weight',x.weight??'',0,100)];if(kind==='budgets')fields=[field('Category','category',{options:categoryOptions(s,'expense',x.category).filter(c=>categoryList(s).find(a=>a.name===c)?.kind!=='review'),value:x.category,groupKind:'expense',data:s}),num('Monthly limit ($)','limit',x.limit??'',.01)];if(kind==='goals')fields=[field('Goal name','name',{value:x.name}),num('Target ($)','target',x.target??'',.01),$(Conditional24,{key:x.id||'new',label:'Link to account balance',name:'linkedAccount',match:'',value:x.linkedAccount||'',options:[{value:'',label:'Manual amount'},...realAccounts(s).filter(a=>!debt(a.type)&&(a.id===x.linkedAccount||!groups29(s).some(g=>g.cash?.id===a.id))).map(a=>({value:a.id,label:groups29(s).find(g=>g.cash?.id===a.id)?.a.name||a.name}))]},num('Manually saved ($)','saved',x.saved??0))];if(kind==='plan'){let p=s.plan;fields=[field('Starting amount ($) · blank = net worth','initial',{type:'number',min:0,step:'any',value:p.initial??'',required:false}),num('Monthly contribution ($)','monthly',p.monthly,0,1e9),num('Years','years',p.years,1,60,1),num('Annual effective return (%)','rate',p.rate,-99,100,.1),num('Annual inflation (%)','inflation',p.inflation,-99,100,.1)]};let names={accounts:'account',transactions:'transaction',holdings:'holding',targets:'allocation target',budgets:'budget',goals:'goal',plan:'projection'};return $('div',{className:'overlay',onClick:e=>{if(e.target===e.currentTarget)this.close()}},$('section',{className:'modal',role:'dialog','aria-modal':'true','aria-label':names[kind]},$('div',{className:'modal-head'},$('h2',null,`${m.item||kind==='plan'?'Edit':'Add'} ${names[kind]}`),button('✕',()=>this.close(),'text',{'aria-label':'Close dialog'})),kind==='transactions'&&!m.item&&!v82Hierarchy(s)&&button('Import screenshot, PDF or CSV',()=>this.open('scan20'),'secondary'),$('form',{onSubmit:e=>this.onSubmit(e)},...fields,$('div',{className:'form-actions'},kind==='transactions'&&m.item&&button('Delete transaction',()=>this.deleteTransactions([m.item.id]),'danger',{disabled:this.state.busy}),kind==='budgets'&&m.item&&normalizedBudgets(s).some(b=>b.category===m.item.category)&&button('Remove limit',async()=>{await this.remove('budgets',m.item);if(!normalizedBudgets(this.state.data).some(b=>b.category===m.item.category))this.close()},'danger',{disabled:this.state.busy}),button('Cancel',()=>this.close()),$('button',{type:'submit',className:'btn primary'},'Save')))))}

 customize(){let p=this.state.dashboard;const save=v=>{try{localStorage.setItem('folio-dashboard-v5',JSON.stringify(v))}catch{}this.setState({dashboard:v})};return $('div',{className:'stack'},card('Summary cards','Choose your Home cards. Settings are saved on this device.',$('div',{className:'dashboard-config'},dashboardOptions.map(([key,label])=>$('label',{className:'check-label',key},$('input',{type:'checkbox',checked:p.includes(key),onChange:e=>save(e.target.checked?[...p,key]:p.filter(x=>x!==key))}),label))),button('Restore defaults',()=>save(dashboardDefaults.slice()))),card('Summary tile order','',p.filter(k=>!['distribution','accounts','activity'].includes(k)).map((key,i)=>$('div',{className:'list-row',key},$('b',null,dashboardOptions.find(x=>x[0]===key)?.[1]),$('div',{className:'actions'},button('↑',()=>{let v=p.slice(),a=v.indexOf(key),prev=v.slice(0,a).map((k,j)=>!['distribution','accounts','activity'].includes(k)?j:-1).reduce((m,j)=>Math.max(m,j),-1);if(prev>=0){[v[prev],v[a]]=[v[a],v[prev]];save(v)}},'secondary',{disabled:i===0,'aria-label':'Move up'}),button('↓',()=>{let v=p.slice(),a=v.indexOf(key),next=v.findIndex((k,j)=>j>a&&!['distribution','accounts','activity'].includes(k));if(next>=0){[v[next],v[a]]=[v[a],v[next]];save(v)}},'secondary',{disabled:i===p.filter(k=>!['distribution','accounts','activity'].includes(k)).length-1,'aria-label':'Move down'})))),button('Done',()=>this.go('overview'),'primary')))}

 async structure(next,msg){if(this.saving)return;try{let before=this.state.data;await this.save(next);this.structuralUndo={before,after:this.state.data};this.notify(msg)}catch(e){this.notify(e.message)}}
 undoStructure(){let u=this.structuralUndo;if(!u||!window.FolioSync.eq(u.after,this.state.data))return this.notify('Undo unavailable after another save or synchronization.');if(confirm('Reverse the last structural change?'))this.structure(u.before,'Structural change reversed.');}
 async archiveAccount(a){let s=this.state.data;await this.structure({...s,accounts:s.accounts.map(x=>x.id===a.id?{...x,archived:!x.archived}:x)},a.archived?'Account restored.':'Account archived; balance and history retained.');}
 accountMerge(e){e.preventDefault();this.merge294(Object.fromEntries(new FormData(e.currentTarget)))}
 merge294(f){const s=this.state.data;try{let next=mergeAccounts(s,[f.source],f.destination);
 const g=groups29(s).find(x=>x.a.id===f.destination&&x.cash?.id===f.source);
 if(g){
  const l=axis80Snapshot(s).l,count=s.transactions.filter(t=>t.account===f.source||t.to===f.source).length;
  if(confirm('Merge '+g.cash.name+' into '+g.a.name+'?\nCombined balance '+usd(totals29(s,l).balances[g.a.id])+'. Keep all '+count+' cash records and existing transfers. Cash stays available under Coinbase for activity and reconciliation. Net worth stays unchanged.'))this.structure(next,'Coinbase cash merged. All records kept.');
  return;
 }
 if(confirm('Merge these accounts? '+(s.transactions.length-next.transactions.length)+' internal transfer records will be removed; net worth is unchanged. Export an encrypted backup first.'))this.structure(next,'Accounts merged.')}catch(err){this.notify(err.message)}}

 accountOverview(){const s=this.state.data,a=displayAccounts(s).find(x=>x.id===this.state.detailAccount&&!loanAccount(x));if(!a)return card('Account unavailable','The account may have been removed or renamed.',button('Accounts',()=>this.go('accounts')));const l=lendingView(s,ledger(s,iso())),value=l.balances[a.id]||0,cash=l.cash[a.id]||0,holdings=l.holdings.filter(h=>h.account===a.id),rows=s.transactions.filter(t=>t.type!=='price'&&matchesDisplayAccount(t,a)).sort((x,y)=>accountPostingDate(y,a.id).localeCompare(accountPostingDate(x,a.id))),hist=accountBalanceHistory(s,a,this.state.detailPeriod||30),p=this.state.detailHistoryPage||0,size=40,pg=Math.min(p,Math.max(0,Math.ceil(rows.length/size)-1)),stored=s.accounts.find(x=>x.id===a.id),inv=portfolioAccounts(s).some(x=>x.id===a.id),ids=loanIds(s);return $('div',{className:'stack'},card(a.name,[accountOwner(a),a.type,a.institution].filter(Boolean).join(' · '),$('div',{className:'account-value'},usd(value)), $('div',{className:'metrics'},metric('Cash balance',usd(cash)),metric('Invested assets',usd(value-cash)),metric('Activity records',String(rows.length))),a.virtualLending&&$('p',{className:'fine'},'USDC DeFi lending; not an insured savings account.'),$('div',{className:'page-actions'},!a.virtualLending&&!a.archived&&button('+ Add transaction',()=>this.open('transactions',null,{account:a.id,type:'expense'}),'primary'),button('Undo last change',()=>this.undoStructure(),'secondary',{disabled:!this.structuralUndo}),inv&&button('Portfolio & gains',()=>this.go('portfolioTools',{perfAccount:a.id,perfSelected:''}),'secondary'))),card('Balance history','End-of-day balance · last recorded prices',$('div',{className:'segmented'},[7,30,90,365,'all'].map(v=>button(v==='all'?'All':v===365?'1Y':v+'D',()=>this.setState({detailPeriod:v}),(this.state.detailPeriod||30)===v?'selected':'text'))),chart(hist.vals,[hist.dates[0],hist.dates[Math.floor(hist.dates.length/2)],hist.dates.at(-1)],hist.dates)),inv&&accountGainCard(this,a),inv&&accountInvestmentCard(s,a,l,this),stored&&card('Account settings','Opening cash: '+usd(stored.opening),this.editActions('accounts',stored),$('div',{className:'actions'},v111AccountManagement(this,stored))))}
 
 bulkEdit(e,selected){e.preventDefault();let f=Object.fromEntries(new FormData(e.currentTarget)),s=this.state.data;try{let next={...s,transactions:s.transactions.map(t=>{if(!selected.has(t.id))return t;if(f.action==='category'){let c=categoryList(s).find(x=>x.name===f.category);if(!['income','expense'].includes(t.type)||!c||!(c.kind===t.type||c.kind==='review'))throw Error('Selection contains incompatible transaction types.');return {...t,category:c.name}}if(trade(t.type))throw Error('Investment movements need individual reconciliation.');if(t.to===f.destination)throw Error('Cannot create a self-transfer.');return {...t,account:f.destination}})};if(v82Hierarchy(s)&&f.action==='category')for(const t of next.transactions.filter(t=>selected.has(t.id))){const old=s.transactions.find(x=>x.id===t.id);if(old.category!==t.category)next=v82RecordEdit(next,t,undefined,old);}delete next.lastImport;validate(next);if(confirm('Change '+selected.size+' selected records? Net worth: '+usd(net(s))+' → '+usd(net(next))+'. Account balances may change.')){this.structure(next,'Transactions updated.');this.setState({activitySelected:[]})}}catch(err){this.notify(err.message)}}

 async refreshPrices(automatic=false){
  if(!this.alive||this.quoteBusy||this.saving||this.marketPrefsPending||this.state.busy||this.state.modal||this.state.exchangePreview||this.state.accountReview||this.state.quotePreview)return;
  if(!navigator.onLine){if(!automatic)this.notify('Offline. Recorded prices retained.');return;}
  if(Date.now()-this.lastQuoteAttempt<60000){if(!automatic)this.notify('Try again after the 60-second cooldown.');return;}
  const base=this.state.data,today=iso(),key=this.marketKey||'';
  if(automatic&&this.lastQuoteAttempt&&new Date(this.lastQuoteAttempt).toDateString()===new Date().toDateString())return;
  const all=quoteTargets(base),saved=new Set(base.transactions.filter(t=>isDailyQuote(t)&&t.date===today).map(t=>t.symbol)),targets=all.filter(t=>!automatic||(!saved.has(t.symbol)&&(t.kind==='crypto'||t.kind==='stock'&&key)));
  if(!targets.length){if(!automatic)this.notify('No holdings to price.');return;}
  if(automatic&&!targets.some(t=>t.kind==='crypto'||t.kind==='stock'&&key))return;
  this.quoteBusy=true;this.lastQuoteAttempt=Date.now();
  let results=[],finished=false;
  const progress=(phase,updated=0,checked=results.length)=>({phase,updated,total:all.length,checked,attempted:targets.length,automatic,at:this.lastQuoteAttempt});
  this.setState({quoteLoading:true,quotePreview:null,quoteResults:[],quoteStatus:'Updating prices…',quoteSummary:progress('checking')});
  try{
   try{await window.FolioVault.saveMarketPrefs?.({key,auto:this.autoPrices,lastAttempt:this.lastQuoteAttempt})}catch(e){if(!automatic)this.notify('Could not save price preferences.');}
   let windowStart=Date.now(),sent=0;
   for(let i=0;i<targets.length;i+=4){
    if(!this.alive)return;
    if(sent>=48){await new Promise(r=>setTimeout(r,Math.max(0,61000-(Date.now()-windowStart))));windowStart=Date.now();sent=0;}
    const batch=targets.slice(i,i+4);results.push(...await Promise.all(batch.map(t=>fetchQuote(t,key))));sent+=batch.length;
    if(this.alive)this.setState({quoteStatus:results.length+' / '+targets.length+' checked',quoteSummary:progress('checking')});
    if(i+4<targets.length)await new Promise(r=>setTimeout(r,300));
   }
   if(!this.alive)return;
   if(base!==this.state.data||today!==iso()||this.state.modal||this.state.exchangePreview||this.state.accountReview||this.saving||this.state.busy){
    finished=true;this.setState({quoteResults:results.map(q=>({...q,outcome:q.source?'Not saved — ledger or date changed':q.reason})),quoteStatus:'Refresh skipped while editing or after date changed. Recorded prices retained.',quoteSummary:progress('skipped')});return;
   }
   this.setState({quoteSummary:progress('saving'),quoteStatus:'Saving valid prices…'});
   const {next,count}=applyQuoteRows(base,results,today),details=axis34QuoteOutcomes(base,next,results,today);
   if(count)await this.save(next);
   finished=true;
   if(this.alive)this.setState({quoteResults:details,quoteStatus:count+' / '+all.length+' active asset prices saved · '+details.filter(q=>q.outcome==='Already recorded').length+' already recorded · '+details.filter(q=>!q.source).length+' unavailable'+(automatic?' · Automatic refresh checked '+targets.length+' eligible assets.':''),quoteSummary:progress('done',count)});
  }catch(e){finished=true;if(this.alive)this.setState({quoteResults:results.map(q=>({...q,outcome:q.source?'Not confirmed saved':q.reason})),quoteStatus:'Price refresh failed. No new prices confirmed.',quoteSummary:progress('failed')});}
  finally{this.quoteBusy=false;if(this.alive){this.setState({quoteLoading:false,...(!finished?{quoteSummary:progress('skipped'),quoteStatus:'Price update interrupted.'}:{})});}}
 }
 async setMarketPrefs(key,auto){if(this.quoteBusy||this.saving||this.marketPrefsPending)return this.notify('Finish the current save or price update first.');this.marketPrefsPending=true;this.setState({marketPrefsPending:true});try{await window.FolioVault.saveMarketPrefs({key,auto,lastAttempt:this.lastQuoteAttempt});this.marketKey=key;this.autoPrices=auto;this.setState({quotePreview:null,quoteStatus:key?'Stock key saved on this device.':'Stock key not configured.'});}catch(e){this.notify('Could not save price settings.');}finally{this.marketPrefsPending=false;this.setState({marketPrefsPending:false});}}
 async commitPrices(){let p=this.state.quotePreview;if(!p||this.saving||this.quoteBusy)return;if(p.base!==this.state.data){this.setState({quotePreview:null});return this.notify('Ledger changed. Refresh prices again.')}try{let {next,count}=applyQuoteRows(p.base,p.rows);if(count)await this.save(next);this.setState({quotePreview:null,quoteStatus:count?count+' prices saved.':'Prices already up to date.'});this.notify(count?count+' market prices updated.':'No new price records.')}catch(e){this.notify(e.message)}}
 pricePanel(){let z=this.state,p=z.quotePreview,ready=p?.rows.filter(x=>x.source)||[],failed=p?.rows.filter(x=>!x.source)||[],active=new Set(quoteTargets(z.data).map(t=>t.symbol)),last=z.data.transactions.filter(t=>isDailyQuote(t)&&t.date<=iso()&&active.has(t.symbol)).sort((a,b)=>b.date.localeCompare(a.date)||quoteTime(b)-quoteTime(a))[0];return $('section',{className:'card'},$('div',{className:'cash-row'},$('div',null,$('h2',null,'Market prices'),$('small',{className:'muted'},'Active holdings only · Coinbase / Finnhub')),button(z.quoteLoading?'Updating…':'↻ Update prices',()=>this.refreshPrices(),'primary',{disabled:!!z.quoteLoading||z.busy||!active.size})),z.quoteStatus&&$('p',{className:'fine',role:'status'},z.quoteStatus),$('small',{className:'muted'},last?'Latest saved observation: '+last.date:'No daily snapshots saved yet.'),!p&&z.quoteResults?.some(q=>active.has(q.symbol))&&fold('Refresh results',z.quoteResults.filter(q=>active.has(q.symbol)).map(q=>$('div',{className:'list-row',key:q.symbol},$('div',null,$('b',null,q.symbol),$('small',null,q.outcome||(q.source?quoteDate(q,iso()):q.reason))),$('b',null,q.source?displayPrice(q.value):'—'),q.source&&$('small',{className:'muted'},quoteDate(q,iso())+' · Was '+displayPrice(q.old))))) ,$('div',{className:'cash-row'},$('span',null,'Save daily prices automatically'),button(z.marketPrefsPending?'Saving…':this.autoPrices?'On':'Off',()=>this.setMarketPrefs(this.marketKey||'',!this.autoPrices),'secondary',{'aria-label':'Save daily prices automatically','aria-pressed':this.autoPrices,disabled:!!z.quoteLoading||z.busy||z.marketPrefsPending})),$('details',null,$('summary',null,this.marketKey?'Stock quotes connected':'Set up stock quotes'),$('form',{onSubmit:e=>{e.preventDefault();let form=e.currentTarget,key=form.elements.marketKey.value.trim();if(!key)return;this.setMarketPrefs(key,this.autoPrices);form.reset()}},$('label',{className:'field'},$('span',null,'Finnhub API key'),$('input',{name:'marketKey',type:'password',required:true,maxLength:256,autoComplete:'off'})),$('div',{className:'page-actions'},$('button',{type:'submit',className:'btn secondary',disabled:!!z.quoteLoading},'Save key'),this.marketKey&&button('Forget key',()=>{this.setMarketPrefs('',this.autoPrices)},'text',{disabled:!!z.quoteLoading}))),$('p',{className:'fine'},'Free market-data key from ',$('a',{href:'https://finnhub.io/register',target:'_blank',rel:'noopener noreferrer',style:{color:'var(--accent)'}},'Finnhub'),'. Key saved encrypted on this device only. Crypto needs no key.')),p&&$('div',{className:'stack'},$('div',{className:'cash-row'},$('b',null,ready.length+' available'),$('small',null,failed.length+' skipped')),$('div',{className:'quote-rows'},p.rows.map(q=>$('div',{className:'list-row quote-result',key:q.symbol},$('div',null,$('b',null,q.symbol),$('small',null,q.source?q.source+' · '+q.asOf.slice(0,10):q.reason)),$('div',{className:'quote-value'},$('b',null,q.source?displayPrice(q.value):'—'),q.source&&$('small',null,'Was '+displayPrice(q.old)))))), $('div',{className:'page-actions'},button('Apply prices',()=>this.commitPrices(),'primary',{disabled:!ready.length||z.busy}),button('Cancel',()=>this.setState({quotePreview:null,quoteStatus:''}),'text'))),$('small',{className:'muted'},'Valid quotes save automatically when you request an update. One saved quote per asset per day. Stock quotes use their actual market date. The compact counter counts new or replaced saved observations, not unchanged provider quotes.'))}

 priceHistoryTools(){const s=this.state.data,latest=activePriceRows(s),targets=quoteTargets(s);return $('div',{className:'stack'},$('div',{className:'page-actions'},button('‹ Investments',()=>this.go('investments'),'text'),button('+ Manual price',()=>{const target=targets[0];if(target)this.open('transactions',null,{type:'price',symbol:target.symbol,account:target.account,activePriceOnly:true})},'primary',{disabled:!targets.length})),this.pricePanel(),fold('Latest saved prices', $('p',{className:'fine'},latest.length+' active assets · Currently held only'),latest.length?$('div',{className:'axis161-price-list',role:'group','aria-label':'Latest saved prices list'},$('div',{className:'axis161-price-head','aria-hidden':true},$('span',null,'Asset'),$('span',null,'Date'),$('span',null,'Unit price'),$('span',null,'')),...latest.map(({symbol,observation:t})=>$('button',{key:symbol,type:'button',className:'axis161-price-item',onClick:()=>t?.type==='price'?this.open('transactions',t,{activePriceOnly:true}):this.open('transactions',null,{type:'price',symbol,account:targets.find(q=>q.symbol===symbol)?.account,activePriceOnly:true}),'aria-label':symbol+' · '+(t?t.date+' · '+displayPrice(t.price):'No recorded price')},$('span',{className:'axis161-price-symbol'},$('b',null,symbol),t&&t.type!=='price'&&$('small',null,'Trade')), $('span',{className:'axis161-price-date'},t?t.date:'—'),$('b',{className:'axis161-price-value'},t?displayPrice(t.price):'—'),$('span',{className:'v6-chevron','aria-hidden':true},'›')))):$('p',{className:'empty'},'No active assets.'),$('p',{className:'fine'},'Tap an asset to edit its recorded price or add a manual observation. Historical sold assets remain available for balances and performance.'),button('Download complete asset history (JSON)',()=>{if(confirm('Export readable asset prices and holdings? Includes historical sold assets. This file is not encrypted.'))downloadText(JSON.stringify(dailyAssetHistory(s)), 'axis-daily-asset-history-'+iso()+'.json','application/json')},'secondary')))}
 performancePanel(){let s=this.state.data,z=this.state,range=z.perfRange||'all',mode=z.perfMode||'asset',groups=s.assetGroups||[],names=new Map(displayAccounts(s).map(a=>[a.id,a.name])),first=s.transactions.filter(t=>['buy','sell','asset_transfer'].includes(t.type)).reduce((d,t)=>t.date<d?t.date:d,iso()),days=range==='all'?Math.max(1,Math.round((Date.parse(iso())-Date.parse(first))/86400000)+1):Number(range),p=performanceData(s,days),eligible=new Set(portfolioAccounts(s).filter(a=>v6OwnerMatch(a,z)).map(a=>a.id)),account=eligible.has(z.perfAccount)?z.perfAccount:'',rows=lendingPerformanceRows(s,p.rows).filter(r=>(!account||r.account===account)&&eligible.has(r.account)),buckets=performanceBuckets(rows,mode,groups,names).sort((a,b)=>a.name.localeCompare(b.name)),chosen=buckets.find(b=>b.id===z.perfSelected),all=combinePerformance(chosen?chosen.rows:rows,p.dates),last=all.values.at(-1)||0,options=buckets.map(b=>({value:b.id,label:b.name})),format=v=>(v>0?'+':'')+usd(v),labels=[p.start,p.dates[Math.floor(days/2)],p.end],value=all.marketValues.at(-1)||0,basis=all.basisValues.at(-1)||0;let sel=(label,value,opts,change)=>$('label',{className:'field'},$('span',null,label),$('select',{value,onChange:e=>change(e.target.value)},opts.map(o=>$('option',{key:o.value,value:o.value},o.label))));return card('Investment history',(account?(names.get(account)||account):'All investment accounts')+' · Choose an asset or group. Both charts use the same dates.',$('div',{className:'segmented'},[['1','1D'],['7','1W'],['30','1M'],['90','3M'],['365','1Y'],['all','All']].map(([d,label])=>button(label,()=>this.setState({perfRange:d}),range===d?'selected':'text',{key:d}))),$('div',{className:'filter-grid'},sel('Breakdown',mode,[{value:'asset',label:'Assets'},{value:'account',label:'Accounts'},{value:'group',label:'Asset groups'}],v=>this.setState({perfMode:v,perfSelected:''}))),sel('View',chosen?.id||'',[{value:'',label:'All selected investments'},...options],v=>this.setState({perfSelected:v})),$('div',{className:'metrics'},(chosen||z.page==='assetDetail')&&metric('Holding value',usd(value),'Last recorded prices'),metric('Open cost basis',usd(basis),'Remaining invested cost'),(chosen||z.page==='assetDetail')&&metric('Unrealized gain / loss',format(value-basis),'Current holdings vs cost',value>=basis?'positive':'negative'),metric('Period gain / loss',format(last),p.start+' → '+p.end,last>=0?'positive':'negative'),metric('Investment income',usd(all.income),'Paid distributions · included in period gain')),$('h3',null,'Market value over time'),chart(all.marketValues,labels,p.dates),chosen&&mode==='asset'&&chosen.id!=='(Unallocated income)'&&z.page!=='assetDetail'&&button('Unit price history · '+chosen.name,()=>this.go('assetDetail',{perfAccount:account,perfSelected:chosen.id,perfMode:'asset'}),'text'),$('h3',null,'Cumulative gain / loss over selected period'),chart(all.values,labels,p.dates),$('small',{className:'muted'},'Gains exclude new purchases and sales cash flows; include trading fees and identifiable paid distributions. '+(all.missingDays?all.missingDays+' position-days without a new observed price; earlier prices carried forward. ':'')+(all.stale?all.stale+' current position(s) have older prices. ':'')+'Estimates based on recorded prices, not guaranteed daily market closes.'),fold('Gain / loss by '+mode,barPlot(buckets.map(b=>({name:b.name,value:combinePerformance(b.rows,p.dates).values.at(-1)})),{empty:'No recorded gains or losses.'})),fold('Calculation',$('p',{className:'fine'},'Market value is units held × last recorded price. Period gain is closing market value minus opening market value, minus purchases and incoming asset transfers, plus sales, outgoing asset transfers and identifiable cash distributions. Fees are included. All begins the day before the first recorded trade. Unallocated investment income is shown separately. Groups can overlap. Missing observations are carried forward, not invented.')))}
 assetGroupEditor(){let s=this.state.data,groups=s.assetGroups||[],editing=groups.find(g=>g.id===this.state.editGroup),symbols=[...new Set([...s.transactions.filter(t=>trade(t.type)&&t.symbol).map(t=>t.symbol),...(editing?.symbols||[])])].sort(),chosen=this.state.groupSymbols||[],name=this.state.groupName||'';return $('div',{className:'stack'},...groups.map(g=>$('div',{className:'list-row',key:g.id},$('div',null,$('b',null,g.name),$('small',null,g.symbols.join(', '))),$('div',{className:'actions'},button('Edit',()=>this.setState({editGroup:g.id,groupName:g.name,groupSymbols:g.symbols.slice()}),'text'),button('Delete',async()=>{if(!confirm('Delete this asset group? Holdings are unchanged.'))return;try{await this.save({...this.state.data,assetGroups:(this.state.data.assetGroups||[]).filter(x=>x.id!==g.id)});this.setState({perfSelected:'',editGroup:null,groupName:'',groupSymbols:[]});}catch(e){this.notify(e.message)}},'danger text')))),button('+ New group',()=>this.setState({editGroup:'new',groupName:'',groupSymbols:[]}),'secondary'),this.state.editGroup&&$('form',{onSubmit:async e=>{e.preventDefault();let n=name.trim();if(!n||!chosen.length)return this.notify('Enter a name and select assets.');try{let current=this.state.data,list=current.assetGroups||[],g={id:editing?.id||id(),name:n,symbols:chosen.slice().sort()};if(list.some(x=>x.id!==g.id&&x.name.toLowerCase()===n.toLowerCase()))return this.notify('Group name already exists.');await this.save({...current,assetGroups:[...list.filter(x=>x.id!==g.id),g]});this.setState({editGroup:null,groupName:'',groupSymbols:[],perfMode:'group',perfSelected:g.id});}catch(err){this.notify(err.message)}}},$('label',{className:'field'},$('span',null,'Group name'),$('input',{value:name,maxLength:80,required:true,onChange:e=>this.setState({groupName:e.target.value}),placeholder:'e.g. Broad market ETFs'})),$('small',null,chosen.length+' selected'),$('div',{className:'group-picker'},symbols.map(sym=>$('label',{className:'check-label',key:sym},$('input',{type:'checkbox',checked:chosen.includes(sym),onChange:e=>this.setState({groupSymbols:e.target.checked?[...chosen,sym]:chosen.filter(x=>x!==sym)})}),sym))),$('div',{className:'page-actions'},$('button',{className:'btn primary',type:'submit',disabled:this.state.busy},'Save group'),button('Cancel',()=>this.setState({editGroup:null,groupName:'',groupSymbols:[]}),'text'))))}
 async clearPortfolio(){if(this.saving||this.quoteBusy||this.state.busy)return this.notify('Finish the current save or price update first.');const s=this.state.data,count=s.transactions.filter(t=>trade(t.type)&&(!productSymbol40(t.symbol)&&(!v92Enabled(s)||t.symbol!==lendingSymbol))).length;if(!count&&!s.holdings.length)return this.notify('The portfolio is already empty.');const msg='Are you sure you want to clear the entire portfolio?\n\nThis removes '+count+' investment trades, asset transfers and price observations across investment accounts'+(v92Enabled(s)?' (stablecoin lending is retained)':'')+', plus opening holdings. Bank transactions, cash transfers, dividends, loans, accounts and allocation targets are kept. Brokerage cash balances, net worth and historical returns may be inaccurate until investment history is reimported. If linked, deletion will sync to other devices.\n\nAn encrypted backup will be exported first. Cancel to keep your portfolio.';if(!confirm(msg))return;try{const next=clearPortfolioData(s);await window.FolioVault.backup();if(this.state.data!==s||this.saving||this.quoteBusy)throw Error('Data changed while preparing the backup. Nothing was cleared; try again.');if(!confirm('Encrypted backup export started. Have you saved the backup safely? Select OK to permanently clear the portfolio, or Cancel to keep it.'))return;await this.save(next);this.setState({perfAccount:'',perfSelected:'',quotePreview:null,quoteStatus:''});this.notify('Portfolio cleared. Reimport investment history to restore balances.')}catch(err){this.notify('Portfolio not cleared: '+err.message)}}

 basicRulesPanel(){let s=this.state.data,rules=s.rules||[],list=categoryList(s);return card('Categorization rules','Match descriptions to categories. Apply to imports or history.', $('form',{onSubmit:e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.currentTarget)),c=list.find(x=>x.name===f.category);if(!f.match.trim()||!c||!['income','expense'].includes(c.kind))return this.notify('Choose an income or expense category and a phrase.');this.structure({...s,rules:[...rules,{id:id(),match:f.match.trim(),kind:c.kind,category:c.name}]},'Rule added.');e.currentTarget.reset()}},$('div',{className:'filter-grid'},field('Description contains','match'),field('Set category','category',{options:list.filter(c=>['income','expense'].includes(c.kind)&&!c.archived).map(c=>c.name)})),$('button',{type:'submit',className:'btn secondary'},'Add rule')), $('label',{className:'check-label'},$('input',{type:'checkbox',checked:!!s.autoRules,onChange:e=>this.structure({...s,autoRules:e.target.checked},'Rule preference saved.')}),'Apply rules to new imported records'),rules.map(r=>$('div',{className:'list-row',key:r.id},$('div',null,$('b',null,r.match),$('small',null,r.kind+' → '+r.category)),button('Remove',()=>this.structure({...s,rules:rules.filter(x=>x.id!==r.id)},'Rule removed.'),'text'))),button('Preview historical recategorization',()=>{let count=0,transactions=s.transactions.map(t=>{let x=applyRule(s,t);if(x.category!==t.category)count++;return x});if(!count)return this.notify('No matching changes.');if(confirm('Apply rules to '+count+' historical records? Balances will not change.')){let next={...s,transactions};if(v82Hierarchy(s)){const old=new Map(s.transactions.map(t=>[t.id,t]));for(const t of transactions)if(old.get(t.id)?.category!==t.category)next=v82RecordEdit(next,t,undefined,old.get(t.id));}delete next.lastImport;this.structure(next,'Rules applied.')}}));}
 splitExpense(t){if(t.type!=='expense')return this.notify('Only expenses can be split.');let s=this.state.data;this.setState({splitItem:t});}
 basicSplitPanel(){let t=this.state.splitItem,s=this.state.data;if(!t)return null;return card('Split expense',usd(t.amount)+' · '+t.date,$('form',{onSubmit:e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.currentTarget)),a=money(n(f.first)),b=money(t.amount-a);if(a<=0||b<=0)return this.notify('Both portions must be positive.');if(!s.transactions.some(x=>x.id===t.id&&fingerprint(x)===fingerprint(t)))return this.notify('Original transaction changed.');const secondId=id();let next={...s,transactions:s.transactions.flatMap(x=>x.id!==t.id?[x]:[{...t,amount:a,category:f.category1},{...t,id:secondId,amount:b,category:f.category2}])};if(v82Hierarchy(s)){const first=next.transactions.find(x=>x.id===t.id),second=next.transactions.find(x=>x.id===secondId),sourceSub=v82Subcategory(s,t);next=v82RecordEdit(next,first,undefined,t);next=v82RecordEdit(next,second,second.category===t.category?sourceSub:undefined,null);const meta=next.classificationMetadata;next={...next,classificationMetadata:{...meta,records:meta.records.map(r=>r.transaction_id===secondId?{...r,split_from_transaction_id:t.id}:r)}};}delete next.lastImport;this.structure(next,'Expense split.');this.setState({splitItem:null})}},num('First portion ($)','first',money(t.amount/2),.01,t.amount-.01,.01),field('First category','category1',{options:categoryOptions(s,'expense',t.category),value:t.category,groupKind:'expense',data:s}),field('Remaining portion category','category2',{options:categoryOptions(s,'expense',t.category),value:t.category,groupKind:'expense',data:s}),$('button',{type:'submit',className:'btn primary'},'Save split'),button('Cancel',()=>this.setState({splitItem:null}))));}
 basicCategoryAdmin(){let s=this.state.data,list=categoryList(s),active=list.filter(c=>manageableCategory(c)&&!c.archived),archived=list.filter(c=>manageableCategory(c)&&c.archived);const row=c=>$('details',{className:'category-editor',key:c.name},$('summary',null,$('span',{style:{color:c.color}},'● '),c.name),$('form',{onSubmit:e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.currentTarget));try{let name=f.name.trim();if(list.some(x=>x.name.toLowerCase()===name.toLowerCase()&&x.name!==c.name))throw Error('Name exists; use merge instead.');this.structure(changeCategory(s,c.name,name,{color:f.color}),'Category updated.')}catch(err){this.notify(err.message)}}},$('div',{className:'filter-grid'},field('Rename','name',{value:c.name}),field('Color','color',{type:'color',value:c.color})),$('button',{type:'submit',className:'btn secondary'},'Save name / color')), $('form',{onSubmit:e=>{e.preventDefault();let dest=e.currentTarget.elements.dest.value,action=e.nativeEvent?.submitter?.value||'merge';try{const next=action==='delete'?deleteCategory(s,c.name,dest):changeCategory(s,c.name,dest);if(confirm((action==='delete'?'Delete ':'Merge ')+c.name+'? Existing transactions are kept. If used, spending, reimbursements and budget limits move to the selected category.'))this.structure(next,'Category '+(action==='delete'?'deleted':'merged')+'.')}catch(err){this.notify(err.message)}}},field('Move records to','dest',{options:[{value:'',label:'Select destination'},...active.filter(x=>x.name!==c.name&&x.kind===c.kind).map(x=>({value:x.name,label:x.name}))],required:false}),$('div',{className:'page-actions'},$('button',{type:'submit',value:'merge',className:'btn secondary'},'Merge'),$('button',{type:'submit',value:'delete',className:'btn danger'},'Delete category'))),button('Archive',()=>{if(confirm('Hide this category from new selections? Historical records remain visible.'))this.structure({...s,categories:list.map(x=>x.name===c.name?{...x,archived:true}:x)},'Category archived.')},'text'));return card('Manage categories','Merge or delete categories without deleting transactions. Reimbursements follow their expense category.', $('form',{onSubmit:e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.currentTarget)),name=f.name.trim();if(!name||isRecovery(name)||nonOperating.has(name)||list.some(c=>c.name.toLowerCase()===name.toLowerCase()))return this.notify('Category already exists or is reserved.');this.structure({...s,categories:[...list,{name,color:f.color,kind:f.kind}]},'Category added.');e.currentTarget.reset()}},$('div',{className:'filter-grid'},field('New category','name'),field('Kind','kind',{options:['expense','income']}),field('Color','color',{type:'color',value:'#94a3b8'})),$('button',{type:'submit',className:'btn secondary'},'Add category')), $('h3',null,'Expenses'),active.filter(c=>c.kind==='expense').map(row),$('h3',null,'Income'),active.filter(c=>c.kind==='income').map(row),archived.length>0&&fold('Archived categories',archived.map(c=>$('div',{className:'list-row'},c.name,button('Restore',()=>this.structure({...s,categories:list.map(x=>x.name===c.name?{...x,archived:false}:x)},'Category restored.'),'text')))),button('Undo structural change',()=>this.undoStructure()));}

 categoryMode(){const mode=this.state.categoryPresentation;return $('div',{className:'segmented'},['simple','detail'].map(v=>button(v==='simple'?'Simplified':'Detailed',()=>{try{localStorage.setItem('folio-category-presentation',v)}catch{}this.setState({categoryPresentation:v})},mode===v?'selected':'text',{key:v}))) }
 categoryLine(x,extra=''){return $('div',{className:'category-line'},$('i',{className:'category-dot',style:{background:x.color}}),$('span',{className:'category-name'},x.name),$('strong',{className:x.value<0?'positive':''},usd(x.value)+extra))}
 basicCategoryDistribution(s,ts,kind,range){const items=categoryItems(s,ts,kind),simple=this.state.categoryPresentation!=='detail',groups=groupCategoryItems(items,kind),rows=simple?groups:items,link=(x,group)=>button('View transactions',()=>this.go('transactions',{...activityDefaults,...range,activityCategory:x.name,activityGroupKind:group?kind:'',activityIncomeDetail:!group&&kind==='income',activityBudgetNet:kind==='expense'}),'text',{'aria-label':'View transactions for '+x.name});return card(kind==='income'?'Income breakdown':'Spending breakdown',kind==='income'?'Classified income only.':'Net spending after reimbursements.',this.categoryMode(),categoryRing(rows,kind),$('div',{className:'category-list'},...rows.filter(x=>simple?x.rows.length:Math.abs(x.value)>1e-9).map(x=>simple?$('details',{className:'category-group-row',key:x.name},$('summary',null,this.categoryLine(x),$('span',{className:'category-chevron','aria-hidden':true},'›')),$('div',{className:'category-children'},link(x,true),...x.rows.map(y=>$('div',{className:'category-sub-row',key:y.name},this.categoryLine(y),link(y,false))))):$('div',{className:'category-sub-row',key:x.name},this.categoryLine(x),link(x,false))))) }

 basicExpenseTimeline(s,ts,from,to,owner){
  const z=this.state,group=z.expenseTimelineGroup||'',allItems=categoryItems(s,ts,'expense',true),subOptions=allItems.filter(x=>!group||categoryGroup(x.name,'expense')===group).sort((a,b)=>a.name.localeCompare(b.name)),sub=subOptions.some(x=>x.name===z.expenseTimelineSub)?z.expenseTimelineSub:'',label=sub||group||'All expenses';
  let rows;try{rows=monthlyExpenseHistory(s,ts,from,to)}catch(e){return card('Monthly expense timeline','', $('p',{className:'fine'},e.message))}
  const values=rows.map(r=>monthlyExpenseValue(r,group,sub)),dates=rows.map(r=>new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(r.month+'-01T00:00:00Z'))),total=money(values.reduce((a,b)=>a+b,0)),selectedStats=F6.monthStats(rows.map((r,i)=>({...r,total:values[i],partial:r.from!==r.month+'-01'||r.to!==new Date(Date.UTC(+r.month.slice(0,4),+r.month.slice(5,7),0)).toISOString().slice(0,10)})),z.v6CompleteOnly!==false),avg=selectedStats.average,go=r=>this.go('transactions',{...activityDefaults,activityFrom:r.from,activityTo:r.to,activityOwner:owner,activityCategory:sub||group,activityGroupKind:group&&!sub?'expense':'',activityBudgetNet:!!sub,activityExpenseNet:!sub&&!group});
  return card('Monthly expense timeline','Net expenses per calendar month, not cumulative. Uses Analytics date and owner filters.',
   $('div',{className:'filter-grid'},$('label',{className:'field'},$('span',null,'Category'),$('select',{value:group,onChange:e=>this.setState({expenseTimelineGroup:e.target.value,expenseTimelineSub:''})},$('option',{value:''},'All expenses'),expenseGroups.map(g=>$('option',{key:g[0],value:g[0]},g[0])))),$('label',{className:'field'},$('span',null,'Subcategory'),$('select',{value:sub,onChange:e=>this.setState({expenseTimelineSub:e.target.value})},$('option',{value:''},'All subcategories'),subOptions.map(x=>$('option',{key:x.name,value:x.name},x.name))))),
   rows.length?$('div',{className:'stack'},$('div',{className:'metrics'},metric('NET SPENDING',usd(total),label),metric('MONTHLY AVERAGE',avg===null?'—':usd(avg),selectedStats.count+' included months')),$('div',{key:JSON.stringify([label,from,to,owner,dates]),className:'chart-frame'},$(ValueChart,{values,dates,labels:dates,onInspect:i=>go(rows[i])})), $('p',{className:'fine'},'Tap or slide to inspect each month. Partial months are shown.'),$('label',{className:'check-label'},$('input',{type:'checkbox',checked:z.v6CompleteOnly!==false,onChange:e=>this.setState({v6CompleteOnly:e.target.checked})}),'Exclude partial months from average'),rows.length>1&&$('div',{className:'cash-row'},$('small',null,'Latest vs previous month (may be partial)'),$('b',null,v6Sign(values.at(-1)-values.at(-2)))), $('div',{className:'page-actions'},button('Download monthly values (CSV)',()=>downloadReport(['Month','Net expenses'],rows.map((r,i)=>[r.month,values[i].toFixed(2)]),'axis-monthly-expenses')),button('Download category comparison (CSV)',()=>downloadReport(['Month',...(group?subOptions.map(x=>x.name):expenseGroups.map(g=>g[0]))],rows.map(r=>[r.month,...(group?subOptions.map(x=>monthlyExpenseValue(r,group,x.name)):expenseGroups.map(g=>monthlyExpenseValue(r,g[0],''))).map(v=>v.toFixed(2))]),'axis-monthly-category-comparison')))) : $('p',{className:'empty'},'No months in this date range.'))
 }
  
 export(){window.FolioVault.backup().then(()=>this.notify('Encrypted backup prepared. Confirm the file is saved outside this browser.')).catch(e=>this.notify('Backup failed: '+e.message))}
 async restore(e){e.preventDefault();if(this.saving||this.axis66Restoring)return;if(window.FolioVault.linked())return this.notify('Restore is disabled while linked to avoid overwriting synced records.');const form=e.currentTarget,file=form.elements.backup.files[0],pass=form.elements.backupPassword.value,base=this.state.data;if(!file||!pass)return this.notify('Choose an encrypted backup and enter its password.');if(!confirm('Replace current records with this encrypted backup? Export your current records first.'))return;this.axis66Restoring=true;form.elements.backupPassword.value='';this.setState({axis66Restoring:true});try{if(file.size>axis66BackupLimit)throw Error('Backup exceeds the 100 MB file limit.');const data=await window.FolioVault.readBackup(JSON.parse(await file.text()),pass);if(window.FolioVault.linked()||this.state.data!==base||this.saving)throw Error('Workspace changed during verification. Nothing was restored. Reopen recovery and try again.');await this.save(data,{forceRecovery:true,requireUnlinked:true});form.reset();this.go('overview');this.notify('Backup restored and saved.')}catch(err){this.notify('Restore failed: '+err.message)}finally{this.axis66Restoring=false;this.setState({axis66Restoring:false});}}
 async reset(data){if(window.FolioVault.linked())return this.notify('Reset is disabled while linked to avoid erasing records on other devices.');try{await this.save(data,{forceRecovery:true,requireUnlinked:true});this.go('overview');this.notify('Workspace saved.')}catch(err){this.notify(err.message)}}

 async previewExchange(e){e.preventDefault();if(this.saving)return;let form=e.currentTarget;try{let file=form.elements.exchangeFile.files[0],text=form.elements.exchangeText.value;if(file&&text.trim())throw Error('Choose either a file or pasted text, not both.');if(file){if(file.size>50000000)throw Error('File too large.');text=await F7.readExchangeFile(file)}let base=this.state.data,accounts=accountReview(base,text);this.setState({exchangePreview:null,accountReview:{text,accounts,base}});this.notify('Review account mapping before previewing transactions.')}catch(err){this.setState({exchangePreview:null,accountReview:null});this.notify(err.message)}}
 previewMapped(e){e.preventDefault();if(this.saving)return;let r=this.state.accountReview;if(!r||r.base!==this.state.data){this.setState({accountReview:null,exchangePreview:null});return this.notify('Records changed. Select the file again.');}try{let f=new FormData(e.currentTarget),choices=r.accounts.map((a,i)=>({target:f.get('target'+i),type:f.get('type'+i)})),p=prepareAccounts(r.base,r.text,choices);this.setState({exchangePreview:{...p,base:r.base},accountReview:null});this.notify('Review account creation and transactions before confirming.')}catch(err){this.notify(err.message)}}
 async applyExchange(){let p=this.state.exchangePreview;if(!hasExchangeChanges(p)||this.saving)return;if(p.base!==this.state.data){this.setState({exchangePreview:null});return this.notify('Records changed. Preview again.')}try{if(p.updated?.length&&!confirm(p.lending19?'Apply the lending reconciliation and update vault quantities, reward sources and valuation? Cash postings stay unchanged.':p.v93TravelReview?'Apply verified travel review? The reviewed payment will split into two expense rows. Daily account totals and net worth remain unchanged.':p.v92Reorganization?'Apply verified account reorganization? Account assignments will change and documented pocket transfers will be restored. Existing amounts, dates, and total net worth are preserved.':'Update classifications or approved descriptions of '+p.updated.length+' existing transactions? Amounts, dates, and accounts will not change.'))return;let before=this.state.data,structural=!!(p.updated?.length||p.newAccounts?.length||p.categoryChanges||p.metadataChanges);if(p.notes?.length&&!confirm('Some existing definitions or audit notes will be retained. Review the import notes before proceeding. Continue?'))return;await this.save({...p.next,lastImport:structural?[]:p.added.map(t=>({id:t.id,fingerprint:fingerprint(t)}))},{auditSource:'import',forceRecovery:!!p.lending19});if(structural)this.structuralUndo={before,after:this.state.data};this.setState({exchangePreview:null});this.notify('Imported '+p.added.length+' · updated '+(p.updated?.length||0)+(p.lending19?' lending entries · created ':' categories · created ')+(p.newAccounts?.length||0)+' accounts.')}catch(e){this.notify(e.message)}}
 async undoExchange(){let s=this.state.data,b=s.lastImport;if(!Array.isArray(b)||!b.length||this.saving)return;let byId=new Map(s.transactions.map(t=>[t.id,fingerprint(t)]));if(!b.every(x=>byId.get(x.id)===x.fingerprint))return this.notify('Imported records changed. Edit them manually.');if(!confirm('Remove the last imported batch?'))return;try{let ids=new Set(b.map(x=>x.id));await this.save({...deleteTransactionRecords(s,[...ids]),lastImport:[]});this.notify('Last import reversed.')}catch(e){this.notify(e.message)}}
 async exportExchange(e){e.preventDefault();let f=Object.fromEntries(new FormData(e.currentTarget)),s=this.state.data;if(f.from&&f.to&&f.from>f.to)return this.notify('Start date must precede end date.');let rows=exchangeRows(s,f.from,f.to,f.account);if(!rows.length)return this.notify('No matching transactions.');if(!confirm('Export '+rows.length+' transactions as UNENCRYPTED financial data? JSON includes category and audit metadata. Keep the file private.'))return;try{const csv=f.format==='csv',gz=f.format==='gzip',name='axis-transactions-'+iso();if(csv)downloadText(exchangeCSV(rows),name+'.csv','text/csv');else{const text=JSON.stringify(portableExport(s,f.from,f.to,f.account));if(gz){if(!window.CompressionStream)throw Error('Compression is unavailable on this browser. Use JSON instead.');const blob=await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).blob();F7.downloadBlob(blob,name+'.json.gz');}else downloadText(text,name+'.json','application/json');}}catch(err){this.notify(err.message)}}
 exchangeSections(){let s=this.state.data,p=this.state.exchangePreview,r=this.state.accountReview,ef=this.state.exportFilters||{},exportAccounts=exchangeAccounts(s,exchangeRows(s,ef.from,ef.to,ef.account)),names=Object.fromEntries((p?.next?.accounts||s.accounts).map(a=>[a.id,a.name]));return $('div',{className:'stack'},card('Import transactions','JSON, compressed JSON (.gz) or CSV',$('form',{onSubmit:e=>this.previewExchange(e)},$('label',{className:'field'},$('span',null,'Transaction file'),$('input',{name:'exchangeFile',type:'file',accept:'.json,.csv,.gz,application/json,text/csv,application/gzip'})),$('label',{className:'field'},$('span',null,'Or paste transaction data'),$('textarea',{name:'exchangeText',rows:5,placeholder:'Paste JSON or CSV here',style:{width:'100%',fontSize:'16px',background:'var(--input)',color:'var(--ink)',padding:'12px'}})),$('button',{type:'submit',className:'btn primary',disabled:this.state.busy},'Preview import')),button('Download example JSON',()=>downloadText(JSON.stringify({format:'folio-transactions-v1',accounts:[{name:s.accounts[0]?.name||'Your account name',type:s.accounts[0]?.type||'Checking'}],transactions:[{id:'example-001',date:iso(),type:'expense',account:s.accounts[0]?.name||'Your account name',amount:25,category:'Groceries',note:'Example only'}]},null,2),'axis-example.json','application/json')), $('p',{className:'fine'},'Match accounts before confirming. Duplicates are skipped.')),
 r&&card('Review accounts',r.accounts.length+' accounts referenced · '+r.accounts.filter(a=>!a.matches.length).length+' missing',$('form',{onSubmit:e=>this.previewMapped(e)},$('p',{className:'fine'},'Match or create accounts. New accounts start at $0; reconcile partial histories separately.'),r.accounts.map((a,i)=>$('div',{key:a.name,className:'card',style:{padding:'12px',marginBottom:'8px'}},$('b',null,a.name),$('p',{className:'fine'},a.count+' transaction references · '+(a.matches.length===1?'Existing match':a.matches.length?'Ambiguous match':'Missing account')),field('Destination','target'+i,{value:a.matches.length===1?a.matches[0]:a.matches.length?'':'create',options:[{value:'',label:'Choose account'},...(!a.matches.length?[{value:'create',label:'Create new account'}]:[]),...s.accounts.map(x=>({value:x.id,label:x.name+' · '+x.type}))]}),!a.matches.length&&field('Type if creating'+(a.declared?' (from file)':' (suggested)'),'type'+i,{value:a.type,options:types}))),$('div',{className:'page-actions'},$('button',{type:'submit',className:'btn primary'},'Preview transactions'),button('Cancel',()=>this.setState({accountReview:null,exchangePreview:null}))))),
 p&&card('Review import',p.added.length+' new · '+(p.updated?.length||0)+(p.lending19?' lending updates · ':' category updates · ')+p.skipped.length+' duplicates skipped', $('p',null,(p.categoryChanges||0)+' category definitions added · '+(p.metadataChanges||0)+' classification metadata additions · '+(p.auditChanges||0)+' activity history entries'),p.notes?.length>0&&fold('Import notes ('+p.notes.length+')',...p.notes.slice(0,25).map(x=>$('small',null,x)),p.notes.length>25&&$('small',null,'Additional notes available in the CSV.'),button('Download import notes',()=>downloadReport(['Note'],p.notes.map(x=>[x]),'axis-import-notes'),'text')),p.newAccounts?.length>0&&$('div',null,$('b',null,'Accounts to create ('+p.newAccounts.length+')'),table(['Account','Type','Opening balance'],p.newAccounts.map(a=>[a.name,a.type,usd(a.opening)]))),p.accountMappings&&$('details',null,$('summary',null,'Review all account mappings'),table(['In file','In AXIS','References'],p.accountMappings.map(a=>[a.name,a.target,a.count]))),table(['Date','Type / description','Account','Amount','Status'],[...p.added.map(t=>[t,'New']),...(p.updated||[]).map(t=>[t,p.lending19?'Lending update':'Category update']),...p.skipped.map(t=>[t,'Skipped'])].slice(0,100).map(([t,status])=>[t.date,labels[t.type]+' · '+(t.note||t.category),names[t.account]+(t.to?' → '+names[t.to]:''),txDisplay(t),status])),$('p',null,'Net worth after import: '+usd(net(p.next,iso()))+' (change '+usd(net(p.next,iso())-net(s,iso()))+')'),$('div',{className:'page-actions'},button('Confirm import',()=>this.applyExchange(),'primary',{disabled:!hasExchangeChanges(p)||this.state.busy}),button('Cancel',()=>this.setState({exchangePreview:null})))),Array.isArray(s.lastImport)&&s.lastImport.length>0&&card('Undo last import','Only unchanged imported transactions can be reversed.',button('Undo '+s.lastImport.length+' imported transactions',()=>this.undoExchange(),'secondary',{disabled:this.state.busy})),card('Export selected transactions','Unencrypted. Full JSON preserves account opening balances, categories and audit history; filtered JSON excludes opening balances. CSV is transaction-only.',$('form',{onSubmit:e=>this.exportExchange(e),onChange:e=>this.setState({exportFilters:Object.fromEntries(new FormData(e.currentTarget))})},field('From date (optional)','from',{type:'date',required:false}),field('To date (optional)','to',{type:'date',required:false}),field('Account','account',{options:[{value:'',label:'All accounts'},...s.accounts.map(a=>({value:a.id,label:a.name}))],required:false}),field('File format','format',{options:[{value:'json',label:'JSON (lossless transactions)'},{value:'gzip',label:'Compressed JSON (.gz)'},{value:'csv',label:'CSV (transactions only)'}]}),$('p',{className:'fine'},'Accounts included ('+exportAccounts.length+'): '+(exportAccounts.map(a=>a.name+' ('+a.type+')').join(' · ')||'None')),$('button',{type:'submit',className:'btn primary'},'Export selected records')),$('p',{className:'fine'},'For recovery, use an encrypted backup.')))}

 accountTools(){const s=this.state.data,z=this.state,tab=z.axis63AccountTab==='merge'?'merge':'manage',opts=managed294(s).map(a=>({value:a.id,label:a.name}));return $('div',{className:'stack'},$('div',{className:'segmented',role:'group','aria-label':'Account tools'},...[['manage','Manage'],['merge','Merge']].map(([k,label])=>button(label,()=>this.setState({axis63AccountTab:k}),tab===k?'selected':'text',{'aria-pressed':tab===k}))),tab==='manage'?card('Account management','Manage balances, ownership and account lifecycle in Accounts.',v7Line('Active accounts',String(managed294(s).filter(a=>!a.archived&&!a.closed).length)),v7Line('Archived / closed',String(managed294(s).filter(a=>(a.archived||a.closed)).length)),button('+ Add account',()=>this.open('accounts'),'primary'),button('Manage account list ›',()=>this.go('accounts'),'secondary'),$(Order22,{app:this,s}),fold('Edit account names & identifiers',...managed294(s).map(a=>v6Row(a.name,axis64StatementLabel(a),'',()=>this.open('accountIdentity64',a),'accounts'))),button('Verify account balances ›',()=>this.go('review',{autoTab:'balance'}),'text')):card('Merge accounts','Keep one account and move its eligible history. Review carefully; investment positions cannot be merged automatically.',...groups29(s).filter(g=>g.cash).map(g=>g.cash.coinbaseParent===g.a.id?$('p',{key:g.a.id,className:'fine'},g.a.name+' includes its cash balance.'):button('Merge '+g.cash.name+' into '+g.a.name,()=>this.merge294({source:g.cash.id,destination:g.a.id}),'primary',{key:g.a.id})),opts.length>1?$('form',{onSubmit:e=>this.accountMerge(e)},field('Account to merge','source',{options:opts}),field('Keep this account','destination',{options:opts,value:opts[1]?.value}),$('button',{type:'submit',className:'btn secondary'},'Preview / merge')):$('p',{className:'fine'},'At least two accounts are required.'),button('Encrypted backups ›',()=>this.go('backupTools'),'text')),button('Undo last structural change',()=>this.undoStructure(),'text'));}

 async importReconciliation(e){let file=e.target.files?.[0];e.target.value='';if(!file||this.saving)return;try{if(file.size>50000000)throw Error('Patch too large.');let source=this.state.data,p=reconciliationPreview(source,await file.text());if(p.already)return this.notify('Reconciliation already applied.');if(this.state.data!==source||this.saving)throw Error('Ledger changed during preview. Please retry.');if(confirm(p.balanceCorrection?p.message:'Apply '+p.count+' reviewed record changes and create '+p.newAccounts+' loan accounts? Existing account balances and investment positions are unchanged.'))await this.structure(p.next,'Reconciliation applied.')}catch(err){this.notify(err.message)}}

 loanDetail(){let s=this.state.data,a=s.accounts.find(x=>x.id===this.state.loanId&&loanAccount(x));if(!a)return card('Loan unavailable','',button('Loans & receivables',()=>this.go('loans')));let b=balances(s,iso())[a.id]||0,rows=s.transactions.filter(t=>t.type!=='price'&&(t.account===a.id||t.to===a.id)).sort((x,y)=>y.date.localeCompare(x.date)),payable=a.name.startsWith('Loan payable'),names=Object.fromEntries(s.accounts.map(x=>[x.id,x.name]));return $('div',{className:'stack'},card(loanDisplayTitle(s,a),Math.abs(b)<.005?'Settled':'Outstanding',$('div',{className:'account-value'},usd(Math.abs(b))),$('p',{className:'fine'},Math.abs(b)<.005?'No remaining principal':payable?'Amount owed by you':'Amount owed to you'),$('div',{className:'page-actions'},button(payable?'Record borrowing':'Record loan repayment received',()=>this.loanMovement(a,true),'primary'),button(payable?'Record repayment made':'Record additional lending',()=>this.loanMovement(a,false),'secondary'),button('Edit loan',()=>this.open('accounts',a),'text'))),card('Loan history','Principal movements only',...rows.map(t=>$('div',{className:'list-row account-tx',key:t.id},$('div',null,$('b',null,t.category||labels[t.type]),$('small',null,t.date+' · '+(t.account===a.id?names[t.to]:names[t.account])),$('small',null,t.note||'')),$('div',{className:'account-tx-right'},$('b',null,usd(t.amount)),button('Edit',()=>this.open('transactions',t),'text')))),!rows.length&&$('p',{className:'empty'},'No loan movements yet.')))}

 themeSettings(){const api=window.FolioAppearance,current=api.get(),themes=api.palettes,choose=v=>{api.set(v);this.forceUpdate()},preview=([mode,name,desc,colors])=>$('button',{type:'button',className:'theme-preview '+mode,'aria-pressed':current===mode,onClick:()=>choose(mode)},$('strong',null,name),$('small',null,desc+(current===mode?' · Selected':'')),$('div',{className:'swatches'},colors.map(c=>$('i',{key:c,style:{background:c}})))),picker=(period,label)=>$('label',{className:'field'},$('span',null,label),$('select',{'aria-label':label,value:api.systemPalette(period),onChange:e=>{api.setSystemPalette(period,e.target.value);this.forceUpdate()}},...themes.map(([k,name])=>$('option',{key:k,value:k},name))));return $('div',{className:'stack'},card('Appearance','Eight palettes or automatic device appearance.',$('div',{className:'appearance-options'},button('System · Automatic',()=>choose('system'),current==='system'?'selected':'secondary',{'aria-pressed':current==='system'})),current==='system'&&$('div',{className:'filter-grid'},picker('day','System day palette'),picker('night','System night palette')),$('div',{className:'appearance-preview'},...themes.map(preview)),$('p',{className:'fine'},'Saved on this device. Theme changes do not modify financial data or sync settings.')))}
 sync(){return $('div',{className:'stack'},this.syncPanel())}
 exchangePage(){return this.exchange()}
 categoryTools(){if(v90Hierarchy(this.state.data)&&!this.state.data.rules?.length)return this.categoryAdmin();const tab=this.state.axis63CategoryTab==='rules'?'rules':'categories';return $('div',{className:'stack'},$('div',{className:'segmented',role:'group','aria-label':'Category tools'},button('Categories',()=>this.setState({axis63CategoryTab:'categories'}),tab==='categories'?'selected':'text'),button('Rules',()=>this.setState({axis63CategoryTab:'rules'}),tab==='rules'?'selected':'text')),tab==='categories'?this.categoryAdmin():this.rulesPanel());}
 
 pageContent(page){try{return typeof this[page]==='function'?this[page]():this.overview()}catch(err){console.error('AXIS screen error',page,err.name);return card('Could not open this screen','Your saved records have not been changed.',button('Return to Home',()=>this.go('overview'),'primary'))}}
 ownerFilter(){
  const {data,page}=this.state;
  if(!['overview','overviewTools','accounts','investments','portfolioTools','transactions','loans'].includes(page))return null;
  const current=v6Owner(this.state);
  const change=e=>this.setState({
   householdOwner:e.target.value,activityOwner:e.target.value,activityAccount:'',activityPage:0,
   perfAccount:'',perfSelected:'',intelAccount:'',intelAllocationDate:'',intelAllocationSelected:'',axis57Holding:''
  });
  return $('label',{className:'v6-owner'},$('span',null,'Owner'),
   $('select',{'aria-label':'Household owner',value:current,onChange:change},
    v6OwnerOptions(data,page,current).map(o=>$('option',{value:o,key:o},o||'All owners'))))
 }
 render(){axis140MarkRevision(this.state.data);let {page,data,toast}=this.state,title=pages.find(x=>x[0]===page)?.[1]||'Home',active=page==='accountDetail'?(this.state.detailOrigin||'overview'):['accounts','loans','loanDetail','accountTools'].includes(page)?'accounts':['assetDetail','valuations','portfolioTools'].includes(page)?'investments':['analytics','budget','health','plan','cashflow','review','overviewTools'].includes(page)?'planning':mainPages.some(x=>x[0]===page)?page:'',status=this.state.saveStatus+(window.FolioVault.linked()?' · '+(this.state.syncStatus||'Sync pending'):''),warn=/failed|paused|error/i.test(status),road=['transactions','budget','health','cashflow','investments'].includes(page);return $('div',{className:'shell '+(road?'road181 ':'')+((this.state.density18||pref18('density'))==='compact'?'a18-compact ':'')+(this.state.hidden18?'a18-hidden':'')},$('aside',{className:'sidebar'},$('div',{className:'brand'},$('div',{className:'brand-mark','aria-hidden':true},'A'),$('div',null,$('b',null,'AXIS.'),$('small',null,'PERSONAL FINANCE'))),$('nav',{'aria-label':'Navigation',className:simple40(data)?'compact40':undefined},mainPages.filter(([key])=>key!=="investments"||!simple40(data)).map(([key,name])=>$('button',{type:'button',key,className:'nav-item'+(active===key?' active':''),onClick:()=>this.go(key),'aria-current':active===key?'page':undefined},navIcon(key==='planning'?'plan':key),name))),$('div',{className:'side-foot'},'AXIS '+AXIS_RELEASE+' · Private ledger')),$('main',null,$('nav',{className:'v103-top-nav','aria-label':'Page history and quick actions'},$('button',{type:'button',className:'v103-back',disabled:!this.backStack.length,'aria-label':'Go back',title:'Go back',onClick:()=>this.goBack()},v103BackIcon()),$('button',{type:'button',className:'v109-quick v109-activity','aria-label':'Add activity',title:'Add activity',onClick:()=>data.accounts.length?this.open('transactions'):this.open(!members40(data).length?'house40':'accounts')},'+ Activity'),saveDot182(this,status),$('button',{type:'button',className:'v109-quick v109-earnings','aria-label':'Add earnings',title:'Add earnings',onClick:()=>data.accounts.length?this.open('earnings106'):this.open(!members40(data).length?'house40':'accounts')},'+ Earnings'),$('button',{type:'button',className:'v103-back v104-forward',disabled:!this.forwardStack.length,'aria-label':'Go forward',title:'Go forward',onClick:()=>this.goForward()},v103BackIcon()),$('button',{type:'button',className:'axis82-settings',title:'Settings','aria-label':'Settings','aria-current':['settings','more','appearance','sync','exchangePage','accountTools','categoryTools','backupTools','dataHealth'].includes(page)?'page':undefined,onClick:()=>this.go('settings')},navIcon('settings'))),road?top181(this,page,title):$('header',{className:'topbar'},$('h1',null,title),$('div',{className:'topright'},this.ownerFilter(),$('span',{className:'release-version sr181'},AXIS_RELEASE),privacyButton182(this))),data.demo&&$('div',{className:'demo-banner'},$('span',null,'Sample data'),button('Start fresh',()=>{if(confirm('Replace sample data with an empty workspace?'))this.reset(empty())},'text')),$('div',{className:'content','data-page':page},warn&&$('div',{className:'warning182',role:'alert'},status),this.state.status18&&card('Save status','',$(Save18,{app:this,status,data}),statusKey182()),road&&this.state.panel181&&$('div',{className:'line181'},privacyButton182(this),$('span',{className:'release-version sr181'},AXIS_RELEASE)),road&&this.state.panel181&&this.ownerFilter(),page==='overview'&&!data.accounts.length?start40(this):this.pageContent(page))),this.modal(),toast&&$('div',{className:'toast',role:'status'},$('span',null,toast),/Undo available/i.test(toast)&&this.structuralUndo&&button('Undo',()=>this.undoStructure(),'text',{'aria-label':'Undo saved activity'})),this.state.hidden18&&privacy18(this))}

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
App.prototype.accounts=function(){const s=this.state.data,z=this.state,k='year',inv=new Set(portfolioAccounts(s).map(a=>a.id)),l=totals29(s,axis80Snapshot(s).l),rows=grouped29(s).filter(a=>!loanAccount(a)&&v6OwnerMatch(a,z)),query=String(z.accountSearch||''),searching=!!query.trim(),matches=new Set(axis40AccountMatches(rows,query).map(a=>a.id)),real=s.accounts.filter(a=>!a.archived&&!a.closed&&!loanAccount(a)&&v6OwnerMatch(a,z)),unreconciled=real.filter(a=>!a.reconciledOn).length,groups=[['Checking',a=>!a.archived&&!inv.has(a.id)&&a.type==='Checking'],['Savings & HYSA',a=>!a.archived&&!inv.has(a.id)&&['Savings','HYSA','CD'].includes(a.type)],['Credit cards',a=>!a.archived&&a.type==='Credit card'],['Investments',a=>!a.archived&&a.type!=='Credit card'&&inv.has(a.id)],['Other accounts',a=>a.archived||(a.type!=='Credit card'&&!inv.has(a.id)&&!['Checking','Savings','HYSA','CD'].includes(a.type))]];return $('div',{className:'stack',key:'accounts-page'},$('section',{className:'card'},$('label',{className:'field axis40-search'},$('span',null,'Find account'),$('input',{type:'search','aria-label':'Find account',placeholder:'Name, statement name, last 4 or type',value:query,onChange:e=>this.setState({accountSearch:e.target.value})})),searching&&$('div',{className:'axis40-quick-links'},$('small',null,matches.size+' matches · group totals unchanged'),button('Clear search',()=>this.setState({accountSearch:''}),'text')),...groups.map(([label,test])=>{let rs=rows.filter(test).sort((a,b)=>Number(!!a.archived)-Number(!!b.archived)),expanded=searching?rs.some(a=>matches.has(a.id)):!!z.accountExpanded?.[label],visible=rs.filter(a=>searching?matches.has(a.id):!v111HideZero()||Math.abs(l.balances[a.id]||0)>.005||a.archived),panel='account-group-'+label.toLowerCase().replace(/[^a-z]+/g,'-');const showGrowth=label==='Savings & HYSA'||label==='Investments',total=money(rs.reduce((a,x)=>a+(l.balances[x.id]||0),0)),groupGrowth=showGrowth&&rs.length?result41(s,rs,k):null;if(searching&&!visible.length)return null;return $('section',{className:'v6-group',key:label},$('button',{type:'button',className:'account-group-toggle','aria-label':label,'aria-expanded':expanded,'aria-controls':panel,disabled:searching,onClick:()=>this.setState(prev=>({accountExpanded:{...prev.accountExpanded,[label]:!prev.accountExpanded?.[label]}}))},$('span',{className:'account-group-chevron','aria-hidden':true},expanded?'⌄':'›'),$('b',null,label),showGrowth?v101GrowthValue(total,groupGrowth,true):$('strong',null,usd(total))),$('div',{id:panel,hidden:!expanded},expanded&&(visible.length?$('div',{className:'v6-list'},visible.map(a=>v6Row(a.name,accountOwner(a)+' · '+a.type+(a.archived?' · '+v111StatusLabel(a):'')+(a.reconciledOn?' · Reconciled '+a.reconciledOn:''),showGrowth?v101GrowthValue(l.balances[a.id]||0,result41(s,[a],k)):usd(l.balances[a.id]||0),()=>this.openAccount(a),'accounts'))):$('p',{className:'empty'},'No accounts in this group.'))))}),searching&&!matches.size&&$('p',{className:'empty'},'No matching accounts.'),$('small',{className:'muted v101-growth-note'},'YTD growth includes earnings and excludes deposits and withdrawals. * Uses older prices.')),axis77TransitCard(this,s,z),card('Loans & receivables','',v6Row('Personal loans','Separate from bank accounts',String(s.accounts.filter(a=>loanAccount(a)&&v6OwnerMatch(a,z)).length),()=>this.go('loans'),'loans')),card('Account review','Statement checks are optional; no balance is changed here.',v6Row('Statement reconciliation',unreconciled+' of '+real.length+' active real accounts without a recorded reconciliation date','',()=>this.go('review',{autoTab:'statements'}),'review'),v6Row('Manage accounts','Add, merge, archive and manage accounts','',()=>this.go('accountTools'),'accounts')))};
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
function targets24(app,account,positions){
 const s=app.state.data,rows=targetsFor26(s,account),old=s.targets.filter(t=>!t.account&&!isYield40(t.symbol));
 const name=axis13Scope(s,app.state,account)[0]?.name;
 const available=positions.filter(x=>!rows.some(t=>t.symbol===x.symbol));
 return fold('Edit allocation targets',
  account?stack18(hint18(name+' · '+pct(rows.reduce((n,t)=>n+t.weight,0))+' assigned'),
    ...rows.map(t=>$('div',{key:t.symbol,className:'budget-row'},
     v6Row(t.symbol,'Edit target',pct(t.weight),()=>app.open('targets',t)),
     button('Remove target',()=>app.remove('targets',t),'danger text',{'aria-label':'Remove '+t.symbol+' target'}))),
    available.length>0&&$('div',{className:'page-actions'},...available.map(x=>button('+ '+x.symbol,()=>app.open('targets',null,{account,symbol:x.symbol}),'secondary',{key:x.symbol}))),
    button('+ Set target',()=>app.open('targets',null,{account}),'secondary')
  ):pick18('Target account','',[['','Select account'],...axis13Scope(s,app.state).map(a=>[a.id,a.name])],v=>app.setState(axis79ScopeUpdate(v))),
  old.length>0&& !v6Owner(app.state)&&fold('Saved portfolio weights',hint18('Reference only. These weights do not affect account targets.'),
   ...old.map(t=>v7Line(t.symbol,pct(t.weight))),
   account&&!rows.length&&button('Copy to '+name,()=>{
    if(app.state.data===s&&confirm('Copy these weights to '+name+'?'))app.structure({...s,targets:[...s.targets,...old.map(t=>({...t,account}))]},'Targets copied to '+name);
   },'secondary')))

}
App.prototype.positionOverview=function(){const s=this.state.data,z=this.state,sym=z.perfSelected||'',a=portfolioScope(s,z.perfAccount),ids=new Set(portfolioAccounts(s).filter(x=>v6OwnerMatch(x,z)).map(x=>x.id)),l=lendingView(s,ledger(s,iso())),hs=l.holdings.filter(x=>x.symbol===sym&&ids.has(x.account)&&(!a||x.account===a));return $('div',{className:'stack'},card(sym||'Asset','Recorded positions',...hs.map(h=>v6Row(displayAccounts(s).find(x=>x.id===h.account)?.name||s.accounts.find(x=>x.id===h.account)?.name||h.account,displayQuantity(h.shares)+' units · '+displayPrice(h.price),usd(h.value),()=>this.go('accountDetail',{detailAccount:h.account}))),activePriceRows(s).some(r=>r.symbol===sym)&&button('Latest saved price',()=>this.go('valuations',{valuationSymbol:sym}))),this.performancePanel(),(()=>{let obs=new Map();for(const t of axis20Ordered(s))if(t.symbol===sym&&t.price>0&&t.date<=iso())obs.set(t.date,t.price);let dates=[...obs.keys()];return dates.length?card('Recorded unit prices','Trade prices and saved market observations; gaps are not filled.',chart(dates.map(d=>obs.get(d)),[dates[0],dates[Math.floor(dates.length/2)],dates.at(-1)],dates)):null})())};
App.prototype.loans=function(){const s=this.state.data,l=ledger(s,iso()),rows=s.accounts.filter(a=>loanAccount(a)&&v6OwnerMatch(a,this.state)),open=rows.filter(a=>Math.abs(l.balances[a.id])>=.005),closed=rows.filter(a=>Math.abs(l.balances[a.id])<.005),item=a=>v6Row(loanDisplayTitle(s,a),a.name.startsWith('Loan payable')?'Borrowed':'Lent',usd(Math.abs(l.balances[a.id]||0)),()=>this.go('loanDetail',{loanId:a.id}),'loans');return $('div',{className:'stack'},card('Outstanding loans','',...open.map(item),!open.length&&$('small',null,'No outstanding recorded principal.'),$('div',{className:'page-actions'},button('+ Money lent',()=>this.open('accounts',null,{loanNew:true,name:'Loan receivable · ',type:'Other',opening:0}),'primary'),button('+ Money borrowed',()=>this.open('accounts',null,{loanNew:true,name:'Loan payable · ',type:'Loan',opening:0})))),fold('Settled loans · '+closed.length,...closed.map(item)),button('Unlinked repayments & reconciliation',()=>this.go('dataHealth'),'text'))};
App.prototype.more=function(){return this.settings()};

// adds compact read-only sections to existing screens; no navigation or vault migration.
const v7API={reportingCash:combinedBalances341,marketHolding:h=>!isYield40(h.symbol),priceObservation:observation34,ledger,breakdown,chronological,reviewed,duplicates:F6.duplicates};
const v7Cache=new WeakMap();
function v7Cached(s,key,make){let c=v7Cache.get(s);if(!c){c=new Map();v7Cache.set(s,c)}return F6.boundedCache(c,iso()+'|'+key,make);}
// Separate bounded view caches, never serialized or used by validation, import or sync.
const axis80ViewCache=new WeakMap();
function axis80Memo(s,key,make){let c=axis80ViewCache.get(s);if(!c){c=new Map();axis80ViewCache.set(s,c);}return F6.boundedCache(c,JSON.stringify([iso(),key]),make,16);}
function axis80Snapshot(s,end=iso()){return axis80Memo(s,['snapshot',end],()=>{const raw=ledger(s,end);return {raw,l:lendingView(s,raw)};});}
function axis80DashboardModel(s,z,end=iso()){const period=v111Pref('period');return axis80Memo(s,['dashboard',v6Owner(z),period,end],()=>{const {raw,l:split}=axis80Snapshot(s,end),l=totals29(s,split),ids=v6Scope(s,z),rows=grouped29(s).filter(a=>!a.archived&&!loanAccount(a)&&v6OwnerMatch(a,z)),inv=new Set(portfolioAccounts(s).map(a=>a.id)),d=v86Distribution(s,z,split),g=v111Growth(s,z,raw,period,end),returns=v113DashboardReturns(s,rows,l,inv,period,end);return {raw,l,ids,rows,inv,d,g,returns,transit:scopedTransit(raw,ids)};});}
const v7Line=(label,value)=>$('div',{className:'cash-row'},$('span',null,label),$('b',null,value));

function v7PriceCard(app,all=false){const s=app.state.data,z=app.state,accounts=portfolioAccounts(s).filter(a=>v6OwnerMatch(a,z)),account=accounts.find(a=>a.id===z.perfAccount),l=all?ledger(s,iso()):lendingView(s,ledger(s,iso())),ids=new Set(accounts.map(a=>a.id)),hs=l.holdings.filter(h=>h.symbol!==lendingSymbol&&(all||ids.has(h.account)&&(!account||h.account===account.id))),p=F7.priceCoverage(s.transactions,hs,iso(),axis20Ordered(s),t=>observation34(s,t)),names=new Map(displayAccounts(s).map(a=>[a.id,a.name]));return card('Valuation coverage','Latest recorded trade or price observation · as of '+iso(), $('div',{className:'big'},p.percent===null?'—':p.percent.toFixed(1)+'%'),$('small',null,'Share of recorded holdings value priced within 7 calendar days (not live quotes).'),v7Line('Recent value',usd(p.recent)),v7Line('Stale value',usd(p.stale)),v7Line('Stale / missing positions',p.staleCount+' / '+p.missing), (p.staleCount>0||p.missing>0)&&fold('Review stale or missing observations',...p.positions.filter(h=>h.status!=='Recent').slice(0,30).map(h=>v7Line(h.symbol+' · '+(names.get(h.account)||h.account)+' · '+(h.observed||'No observation'),usd(h.value))),button('Download all coverage (CSV)',()=>downloadReport(['Symbol','Account','Value','Observation','Age days','Status'],p.positions.map(h=>[h.symbol,names.get(h.account)||h.account,h.value,h.observed,h.age,h.status]),'axis-price-coverage'),'text')),app.state.page!=='valuations'&&button('Asset prices',()=>app.go('valuations'),'text'));}

App.prototype.ledgerDiagnostics=function(){const s=this.state.data,z=this.state,p=v7Cached(s,'health',()=>F7.health(s,iso(),v7API)),names=new Map(s.accounts.map(a=>[a.id,a.name])),checks=[['Duplicate transaction IDs',p.duplicateIDs],['Duplicate audit IDs',p.duplicateMetadata],['Account cash differences',p.cashDiff.length],['Missing linked purchase',p.missingLinks.length],['Audit records without transaction',p.orphan.length],['Review references without transaction',p.pendingMissing.length+p.acceptedMissing.length]],issues=checks.reduce((v,x)=>v+x[1],0),items=[...p.unresolved.map(t=>['Unresolved review',t.id,t.date,names.get(t.account),t.category,t.note]),...p.exceptions.map(x=>['Accepted exception',x.transaction.id,x.transaction.date,names.get(x.transaction.account),x.transaction.category,x.note]),...p.missingLinks.map(r=>['Missing purchase link',r.transaction_id,r.date,r.source_account,r.category,r.linked_purchase_id]),...p.orphan.map(r=>['Orphan metadata',r.transaction_id,r.date,r.source_account,r.category,r.review_note]),...p.missingMetadata.map(t=>['No audit metadata',t.id,t.date,names.get(t.account),t.category,t.note]),...p.dupes.flatMap(g=>g.map(t=>['Possible duplicate',t.id,t.date,names.get(t.account),t.category,t.note])),...p.negativeCash.map(a=>['Negative cash',a.account,'',a.name,'',usd(a.cash)]),...p.cashDiff.map(a=>['Cash discrepancy',a.account,'',names.get(a.account),'',usd(a.difference)]),...p.pendingMissing.map(id=>['Missing pending review ID',id,'','','','']),...p.acceptedMissing.map(id=>['Missing accepted review ID',id,'','','',''])];return $('div',{className:'stack'},card('Ledger checks','Read-only; no automatic changes', $('div',{className:'big '+(issues||p.bridge.residual?'negative':'positive')},issues||p.bridge.residual?'Review needed':'Structural checks passed'),v7Line('Transaction records',String(p.recordCount)),v7Line('Historical audit records',String(p.metadataCount)),...checks.map(([name,v])=>v7Line(name,String(v))),v7Line('Wealth attribution residual',usd(p.bridge.residual)),button('Reconcile statement balances',()=>this.go('review',{autoTab:'balance'}),'secondary'),$('small',null,'Internal arithmetic checks do not verify the actual bank statements.')),card('Review & exceptions','Accepted exceptions are separate from unresolved review flags.',v7Line('Unresolved flags',String(p.unresolved.length)),v7Line('Accepted exceptions',String(p.exceptions.length)),v7Line('Possible duplicate groups',String(p.dupes.length)),v7Line('Records without audit metadata',String(p.missingMetadata.length)),v7Line('Negative cash accounts',String(p.negativeCash.length)),v7Line('Stale / missing prices',p.prices.staleCount+' / '+p.prices.missing),$('small',null,'New entries may legitimately lack historical classification metadata. Negative cash may be intentional or require statement reconciliation.'),fold('Accepted exceptions',...p.exceptions.map(x=>$('div',{className:'v7-note'},$('b',null,x.transaction.date+' · '+usd(x.transaction.amount)+' · '+x.transaction.category),$('small',null,x.note)))),fold('Unresolved / duplicate candidates',...p.unresolved.slice(0,20).map(t=>v7Row(t.note||t.category,t.date,usd(t.amount),()=>this.go('transactions',{...activityDefaults,activityFrom:t.date,activityTo:t.date,activityAccount:t.account}))),...p.dupes.slice(0,20).map(g=>v7Row(g[0].note||g[0].category,g[0].date+' · '+g.length+' records',usd(g[0].amount),()=>this.go('transactions',{...activityDefaults,activityFrom:g[0].date,activityTo:g[0].date,activityAccount:g[0].account})))),fold('Negative cash balances',...p.negativeCash.map(a=>v7Line(a.name,usd(a.cash)))),button('Download detailed health findings (CSV)',()=>downloadReport(['Finding','ID','Date','Account','Category','Details'],items,'axis-database-health'),'text'),button('Review investment prices',()=>this.go('valuations'),'secondary')),card('Apply reconciliation','Guarded update to existing ledger. Back up first.',$('label',{className:'field'},$('span',null,'Reconciliation patch (JSON)'),$('input',{type:'file',accept:'.json,application/json',disabled:z.busy,onChange:e=>this.importReconciliation(e)}))),button('Undo last change',()=>this.undoStructure(),'secondary',{disabled:!this.structuralUndo}));};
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
function v81HistoryPanel(app,kind,selected,period,balance,gain,price,custom){
 const account=kind==='account',tabs=account?[['balance','Balance'],['gain','Gain / loss']]:[['value','Value'],['gain','Gain / loss'],['price','Price']];
 const active=tabs.some(([k])=>k===selected)?selected:tabs[0][0],tabKey=account?'detailChartTab':'assetChartTab';
 const source=active==='gain'?gain:active==='price'?price:balance,parts=custom?[]:v81Children(source);
 // The former balance/value cards have their own period row. The gain account card also has one.
 const content=active==='gain'?(account?parts.slice(2):parts.slice(1)):active==='price'?parts.slice(1):parts.slice(2);
 const description=active==='gain'?'Cumulative trading gains · '+(account?'this account only':'this position only'):active==='price'?'Recorded unit prices only':account?'End-of-day balance · last recorded prices':'Market value in this account';
 return $('section',{className:'card v81-history-panel'},$('h2',null,'History'),$('div',{className:'v81-chart-tabs segmented-control',role:'group','aria-label':'Chart type'},...tabs.map(([k,label])=>button(label,()=>app.setState({[tabKey]:k}),active===k?'selected':'text',{'aria-pressed':active===k}))),$('div',{className:'v81-chart-period segmented-control',role:'group','aria-label':'Chart time range'},...[7,30,90,365,'all'].map(v=>button(v==='all'?'All':v===365?'1Y':v+'D',()=>app.setState(account?{detailPeriod:v,detailGainPeriod:v}:{assetRange:v}),period===v?'selected':'text',{'aria-pressed':period===v}))),$('p',{className:'muted v81-chart-description'},custom?.description||description),$('div',{className:'v81-chart-body',key:active},custom?custom.content:content));
}
App.prototype.accountWithHistory=function(){const tree=this.accountOverview(),s=this.state.data,a=displayAccounts(s).find(x=>x.id===this.state.detailAccount);if(!a||(tree.type||tree.tag)!=='div')return tree;const childrenOf=e=>R.Children?R.Children.toArray(e.props.children).filter(Boolean):(e.children||[]).flat(Infinity).filter(Boolean),cs=childrenOf(tree),first=cs[0],inv=new Set(portfolioAccounts(s).map(x=>x.id)),isInv=inv.has(a.id),kids=childrenOf(first),head=kids[0],val=kids[1],rest=kids.slice(2),l=lendingView(s,ledger(s,iso())),report=(isInv||['HYSA','Savings','CD'].includes(a.type))&&result41(s,[a],'year'),top=$('section',{className:'card v8-account-top'},head,val,report&&accountMetrics41(this,a,report),isInv&&pair('Cash',usd(l.cash[a.id]||0)),breakdown40(s,a,l),button('View transactions',()=>this.openActivity(a),'secondary'),fold('Account actions & details',...rest)),bal=cs[1],gain=isInv?cs[2]:null,hold=isInv?cs[3]:null,manage=cs[isInv?4:2];return $('div',{className:'stack v8-detail'},top,report?accountHistory41(this,report,isInv?gain:null):bal,v103AccountAnalysis(this,s,a),hold,manage&&fold('Manage account',manage));};
const v8AssetCache=new WeakMap();
function v8AssetHistory(s,a,sym,period=30,end=iso()){
 let cache=v8AssetCache.get(s);if(!cache){cache=new Map();v8AssetCache.set(s,cache)}const key=JSON.stringify([a.id,sym,period,end]);if(cache.has(key))return cache.get(key);const source=a.virtualLending?a.parent:a.id,events=s.transactions.filter(t=>trade(t.type)&&t.date<=end).slice().sort(chronological),first=events.find(t=>t.symbol===sym&&t.type!=='price'&&(t.account===source||t.to===source))?.date,start=period==='all'?(first?dayShift(first,-1):end):dayShift(end,-Number(period)),dates=[],values=[],total=[],realized=[],unrealized=[];for(let d=start;d<=end;d=dayShift(d,1)){const l=ledger(s,d,events),h=l.holdings.find(h=>h.account===source&&h.symbol===sym),r=money(l.realizedByPosition[posKey(source,sym)]||0),u=money((h?.value||0)-(h?.basis||0));dates.push(d);values.push(h?.value||0);realized.push(r);unrealized.push(u);total.push(money(r+u));}const out={dates,values,total,realized,unrealized,first:first||null};cache.set(key,out);return out;
}
App.prototype.positionWithHistory=function(){const s=this.state.data,z=this.state,sym=z.perfSelected||'',a=portfolioAccounts(s).find(a=>a.id===z.perfAccount);if(!a||!sym)return this.positionOverview();const x=accountInvestmentSummary(s,a),h=x.holdings.find(h=>h.symbol===sym),closed=x.closed.find(h=>h.symbol===sym),period=z.assetRange||30,mode=z.assetGainMode||'total',hist=v8AssetHistory(s,a,sym,period),observations=dailyObservations(s,sym).filter(o=>o.date<=iso()),last=observations.at(-1),prices=observations.filter(o=>period==='all'||o.date>=dayShift(iso(),-Number(period))),label=d=>[d[0],d[Math.floor(d.length/2)],d.at(-1)],val=h?.value||0,real=h?.realized??closed?.realized??0,unreal=h?.unrealized||0;const tree=$('div',{className:'stack v8-asset-detail'},card(sym,a.name+(h?' · Active position':' · Closed position'),$('div',{className:'account-value'},usd(val)),$('div',{className:'v6-pair'},$('div',null,$('small',null,'Lifetime trading P/L'),v8Gain(money(real+unreal))),$('div',null,$('small',null,'Units'),$('b',null,compactQuantity(h?.shares||0)))),$('div',{className:'v6-pair'},$('div',null,$('small',null,'Realized'),v8Gain(real)),$('div',null,$('small',null,'Unrealized'),v8Gain(unreal)))),card('Asset history','Market value in this account',$('div',{className:'segmented'},[7,30,90,365,'all'].map(v=>button(v==='all'?'All':v===365?'1Y':v+'D',()=>this.setState({assetRange:v}),period===v?'selected':'text'))),chart(hist.values,label(hist.dates),hist.dates)),card('Gain / loss history','Lifetime cumulative trading P/L · selected period',$('div',{className:'segmented account-gain-modes'},[['total','Total'],['realized','Realized'],['unrealized','Unrealized']].map(([v,t])=>button(t,()=>this.setState({assetGainMode:v}),mode===v?'selected':'text'))),chart(hist[mode],label(hist.dates),hist.dates)),card('Unit price','Latest recorded observation',last?$('div',{className:'v8-price-tag'},$('b',null,displayPrice(last.price)),$('small',null,last.date+' · '+last.source)): $('p',{className:'empty'},'No recorded price.'),h&&$('div',{className:'cash-row'},$('span',null,'Remaining cost basis'),$('b',null,usd(h.basis))),prices.length>0&&$('div',{className:'chart-frame'},$(ValueChart,{key:sym+'-'+period,values:prices.map(p=>p.price),labels:label(prices.map(p=>p.date)),dates:prices.map(p=>p.date),priceMode:true})),!prices.length&&last&&$('small',null,'No new observations in this range.'),$('small',{className:'muted'},'Recorded prices only; no fabricated observations.')),fold('More asset information',v6Row('All recorded prices','','',()=>this.go('valuations',{valuationSymbol:sym})),v6Row('Portfolio tools','','',()=>this.go('portfolioTools',{perfAccount:a.id,perfSelected:sym}))));const parts=v81Children(tree),top=v81Children(parts[0]),priceParts=v81Children(parts[3]);
 const quote=last?$('div',{className:'cash-row v81-latest-quote'},$('div',null,$('b',null,'Latest unit price'),$('small',null,last.date+' · '+last.source)),$('b',null,displayPrice(last.price))):$('p',{className:'muted'},'No recorded price.');
 const summary=$('section',{className:'card'},...top,quote,h&&$('div',{className:'cash-row'},$('span',null,'Remaining cost basis'),$('b',null,usd(h.basis))));
 // Remove the repeated quote and cost basis from the price tab, keeping the price chart and its empty-state message.
 const priceCard=$('section',{className:'card'},priceParts[0],...priceParts.slice(h?3:2));
 return $('div',{className:'stack v8-asset-detail'},summary,v81HistoryPanel(this,'asset',z.assetChartTab||'value',period,parts[1],parts[2],priceCard),parts[4]);};

// metadata-driven approved category taxonomy. No change to the cash/trade ledger.
function v82Hierarchy(s){const h=s?.classificationMetadata?.category_hierarchy;return h&&h.expense&&h.income?h:null;}
const v82MetaCache=new WeakMap();
function v82MetaIndex(s){const m=s.classificationMetadata;if(!m)return new Map();let idx=v82MetaCache.get(m);if(!idx){idx=new Map((m.records||[]).map(r=>[r.transaction_id,r]));v82MetaCache.set(m,idx)}return idx;}
function v82SubOptions(s,c){const h=v82Hierarchy(s);if(!h)return [];return (isRecovery(c)?h.expense[recoveryTarget(c)]:h.expense[c]||h.income[c])||[];}
function v82Subcategory(s,t){if(!v82Hierarchy(s))return '';const r=v82MetaIndex(s).get(t.id),opts=v82SubOptions(s,t.category);return r&&r.category===t.category&&opts.includes(r.subcategory)?r.subcategory:'';}
function v82RecordEdit(s,t,sub,old){if(v90Hierarchy(s)){if(t.type==='price')return s;const a=v90Activity(s,t),r=v82MetaIndex(s).get(t.id);if(old&&old.category!==t.category){const tmp={...s,classificationMetadata:{...s.classificationMetadata,records:s.classificationMetadata.records.filter(x=>x.transaction_id!==t.id)}};Object.assign(a,v90Activity(tmp,t));}if(a.category==='Reimbursements')return v90Record(s,t,a,old,sub);if(v90Hierarchy(s)[a.type]?.[a.category]?.includes(sub))a.subcategory=sub;return v90Record(s,t,a,old);}const m=s.classificationMetadata,prev=v82MetaIndex(s).get(t.id),opts=v82SubOptions(s,t.category);if(sub!==undefined&&sub!==''&&!opts.includes(sub))throw Error('Choose a valid subcategory.');let val=opts.includes(sub)?sub:sub===undefined&&prev?.category===t.category&&opts.includes(prev.subcategory)?prev.subcategory:opts.length===1?opts[0]:'';if(prev&&prev.category===t.category&&prev.subcategory===val&&old&&old.date===t.date&&old.account===t.account&&old.type===t.type)return s;const change={economic_type:prev?.economic_type||'',category:prev?.category??old?.category??'',subcategory:prev?.subcategory??'',date:prev?.date??old?.date??'',source_account:prev?.source_account??'',changed_at:new Date().toISOString()};const record={...prev,transaction_id:t.id,date:t.date,source_account:s.accounts.find(a=>a.id===t.account)?.name||'',account_owner:accountOwner(s.accounts.find(a=>a.id===t.account)),category:t.category,subcategory:val,...(!prev?{classification_basis:'Manual entry',economic_type:isRecovery(t.category)?'Reimbursement':t.type==='expense'?'Expense':t.type==='income'?'Income':'Financial operation'}:{}),...(old&&old.type!==t.type||old&&isRecovery(old.category)!==isRecovery(t.category)?{economic_type:isRecovery(t.category)?'Reimbursement':t.type==='expense'?'Expense':t.type==='income'?'Income':'Financial operation'}:{}),...(prev?{local_classification_history:[...(prev.local_classification_history||[]),change]}:{})};return {...s,classificationMetadata:{...m,records:prev?m.records.map(r=>r.transaction_id===t.id?record:r):[...(m.records||[]),record]}};}
function v82CheckMigration(s,next,source,doc){if(!s.classificationMetadata||!source.category_simplification||s.transactions.length!==next.transactions.length||next.accounts.length!==s.accounts.length)throw Error('The current vault is not the exact source dataset. Import into a separate empty vault.');const before=new Map(s.transactions.map(t=>[t.id,t])),oldRecords=v82MetaIndex(s),newRecords=new Map(source.records.map(r=>[r.transaction_id,r]));if(oldRecords.size!==newRecords.size)throw Error('Audit records differ; use a separate empty vault.');for(const t of next.transactions){const old=before.get(t.id),a=oldRecords.get(t.id),b=newRecords.get(t.id);if(!old||!F7.equal({...old,category:t.category},t)||!a||!b)throw Error('Financial or audit record differs; use a separate empty vault.');const {pre_simplification_classification:prior,...rest}=b;if(prior){if(prior.category!==a.category||(prior.subcategory??null)!==(a.subcategory??null))throw Error('Existing classification differs; use a separate empty vault.');const reverted={...rest,category:a.category};if(prior.subcategory_field_present)reverted.subcategory=a.subcategory;else delete reverted.subcategory;if(!F7.equal(a,reverted))throw Error('Existing audit information differs; use a separate empty vault.');}else if(!F7.equal(a,b))throw Error('Existing audit information differs; use a separate empty vault.');}for(const [k,v] of Object.entries(s.classificationMetadata)){if(['records','expense_categories','income_categories'].includes(k))continue;if(!F7.equal(v,source[k]))throw Error('Existing audit field differs: '+k);}for(const a of s.accounts){const incoming=doc.accounts.find(x=>x.name===a.name);if(!incoming||incoming.opening!==a.opening||incoming.type!==a.type)throw Error('Account definitions differ; use a separate empty vault.');}}
class V82CategoryFields extends R.Component{constructor(p){super(p);const {s,type,initial,reimbursement}=p,opts=v891EditorOptions(s,type,initial,reimbursement);this.state={cat:opts.includes(initial.category)?initial.category:opts[0]||'',sub:v82Subcategory(s,initial)};}render(){const {s,type,initial,reimbursement}=this.props,{cat,sub}=this.state,opts=v891EditorOptions(s,type,initial,reimbursement),subs=v82SubOptions(s,cat),value=subs.length===1?subs[0]:subs.includes(sub)?sub:'';return $('div',{className:'stack v82-classification'},$('label',{className:'field'},$('span',null,'Category'),$('select',{name:'category',value:cat,required:true,onChange:e=>this.setState({cat:e.target.value,sub:''})},categorySelectOptions(opts,type,s))),subs.length===1?$('input',{type:'hidden',name:'subcategory',value}):subs.length>1?$('label',{className:'field'},$('span',null,'Subcategory'),$('select',{name:'subcategory',value,onChange:e=>this.setState({sub:e.target.value})},$('option',{value:''},'Unspecified'),...subs.map(x=>$('option',{key:x,value:x},x)))):null);}}

function v82CategoryTotals(s,ts,kind,includeEmpty=false){const h=v82Hierarchy(s);if(!h)return [];const map=new Map(),make=c=>({name:c,color:categoryColor(s,c),value:0,rows:[],gross:0,recovered:0,sub:new Map()});for(const c of Object.keys(h[kind]))map.set(c,make(c));for(const t of ts){const c=catName(s,t),a=v90Hierarchy(s)?v90Activity(s,t):null,refund=kind==='expense'&&(a?a.category==='Reimbursements':t.type==='income'&&isRecovery(c));if(kind==='income'?!incomeCategoryMatch(s,t):!isClassifiedExpense(s,t))continue;const key=refund?(a?a.subcategory:recoveryTarget(c)||'General reimbursement'):c;if(!map.has(key))map.set(key,make(key));const g=map.get(key),sub=refund&&a?(v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory||''):v82Subcategory(s,t),v=refund?(t.type==='income'?-t.amount:t.amount):t.amount;g.value+=v;if(refund)g.recovered-=v;else g.gross+=t.amount;g.sub.set(sub,(g.sub.get(sub)||0)+v);}for(const g of map.values()){g.value=money(g.value);g.gross=money(g.gross);g.recovered=money(g.recovered);g.rows=[...g.sub].map(([key,value])=>({name:key||'Unspecified',key,value:money(value),color:g.color})).sort((a,b)=>b.value-a.value);delete g.sub;}return [...map.values()].filter(x=>includeEmpty||x.rows.length);}
function v82Drill(app,kind,range,category,sub=null){app.go('transactions',{...activityDefaults,...range,activityCategory:category,activitySubcategory:sub,activityBudgetNet:kind==='expense',activityIncomeDetail:kind==='income'});}
function v82Rows(app,groups,kind,range,budgets=null,limitMultiplier=1){return $('div',{className:'category-list'},...groups.map(g=>{const b=budgets?.find(b=>b.category===g.name),suffix=budgets?' / '+(b?usd(money(b.limit*limitMultiplier)):'No limit set'):'';return $('details',{className:'category-group-row',key:g.name},$('summary',null,app.categoryLine(g,suffix),$('span',{className:'category-chevron','aria-hidden':true},'›')),$('div',{className:'category-children'},b&&b.limit>0&&progress(g.value,b.limit*limitMultiplier,g.value>b.limit*limitMultiplier?'#b65b5b':g.color),g.recovered>0&&$('p',{className:'fine'},'Reimbursements: '+usd(g.recovered)),button('View transactions',()=>v82Drill(app,kind,range,g.name),'text'),...(budgets?[button(b?'Edit monthly limit':'Set monthly limit',()=>app.open('budgets',b||{category:g.name}),'text'),b&&button('Remove limit',()=>app.remove('budgets',b),'text')]:[]),...g.rows.map(r=>$('div',{className:'category-sub-row',key:r.key},app.categoryLine(r),button('View transactions',()=>v82Drill(app,kind,range,g.name,r.key),'text')))));}));}

App.prototype.categoryDistribution=function(s,ts,kind,range){if(!v82Hierarchy(s))return this.basicCategoryDistribution(s,ts,kind,range);const groups=v82CategoryTotals(s,ts,kind);return card(kind==='income'?'Income breakdown':'Spending breakdown',kind==='income'?'Classified income':'Net of reimbursements',categoryRing(groups,kind),v82Rows(this,groups,kind,range));};

App.prototype.expenseTimeline=function(s,ts,from,to,owner){if(!v82Hierarchy(s))return this.basicExpenseTimeline(s,ts,from,to,owner);const h=v82Hierarchy(s),z=this.state,cat=Object.keys(h.expense).includes(z.v82TimelineCategory)?z.v82TimelineCategory:'',sub=cat&&(z.v82TimelineSub===''||v82SubOptions(s,cat).includes(z.v82TimelineSub))?z.v82TimelineSub:null,rows=monthlyExpenseHistory(s,ts,from,to),byMonth=new Map();for(const t of ts){const k=t.date.slice(0,7);if(!byMonth.has(k))byMonth.set(k,[]);byMonth.get(k).push(t);}const values=rows.map(r=>{if(!cat)return r.total;const g=v82CategoryTotals(s,byMonth.get(r.month)||[],'expense').find(g=>g.name===cat);return sub==null?(g?.value||0):(g?.rows.find(x=>x.key===sub)?.value||0)});const stats=F6.monthStats(rows.map((r,i)=>({...r,total:values[i],partial:r.from!==r.month+'-01'||r.to!==new Date(Date.UTC(+r.month.slice(0,4),+r.month.slice(5,7),0)).toISOString().slice(0,10)})),z.v6CompleteOnly!==false);return card('Monthly expense timeline','Net expenses per calendar month',$('div',{className:'filter-grid'},$('label',{className:'field'},$('span',null,'Category'),$('select',{value:cat,onChange:e=>this.setState({v82TimelineCategory:e.target.value,v82TimelineSub:null})},$('option',{value:''},'All expenses'),...Object.keys(h.expense).map(c=>$('option',{key:c,value:c},c)))),cat&&$('label',{className:'field'},$('span',null,'Subcategory'),$('select',{value:sub==null?'__all':sub,onChange:e=>this.setState({v82TimelineSub:e.target.value==='__all'?null:e.target.value})},$('option',{value:'__all'},'All subcategories'),$('option',{value:''},'Unspecified'),...v82SubOptions(s,cat).map(c=>$('option',{key:c,value:c},c))))),rows.length?$('div',{className:'stack'},$('div',{className:'metrics'},metric('NET SPENDING',usd(values.reduce((a,b)=>a+b,0))),metric('MONTHLY AVERAGE',stats.average===null?'—':usd(stats.average),stats.count+' included months')),$('div',{className:'chart-frame',key:cat+'|'+sub},$(ValueChart,{values,dates:rows.map(r=>r.month),labels:rows.map(r=>r.month),onInspect:i=>cat?v82Drill(this,'expense',{activityFrom:rows[i].from,activityTo:rows[i].to,activityOwner:owner},cat,sub):this.go('transactions',{...activityDefaults,activityFrom:rows[i].from,activityTo:rows[i].to,activityOwner:owner,activityExpenseNet:true})})),$('label',{className:'check-label'},$('input',{type:'checkbox',checked:z.v6CompleteOnly!==false,onChange:e=>this.setState({v6CompleteOnly:e.target.checked})}),'Exclude partial months from average'),values.length>1&&$('div',{className:'cash-row'},$('small',null,'Latest vs previous month (may be partial)'),$('b',null,v6Sign(values.at(-1)-values.at(-2)))),button('Download monthly values (CSV)',()=>downloadReport(['Month','Net expenses'],rows.map((r,i)=>[r.month,values[i].toFixed(2)]),'axis-monthly-expenses'))):$('p',{className:'empty'},'No months in this date range.'));};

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
App.prototype.overview=function(){const s=this.state.data,z=this.state,{raw,l,ids,rows,inv,d,g,returns,transit}=axis80DashboardModel(s,z),tabs=[['checking','Checking',a=>!inv.has(a.id)&&a.type==='Checking'],['savings','Savings & HYSA',a=>!inv.has(a.id)&&['Savings','HYSA','CD'].includes(a.type)],['credit','Credit cards',a=>a.type==='Credit card'],['investments','Investments',a=>a.type!=='Credit card'&&inv.has(a.id)]],h=v6NetHistory(s,z),v=h&&h.vals,hide=v111HideZero();return home23(this,$('section',{className:'hero v8-hero v83-history axis102-net-worth'},$('div',{className:'axis102-net-head'},$('div',null,$('div',{className:'eyebrow'},'Net worth'),$('div',{className:'big'},usd(ledgerTotal(raw,ids))),growth18(z,h))), $('div',{className:'segmented axis102-range segmented-control',role:'group','aria-label':'Net worth chart range'},[7,30,90,'ytd',365,'all'].map(p=>button(p==='all'?'All':p==='ytd'?'YTD':p===365?'1Y':p+'D',()=>this.setState({period:p}),z.period===p?'selected':'text',{'aria-pressed':z.period===p}))),h&&v&&chart(v,[h.dates[0],h.dates[Math.floor(h.dates.length/2)],h.dates.at(-1)],h.dates),$('div',{className:'v6-pair v87-balance-totals'},$('div',null,$('small',null,'Assets'),$('b',{'data-balance-total':'assets'},usd(d.positive.total))),$('div',null,$('small',null,'Liabilities'),$('b',{'data-balance-total':'liabilities'},usd(Math.abs(d.negative.total))))),transit!==0&&$('div',{className:'fine v87-transit'},'Transfer clearing: '+usd(transit)+' (included in net worth)')),()=>budgetDashboard182(this),()=>card('Account balances','',...tabs.map(([k,label,test])=>{const rs=rows.filter(test),expanded=!!z.dashboardAccountExpanded?.[k],panel='dashboard-group-'+k,total=usd(rs.reduce((n,a)=>n+(l.balances[a.id]||0),0)),visible=rs.filter(a=>!hide||Math.abs(l.balances[a.id]||0)>.005),showGrowth=k==='savings'||k==='investments',growth=money(rs.reduce((n,a)=>n+(returns.get(a.id)||0),0));return $('section',{className:'v6-group dashboard-balance-group',key:k},$('button',{type:'button',className:'account-group-toggle dashboard-group-toggle','aria-label':label,'aria-expanded':expanded,'aria-controls':panel,onClick:()=>this.setState(prev=>({dashboardAccountExpanded:{...prev.dashboardAccountExpanded,[k]:!prev.dashboardAccountExpanded?.[k]}}))},$('span',{className:'axis102-group-icon','aria-hidden':true},axis101Icon(k==='investments'?'tag':'wallet')),$('span',{className:'axis102-group-name'},$('b',null,label),$('small',null,rs.length+' account'+(rs.length===1?'':'s'))),$('span',{className:'v101-account-amount dashboard-group-total'},$('strong',null,total),showGrowth&&v111GrowthLabel(growth,g.label,'net earnings and investment growth')),$('span',{className:'account-group-chevron','aria-hidden':true},expanded?'⌄':'›')),$('div',{id:panel,hidden:!expanded,className:'dashboard-group-content'},expanded&& (visible.length?visible.map(a=>v6Row(a.name,accountOwner(a)+' · '+a.type,$('span',{className:'v101-account-amount'},$('b',null,usd(l.balances[a.id]||0)),showGrowth&&v111GrowthLabel(returns.get(a.id)||0,g.label,'net earnings and investment growth')),()=>this.openAccount(a),'accounts')):$('p',{className:'empty'},'No accounts in this group.'))));}),button('View all accounts',()=>this.go('accounts'),'text')),()=>dashboard18(this),()=>v86DistributionPanel(this,s,z,l,d));};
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
// A transfer can affect two different reports. Use each in-scope posting
// once, preferring the send date if the same view contains both legs.
function postingDays48(t,scope){
 const sent=!scope||scope.has(t.account);
 if(t.type!=='transfer')return sent||(t.type==='asset_transfer'&&scope.has(t.to))?[t.date]:[];
 const received=!scope||scope.has(t.to);
 const date=receiptDate(t);
 if(!sent)return received?[date]:[];
 return received&&date!==t.date?[t.date,date]:[t.date];
}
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
function v91MovementValue(t){return Math.abs(t.type==='buy'?n(t.amount)+n(t.fee):t.type==='sell'?n(t.amount)-n(t.fee):n(t.amount));}
function v91ActivityDistribution(s,z){
 const loans=z.activityQuick==='loan'||(v90Hierarchy(s)&&z.activityQuick==='other'&&z.activityCategory==='Loans'),ids=loanIds(s),linked=!!(z.activityGroupKind||z.activityBudgetNet||z.activityIncomeDetail),scope=linked?z:{...z,activityCategory:loans&&v90Hierarchy(s)?'Loans':'',activitySubcategory:null},rows=v83ActivityRows(s,scope),groups=new Map();
 for(const t of rows){const name=(loans?v89Subcategory(s,t,ids):v89Category(s,t,ids))||'Uncategorized',r=groups.get(name)||{name,value:0,count:0};r.value+=v91MovementValue(t);r.count++;groups.set(name,r);}
 const items=[...groups.values()].map(r=>({...r,value:money(r.value)})).sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name)),total=money(items.reduce((a,b)=>a+b.value,0));
 return {items,total,count:rows.length,loans,linked};
}
function v91ActivityMap(app,s,z,set){
 const expanded=!!z.activityMapExpanded;
 const panel=$('button',{type:'button',className:'v91-map-toggle','aria-expanded':expanded,'aria-controls':'activity-category-map',onClick:()=>app.setState({activityMapExpanded:!expanded})},$('span',null,'Category Distribution'),$('span',{'aria-hidden':true},expanded?'⌄':'›'));
 if(!expanded)return $('section',{className:'card v91-distribution'},panel);
 const d=v91ActivityDistribution(s,z),q=z.activityQuick||'',selected=d.loans?z.activitySubcategory||'':z.activityCategory||'',palette=q==='expense'?v111LiabilityColors:q==='income'?colors:['#416d8e','#587f9f','#426983','#507789','#657d98','#54748a','#536784','#6b7991'],items=d.items.map((r,i)=>({...r,color:(q==='expense'||q==='income')?axis50Color(s,q==='expense'?'expense':'income',r.name):palette[i%palette.length],share:d.total?r.value/d.total*100:0})),tiles=v88Treemap(items.filter(r=>r.value>0)),active=items.find(r=>r.name===selected),choose=name=>{const next=selected===name?'':name;set(d.loans?{activityCategory:'Loans',activitySubcategory:next||null}:{activityCategory:next,activitySubcategory:null,activityGroupKind:'',activityExpenseNet:false,activityBudgetNet:false,activityIncomeDetail:false});},clear=()=>set(d.loans?{activityCategory:'Loans',activitySubcategory:null}:{activityCategory:'',activitySubcategory:null,activityGroupKind:'',activityExpenseNet:false,activityBudgetNet:false,activityIncomeDetail:false});
 const amount=active?active.value:d.total,caption=q==='income'?'Income':q==='expense'?'Gross expenses':'Movement volume (absolute amounts)';
 return $('section',{className:'card v91-distribution'},panel,$('div',{id:'activity-category-map',className:'v91-map-content'},$('div',{className:'v91-map-summary'},$('div',null,$('small',null,caption),$('strong',{'data-map-total':d.total},usd(amount))),selected&&button('Clear selection',clear,'text')), $('p',{className:'fine v91-map-context'},active?active.name+' · '+pct(active.share)+' of total':selected?selected+' · No matching amount':d.count.toLocaleString()+' activities · '+(d.loans?'By loan subcategory':'By category')),d.linked&&$('p',{className:'fine'},'Linked report scope. Selecting a category returns to ordinary Activity filtering.'),tiles.length?v110Chart(tiles,$('div',{className:'v91-map v110-holdings-map',role:'group','aria-label':'Activity category treemap'},...tiles.map((r,i)=>$('button',{type:'button',key:r.name,className:'v91-tile v110-holding-tile'+(selected&&selected!==r.name?' v91-dim':'')+(selected===r.name?' v91-active':''),'data-map-category':r.name,'aria-pressed':selected===r.name,'aria-label':'Select '+r.name+' '+usd(r.value)+' '+pct(r.share),title:r.name+' · '+usd(r.value)+' · '+pct(r.share),style:tileBox22(r,pref181(i,r.color)),onClick:()=>choose(r.name)},tileLabel22(r,r.name,r.share))))):$('p',{className:'empty'},'No nonzero monetary amounts match these filters.'),items.length>0&&$('div',{className:'v91-legend'},...items.map(r=>$('button',{type:'button',className:'v91-legend-row','data-map-legend':r.name,key:r.name,'aria-pressed':selected===r.name,onClick:()=>choose(r.name)},$('i',{className:'v91-swatch',style:{background:r.color},'aria-hidden':true}),$('span',{className:'v91-legend-name'},r.name),$('b',null,usd(r.value)),$('small',null,pct(r.share)), $('span',{'aria-hidden':true},selected===r.name?'✓':'›')))), $('p',{className:'fine'},q==='income'||q==='expense'?'Area represents monetary amounts. Tap a category to filter the list.':'Absolute activity amounts, not net cash flow. Each ledger record counted once. In All, identically named categories are combined.')));
}
function axis100ActivityIcon(s,t,ids){
 const a=v90Hierarchy(s)?v90Activity(s,t,ids):{type:t.type==='expense'?'Expense':t.type==='income'?'Income':'Other Movement',category:t.category},c=String(a.category||'').toLowerCase(),paths=a.type==='Other Movement'?a.category==='Reimbursements'?['M9 10l-5 5 5 5','M4 15h11a5 5 0 000-10h-3']:['M3 7h17m-5-5 5 5-5 5','M21 17H4m5-5-5 5 5 5']:a.type==='Income'?['M12 3v14m-5-5 5 5 5-5','M4 21h16']: /grocer|household|shopping/.test(c)?['M3 4h2l3 12h10l3-8H6','M9 20h.01M18 20h.01']: /home|housing|rent/.test(c)?['M3 11l9-8 9 8','M5 10v11h14V10M9 21v-7h6v7']: /travel|transport/.test(c)?['M3 16l2-8h14l2 8v4h-3v-2H6v2H3z','M3 13h18']: /dining|food|restaurant/.test(c)?['M5 3v8m4-8v8M3 7h8m-4 4v10','M17 3c-3 4-3 7 0 9h3V3m0 9v9']:['M4 6h16v14H4z','M4 10h16m-11 5h6'];
 return $('span',{className:'axis100-tx-icon','aria-hidden':true},$('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round'},...paths.map((d,i)=>$('path',{d,key:i}))));
}
App.prototype.transactions=function(){const s=this.state.data,original=v90Hierarchy(s)&&this.state.activityQuick==='loan'?{...this.state,activityQuick:'other',activityCategory:'Loans'}:this.state,calendar=original.activityView==='calendar',monthKey=axis151Month(original),z=calendar?{...original,activityYear:monthKey.slice(0,4),activityMonth:monthKey.slice(5,7),activityFrom:'',activityTo:''}:original,dayData=calendar?axis151ActivityCalendar(s,z,monthKey):null,rows=calendar?dayData.selected.rows:v83ActivityRows(s,z),account=z.activityAccount||'',ids=loanIds(s),names=new Map(displayAccounts(s).map(a=>[a.id,a.name])),cat=z.activityCategory||'',quick=z.activityQuick||'',year=z.activityYear||z.activityFrom?.slice(0,4)||iso().slice(0,4),mo=z.activityMonth??(z.activityFrom&&z.activityTo?(z.activityFrom.slice(0,7)===z.activityTo.slice(0,7)?z.activityFrom.slice(5,7):'all'):iso().slice(5,7)),years=[...new Set([iso().slice(0,4),...(calendar?[monthKey.slice(0,4)]:[]),...activityYears48(s)])].sort().reverse(),categories=[...new Set([...v891ActivityCategories(s,quick,ids),...(!quick&&cat?[cat]:[])])].sort(),subs=v90Hierarchy(s)&&!z.activityBudgetNet&&!z.activityIncomeDetail?v90Subs(s,quick,cat):cat==='Loans'?[...new Set(s.transactions.filter(t=>v89IsLoan(t,ids)).map(t=>v89Subcategory(s,t,ids)))].sort():cat?v82SubOptions(s,cat):[],size=60,pages=Math.max(1,Math.ceil(rows.length/size)),page=Math.min(z.activityPage||0,pages-1),visible=rows.slice(page*size,(page+1)*size),set=(extra)=>this.setState({...(z!==this.state?{activityQuick:z.activityQuick,activityCategory:z.activityCategory}:{}),...extra,activityPage:0,activitySelected:[],...(calendar&&('activityYear' in extra||'activityMonth' in extra||'activityFrom' in extra||'activityTo' in extra)?{activityCalendarDay:''}:{})}),sel=(label,value,options,onChange)=>$('label',{className:'field'},$('span',null,label),$('select',{'aria-label':label,value,onChange:e=>onChange(e.target.value)},...options.map(o=>$('option',{key:o.value,value:o.value},o.label)))),all=(xs,label='All')=>[{value:'',label},...xs],opt=x=>({value:x,label:x}),label=t=>{const c=v89Category(s,t,ids),sub=v89Subcategory(s,t,ids);return [(c||labels[t.type]||'Transaction').replace(/^Refund \/ reimbursement · /,'Reimbursement / '),sub].filter(Boolean).join(' / ')},amount=t=>v89Amount(t,account,ids,s),desc=t=>[v89AccountLabel(s,t,account,ids,names),v89Description(t)].filter(Boolean).join(' / '),posting=activityPosting48(s,z,ids),selected=new Set(z.activitySelected||[]),u=this.structuralUndo;return $('div',{className:'stack v83-activity axis83-activity'+(calendar?' axis83-calendar':'')},z.activityFiltersOpen&&$('div',{className:'axis150-primary-filters'},sel('Type',quick||z.activityType||'',all(v90Hierarchy(s)?[{value:'income',label:'Income'},{value:'expense',label:'Expense'},{value:'other',label:'Other Movement'}]:[{value:'income',label:'Income'},{value:'expense',label:'Expense'},{value:'refund',label:'Reimbursement'},{value:'loan',label:'Loans'}],'All types'),v=>set({activityQuick:v,activityType:'',activityAccount:account===v89LoanFilter&&v!=='loan'?'':account,activityCategory:v==='loan'?'Loans':'',activitySubcategory:null,activityGroupKind:'',activityExpenseNet:false,activityBudgetNet:false,activityIncomeDetail:false})),$('div',{className:'v83-date'},sel('Category',cat,all(categories.map(opt),'All'),v=>set({activityCategory:v,activitySubcategory:null,activityGroupKind:'',activityExpenseNet:false,activityBudgetNet:false,activityIncomeDetail:false})),sel('Subcategory',z.activitySubcategory==null?'__all':z.activitySubcategory,[{value:'__all',label:'All'},...(!v90Hierarchy(s)?[{value:'',label:'Unspecified'}]:[]),...subs.map(opt)],v=>set({activitySubcategory:v==='__all'?null:v})))),$('div',{className:'seg181 segmented-control',role:'group','aria-label':'Activity view'},button('Calendar',()=>{axis21RememberActivityView('calendar');set({activityView:'calendar',restore18:calendar?original.restore18:range18(original,monthKey),activityFiltersOpen:false,activityYear:monthKey.slice(0,4),activityMonth:monthKey.slice(5,7),activityFrom:'',activityTo:'',activityCalendarDay:'',activityBulk:false});},calendar?'selected':'text',{'aria-pressed':calendar}),button('List',()=>{axis21RememberActivityView('list');set({activityView:'list',restore18:null,activityFiltersOpen:false,...(calendar&&original.restore18?.key===monthKey?original.restore18.range:calendar?{activityYear:monthKey.slice(0,4),activityMonth:monthKey.slice(5,7),activityFrom:'',activityTo:''}:{})});},!calendar?'selected':'text',{'aria-pressed':!calendar})), z.page!=='transactions'&&button('Filters',()=>this.setState({activityFiltersOpen:!z.activityFiltersOpen}),'text'),$('div',{id:'axis40-activity-filters',hidden:!z.activityFiltersOpen,className:'card axis40-filter-body axis83-filter-body'},$('small',{className:'fine'},axis40FilterCaption(s,z)),!calendar&&$('div',{className:'page-actions',role:'group','aria-label':'Quick date filters'},button('This month',()=>set({activityYear:iso().slice(0,4),activityMonth:iso().slice(5,7),activityFrom:'',activityTo:''}),'text'),button('This year',()=>set({activityYear:iso().slice(0,4),activityMonth:'all',activityFrom:'',activityTo:''}),'text'),button('All dates',()=>set({activityYear:'all',activityMonth:'all',activityFrom:'',activityTo:''}),'text')),$('label',{className:'field axis40-search'},$('span',null,'Search activity'),$('input',{type:'search','aria-label':'Search activity',placeholder:'Try Market >50 or Chase December',value:z.activitySearch||'',onChange:e=>set({activitySearch:e.target.value})})),$('div',{className:'axis40-filter-body'},$('div',{className:'v83-date'},sel('Month',year==='all'&&!z.activityAccountDrill?'all':mo,[...(calendar?[]:[{value:'all',label:'All'}]),...Array.from({length:12},(_,i)=>({value:String(i+1).padStart(2,'0'),label:new Intl.DateTimeFormat('en-US',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2020,i,1)))}))],v=>set({activityMonth:v,activityYear:year==='all'&&!z.activityAccountDrill?iso().slice(0,4):year,activityFrom:'',activityTo:''})),sel('Year',year,[...(calendar?[]:[{value:'all',label:'All years'}]),...years.map(opt)],v=>set({activityYear:v,activityMonth:v==='all'&&!z.activityAccountDrill?'all':mo,activityFrom:'',activityTo:''}))),sel('Account',ids.has(account)?v89LoanFilter:account,all(v89AccountOptions(s,z), 'All accounts'),v=>set({activityAccount:v,...(v===v89LoanFilter?{activityQuick:v90Hierarchy(s)?'other':'loan',activityCategory:'Loans',activitySubcategory:null}:{})})),),z.activityMonth==null&&z.activityYear==null&&(z.activityFrom||z.activityTo)&&$('p',{className:'fine'},'Linked period: '+(z.activityFrom||'Beginning')+' – '+(z.activityTo||'Today')), $('div',{className:'page-actions'},button('Clear filters',()=>this.setState({...activityDefaults,restore18:null,...(calendar?{activityView:'calendar',activityMonth:monthKey.slice(5,7),activityYear:monthKey.slice(0,4),activityCalendarDay:dayData.selected.date}:{activityMonth:'all',activityYear:iso().slice(0,4)})}),'text'),button(z.activityAdvanced?'Hide advanced':'Advanced filters',()=>this.setState({activityAdvanced:!z.activityAdvanced}),'text'),button('Undo',()=>this.undoStructure(),'secondary',{disabled:!u})),axis83SavedFilters(this,z),button('Trades & dividends',()=>this.go('transactions',{...activityDefaults,activityView:'list',activityInvestment:true,activityOwner:v6Owner(z),activityYear:'all',activityMonth:'all'}),'text'),(quick==='loan'||account===v89LoanFilter||cat==='Loans')&&button('Record loan',()=>this.setState({modal:{kind:'v89Loan',operation:'lent'}}),'secondary'),z.activityAdvanced&&$('div',{className:'v89-advanced'},button('Manage loan history',()=>this.go('loans'),'text'),!calendar&&$('div',{className:'v83-date'},...['From','To'].map(k=>$('label',{className:'field',key:k},$('span',null,k),$('input',{type:'date',value:v83DateRange(z)[k.toLowerCase()],onChange:e=>{const r=v83DateRange(z);set({activityMonth:null,activityYear:null,activityFrom:k==='From'?e.target.value:r.from,activityTo:k==='To'?e.target.value:r.to})}})))),sel('Sort',z.activitySort||'date',[{value:'date',label:'Newest date'},{value:'amount',label:'Largest amount'},{value:'account',label:'Account'},{value:'category',label:'Category'}],v=>set({activitySort:v})),$('div',{className:'v83-date'},...['Min','Max'].map(k=>$('label',{className:'field',key:k},$('span',null,k+' amount'),$('input',{type:'number',min:0,value:z['activity'+k]||'',onChange:e=>set({['activity'+k]:e.target.value})})))),$('label',{className:'check-label'},$('input',{type:'checkbox',checked:!!z.activityReview,onChange:e=>set({activityReview:e.target.checked})}),'Review required only'),$('div',{className:'page-actions'},button(z.activityBulk?'Done selecting':'Select transactions',()=>this.setState({activityBulk:!z.activityBulk,activitySelected:[]}),'text'),z.activityBulk&&button('Select page',()=>this.setState({activitySelected:[...new Set([...selected,...visible.map(t=>t.id)])]}),'secondary'),z.activityBulk&&button('Clear',()=>this.setState({activitySelected:[]}),'text')),z.activityBulk&&selected.size>0&&$('div',null,button('Delete selected ('+selected.size+')',()=>this.deleteTransactions([...selected]),'danger'),v90Hierarchy(s)?$(V90BulkFields,{s,app:this,selected}):$('form',{onSubmit:e=>this.bulkEdit(e,selected)},field('Action','action',{options:[{value:'category',label:'Change category'},{value:'account',label:'Move source account'}]}),field('Category','category',{options:categoryList(s).filter(c=>!c.archived).map(c=>c.name)}),field('Destination account','destination',{options:realAccounts(s).filter(a=>!a.archived).map(a=>({value:a.id,label:a.name}))}),$('button',{className:'btn secondary',type:'submit'},'Preview bulk edit'))))),calendar?axis151CalendarPanel(this,dayData,set):$('div',{className:'stack axis83-list-tools'},axis40ActivitySummary(this,s,z,rows),v91ActivityMap(this,s,z,set)),calendar&&!z.activityBulk?day181(this,s,z,dayData,visible,amount,label,desc,page,pages,ids):card(calendar?axis85DayHeading(this,dayData):'Transactions',rows.length.toLocaleString()+(rows.length===1?' record':' records'),calendar&&dayData.selected.date<=iso()&&s.accounts.some(k=>!k.archived&&!loanAccount(k))&&button('Add activity on '+dayData.selected.date,()=>this.open('transactions',null,{type:'expense',date:dayData.selected.date}),'primary'),this.splitPanel(),...visible.map((t,i)=>$('div',{key:t.id},!calendar&&(i===0||posting(visible[i-1])!==posting(t))&&$('div',{className:'tx-date v931-day-header'},$('svg',{width:14,height:14,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,focusable:'false'},$('rect',{x:3,y:5,width:18,height:16,rx:2}),$('path',{d:'M16 3v4M8 3v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1'})),$('span',null,posting(t))),z.activityAdvanced&&z.activityBulk&&$('input',{type:'checkbox','aria-label':'Select '+t.id,checked:selected.has(t.id),onChange:e=>{const v=new Set(selected);e.target.checked?v.add(t.id):v.delete(t.id);this.setState({activitySelected:[...v]})}}),txRow182(this,s,t,ids,label,amount,desc))),!visible.length&&$('p',{className:'empty'},'No transactions match these filters.'),$('div',{className:'page-actions'},button('Previous',()=>this.setState({activityPage:page-1}),'secondary',{disabled:page===0}),$('span',null,'Page '+(page+1)+' of '+pages),button('Next',()=>this.setState({activityPage:page+1}),'secondary',{disabled:page>=pages-1}))));};
App.prototype.v89SaveLoan=async function(e){e.preventDefault();if(this.saving)return;const s=this.state.data,m=this.state.modal,f=Object.fromEntries(new FormData(e.currentTarget));try{const op=m.operation,borrow=op==='borrowed'||op==='repay',fromLoan=op==='borrowed'||op==='received',bank=realAccounts(s).find(a=>a.id===f.bank&&!a.archived&&!a.virtualLending);if(!bank||!owned40(accountOwner(bank)))throw Error('Select a financial account with an assigned owner.');if(!validPostingDate(f.date)||f.date>iso()||(f.destinationDate&&(!validPostingDate(f.destinationDate)||f.destinationDate>iso())))throw Error('Enter valid posting dates.');const amount=money(n(f.amount));if(!(amount>0))throw Error('Enter a positive amount.');let loan=s.accounts.find(a=>a.id===f.loan&&loanAccount(a)&&a.name.startsWith(borrow?'Loan payable':'Loan receivable')),accounts=s.accounts;if(f.loan==='__new'){if(!['lent','borrowed'].includes(op))throw Error('Select an existing loan for a repayment.');const person=String(f.counterparty||'').trim();if(!person)throw Error('Enter a loan name or counterparty.');const name=(borrow?'Loan payable · ':'Loan receivable · ')+person;if(accounts.some(a=>a.name.toLowerCase()===name.toLowerCase()))throw Error('This loan already exists. Select it instead.');loan={id:id(),name,type:borrow?'Loan':'Other',opening:0,owner:accountOwner(bank),aliases:[],archived:false};accounts=[...accounts,loan];}if(!loan)throw Error('Select a matching loan.');if(!['lent','borrowed'].includes(op)){const bal=ledger(s,f.date).balances[loan.id]||0;if(amount>Math.abs(bal)+.005||!(borrow?bal<0:bal>0))throw Error('The repayment exceeds the recorded outstanding principal on this date. Review the loan history first.');}const base={...s,accounts},t={id:id(),date:f.date,type:'transfer',account:fromLoan?loan.id:bank.id,to:fromLoan?bank.id:loan.id,amount,note:String(f.note||'').trim()||loan.name.replace(/^Loan (receivable|payable) · /,''),category:fromLoan?(borrow?'Loan received':'Loan repayment received'):(borrow?'Loan repayment made':'Loan given')};if(f.destinationDate&&f.destinationDate!==f.date)t.destinationDate=f.destinationDate;const next={...base,transactions:[...s.transactions,t]},updated=v82Hierarchy(s)?v82RecordEdit(next,t,'',null):next;if(!confirm('Record '+v89Subcategory(updated,t)+' of '+usd(amount)+'?'))return;if(this.state.data!==s)throw Error('Ledger changed. Try again.');await this.save(updated);this.structuralUndo={before:s,after:this.state.data};this.setState({modal:null,activityQuick:v90Hierarchy(s)?'other':'loan',activityCategory:v90Hierarchy(s)?'Loans':'',activitySubcategory:null,activityPage:0});this.notify('Loan movement recorded. Undo available.');}catch(err){this.notify(err.message);}};
App.prototype.v89LoanModal=function(){const s=this.state.data,m=this.state.modal,op=m.operation,borrow=op==='borrowed'||op==='repay',newAllowed=['lent','borrowed'].includes(op),loans=s.accounts.filter(a=>loanAccount(a)&&a.name.startsWith(borrow?'Loan payable':'Loan receivable')),options=[...(newAllowed?[{value:'__new',label:'New loan'}]:[]),...loans.map(a=>({value:a.id,label:loanDisplayTitle(s,a)}))],selected=options.some(a=>a.value===m.loan)?m.loan:options[0]?.value,bank=realAccounts(s).filter(a=>!a.archived).map(a=>({value:a.id,label:a.name}));return $('div',{className:'overlay',onClick:e=>{if(e.target===e.currentTarget)this.close()}},$('section',{className:'modal',role:'dialog','aria-modal':'true','aria-label':'Record loan'},$('div',{className:'modal-head'},$('h2',null,'Record loan'),button('✕',()=>this.close(),'text',{'aria-label':'Close dialog'})),$('form',{onSubmit:e=>this.v89SaveLoan(e)},$('label',{className:'field'},$('span',null,'Loan activity'),$('select',{value:op,onChange:e=>this.setState({modal:{...m,operation:e.target.value,loan:null}})},...Object.entries({lent:'Money lent',borrowed:'Money borrowed',received:'Repayment received',repay:'Repayment made'}).map(([value,label])=>$('option',{key:value,value},label)))),field('Financial account','bank',{options:bank,value:bank[0]?.value}),$('label',{className:'field'},$('span',null,'Loan / counterparty'),$('select',{name:'loan',value:selected||'',required:true,onChange:e=>this.setState({modal:{...m,loan:e.target.value}})},!options.length&&$('option',{value:''},'No matching loans'),...options.map(a=>$('option',{value:a.value,key:a.value},a.label)))),selected==='__new'&&field('Counterparty / loan name','counterparty',{required:true}),field('Withdrawal / source date','date',{type:'date',value:iso(),max:iso()}),field('Receipt / destination date (optional)','destinationDate',{type:'date',required:false,max:iso()}),num('Amount ($)','amount','',.01,1e12,.01),field('Description','note',{required:false}),$('p',{className:'fine'},'Recorded as a principal transfer, not ordinary income or an expense. Individual loan balances remain separate internally.'),$('div',{className:'form-actions'},button('Cancel',()=>this.close(),'secondary'),$('button',{className:'btn primary',type:'submit',disabled:!selected||!bank.length},'Save')))));};
App.prototype.loanAndActivityEditor=function(){const m=this.state.modal;if(m?.kind==='v89Loan')return this.v89LoanModal();if(m?.kind!=='transactionDetail')return this.baseEditor();const s=this.state.data,t=s.transactions.find(t=>t.id===m.item.id);if(!t)return null;const logical=axis87Draft(s,axis87RouteTrade(s,t)||t),names=new Map(displayAccounts(s).map(a=>[a.id,a.name])),r=v82MetaIndex(s).get(t.id),row=(k,v)=>v!==undefined&&v!==''&&$('div',{className:'cash-row'},$('span',null,k),$('b',null,String(v)));return $('div',{className:'overlay',onClick:e=>{if(e.target===e.currentTarget)this.close()}},$('section',{className:'modal',role:'dialog','aria-modal':'true','aria-label':'Transaction details'},$('div',{className:'modal-head v103-detail-modal-head'},$('button',{type:'button',className:'v103-back','aria-label':'Close dialog',title:'Back to transactions',onClick:()=>this.close()},v103BackIcon()),$('h2',null,'Transaction details')), $('div',{className:'account-value'},txPrimary(logical)),row('Date',dateLabel(logical)),row('Type',v90Hierarchy(s)?v90Activity(s,t).type:isRecovery(t.category)?'Reimbursement':labels[t.type]),row('Account',names.get(logical.account)),row('Destination',names.get(logical.to)),row('Category',v89Category(s,t)),row('Subcategory',v89Subcategory(s,t)||'Unspecified'),row('Trip',r?.trip_label),v90Hierarchy(s)&&v90Activity(s,t).category==='Reimbursements'&&row('Reimbursed expense detail',r?.reimbursed_expense_subcategory),v89IsLoan(t,loanIds(s))&&row('Recorded classification',catName(s,t)),row('Asset',t.symbol),row('Units',t.units),row('Price',t.price),row('Fee',t.fee),$('h3',null,'Description'),$('p',{className:'v83-full-note'},t.note||'No description'),r?.review_note&&fold('Audit notes',$('p',null,r.review_note)),lazy18('Receipt on this device',()=>$(Receipt18,{id:t.id,key:t.id})),axis78AuditPanel(s,t.id),t.type==='expense'&&button('Split expense',()=>{this.close();this.splitExpense(t)},'text'),axis77DuplicateDraft(s,t)&&button('Repeat as new activity',()=>this.open('transactions',null,{...axis77DuplicateDraft(s,t),copied181:t.date}),'secondary'),$('div',{className:'form-actions'},button('Delete',()=>this.deleteTransactions([t.id]),'danger'),button('Edit',()=>this.open('transactions',t),'primary'))));};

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
function v90Record(s,t,a,old,detail){if(v92Enabled(s)&&t.symbol===lendingSymbol&&['buy','sell'].includes(t.type))a={type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'};const m=s.classificationMetadata,prev=v82MetaIndex(s).get(t.id);if(!v90Valid(s,a))throw Error('Choose a valid activity type, category and subcategory.');const candidate=detail===undefined?prev?.reimbursed_expense_subcategory||'':detail;const legacySub=a.category==='Reimbursements'?(v90Hierarchy(s).Expense[a.subcategory]?.includes(candidate)?candidate:''):a.subcategory;const history=prev?{category:prev.category,subcategory:prev.subcategory,economic_type:prev.economic_type,activity_type:prev.activity_type,activity_category:prev.activity_category,activity_subcategory:prev.activity_subcategory,changed_at:new Date().toISOString()}:null;const r={...prev,transaction_id:t.id,date:t.date,source_account:s.accounts.find(x=>x.id===t.account)?.name||'',account_owner:v107Owner(s,t),spending_purpose:prev?.spending_purpose&&old&&v90Same(a,v90Activity(s,old))?prev.spending_purpose:v107Purpose(a),category:t.category,subcategory:legacySub,activity_type:a.type,activity_category:a.category,activity_subcategory:a.subcategory,activity_excluded:false,economic_type:prev?.economic_type&&old&&v90Same(a,v90Activity(s,old))?prev.economic_type:a.category==='Reimbursements'?'Reimbursement':a.type==='Other Movement'?'Financial operation':a.type,...(!prev?{classification_basis:'Manual entry'}:{}),...(a.category==='Reimbursements'?{reimbursed_expense_subcategory:legacySub}:{}),...(history?{local_classification_history:[...(prev.local_classification_history||[]),history]}:{})};return {...s,classificationMetadata:{...m,records:prev?m.records.map(x=>x.transaction_id===t.id?r:x):[...(m.records||[]),r]}};}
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
function v105GroupedSelect(label,name,value,groups,change,placeholder,required=true){return $('label',{className:'field',key:name},$('span',null,label),$('select',{name,value,required,onChange:e=>change(e.target.value)},$('option',{value:''},placeholder),...groups.map(([label,options])=>$('optgroup',{key:label,label},...options.map(o=>$('option',{key:o.value,value:o.value},o.label))))));}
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
 const x=op.template||{},row={name,type:x.type,category:x.category,subcategory:x.subcategory,account:x.account,to:x.to||'',note:String(x.note||'').trim(),...(x.type==='Other Movement'&&['income','expense'].includes(x.direction)?{direction:x.direction}:{})};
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
 async change(kind,name){if(this.state.busy)return;this.setState({busy:true,error:''});try{const rows=await window.FolioVault.changeTransactionTemplates({kind,name,template:this.props.current});if(this.live)this.setState({rows,name:'',busy:false});}catch(e){if(this.live)this.setState({busy:false,error:e.message});}}
 render(){const {s,z,current,apply,draftAccount}=this.props,{rows,name,busy,error}=this.state,usable=r=>axis95TemplateValid(s,z,r,draftAccount),names=new Map(displayAccounts(s).map(a=>[a.id,a.name])),ready=axis95TemplateValid(s,z,{...current,name:name.trim()||'Template'},draftAccount);
 return $('details',{className:'axis95-recent axis101-favorites'},$('summary',null,$('span',{className:'axis101-star'},axis101Icon('star')),'Favorites & templates'+(rows.length?' · '+rows.length:'')),$('p',{className:'fine'},'Encrypted on this device only. No amounts, dates, sync or backups.'),...rows.filter(r=>usable(r)||!v6Owner(z)).map(r=>$('div',{className:'page-actions axis95-template-row',key:r.name},$('button',{type:'button',className:'axis101-template-choice',disabled:busy||!usable(r),'aria-label':r.name+' · '+(names.get(r.account)||'Unavailable')+(r.to?' → '+(names.get(r.to)||'Unavailable'):''),onClick:()=>apply(r)},$('span',{className:'axis101-field-icon'},axis101Icon(r.to?'wallet':'tag')),$('span',{className:'axis101-template-text'},$('b',null,r.name),$('small',null,(names.get(r.account)||'Unavailable')+(r.to?' → '+(names.get(r.to)||'Unavailable'):' · '+r.type))),$('span',{'aria-hidden':true},'›')),button('Remove',()=>{if(confirm('Remove template '+r.name+'? No transactions change.'))this.change('remove',r.name);},'text',{'aria-label':'Remove template '+r.name,disabled:busy}))),!rows.some(usable)&&$('small',null,'No available templates for this scope.'),$('label',{className:'field'},$('span',null,'Template name'),$('input',{value:name,maxLength:40,onChange:e=>this.setState({name:e.target.value})})),button('Save current setup',()=>{if(rows.some(r=>r.name===name.trim())&&!confirm('Replace this template?'))return;this.change('save',name);},'secondary',{disabled:busy||!ready||!name.trim()}),error&&$('p',{className:'negative',role:'alert'},error));
 }
}
function axis101Icon(name){const paths={wallet:['M4 6h15v14H4z','M4 6l12-3v3M15 12h5v4h-5z'],tag:['M3 4h8l10 10-7 7L3 10z','M7 8h.01'],calendar:['M4 5h16v16H4z','M8 3v4M16 3v4M4 10h16'],star:['M12 3l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.5l-5.7 3 1.1-6.3L2.8 9.7l6.4-.9z']};return $('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},...(paths[name]||paths.tag).map((d,i)=>$('path',{d,key:i})));}
function axis101FieldRow(icon,field){return $('div',{className:'axis101-field-row'},$('span',{className:'axis101-field-icon'},axis101Icon(icon)),field);}
class V90TransactionEditor extends R.Component{
 constructor(p){super(p);const {s,initial:raw,existing}=p,x=existing?axis87Draft(s,raw):raw,a=existing?v90Activity(s,raw):x.route29?x.route29:x.axisDuplicateClassification&&v90Valid(s,x.axisDuplicateClassification)?x.axisDuplicateClassification:x.type&&x.type!=='expense'?v90Activity(s,{...x,category:x.category||'',id:''}):{type:'Expense',category:'',subcategory:''};this.state={type:a.type||'Expense',category:a.category||'',subcategory:a.subcategory||'',direction:x.type==='expense'?'expense':x.type==='asset_transfer'?'asset_transfer':'income',detail:v82MetaIndex(s).get(x.id)?.reimbursed_expense_subcategory||'',account:x.account||(existing?'':s.accounts.filter(k=>!k.archived&&!loanAccount(k)).length===1?s.accounts.find(k=>!k.archived&&!loanAccount(k))?.id:'')||'',to:x.to||'',funding:'',purpose:v82MetaIndex(s).get(x.id)?.spending_purpose||x.axisDuplicatePurpose||'',purchaseLink:v82MetaIndex(s).get(x.id)?.linked_purchase_id||'',tradeDate:x.date||iso(),tradeSymbol:x.symbol||'',note:x.note||'',amount:x.amount==null?'':x.axisDuplicateClassification&&+x.amount===money(+x.amount)?Number(x.amount).toFixed(2):String(x.amount)};}
 render(){const {app,s,initial:raw,existing}=this.props,x=existing?axis87Draft(s,raw):raw,h=v90Hierarchy(s),z=this.state,a={type:z.type,category:z.category,subcategory:z.subcategory},old=existing?raw:null,valid=v90Valid(s,a),op=v90Operation(s,a,old,z.direction),lockedLoan=existing&&v90Activity(s,x).category==='Loans',isTrade=trade(op),market=['buy','sell'].includes(op),isTransfer=['transfer','asset_transfer'].includes(op),mode=op==='transfer'?'lendingTransfer':op==='asset_transfer'?'asset':market?'investment':'all',
 original=existing&&op===v90Operation(s,v90Activity(s,raw),raw,z.direction),
 accounts=v105AccountGroups(s,original?[x.account]:[],mode),
 selected=posting331(s,z.account,mode,original?x.account:''),
 account=accounts.some(g=>g[1].some(o=>o.value===selected))?selected:'',
 destinations=v105AccountGroups(s,original?[x.to]:[],mode,account),
 target=posting331(s,z.to,mode,original?x.to:''),
 to=destinations.some(g=>g[1].some(o=>o.value===target))?target:'',fundingGroups=v105AccountGroups(s,[],'funding',account),funding=fundingGroups.some(g=>g[1].some(o=>o.value===z.funding))?z.funding:'',selection=(label,name,value,opts,change,disabled=false,required=true)=>$('label',{className:'field'},$('span',null,label),$('select',{name,value,onChange:e=>change(e.target.value),disabled,required},...opts.map(v=>$('option',{key:v.value??v,value:v.value??v},v.label??v)))),placeholder={value:'',label:'Select…'},other=a.type==='Other Movement',cash=other&&!['Loans','Investments'].includes(a.category)&&!(a.category==='Internal Transfer'&&a.subcategory==='Between Accounts'),loanNew=!existing&&a.category==='Loans',loanRoute={'Money Lent':'lent','Money Borrowed':'borrowed','Repayment Received':'received','Repayment Made':'repay'};
 const quick=!existing&&!x.axisDuplicateClassification&&!x.note&&x.amount==null&&!x.to&&!x.symbol,template={type:z.type,category:z.category,subcategory:z.subcategory,account,to:op==='transfer'?to:'',note:z.note,direction:z.direction},suggest=quick&&!z.category?axis80Memo(s,['axis95-suggest',v6Owner(app.state),z.type,account,z.note],()=>axis95DescriptionSuggestion(s,app.state,z.type,account,z.note)):null;
 const directEntry=!loanNew&&!(!existing&&a.type==='Income'&&a.category==='Investments'&&v107EarningKind(a.subcategory));
 const recent=!existing&&!x.axisDuplicateClassification&&!x.note&&x.amount==null&&!z.category?axis80Memo(s,['axis95-recent',v6Owner(app.state),z.type,x.account||''],()=>axis95RecentChoices(s,app.state,z.type,x.account||'')):[];
 if(!existing&&x.axisDuplicateClassification)return repeat181(this,app,s,x,{...z,account},a,op,accounts,valid);return $('form',{className:'axis100-entry axis101-entry',onSubmit:e=>app.v90SaveTransaction(e,a,op,z.detail,old)},!existing&&x.axisDuplicateClassification&&hint18('New copy dated today. Review the date, account and amount before saving.'),$('div',{className:'axis101-type',role:'group','aria-label':'Activity type'},...['Expense','Income','Other Movement'].filter(v=>Object.hasOwn(h,v)).map(v=>$('button',{type:'button',key:v,'aria-pressed':z.type===v,disabled:lockedLoan,onClick:()=>{if(z.type!==v)this.setState({type:v,category:'',subcategory:'',detail:'',funding:'',purpose:'',purchaseLink:''});}},v==='Other Movement'?'Other':v))),!existing&&z.type==='Other Movement'&&$('div',{className:'short40'},...shortcuts40(this,app,h)),!existing&&z.type==='Income'&&button('Register investment earnings',()=>app.setState({modal:{kind:'earnings106'}}),'text'),directEntry&&!isTrade&&$('div',{className:'axis100-amount',key:'amount-first'},amountField(z.amount,e=>this.setState({amount:e.target.value}),{max:1e12,step:.01})),quick&&$(Axis95Templates,{s,z:app.state,current:template,draftAccount:x.account||'',apply:r=>this.setState({type:r.type,category:r.category,subcategory:r.subcategory,account:r.account,to:r.to,note:r.note,direction:r.type==='Other Movement'?(r.to?'transfer':r.direction||'income'):r.type==='Income'?'income':'expense',detail:'',funding:'',purpose:'',purchaseLink:'',tradeSymbol:''})}),recent.length>0&&$('div',{className:'recent26',role:'group','aria-label':'Recent choices'},...recent.map(r=>button($('span',null,r.subcategory||r.category,$('small',{style:{display:'block'}},r.accountName)),()=>this.setState({account:r.account,category:r.category,subcategory:r.subcategory,detail:'',purpose:'',funding:'',purchaseLink:'',to:'',tradeSymbol:''}),'secondary',{key:r.key,'aria-label':r.category+' · '+r.subcategory+' · '+r.accountName,title:r.accountName}))),suggest&&$('div',{className:'v7-note'},$('small',null,'Suggested from '+suggest.count+' matching earlier descriptions'),button(suggest.category+' · '+suggest.subcategory,()=>this.setState({category:suggest.category,subcategory:suggest.subcategory,purpose:'',detail:'',purchaseLink:''}),'secondary')),directEntry&&axis101FieldRow('wallet',v105GroupedSelect(isTransfer?'From account':market?'Investment account':'Account','account',account,accounts,v=>this.setState({account:v,funding:'',to:z.to===v?'':z.to,tradeSymbol:''}),'Select account…')),axis101FieldRow('tag',selection('Category','activity_category',z.category,[placeholder,...Object.keys(h[z.type]||{})],v=>this.setState({category:v,subcategory:(h[z.type]?.[v]||[]).length===1?h[z.type][v][0]:'',detail:'',funding:'',purpose:'',purchaseLink:'',direction:v==='Reimbursements'?'income':z.direction}),lockedLoan)),axis101FieldRow('tag',selection('Subcategory','activity_subcategory',z.subcategory,[placeholder,...(h[z.type]?.[z.category]||[])],v=>this.setState({subcategory:v,detail:'',funding:'',purpose:'',purchaseLink:''}),lockedLoan)),a.category==='Reimbursements'&&selection('Original expense detail (optional)','reimbursed_expense_subcategory',z.detail,[{value:'',label:'Not specified'},...(h.Expense[z.subcategory]||[])],v=>this.setState({detail:v,purchaseLink:''}),false,false),!existing&&a.type==='Income'&&a.category==='Investments'&&v107EarningKind(a.subcategory)?$('div',{className:'stack'},$('p',{className:'fine'},'Use the earnings form to record the source, receiving account and any reinvestment without double counting.'),button('Continue to earnings',()=>app.setState({modal:{kind:'earnings106',earningKind:v107EarningKind(a.subcategory)}}),'primary'),button('Cancel',()=>app.close())):loanNew?$('div',{className:'stack'},$('p',{className:'fine'},'Loans are recorded as principal transfers and retain the counterparty internally.'),button('Continue to loan entry',()=>app.setState({modal:{kind:'v89Loan',operation:loanRoute[a.subcategory]}}),'primary',{disabled:!loanRoute[a.subcategory]}),button('Cancel',()=>app.close())): $('div',{className:'stack'},cash&&(!old||!v90Same(a,v90Activity(s,old)))&&selection('Cash direction','cash_direction',z.direction,[{value:'income',label:'Money in'},{value:'expense',label:'Money out'}],v=>this.setState({direction:v})),other&&a.category==='Internal Transfer'&&a.subcategory==='Between Accounts'&&!old&&selection('Transfer method','transfer_method',z.direction==='asset_transfer'?'asset_transfer':'transfer',[{value:'transfer',label:'Cash transfer'},{value:'asset_transfer',label:'Asset transfer'}],v=>this.setState({direction:v})),other&&old&&!axis87IsLending(s,old)&&v90Same(a,v90Activity(s,old))&&$('p',{className:'fine'},'Recorded ledger operation: '+(labels[op]||op)+'. Classification edits do not silently change the cash direction or create asset holdings.'),x.axisDuplicateClassification&&$('p',{className:'fine'},'New unsaved activity copied from an earlier record. Review the date, amount and classification before saving. No link or audit history was copied.'),isTrade?$('label',{className:'field',key:'date'},$('span',null,'Date'),$('input',{name:'date',type:'date',value:z.tradeDate,max:iso(),required:true,onChange:e=>this.setState({tradeDate:e.target.value})})):axis101FieldRow('calendar',field(op==='transfer'?'Withdrawal / source date':'Date','date',{type:'date',value:x.date||iso(),max:iso()})),op==='transfer'&&field('Receipt / destination date (optional)','destinationDate',{type:'date',value:x.destinationDate||'',max:iso(),required:false}),isTransfer&&axis101FieldRow('wallet',v105GroupedSelect('To account','to',to,destinations,v=>this.setState({to:v}),'Select destination…')),!existing&&op==='buy'&&v105GroupedSelect('Funding account (optional)','funding_account',funding,fundingGroups,v=>this.setState({funding:v}),'Use cash already in investment account',false),!existing&&op==='buy'&&$('p',{className:'fine'},funding?'Save creates a same-day internal transfer for the full purchase plus fee, and the asset purchase together. Do not select funding if the transfer is already recorded.':'Select a funding account only if cash is moving from another account for this purchase.'),isTrade&&axis81TradeField(s,op,account,z.tradeDate,z.tradeSymbol,v=>this.setState({tradeSymbol:v}),old),isTrade&&num('Shares / units','units',x.units??'',.000000000001,1e12),market&&num('Trade price per unit ($)','price',x.price??'',.000000000001,1e12),market&&num('Trading fee ($)','fee',x.fee??0,0,1e12,.01),op==='transfer'&&(axis87Virtual(s,account)||axis87Virtual(s,to))&&$('details',null,$('summary',null,'Optional vault shares'),$('p',{className:'fine'},'Enter exact shares if available; otherwise use the last recorded redemption rate.'),field('Vault shares (optional)','vault_shares',{type:'number',value:'',required:false,min:0,step:'any'})),$('label',{className:'field',key:'note'},$('span',null,'Description'),$('input',{name:'note',placeholder:z.type==='Expense'?'Payee or purchase':z.type==='Income'?'Source or payment':'What was this for?',value:z.note,required:!existing,maxLength:Math.max(500,(x.note||'').length),autoComplete:'off',onChange:e=>this.setState({note:e.target.value})})),a.category==='Reimbursements'&&$('details',null,$('summary',null,'Link original expense (optional)'),$('p',{className:'fine'},'Choose a recent expense in this category, or leave unlinked. Existing links are retained.'),selection('Original expense','linked_purchase_id',z.purchaseLink,[{value:'',label:'Not linked'},...s.transactions.filter(t=>t.id===z.purchaseLink||(t.type==='expense'&&t.id!==x.id&&t.date<=(x.date||iso())&&v90Activity(s,t).type==='Expense'&&v90Activity(s,t).category===a.subcategory&&(!z.detail||v90Activity(s,t).subcategory===z.detail))).sort((l,r)=>Number(r.id===z.purchaseLink)-Number(l.id===z.purchaseLink)||r.date.localeCompare(l.date)).slice(0,100).map(t=>({value:t.id,label:t.date+' · '+usd(t.amount)+' · '+String(t.note||'').slice(0,65)})),...(z.purchaseLink&&!s.transactions.some(t=>t.id===z.purchaseLink)?[{value:z.purchaseLink,label:'Existing link (unavailable)'}]:[])],v=>this.setState({purchaseLink:v}),false,false)),$('details',null,$('summary',null,'Additional details'),((a.type==='Expense'&&a.category==='Travel')||(a.category==='Reimbursements'&&a.subcategory==='Travel'))&&field('Trip label (optional)','trip_label',{value:v82MetaIndex(s).get(x.id)?.trip_label||'',required:false,maxLength:100}),a.type==='Expense'&&selection('Spending purpose','spending_purpose',z.purpose||(s.classificationMetadata.spending_purposes||[]).includes(v107Purpose(a))&&v107Purpose(a)||'Unspecified',s.classificationMetadata.spending_purposes||['Unspecified'],v=>this.setState({purpose:v}),false,false),account&&$('p',{className:'fine'},'Owner: '+accountOwner(displayAccounts(s).find(k=>k.id===account))),...['beneficiary','project','location','reimbursable','frequency','life_stage'].filter(k=>v82MetaIndex(s).get(x.id)?.[k]||k==='project'||(a.type==='Expense'&&(['beneficiary','reimbursable'].includes(k)||k==='location'&&a.category==='Travel'))).map(k=>field({beneficiary:'Beneficiary',frequency:'Frequency',project:'Project',location:'Location',life_stage:'Life stage',reimbursable:'Reimbursable'}[k],k,{value:v82MetaIndex(s).get(x.id)?.[k]||'',required:false,maxLength:150}))),existing&&$('details',{className:'axis100-danger'},$('summary',null,'Manage this activity'),button('Delete transaction',()=>app.deleteTransactions([x.id]),'danger')),$('div',{className:'form-actions axis100-save axis101-save'},button('Cancel',()=>app.close()),$('button',{className:'btn primary',type:'submit','aria-label':'Save',disabled:!valid||app.saving},app.saving?'Saving…':(existing?'Save changes':'Save '+(z.type==='Other Movement'?'movement':z.type.toLowerCase()))+(!isTrade&&Number(z.amount)>0?' · '+usd(Number(z.amount)):'')))));
 }
}
App.prototype.v90SaveTransaction=async function(e,a,op,detail,old,receipt=null){e.preventDefault();if(this.saving)return;const s=this.state.data,f=Object.fromEntries(new FormData(e.currentTarget));try{if(receipt&&(!receipt.size||receipt.size>2097152||!['application/pdf','image/jpeg','image/png'].includes(receipt.type)))throw Error('Choose a PDF, PNG or JPEG up to 2 MB.');if(axis87IsLending(s,old)||axis87Virtual(s,f.account)||axis87Virtual(s,f.to)){if(op!=='transfer'||!v90Valid(s,a)||a.category!=='Internal Transfer'||a.subcategory!=='Between Accounts')throw Error('Lending movements must be cash transfers between accounts.');const next=axis87SaveLending(s,f,old,old?.id||id());if(!confirm('Save lending transfer? Vault shares are estimated from the last recorded rate unless supplied or retained from an unchanged withdrawal/deposit.'))return;if(this.state.data!==s)throw Error('Ledger changed. Try again.');await this.save(next);this.structuralUndo={before:s,after:this.state.data};this.close();this.notify('Lending transfer saved. Undo available.');return;}if(!v90Valid(s,a))throw Error('Choose a valid type, category and subcategory.');if(!validPostingDate(f.date)||f.date>iso())throw Error('Enter a valid posting date.');if(old&&['buy','sell','asset_transfer','transfer'].includes(old.type)&&op!==old.type)throw Error('Changing the ledger operation of a trade or transfer requires individual reconciliation.');if(old&&v90Activity(s,old).category==='Loans'&&!v90Same(a,v90Activity(s,old)))throw Error('Use the loan history to change loan principal movements.');if(!s.accounts.some(x=>x.id===f.account&&owned40(accountOwner(x))))throw Error('Select an account with an assigned owner.');if(!old&&!String(f.note||'').trim())throw Error('Enter a description.');const isTransfer=['transfer','asset_transfer'].includes(op),market=['buy','sell'].includes(op),isTrade=trade(op),obj={...old,id:old?.id||id(),type:op,date:f.date,account:f.account,note:String(f.note||'').trim()};for(const k of ['to','destinationDate','symbol','units','price','fee'])delete obj[k];if(op!=='income')for(const k of [...v102Fields,"earningsSourceAsset"])delete obj[k];if(isTransfer){if(!s.accounts.some(x=>x.id===f.to&&owned40(accountOwner(x)))||f.to===f.account)throw Error('Choose two different owned accounts.');obj.to=f.to;if(op==='transfer'&&f.destinationDate){if(!validPostingDate(f.destinationDate)||f.destinationDate>iso())throw Error('Enter a valid receipt date.');if(f.destinationDate!==f.date)obj.destinationDate=f.destinationDate;}}if(isTrade){obj.symbol=String(f.symbol||'').trim().toUpperCase();axis81RequireExisting(s,op,obj.account,obj.symbol,obj.date,old);obj.units=n(f.units);obj.price=market?n(f.price):0;obj.fee=market?money(n(f.fee)):0;obj.amount=market?(old&&old.type===op&&old.units===obj.units&&old.price===obj.price?old.amount:money(obj.units*obj.price)):0;}else obj.amount=money(n(f.amount));obj.category=v90LedgerCategory(s,a,op,obj,old);let next={...s,transactions:old?s.transactions.map(t=>t.id===old.id?obj:t):[...s.transactions,obj]};next=v90Record(next,obj,a,old,detail);next=v107RecordOptions(next,obj,a,f);if(Object.prototype.hasOwnProperty.call(f,'trip_label')){const trip=String(f.trip_label||'').trim().slice(0,100);next={...next,classificationMetadata:{...next.classificationMetadata,records:next.classificationMetadata.records.map(r=>r.transaction_id===obj.id?{...r,trip_label:trip}:r)}};}const funding=!old&&op==='buy'?String(f.funding_account||''):'';if(funding){next=v105FundPurchase(next,obj,funding,id());const src=displayAccounts(s).find(a=>a.id===funding),dst=displayAccounts(s).find(a=>a.id===obj.account),amount=money(obj.amount+obj.fee),available=ledger(s,obj.date).cash[funding]||0;if(!confirm('Record '+usd(amount)+' transfer from '+src.name+' to '+dst.name+' and the '+obj.symbol+' purchase together?\n\nOnly proceed if this funding transfer has not already been recorded.'+(available<amount?'\n\nWarning: recorded cash on that date is '+usd(available)+'. This transfer would make that account negative.':'')+'\n\nThe two records can be edited or deleted separately after saving.'))return;}validate(next);if(!old&&['Income','Expense'].includes(a.type)&&axis95Duplicate(s,obj)&&!confirm('Possible duplicate: an activity with the same date, account, amount and description already exists. Save another activity anyway?'))return;if(!old&&this.state.modal?.draft?.axisDuplicateClassification&&!axis95Duplicate(s,obj)&&axis95Duplicate(s,{...obj,date:dayShift(obj.date,-1)})&&!confirm('This matches a purchase or receipt from the previous day. Record another?'))return;if(old&&!confirm('Save changes to this activity? This may change financial reports or account balances.'))return;if(this.state.data!==s)throw Error('Ledger changed. Try again.');await this.save(next);this.structuralUndo={before:s,after:this.state.data};this.close();if(receipt)try{await window.FolioVault.receipt18(obj.id,receipt)}catch(err){this.notify('Activity saved. Receipt failed. Reattach from transaction details.');return}this.notify(funding?'Purchase and funding transfer saved together. Undo available.':'Activity saved. Undo available.');}catch(err){this.notify(err.message);}};

App.prototype.classifiedActivityEditor=function(){const m=this.state.modal,s=this.state.data;if(!v90Hierarchy(s)||m?.kind!=='transactions'||this.state.txType==='price'||m.item?.type==='price'||m.draft?.activePriceOnly)return this.loanAndActivityEditor();const x=axis87RouteTrade(s,m.item)||m.item||m.draft||{type:this.state.txType==='reimbursement'?'income':this.state.txType};return $('div',{className:'overlay',onClick:e=>{if(e.target===e.currentTarget)this.close()}},$('section',{className:x.axisDuplicateClassification?'modal sort181':'modal axis100-editor',role:'dialog','aria-modal':'true','aria-label':'transaction'},$('div',{className:'modal-head'},$('h2',null,m.item?'Edit activity':x.axisDuplicateClassification?'Repeat activity':'New activity'),!m.item&&!x.axisDuplicateClassification&&button('Import…',()=>this.open('scan20'),'text',{'className':'btn text launch20','aria-label':'Import screenshot, PDF or CSV'}),button('✕',()=>this.close(),'text',{'aria-label':'Close dialog'})),$(V90TransactionEditor,{key:x.id||'new-activity',app:this,s,initial:x,existing:!!m.item})));};

App.prototype.categoryAdmin=function(){const s=this.state.data;return v90Hierarchy(s)?$(Axis63CategoryAdmin,{app:this,s}):this.basicCategoryAdmin();};

// Reuse dependent selectors in split and bulk edits. No implicit subcategory guesses.
class V90ClassificationFields extends R.Component{constructor(p){super(p);this.state={category:p.category||'',sub:p.subcategory||''};}render(){const {s,type,prefix=''}=this.props,{category,sub}=this.state,h=v90Hierarchy(s)[type]||{};return $('div',{className:'stack'},$('label',{className:'field'},$('span',null,'Category'),$('select',{name:prefix+'category',required:true,value:category,onChange:e=>this.setState({category:e.target.value,sub:''})},$('option',{value:''},'Select…'),...Object.keys(h).map(x=>$('option',{key:x,value:x},x)))),$('label',{className:'field'},$('span',null,'Subcategory'),$('select',{name:prefix+'subcategory',required:true,value:sub,onChange:e=>this.setState({sub:e.target.value})},$('option',{value:''},'Select…'),...(h[category]||[]).map(x=>$('option',{key:x,value:x},x)))));}}

App.prototype.splitPanel=function(){const s=this.state.data,t=this.state.splitItem;if(!v90Hierarchy(s))return this.basicSplitPanel();if(!t)return null;const m=v82MetaIndex(s).get(t.id);if(!axis120Ordinary(s,t)||t.type!=='expense'||axis120SplitGroup(s,t)||String(m?.reimbursable||'').trim()&&!/^(no|false|0|n\/a)$/i.test(String(m.reimbursable).trim()))return card('Split unavailable','Only unlinked, unsplit ordinary expenses without expected reimbursements can be split.',button('Cancel',()=>this.setState({splitItem:null})));return $(Axis120SplitEditor,{key:t.id,app:this,s,t});};
class V90BulkFields extends R.Component{constructor(p){super(p);this.state={action:'category',type:'Expense'};}render(){const {s,app,selected}=this.props,{action,type}=this.state;return $('form',{onSubmit:e=>app.v90BulkEdit(e,selected,type,action)},$('label',{className:'field'},$('span',null,'Action'),$('select',{value:action,onChange:e=>this.setState({action:e.target.value})},$('option',{value:'category'},'Change classification'),$('option',{value:'account'},'Move source account'))),action==='category'?$('div',{className:'stack'},$('label',{className:'field'},$('span',null,'Type'),$('select',{value:type,onChange:e=>this.setState({type:e.target.value})},$('option',{value:'Expense'},'Expense'),$('option',{value:'Income'},'Income'))),$(V90ClassificationFields,{key:type,s,type}),$('p',{className:'fine'},'Bulk classification is limited to ordinary, unlinked expenses or income of the same type. Split purchases and linked activity must be edited individually.')):field('Destination account','destination',{options:realAccounts(s).filter(a=>!a.archived&&!loanAccount(a)).map(a=>({value:a.id,label:a.name}))}),$('button',{className:'btn secondary',type:'submit'},'Preview bulk edit'));}}
App.prototype.v90BulkEdit=async function(e,selected,type,action){e.preventDefault();const s=this.state.data,f=Object.fromEntries(new FormData(e.currentTarget)),a={type,category:f.category,subcategory:f.subcategory};try{const next=axis120Bulk(s,[...selected],action,a,f.destination);if(this.saving||this.state.data!==s)throw Error('Ledger changed. Review again.');if(!confirm('Change '+selected.size+' selected activities? '+(action==='category'?a.category+' / '+a.subcategory:'Move to '+s.accounts.find(x=>x.id===f.destination).name)+' · Amounts and dates unchanged.'))return;await this.save(next);this.structuralUndo={before:s,after:this.state.data};this.setState({activitySelected:[]});this.notify('Activities updated. Undo available.');}catch(e){this.notify(e.message);}};

App.prototype.rulesPanel=function(){const s=this.state.data;if(!v90Hierarchy(s))return this.basicRulesPanel();return card('Categorization rules','Legacy rules are retained, but automatic application is disabled for this hierarchy because it requires both category and subcategory.',...(s.rules||[]).map(r=>$('div',{className:'cash-row'},$('div',null,$('b',null,r.match),$('small',null,r.kind+' → '+r.category)),button('Remove',()=>this.structure({...s,rules:s.rules.filter(x=>x.id!==r.id)},'Rule removed.'),'text'))),$('p',{className:'fine'},'Use Activity editing or bulk classification to assign complete classifications.'));};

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

App.prototype.individualAccountDetail=function(){
 const s=this.state.data,a=displayAccounts(s).find(x=>x.id===this.state.detailAccount),base=this.accountWithHistory();if(!v92Enabled(s)||!a)return base;
 if(a.virtualLending){const v=v92LendingSummary(s,a);return $('div',{className:'stack'},lendingCard19(s,a),$('details',{className:'collapse',open:this.state.update29===a.id,onToggle:e=>{if(!e.currentTarget.open&&this.state.update29===a.id)this.setState({update29:null})}},$('summary',null,'Update valuation'),$('p',{className:'fine'},'Use the current redeemable balance from Coinbase.'),$('form',{onSubmit:e=>{e.preventDefault();try{const f=Object.fromEntries(new FormData(e.currentTarget)),balance=Number(f.redeemable);if(!Number.isFinite(balance)||balance<=0||v.shares<=0)throw Error('Enter the positive redeemable USDC balance shown by Coinbase.');const t={id:id(),date:iso(),type:'price',account:a.parent,amount:0,category:'Market price observation',note:'Manual underlying USDC redemption balance from Coinbase; USD/USDC assumed 1. No cash movement.',symbol:lendingSymbol,units:0,price:balance/v.shares,fee:0},m=s.classificationMetadata,r={transaction_id:t.id,date:t.date,source_account:s.accounts.find(x=>x.id===a.parent)?.name,account_owner:accountOwner(a),category:t.category,subcategory:'',economic_type:'Valuation',activity_excluded:true,activity_type:null,activity_category:null,activity_subcategory:null,classification_basis:'User-entered redeemable USDC balance'};if(f.reported!==''){if(!Number.isFinite(+f.reported)||+f.reported<0)throw Error('Enter lifetime earnings in USD.');r.lending19={kind:'balance',date:t.date,balance,reported:+f.reported}}if(f.advertised&&Number.isFinite(+f.advertised))r.lending19={...r.lending19,advertised:+f.advertised};const next={...s,transactions:[...s.transactions,t],classificationMetadata:{...m,records:[...m.records,r]}};validate(next);this.structure(next,'Lending balance observation saved.');}catch(err){this.notify(err.message)}}},$('label',{className:'field'},'Advertised APY % (optional)',$('input',{type:'number',min:0,step:'any',name:'advertised'})),num('Redeemable USDC balance','redeemable',v.value,.01,1e12,.01),$('label',{className:'field'},$('span',null,'Coinbase lifetime earnings (optional)'),$('input',{name:'reported',type:'number',inputMode:'decimal',min:0,step:.01,placeholder:'USD'})),$('button',{type:'submit',className:'btn primary',disabled:v.shares<=0},'Update lending balance'))),button('Record lending transfer',()=>this.open('transactions',null,{type:'transfer',account:a.id}),'primary'),base);}
 if(a.historical_note||a.historical_evidence?.length)return $('div',{className:'stack'},card('Historical account',a.historical_note||'',a.historical_evidence?.length?fold('Earlier identified deposits (included in combined history)',...a.historical_evidence.map(t=>v7Line(t.date,usd(t.amount)))):null),base);
 return base;
};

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
function v93PeriodTotals(s,z,from,to){const rows=v93ExpenseReport(s,v6Rows(s,z).filter(t=>t.date>=from&&t.date<=to));return {everyday:money(rows.filter(r=>r.category!=='Travel').reduce((n,r)=>n+r.net,0)),travel:rows.find(r=>r.category==='Travel')?.net||0};}
function v93TripTotals(s,rows){const m=new Map(),meta=v82MetaIndex(s);for(const t of rows){const a=v90Activity(s,t),expense=a.type==='Expense'&&a.category==='Travel',refund=a.category==='Reimbursements'&&a.subcategory==='Travel';if(!expense&&!refund)continue;const label=String(meta.get(t.id)?.trip_label||'').trim()||'Unassigned trip';let r=m.get(label)||{label,gross:0,recovery:0,count:0};if(expense)r.gross+=t.amount;else r.recovery+=(t.type==='income'?1:-1)*t.amount;r.count++;m.set(label,r);}return [...m.values()].map(r=>({...r,gross:money(r.gross),recovery:money(r.recovery),net:money(r.gross-r.recovery)})).sort((a,b)=>b.gross-a.gross);}
function v93SavingsReport(s,z,from,to){const end=ledger(s,to),rows=v6Rows(s,z),accounts=displayAccounts(s).filter(a=>v6OwnerMatch(a,z)&&!a.archived&&(['Savings','HYSA','CD'].includes(a.type)));return accounts.map(a=>{if(a.virtualLending){const x=v92LendingSummary(s,a,to),y=v92LendingSummary(s,a,dayShift(from,-1));return {name:a.name,balance:x.value,earnings:money(x.total-y.total),note:'Estimated vault yield plus distributed rewards',observed:x.observed};}return {name:a.name,balance:end.balances[a.id]||0,earnings:money(rows.filter(t=>v109ActivityAccountMatch(s,t,a)&&t.date>=from&&t.date<=to&&v90Activity(s,t).type==='Income'&&v90Activity(s,t).category==='Investments'&&v90Activity(s,t).subcategory==='Interest').reduce((v,t)=>v+t.amount,0)),note:'Recorded interest postings',observed:null};});}

// account-local gross income/expense analysis and shared page history.
function v103BackIcon(){return $('svg',{width:24,height:24,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},$('path',{d:'M15 5l-7 7 7 7'}));}
function v103AccountRows(s,a,m='all',y='all',kind='income',level='category'){
 const ids=loanIds(s),groups=new Map();let count=0;
 for(const t of s.transactions){if(t.type!==kind||!v109ActivityAccountMatch(s,t,a)||!v89QuickMatch(s,t,kind,ids))continue;const d=v89PostingDate(t,a.id,ids,s);if(d>iso()||(m!=='all'&&d.slice(5,7)!==m)||(y!=='all'&&d.slice(0,4)!==y))continue;
 const category=v89Category(s,t,ids)||'',sub=level==='subcategory'?(v89Subcategory(s,t,ids)||''):null,key=JSON.stringify([category,sub]),r=groups.get(key)||{key,category,sub,name:level==='subcategory'?(sub||'Unspecified'):(category||'Uncategorized'),value:0,count:0};r.value+=a.virtualLending&&kind==='income'?receipt19(s,t):v91MovementValue(t);r.count++;count++;groups.set(key,r);}
 const items=[...groups.values()].map(r=>({...r,value:money(r.value)})).sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name)),total=money(items.reduce((v,r)=>v+r.value,0));return {items,total,count};
}
function v103AccountAnalysis(app,s,a){const z=app.state,m=z.detailAnalysisMonth||'all',y=z.detailAnalysisYear||iso().slice(0,4),level=z.detailAnalysisLevel||'category',ids=loanIds(s),years=[...new Set([iso().slice(0,4),...s.transactions.filter(t=>t.type!=='price'&&v109ActivityAccountMatch(s,t,a)).map(t=>v89PostingDate(t,a.id,ids,s).slice(0,4))])].sort().reverse(),sel=(label,value,options,change)=>$('label',{className:'field'},$('span',null,label),$('select',{value,onChange:e=>change(e.target.value),'aria-label':'Account analysis '+label},...options.map(o=>$('option',{key:o.value,value:o.value},o.label)))),months=[{value:'all',label:'All'},...Array.from({length:12},(_,i)=>({value:String(i+1).padStart(2,'0'),label:new Intl.DateTimeFormat('en-US',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2020,i,1)))}))],income=v103AccountRows(s,a,m,y,'income',level),expense=v103AccountRows(s,a,m,y,'expense',level),choose=(kind,r)=>app.setState(prev=>({detailAnalysisSelection:{...prev.detailAnalysisSelection,[kind]:prev.detailAnalysisSelection?.[kind]===r.key?'':r.key}})),map=(kind,d)=>{const positive=kind==='income',label=positive?'Income':'Expenses',palette=positive?['#26684e','#38795e','#4c856b','#3b7260','#567d6c']:['#934e48','#ac6254','#a25560','#96634e','#ad6658','#945a70','#8a5d53','#96746a'],items=d.items.map((r,i)=>({...r,color:axis50Color(s,positive?'income':'expense',r.category),share:d.total?r.value/d.total*100:0})),tiles=v88Treemap(items.filter(r=>r.value>0)),selected=items.some(r=>r.key===z.detailAnalysisSelection?.[kind])?z.detailAnalysisSelection[kind]:'';return $('section',{className:'v103-flow-section','aria-label':label+' account analysis'},$('div',{className:'v103-flow-heading'},$('h3',null,label),$('strong',{className:positive?'positive':'negative','data-account-analysis-total':d.total},(positive?'+':'−')+usd(d.total))),tiles.length?v110Chart(tiles,$('div',{className:'v91-map v110-holdings-map',role:'group','aria-label':label+' treemap'},...tiles.map((r,i)=>$('button',{type:'button',key:r.key,className:'v91-tile v110-holding-tile'+(selected===r.key?' v91-active':'')+(selected&&selected!==r.key?' v91-dim':''),'aria-pressed':selected===r.key,'aria-label':r.category+(r.sub!==null?' / '+(r.sub||'Unspecified'):'')+' '+usd(r.value),title:r.category+(r.sub!==null?' / '+(r.sub||'Unspecified'):'')+' · '+usd(r.value)+' · '+pct(r.share),onClick:()=>choose(kind,r),style:tileBox22(r,pref181(i,r.color))},tileLabel22(r,r.name,r.share))))):$('p',{className:'empty'},'No recorded '+label.toLowerCase()+' for this period.'),items.length>0&&$('div',{className:'v91-legend'},...items.map(r=>$('button',{type:'button',key:r.key,className:'v91-legend-row','aria-pressed':selected===r.key,onClick:()=>choose(kind,r)},$('i',{className:'v91-swatch',style:{background:r.color},'aria-hidden':true}),$('span',{className:'v91-legend-name'},level==='subcategory'?r.category+' / '+r.name:r.name),$('b',null,usd(r.value)),$('small',null,pct(r.share)),$('span',{'aria-hidden':true},selected===r.key?'✓':'')))));};return $('section',{className:'card v103-account-analysis'},$('div',{className:'card-head'},$('h2',null,'Income & expenses')),$('div',{className:'v83-date'},sel('Month',m,months,v=>app.setState({detailAnalysisMonth:v,detailAnalysisSelection:{}})),sel('Year',y,[{value:'all',label:'All years'},...years.map(v=>({value:v,label:v}))],v=>app.setState({detailAnalysisYear:v,detailAnalysisSelection:{}}))),$('div',{className:'segmented v103-level'},...['category','subcategory'].map(v=>button(v==='category'?'Category':'Subcategory',()=>app.setState({detailAnalysisLevel:v,detailAnalysisSelection:{}}),level===v?'selected':'text',{'aria-pressed':level===v}))),map('income',income),map('expense',expense),$('div',{className:'v103-flow-heading v103-flow-net'},$('b',null,a.virtualLending?'Net paid rewards':'Net income − expenses'),$('strong',{className:income.total>=expense.total?'positive':'negative'},v6Sign(money(income.total-expense.total)))),$('p',{className:'fine'},'Posted income and gross expenses only. Transfers, reimbursements, investment trades and loan movements are excluded. Tap a tile or label to highlight it; tap again to clear.'))}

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
function v106AssetPerformance(s,symbol,accounts,until=iso(),l=lendingView(s,ledger(s,until))){
 const sym=symbol.toUpperCase(),ids=new Set(accounts),ctx=v102Context(s),hs=l.holdings.filter(h=>ids.has(h.account)&&h.symbol===sym),rows=s.transactions.filter(t=>t.type==='income'&&t.date<=until&&t.earningsSourceAsset===sym&&ids.has(t.earningsSourceAccount)&&v102Effective(s,t,ctx));
 let realized=0;for(const a of ids){realized+=l.realizedByPosition[posKey(v102Parent(a),sym)]||0;}
 const unrealized=money(hs.reduce((v,h)=>v+h.value-h.basis,0)),earnings=money(rows.reduce((v,t)=>v+t.amount,0));
 // Trade fees already reduce realized/unrealized P/L through the ledger. Do not subtract them twice.
 return {symbol:sym,value:money(hs.reduce((v,h)=>v+h.value,0)),realized:money(realized),unrealized,earnings,total:money(realized+unrealized+earnings),rows};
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
function axis81TradeField(s,op,account,date,value,change,old=null){const options=op==='buy'?axis62EarningAssets(s,account):axis81SaleAssets(s,account,date,old);if(op==='buy')return $('label',{className:'field',key:'symbol'},$('span',null,'Ticker / asset symbol'),$('input',{name:'symbol',value:value||'',list:'axis81-buy-symbols',required:true,maxLength:100,autoComplete:'off',onChange:e=>change(e.target.value)}),$('datalist',{id:'axis81-buy-symbols'},...options.map(v=>$('option',{key:v,value:v}))),$('small',{className:'fine'},'Choose a recorded asset or enter a new ticker.'));return $('label',{className:'field',key:'symbol'},$('span',null,'Ticker / asset symbol'),$('select',{name:'symbol',value:options.includes(value)?value:'',required:true,onChange:e=>change(e.target.value)},$('option',{value:''},!account?'Select account first':options.length?'Select held asset…':'No assets held on this date'),...options.map(v=>$('option',{key:v,value:v},v))));}
function axis62SourceAssetField(s,source,kind,value,change){const assets=axis62EarningAssets(s,source),selected=assets.includes(value)?value:'';return $('label',{className:'field',key:'sourceAsset'},$('span',null,'Source asset'+(kind==='interest'?' (optional)':'')),$('select',{name:'sourceAsset',value:selected,required:kind!=='interest',disabled:!source||!assets.length,onChange:e=>change(e.target.value)},$('option',{value:''},!source?'Select source account first':!assets.length?'No recorded assets in this account':kind==='interest'?'None / account interest':'Select asset…'),...assets.map(a=>$('option',{key:a,value:a},a))),value&&!selected&&$('small',{className:'negative'},'Previously entered asset is not in this account. Select a recorded asset.'),source&&!assets.length&&kind!=='interest'&&$('small',{className:'fine'},'Record the asset acquisition or transfer first.'));}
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
function earnings412(s,z,key,scope={},previous=null){
 const {kind,source,date,receive}=z,lending=kind==='lending',amount=money(Number(z.amount));
 const row=sources412(s,kind,scope).find(a=>a.id===source),product=row?.routes.find(p=>p.id===z.product);
 if(!row||lending&&!product)throw Error('Choose an active account and its lending product.');
 if(!(lending?['cash','asset','product']:['cash','reinvest']).includes(receive))throw Error('Choose a receiving method.');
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
 const fields={kind,date,amount:z.amount,note:z.note,sourceAsset,source:lending?product.id:source,
  destination:posting331(s,source,'funding'),target:source,targetAsset:receive==='product'?lendingSymbol:symbol,
  method:buy||receive==='product'?'reinvest':'cash',buyUnits:buy?units:0,buyPrice:buy?amount/units:0,purchaseDate:date,fee:0};
 if(lending)return reward332(s,{...fields,shares:z.shares,rewardSource:z.rewardSource||'',vault34:z.vault34},key,previous);
 // Account interest compounds in cash. A second posting would double the balance.
 return v106Event(s,{...fields,compound:kind==='interest'&&receive==='reinvest'},key,previous);
}
function draft412(s,event){
 const rows=v106EventRows(s,event),i=rows.find(t=>t.earningsEventRole==='income'),b=rows.find(t=>t.earningsEventRole==='acquisition');
 if(!i||!['cash','reinvest'].includes(i.earningsEventMode)||b&&(b.fee||b.date!==i.date||b.amount!==i.amount))return null;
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
 return {kind,source,product,receive,date:i.date,amount:legacy?.amount??i.amount,note:i.note,
  sourceAsset:lending?'':i.earningsSourceAsset||'',targetAsset:receive==='asset'?b.symbol:'',
  buyUnits:b&&!lend?b.units:'',shares:legacy?.shares??(lend?b.units:''),rewardSource:legacy?.rewardSource,vault34:legacy?.vault34};
}
class Earnings412 extends R.Component{
 constructor(props){
  super(props);
  const {app,s,kind,source,product,symbol,draft}=props,kinds=earningKinds40(s);
  const first=kinds.find(([k])=>k===kind)?.[0]||kinds[0]?.[0]||'interest';
  this.state=draft||{kind:first,amount:'',date:iso(),note:'',...source412(sources412(s,first,app.state),source,product),sourceAsset:symbol||''};
 }
 async submit(e){
  e.preventDefault();
  const {s,app,event}=this.props;
  if(this.pending||app.saving)return;
  this.pending=true;
  try{
   if(app.state.data!==s)throw Error('Records changed. Reopen this form.');
   const old=event?v106EventRows(s,event):[],base=event?deleteTransactionRecords(s,old.map(t=>t.id)):s;
   const {next}=earnings412(base,this.state,event||'earnings:'+id(),event?{}:app.state,old.find(t=>t.type==='buy'));
   if(event&&!confirm('Replace this linked earnings event?'))return;
   await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.close();app.notify('Earnings saved. Undo available.');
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
  const select=(label,key,options,change,placeholder)=>axis101FieldRow(key==='source'?'wallet':'tag',$('label',{className:'field',key},
   $('span',null,label),$('select',{name:key,required:true,value:z[key],onChange:e=>change(e.target.value)},
   $('option',{value:''},placeholder),...options.map(x=>$('option',{key:x.id,value:x.id},x.name)))));
  const input=(label,key,type='number',required=true)=>$('label',{className:'field',key},$('span',null,label),
   $('input',{name:key,type,value:z[key],required,...(type==='number'?{min:0,step:'any',inputMode:'decimal'}:type==='date'?{max:iso()}:{maxLength:380}),
    onChange:e=>{const value=e.target.value;if(key==='date'){
     const listed=assets412(s,row,value);
     this.setState({date:value,...(!listed.includes(z.sourceAsset)?{sourceAsset:''}:{}),...(!listed.includes(z.targetAsset)?{targetAsset:''}:{})});
    }else set(key,value)}}));
  const choose=(source,product='')=>this.setState({...source412(rows,source,product),rewardSource:'',vault34:null});
  const types=segments('Earnings type',kinds,kind,k=>this.setState({kind:k,...source412(sources412(s,k,scope)),rewardSource:'',vault34:null}));
  const methods=lending?[['cash','Receive as cash'],['product','Reinvest in lending'],['asset','Receive as asset']]:[['cash','Cash'],['reinvest','Reinvest']];
  const assetKey=lending?'targetAsset':'sourceAsset',needAsset=lending?buy:kind!=='interest';
  const symbol=z[assetKey],ready=!!row&&(!lending||!!p)&&(!needAsset||assets.includes(symbol));
  if(!rows.length)return $('div',{className:'axis102-earnings stack'},kinds.length>0&&types,sub(lending?'No active lending products for this selection.':'No eligible accounts for this selection.'),button(lending?'Manage lending products':'View accounts',()=>lending?app.setState({modal:{kind:'catalog40'}}):(app.close(),app.go('accounts')),'secondary'));
  return $('form',{className:'axis100-entry axis101-entry axis102-earnings earnings412',onSubmit:e=>this.submit(e)},
   types,$('div',{className:'axis100-amount'},amountField(z.amount,e=>set('amount',e.target.value),{step:lending?'any':.01})),
   select('Account','source',rows,v=>choose(v),'Choose account…'),
   lending&&row?.routes.length>1&&select('Lending product','product',row.routes,v=>choose(row.id,v),'Choose product…'),
   $('div',{className:'axis102-method'},$('small',null,'Receiving method'),segments('Receiving method',methods,z.receive,v=>this.setState({receive:v,buyUnits:'',targetAsset:'',shares:''}))),
   row&&needAsset&&(assets.length?select(lending?'Asset to buy':'Source asset',assetKey,assets.map(id=>({id,name:id})),v=>this.setState({[assetKey]:v,buyUnits:''}),'Choose asset…'):sub('No recorded market assets in this account on this date.')),
   buy&&ready&&input('Units received · '+symbol,'buyUnits'),
   lend&&p?.vault&&$('details',null,$('summary',null,'Vault shares · optional'),input('Shares received','shares','number',false),sub('Leave blank to estimate shares from the last recorded rate.')),
   lend&&p&&!p.vault&&p.method!=='balance'&&input(p.method==='token'?'Tokens received':'Shares received','shares'),
   kind==='interest'&&z.receive==='reinvest'&&sub('Interest stays in this account to compound.'),
   axis101FieldRow('calendar',input('Earnings date','date','date')),
   $('details',null,$('summary',null,'Additional details'),input('Description (optional)','note','text',false)),
   $('div',{className:'form-actions axis100-save axis101-save'},button('Cancel',()=>app.close()),$('button',{className:'btn primary',type:'submit',disabled:app.saving||!ready},'Save earnings'+(+z.amount>0?' · '+usd(+z.amount):''))));
 }
}
function earningsForm412(app,props){
 const s=app.state.data,event=props.event,draft=event?draft412(s,event):null;
 return $(event&&!draft?V106EarningsEditor:Earnings412,{...props,app,s,draft,key:event||'new'});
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

App.prototype.earningsAndActivityEditor=function(){const m=this.state.modal,s=this.state.data;if(!m)return this.classifiedActivityEditor();
 const dialog=(title,content)=>$('div',{className:'overlay',onClick:e=>{if(e.target===e.currentTarget)this.close()}},$('section',{className:'modal axis100-editor axis102-earnings-dialog',role:'dialog','aria-modal':'true','aria-label':m.kind==='manage183'?title:'Register earnings'},$('div',{className:'modal-head'},$('h2',null,title),button('✕',()=>this.close(),'text',{'aria-label':'Close dialog'})),content));
 if(m.kind==='scan20')return $(Screenshot20,{app:this,s});
 if(m.kind==='manage183')return dialog('Manage activity',$(Manage183,{app:this,s}));
 if(m.kind==='attribution106'){const t=s.transactions.find(x=>x.id===m.item.id);return t?dialog('Edit earnings source',$(V106AttributionEditor,{app:this,s,t})):null;}
 if(m.kind==='post40'&&m.op==='reward')return dialog('Register earnings',earningsForm412(this,{kind:'lending',product:m.pid}));
 if(m.kind==='earnings106')return dialog(m.event?'Edit earnings event':'Register earnings',earningsForm412(this,{event:m.event,kind:m.earningKind,source:m.source,symbol:m.symbol,product:m.pid}));
 if(m.kind==='transactions'&&m.item?.linkedEventId&&m.item.earningsEventMode!=='historical')return dialog('Edit linked earnings event',earningsForm412(this,{event:m.item.linkedEventId}));
 if(m.kind==='transactions'&&m.item?.linkedEventId&&m.item.earningsEventMode==='historical')return dialog('Historical earnings event',$('div',{className:'stack'},$('p',null,'This verified historical receipt and acquisition are linked. Individual edits could break the cost basis. Use a separate reconciliation for historical corrections.'),button('Close',()=>this.close())));
 const original=this.classifiedActivityEditor();if(!original||!v90Hierarchy(s))return original;
 if(m.kind==='transactions'&&!m.item&&this.state.txType!=='price'&&!m.draft?.activePriceOnly){const outer=v81Children(original),section=outer[0],children=v81Children(section);if(String(section.props?.className||'').match(/axis100-editor|sort181/))return original;return $(original.type||original.tag,original.props,...[$(section.type||section.tag,section.props,children[0],button('Register investment earnings',()=>this.setState({modal:{kind:'earnings106'}}),'text'),...children.slice(1))]);}
 if(m.kind==='transactionDetail'){const t=s.transactions.find(x=>x.id===m.item.id);if(t?.earningsSourceAccount||t?.linkedEventId||v106CanAttribute(s,t)){const outer=v81Children(original),section=outer[0],children=v81Children(section),name=displayAccounts(s).find(a=>a.id===t.earningsSourceAccount)?.name||t.earningsSourceAccount;const details=$('div',{className:'stack'},t.earningsSourceAccount&&$('p',{className:'fine'},'Earnings source: '+name+(t.earningsSourceAsset?' · '+t.earningsSourceAsset:'')),t.linkedEventId&&$('p',{className:'fine'},'Linked earnings event · '+v106EventRows(s,t.linkedEventId).length+' records. Deleting removes the complete event.'),v106CanAttribute(s,t)&&(!t.linkedEventId||t.earningsEventMode==='historical')&&button('Edit earnings source',()=>this.setState({modal:{kind:'attribution106',item:t}}),'text'));return $(original.type||original.tag,original.props,$(section.type||section.tag,section.props,...children.slice(0,-1),details,children.at(-1)));}}
 return original;
};

App.prototype.deleteTransactions=function(ids){const s=this.state.data;ids=[...new Set(ids.flatMap(k=>{const t=s.transactions.find(t=>t.id===k),trade=axis87RouteTrade(s,t)||t,route=axis87Route(s,trade);return route?[trade.id,route.id]:[k];}))];const events=new Set(s.transactions.filter(t=>ids.includes(t.id)&&t.linkedEventId).map(t=>t.linkedEventId));return this.deleteTransactionSet([...new Set([...ids,...s.transactions.filter(t=>events.has(t.linkedEventId)).map(t=>t.id)])]);};
function v106PerformanceCard(s,sym,ids,app){const x=v106AssetPerformance(s,sym,ids);return card('Total asset growth','Lifetime · recorded prices and attributed earnings',v7Line('Realized trading P/L',v6Sign(x.realized)),v7Line('Unrealized trading P/L',v6Sign(x.unrealized)),v7Line('Dividends / staking / other attributed earnings',v6Sign(x.earnings)),v7Line('Total net growth',v6Sign(x.total)),$('p',{className:'fine'},'Trade fees already included in trading P/L. Unallocated account fees and taxes are not assigned to individual assets. No annualized return is implied.'),x.rows.length?fold('Earnings history',...x.rows.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(t=>v6Row(t.date,t.earningsKind,usd(t.amount),()=>app.setState({modal:{kind:'transactionDetail',item:t}})))):$('p',{className:'fine'},'No confirmed asset earnings recorded.'),button('Register earnings',()=>app.setState({modal:{kind:'earnings106',source:ids.length===1?ids[0]:'',symbol:sym,earningKind:ids.length===1&&s.accounts.find(a=>a.id===ids[0])?.type==='Crypto'?'staking':'dividend'}}),'text'));}

App.prototype.positionWithEarnings=function(){const s=this.state.data,z=this.state,sym=z.perfSelected,ids=portfolioAccounts(s).filter(a=>v6OwnerMatch(a,z)&&(!z.perfAccount||a.id===z.perfAccount)).map(a=>a.id),original=this.positionWithHistory();return sym?$('div',{className:'stack'},v106PerformanceCard(s,sym,ids,this),original):original;};
// shared chart format, independent of the ledger and navigation state.
let v110Format='treemap';

function v110ChartFormat(){try{const stored=localStorage.getItem('folio-chart-format-v1');if(stored==='pie'||stored==='treemap')return stored;}catch{}return v110Format;}
function v110SetChartFormat(format){if(!['treemap','pie'].includes(format))return;v110Format=format;try{localStorage.setItem('folio-chart-format-v1',format)}catch{}}
function v110Arc(start,end){const point=(r,a)=>[120+r*Math.cos(a),120+r*Math.sin(a)],p=point(112,start),q=point(112,end),r=point(65,end),t=point(65,start),span=end-start;if(span>=2*Math.PI-1e-10){return 'M120 8 A112 112 0 1 1 120 232 A112 112 0 1 1 120 8 Z M120 55 A65 65 0 1 0 120 185 A65 65 0 1 0 120 55 Z';}const large=span>Math.PI?1:0;return `M${p.join(' ')} A112 112 0 ${large} 1 ${q.join(' ')} L${r.join(' ')} A65 65 0 ${large} 0 ${t.join(' ')} Z`;}
// show actual selected names inside every interactive ring.
function axis164PieLines(value,limit=18){
 const label=String(value??'').replace(/\s+/g,' ').trim()||'TOTAL',chars=Array.from(label);
 if(chars.length<=limit)return [label];
 let cut=chars.slice(0,limit+1).lastIndexOf(' ');if(cut<Math.floor(limit/2))cut=limit;
 const first=chars.slice(0,cut).join('').trim(),remaining=Array.from(chars.slice(cut).join('').trim());
 return [first,remaining.length>limit?remaining.slice(0,limit-1).join('').trimEnd()+'…':remaining.join('')];
}
function axis164PieName(row){return row?.a?.name||row?.symbol||row?.name||row?.category||'TOTAL';}
function axis164PieCaption(name,{x,y,size,width,limit=18,className,fill}){
 const full=String(name??'').replace(/\s+/g,' ').trim()||'TOTAL',lines=axis164PieLines(full,limit);
 return $('text',{x,y,className,fill,fontSize:size,textAnchor:'middle',pointerEvents:'none','aria-label':full,'data-pie-center-label':full,style:{letterSpacing:0,fontSize:size}},$('title',null,full),...lines.map((line,i)=>$('tspan',{key:i,x,y:y-(lines.length-1-i)*(size+2),...(Array.from(line).length*size*.75>width?{textLength:width,lengthAdjust:'spacingAndGlyphs'}:{})},line)));
}

function v110Chart(rows,map,center){if(v110ChartFormat()!=='pie')return map;const total=rows.reduce((sum,r)=>sum+Math.abs(r.value),0),children=v81Children(map);if(!total||children.length!==rows.length)return map;let angle=-Math.PI/2;const slices=rows.map((r,i)=>{const original=children[i],p=original.props||{},start=angle;angle+=Math.abs(r.value)/total*2*Math.PI;const cls=p.className||'',attrs={role:'button',tabindex:0,'aria-label':p['aria-label'],'aria-pressed':p['aria-pressed'],'data-map-category':p['data-map-category'],onClick:p.onClick,onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();p.onClick?.(e);}},className:'v110-slice'+(cls.includes('v91-dim')?' v110-dim':'')+(cls.includes('v91-active')?' v110-active':''),key:r.key||r.name||r.a?.id||i,d:v110Arc(start,angle),fill:r.color||p.style?.background||colors[i%colors.length],fillRule:'evenodd'};return $('path',attrs,$('title',null,p.title||p['aria-label']));});const selected=rows.find((r,i)=>children[i].props?.['aria-pressed']===true),shown=selected?Math.abs(selected.value):total;return $('div',{className:'v110-pie',role:'group','aria-label':(map.props?.['aria-label']||'Distribution').replace(/treemap/gi,'pie chart')},$('svg',{viewBox:'0 0 240 240',className:'v110-pie-svg'},...slices,axis164PieCaption(selected?axis164PieName(selected):center||'TOTAL',{x:120,y:112,size:10,width:108,limit:18,className:'v110-pie-caption'}),$('text',{x:120,y:132,className:'v110-pie-amount',textAnchor:'middle',pointerEvents:'none'},usd(shown))));}
function v110HoldingsChart(positive,app,a,selected='',pick=null){const sum=positive.reduce((v,h)=>v+h.value,0);if(!sum)return null;const rows=v88Treemap(positive.map((r,i)=>({...r,name:r.symbol,color:axis101AssetColor(r.symbol),share:r.value/sum*100})));const map=$('div',{className:'v91-map v110-holdings-map',role:'group','aria-label':'Holdings treemap'},...rows.map((r,i)=>$('button',{type:'button',className:'v91-tile v110-holding-tile'+(selected===r.symbol?' v91-active':selected?' v91-dim':''),key:r.symbol,'aria-pressed':selected===r.symbol,'aria-label':(pick?'Select ':'Open ')+r.symbol+' '+usd(r.value)+' '+pct(r.share),title:r.symbol+' · '+usd(r.value)+' · '+pct(r.share),style:tileBox22(r,pref181(i,r.color)),onClick:()=>pick?pick(r.symbol):app.go('assetDetail',{perfAccount:a.id,perfSelected:r.symbol,assetRange:30})},tileLabel22(r,r.symbol,r.share))));return $('div',{className:'v110-holdings-chart'},$('div',{className:'v103-flow-heading'},$('small',null,'Holdings'),$('b',null,usd(sum))),v110Chart(rows,map,'HOLDINGS'));}

App.prototype.themeAndChartSettings=function(){const format=v110ChartFormat(),choose=f=>{v110SetChartFormat(f);this.forceUpdate()};return $('div',{className:'stack'},this.themeSettings(),card('Chart style','Applies to allocation and distribution charts throughout AXIS. Tap a segment or legend as before.',$('div',{className:'segmented v110-chart-options'},...['treemap','pie'].map(f=>button(f==='treemap'?'Treemap':'Pie / donut',()=>choose(f),format===f?'selected':'secondary',{'aria-pressed':format===f}))),$('p',{className:'fine'},'Saved on this device. No financial data or chart totals change.')));};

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
function v111Pref(key){try{const val=localStorage.getItem('folio-v111-'+key);if(key==='period'&&['year','lifetime'].includes(val))return val;if(key==='hideZero'&&val!==null)return val==='true';}catch{}return v111Prefs[key];}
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

App.prototype.appearance=function(){const period=v111Pref('period');return $('div',{className:'stack'},display18(this),this.themeAndChartSettings(),card('Growth display period','One period across Dashboard, Accounts and account details.',$('div',{className:'segmented'},...['year','lifetime'].map(v=>button(v==='year'?'Current year (YTD)':'Lifetime',()=>{v111SetPref('period',v);this.forceUpdate()},period===v?'selected':'secondary',{'aria-pressed':period===v}))),$('p',{className:'fine'},'Net worth growth is balance change. Savings show earnings; investments show trading gains and attributed earnings less fees, not deposits or withdrawals. YTD subtracts the prior year-end cumulative amount. Checking and credit cards show balances only. History chart range is independent.')),card('Account visibility','Zero-balance accounts can be hidden without changing totals or history.',$('label',{className:'check-label'},$('input',{type:'checkbox',checked:v111HideZero(),onChange:e=>{v111SetPref('hideZero',e.target.checked);this.forceUpdate()}}),'Hide zero-balance active accounts'),$('p',{className:'fine'},'Archived and closed accounts remain accessible under Other accounts.')));};

App.prototype.assetDetail=function(){const base=this.positionWithEarnings(),sym=this.state.perfSelected;return sym?$('div',{className:'stack'},card('Price freshness','Latest recorded trade or valuation price',v111PriceBadge(this.state.data,sym),$('p',{className:'fine'},'Prices older than 7 calendar days are flagged; market closures may affect freshness.')),base):base;};
// Recovery and diagnostics are deliberately outside the Dashboard.
class AxisRecoveryPanel extends R.Component{
 constructor(props){super(props);this.state={info:null,error:'',busy:false};}
 componentDidMount(){this.live=true;this.refresh();}componentWillUnmount(){this.live=false;}
 async refresh(){try{const info=await window.FolioVault.recoveryInfo();if(this.live)this.setState({info,error:''});}catch(e){if(this.live)this.setState({error:'Recovery information unavailable.'});}}
 async create(){this.setState({busy:true});try{await window.FolioVault.createRecovery();await this.refresh();}catch(e){if(this.live)this.setState({error:'Could not create recovery point. Export an encrypted backup.'});}finally{if(this.live)this.setState({busy:false});}}
 render(){const {info,error,busy}=this.state,fmt=v=>v?new Date(v).toLocaleString():'Not recorded';if(this.props.syncOnly){const x=info?.sync;return card('Sync diagnostics','This device only',v7Line('Last attempt',fmt(x?.lastAttempt)),v7Line('Last successful sync',fmt(x?.lastSuccess)),v7Line('Last result',x?.status||'Not recorded'),button('Refresh status',()=>this.refresh()),$('p',{className:'fine'},'If a conflict occurs, stop editing both devices. Export encrypted backups from both, verify them in Recovery, and compare the affected records before attempting another sync. Do not erase, rejoin or blindly retry. A successful sync here does not by itself verify the other device; compare its latest successful sync and recent activities.'));}return card('Recovery points','Up to five encrypted snapshots on this device',info&&v7Line('Local revision',info.current?'Current when checked':'Changed in another tab — reload before editing'),info&&v7Line('Last backup prepared',fmt(info.backup?.preparedAt)),info&&v7Line('Last backup verified',fmt(info.backup?.verifiedAt)),info&&v7Line('Cloud sync status',info.pending===null?'Not connected':info.pending?'Local changes pending':'No local changes since last recorded sync'),info&&v7Line('Cross-tab write coordination',info.crossTabLock?'Browser lock + revision check':'Revision check only'),info&&v7Line('Last successful sync',fmt(info.sync?.lastSuccess)),info&&$('p',{className:'fine'},'Prepared does not confirm that a file was saved to your device. Verification does not restore records or confirm a backup is the newest copy.'), $('p',{className:'fine'},'Automatically saves the previous ledger before the first edit or sync of each UTC day and before a restore or reset. Keep AXIS open in only one editing tab. Recovery files exclude sync credentials. Export a copy outside this browser for disaster recovery.'),info?.warning&&$('p',{role:'alert'},info.warning),error&&$('p',{role:'alert'},error),button('Create recovery point',()=>this.create(),'secondary',{disabled:busy}),button('Refresh list',()=>this.refresh()),...(info?.points||[]).map(p=>$('div',{key:p.id,className:'page-actions'},$('span',null,fmt(p.createdAt)),button('Download',async()=>{try{await window.FolioVault.downloadRecovery(p.id);}catch{if(this.live)this.setState({error:'Recovery point unavailable.'});}}))),info&&!info.points.length&&$('p',{className:'fine'},'No recovery points yet. Download a point, then use Restore encrypted backup only after reviewing the current ledger.'));}
}

App.prototype.syncAndRecovery=function(){return $('div',{className:'stack'},this.syncConnectionPanel(),$(AxisRecoveryPanel,{syncOnly:true}));};

// one canonical location for each tool; retain all existing routes.
// separate everyday financial decisions from workspace administration.
App.prototype.planningMenu=function(){
 const row=(label,sub,page,icon,extra)=>v6Row(label,sub,'',()=>this.go(page,extra),icon);
 return $('div',{className:'stack axis82-hub planning35'},
 card('Spending & budget','How much can I spend?',
 row('Budget','Limits and spending pace','budget','budget',{v6BudgetTab:'month'}),
 row('Cash flow','Forecast and spending scenarios','cashflow','plan')),
 card('Financial security','How prepared am I?',
 row('Financial health','Emergency coverage and savings rate','health','health'),
 row('Financial checklist & reconciliation','Statements, reimbursements and open issues','review','review',{autoTab:'center'})),
 card('Goals & projections','Where am I heading?',
 row('Savings goals','Goals and financial independence','plan','plan',{planTab:'goals'}),
 row('Reports','Trends, comparisons, travel and tax','analytics','analytics',{analyticsTab:'insights'})));
};
App.prototype.settings=function(){
 const row=(label,sub,page,icon,extra)=>v6Row(label,sub,'',()=>this.go(page,extra),icon);
 return $('div',{className:'stack axis82-hub'},
 card('Personalization','',row('Appearance','Theme, chart style and account visibility','appearance','settings')),
 card('Household','USD • '+(members40(this.state.data).map(m=>m.name).join(', ')||'Set up your workspace'),button('Manage household',()=>this.open('house40'),'secondary')),
 card('Accounts & activity','Manage the workspace',row('Manage accounts','Add, merge and manage accounts','accountTools','accounts'),v6Row('Manage activity','Select, edit, move or delete several activities','',()=>this.setState({modal:{kind:'manage183'}}),'transactions'),row('Categories & rules','Edit categories and subcategories','categoryTools','categoryTools')),
 card('Data & security','Protect and maintain your records',row('Database health','Validation, missing classifications and history','dataHealth','review'),row('Import & export','Preview imports or export selected records','exchangePage','exchangePage'),row('Synchronization',window.FolioVault.linked()?'Connected · diagnostics':'Not connected','sync','sync'),row('Vault & backups','Encrypted backup, recovery and vault security','backupTools','backupTools')),
 !simple40(this.state.data)&&card('Investments','',row('Prices & coverage','Saved prices and market data','valuations','investments'),button('Manage investment products',()=>this.open('catalog40'),'secondary')),button('Lock AXIS',()=>window.FolioVault.lock(),'primary'),
 $('small',null,'AXIS '+AXIS_RELEASE+' · Private ledger'));
};
function axisWealthReport(app){
 const z=app.state;
 return $('div',{className:'stack'},card('Wealth attribution','What contributed to household net worth changes?',z.analyticsShowAttribution?axis12AttributionCard(app):button('Calculate wealth attribution',()=>app.setState({analyticsShowAttribution:true}),'secondary'),$('small',{className:'fine'},'Household-wide calculation. Net worth history remains on Dashboard.')),button('View Dashboard',()=>app.go('overview'),'text'));
}
App.prototype.overviewTools=function(){return axisWealthReport(this);};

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
function axis22Panel(app){
 const s=app.state.data,z=app.state,r=v7Cached(s,'axis22-insights-'+v6Owner(z),()=>axis22Insights(s,z)),delta=(k)=>r.avg?v6Sign(money(r.now[k]-r.avg[k])):'—';
 const drill=category=>app.go('transactions',{...activityDefaults,activityFrom:r.from,activityTo:r.to,activityOwner:v6Owner(z),activityCategory:category,activityBudgetNet:true});

 const view=['mtd','month'].includes(z.axis46InsightsView)?z.axis46InsightsView:'recent',selector=tabs181('Insight period',[['recent','Last 30 days'],['mtd','Month to date'],['month','Past months']],view,k=>app.setState({axis46InsightsView:k}));
 if(view!=='recent')return $('div',{className:'stack'},selector,view==='mtd'?axis41ProgressPanel(app):axis45MonthlyReview(app));
 return $('div',{className:'stack'},selector,card('Financial pulse',r.from+' → '+r.to+' · '+(v6Owner(z)||'All owners'),
 $('div',{className:'metrics'},metric('INCOME',usd(r.now.income),r.avg?delta('income')+' vs typical':''),metric('NET SPENDING',usd(r.now.expense),r.avg?delta('expense')+' vs typical':''),metric('NET SAVINGS',usd(r.now.savings),r.avg?delta('savings')+' vs typical':''),metric('SAVINGS RATE',axis12FmtRate(axis12Rate(r.now.income,r.now.savings)))),
 $('p',{className:'fine'},'Typical 30 days = average of the preceding 90 days. Today excluded.'),
 axis25BarChart([{label:'Income',values:[r.now.income,r.avg?.income]},{label:'Net expenses',values:[r.now.expense,r.avg?.expense]},{label:'Net savings',values:[r.now.savings,r.avg?.savings]}],{label:'Recent versus usual financial activity'}),r.avg&&axis47Legend([['var(--accent)','Last 30 days'],['var(--muted)','Typical 30 days']]),Math.abs(r.detailResidual)>.005&&$('p',{className:'fine'},'Category details differ from summary net spending by '+usd(r.detailResidual)+'. Review Database health → Report consistency. Existing summary definitions remain unchanged.'),!r.avg&&$('p',{className:'fine'},'Not enough recorded history across all three baseline windows for a comparison.')),
 card('What changed?','Net spending vs typical 30 days',r.ready?(r.changes.length?$('div',{className:'stack'},axis47Legend([['var(--positive)','Spent less'],['var(--danger)','Spent more']]),$('small',{className:'fine'},'Last 30 days / typical 30 days · tap a category to inspect'),axis47Changes(r.changes.slice(0,5),drill,r.changes),r.changes.length>5&&fold('More categories ('+(r.changes.length-5)+')',axis47Changes(r.changes.slice(5),drill,r.changes))):$('p',{className:'fine'},'No net category changes.')):$('p',{className:'fine'},'Comparison unavailable for this scope.')),
 card('Spending concentration','Largest positive net expense categories',r.top.length?axis47Spending(s,r,drill,()=>app.go('transactions',{...activityDefaults,activityFrom:r.from,activityTo:r.to,activityOwner:v6Owner(z),activityBudgetNet:true})):$('p',{className:'fine'},'No positive net category expenses in the period.'),$('small',{className:'fine'},'Shares exclude categories with net refunds. Tap a segment or category to inspect it.')),
 card('Unusual expenses','Larger than typical purchases',r.unusual.length?$(Axis47ExpenseCarousel,{key:r.from+'|'+r.to+'|'+v6Owner(z),rows:r.unusual,app}):$('p',{className:'fine'},'No qualifying unusually large expenses; limited samples may hide changes.'),fold('How expenses are flagged',$('p',{className:'fine'},'Gross expenses at least twice the prior 90-day category/subcategory median and at least $50 higher, with 5 or more prior observations. These are not fraud alerts.'))),
 fold('How to use insights',$('p',{className:'fine'},'These are recorded-data observations, not proof that the ledger is complete or predictions. No automatic transactions, external AI requests or new stored data. Use Trends for custom dates or Compare for two calendar periods.')));
}
App.prototype.analytics=function(){
 const s=this.state.data,z=this.state,tabs=[['insights','Insights'],['trends','Trends'],...(v90Hierarchy(s)?[['spending','Travel']]:[]),['compare','Compare'],['tax','Tax']],active=z.analyticsTab==='wealth'?'wealth':tabs.some(t=>t[0]===z.analyticsTab)?z.analyticsTab:'insights';
 return $('div',{className:'stack'},tabs181('Report section',tabs,active,k=>this.setState({analyticsTab:k})),
 active==='wealth'?axisWealthReport(this):active==='insights'?axis22Panel(this):active==='spending'?axis48Travel(this):active==='compare'?axis12CompareReport(this):active==='tax'?$(Axis140TaxCenter,{key:'tax-center',app:this,s}):axis12TrendReport(this));
};
App.prototype.valuations=function(){
 const z=this.state,s=z.data,mode=z.valuationCoverage==='scoped'?'scoped':'all',accounts=portfolioAccounts(s).filter(a=>v6OwnerMatch(a,z)),account=accounts.some(a=>a.id===z.valuationCoverageAccount)?z.valuationCoverageAccount:'';
 const scoped={state:{...z,perfAccount:account},go:(...args)=>this.go(...args)};
 return $('div',{className:'stack'},this.priceHistoryTools(),card('Coverage scope','Market positions only. Review lending rates in Portfolio → Yield.',
 $('div',{className:'segmented'},...['all','scoped'].map(k=>button(k==='all'?'All accounts':'Selected scope',()=>this.setState({valuationCoverage:k}),mode===k?'selected':'text',{'aria-pressed':mode===k}))),
 mode==='scoped'&&$('label',{className:'field'},$('span',null,'Investment account'),$('select',{value:account,onChange:e=>this.setState({valuationCoverageAccount:e.target.value})},$('option',{value:''},'All accounts in selected owner scope'),accounts.map(a=>$('option',{key:a.id,value:a.id},a.name)))),
 v7PriceCard(scoped,mode==='all')),fold('Historical prices',$(Axis160History,{app:this})));
};

// read-only intelligence over the existing ledger and classifications.
const axis12Rate=(income,savings)=>income>0?100*savings/income:null;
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
function reportTotals47(income,expense){
 income=money(income);expense=money(expense);
 const savings=money(income-expense);
 return {income,expense,savings,rate:axis12Rate(income,savings)};
}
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
function trendBars47(model,kind,choose){
 const {rows,index,custom,unit}=model,n=custom?rows.length:Math.min(rows.length,unit==='month'?6:unit==='quarter'?4:5);
 const start=custom?0:Math.min(rows.length-n,Math.max(0,index-Math.floor(n/2))),view=rows.slice(start,start+n);
 const values=view.map(r=>r[kind]),hi=Math.max(...values,0),lo=Math.min(...values,0),scale=96/(hi-lo||1),zero=hi*scale+8;
 const short=r=>unit==='month'?fmt181(r.from,{month:'short'}):unit==='quarter'?r.key.slice(-2):r.key;
 return $('div',{className:'trendPlot47'},
  $('div',{className:'trendRow47'},$('b',null,trendMetrics47.find(([k])=>k===kind)[1]),$('small',null,custom?'Monthly history':trendLabel47(view[0])+(n>1?' – '+trendLabel47(view.at(-1)):''))),
  $('div',{className:'trendStrip47'},$('div',{className:'trendBars47',role:'group','aria-label':'Chart periods',style:{gridTemplateColumns:'repeat('+n+',minmax(0,1fr))',minWidth:n*43+'px','--zero47':zero+'px'}},
   ...view.map((r,i)=>{
    const value=values[i],label=trendLabel47(r)+(r.partial?' · partial':'')+' · '+(value===null?'Rate unavailable':trendValue47(kind,value));
    return $('button',{type:'button',key:r.key,'aria-label':label,title:label,'aria-pressed':index===start+i,onClick:()=>choose(r)},
     value===null?$('b',null,'—'):$('i',{style:{top:zero-Math.max(0,value)*scale,height:Math.max(2,Math.abs(value)*scale)}}),
     $('span',null,short(r)+(r.partial?'*':''),custom&&$('small',null,r.key.slice(0,4))));
   }))),
  $('small',{className:'fine'},custom?'Tap a bar to open that month.':'Tap a total to chart it or a bar to change period.',view.some(r=>r.partial)?' * Partial period.':'',values.includes(null)?' — No positive income.':''));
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
function trendDates47(app,mode,today,applied){
 const z=app.state;
 return $('div',{className:'stack'},tabs181('Trend period',[['month','Month'],['quarter','Quarter'],['year','Year'],['custom','Custom']],mode,k=>app.setState({analyticsFrequency:k,analyticsError47:''})),
  mode==='custom'&&$('form',{key:JSON.stringify([z.analyticsFrom,z.analyticsTo,z.analyticsReset47]),className:'stack',onSubmit:e=>{
   e.preventDefault();const data=new FormData(e.currentTarget),a=data.get('from'),b=data.get('to');
   if(!validPostingDate(a)||!validPostingDate(b)||a>b)return app.setState({analyticsError47:'Choose a valid range. The last applied dates are still shown.'});
   app.setState({analyticsFrom:a,analyticsTo:b,analyticsAnchor:b,analyticsError47:''});
  }},$('div',{className:'filter-grid'},...['from','to'].map(k=>$('label',{className:'field',key:k},$('span',null,k==='from'?'From':'To'),$('input',{name:k,type:'date',required:true,max:today,defaultValue:k==='from'?z.analyticsFrom||applied?.from||today.slice(0,7)+'-01':z.analyticsTo||today})))),
   $('div',{className:'trendActions47'},$('button',{type:'submit',className:'btn primary'},'Apply dates'),button('All time',()=>app.setState({analyticsFrom:'',analyticsTo:'',analyticsAnchor:today,analyticsError47:'',analyticsReset47:(z.analyticsReset47||0)+1}),'text')),
   z.analyticsError47&&$('small',{role:'alert'},z.analyticsError47)));
}
function axis12TrendReport(app){
 const state=app.state,s=state.data,today=iso(),owners=v6OwnerOptions(s,'accounts'),owner=owners.includes(state.analyticsOwner47)?state.analyticsOwner47:'';
 const z={...state,page:'trends',householdOwner:owner},kind=trendMetrics47.some(([k])=>k===z.v6TrendKind)?z.v6TrendKind:'expense';
 let model;
 try{model=trendModel47(s,z,today)}catch(e){return $('div',{className:'stack'},trendDates47(app,z.analyticsFrequency,today),card('Trends',e.message))}
 const {rows,current:r,index,mode,unit,custom}=model,{from,to}=r,choose=row=>app.setState({analyticsFrequency:unit,analyticsAnchor:row.to});
 const filtered=()=>v7Cached(s,JSON.stringify(['trendTx47',owner,from,to]),()=>v6Rows(s,z).filter(t=>t.date>=from&&t.date<=to&&t.type!=='price'));
 const category=k=>detail47(k==='income'?'Income by category':'Expenses by category',()=>{
  const ts=filtered(),range={activityFrom:from,activityTo:to,activityOwner:owner};
  return stack18($('small',null,span47(r)),v82Hierarchy(s)?axis50CategoryReport(app,s,z,ts,custom?rows:[r],k,from,to,unit):
   k==='income'?app.categoryDistribution(s,ts,k,range):app.expenseTimeline(s,ts,from,to,owner));
 });
 const navigate=(step,label)=>button(step<0?'‹':'›',()=>choose(rows[index+step]),'secondary',{'aria-label':label,disabled:!rows[index+step]});
 const scope=owner||'All household accounts';
 return $('div',{className:'stack trends47'},trendDates47(app,mode,today,r),
  $('section',{className:'card trendMain47','aria-label':'Selected period'},
   !custom&&$('div',{className:'trendJump47'},navigate(-1,'Previous period'),
    $('select',{'aria-label':'Jump to period',value:r.key,onChange:e=>choose(rows.find(x=>x.key===e.target.value))},
     ...rows.slice().reverse().map(x=>$('option',{value:x.key,key:x.key},trendLabel47(x)))),navigate(1,'Next period')),
   $('div',{className:'trendDates47'},$('b',null,span47(r)),r.partial?' · Partial':'',owners.length>1?$('select',{'aria-label':'Report owner',value:owner,onChange:e=>app.setState({analyticsOwner47:e.target.value})},...owners.map(o=>$('option',{key:o,value:o},o||'All household accounts'))):$('small',null,scope)),
   $('div',{className:'trendCards47',role:'group','aria-label':'Trend measure'},
    ...trendMetrics47.map(([k,label])=>$('button',{key:k,type:'button','aria-pressed':kind===k,onClick:()=>app.setState({v6TrendKind:k})},$('span',null,label),$('strong',{className:trendValue47(k,r[k]).length>=11?'long47':''},trendValue47(k,r[k]))))),
   $('div',{className:'fine','aria-live':'polite'},trendDelta47(model,kind)),trendBars47(model,kind,choose)),
  category('expense'),category('income'),
  detail47('Net cash movements',()=>axis49CashMovements(from,to,z)),
  v90Hierarchy(s)&&detail47('Savings earnings by account',()=>stack18($('small',null,span47(r)),...v7Cached(s,JSON.stringify(['earnings47',owner,from,to]),()=>v93SavingsReport(s,z,from,to)).map(x=>v7Line(x.name,v6Sign(x.earnings))),$('small',null,'Interest and estimated vault earnings.'))),
  detail47('Period details',()=>stack18($('small',null,span47(r)+' · '+scope),
   ...trendMetrics47.map(([k,label])=>v7Line(label,trendValue47(k,r[k]))),
   button('Download selected period (CSV)',()=>trendCSV47([r],'selected-period'),'secondary'),
   button('View activity',()=>app.go('transactions',{...activityDefaults,activityOwner:owner,activityFrom:from,activityTo:to}),'text'),
   $('small',{className:'fine'},'Savings equal income less expenses after reimbursements. Transfers and purchases affect cash separately. Savings rate uses total income.'),
   detail47('Period history',()=>stack18(button('Download period history (CSV)',()=>trendCSV47(rows,'period-history'),'text'),
    ...rows.slice().reverse().map(x=>v7Line(trendLabel47(x)+(x.partial?' · partial':''),trendValue47(kind,x[kind]))))),
   !custom&&v82Hierarchy(s)&&detail47('Category history',()=>{
    const k=kind==='income'?'income':'expense',a=rows[0].from,b=rows.at(-1).to;
    return stack18($('small',null,(k==='income'?'Income':'Expenses')+' · '+span47({from:a,to:b})),axis50CategoryReport(app,s,z,v6Rows(s,z).filter(t=>t.date>=a&&t.date<=b&&t.type!=='price'),rows,k,a,b,unit));
   }))));
}
function axis12ComparableRanges(a,b,match=true){
 if(!match||!(a.partial||b.partial))return [a,b];
 const duration=r=>Math.floor((Date.parse(r.to)-Date.parse(r.from))/86400000)+1,days=Math.min(duration(a),duration(b));
 return [a,b].map(r=>({...r,to:dayShift(r.from,days-1)}));
}
function axis12CompareReport(app){
 const s=app.state.data,z=app.state,mode=['year','quarter','month'].includes(z.v7ComparisonMode)?z.v7ComparisonMode:'year',rows=periodRows47(s,z,mode,'',iso()),keys=rows.map(r=>r.key),ka=keys.includes(z.v7CompareA)?z.v7CompareA:keys.at(-1),kb=keys.includes(z.v7CompareB)?z.v7CompareB:keys.at(-2)||keys.at(-1);
 if(!ka||!kb)return card('Compare periods','No recorded periods.');
 const originalA=rows.find(r=>r.key===ka),originalB=rows.find(r=>r.key===kb),match=z.analyticsMatchDays!==false,[a,b]=axis12ComparableRanges(originalA,originalB,match),scope=v6Scope(s,z),stat=r=>v7Cached(s,JSON.stringify(['axis45-compare',v6Owner(z),r.from,r.to]),()=>({...F7.compare(s,r.from,r.to,v7API,scope),...v93PeriodTotals(s,z,r.from,r.to)})),fa=stat(a),fb=stat(b),ar=axis12Rate(fa.income,fa.surplus),br=axis12Rate(fb.income,fb.surplus);
 const items=[['Income',fa.income,fb.income],['Net expenses',fa.expense,fb.expense],['Everyday expenses (excl. travel)',fa.everyday,fb.everyday],['Net travel expenses',fa.travel,fb.travel],['Net savings',fa.surplus,fb.surplus],['Reimbursements',fa.reimbursements,fb.reimbursements],['Non-operating net',fa.nonOperating,fb.nonOperating],['Review net',fa.review,fb.review]];
 const select=(label,value,field)=>$('label',{className:'field'},$('span',null,label),$('select',{'aria-label':label,value,onChange:e=>app.setState({[field]:e.target.value})},keys.slice().reverse().map(k=>$('option',{key:k,value:k},k))));
 const row=(name,x,y,rate=false)=>$('div',{className:'v7-compare',key:name},$('b',null,name),$('div',{className:'v7-compare-values'},$('div',null,$('small',null,ka),$('strong',null,rate?axis12FmtRate(x):usd(x))),$('div',null,$('small',null,kb),$('strong',null,rate?axis12FmtRate(y):usd(y))),$('div',null,$('small',null,'A − B'),$('strong',null,x===null||y===null?'—':rate?(x-y>0?'+':'')+(x-y).toFixed(1)+' pp':v6Sign(money(x-y))))));
 const ca=breakdown(s,v6Rows(s,z).filter(t=>t.date>=a.from&&t.date<=a.to)).spent,cb=breakdown(s,v6Rows(s,z).filter(t=>t.date>=b.from&&t.date<=b.to)).spent,changes=[...new Set([...Object.keys(ca),...Object.keys(cb)])].map(name=>({name,x:money(ca[name]||0),y:money(cb[name]||0)})).map(r=>({...r,value:money(r.x-r.y)})).sort((x,y)=>Math.abs(y.value)-Math.abs(x.value));
 const owners=[...new Set(s.accounts.map(accountOwner))].filter(Boolean).sort(),ownerRows=owners.map(owner=>{const q=v7Cached(s,JSON.stringify(['axis45-owner-compare',owner,a.from,a.to]),()=>F7.compare(s,a.from,a.to,v7API,v6Scope(s,{householdOwner:owner})));return {owner,...q,rate:axis12Rate(q.income,q.surplus)};});
 return $('div',{className:'stack'},card('Compare periods',v6Owner(z)||'All household accounts',
 tabs181('Compare by',[['year','Year'],['quarter','Quarter'],['month','Month']],mode,k=>app.setState({v7ComparisonMode:k,v7CompareA:'',v7CompareB:''})),
 $('div',{className:'filter-grid'},select('Period A',ka,'v7CompareA'),select('Period B',kb,'v7CompareB')),
 button('Swap periods',()=>app.setState({v7CompareA:kb,v7CompareB:ka}),'text',{disabled:ka===kb}),ka===kb?$('p',{className:'fine'},keys.length>1?'Choose two different periods to see changes.':'Only one period has been recorded.'):null,(originalA.partial||originalB.partial)&&$('label',{className:'check-label'},$('input',{type:'checkbox',checked:match,onChange:e=>app.setState({analyticsMatchDays:e.target.checked})}),'Match elapsed calendar days for partial periods'),$('p',{className:'fine'},a.from+' → '+a.to+' versus '+b.from+' → '+b.to+(originalA.partial||originalB.partial?(match?' · Equal elapsed calendar days; raw totals.':' · Partial periods; raw totals, not annualized.') :'')),ka!==kb&&axis48CompareSummary(ka,kb,fa,fb,ar,br),fold('Other financial movements',...items.filter(([name])=>!['Income','Net expenses','Net savings'].includes(name)).map(([name,x,y])=>row(name,x,y))),
 button('Download comparison (CSV)',()=>downloadReport(['Metric',ka,kb,'Difference'],[...items.map(([name,x,y])=>[name,x,y,money(x-y)]),['Savings rate (%)',ar??'',br??'',ar===null||br===null?'':ar-br]],'axis-period-comparison'),'text')),
 ka!==kb&&card('Spending changes',ka+' versus '+kb,axis47Legend([['var(--positive)','Spent less'],['var(--danger)','Spent more']]),axis48CompareChanges(changes,ka,kb,app,a,z)),
 !v6Owner(z)&&fold('Household owner comparison · Period A',...ownerRows.map(r=>$('div',{className:'v7-note',key:r.owner},$('b',null,r.owner),v7Line('Income',usd(r.income)),v7Line('Net expenses',usd(r.expense)),v7Line('Net savings',usd(r.surplus)),v7Line('Savings rate',axis12FmtRate(r.rate)))),$('p',{className:'fine'},'Uses posting-account ownership, not presumed shared spending. The household total uses all owners.')));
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
function axis12AttributionCard(app){
 const s=app.state.data,z=app.state,first=s.transactions.reduce((d,t)=>t.date<d?t.date:d,iso()),mode=['month','quarter'].includes(z.analyticsAttributionMode)?z.analyticsAttributionMode:'year',keys=axis12Periods(s,{},mode,'',iso()).map(r=>r.key),key=keys.includes(z.v7Attribution)?z.v7Attribution:'all',range=key==='all'?{from:first,to:iso()}:axis48PeriodRange(key,iso()),a=v7Cached(s,'axis12-attribution-'+range.from+'-'+range.to,()=>axis12WealthParts(s,range.from,range.to)),max=Math.max(1,...a.parts.map(([,v])=>Math.abs(v)));
 return card('What changed your wealth?','Household-wide recorded ledger',
 $('div',{className:'segmented'},...['year','quarter','month'].map(k=>button(k==='year'?'Annual':k==='quarter'?'Quarterly':'Monthly',()=>app.setState({analyticsAttributionMode:k,v7Attribution:'all'}),mode===k?'selected':'text'))),
 $('label',{className:'field'},$('span',null,'Period'),$('select',{value:key,onChange:e=>app.setState({v7Attribution:e.target.value})},$('option',{value:'all'},'All history'),...keys.slice().reverse().map(k=>$('option',{key:k,value:k},k)))),
 $('div',{className:'big '+(a.change>=0?'positive':'negative')},v6Sign(a.change)),$('small',null,a.from+' → '+a.to),axis110WealthSummary(a),v7Line('Opening net worth',usd(a.start)),
 ...a.parts.map(([label,value])=>$('div',{key:label,className:'v7-attribution-row'},v7Line(label,v6Sign(value)),$('div',{className:'v7-bridge-track','aria-hidden':true},$('div',{className:'v7-bridge-half negative'},value<0&&$('i',{style:{width:Math.abs(value)/max*100+'%'}})),$('div',{className:'v7-bridge-half positive'},value>=0&&$('i',{style:{width:Math.abs(value)/max*100+'%'}}))))),
 v7Line('Closing net worth',usd(a.end)),v7Line('Breakdown arithmetic check',Math.abs(a.check)<.005?'Balanced':usd(a.check)),
 $('p',{className:'fine'},'The residual is shown explicitly, never silently assigned. Trade fees are already included in recorded trading and valuation change; only separately posted financial fees appear on their own line. Support includes scholarships. Internal transfers cancel at household level. This is not investment return.'),
 button('Download attribution (CSV)',()=>downloadReport(['From','To','Component','Amount'],[['Opening net worth',a.start],...a.parts,['Closing net worth',a.end],['Arithmetic check',a.check]].map(([k,v])=>[a.from,a.to,k,v]),'axis-wealth-attribution'),'text'));
}

App.prototype.statementReview=function(){
 const s=this.state.data,z=this.state,eligible=s.accounts.filter(a=>!loanAccount(a)&&(z.axis63ReconcileArchived||!a.archived&&!a.closed||a.id===z.reconcileAccount)),account=eligible.find(a=>a.id===z.reconcileAccount)||eligible[0],r=z.reconcileResult;
 const result=r&&typeof r==='object'&&r.account===account?.id&&r.base===s?r:null;
 const compare=e=>{e.preventDefault();try{const x=Object.fromEntries(new FormData(e.currentTarget)),a=s.accounts.find(a=>a.id===x.account),date=x.asof,value=Number(x.statement);if(!a||!validPostingDate(date)||date>iso()||!String(x.statement).trim()||!Number.isFinite(value))throw Error('Enter a valid statement date and balance.');const actual=ledger(s,date).balances[a.id]||0;app.setState({reconcileResult:{base:s,account:a.id,date,value,actual,diff:money(value-actual)}});}catch(err){app.notify(err.message);}};
 const app=this;
 return $('div',{className:'stack'},axis63ReconciliationSummary(this,eligible),card('Statement reconciliation','Compare the signed balance of an entire stored account, including any lending subaccount.',
 account?$('form',{key:account.id,onSubmit:compare,onChange:()=>{if(z.reconcileResult)app.setState({reconcileResult:null});}},$('label',{className:'field'},$('span',null,'Account'),$('select',{name:'account',value:account.id,onChange:e=>app.setState({reconcileAccount:e.target.value,reconcileResult:null,autoStatementResult:null,autoStatementText:''})},eligible.map(a=>$('option',{key:a.id,value:a.id},a.name)))),v7Line('Statement identity',axis64StatementLabel(account)),v7Line('Last verified',account.reconciledOn?account.reconciledOn+' · '+usd(account.reconciledBalance):'Not recorded'),field('Statement date','asof',{type:'date',value:iso(),max:iso()}),field('Statement balance (signed USD)','statement',{type:'number',value:'',step:'.01',required:true}),$('button',{type:'submit',className:'btn secondary'},'Compare')):$('p',{className:'fine'},'No accounts available.'),
 result&&$('div',{className:'stack'},v7Line('Recorded balance',usd(result.actual)),v7Line('Statement balance',usd(result.value)),v7Line('Difference',usd(result.diff)),Math.abs(result.diff)<.005?button('Record verified balance',()=>{try{if(app.state.data!==result.base)throw Error('Ledger changed; compare again.');const next=v111Reconcile(s,account,result.date,result.value);app.structure({...s,accounts:s.accounts.map(a=>a.id===account.id?next:a)},'Statement balance reconciliation recorded.');app.setState({reconcileResult:null});}catch(err){app.notify(err.message)}},'primary',{disabled:z.busy}):$('div',{className:'stack'},$('p',{className:'negative'},'Balances differ. Review transactions before saving a verification.'),$('p',{className:'fine'},'Use transaction matching below to investigate the difference.'),button('Inspect account activity ›',()=>app.go('transactions',{...activityDefaults,activityAccount:account.id,activityFrom:'',activityTo:result.date,activityOwner:''}),'text'))),
 $('p',{className:'fine'},'A verification records the statement balance only; it does not create an adjustment.')),
 account&&axis77StatementTimeline(s,account),account&&axis15StatementPanel(this,account.id));
};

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
function axis77BudgetHistoryPanel(app,s,z){const rows=v7Cached(s,'budget-history-'+v6Owner(z),()=>axis77BudgetHistory(s,z));return fold('Historical budget comparison', $('p',{className:'fine'},'Last six completed months with recorded activity, compared against today’s monthly limits. Earlier budget settings are not reconstructed; months without recorded coverage are omitted.'),...rows.map(r=>v6Row(r.month,r.over+' categories over current limit',usd(r.tracked)+' / '+usd(r.limit),()=>app.setState({budgetPeriod:'month',selectedMonth:r.month}),'budget')),!rows.length&&$('p',{className:'fine'},'No completed months with applicable limits and recorded activity.'));}
function axis121BudgetLegacy(app,s,result,range){
 const items=categoryItems(s,result.rows,'expense',true),parents=result.budgets.filter(b=>legacyCombined[budgetKey(b.category)]),parentFor=g=>parents.find(b=>legacyCombined[budgetKey(b.category)]===categoryGroup(g.name,'expense')),row=(g,b,group=false)=>$('details',{key:(group?'group:':'category:')+g.name,className:'category-group-row'},$('summary',null,app.categoryLine(g,' / '+(b?usd(money(b.limit*result.multiplier)):'No limit set')),$('span',{className:'category-chevron'},'›')),$('div',{className:'category-children'},b&&b.limit>0&&progress(g.value,b.limit*result.multiplier,g.value>b.limit*result.multiplier?'#b65b5b':g.color),button('View transactions',()=>app.go('transactions',{...activityDefaults,...range,activityCategory:group?legacyCombined[budgetKey(b.category)]:g.name,activityGroupKind:group?'expense':'',activityBudgetNet:true}),'text'),button(b?'Edit monthly limit':'Set monthly limit',()=>app.open('budgets',b||{category:g.name}),'text'),b&&button('Remove limit',()=>app.remove('budgets',b),'text')));
 return $('div',{className:'category-list'},...parents.map(b=>{const g=legacyCombined[budgetKey(b.category)];return row({name:g,value:budgetSpending(breakdown(s,result.rows).spent,b.category),color:categoryColor(s,b.category)},b,true);}),...items.filter(g=>!parentFor(g)).map(g=>row(g,result.budgets.find(b=>budgetKey(b.category)===g.name))));
}
App.prototype.budget=function(){
 const s=this.state.data,z=this.state,period=['month','quarter','365','ytd'].includes(z.budgetPeriod)?z.budgetPeriod:'month';
 const b=axis121BudgetSummary(s,z,period,z.selectedMonth),range={activityFrom:b.from,activityTo:b.to,activityOwner:v6Owner(z)},groups=v82Hierarchy(s)?v82CategoryTotals(s,b.rows,'expense',true):categoryItems(s,b.rows,'expense',true),legacy=v82Hierarchy(s)?s.budgets.filter(x=>!b.budgets.includes(x)):[];
 return $('div',{className:'stack'},
 tabs181('Budget period',[['month','Month'],['quarter','Quarter'],['365','365 days'],['ytd','YTD']],period,k=>this.setState({budgetPeriod:k})),period==='ytd'&&sub('Year-to-date spending against the full annual budget.'),budgetView181(this,b),

 fold('Spending breakdown',hint18('Net spending / '+(period==='month'?'monthly':period==='quarter'?'quarterly':'12-month')+' limit'),
 v82Hierarchy(s)?axis51BudgetRing(this,s,groups,b,range):$('div',{className:'stack'},categoryRing(groups.map(g=>({...g,color:axis50Color(s,'expense',g.name)})),'expense'),axis121BudgetLegacy(this,s,b,range)),
 $('p',{className:'fine'},'Reimbursements reduce spending. All edits change the underlying monthly limit, not a separate annual budget.')),
 legacy.length>0&&fold('Legacy limits · review before replacing',...legacy.map(x=>$('div',{className:'cash-row'},$('span',null,x.category),$('b',null,usd(x.limit)),button('Remove',()=>this.remove('budgets',x),'text')))),
 axis77BudgetHistoryPanel(this,s,z),button('Manage categories & rules',()=>this.go('categoryTools'),'text'));
};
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
App.prototype.financialHealthDetails=function(){
 const s=this.state.data,z=this.state,h=v7Cached(s,'axis121-health-'+v6Owner(z),()=>axis121HealthSummary(s,z)),format=v=>v===null?'—':usd(v);
 return $('div',{className:'stack'},
 card('Cash available',v6Owner(z)||'All household accounts',$('div',{className:'big '+(h.available<0?'negative':'')},usd(h.available)),$('p',{className:'fine'},'Eligible cash and savings after card balances and overdrafts.'),
 v7Line('Cash & savings',usd(h.cash)),v7Line('Redeemable lending (recorded)',usd(h.lending.value)),v7Line('Potential total liquidity',usd(h.potentialLiquidity)),v7Line('Credit card debt',usd(h.cardDebt)),h.overdrafts>0&&v7Line('Overdrafts',usd(h.overdrafts)),h.otherDebt>0&&v7Line('Other debt (not deducted here)',usd(h.otherDebt)),
 $('div',{className:'axis100-liquidity'},$('small',null,'Available after lending withdrawal'),$('strong',{className:h.netLiquidity<0?'negative':''},usd(h.netLiquidity)),$('small',null,'Conditional on full recorded lending redemption')),
 h.lending.accounts.length>0&&fold('Lending account details',...h.lending.accounts.map(a=>$('div',{key:a.id,className:'v7-note'},v7Line(a.name,usd(a.value)),$('small',{className:a.stale?'warning':'fine'},a.observed?(a.stale?'Stale recorded valuation · ':'Recorded valuation · ')+a.observed:'No recorded valuation date'))),$('p',{className:'fine'},'USDC Lending is not insured cash. Redemption depends on availability and risks; recorded value is not a guaranteed withdrawal amount.')),
 $('p',{className:'fine'},'This estimate deducts card balances and overdrafts. It excludes other investments.'),
 fold('Cash account details',...h.cashAccounts.map(a=>v7Line(a.name,usd(a.value))),$('p',{className:'fine'},'Includes eligible bank, wallet and brokerage cash. Excludes lending, market holdings, CDs and restricted or inactive accounts. Adjust cash availability under Edit account identity.'))),
 card('Monthly cash flow',h.months.length?'Select a completed month':'Not enough completed history',
 monthlyCash22(this,h),
 h.months.length>0&&fold('Average over '+h.months.length+' completed '+(h.months.length===1?'month':'months'),v7Line('Income',format(h.avgIncome)),v7Line('Net expenses',format(h.avgExpense)),v7Line('Net savings',format(h.avgSavings)),v7Line('Savings rate',axis12FmtRate(h.savingsRate))),
 button('View income & spending reports',()=>this.go('analytics',{analyticsTab:'trends'}),'text')),
 null);
};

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
function report41(s,accounts,period,end,trading){
 const I=window.AxisInvestment,range=axis13Range(s,accounts,period,end),dates=I.boundaries(range.from,range.to),f=axis13Flows(s,accounts,range.from,range.to,trading),snapshots=investmentSnapshots341(s,accounts,dates,true),quality=snapshots.reduce((n,r)=>({positions:n.positions+r.coverage.positions,stale:n.stale+r.coverage.stale,missing:n.missing+r.coverage.missing,recent:n.recent+r.coverage.recent}),{positions:0,stale:0,missing:0,recent:0}),invalid=!!(quality.missing||f.counts.missingTransfer),result=I.analyse(snapshots,f.flows,{invalid});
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
function axis93PerformanceCard(app,r){
 const s=app.state.data,q=v7Cached(s,JSON.stringify(['return-bridge',r.accounts.some(a=>a.marketOnly),r.from,r.to,r.accounts.map(a=>a.id)]),()=>axis77InvestmentBridge(s,r)),income=v7Cached(s,JSON.stringify(['axis44-income',r.accounts.some(a=>a.marketOnly),r.accounts.map(a=>a.id),r.from,r.to]),()=>axis44Income(s,scope29(s,r.accounts),r.from,r.to)),m=axis93ReturnParts(r,q,income);
 if(m){
 const delta=groups29(s).filter(g=>g.v&&r.accounts.some(a=>a.id===g.a.id)).reduce((n,g)=>n+lending19(s,g.v,r.to).baseEarnings-lending19(s,g.v,r.snapshots[0].date).baseEarnings,0);
 if(delta&&!r.accounts.some(a=>a.marketOnly)){m.parts.find(([k])=>k==='Unrealized P/L change')[1]-=delta;m.parts.push(['Vault growth incl. redemptions',money(delta)])}
 }
 return growth181(app,r,q,m);
}

function axis13Performance(app,r){
 const z=app.state,limited=r.quality.stale>0||r.counts.staleTransfer>0,coverage=r.quality.positions?100*r.quality.recent/r.quality.positions:null;
 return $('div',{className:'stack'},
 axis93PerformanceCard(app,r),lazy18('Asset and income breakdown',()=>[axis60Attribution(app,r),axis44IncomePanel(app,r)]),
 card('Investment returns',r.invalid?'Missing required transfer or valuation data':limited?'Indicative estimates · incomplete price history':'Based on recorded account history',
 $('div',{className:'insight23'},pair('Time-weighted estimate',axis13Pct(r.twr)),pair('Money-weighted return',axis13Pct(r.periodMWR)),
  hint18(r.from+' → '+r.to+' · '+(limited?'Includes older prices.':'Selected period.')),
  r.fundedDays>0&&r.fundedDays<r.duration&&hint18('Return window · '+r.fundedFrom+' → '+r.fundedTo+' · '+r.fundedDays+' days'),
  fold('Return methods',hint18('Time-weighted return links monthly Modified Dietz estimates, weighting external flows by time invested. The first deposit and final full withdrawal bound the return window when opening or closing balances are zero. Money-weighted return uses dated XIRR over that window.'),
   r.fundedDays>=365&&v7Line('Annualized time-weighted',axis13Pct(r.annualTWR)),
   r.fundedDays>=365&&v7Line('Annualized money-weighted',axis13Pct(r.irr)),
   hint18('A dash means missing prices, insufficient invested capital or no unambiguous rate. Trading fees and investment earnings are already reflected in portfolio value.'))),
 v7Line('Recent valuation coverage',coverage===null?'No holdings':coverage.toFixed(1)+'% of position observations'),v7Line('Stale / missing observations',r.quality.stale+' / '+r.quality.missing),
 ...r.warnings.map(w=>$('p',{className:'fine',key:w},w)),limited&&$('p',{className:'fine'},'Some prices are carried forward more than 7 days. Returns and dollar gains may differ from actual market performance.'),button('Review saved prices',()=>app.go('valuations',{valuationSymbol:'',valuationCoverage:'scoped',valuationCoverageAccount:z.intelAccount||''}),'text')),
 fold('Monthly return details',...r.periods.slice().reverse().map(p=>$('div',{className:'v7-note',key:p.to},$('b',null,p.from+' → '+p.to),v7Line('Net flows',v6Sign(p.flow)),v7Line('Gain / loss',r.invalid?'—':v6Sign(p.gain)),v7Line('Estimated return',r.invalid?'—':axis13Pct(p.return))))),
 button('Download investment performance (CSV)',()=>downloadReport(['From','To','Opening','Closing','Net external flows','Gain','Estimated return %'],r.periods.map(p=>[p.from,p.to,p.opening,p.closing,p.flow,r.invalid?'':p.gain,r.invalid||p.return===null?'':p.return*100]),'axis-investment-performance'),'text'));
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
function axis79ScopeUpdate(account){return {perfAccount:account,intelAccount:account,incomePick182:'',preview181:false,axis60Contribution:0,perfSelected:'',axis57Holding:'',intelAllocationDate:'',intelAllocationSelected:''};}
// Keep saved routes and deep links compatible with earlier releases.
function investmentView35(z){
 const tab=axis79Tab(z.intelTab);
 const sub=['risk','performance'].includes(z.intelTab)?z.intelTab:['risk','income','rebalance'].includes(z.intelAnalysisTab)?z.intelAnalysisTab:'performance';
 return {sub,section:tab!=='analysis'?'portfolio':['risk','rebalance'].includes(sub)?'strategy':'performance'};
}
function axis79Tab(raw){return !raw||raw==='allocation'||raw==='portfolio'?'portfolio':['performance','risk','analysis'].includes(raw)?'analysis':'accounts';}
App.prototype.investments=function(forced){return workspace41(this,forced)};
















App.prototype.portfolioTools=function(){return this.investments('portfolio');};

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
 const settlement=planningMap34(s),ids=new Set(axis14Scope(s,z).map(a=>a.id)),accounts=new Map(s.accounts.map(a=>[a.id,a])),rows=[],loans=loanIds(s);
 for(const raw of s.transactions){const t=settlement.has(raw.account)?{...raw,account:settlement.get(raw.account)}:raw;if(t.date>asOf||!ids.has(t.account))continue;
  if(t.type==='transfer'&&accounts.get(t.to)?.type==='Credit card'&&!accounts.get(t.to)?.closed){rows.push({date:t.date,name:'Payment · '+accounts.get(t.to).name,kind:'transfer',account:t.account,to:t.to,amount:t.amount});continue;}
  if(!['income','expense'].includes(t.type))continue;const c=v90Hierarchy(s)?v90Activity(s,t,loans):null;
  if(c?(c.excluded||c.type!==(t.type==='income'?'Income':'Expense')||c.category==='Investments'):t.type==='income'&&(isRecovery(catName(s,t))||nonOperating.has(catName(s,t))||reviewed(t)))continue;
  const name=(t.note||'').trim();if(!name||name.length>100)continue;
  rows.push({date:t.date,name,kind:t.type,account:t.account,amount:t.amount});
 }
 const saved=planningSchedules34(s),key=r=>JSON.stringify([r.kind,r.account,r.to||'',r.name.toLowerCase().replace(/\s+/g,' ').trim()]);
 return window.AxisCashFlow.candidates(rows,asOf).filter(r=>!saved.some(a=>key(a)===key(r)));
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
function axis14ScheduleForm(app,projection){
 const s=app.state.data,z=app.state,d=z.cashflowDraft;if(!d)return null;
 const accounts=s.accounts.filter(a=>!a.archived&&!a.closed),cash=axis14Scope(s,z),kind=z.cashflowDraftKind||d.kind||'expense',existing=(s.cashFlowSchedules||[]).find(r=>r.id===d.id),opts=as=>as.map(a=>({value:a.id,label:a.name})),source=kind==='transfer'?accounts:cash.slice();
 // Preserve a legacy parent ID when editing an existing mapped cash schedule.
 if(kind!=='transfer'&&existing&&cash.some(a=>a.brokerage34===existing.account&&a.id!==existing.account)){
  const parent=accounts.find(a=>a.id===existing.account);
  if(parent)source.push({...parent,name:parent.name+' (original posting)'});
 }
 const missing=existing&&!source.some(a=>a.id===d.account);
 const submit=async e=>{e.preventDefault();if(app.saving)return;try{
  const f=Object.fromEntries(new FormData(e.currentTarget)),current=app.state.data,known=current.accounts.filter(a=>!a.archived&&!a.closed),record={id:existing?.id||crypto.randomUUID(),name:String(f.name||'').trim(),kind,account:String(f.account||''),amount:Number(f.amount),frequency:String(f.frequency),start:String(f.start),paused:existing?.paused||false,...(f.end?{end:String(f.end)}:{}),...(kind==='transfer'?{to:String(f.to||'')}:{}),...(existing?.skip?{skip:existing.skip}:{})};
  if(!known.some(a=>a.id===record.account)||kind==='transfer'&&!known.some(a=>a.id===record.to))throw Error('Select existing active accounts.');
  if(kind!=='transfer'&&!planningAccounts34(current).some(a=>a.id===record.account||a.brokerage34===record.account&&existing?.account===record.account))throw Error('Select an accessible cash account.');
  if(!existing&&record.start<=iso())throw Error('The first scheduled date must be tomorrow or later.');
  const rows=current.cashFlowSchedules||[];if(d.id&&(!existing||!rows.includes(existing)))throw Error('Schedule changed. Reopen it.');
  const next=existing?rows.map(r=>r.id===record.id?record:r):[...rows,record];window.AxisCashFlow.validate(next);
  await app.save({...current,cashFlowSchedules:next});app.setState({cashflowDraft:null,cashflowDraftKind:''});app.notify('Schedule saved. No actual transaction was created.');
 }catch(err){app.notify(err.message);}};
 return card(existing?'Edit planned movement':'New planned movement','Future estimate only',
 $('form',{key:z.cashflowDraftKey||'draft',className:'stack',onSubmit:submit,ref:el=>{if(el&&!el.dataset.shown){el.dataset.shown='1';requestAnimationFrame(()=>{if(el.isConnected)el.scrollIntoView({block:'center'})})}}},
 field('Description','name',{value:d.name||'',maxLength:100}),
 $('label',{className:'field'},$('span',null,'Movement'),$('select',{value:kind,onChange:e=>app.setState({cashflowDraftKind:e.target.value})},$('option',{value:'income'},'Income'),$('option',{value:'expense'},'Cash expense'),$('option',{value:'transfer'},'Transfer / credit card payment'))),
 field(kind==='income'?'Receiving account':'Paying / source account','account',{value:missing?'':source.some(a=>a.id===d.account)?d.account:source[0]?.id,options:missing?[{value:'',label:'Choose a replacement account'},...opts(source)]:opts(source)}),
 kind==='transfer'&&field('Destination account','to',{value:d.to||'',options:[{value:'',label:'Select destination'},...opts(accounts)]}),
 field('Amount (USD)','amount',{type:'number',min:.01,step:'.01',value:d.amount||''}),
 field('Frequency','frequency',{value:d.frequency||'monthly',options:[{value:'once',label:'One time'},{value:'weekly',label:'Weekly'},{value:'biweekly',label:'Every two weeks'},{value:'monthly',label:'Monthly'},{value:'yearly',label:'Yearly'}]}),
 field('First scheduled date','start',{type:'date',value:d.start||projection.from}),
 field('End date (optional)','end',{type:'date',value:d.end||'',required:false}),
 $('p',{className:'fine'},'Credit card purchases are not cash outflows until paid. Use a transfer to the card for planned payments; do not schedule both the charge and payment as cash expenses. Monthly dates clamp to the last day of shorter months.'),
 $('div',{className:'page-actions'},$('button',{type:'submit',className:'btn primary',disabled:z.busy},'Save schedule'),button('Cancel',()=>app.setState({cashflowDraft:null,cashflowDraftKind:''}),'text'))));
}
function scheduleList26(rows,from,account){
 const C=window.AxisCashFlow,to=C.shift(from,366);
 return rows.filter(x=>!account||x.account===account||x.to===account).map(r=>{
  const next=r.paused?'':C.expand(r,from,to)[0]?.date||'';
  const done=r.end&&r.end<from||r.frequency==='once'&&(r.start<from||r.skip?.includes(r.start));
  const status=r.paused?'Paused':next?'Next '+next:done?'Schedule ended':'No payment in the next year';
  return {r,next,status,rank:r.paused?2:next?0:done?3:1}
 }).sort((a,b)=>a.rank-b.rank||a.next.localeCompare(b.next)||a.r.name.localeCompare(b.r.name));
}
function axis14CashFlow(app){
 const s=app.state.data,z=app.state,C=window.AxisCashFlow,p=axis14Projection(s,z);
 const stored=new Map((s.cashFlowSchedules||[]).map(r=>[r.id,r]));
 const names=new Map(s.accounts.map(a=>[a.id,a.name])),invalid=new Set(p.invalid.map(r=>r.id));
 const draft=(r={})=>{
  const original=stored.get(r.id)||r;
  app.setState({cashflowDraft:{start:p.from,frequency:'monthly',kind:'expense',...original},cashflowDraftKind:original.kind||'expense',cashflowDraftKey:String(Date.now())+Math.random()});
 };
 const update=async (id,fn,notice)=>{if(app.saving)return;try{const current=app.state.data,list=current.cashFlowSchedules||[];if(!list.some(r=>r.id===id))throw Error('Schedule changed.');const next=list.flatMap(r=>r.id===id?fn(r):[r]);C.validate(next);await app.save({...current,cashFlowSchedules:next});app.notify(notice);}catch(e){app.notify(e.message);}};
 const recent=overdue27(s,z,iso()).filter(x=>!p.account||x.account===p.account);
 const pending=recent.filter(x=>x.status!=='candidate'),possible=recent.filter(x=>x.status==='candidate');
 const plans=scheduleList26(p.schedules,p.from,p.account).map(x=>pending.some(e=>e.id===x.r.id)?{...x,status:'Payment unresolved'+(x.next?' · Next '+x.next:'')}:x);
 const candidates=v7Cached(s,'axis14-candidates-'+v6Owner(z),()=>axis14Candidates(s,z));
 const title=r=>r.kind==='transfer'?(names.get(r.account)||'Missing account')+' → '+(names.get(r.to)||'Missing account'):names.get(r.account)||'Missing account';
 const skip=e=>{if(confirm('Skip '+e.name+' on '+e.date+' only? Recorded transactions stay unchanged.'))update(e.id,r=>[{...r,skip:[...new Set([...(r.skip||[]),e.date])]}],'Planned occurrence skipped.');};
 if(z.flow181==='scenario'&&p.eligible.length)return deck(cashTabs181(app),flow181(app,p));return $('div',{className:'stack'},p.eligible.length>0&&cashTabs181(app),
 pending.length>0&&card('Payments to check','Past 30 days · reserved in household spending. Future projections below start tomorrow.',
 ...pending.map(e=>$('div',{key:axis120ScheduleKey(e)},pair(e.name+' · '+e.date,usd(e.amount)),sub(e.status==='different'?'Same amount, different description. Check the payment before skipping this occurrence.':e.status==='ambiguous'?'Several possible matches':'No matching payment found'),
 e.transactionId&&button('Check recorded payment',()=>{const item=s.transactions.find(t=>t.id===e.transactionId);if(item)app.setState({modal:{kind:'transactionDetail',item}})},'text'),
 button('Review activity',()=>app.go('transactions',{...activityDefaults,activityAccount:e.account,activityView:'list',activityYear:e.date.slice(0,4),activityMonth:e.date.slice(5,7)}),'text'),
 button('Skip this occurrence',()=>skip(e),'text')))),
 possible.length>0&&fold('Matching payments · '+possible.length,sub('A single matching posting already affects cash. Check each match in the checklist.'),...possible.map(e=>pair(e.date+' · '+e.name,usd(e.amount))),button('Check matches',()=>app.go('review',{autoTab:'center'}),'secondary')),
 card('Cash flow forecast',p.from+' → '+p.to,
 $('div',{className:'segmented'},...[30,60,90].map(n=>button(n+' days',()=>app.setState({cashflowHorizon:n,date18:''}),p.horizon===n?'selected':'text',{'aria-pressed':p.horizon===n}))),
 $('label',{className:'field'},$('span',null,'Cash account'),$('select',{value:p.account,onChange:e=>app.setState({cashflowAccount:e.target.value})},$('option',{value:''},'All accessible cash accounts'),...p.eligible.map(a=>$('option',{key:a.id,value:a.id},a.name)))),
 !p.eligible.length&&$('p',{className:'fine'},'No eligible active cash accounts in this owner scope.'),
 $('div',{className:'metrics'},metric('CURRENT CASH',usd(p.start),'Recorded through today'),metric('PROJECTED CASH',usd(p.end),'End of selected period',p.end<0?'negative':'positive')),
 v7Line('Expected inflows',v6Sign(p.inflow)),v7Line('Expected outflows',v6Sign(-p.outflow)),v7Line('Lowest projected cash',usd(p.low)+' · '+p.lowDate),
 p.firstShortfall&&$('p',{className:'negative',role:'alert'},'Projected cash shortfall: '+p.firstShortfall),!p.account&&p.accountShortfalls.length>0&&$('div',{'data-action':'shortfalls32'},fold('Individual account shortfalls · '+p.accountShortfalls.length,$('p',{className:'fine'},'A positive combined balance can hide an individual account shortfall. Confirm scheduled payments and transfers.'),...p.accountShortfalls.map(x=>v6Row(names.get(x.account)||x.account,x.firstShortfall,usd(x.low),()=>app.setState({cashflowAccount:x.account}))))),
 p.eligible.length>0&&axis91ForecastPanel(app,p),
 $('p',{className:'fine'},'Scenario, not a bank balance forecast: starts with recorded cash after today, includes only confirmed schedules from tomorrow, and excludes unscheduled spending, interest and market changes. Internal cash transfers net to zero for the combined scope. Credit card balances are not deducted upfront; schedule payments on their due dates.'),
 p.invalid.length>0&&$('p',{className:'negative'},p.invalid.length+' schedule(s) use unavailable or restricted accounts. Review them in Manage schedules.')),
 axis15Calendar(app,p,draft,title,skip),axis14ScheduleForm(app,p),
 $('div',{'data-action':'schedules32'},fold('Manage schedules · '+plans.length,...plans.map(({r,next,status})=>$('div',{className:'v7-note',key:r.id},v7Line(r.name,usd(r.amount)), $('small',null,title(r)+' · '+r.frequency+' · '+status),invalid.has(r.id)&&$('p',{className:'negative'},'Account unavailable or restricted. Excluded from the forecast.'),
 $('div',{className:'page-actions'},button('Edit',()=>draft(r),'text'),next&&r.frequency!=='once'&&button('Skip next',()=>skip({...r,date:next}),'text'),button(r.paused?'Resume':'Pause',()=>update(r.id,x=>[{...x,paused:!x.paused}],'Schedule status updated.'),'text'),button('Delete',()=>{if(confirm('Delete this planned schedule? Actual transactions will not be affected.'))update(r.id,()=>[],'Schedule deleted.');},'danger text')))),!plans.length&&$('p',{className:'fine'},'No saved schedules for this selection.'))),
 fold('Recurring expense candidates & income · '+candidates.length,$('p',{className:'fine'},'Suggestions from repeated descriptions or card payments in the last six months. Amounts and dates are estimates, not verified due dates. Nothing is scheduled until you review and save.'),
 ...candidates.map(r=>$('div',{className:'v7-note',key:JSON.stringify([r.name,r.account,r.to,r.kind])},v7Line(r.name,usd(r.amount)), $('small',null,title(r)+' · '+r.frequency+' · '+r.count+' observations · suggested '+r.start),button('Review & schedule',()=>draft(r),'secondary'))),!candidates.length&&$('p',{className:'fine'},'No new candidates found. You can add schedules manually.')),
 $('div',{className:'page-actions'},button('Open budget',()=>app.go('budget'),'text'),button('Open financial health',()=>app.go('health'),'text')));
}

App.prototype.plan=function(){
 const tab=['projection','simulator'].includes(this.state.planTab)?'projection':'goals';
 const tabs=tabs181('Planning section',[['goals','Savings goals'],['projection','Independence']],tab,k=>this.setState({planTab:k,cashflowDraft:null}));
 return $('div',{className:'stack'},tabs,tab==='projection'?axis24Panel(this):axis43GoalPanel(this));
};
App.prototype.cashflow=function(){return axis14CashFlow(this);};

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

function axis15Calendar(app,p,draft,title,skip){
 const s=app.state.data,z=app.state,A=window.AxisAutomation,C=window.AxisCashFlow,today=iso(),monthKey=/^\d{4}-(0[1-9]|1[0-2])$/.test(z.cashflowCalendarMonth||'')&&z.cashflowCalendarMonth>='1900-01'&&z.cashflowCalendarMonth<='2200-12'?z.cashflowCalendarMonth:today.slice(0,7),cal=A.calendar(monthKey),scope=p.eligible.filter(a=>!p.account||a.id===p.account).map(a=>a.id),known=s.accounts.filter(a=>!a.archived&&!a.closed).map(a=>a.id),events=C.forecast(p.schedules,{},cal.first,cal.last,scope,known).events,byDate=new Map();
 for(const e of events){if(!byDate.has(e.date))byDate.set(e.date,[]);byDate.get(e.date).push(e);}
 const selected=cal.cells.some(c=>c.inMonth&&c.date===z.cashflowCalendarDay)?z.cashflowCalendarDay:today.slice(0,7)===monthKey?today:cal.first;
 const pick=d=>app.setState({cashflowCalendarDay:d,cashflowCalendarMonth:d.slice(0,7)}),move=n=>{const d=new Date(cal.first+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);const m=d.toISOString().slice(0,7);if(m>='1900-01'&&m<='2200-12')app.setState({cashflowCalendarMonth:m,cashflowCalendarDay:''});};
 const eventRow=e=>$('div',{className:'v7-note',key:e.id+e.date},v7Line(e.name,e.delta===0?usd(e.amount)+' · internal':v6Sign(e.delta)),$('small',null,title(e)+' · '+(e.frequency==='once'?'One time':e.frequency)+' · '+(e.date<=today?'Scheduled date, not verified':'Planned')),$('div',{className:'page-actions'},button('Edit schedule',()=>draft(e),'text'),e.date>today&&button('Skip occurrence',()=>skip(e),'text')));
 const posts=p.account?new Set(p.eligible.filter(a=>a.id===p.account).flatMap(a=>[a.id,a.brokerage34].filter(Boolean))):null;
 const recorded=axis44Income(s,axis13Scope(s,z),cal.first,cal.last<today?cal.last:today).rows.filter(e=>['dividend','staking','lending'].includes(e.kind)&&(!posts||posts.has(s.transactions.find(t=>t.id===e.id)?.account))),dayEvents=byDate.get(selected)||[],dayIncome=recorded.filter(e=>e.date===selected),upcoming=events.filter(e=>e.date>today);
 const days=new Map(),earned=new Set(recorded.map(e=>e.date));
 for(const c of cal.cells)if(c.inMonth){
  const list=byDate.get(c.date)||[];
  days.set(c.date,{date:c.date,count:list.length,net:money(list.reduce((n,e)=>n+e.delta,0)),earned:earned.has(c.date)});
 }
 const jump=m=>app.setState({cashflowCalendarMonth:m,cashflowCalendarDay:''});
 return $('section',{className:'card axis83-calendar-card month22',...monthGesture22(move)},
 $('h2',null,'Financial calendar'),$('small',{className:'fine'},p.account?(p.eligible.find(a=>a.id===p.account)?.name||'Selected account'):'Selected owner · accessible cash accounts'),
 calendar22(app,{...cal,monthKey,asOf:today,days},selected,pick,jump,move,true),
 pair(fmt181(selected)+' · Planned net',v6Sign(days.get(selected).net),color181(days.get(selected).net)),
 fold('Daily & monthly details',v7Line('Scheduled on selected day',String(dayEvents.length)),v7Line('Month inflows',usd(events.reduce((n,e)=>n+Math.max(e.delta,0),0))),v7Line('Month outflows',usd(events.reduce((n,e)=>n+Math.max(-e.delta,0),0))),v7Line('Planned net',v6Sign(events.reduce((n,e)=>n+e.delta,0))),sub('Green and red show net inflows and outflows. Gray marks zero net activity. Larger dots mean larger amounts. Gold marks recorded investment income.')),
 $('div',{className:'page-actions schedule22'},button('+ One-time event',()=>draft({start:selected>today?selected:p.from,frequency:'once',account:p.account||p.eligible[0]?.id||''}),'secondary',{disabled:selected<today}),button('+ Recurring',()=>draft({start:selected>today?selected:p.from,frequency:'monthly',account:p.account||p.eligible[0]?.id||''}),'text',{disabled:selected<today})),
 ...dayEvents.map(eventRow),...dayIncome.map(e=>$('div',{className:'v7-note',key:e.id},v7Line(({dividend:'Dividend',staking:'Staking',lending:'Lending'}[e.kind])+' · recorded',usd(e.amount)))),!dayEvents.length&&$('p',{className:'fine'},'No scheduled movements on this date.'),
 fold('Upcoming this month · '+upcoming.length,...upcoming.map(eventRow),!upcoming.length&&$('p',{className:'fine'},'No upcoming confirmed movements this month.')),
 $('p',{className:'fine'},'Calendar dates are planned, not proof of payment. New schedules start tomorrow or later; select a future day to choose its date. Forecast includes only future confirmed schedules.'));
}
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
function axis15Duplicates(s,z){
 const rows=v6Rows(s,z).filter(t=>t.date<=iso()&&['income','expense','transfer'].includes(t.type)&&!t.linkedEventId&&!t.earningsSourceAccount).map(t=>({id:t.id,account:t.account,to:t.to,kind:t.type,date:t.date,received:t.type==='transfer'?receiptDate(t):'',name:v89Description(t),amount:t.amount}));
 return window.AxisAutomation.duplicates(rows);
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
function axis15StatementPanel(app,sharedAccount=null){
 const s=app.state.data,z=app.state,A=window.AxisAutomation,accounts=s.accounts.filter(a=>v6OwnerMatch(a,z)&&['Cash','Checking','Savings','HYSA','Digital wallet','Credit card','CD'].includes(a.type)),account=sharedAccount!==null?(accounts.some(a=>a.id===sharedAccount)?sharedAccount:''):(accounts.some(a=>a.id===z.autoStatementAccount)?z.autoStatementAccount:accounts[0]?.id||''),result=z.autoStatementResult?.base===s&&z.autoStatementResult.account===account?z.autoStatementResult.result:null;
 if(sharedAccount!==null&&!account)return card('Match statement transactions','CSV matching is available for cash and credit accounts. Use statement balance verification for other accounts.');
 const run=(input=z.autoStatementText)=>{try{if(!account)throw Error('Select a statement account.');const rows=A.parseStatement(input||'',iso()),r=A.match(rows,axis15StatementLedger(s,account),3);app.setState({autoStatementResult:{base:s,account,result:r}});}catch(e){app.notify(e.message);}};
 const read=async e=>{try{const f=e.target.files?.[0];if(!f)return;e.target.value='';if(f.size>2000000)throw Error('Statement file exceeds 2 MB.');const input=await f.text();if(app.state.data!==s||app.state.reconcileAccount!==z.reconcileAccount||app.state.autoStatementAccount!==z.autoStatementAccount||app.state.autoStatementText!==z.autoStatementText)return;app.setState({autoStatementText:input,autoStatementResult:null});run(input);}catch(err){app.notify(err.message);}};
 const group=(label,items)=>items.length>0&&fold(label+' · '+items.length,...items.slice(0,100).map(x=>$('div',{className:'v7-note',key:x.row.id},v7Line(x.row.date+' · '+x.row.name,v6Sign(x.row.amount)),...x.matches.slice(0,5).map(t=>v6Row(t.date+' · '+t.name,x.status==='ambiguous'&&t.id===x.exactId?'Same date and description · check competing entries':t.date===x.row.date?'Same posting date':Math.abs(days21(t.date,x.row.date))+(Math.abs(days21(t.date,x.row.date))===1?' day apart':' days apart'),v6Sign(t.amount),()=>app.open('transactions',axis140FindTransaction(s,t.id)))),x.matches.length>5&&$('small',null,(x.matches.length-5)+' more candidates'))),items.length>100&&$('p',{className:'fine'},'First 100 shown; download the complete review.'));
 return $('div',{className:'stack'},card('Match statement transactions','Local CSV matching and explicitly approved import.',
 sharedAccount===null&&$('label',{className:'field'},$('span',null,'Account'),$('select',{value:account,onChange:e=>app.setState({autoStatementAccount:e.target.value,autoStatementResult:null,autoStatementText:''})},...accounts.map(a=>$('option',{key:a.id,value:a.id},a.name)))),sharedAccount===null&&account&&v7Line('Statement identity',axis64StatementLabel(accounts.find(a=>a.id===account))),
 $('p',{className:'fine'},'Use date,description,amount columns. Dates YYYY-MM-DD; signed USD: money in / card payments positive, purchases / withdrawals negative. Only cash income, expenses and transfer legs are matched; securities trades are excluded.'),
 button('Download CSV template',()=>downloadReport(['date','description','amount'],[[iso(),'Example charge',-10]],'axis-statement-template'),'text'),
 $('label',{className:'field'},$('span',null,'Select CSV'),$('input',{type:'file',accept:'.csv,text/csv',onChange:read})),
 $('label',{className:'field'},$('span',null,'Or paste CSV'),$('textarea',{rows:4,value:z.autoStatementText||'',placeholder:'date,description,amount',onChange:e=>app.setState({autoStatementText:e.target.value,autoStatementResult:null})})),
 $('div',{className:'page-actions'},button('Find matches',()=>run(),'primary',{disabled:!account||!z.autoStatementText}),button('Clear',()=>app.setState({autoStatementText:'',autoStatementResult:null}),'text'))),
 result&&card('Statement match review',result.first+' → '+result.last+' · Same signed amount within 3 days',
 ...statementReview21(result,group,z.reconcileResult?.base===s&&z.reconcileResult.account===account?z.reconcileResult:null),
 result.unmatchedLedger.length>0&&fold('Ledger entries without statement candidate · '+result.unmatchedLedger.length,...result.unmatchedLedger.slice(0,100).map(t=>v6Row(t.date+' · '+t.name,'Recorded ledger movement',v6Sign(t.amount),()=>app.open('transactions',axis140FindTransaction(s,t.id))))),
 $('p',{className:'fine'},'Candidates are not verified matches. A partial statement can omit valid ledger entries. Review before making any corrections.'),
 button('Download review (CSV)',()=>downloadReport(['Source','Date','Description','Signed amount','Status','Candidate ledger IDs'],[...result.rows.map(x=>['Statement',x.row.date,x.row.name,x.row.amount,x.exact?'Exact candidate':x.status,x.matches.map(t=>t.id).join('; ')]),...result.unmatchedLedger.map(t=>['Ledger',t.date,t.name,t.amount,'No statement candidate',t.id])],'axis-statement-review'),'text')),result&&$(Axis120StatementImport,{key:account+'|'+result.rows.map(x=>x.row.id+':'+x.row.date+':'+x.row.amount+':'+x.row.name).join('|'),app,s,account,result}));
}
function axis78ReimbursementRows(s){if(!v90Hierarchy(s))return [];const owners=new Map(s.accounts.map(a=>[a.id,accountOwner(a)])),metadata=v82MetaIndex(s),out=[];for(const t of s.transactions){if(!['income','expense'].includes(t.type))continue;const c=v90Activity(s,t),m=metadata.get(t.id),owner=owners.get(t.account);if(c.category==='Reimbursements'&&m?.linked_purchase_id){out.push({id:t.id,kind:'reimbursement',direction:t.type,date:t.date,amount:t.amount,owner,category:c.subcategory,subcategory:m?.reimbursed_expense_subcategory||'',link:m.linked_purchase_id});continue;}if(c.excluded||!owner||owner==='Unassigned')continue;if(c.type==='Expense'&&t.type==='expense'&&v90Valid(s,c))out.push({id:t.id,kind:'expense',date:t.date,amount:t.amount,owner,category:c.category,subcategory:c.subcategory});else if(c.category==='Reimbursements'&&v90Valid(s,c))out.push({id:t.id,kind:'reimbursement',direction:t.type,date:t.date,amount:t.amount,owner,category:c.subcategory,subcategory:m?.reimbursed_expense_subcategory||'',link:m?.linked_purchase_id||''});}return out;}
function axis78LinkReimbursement(s,reimbursementId,purchaseId,asOf=iso()){const row=window.AxisActivityAudit.matches(axis78ReimbursementRows(s),asOf).find(r=>r.id===reimbursementId);if(!row?.candidates.some(p=>p.id===purchaseId))throw Error('Reimbursement suggestion is no longer applicable. Review again.');const t=s.transactions.find(t=>t.id===reimbursementId),a=v90Activity(s,t);const next=v107RecordOptions(s,t,a,{linked_purchase_id:purchaseId});validate(next);return next;}
function axis78ReimbursementPanel(app){const s=app.state.data,items=v7Cached(s,'axis78-reimbursements',()=>window.AxisActivityAudit.matches(axis78ReimbursementRows(s),iso())),tx=new Map(s.transactions.map(t=>[t.id,t])),names=new Map(s.accounts.map(a=>[a.id,a.name])),matched=items.filter(r=>r.candidates.length);return card('Reimbursement matching',matched.length+' unlinked reimbursements with possible expenses', $('p',{className:'fine'},'Same recorded owner and expense category, matching expense detail when present, within 180 days. Partial reimbursements are supported; existing linked reimbursements reduce the available amount. Suggestions are not proof of a match.'),...matched.slice(0,25).map(r=>{const t=tx.get(r.id);return fold(t.date+' · '+(t.note||t.category)+' · '+usd(t.amount),...r.candidates.slice(0,10).map(p=>{const original=tx.get(p.id);return $('div',{className:'v7-note',key:p.id},v7Line(original.note||original.category,usd(p.amount)),$('small',null,p.date+' · '+(names.get(original.account)||'Account')+' · '+(p.exact?'Exact remaining amount':'Partial reimbursement')+' · '+usd(p.remaining)+' available'),button('Inspect expense',()=>app.setState({modal:{kind:'transactionDetail',item:original}}),'text'),button('Link this expense',async()=>{if(app.saving||app.state.data!==s)return app.notify('Records changed. Review again.');if(!confirm('Link this reimbursement to the selected expense? No transaction amount, date or account changes.'))return;try{await app.structure(axis78LinkReimbursement(s,r.id,p.id),'Reimbursement linked. Undo available.');}catch(e){app.notify(e.message);}},'secondary',{disabled:app.state.busy}));}),r.candidates.length>10&&$('p',{className:'fine'},'First 10 candidates shown; use transaction editing for others.'),button('Review reimbursement',()=>app.open('transactions',t),'text'));}),matched.length>25&&$('p',{className:'fine'},'First 25 reimbursements shown.'),!matched.length&&$('p',{className:'fine'},'No eligible matches found. You can still link manually.'),v7Line('Unlinked reimbursements without candidates',String(items.length-matched.length)));}
function axis15SuggestionsPanel(app){
 const s=app.state.data,z=app.state,items=v7Cached(s,'axis15-suggestions-'+v6Owner(z),()=>axis15Suggestions(s,z)),duplicates=v7Cached(s,'axis15-duplicates-'+v6Owner(z),()=>axis15Duplicates(s,z)),tx=new Map(s.transactions.map(t=>[t.id,t])),names=new Map(s.accounts.map(a=>[a.id,a.name]));
 return $('div',{className:'stack'},axis120ReimbursementPanel(app),axis78ReimbursementPanel(app),axis95TransferReview(app),card('Classification suggestions',items.length+' unresolved ordinary activities with consistent history',
 $('p',{className:'fine'},'Uses at least three earlier classified records with the same account, direction and normalized description. All must agree. Valid existing classifications, reimbursements, investments, loans and linked events are not changed.'),
 ...items.slice(0,100).map(x=>{const t=tx.get(x.id);return $('div',{className:'v7-note',key:x.id},v7Line(v89Description(t),v6Sign(t.type==='expense'?-t.amount:t.amount)),$('small',null,t.date+' · '+names.get(t.account)),$('p',null,x.classification.category+' / '+x.classification.subcategory+' · '+x.count+' prior records'),$('div',{className:'page-actions'},button('Review transaction',()=>app.open('transactions',t),'text'),button('Apply suggestion',async()=>{if(app.saving||!confirm('Apply this classification only? Amount, date and account stay unchanged.'))return;try{const current=app.state.data,next=axis15Apply(current,app.state,x);await app.structure(next,'Classification suggestion applied.');}catch(e){app.notify(e.message);}},'secondary')));}),
 !items.length&&$('p',{className:'fine'},'No unresolved activities with a consistent suggestion.'),
 items.length>100&&$('p',{className:'fine'},'First 100 suggestions shown.')),
 card('Possible duplicates',duplicates.length+' same-day groups',
 $('p',{className:'fine'},'Same account, direction, amount, description and posting date; identical legitimate purchases are possible. Nothing is deleted automatically.'),
 ...duplicates.slice(0,100).map(g=>fold(g[0].date+' · '+g[0].name+' · '+usd(g[0].amount)+' × '+g.length,...g.map(r=>v6Row(names.get(r.account)||r.account,r.id,usd(r.amount),()=>app.open('transactions',tx.get(r.id)))))),
 !duplicates.length&&$('p',{className:'fine'},'No same-day duplicate candidates.'),
 button('Download duplicate review (CSV)',()=>downloadReport(['Group','ID','Date','Account','Description','Amount'],duplicates.flatMap((g,i)=>g.map(t=>[i+1,t.id,t.date,names.get(t.account),t.name,t.amount])),'axis-duplicate-review'),'text')));
}
function axis15Alerts(app){
 const s=app.state.data,z=app.state,b=axis121BudgetSummary(s,z,'month',iso().slice(0,7)),p=axis14Projection(s,{...z,cashflowAccount:'',cashflowHorizon:30}),due=p.events.filter(e=>e.date<=dayShift(iso(),7)),limits=b.limits.filter(x=>x.limit>0&&budgetStatus34(x)!=='ok'),ids=new Set(portfolioAccounts(s).filter(a=>v6OwnerMatch(a,z)).map(a=>a.id)),holdings=lendingView(s,ledger(s,iso())).holdings.filter(h=>ids.has(h.account)),prices=F7.priceCoverage(s.transactions,holdings,iso(),axis20Ordered(s),t=>observation34(s,t)),changes=window.AxisAutomation.priceChanges(axis15ReviewRows(s,z).filter(r=>r.trusted&&r.kind==='expense'&&['Subscriptions','Software','Insurance','Internet & Phone','Utilities','Vehicle Insurance'].includes(r.classification.subcategory)),iso());
 return $('div',{className:'stack'},card('Financial alerts','Calculated when this screen is opened; no background notifications.',
 p.firstShortfall&&v6Row('Projected cash shortfall',p.firstShortfall,usd(p.low),()=>app.go('plan',{planTab:'cashflow'}),'plan'),
 ...limits.map(x=>v6Row(x.category,x.spent>x.limit?'Monthly limit exceeded':'At least 90% of monthly limit',usd(x.spent)+' / '+usd(x.limit),()=>app.go('budget',{v6BudgetTab:'month',budgetPeriod:'month',selectedMonth:month()}),'budget')),
 (prices.staleCount||prices.missing)>0&&v6Row('Valuation coverage',prices.staleCount+' stale · '+prices.missing+' missing','',()=>app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:''}),'investments'),
 p.invalid.length>0&&v6Row('Schedules need review',p.invalid.length+' unavailable account references','',()=>app.go('plan',{planTab:'cashflow'}),'plan'),
 !p.firstShortfall&&!limits.length&&!prices.staleCount&&!prices.missing&&!p.invalid.length&&$('p',{className:'fine'},'No current cash, budget or valuation warnings.')),
 card('Upcoming seven days',due.length+' confirmed future movements',...due.map(e=>v6Row(e.name,e.date,e.delta===0?usd(e.amount)+' · internal':v6Sign(e.delta),()=>app.go('plan',{planTab:'cashflow',cashflowCalendarMonth:e.date.slice(0,7),cashflowCalendarDay:e.date}),'plan')),!due.length&&$('p',{className:'fine'},'No confirmed upcoming movements.')),
 axis120SubscriptionPanel(app),card('Possible recurring price increases','Latest recurring charge is at least $1 and 5% above two similar earlier charges.',
 ...changes.map(c=>v6Row(c.name,c.date,usd(c.prior)+' → '+usd(c.amount),()=>app.go('transactions',{...activityDefaults,activitySearch:c.name,activityAccount:c.account,activityYear:'all'}))),!changes.length&&$('p',{className:'fine'},'No recent recurring price increases detected.')));
}

App.prototype.review=function(){
 const tab=['suggestions','alerts','center'].includes(this.state.autoTab)?this.state.autoTab:'balance';
 return $('div',{className:'stack'},tabs181('Reconciliation tools',[['balance','Reconcile'],['suggestions','Suggestions'],['alerts','Alerts'],['center','Checklist']],tab,k=>this.setState({autoTab:k})),
 tab==='suggestions'?axis15SuggestionsPanel(this):tab==='alerts'?axis15Alerts(this):tab==='center'?axis25ReviewCenter(this):this.statementReview());
};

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
function calendar22(app,data,day,pick,jump,move,planned){
 const {days,monthKey,asOf}=data,selected={date:day},peak=Math.max(0,...Array.from(days.values(),d=>Math.abs(d.net)));
 const key=planned?'cashJump22':'activityCalendarJumpOpen',jumpOpen=!!app.state[key],year=monthKey.slice(0,4),monthNumber=monthKey.slice(5,7),currentYear=Number(asOf.slice(0,4));
 let minYear=Math.max(1900,Math.min(currentYear-10,Number(year))),maxYear=Math.min(2200,Math.max(currentYear+1,Number(year)));if(jumpOpen)for(const t of app.state.data.transactions){const y=Number(t.date?.slice(0,4));if(y>=1900&&y<=2200){minYear=Math.min(minYear,y);maxYear=Math.max(maxYear,y);}}
 const jumpField=(label,value,options,onChange)=>$('label',{className:'field',style:{minWidth:0,margin:0}},$('span',null,label),$('select',{'aria-label':label,value,onChange:e=>onChange(e.target.value)},...options.map(([v,l])=>$('option',{key:v,value:v},l))));
 const monthLabel=new Date(data.first+'T12:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
 return [$('div',{className:'page-actions'},button('‹',()=>move(-1),'secondary',{'aria-label':planned?'Previous month':'Previous activity month'}),button(monthLabel,()=>app.setState({[key]:!jumpOpen}),'text',{'aria-label':planned?'Jump to schedule month and year':'Jump to activity month and year','aria-expanded':jumpOpen}),button('›',()=>move(1),'secondary',{'aria-label':planned?'Next month':'Next activity month'}),button('Today',()=>planned?app.setState({cashflowCalendarDay:asOf,cashflowCalendarMonth:asOf.slice(0,7),cashJump22:false}):app.setState({activityYear:asOf.slice(0,4),activityMonth:asOf.slice(5,7),activityFrom:'',activityTo:'',activityCalendarDay:asOf,activityPage:0,activitySelected:[],activityCalendarJumpOpen:false}),'text')),
 jumpOpen&&$('div',{className:'axis84-calendar-jump',style:{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:'8px',margin:'0 0 8px'}},jumpField('Calendar month',monthNumber,Array.from({length:12},(_,i)=>[String(i+1).padStart(2,'0'),new Date(Date.UTC(2000,i,1)).toLocaleDateString('en-US',{month:'long',timeZone:'UTC'})]),m=>jump(year+'-'+m)),jumpField('Calendar year',year,Array.from({length:maxYear-minYear+1},(_,i)=>[String(maxYear-i),String(maxYear-i)]),y=>jump(y+'-'+monthNumber))),
 $('div',{key:monthKey,className:'reveal22',role:'group','aria-label':planned?'Monthly financial calendar':'Monthly activity calendar',style:{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:'3px'}},
 ...['S','M','T','W','T','F','S'].map((d,i)=>$('small',{key:i,style:{textAlign:'center',color:'var(--muted)',fontSize:'10px'}},d)),
 ...data.cells.map(c=>{const d=days.get(c.date),active=d?.date===selected.date,future=!planned&&c.date>asOf,net=d?.net||0,dot=c.inMonth&&!future&&balanceDot192(d,peak);
 return $('button',{type:'button',className:'axis100-calendar-day'+(!c.inMonth?' axis101-outside':''),key:c.date,disabled:!c.inMonth||future,'aria-label':c.date+(d?' · '+d.count+(planned?' planned movements · net ':' transactions · net ')+usd(net):''),'aria-pressed':active,onClick:()=>pick(c.date),style:{minWidth:0,minHeight:'49px',padding:'3px 0',borderRadius:'7px',border:active?'2px solid var(--accent)':'1px solid var(--track)',background:active?'var(--track)':'transparent',color:'inherit',opacity:(!c.inMonth||future)?0.28:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'3px'}},
 $('b',{style:{fontSize:'12px',textDecoration:c.date===asOf?'underline':'none'}},String(+c.date.slice(-2))),
 $('span',{className:'balance192','aria-hidden':true},dot&&$('i',{className:'bullet181',style:dot}),d?.earned&&$('i',{className:'earned22'})));}))];
}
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

App.prototype.dataHealthSections=function(){
 const s=this.state.data,z=this.state,show=z.axis20AuditOpen===true;
 return $('div',{className:'stack'},axis63MissingPanel(this),axis31ValidationPanel(this),card('Ledger integrity & storage','Read-only audit · current local records',
 button(show?'Hide audit':'Run integrity & storage audit',()=>this.setState({axis20AuditOpen:!show}),'secondary'),
 show&&(()=>{try{const a=v7Cached(s,'axis20-audit',()=>axis20Audit(s)),m=n=>(n/1048576).toFixed(2)+' MiB',checks=[['Duplicate transaction IDs',a.duplicates],['Duplicate account IDs',a.accountDuplicates],['Unassigned / unsupported account owners',a.owners],['Invalid transaction account references',a.invalidRefs],['Invalid or missing classifications',a.hierarchy?a.unclassified:null],['Transactions missing metadata',a.missing],['Orphan metadata rows',a.orphan],['Duplicate metadata IDs',a.duplicateMeta],['Future-dated records',a.future],['Active schedules with unavailable accounts',a.invalidSchedules]];
 return $('div',{className:'stack'},v7Line('Accounts',String(a.accounts)),v7Line('Activities / price observations',a.activities+' / '+a.prices),...checks.map(([k,v])=>v7Line(k,v===null?'Not assessed':String(v))),v7Line('Excluded bookkeeping allocations',String(a.bookkeeping)),v7Line('Ledger clearing arithmetic residual',usd(a.residual)),
 $('p',{className:'fine'},'Arithmetic consistency does not establish that the recorded balances match your bank statements. Use statement reconciliation for external verification.'),
 v7Line('Local ledger JSON',m(a.plainBytes)),v7Line('Estimated uncompressed sync payload',m(a.estimatedBytes)+' / '+m(a.limit)),progress(a.estimatedBytes,a.limit,a.ratio>=.85?'#b65b5b':undefined),
 a.ratio>=.85&&window.FolioVault.syncFormat?.()!==2&&$('p',{className:'negative',role:'alert'},'Uncompressed sync storage headroom is low. Keep an encrypted backup; review compression in Synchronization.'),button('Review cloud compression',()=>this.go('sync'),'text'),
 $('p',{className:'fine'},'Estimate excludes local recovery points and the cached sync base. Actual payload size depends on serialization. No data is transmitted by this audit.'));
 }catch(e){return $('p',{role:'alert',className:'negative'},'Audit could not complete. Review the existing Database health checks.');}})()),axis30ConsistencyPanel(this),this.ledgerDiagnostics());
};

// explicit cloud encoding upgrade; local vault and backups remain compatible.

App.prototype.syncSections=function(){
 const app=this,z=this.state,s=z.data,linked=window.FolioVault.linked(),format=window.FolioVault.syncFormat?.(),supported=window.AxisCompression.supported(),estimate=z.axis201Estimate?.base===s?z.axis201Estimate.value:null,m=n=>(n/1048576).toFixed(2)+' MiB';
 const measure=async()=>{try{const value=await window.AxisCompression.estimate(window.FolioSync.clean(s));if(app.state.data===s)app.setState({axis201Estimate:{base:s,value}});}catch(e){app.notify(e.message);}};
 return $('div',{className:'stack'},this.syncAndRecovery(),card('Lossless cloud compression','Compress before AES-GCM encryption; records remain identical.',
 v7Line('Cloud format',!linked?'Not connected':format===2?'Compressed · gzip':'Original · uncompressed'),
 !supported&&$('p',{className:'fine'},'This browser cannot compress or open compressed cloud vaults. Update your browser first.'),
 button('Estimate compressed size',measure,'secondary',{disabled:!supported||z.busy}),
 estimate&&$('div',{className:'stack'},v7Line('Original estimated payload',m(estimate.legacyBytes)),v7Line('Compressed estimated payload',m(estimate.compressedBytes)),v7Line('Estimated reduction',(100*(1-estimate.compressedBytes/estimate.legacyBytes)).toFixed(1)+'%'),progress(estimate.compressedBytes,25*1048576),$('p',{className:'fine'},'Both estimates include encryption and base64 overhead; no network request or save.')),
 linked&&format!==2&&$('div',{className:'stack'},$('p',{className:'fine'},'Before upgrading: update every phone and computer to the latest AXIS release, synchronize them, and export an encrypted backup. Older AXIS versions cannot open the compressed cloud format. Local backups remain compatible.'),
 button('Export encrypted backup',()=>app.export(),'text'),
 button('Enable compressed sync',()=>{if(confirm('Have you updated every device to the latest AXIS release, synchronized them, and exported an encrypted backup? Upgrade the shared cloud vault now? Older versions cannot read it.'))app.syncNow({upgradeCompression:true});},'primary',{disabled:!supported||z.busy})),
 linked&&format===2&&$('p',{className:'fine'},'Compressed sync is active. Other updated devices will recognize the format on their next successful sync.'),
 $('p',{className:'fine'},'No change to passwords, repository, local storage format, or financial history. The 25 MiB encrypted cloud limit remains.')));
};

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
function axis23RiskPanel(app,accounts,account){
 const z=app.state,s=z.data,p=marketSnapshot34(s,z,iso(),account),q=axis23Risk(p,account?targetsFor26(s,account):[],{showTargets:!!account,shock:z.intelShock??20}),fmt=v=>v===null?'—':pct(v),complete=!q.missing&&!q.stale,rows=q.rows.slice(0,8);
 return $('div',{className:'stack'},
 strategyTool41(app,'risk','Market concentration',q.invested?'Largest position · '+fmt(q.topOne):'No positive market positions',()=>card('Portfolio risk',date341(p.date)+' · Ticker exposure excludes underlying fund holdings',
 $('div',{className:'metrics'},metric('INVESTED ASSETS',usd(q.invested)),metric('LARGEST POSITION',fmt(q.topOne)),metric('TOP THREE',fmt(q.topThree)),metric('EFFECTIVE POSITIONS',q.effective===null?'—':q.effective.toFixed(1))),
 !complete&&$('p',{className:'fine'},'Valuations: '+q.stale+' stale and '+q.missing+' missing positions. Concentration and stress use recorded values and may be incomplete.'),
 rows.length?axis25BarChart(rows.map(x=>({label:x.symbol,values:[x.weight],colors:[axis101AssetColor(x.symbol)]})),{label:'Portfolio ticker weights',format:pct}):$('p',{className:'fine'},'No positive recorded holdings.'),
 fold('Position details',...rows.map(x=>v7Line(x.symbol+' · '+pct(x.weight),usd(x.value)))),
 $('p',{className:'fine'},'Effective positions = 1 / sum of squared ticker weights. Cash is excluded. Funds may overlap; a ticker count is not a measure of underlying security diversification.'))),
 exposures40(app,s,z,account),
 strategyTool41(app,'overlap','Fund overlap','Shared tickers and manual fund comparisons',()=>overlapView23(app,{accounts,snapshots:[p]},account)),
 strategyTool41(app,'targets','Allocation targets',account?pct(q.weightTotal)+' assigned':'Choose an account to set targets',()=>
 card('Allocation targets',account?accounts[0].name+' · excluding cash':'Choose one investment account to set or compare weights',targets24(app,account,q.rows),
 q.drift.length?axis25BarChart(q.drift.slice(0,8).map(x=>({label:x.symbol,values:[x.actual,x.target]})),{label:'Actual versus target portfolio weights',format:pct}):null,
 q.drift.length?$('p',{className:'fine'},'Accent = actual; muted = target. Configured targets total '+pct(q.weightTotal)+'.'): null,
 ...q.drift.slice(0,10).map(x=>$('div',{className:'budget-row',key:x.symbol},v7Line(x.symbol,pct(x.actual)+' / '+fmt(x.target)),v7Line('Actual minus target',x.gap===null?'Not set':(x.gap>0?'+':'')+x.gap.toFixed(1)+' pp'),x.dollars!==null&&v7Line('Hypothetical target adjustment',v6Sign(x.dollars)))),
 q.drift.length>10&&fold('Other target positions',...q.drift.slice(10).map(x=>v7Line(x.symbol,pct(x.actual)+' / '+fmt(x.target)))),
 !!account&&!q.validTargets&&$('p',{className:'fine'},'Dollar adjustments require targets totaling 100%, a target (including explicit 0%) for every held ticker, a positive portfolio and current valuations. Unconfigured tickers are not assigned a target automatically.'),
 !!account&&button('Rebalance account ›',()=>app.setState({intelTab:'analysis',intelAnalysisTab:'rebalance',tool41:'rebalance'}),'primary'))),
 strategyTool41(app,'rebalance','Rebalance',account?'Preview a contribution or trades':'Choose one account to preview trades',()=>rebal181(app,account)),
 strategyTool41(app,'groups','Asset groups','Manage custom groups',()=>app.assetGroupEditor()),
 strategyTool41(app,'stress','Market stress test','−'+q.shock+'% scenario · '+v6Sign(q.impact),()=>deck($('p',{className:'fine'},'Uniform decline in recorded positive holdings; cash and debt unchanged'),
 $('label',{className:'field'},$('span',null,'Hypothetical decline (%)'),$('input',{type:'range',min:0,max:60,step:5,value:q.shock,onChange:e=>app.setState({intelShock:Number(e.target.value)})})),v7Line('Market shock','−'+q.shock+'%'),v7Line('Estimated change',v6Sign(q.impact)),v7Line('Current / stressed net value',usd(q.netValue)+' / '+usd(q.stressValue)),q.margin>0&&v7Line('Negative cash / margin',usd(q.margin)),axis25BarChart([{label:'Current',values:[q.netValue]},{label:'Stressed',values:[q.stressValue],colors:['var(--danger)']}],{label:'Hypothetical market decline'}),$('p',{className:'fine'},'Scenario, not a forecast. No leverage liquidation, correlation model or cash flow assumptions.'))));
}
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
function axis49Checklist(app,r,over,upcoming,unmatched){
 const z=app.state,s=z.data,owner=v6Owner(z),near=r.budget.limits.filter(x=>x.limit>0&&budgetStatus34(x)!=='ok'),signals=axis41Signals(s,z,iso(),r.insights,'balanced'),consistency=signals.find(x=>x.id==='consistency'),change=signals.find(x=>x.id==='change'),coverage=coverage27(s,z,iso());
 const projected=r.budget.limits.filter(x=>x.limit>0&&x.spent<=x.limit&&axis60BudgetPace(s,z,{name:x.category,value:x.spent,limit:x.limit},r.budget)?.projected>x.limit);
 const checks=[
 ['Projected budget overrun',projected.length,projected.length?'Current pace would exceed '+projected.length+' monthly limits':'No projected overrun below current limits',()=>app.go('budget',{v6BudgetTab:'month',budgetPeriod:'month',selectedMonth:month()})],
 ['Cash shortfall',r.cash.accountShortfalls.length||(r.cash.firstShortfall?1:0),r.cash.firstShortfall|| (r.cash.accountShortfalls.length?r.cash.accountShortfalls.length+' individual account(s) projected below zero':'No projected shortfall in confirmed schedules'),()=>app.go('plan',{planTab:'cashflow'})],
 ['Budget limits',near.length,near.length+' categories at 90% or more',()=>app.go('budget',{v6BudgetTab:'month',budgetPeriod:'month',selectedMonth:month()})],
 ['Unusual expenses',r.insights.unusual.length,'Review recorded purchases against historical typical amounts',()=>app.go('analytics',{analyticsTab:'insights',axis46InsightsView:'recent'})],
 ['Spending changes',change?1:0,change?change.detail+' · '+change.value:'No change above $50',()=>app.go('analytics',{analyticsTab:'insights',axis46InsightsView:'recent'})],
 ['Asset price coverage',(coverage.stale||0)+(coverage.missing||0),'Stale or missing position prices',()=>app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:''})],
 ['Report consistency',consistency?1:0,consistency?'Summary and detailed spending differ':'No detected spending discrepancy',()=>app.go('dataHealth')],
 ['Possible duplicates',r.duplicates.length,'Confirm before removing records',()=>app.setState({autoTab:'suggestions'})],
 ['Classification suggestions',r.suggestions.length,'Explicit approval required',()=>app.setState({autoTab:'suggestions'})],
 ['Scheduled movements',unmatched.length,'Past scheduled movements without a unique match',()=>{if(typeof document!=='undefined')document.getElementById('axis49-scheduled-review')?.scrollIntoView({block:'start',behavior:'smooth'})}],
 ['Recurring schedule suggestions',r.recurring.length,'Patterns not yet scheduled',()=>app.go('plan',{planTab:'cashflow'})],
 ['Upcoming seven days',upcoming.length,'Confirmed planned occurrences',()=>app.setState({autoTab:'alerts'})]
 ];
 const row=([label,count,detail,go])=>$('button',{type:'button',className:'axis49-check',key:label,onClick:go},$('span',{className:'axis49-check-icon '+(count?'warning':'positive'),'aria-hidden':true},count?'!':'✓'),$('span',null,$('b',null,label),$('small',null,detail)),$('strong',null,String(count)),$('span',{'aria-hidden':true},'›'));
 return $('div',{className:'stack'},$('small',null,checks.filter(x=>x[1]>0).length+' items to review · '+checks.filter(x=>!x[1]).length+' with no detected issue'),...checks.filter(x=>x[1]>0).map(row),fold('No detected issues ('+checks.filter(x=>!x[1]).length+')',...checks.filter(x=>!x[1]).map(row)),button('Database validation',()=>app.go('dataHealth'),'text'),$('small',{className:'fine'},'Checks update when opened. No automatic changes or claims of complete records.'));
}
function axis25ReviewCenter(app){
 const s=app.state.data,z=app.state,owner=v6Owner(z),r=v7Cached(s,'axis25-review-'+owner,()=>({suggestions:v7Cached(s,'axis15-suggestions-'+owner,()=>axis15Suggestions(s,z)),duplicates:v7Cached(s,'axis15-duplicates-'+owner,()=>axis15Duplicates(s,z)),recurring:v7Cached(s,'axis14-candidates-'+owner,()=>axis14Candidates(s,z)),schedules:axis25ScheduleReview(s,z),insights:v7Cached(s,'axis22-insights-'+owner,()=>axis22Insights(s,z)),budget:axis121BudgetSummary(s,z,'month',month()),cash:axis14Projection(s,{...z,cashflowAccount:'',cashflowHorizon:30})})),unmatched=r.schedules.filter(x=>x.status!=='candidate'),candidate=r.schedules.filter(x=>x.status==='candidate'),over=r.budget.limits.filter(x=>x.limit>0&&x.spent>x.limit),upcoming=r.cash.events.filter(x=>x.date<=dayShift(iso(),7)),status=x=>x.status==='candidate'?'Possible match':x.status==='ambiguous'?'Multiple candidates':'No matching record';
 const eventRow=x=>$('div',{className:'budget-row',key:x.id+x.date},v7Line(x.name,usd(x.amount)),$('small',null,x.date+' · '+status(x)),x.transactionId?button('Review matching transaction',()=>{const t=app.state.data.transactions.find(t=>t.id===x.transactionId);if(t)app.setState({modal:{kind:'transactionDetail',item:t}})},'text'):button('Review schedule',()=>app.go('plan',{planTab:'cashflow',cashflowCalendarMonth:x.date.slice(0,7),cashflowCalendarDay:x.date}),'text'));
 return $('div',{className:'stack'},card('Financial checklist', (owner||'All owners')+' · Current recorded-data checks',
 axis49Checklist(app,r,over,upcoming,unmatched)),
 $('div',{id:'axis49-scheduled-review'},card('Scheduled movement review','Last 30 days · exact amount, same account/direction, within 3 days',
 v7Line('Needs review',String(unmatched.length)),v7Line('Possible unique matches',String(candidate.length)),
 ...unmatched.slice(0,15).map(eventRow),unmatched.length>15&&fold('Other unresolved schedules',...unmatched.slice(15).map(eventRow)),
 fold('Possible matches',$(Axis120PaymentReview,{app,s,candidates:candidate}),candidate.length>30&&$('small',null,'First 30 shown.')),
 !r.schedules.length&&$('p',{className:'fine'},'No past occurrences from current active schedules in this window.'),
 $('p',{className:'fine'},'A candidate is not proof of payment. One transaction may not match multiple occurrences. Current schedule settings are applied retrospectively; edits, paused schedules or changed amounts may affect the results. Nothing is posted or marked paid automatically; unique matches can be explicitly confirmed.'))));
}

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
function axis31ValidationPanel(app){
 const s=app.state.data,z=app.state,report=z.axis31Validation?.base===s&&z.axis31Validation.value.asOf===iso()?z.axis31Validation.value:null;
 const run=()=>{try{const value=axis31Validation(s);app.setState({axis31Validation:{base:s,value},axis31ValidationError:''});}catch(e){app.setState({axis31Validation:null,axis31ValidationError:'Validation could not complete. Check the ledger integrity screen; no records changed.'});}};
 const issueRows=xs=>xs.map(r=>$('div',{key:r.label,className:'v7-note'},v7Line(r.label,r.detailResidual===null?'Not assessed':usd(r.detailResidual)),v7Line('Excluded bookkeeping records',String(r.excluded)),v7Line('Unresolved classifications',String(r.unknown))));
 return card('Validation center','Private ledger · read-only · all owners',
 $('p',{className:'fine'},'One local check for ledger integrity, annual and owner totals, budget arithmetic and report differences. No financial information is sent anywhere.'),
 button('Run complete validation',run,'primary',{disabled:z.busy}),z.axis31ValidationError&&$('p',{role:'alert',className:'negative'},z.axis31ValidationError),
 report&&$('div',{className:'stack'},$('div',{className:'metrics'},metric('CHECKS',String(report.checks.length)),metric('NEEDS REVIEW',String(report.review)),metric('NOT ASSESSED',String(report.unassessed))),
 $('p',{className:'fine'},report.first+' → '+report.asOf+' · '+report.count+' recorded non-price movements. A zero result means only internal consistency, not external statement verification.'),
 ...report.checks.filter(([,v])=>v===null||Math.abs(v)>.005).map(([k,v])=>v7Line(k,v===null?'Not assessed':String(v))),
 fold('All check results',...report.checks.map(([k,v])=>v7Line(k,v===null?'Not assessed':Math.abs(v)>.005?'Review · '+v:'OK · 0'))),
 fold('Annual report differences',...issueRows(report.yearly)),fold('Owner report differences',...issueRows(report.byOwner)),
 button('Download validation summary (CSV)',()=>{if(confirm('This report contains financial discrepancy amounts and owner labels. Save it privately?'))downloadReport(['As of','Scope','Check','Value'],[...report.checks.map(([k,v])=>[report.asOf,'All owners',k,v===null?'Not assessed':v]),...report.yearly.map(r=>[report.asOf,r.label,'Summary minus detailed expenses',r.detailResidual]),...report.byOwner.map(r=>[report.asOf,r.label,'Summary minus detailed expenses',r.detailResidual])],'axis-validation-'+report.asOf);},'secondary')),
 $('div',{className:'page-actions'},button('Verify encrypted backup',()=>app.go('backupTools'),'text'),button('Review sync diagnostics',()=>app.go('sync'),'text'),button('Reconcile statements',()=>app.go('review',{autoTab:'statements'}),'text')));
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
 return x.holdings.map(h=>{const list=[...(observations.get(h.symbol)?.values()||[])],last=list.at(-1),age=last?Math.round((Date.parse(end)-Date.parse(last.observed))/86400000):null,periods=results.map((m,i)=>{const p=m.get(posKey(a.id,h.symbol));return {days:[1,7,30][i],gain:p&&last&&!p.stale&&!p.openingStale&&age===0?money(p.values.at(-1)-p.income):null,carried:!!p&&(p.stale||p.openingStale||age>0)};});return {...h,total:money(h.realized+h.unrealized),openReturn:h.basis>0&&last?100*h.unrealized/h.basis:null,quote:last?.observed||'',age,periods,spark:list.filter(q=>q.date>=cut&&q.observed>=cut).filter((q,i,v)=>i===v.length-1||q.observed!==v[i+1].observed)};});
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
 $('div',{className:'axis32-metrics'},gain('Lifetime trading P/L',row.total),$('div',null,$('small',null,'Open position return'),$('b',{className:cls(row.openReturn)},row.openReturn===null?'—':(row.openReturn>0?'+':'')+pct(row.openReturn)))),
 $('div',{className:'axis32-periods'},...row.periods.map(p=>$('div',{key:p.days},$('small',null,p.days+'D trading P/L'),$('b',{className:cls(p.gain)},val(p.gain)+(p.gain!==null&&p.carried?'*':''))))),
 axis32Spark(row),
 $('div',{className:'axis32-metrics'},$('div',null,$('small',null,'Shares / units'),$('b',null,compactQuantity(row.shares))),$('div',null,$('small',null,'Average cost'),$('b',null,row.shares>0?displayPrice(row.basis/row.shares):'—')),gain('Realized P/L',row.realized),gain('Unrealized P/L',row.unrealized)),
 button('View asset details ›',()=>app.go('assetDetail',{perfAccount:a.id,perfSelected:row.symbol,assetRange:30}),'secondary'));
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
 setTrack=t=>{this.track=t}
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
  const index=(i%n+n)%n;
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
   $('div',{className:'axis32-track',role:'group',ref:this.setTrack,...this.gesture,onScroll:()=>this.scroll(),tabIndex:0,'aria-label':'Swipe through '+unit+' cards','aria-keyshortcuts':'ArrowLeft ArrowRight Home End',
    onKeyDown:e=>{if(e.target===e.currentTarget&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();this.choose(e.key==='Home'?0:e.key==='End'?n-1:i+(e.key==='ArrowRight'?1:-1))}}},
    ...rows.map((row,index)=>{
     const slide=renderCard(row,index,i);
     // Retain native scroll positions while sizing the track to its visible card.
     return index!==i&&R.isValidElement?.(slide)&&typeof slide.type==='string'
       ?R.cloneElement(slide,{'data-offscreen':'true',inert:''}):slide;
    })),
   $('div',{className:'axis32-carousel-nav'},
    button('‹',()=>this.choose(i-1),'secondary',{'aria-label':'Previous '+unit,disabled:n<2}),
    $('span',{'aria-live':'polite'},(i+1)+' / '+n+(label?' · '+label:'')),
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
function axis48TravelEligible(s,t){const a=v90Activity(s,t);return !a.excluded&&(t.type==='expense'&&a.type==='Expense'&&a.category==='Travel'||['income','expense'].includes(t.type)&&a.category==='Reimbursements'&&a.subcategory==='Travel');}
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
function axis48Travel(app){
 const s=app.state.data,z=app.state,rows=axis48TravelRows(s,z),idx=v82MetaIndex(s),trips=v93TripTotals(s,rows),labels=trips.filter(r=>r.label!=='Unassigned trip').map(r=>r.label).sort(),first=rows.at(-1)?.date||iso(),from=z.axis48TravelFrom||first,to=z.axis48TravelTo||iso(),candidates=from<=to?axis48TravelRows(s,z,from,to):[],candidateIds=new Set(candidates.map(t=>t.id)),selected=new Set((z.axis48TravelSelected||[]).filter(k=>candidateIds.has(k))),names=new Map(s.accounts.map(a=>[a.id,a.name])),trip=z.axis48TripFilter||'',shown=trip?rows.filter(t=>(String(idx.get(t.id)?.trip_label||'').trim()||'Unassigned trip')===trip):[],toggle=k=>app.setState({axis48TravelSelected:selected.has(k)?[...selected].filter(x=>x!==k):[...selected,k]});
 const save=e=>{e.preventDefault();if(app.saving)return;try{const f=Object.fromEntries(new FormData(e.currentTarget)),label=String(f.trip||'').trim(),next=axis48AssignTrip(s,[...selected],label,z,from,to);if(!confirm((label?'Assign':'Unassign')+' '+selected.size+' selected travel records'+(label?' to '+label:'')+'? Amounts and balances remain unchanged.'))return;app.structure(next,'Trip labels updated. Undo available.');app.setState({axis48TravelSelected:[]});}catch(err){app.notify(err.message)}};
 const total=trips.reduce((n,r)=>n+r.net,0),selectedNet=money(candidates.filter(t=>selected.has(t.id)).reduce((n,t)=>n+(t.type==='income'?-t.amount:t.amount),0)),row=t=>v6Row(t.note||'Travel movement',t.date+' · '+(names.get(t.account)||'')+' · '+(idx.get(t.id)?.trip_label||'Unassigned'),txPrimary(t),()=>app.setState({modal:{kind:'transactionDetail',item:t}}),'transactions');
 return $('div',{className:'stack'},card('Travel','All recorded trips · '+(v6Owner(z)||'All owners'),$('div',{className:'eyebrow'},'Net travel spending'),$('div',{className:'big'},usd(money(total))),travel25(app,trips),...trips.map(r=>v6Row(r.label,r.count+' movements · gross '+usd(r.gross)+' · reimbursed '+usd(r.recovery),usd(r.net),()=>app.setState({axis48TripFilter:trip===r.label?'':r.label}),'transactions')),!trips.length&&$('p',{className:'fine'},'No travel records in this scope.'),trip&&card(trip,'All assigned expenses and reimbursements',...shown.map(row))),
 fold('Assign travel expenses',$('p',{className:'fine'},'Select a date range, then choose individual records. Include reimbursements even if posted after travel.'), $('form',{onSubmit:save,className:'stack'},$('div',{className:'filter-grid'},...[[from,'From','axis48TravelFrom'],[to,'To','axis48TravelTo']].map(([value,label,key])=>$('label',{className:'field'},$('span',null,label),$('input',{type:'date',value,max:iso(),onChange:e=>app.setState({[key]:e.target.value,axis48TravelSelected:[]})})))),
 $('div',{className:'page-actions'},button('Select unassigned',()=>app.setState({axis48TravelSelected:candidates.filter(t=>!String(idx.get(t.id)?.trip_label||'').trim()).map(t=>t.id)}),'text'),button('Clear selection',()=>app.setState({axis48TravelSelected:[]}),'text')),
 $('small',null,selected.size+' selected / '+candidates.length+' eligible · net '+usd(selectedNet)),
 $('div',{className:'axis48-trip-list'},...candidates.map(t=>$('label',{className:'axis48-trip-row',key:t.id},$('input',{type:'checkbox',checked:selected.has(t.id),onChange:()=>toggle(t.id),'aria-label':'Select '+(t.note||t.id)+' '+t.date}),$('span',null,$('b',null,t.note||'Travel movement'),$('small',null,t.date+' · '+(idx.get(t.id)?.trip_label||'Unassigned'))),$('strong',null,txPrimary(t))))),
 $('label',{className:'field'},$('span',null,'Trip name (new or existing; blank to unassign)'),$('input',{name:'trip',list:'axis48-trip-names',maxLength:100,placeholder:'e.g. Chicago weekend'}),$('datalist',{id:'axis48-trip-names'},...labels.map(x=>$('option',{key:x,value:x})))), $('button',{type:'submit',className:'btn primary',disabled:!selected.size||!!z.busy},'Save trip assignment')), $('small',{className:'fine'},'Only trip labels change. Each transaction belongs to one trip. Select a wider range for flights booked in advance or later refunds.')));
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
class Axis50Ring extends R.Component{
 constructor(p){super(p);this.state={selected:p.budget?p.items[0]?.name||'':''};}
 render(){const {items,onInspect,onSelect,renderSelected,label='Category distribution',budget=false}=this.props,positive=items.filter(x=>x.value>0),sum=positive.reduce((v,x)=>v+x.value,0),net=money(items.reduce((v,x)=>v+x.value,0)),sel=items.find(x=>x.name===(this.props.selected??this.state.selected)),choose=x=>{const next=sel?.name===x.name?'':x.name;this.setState({selected:next});if(onSelect)onSelect(next);},circ=2*Math.PI*62;let offset=0;
 return $('div',{className:'axis47-spending axis50-ring'},$('svg',{viewBox:'0 0 160 160',className:'axis50-ring-svg',role:'group','aria-label':label},$('circle',{cx:80,cy:80,r:62,fill:'none',stroke:'var(--track)',strokeWidth:18}),...positive.map(x=>{const len=x.value/sum*circ,start=offset;offset+=len;return $('circle',{key:x.name,cx:80,cy:80,r:62,fill:'none',stroke:x.color,strokeWidth:sel?.name===x.name?21:18,strokeDasharray:len+' '+(circ-len),strokeDashoffset:-start,transform:'rotate(-90 80 80)',opacity:sel&&sel.name!==x.name?0.28:1,role:'button',tabIndex:0,'aria-label':'Select '+x.name,'aria-pressed':sel?.name===x.name,onClick:()=>choose(x),onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(x);}}},$('title',null,x.name+' · '+usd(x.value)+' · '+pct(x.value/sum*100)));}),axis164PieCaption(sel?sel.name:'TOTAL',{x:80,y:69,size:9,width:82,limit:15,fill:'var(--muted)'}),$('text',{x:80,y:85,textAnchor:'middle',fontSize:13,fontWeight:700,fill:'var(--ink)'},usd(sel?sel.value:net)),sel&&$('text',{x:80,y:100,textAnchor:'middle',fontSize:9,fill:'var(--muted)'},sel.value>0?pct(sel.value/sum*100):sel.value<0?'Net refund':'No net spending')),
 budget&&items.length>0&&$(Axis61BudgetCarousel,{items,selected:sel?.name||'',select:name=>this.setState({selected:name}),renderSelected}),
 !budget&&$('div',{className:'axis47-spending-legend','aria-label':label+' legend'},...items.map(x=>$('button',{type:'button',key:x.name,className:'axis47-spending-row'+(sel?.name===x.name?' axis50-selected':''),onClick:()=>choose(x),'aria-pressed':sel?.name===x.name,'aria-label':'Inspect '+x.name+' '+usd(x.value)},$('i',{style:{background:x.color},'aria-hidden':true}),$('span',null,$('b',null,x.name),$('small',{className:budget&&x.value<0?'positive':undefined},usd(x.value)+(budget?' / '+(x.limit===null?'No limit set':usd(x.limit)):''))),$('strong',null,budget?(x.limit>0?budgetPct341(x.value,x.limit):'—'):(x.value>0?pct(x.value/sum*100):'—')),$('span',{'aria-hidden':true},sel?.name===x.name?'✓':'')))),
 sel&&!(budget&&renderSelected)&&(renderSelected?renderSelected(sel):$('div',{className:'axis50-readout','aria-live':'polite'},$('b',null,sel.name),onInspect&&button('View transactions',()=>onInspect(sel),'text',{'aria-label':'View '+sel.name+' transactions'}))));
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
 return $('div',{className:'stack'},$(Axis50Ring,{key:JSON.stringify([range.activityOwner,b.from,b.to,b.multiplier]),items,label:'Budget spending categories',budget:true,renderSelected:detail}),$('small',{className:'fine'},'Swipe categories in descending budget utilization. Tap the chart to jump to a category; the total button restores the full chart. Categories without positive spending remain available in the carousel.'));
}
function axis47Spending(s,r,drill,allActivity){
 const items=[...r.top.map(x=>({name:x.category,value:x.net,color:axis50Color(s,'expense',x.category)})),{name:'Other categories',value:Math.max(0,money(r.positiveTotal-r.top.reduce((v,x)=>v+x.net,0))),color:'var(--muted)',other:true}].filter(x=>x.value>0);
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
function axis50CategoryReport(app,s,z,ts,rows,kind,from,to,mode){
 const groups=v7Cached(s,JSON.stringify(['category47',v6Owner(z),kind,from,to]),()=>v82CategoryTotals(s,ts,kind)),key='axis50'+(kind==='income'?'Income':'Expense'),category=groups.some(g=>g.name===z[key+'Category'])?z[key+'Category']:'',g=groups.find(g=>g.name===category),subs=g?.rows||[],sub=subs.some(r=>r.key===z[key+'Sub'])?z[key+'Sub']:null,items=groups.filter(g=>Math.abs(g.value)>.005).map(g=>({name:g.name,value:g.value,color:axis50Color(s,kind,g.name)})),series=v7Cached(s,JSON.stringify(['axis50-category',v6Owner(z),kind,from,to,mode,category,sub]),()=>rows.length===1?[{...rows[0],value:categoryAmount47(groups,category,sub)}]:axis50CategorySeries(s,ts,rows,kind,category,sub)),included=series.filter(r=>z.v6CompleteOnly===false||!r.partial),average=included.length?money(included.reduce((n,r)=>n+r.value,0)/included.length):null,unit=mode==='year'?'annual':mode==='quarter'?'quarterly':'monthly',labels=series.map(r=>r.key+(r.partial?'*':'')),range={activityFrom:from,activityTo:to,activityOwner:v6Owner(z)},choose=c=>app.setState({[key+'Category']:c,[key+'Sub']:null}),drill=(c,sb,r=range)=>v82Drill(app,kind,r,c,sb);
 return $('div',{className:'stack'},items.length?$(Axis50Ring,{key:key+'|'+v6Owner(z)+'|'+from+'|'+to,items,label:kind==='income'?'Income categories':'Expense categories',selected:category,onSelect:choose,onInspect:x=>drill(x.name,null)}):$('small',null,'No category amounts in this period.'),
 $('div',{className:'filter-grid'},$('label',{className:'field'},$('span',null,'Category'),$('select',{value:category,onChange:e=>choose(e.target.value)},$('option',{value:''},'All categories'),...groups.map(g=>$('option',{key:g.name,value:g.name},g.name)))),category&&$('label',{className:'field'},$('span',null,'Subcategory'),$('select',{value:sub===null?'__all':sub,onChange:e=>app.setState({[key+'Sub']:e.target.value==='__all'?null:e.target.value})},$('option',{value:'__all'},'All subcategories'),...subs.map(r=>$('option',{key:r.key,value:r.key},r.name))))),
 series.length===1?button('View transactions · '+usd(series[0].value),()=>drill(category,sub),'text'):$('div',{className:'metrics'},metric(kind==='income'?'TOTAL INCOME':'NET SPENDING',usd(money(series.reduce((n,r)=>n+r.value,0)))),metric(unit.toUpperCase()+' AVERAGE',average===null?'—':usd(average),included.length+' included periods')),
 series.length>1&&$('div',{className:'chart-frame'},$(ValueChart,{key:key+'|'+category+'|'+sub+'|'+mode+'|'+from+'|'+to,values:series.map(r=>r.value),dates:labels,labels,color:category?axis50Color(s,kind,category):'var(--accent)',onInspect:i=>drill(category,sub,{activityFrom:series[i].from,activityTo:series[i].to,activityOwner:v6Owner(z)})})),
 series.length>1&&$('label',{className:'check-label'},$('input',{type:'checkbox',checked:z.v6CompleteOnly!==false,onChange:e=>app.setState({v6CompleteOnly:e.target.checked})}),'Exclude partial periods from average'),
 button('Download category trend (CSV)',()=>downloadReport(['Period','From','To','Category','Subcategory','Amount','Partial'],series.map(r=>[r.key,r.from,r.to,category||'All',sub??'All',r.value,r.partial]),'axis-category-trend'),'text'),
 kind==='expense'&&fold('Gross, reimbursements and net by category',...groups.map(g=>$('div',{key:g.name,className:'cash-row'},$('div',null,$('b',null,g.name),$('small',null,'Gross '+usd(g.gross)+' · reimbursed '+usd(g.recovered))),$('b',null,usd(g.value)))),button('Download category totals (CSV)',()=>downloadReport(['Category','Gross','Reimbursements','Net'],groups.map(g=>[g.name,g.gross,g.recovered,g.value]),'axis-net-expenses'),'text')));
}
function axis47ExpenseSlide(x,app){
 const t=app.state.data.transactions.find(t=>t.id===x.id),title=t?.note?.trim()||x.category,scale=Math.max(x.amount,x.median,1);
 return $('article',{className:'axis32-slide axis47-expense',key:x.id},$('div',{className:'axis47-expense-head'},$('small',null,x.category+(x.subcategory?' / '+x.subcategory:'')),$('h3',null,title),$('small',null,x.date)),...[[x.amount,'Recorded expense','var(--accent)'],[x.median,'Typical expense','var(--muted)']].map(([v,label,color])=>$('div',{className:'axis47-expense-bar',key:label},$('div',{className:'axis47-change-head'},$('span',null,label),$('b',null,usd(v))),$('div',{className:'axis47-bar-track'},$('i',{style:{width:v/scale*100+'%',background:color}})))),v7Line('Above typical',v6Sign(money(x.amount-x.median))),$('small',null,'Typical = median of '+x.count+' prior purchases in this category/subcategory.'),button('View transaction',()=>{const item=app.state.data.transactions.find(t=>t.id===x.id);if(item)app.setState({modal:{kind:'transactionDetail',item}})},'secondary'));
}
class Axis47ExpenseCarousel extends Axis32Carousel{
 render(){return this.deck('Unusual expense carousel','expense',x=>axis47ExpenseSlide(x,this.props.app))}
}
function axis33SelectHolding(app,a,symbol){app.setState(prev=>({detailHoldingAccount:a.id,detailHoldingSelected:prev.detailHoldingAccount===a.id&&prev.detailHoldingSelected===symbol?'':symbol}));}
function axis32AccountInvestments(s,a,l,app){
 const x=accountInvestmentSummary(s,a,l),z=app.state,tab=z.detailAssetTab==='performance'?'performance':'holdings',sort=['gain','name'].includes(z.detailAssetSort)?z.detailAssetSort:'allocation',positive=x.holdings.filter(h=>h.value>0),rows=tab==='performance'&&x.holdings.length?axis32SortAssets(axis32AssetCards(s,a,x),sort):[],selected=z.detailHoldingAccount===a.id&&x.holdings.some(h=>h.symbol===z.detailHoldingSelected)?z.detailHoldingSelected:'',pick=symbol=>axis33SelectHolding(app,a,symbol);
 return card('Holdings & performance','This investment account · cash excluded from allocation',
 $('div',{className:'segmented axis32-tabs',role:'group','aria-label':'Account investment section'},...['holdings','performance'].map(k=>button(k==='holdings'?'Holdings':'Performance',()=>app.setState({detailAssetTab:k}),tab===k?'selected':'secondary',{'aria-pressed':tab===k}))),
 tab==='holdings'?$('div',{className:'stack'},positive.length?v110HoldingsChart(positive,app,a,selected,pick):null,x.holdings.length?axis32Legend(app,a,x,selected,pick):$('p',{className:'empty'},'No open positions.'),$('small',{className:'fine'},'Tap a tile or legend entry to highlight it; tap again to clear. Weights exclude cash.'),x.holdings.length>0&&button('View investment assets ›',()=>app.go('portfolioTools',{perfAccount:a.id,perfSelected:''}),'secondary')):
 $('div',{className:'stack'},$('div',{className:'axis32-summary'},v7Line('Lifetime trading P/L',v6Sign(x.total)),v7Line('Realized / unrealized',v6Sign(x.realized)+' / '+v6Sign(x.unrealized))),
 rows.length?$('div',{className:'stack'},$('label',{className:'field'},$('span',null,'Sort assets by'),$('select',{value:sort,'aria-label':'Sort asset performance',onChange:e=>app.setState({detailAssetSort:e.target.value})},$('option',{value:'allocation'},'Allocation size'),$('option',{value:'gain'},'Lifetime trading P/L'),$('option',{value:'name'},'Asset name'))),$(Axis32Carousel,{key:a.id+'|'+sort+'|'+rows.map(h=>h.symbol).join(','),rows,app,account:a})): $('p',{className:'empty'},'No active assets to display.'),
 fold('Performance definitions',$('p',{className:'fine'},'Lifetime trading P/L includes realized and unrealized trading gains; excludes separately recorded dividends and rewards. Open position return is unrealized P/L divided by remaining average-cost basis; it is not a lifetime return. 1D, 7D and 30D are calendar-day, flow-adjusted trading gains from the existing investment engine. * At least one endpoint uses a carried-forward price. Not live quotes.'))),
 x.closed.length>0&&fold('Closed positions · realized gains',...x.closed.map(h=>v6Row(h.symbol,'Closed position',v6Sign(h.realized),()=>app.go('assetDetail',{perfAccount:a.id,perfSelected:h.symbol,assetRange:30})))));
}

function axis34QuoteOutcomes(base,next,rows,today=iso()){
 const before=new Map(base.transactions.map(t=>[t.id,t])),after=new Map(next.transactions.map(t=>[t.id,t]));
 return rows.map(q=>{
  if(!q.source)return {...q,outcome:q.reason||'Unavailable'};
  if(!Number.isFinite(q.value)||q.value<=0||!Number.isFinite(Date.parse(q.asOf)))return {...q,outcome:'Not saved — invalid quote'};
  const k=dailyQuoteId(q.symbol,quoteDate(q,today)),old=before.get(k),current=after.get(k);
  return {...q,outcome:current&&current!==old?'Saved':old&&quoteTime(old)>=Date.parse(q.asOf)?'Already recorded':'Not saved — observation not eligible'};
 });
}
function axis34PriceHeader(app){
 const z=app.state,total=v7Cached(z.data,'axis34-active-price-count',()=>quoteTargets(z.data).length),q=z.quoteSummary,phase=q?.phase||'',loading=!!z.quoteLoading,amount=phase==='checking'?q.checked+'/'+q.attempted:phase==='saving'?q.checked+'/'+q.attempted:q?q.updated+'/'+q.total:'—/'+total,label=loading?(phase==='saving'?'Saving':'Checking'):phase==='done'?(q.total===total?'Updated':'Last update'):phase==='failed'?'Not saved':phase==='skipped'?'Skipped':'Last update';
 return $('div',{className:'axis34-price-header'},button(loading?'Updating prices…':'↻ Update prices',()=>app.refreshPrices(false),'primary',{'aria-label':loading?'Updating prices…':'↻ Update prices',disabled:loading||!!z.busy||!total}),$('button',{type:'button',className:'axis83-price-details','aria-label':'Asset prices',title:'Open saved asset prices and refresh details',onClick:()=>app.go('valuations',{valuationSymbol:''})},$('span',{className:'axis34-price-count',role:'status','aria-live':'polite','data-count':amount,title:label+' ('+amount+')'},label+' ('+amount+')')));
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
function axis111MonthlyReport(s,z={},asOf=iso(),selected=''){
 const q=axis45MonthlySummary(s,z,asOf,selected),owner=v6Owner(z),rows=v6Rows(s,z).filter(t=>t.type!=='price'&&t.date>=q.range.from&&t.date<=q.range.to),f=breakdown(s,rows),budget=axis121BudgetSummary(s,z,'month',q.key,asOf),limits=budget.limits.filter(x=>x.limit>0),over=limits.filter(x=>x.spent>x.limit).sort((a,b)=>(b.spent-b.limit)-(a.spent-a.limit)||a.category.localeCompare(b.category)),near=limits.filter(x=>budgetStatus34(x)==='near'),w=!owner&&q.a.count?axis12WealthParts(s,q.range.from,q.range.to):null,wealth=w?axis110Wealth(w):null;
 const priorWealth=!owner&&q.b?axis12WealthParts(s,q.prior.from,q.prior.to):null,priorInvestment=priorWealth?axis110Wealth(priorWealth):null;
 const coverage=!owner&&q.a.count&&window.AxisInvestment?axis13Snapshots(s,market33(axis13Scope(s,z)),[dayShift(q.range.from,-1),q.range.to]).map(x=>x.coverage):null;
 const valuationIssues=coverage?coverage.reduce((n,x)=>n+x.stale+x.missing,0):null;
 const consistency=axis30ReportConsistency(s,z,q.range.to,q.range.from,rows),issues=consistency.unknown||Math.abs(consistency.categoryResidual)>.005||consistency.detailResidual!==null&&Math.abs(consistency.detailResidual)>.005;
 const health=!owner&&q.a.count?axis121HealthSummary(s,{},q.range.to):null,essential=health?axis77EssentialSummary(s,{},health):null,reserve=health&&health.months.length===3&&essential&&essential.runway!==null&&essential.avg>0?{cash:health.available,target:money(3*essential.avg),months:essential.runway}:null;
 const notes=[],add=(id,level,title,detail,value,page,extra={})=>notes.push({id,level,title,detail,value,page,extra});
 if(q.a.count){
  if(issues)add('quality','warning','Review report completeness','Missing classification or inconsistent category totals.','Review','dataHealth');
  if(valuationIssues>0)add('prices','warning','Historical market valuations need review','Stale or missing prices at one or both month boundaries.',String(valuationIssues),'valuations',{valuationCoverage:'scoped',valuationCoverageAccount:''});
  if(over.length)add('budget','warning',over.length+(over.length===1?' category':' categories')+' over budget',over[0].category+' exceeded its current monthly limit by '+usd(money(over[0].spent-over[0].limit))+'.',usd(money(over.reduce((n,x)=>n+x.spent-x.limit,0))),'budget',{budgetPeriod:'month',selectedMonth:q.key});
  else if(near.length)add('budget','warning','Budget limits nearly reached',near.length+' category(s) at 90–100% of today’s monthly limits.',near.length+' categories','budget',{budgetPeriod:'month',selectedMonth:q.key});
  else if(limits.length)add('budget','positive','Tracked categories within limits','Based on today’s monthly limits; unbudgeted spending is separate.',usd(budget.tracked),'budget',{budgetPeriod:'month',selectedMonth:q.key});
  if(q.b&&q.a.expense!==q.b.expense){const d=money(q.a.expense-q.b.expense);add('spending',d<0?'positive':'warning',d<0?'Net spending decreased':'Net spending increased','Compared with the prior completed month.',v6Sign(d),'analytics',{analyticsTab:'compare',v7ComparisonMode:'month',v7CompareA:q.key,v7CompareB:q.prior.from.slice(0,7),analyticsMatchDays:false});}
  if(q.a.savings<0)add('savings','warning','Net spending exceeded income','Recorded income less net expenses, not total wealth movement.',v6Sign(q.a.savings),'transactions',{...activityDefaults,activityFrom:q.range.from,activityTo:q.range.to,activityOwner:owner});
  else if(q.a.savings>0)add('savings','positive','Positive monthly savings','Recorded income less net expenses; includes recorded investment income.',v6Sign(q.a.savings),'transactions',{...activityDefaults,activityFrom:q.range.from,activityTo:q.range.to,activityOwner:owner});
  if(reserve)add('reserve',reserve.cash>=reserve.target?'positive':'warning',reserve.cash>=reserve.target?'Month-end reserve benchmark met':'Month-end reserve benchmark below target','Recorded cash after card debt and overdrafts vs three months of preceding classified essentials. Not your manual reserve target.',reserve.months.toFixed(1)+' months','health');
  if(w&&Math.abs(w.residual)>.005)add('residual','warning','Wealth attribution needs review','Unexplained difference remains in the recorded wealth calculation.',v6Sign(w.residual),'analytics',{analyticsTab:'wealth',analyticsShowAttribution:true,analyticsAttributionMode:'month',v7Attribution:q.key});
 }
 notes.sort((a,b)=>Number(b.level==='warning')-Number(a.level==='warning'));
 return {...q,owner,gross:money(f.expense+f.reimbursements),reimbursements:money(f.reimbursements),budget:{limits,limit:budget.limit,tracked:budget.tracked,unlimited:budget.unlimitedSpending,over,near,configured:limits.length},wealth,wealthChange:w?.change??null,priorWealthChange:priorWealth?.change??null,priorReturns:priorInvestment?.returns??null,valuationIssues,reserve,notes,issues};
}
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
 ...axis111Tasks.map(([id,label,page,extra])=>$('div',{className:'axis111-check-row',key:id},$('label',null,$('input',{type:'checkbox',checked:pendingTask?.id===id?pendingTask.checked:done.includes(id),disabled:!ready||busy,onChange:e=>this.change(id,e.target.checked)}),$('span',null,label)),button('Open ›',()=>app.go(page,{householdOwner:'',...extra,...(id==='budget'?{budgetPeriod:'month',selectedMonth:month}:id==='plan'?{cashflowCalendarMonth:next,cashflowCalendarDay:next+'-01'}:{})}),'text',{'aria-label':'Open '+label}))),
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
function axis45MonthlyReview(app){
 const s=app.state.data,z=app.state,selected=z.axis45Month||'',q=axis80Memo(s,['axis111-month',v6Owner(z),selected,iso()],()=>axis111MonthlyReport(s,z,iso(),selected)),scope=q.owner,move=n=>{const k=axis111MonthShift(q.key,n);if(k>='1900-01'&&k<=q.last)app.setState({axis45Month:k})},delta=k=>q.b?v6Sign(money(q.a[k]-q.b[k]))+' vs prior month':'Prior month unavailable',pctChange=q.b&&q.b.expense>0?100*(q.a.expense-q.b.expense)/q.b.expense:null,rateChange=q.b&&q.a.rate!==null&&q.b.rate!==null?q.a.rate-q.b.rate:null,signed=(n)=>n===null?'—':v6Sign(n),drill=(category='')=>app.go('transactions',{...activityDefaults,activityFrom:q.range.from,activityTo:q.range.to,activityOwner:scope,...(category?{activityCategory:category,activityBudgetNet:true}:{})});
 return $('div',{className:'stack'},
 $('section',{className:'axis111-review month22',role:'region','aria-roledescription':'carousel','aria-label':'Monthly review',...monthGesture22(move)},
 card('Monthly review','Completed calendar months · '+(scope||'Household'),
 $('div',{className:'axis111-month-selector'},button('‹',()=>move(-1),'secondary',{'aria-label':'Previous review month',disabled:q.key<='1900-01'}),$('label',{className:'field'},$('input',{type:'month','aria-label':'Review month',min:'1900-01',max:q.last,value:q.key,onChange:e=>{if(/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value)&&e.target.value>= '1900-01'&&e.target.value<=q.last)app.setState({axis45Month:e.target.value});}})),button('›',()=>move(1),'secondary',{'aria-label':'Next review month',disabled:q.key>=q.last})),
 q.a.count?$('div',{className:'stack reveal22',key:q.key,role:'group','aria-roledescription':'slide','aria-label':q.key,'aria-live':'polite'},
 $('div',{className:'summary22'},$('small',null,'Net savings'),$('strong',{className:q.a.savings<0?'negative':'positive'},v6Sign(q.a.savings)),
 $('small',null,delta('savings'))),
 $('div',{onTouchStart:e=>e.stopPropagation(),onTouchEnd:e=>e.stopPropagation()},
 $(Axis79Carousel,{key:q.key,region:'Monthly review details',unit:'review card',
  rows:[
   {name:'Cash flow',content:stack18(
    savingsExplanation31(q),v7Line('Income',usd(q.a.income)),v7Line('Gross expenses',usd(q.gross)),v7Line('Reimbursements',usd(q.reimbursements)),
    $('div',{className:'metrics axis111-metrics'},
 metric('NET EXPENSES',usd(q.a.expense),pctChange===null?delta('expense'):(pctChange>=0?'+':'')+pctChange.toFixed(1)+'% vs prior month'),
 metric('SAVINGS RATE',axis12FmtRate(q.a.rate),rateChange===null?'Income less net spending':(rateChange>=0?'+':'')+rateChange.toFixed(1)+' pp vs prior month')))},
   ...(q.wealth?[{name:'Wealth',content:stack18(
    $('div',{className:'metrics axis111-metrics'},
 metric('NET WORTH CHANGE',signed(q.wealthChange),scope?'Household view only':q.priorWealthChange===null?'Recorded change':v6Sign(money(q.wealthChange-q.priorWealthChange))+' vs prior month',q.wealthChange===null?'':q.wealthChange<0?'negative':'positive'),
 metric('INVESTMENT CONTRIBUTION',q.wealth?signed(q.wealth.returns):'—',scope?'Household view only':q.priorReturns===null?'Valuation + recorded earnings':v6Sign(money(q.wealth.returns-q.priorReturns))+' vs prior month',q.wealth?q.wealth.returns<0?'negative':'positive':'')),
    v7Line('Trading & valuation change',v6Sign(q.wealth.valuation)),v7Line('Recorded investment income',v6Sign(q.wealth.income)),
    v7Line('Other wealth movements',v6Sign(q.wealth.other)),
    hint18('Investment contribution includes earnings that may already appear in net savings.'))}]:[]),
   ...(q.b?[{name:'Prior month',content:stack18(axis25BarChart(['income','expense','savings'].map((k,i)=>({label:['Income','Expenses','Savings'][i],values:[q.a[k],q.b[k]]})),{label:'Monthly review comparison'}),axis47Legend([['var(--accent)','Selected month'],['var(--muted)','Prior month']]))}]:[])
  ],renderCard:(x,i,current)=>$('article',{key:x.name,className:'axis32-slide review25','aria-hidden':i!==current},x.content)})),
 $('p',{className:'fine'},q.a.count+' recorded movements · '+(q.b?'Compared with '+q.prior.from.slice(0,7):'Prior-month comparison unavailable')+(q.limited?' · History begins after month start.':'')+'. Recorded history is not proof of completeness.'),
 q.valuationIssues>0&&$('p',{className:'warning'},'Historical prices may be incomplete or stale; net worth and investment figures are estimates.')):$('p',{className:'fine'},'No recorded movements for this completed month and owner. No financial conclusions are generated.'),
 $('div',{className:'page-actions'},button('Review activity',()=>drill(),'text'),button('Compare months',()=>app.setState({analyticsTab:'compare',v7ComparisonMode:'month',v7CompareA:q.key,v7CompareB:q.prior.from.slice(0,7),analyticsMatchDays:false}),'text',{disabled:!q.b})))),
 !!q.a.count&&card('Monthly observations','',q.notes.length?observations25(app,q):$('p',{className:'fine'},'No qualifying observations.'),!scope&&!q.reserve&&$('small',{className:'fine'},'Reserve benchmark unavailable without three preceding fully purpose-classified months.')),
 !!q.a.count&&card('Budget review','Current household limits applied to this month',q.budget.configured?reviewBudget25(q,drill):$('small',null,'No positive monthly limits configured.'),v7Line('Net spending outside tracked limits',usd(q.budget.unlimited)),scope&&$('small',{className:'fine'},'Owner spending is compared with shared household limits.'),button('Open monthly budget',()=>app.go('budget',{budgetPeriod:'month',selectedMonth:q.key,householdOwner:scope}),'text'),q.changes.length>0&&fold('Category spending changes',...q.changes.map(x=>$('div',{className:'cash-row',key:x.category},button(x.category,()=>drill(x.category),'text'),$('strong',{className:x.delta<0?'positive':'negative'},v6Sign(x.delta)))))),
 !scope?$(Axis111MonthChecklist,{key:q.key,app,month:q.key}):card('Month-end checklist','Household review only',button('Open household review',()=>app.setState({householdOwner:''}),'secondary')));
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
function computeAxis44Income(s,accounts,from,to){
 const ids=new Set(accounts.map(a=>a.id)),ctx=v102Context(s),byKind={},byAccount={},byMonth={},rows=[];let unattributed=0;
 for(const t of s.transactions){if(t.product40&&accounts.some(a=>a.marketOnly))continue;if(t.type!=='income'||t.date<from||t.date>to)continue;const e=v102Effective(s,t,ctx),a=v90Hierarchy(s)?v90Activity(s,t,ctx.loans):null,c=catName(s,t),posted=ids.has(t.account),fallback=a?a.type==='Income'&&a.category==='Investments'&&!a.excluded:['Interest','Dividends','Dividend','Rewards','Investment Rewards'].includes(c);
 if(e?!ids.has(e.earningsSourceAccount):!(posted&&fallback))continue;
 const kind=e?.earningsKind|| (a?v107EarningKind(a.subcategory):({Interest:'interest',Dividend:'dividend',Dividends:'dividend'}[c]))||'unclassified',source=e?.earningsSourceAccount||t.account;
 if(!e)unattributed++;
 const month=t.date.slice(0,7);byKind[kind]=(byKind[kind]||0)+t.amount;byAccount[source]=(byAccount[source]||0)+t.amount;byMonth[month]=(byMonth[month]||0)+t.amount;rows.push({id:t.id,amount:t.amount,date:t.date,kind,source});
 }
 const rounded=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,money(v)]));
 return {total:money(rows.reduce((n,t)=>n+t.amount,0)),count:rows.length,unattributed,byKind:rounded(byKind),byAccount:rounded(byAccount),byMonth:rounded(byMonth),rows};
}
function axis44IncomePanel(app,r){
 const s=app.state.data,q=v7Cached(s,JSON.stringify(['axis44-income',r.accounts.some(a=>a.marketOnly),r.accounts.map(a=>a.id),r.from,r.to]),()=>axis44Income(s,scope29(s,r.accounts),r.from,r.to)),names=new Map(r.accounts.map(a=>[a.id,a.name])),labels={interest:'Interest',dividend:'Dividends',staking:'Staking',lending:'Lending',unclassified:'Other / unclassified'},ordered=Object.entries(q.byMonth).sort(([a],[b])=>a.localeCompare(b));
 return card('Investment income',r.from+' → '+r.to,$('div',{className:'big'},usd(q.total)),$('small',null,q.count+' recorded income movements · excludes trading gains'),
 q.count?$('div',{className:'stack'},...Object.entries(q.byKind).sort((a,b)=>b[1]-a[1]).map(([k,v])=>v7Line(labels[k]||k,usd(v))),
 fold('Income by source account',...Object.entries(q.byAccount).sort((a,b)=>b[1]-a[1]).map(([k,v])=>v7Line(names.get(k)||'Unavailable account',usd(v)))),
 fold('Monthly income',...ordered.slice(-12).reverse().map(([k,v])=>v7Line(k,usd(v))),ordered.length>12&&$('small',null,'Most recent 12 months with recorded income. Download for full selected period.')),
 button('Download income breakdown (CSV)',()=>downloadReport(['Date','Source account','Income type','Amount'],q.rows.map(t=>[t.date,names.get(t.source)||t.source,labels[t.kind]||t.kind,t.amount]),'axis-investment-income'),'text')):$('p',{className:'fine'},'No investment income recorded in this scope.'),
 v7Line('Separately posted financial fees',usd(r.earnings.fees)),q.unattributed>0&&$('small',{className:'fine'},q.unattributed+' movements use their posting account because source attribution is absent.'),
 Math.abs(q.total-r.earnings.income)>.005&&$('p',{className:'fine'},'Income breakdown differs from the performance report. Review recorded classifications.'),
 $('small',{className:'fine'},'Recorded receipts only, including income paid into another account when source attribution exists. Not a yield or forecast. Investment gains already include applicable income; do not add it again.'));
}

function axis79Items(s,accounts,end=iso(),allCash=false){return axis80Memo(s,['items',end,allCash,accounts.map(a=>a.id).sort()],()=>axis80ItemsCompute(s,accounts,end,allCash));}
function axis80ItemsCompute(s,accounts,end,allCash){const ids=new Set(scope29(s,accounts).map(a=>a.id)),l=axis80Snapshot(s,end).l,by=new Map();for(const h of l.holdings)if(ids.has(h.account)){const x=by.get(h.symbol)||{symbol:h.symbol,name:products40(s).find(p=>p.id===h.symbol)?.name||h.symbol,value:0,basis:0,color:axis101AssetColor(h.symbol)};x.value+=h.value;x.basis+=h.basis;by.set(h.symbol,x);}if(allCash||accounts.length===1&&groups29(s).some(g=>g.a.id===accounts[0].id)){
 const cash=cash33(s,accounts,l.cash);if(cash>0)by.set('Cash',{symbol:'Cash',name:'Available balance',value:cash,basis:cash,color:'var(--positive)'});
 }const total=[...by.values()].reduce((n,h)=>n+Math.max(0,h.value),0);return [...by.values()].map(h=>({...h,value:money(h.value),weight:total?100*Math.max(0,h.value)/total:0})).sort((a,b)=>b.value-a.value||a.symbol.localeCompare(b.symbol));}
function axis79AssetCards(s,accounts,items,end=iso()){if(!items.length)return [];return axis80Memo(s,['asset-cards',end,accounts.map(a=>a.id).sort(),items],()=>axis80AssetCardsCompute(s,accounts,items,end));}
function axis80AssetCardsCompute(s,accounts,items,end){const ids=new Set(scope29(s,accounts).map(a=>a.id)),symbols=new Set(items.filter(x=>x.symbol!=='Cash').map(x=>x.symbol)),l=axis80Snapshot(s,end).l,p=v7Cached(s,'axis79-daily-'+end,()=>lendingPerformanceRows(s,performanceData(s,1,end).rows)),daily=new Map(),basis=new Map(),purchases18=new Map(),transferred18=new Set(),realized=new Map(),prices=new Map(),income=new Map(),earnings=new Map(),ctx=v102Context(s),add=(m,k,v)=>m.set(k,(m.get(k)||0)+v);
 for(const h of l.holdings)if(ids.has(h.account)&&symbols.has(h.symbol))add(basis,h.symbol,h.basis);
 for(const a of accounts){const q=accountInvestmentSummary(s,a,l);for(const h of [...q.holdings,...q.closed])if(symbols.has(h.symbol))add(realized,h.symbol,h.realized||0);}
 for(const y of p)if(ids.has(y.account)&&symbols.has(y.symbol)){const rs=daily.get(y.symbol)||[];rs.push(y);daily.set(y.symbol,rs);}
 for(const t of axis20Ordered(s)){if(t.date>end)break;if(symbols.has(t.symbol)&&['buy','sell','price'].includes(t.type)&&t.price>0){if(!prices.has(t.symbol))prices.set(t.symbol,new Map());prices.get(t.symbol).set(t.date,{date:t.date,observed:axis13Observation(t),price:t.price});}if(symbols.has(t.symbol)){if(t.type==='buy'&&ids.has(t.account))add(purchases18,t.symbol,t.amount+(t.fee||0));if(t.type==='asset_transfer'&&ids.has(t.account)!==ids.has(t.to))transferred18.add(t.symbol)}if(t.type!=='income')continue;const e=v102Effective(s,t,ctx);if(!e||!ids.has(e.earningsSourceAccount))continue;const explicit=String(t.earningsSourceAsset||'').toUpperCase(),m=/^IBKR paid cash dividend \| ([A-Z0-9.\-]+)$/.exec(t.note||'')||/\bDIV:([A-Z0-9.\-]+)\(/.exec(t.note||''),sym=explicit||String(m?.[1]||'').toUpperCase();if(symbols.has(explicit))add(earnings,explicit,t.amount);if(t.date>=end.slice(0,4)+'-01-01'&&symbols.has(sym)&&['dividend','staking','lending','interest'].includes(e.earningsKind)){const x=income.get(sym)||{};x[e.earningsKind]=money((x[e.earningsKind]||0)+t.amount);income.set(sym,x);}}
 return items.map(x=>{if(x.symbol==='Cash')return {...x,isCash:true,end};const list=[...(prices.get(x.symbol)?.values()||[])],last=list.at(-1),rs=daily.get(x.symbol)||[],age=last?Math.round((Date.parse(end)-Date.parse(last.observed))/86400000):null,cost=basis.get(x.symbol)??x.basis??0,real=money(realized.get(x.symbol)||0),unreal=money(x.value-cost),earned=money(earnings.get(x.symbol)||0);return {...x,end,basis:cost,lifetimeRate:!transferred18.has(x.symbol)&&purchases18.get(x.symbol)>0?100*money(real+unreal+earned)/purchases18.get(x.symbol):null,realized:real,unrealized:unreal,earnings:earned,total:money(real+unreal+earned),price:last?.price,age,quote:last?.observed,prior:list.findLast(p=>p.observed<last?.observed),previousQuote:rs.find(y=>y.openingQuote)?.openingQuote,day:rs.length&&last&&age===0&&!rs.some(y=>y.stale||y.openingStale)?money(rs.reduce((n,y)=>n+(y.values.at(-1)||0)-y.income,0)):null,carried:age>0||rs.some(y=>y.stale||y.openingStale),spark:list.filter(q=>q.observed>=dayShift(end,-30)).filter((q,i,v)=>i===v.length-1||q.observed!==v[i+1].observed),income:income.get(x.symbol)||{}};});}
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
const axis163DailyPct=x=>!x.isCash&&Number.isFinite(x.day)&&Number.isFinite(x.value)&&x.value>0?100*x.day/x.value:null;
function axis163SortAssets(cards,mode='value',direction='desc'){
 const metric=x=>!['day','percent','value'].includes(mode)?(Number.isFinite(metric18(x,mode))?metric18(x,mode):null):mode==='day'?(!x.isCash&&Number.isFinite(x.day)?x.day:null):mode==='percent'?axis163DailyPct(x):Number.isFinite(x.value)?x.value:null;
 return cards.slice().sort((a,b)=>{const x=metric(a),y=metric(b);if(x===null||y===null){if(x!==y)return x===null?1:-1;}else if(x!==y)return direction==='asc'?x-y:y-x;return a.symbol.localeCompare(b.symbol);});
}

function axis79AllocationView(app,items,chosen,pick,accounts,end,{historical=false,region,onSelect}={}){const rows=v88Treemap(items.filter(x=>x.value>0)),map=$('div',{className:'v91-map v110-holdings-map',role:'group','aria-label':historical?'Historical allocation treemap':'Portfolio allocation treemap'},...rows.map((r,i)=>$('button',{type:'button',key:r.symbol,className:'v91-tile v110-holding-tile'+(chosen&&chosen.symbol!==r.symbol?' v91-dim':'')+(chosen?.symbol===r.symbol?' v91-active':''),'aria-label':(productSymbol40(r.symbol)?r.name:r.symbol)+' '+pct(r.weight),'aria-pressed':chosen?.symbol===r.symbol,style:tileBox22(r,pref181(i,r.color)),onClick:()=>pick(r)},tileLabel22(r,r.symbol===lendingSymbol?'USDC Lending':productSymbol40(r.symbol)?r.name:r.symbol,r.weight)))),raw=targets18(app,axis79AssetCards(app.state.data,accounts,items,end)),sortKey=historical?'axis163HistoricalSort':'axis163Sort',dirKey=historical?'axis163HistoricalDirection':'axis163Direction',selectKey=historical?'intelAllocationSelected':'axis57Holding',stored=app.state[sortKey]||pref18(sortKey),mode=['value','day','percent','total','lifetime','return','weight','income','drift'].includes(stored)?stored:'value',direction=(app.state[dirKey]||pref18(dirKey))==='asc'?'asc':'desc',cards=axis163SortAssets(raw,mode,direction),change=(nextMode,nextDirection)=>{store18(sortKey,nextMode);store18(dirKey,nextDirection);const first=axis163SortAssets(raw,nextMode,nextDirection)[0];app.setState({[sortKey]:nextMode,[dirKey]:nextDirection,[selectKey]:first?.symbol||''});},account=axis79ScopeId(axis13Scope(app.state.data,app.state),app.state);return allocation181(app,items,rows,map,chosen,pick,accounts,end,historical,region,onSelect,account,cards,mode,direction,change)}
function axis57Holdings(app,items,chosen,pick,account){const accounts=axis13Scope(app.state.data,app.state,account);return axis79AllocationView(app,items,chosen,pick,accounts,iso(),{onSelect:symbol=>app.setState({axis57Holding:symbol})});}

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
function axis60OverlapPanel(app){const z=app.state,a=z.axis60OverlapA||'',b=z.axis60OverlapB||'',field=(key,label,value)=>$('label',{className:'field'},$('span',null,label),$('textarea',{rows:4,value,placeholder:'AAPL, 5.2',onChange:e=>app.setState({[key]:e.target.value})}));let q=null,error='';if(a.trim()&&b.trim())try{q=axis60Overlap(a,b)}catch(e){error=e.message}return fold('ETF holdings overlap · manual comparison',$('small',{className:'fine'},'Paste security identifiers and percentage weights from each fund issuer on the same date. Use the same identifier convention. Inputs are temporary, not saved. No fund holdings are fetched or assumed.'),field('axis60OverlapA','Fund A holdings',a),field('axis60OverlapB','Fund B holdings',b),error&&$('p',{className:'negative'},error),q&&$('div',{className:'stack'},v7Line('Input coverage A / B',pct(q.a)+' / '+pct(q.b)),v7Line('Minimum observed weighted overlap',pct(q.rows.reduce((n,x)=>n+x.value,0))),...q.rows.slice(0,6).map(x=>v7Line(x.symbol,pct(x.value))),q.rows.length>6&&fold('More overlapping holdings',...q.rows.slice(6).map(x=>v7Line(x.symbol,pct(x.value))))));}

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
   spending?$('div',{className:'stack spend32'},$('h3',null,'Available to spend'),spending.m.ready?$('strong',{className:'big'},usd(spending.m.available)):spendAction32(app,spending.b,spending.m),fold('Spending calculation',axis110SpendCard(app,true))):hint18('Select all owners and all cash accounts for household spending capacity.'),
   $('h3',null,'Projected cash balance'),
   lending.value>0&&$('div',{className:'v7-note'},v7Line('Redeemable lending outside cash forecast',usd(lending.value)),$('small',{className:'fine'},'Owner-scope recorded lending is separate from forecast starting cash. Redeem first and record the withdrawal to an eligible cash account. '+(lending.stale?'Recorded lending valuation is stale.':''))),
   axis25Lines([{label:'Scheduled balance',values:p.points.map(x=>x.value),color:'var(--accent)'}],p.points.map(x=>x.date),'Projected cash after scheduled transactions'),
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
  const replacement=new Map();for(const t of next.transactions){const q=affected.get(t.id);if(!q)continue;const prev=recordMap.get(t.id)||{},history={activity_type:q.a.type,activity_category:q.a.category,activity_subcategory:q.a.subcategory,category:prev.category,subcategory:prev.subcategory,changed_at:stamp};replacement.set(t.id,{...prev,transaction_id:t.id,date:t.date,source_account:s.accounts.find(a=>a.id===t.account)?.name||'',account_owner:v107Owner(s,t),category:t.category,subcategory:'',activity_type:q.a.type,activity_category:q.category,activity_subcategory:q.sub,...(q.category==='Reimbursements'?{reimbursed_expense_subcategory:''}:{}),local_classification_history:[...(prev.local_classification_history||[]),history]});}
  next.classificationMetadata={...next.classificationMetadata,records:[...records.map(x=>replacement.get(x.transaction_id)||x),...[...replacement].filter(([k])=>!recordMap.has(k)).map(([,x])=>x)]};
  next.categories=registry.filter(x=>x.name!==c&&!(type==='Expense'&&x.name===refundPrefix+c));next.budgets=type==='Expense'?s.budgets.filter(x=>x.category!==c):s.budgets;next.rules=(s.rules||[]).filter(x=>x.category!==c&&x.category!==refundPrefix+c);delete next.lastImport;
 }else throw Error('Unknown category operation.');
 validate(next);return next;
}

class Axis63CategoryAdmin extends R.Component{
 constructor(p){super(p);this.state={type:'Expense',create:false};}
 render(){
 const {app,s}=this.props,h=v90Hierarchy(s),type=this.state.type,ids=loanIds(s),counts=new Map(),missing=axis63MissingRows(s);
 for(const t of s.transactions){if(t.type==='price')continue;const a=v90Activity(s,t,ids),k=a.category==='Reimbursements'&&type==='Expense'?a.subcategory:a.type===type?a.category:null;if(k)counts.set(k,(counts.get(k)||0)+1);}
 const submit=(action,cat)=>e=>{e.preventDefault();try{if(app.state.data!==s)throw Error('Ledger changed. Reopen categories.');const f=Object.fromEntries(new FormData(e.currentTarget)),next=axis63CategoryChange(s,type,cat||f.name,f.sub,action);app.structure(next,action==='create'?'Category created.':'Subcategory added.');this.setState({create:false});}catch(err){app.notify(err.message);}};
 const remove=c=>{try{if(app.state.data!==s)throw Error('Ledger changed. Reopen categories.');if(!confirm('Delete '+c+'? '+(counts.get(c)||0)+' activities (including linked reimbursements) will move to Missing category. Transactions and amounts are retained. Category budgets and matching rules will be removed. Database Health will flag affected records until reclassified. Continue?'))return;app.structure(axis63CategoryChange(s,type,c,'','delete'),'Category deleted. Review missing classifications in Database Health.');}catch(e){app.notify(e.message);}};
 const editable=type!=='Other Movement';const removeSub=(c,u)=>{try{if(app.state.data!==s)throw Error('Ledger changed. Reopen categories.');const n=axis65SubcategoryAffected(s,type,c,u).length;if(!confirm('Delete '+c+' / '+u+'? '+n+' activities will need a new subcategory. Parent category, budget and all financial records remain unchanged. Continue?'))return;app.structure(axis63CategoryChange(s,type,c,u,'delete-subcategory'),'Subcategory deleted. Review missing classifications in Database Health.');}catch(e){app.notify(e.message);}};
 const entries=Object.entries(h[type]||{}).map(([c,subs])=>$('div',{className:'v7-note',key:c},$('div',{className:'cash-row'},$('div',null,$('b',null,c),$('small',null,(counts.get(c)||0)+' activities · '+subs.length+' subcategories')),editable&&!(type==='Income'&&c==='Investments')?button('Delete',()=>remove(c),'danger text',{'aria-label':'Delete category '+c}):$('small',null,'Protected')),fold('Subcategories',...subs.map(u=>$('div',{className:'cash-row',key:u},$('span',null,u),axis65CanDeleteSub(type,c,subs,u)?button('Delete',()=>removeSub(c,u),'danger text',{'aria-label':'Delete subcategory '+c+' / '+u}):$('small',null,'Protected'))),editable&&$('form',{className:'stack',onSubmit:submit('subcategory',c)},field('New subcategory','sub'),$('button',{type:'submit',className:'btn secondary'},'Add subcategory')))));
 return $('div',{className:'stack'},card('Activity categories','Manage income and expense categories; financial operations are protected.',$('div',{className:'segmented'},...['Expense','Income','Other Movement'].map(k=>button(k,()=>this.setState({type:k,create:false}),type===k?'selected':'text'))),missing.length>0&&button('Review '+missing.length+' missing classifications ›',()=>app.go('dataHealth'),'secondary'),editable&&button(this.state.create?'Cancel new category':'+ Create category',()=>this.setState({create:!this.state.create}),'primary'),this.state.create&&$('form',{className:'stack',onSubmit:submit('create')},field('Category name','name'),field('First subcategory','sub'),$('button',{type:'submit',className:'btn secondary'},'Create category')),...entries),button('Undo structural change',()=>app.undoStructure(),'text'));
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

App.prototype.modal=function(){const m=this.state.modal;if(m?.kind==='house40'||m?.kind==='accounts'&&!members40(this.state.data).length)return dialog40(this,'Household',setup40(this));
 if(m?.kind==='product40')return productEditor40(this,m);
 if(m?.kind==='post40'&&m.op==='reward')return this.earningsAndActivityEditor();
 if(m?.kind==='post40')return entry40(this,m);
 if(m?.kind==='catalog40')return catalog40(this,m);
 if(m?.kind==='transactions'&&m.item?.product40)return productReview40(this,m.item);
 if(m?.kind!=='accountIdentity64')return this.earningsAndActivityEditor();const app=this,s=this.state.data,a=s.accounts.find(x=>x.id===m.item?.id);if(!a)return null;return $('div',{className:'overlay',onClick:e=>{if(e.target===e.currentTarget)app.close()}},$('section',{className:'modal',role:'dialog','aria-modal':'true','aria-label':'Edit account identity'},$('div',{className:'modal-head'},$('h2',null,'Edit account identity'),button('✕',()=>app.close(),'text',{'aria-label':'Close dialog'})),$('form',{className:'stack',onSubmit:async e=>{e.preventDefault();if(app.saving)return;try{if(app.state.data!==s)throw Error('Ledger changed. Reopen the editor.');const f=Object.fromEntries(new FormData(e.currentTarget)),next=axis64Rename(s,a.id,f);await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.close();app.notify('Account identity saved. Balances and history unchanged.');}catch(err){app.notify(err.message);}}},accountViews192(s,a),field('Nickname / display name','name',{value:a.name}),...axis64IdentityExtra(a),!loanAccount(a)&&choices40(a),$('p',{className:'fine'},'Previous names remain import aliases. No transaction, account ID, opening balance or verification is changed.'),$('div',{className:'form-actions'},button('Cancel',()=>app.close()),$('button',{type:'submit',className:'btn primary'},'Save account identity')))));}

function axis65MissingClassification(s,t,a=v90Activity(s,t)){return (!v90Valid(s,a)&&(!a.excluded||a.category===axis63Missing||[axis63Missing,axis65MissingSub].includes(a.subcategory)))||v82MetaIndex(s).get(t.id)?.reimbursed_expense_subcategory===axis65MissingSub;}
function axis65CanDeleteSub(type,c,subs,u){return ['Income','Expense'].includes(type)&&!(type==='Income'&&c==='Investments')&&subs.length>1&&subs.includes(u);}
function axis65SubcategoryAffected(s,type,c,u){const ids=loanIds(s),meta=v82MetaIndex(s);return s.transactions.filter(t=>{if(t.type==='price')return false;const a=v90Activity(s,t,ids);return a.type===type&&a.category===c&&a.subcategory===u||type==='Expense'&&a.category==='Reimbursements'&&a.subcategory===c&&meta.get(t.id)?.reimbursed_expense_subcategory===u;});}
function axis65DeleteSubcategory(s,type,c,u){const h=v90Hierarchy(s),m=s.classificationMetadata,subs=h?.[type]?.[c]||[];if(!axis65CanDeleteSub(type,c,subs,u))throw Error('Keep at least one subcategory. Core accounting classifications are protected.');const kind=type==='Income'?'income':'expense',remaining=subs.filter(x=>x!==u),affected=new Set(axis65SubcategoryAffected(s,type,c,u).map(t=>t.id)),meta=v82MetaIndex(s),tx=new Map(s.transactions.map(t=>[t.id,t])),stamp=new Date().toISOString(),ids=loanIds(s);
 const records=(m.records||[]).map(r=>{if(!affected.has(r.transaction_id))return r;const a=v90Activity(s,tx.get(r.transaction_id),ids),history={activity_type:a.type,activity_category:a.category,activity_subcategory:a.subcategory,category:r.category,subcategory:r.subcategory,reimbursed_expense_subcategory:r.reimbursed_expense_subcategory,changed_at:stamp};return {...r,subcategory:axis65MissingSub,...(a.category==='Reimbursements'?{reimbursed_expense_subcategory:axis65MissingSub}:{activity_subcategory:axis65MissingSub}),local_classification_history:[...(r.local_classification_history||[]),history]};});
 const next={...s,classificationMetadata:{...m,activity_hierarchy:{...h,[type]:{...h[type],[c]:remaining}},category_hierarchy:{...m.category_hierarchy,[kind]:{...m.category_hierarchy[kind],[c]:remaining}},records}};validate(next);return next;}

function axis65Children(e){return R.Children?R.Children.toArray(e.props.children).filter(Boolean):(e.children||[]).flat(Infinity).filter(Boolean);}
function axis65Tabs(app,key,options,content){
 const current=options.some(([k])=>k===app.state[key])?app.state[key]:options[0][0];
 const label={axis65HealthTab:'Database health tools',axis65BackupTab:'Vault and backup tools',axis65SyncTab:'Synchronization tools'}[key]||'Import and export tools';
 return stack18(tabs181(label,options,current,k=>app.setState({[key]:k})),...content(current))
}
function axis78AuditPanel(s,transactionId=null,app=null){const all=s.activityAudit||[],rows=(transactionId?all.filter(r=>r.transactionId===transactionId):all).slice().reverse(),page=transactionId?0:Math.max(0,Math.min(app.state.axis78AuditPage||0,Math.ceil(rows.length/30)-1)),visible=rows.slice(page*30,page*30+30),show=v=>v===null?'Not present':JSON.stringify(v,null,2),entry=r=>fold(r.at.slice(0,16).replace('T',' ')+' UTC · '+r.kind+' · '+(r.after?.transaction?.note||r.before?.transaction?.note||r.transactionId),v7Line('Source',r.source),fold('Before',$('pre',{style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},show(r.before))),fold('After',$('pre',{style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},show(r.after))));if(transactionId)return rows.length?fold('Activity change history · '+rows.length,...visible.map(entry),rows.length>30&&$('small',null,'Most recent 30 changes. Full history is available in Database Health.')):null;return card('Activity change history',rows.length+' recorded changes · encrypted with the ledger',$('p',{className:'fine'},'Records activity creation, edits, deletion and reversals from this release onward, including tracked classification details. Initial imported history and automated price snapshots are not logged; earlier changes cannot be reconstructed. Historical IDs may refer to removed accounts. Encrypted backups and full portable exports retain this history.'),...visible.map(entry),!rows.length&&$('p',{className:'fine'},'No recorded changes since activity history was introduced.'),rows.length>30&&$('div',{className:'page-actions'},button('Newer',()=>app.setState({axis78AuditPage:page-1}),'secondary',{disabled:page===0}),v7Line('Page',String(page+1)+' / '+Math.ceil(rows.length/30)),button('Older',()=>app.setState({axis78AuditPage:page+1}),'secondary',{disabled:(page+1)*30>=rows.length})));}

App.prototype.dataHealth=function(){return axis65Tabs(this,'axis65HealthTab',[['checks','Checks'],['integrity','Integrity'],['reports','Reports'],['history','History']],tab=>{if(tab==='history')return [axis78AuditPanel(this.state.data,null,this)];const c=axis65Children(this.dataHealthSections());return tab==='checks'?c.slice(0,2):tab==='integrity'?[c[2],c[4]]:[c[3]];});};
const axis66BackupLimit=100000000;
App.prototype.backupTools=function(){const app=this,z=this.state,linked=window.FolioVault.linked(),busy=!!(z.busy||z.axis66Restoring);return axis65Tabs(this,'axis65BackupTab',[['backup','Backup'],['restore','Recovery'],['advanced','Security']],tab=>{
 if(tab==='backup')return [card('Encrypted backup','Save a portable copy of your current ledger.',v7Line('Local vault','Unlocked · encrypted storage'),v7Line('Cloud sync',linked?'Connected':'Not connected'),button('Export encrypted backup',()=>app.export(),'primary',{disabled:busy}),$('p',{className:'fine'},'Keep the encrypted file outside this browser. You will need its original vault password; sync credentials and market API keys are not included.')), $(AxisRecoveryPanel,{key:'recovery-points'})];
 if(tab==='restore')return [card('Recovery status',linked?'Cloud synchronization connected':'Local workspace',linked?$('p',{role:'status',className:'fine'},'Verification is available. Restoring is blocked while connected to protect your other devices. Do not unlink or reset just to test a backup.'): $('p',{className:'fine'},'Verify the backup first and export your current ledger before replacing it.'),button('Export current encrypted backup',()=>app.export(),'secondary',{disabled:busy})), $(Axis31BackupVerifier,{key:'backup-verifier'}),card('Restore encrypted backup','Replaces the current local ledger. A recovery point is saved first.',linked?$('p',{className:'fine'},'Restore unavailable while synchronization is connected.'):$('form',{onSubmit:e=>app.restore(e),className:'stack'},$('label',{className:'field'},$('span',null,'Encrypted JSON backup'),$('input',{name:'backup',type:'file',accept:'.json,application/json',required:true,disabled:busy})),field('Backup password','backupPassword',{type:'password'}),$('button',{className:'btn primary',type:'submit',disabled:busy},z.axis66Restoring?'Restoring…':'Restore backup')),$('small',{className:'fine'},'Maximum file size: 100 MB. Restore does not restore sync credentials.'))];
 return [card('Vault security','Local encrypted storage',button('Lock vault',()=>window.FolioVault.lock(),'primary',{disabled:busy}),button('Request persistent storage',async()=>{try{const ok=await navigator.storage?.persist?.();app.notify(ok?'Persistent storage granted. Keep backups anyway.':'Persistent storage unavailable. Keep encrypted backups.')}catch{app.notify('Persistent storage unavailable.')}},'secondary'),$('p',{className:'fine'},'Persistent storage reduces the risk of automatic browser eviction; it is not a replacement for encrypted backups.')),fold('Reset workspace · advanced',$('p',{className:'fine'},linked?'Reset is disabled while cloud sync is connected.':'These actions replace your current records. A fresh recovery point is required before replacement. Export an encrypted backup first.'),button('Clear portfolio',()=>app.clearPortfolio(),'danger',{disabled:busy}),button('Erase all records',()=>{if(confirm('Erase current records?'))app.reset(empty())},'danger',{disabled:linked||busy}),button('Load sample data',()=>{if(confirm('Replace records with illustrative demo data?'))app.reset(demo())},'secondary',{disabled:linked||busy}))];
});};

App.prototype.syncPanel=function(){return axis65Tabs(this,'axis65SyncTab',[['connection','Connection'],['diagnostics','Diagnostics'],['storage','Storage']],tab=>{const c=axis65Children(this.syncSections()),base=axis65Children(c[0]);return tab==='connection'?[base[0]]:tab==='diagnostics'?[base[1],window.FolioVault.linked()&&$(Axis76ConflictReview,{app:this})]:[c[1]];});};

App.prototype.exchange=function(){return axis65Tabs(this,'axis65ExchangeTab',[['import','Import'],['export','Export']],tab=>{const c=axis65Children(this.exchangeSections());return tab==='import'?c.slice(0,-1):c.slice(-1);});};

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
    if(app.state.page!=='cashflow')app.go('cashflow',{householdOwner:'',flow181:'forecast',cashflowAccount:''});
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
 function axis110SpendCard(app,compact=false){
  const z=app.state,{b,r,g,m,horizon}=spending24(z.data,z);
  const field=(label,value,key)=>$('label',{className:'field'},$('span',null,label),$('input',{'data-reserve':key,type:'number',inputMode:'decimal',min:0,max:1e10,step:'0.01',value,onChange:e=>app.setState({[key]:e.target.value})}));
  return $( 'div',{className:compact?'stack spend32':'card stack spend32'},
   !compact&&$('h2',null,'Available to spend'),
   !compact&&hint18('Household · next '+horizon+' days · excludes future income'),
   z.page!=='cashflow'&&pick18('Spending horizon',String(horizon),[30,60,90].map(n=>[String(n),n+' days']),v=>app.setState({cashflowHorizon:+v,date18:''})),
   !compact&&m.ready&&$('div',{className:'big '+(m.shortfall>0?'negative':'positive')},usd(m.available)),
   !m.ready&&(!compact||z.page!=='cashflow')&&spendAction32(app,b,m),
   m.ready&&v7Line('Daily guide · '+horizon+' days',usd(Math.floor(Math.round(m.available*100)/horizon)/100)),m.shortfall>0&&$('p',{className:'negative'},'Reserve / obligations shortfall: '+usd(m.shortfall)),
   v7Line('Active accessible cash & savings',usd(b.cash)),b.overdraft>0&&v7Line('Overdrafts',usd(b.overdraft)),v7Line('Credit card balance',usd(b.cardDebt)),b.pending?.length>0&&$('p',{className:'warning'},b.pending.length+' unresolved payment(s) from the past 30 days included in reserves. Review Cash flow.'),
   v7Line('Upcoming payments after card adjustments',b.obligations===null?'—':usd(b.obligations)),
   v7Line('Emergency reserve',m.reserve===null?'Not set':usd(m.reserve)),v7Line('Additional savings commitments',m.commitments===null?'Not set':usd(m.commitments)),
   fold('Reserve assumptions & calculation',field('Emergency reserve ($)',r,'axis110Reserve'),$('p',{className:'fine'},b.suggestedReserve===null?'No automatic reserve estimate: three complete months with fully classified spending purposes are required. Enter your own amount.':'Suggested reserve: three months of recorded gross essential spending ('+usd(b.suggestedReserve)+'). Edit if needed.'),
   field('Additional savings commitments ($)',g,'axis110Commitments'),$('p',{className:'fine'},b.goals?b.goals+' recorded goal(s); '+usd(b.linkedGoals)+' in linked active cash accounts toward targets, counted once per account. Enter only commitments not already covered by emergency reserve or scheduled outflows, including any manual goals. No automatic earmarking.':'No recorded goals. Enter any additional cash commitments not already reserved or scheduled.'),
   v7Line('Scheduled card payments already covered by card debt',usd(b.coveredCardPayments)),v7Line('Confirmed outgoing occurrences',String(b.scheduled)),
   $('p',{className:'fine'},'Includes eligible brokerage cash. Market holdings, lending, restricted accounts and future receipts are excluded. Current card debt is reserved in full; scheduled payments to that card consume the same reserve before adding further outflows. Transfers between eligible accounts do not reduce household cash. Unscheduled future expenses and unknown restrictions are not included. Assumptions are session-only and never change financial records.'),
   button('Reset assumptions',()=>app.setState({axis110Reserve:undefined,axis110Commitments:undefined}),'text')),
   z.page!=='cashflow'&&button('Review cash flow',()=>app.go('cashflow',{flow181:'forecast',householdOwner:'',cashflowAccount:'',cashflowHorizon:horizon}),'text'));
 }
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
 
 App.prototype.health=function(){return $('div',{className:'stack'},health18(this),axis110SpendCard(this),this.financialHealthDetails());};

 // a read-only household briefing. Existing detail views remain canonical.
 function axis90Brief(s,asOf=iso(),settings={}){
  return axis80Memo(s,['briefing',asOf,settings.axis110Reserve,settings.axis110Commitments,settings.cashflowHorizon],()=>{
   const z={householdOwner:''},items=[],gaps=[],add=(id,priority,title,detail,value,page,extra={})=>items.push({id,priority,title,detail,value,page,extra});
   const month=asOf.slice(0,7),from=month+'-01',budget=axis121BudgetSummary(s,z,'month',month,asOf),recent=axis22Insights(s,z,asOf),health=axis121HealthSummary(s,z,asOf),ess=axis77EssentialSummary(s,z,health);
   const recorded=s.transactions.filter(t=>t.type!=='price'&&t.date<=asOf);
   const hasHistory=recorded.some(t=>t.date<from);
   if(!recorded.length)gaps.push('No recorded activity through this date.');
   if(!hasHistory)gaps.push('Opening history is insufficient for a monthly wealth comparison.');
   if(!recent.ready)gaps.push('Spending comparisons require four recorded 30-day windows.');
   if(!budget.limits.some(x=>x.limit>0))gaps.push('No positive monthly budget limits are configured.');
   if(window.AxisCashFlow){
    const p=axis14Projection(s,{...z,cashflowAccount:'',cashflowHorizon:30},asOf),route={householdOwner:'',cashflowAccount:'',cashflowHorizon:30};
    if(p.eligible.length&&p.firstShortfall)add('cash',0,'Projected cash shortfall',p.firstShortfall+' · recorded cash and confirmed schedules only',usd(p.low),'cashflow',route);
    else if(p.accountShortfalls.length){const x=p.accountShortfalls.slice().sort((a,b)=>a.low-b.low)[0];add('cash',x.low>=-1?3:0,x.low>=-1?'Minor balance discrepancy':'Individual account shortfall',(p.eligible.find(a=>a.id===x.account)?.name||'Cash account')+' · '+x.firstShortfall,usd(x.low),'cashflow',{...route,cashflowAccount:x.account});}
    const pending=overdue27(s,z,asOf).filter(e=>e.status!=='candidate');
    if(pending.length)add('unpaid',0,'Payments to check',pending.length+' unresolved in the last 30 days',usd(pending.reduce((n,e)=>n+e.amount,0)),'cashflow',{...route,flow181:'forecast'});
    const due=p.events.filter(e=>e.date<=dayShift(asOf,7)&&e.delta<0);
    if(due.length)add('due',1,'Upcoming planned cash outflows',due.length+' occurrence(s) in the next 7 days · confirmed schedules, not verified bills',usd(money(-due.reduce((n,e)=>n+e.delta,0))),'cashflow',route);
    if(p.invalid.length)add('schedule',1,'Excluded schedules','Inactive or unavailable accounts; forecast excludes these schedules',String(p.invalid.length),'cashflow',route);
    if(!p.eligible.length)gaps.push('No active accessible cash accounts for forecasting.');
    if(!p.events.length)gaps.push('No confirmed scheduled movements in the next 30 days; unscheduled spending is not projected.');
   }
   if(window.AxisCashFlow){
    const {b,m,horizon}=spending24(s,settings,asOf);
    if(b.eligible&&!b.invalid&&m.before!==null&&m.before<0)add('spend-headroom',0,'Cash not sufficient for recorded obligations','Review confirmed '+horizon+'-day outflows and recorded card debt; future income is excluded',usd(-m.before),'health');
    else if(m.ready&&m.shortfall>0)add('spend-headroom',1,'Reserve coverage needs review','Recorded cash after obligations is below your reserves',usd(m.shortfall),'health');
    else if(b.eligible&&!b.invalid&&!b.accountShortfalls&&!m.ready)add('spend-headroom',3,'Set spending reserve assumptions','Enter an emergency reserve and non-overlapping savings commitments to estimate available cash','Review','health');
   }
   const limits=budget.limits.filter(x=>x.limit>0&&budgetStatus34(x)!=='ok').sort((a,b)=>b.spent/b.limit-a.spent/a.limit||a.category.localeCompare(b.category));
   if(limits.length){const x=limits[0];add('budget',x.spent>x.limit?0:1,x.spent>x.limit?'Monthly budget exceeded':x.spent===x.limit?'Monthly budget limit reached':'Monthly budget nearing limit',(limits.length===1?'Net spending this month':limits.length+' categories at 90% or more · net spending this month'),usd(x.spent)+' / '+usd(x.limit),'budget',{budgetPeriod:'month',selectedMonth:month});Object.assign(items.at(-1),{spent:x.spent,limit:x.limit,category:x.category});}
   if(recent.recentCount&&recent.now.savings<0)add('cashflow',1,'Spending exceeds income','Recorded net cash-flow activity · '+recent.from+' to '+recent.to,usd(recent.now.savings),'analytics',{analyticsTab:'insights',axis46InsightsView:'recent'});
   else if(recent.recentCount&&recent.now.savings>0)add('cashflow',2,'Positive recorded surplus','Income less net expenses · last 30 completed days',v6Sign(recent.now.savings),'analytics',{analyticsTab:'insights',axis46InsightsView:'recent'});
   if(recent.unusual.length){const x=recent.unusual[0];add('unusual',1,'Unusual expenses',recent.unusual.length+' recorded expense(s) differ from historical samples; largest: '+x.category,usd(x.amount),'analytics',{analyticsTab:'insights',axis46InsightsView:'recent'});}
   if(ess&&ess.runway!==null)add('reserves',ess.runway<3?1:2,'Essential spending coverage','Cash only, after card debt and overdrafts; classified completed months'+(health.lending.value>0?' · potential coverage if redeemed: '+duration35(ess.potentialRunway):''),duration35(ess.runway),'health');
   else gaps.push('Essential spending coverage unavailable: complete spending-purpose classification and completed months are required.');
   if(health.lending.value>0)add('lending',health.lending.stale?1:3,'Redeemable lending','Recorded lending is separate from cash; redemption is not guaranteed'+(health.lending.stale?' · stale valuation':''),usd(health.lending.value),'health');
   if(window.AxisInvestment){
    const snapshot=marketSnapshot34(s,z,asOf),risk=axis23Risk(snapshot);
    if(risk.stale||risk.missing){add('prices',1,'Market prices need review',priceIssues34(s,snapshot),String(risk.stale+risk.missing),'valuations',{householdOwner:'',valuationCoverage:'scoped',valuationCoverageAccount:''});gaps.push('Market holdings have stale or missing prices.');}
    else if(risk.topOne>=40&&risk.invested>0)add('concentration',1,'Largest market position · '+risk.rows[0].symbol,'Household market holdings · 40% review threshold. Excludes cash and USDC Lending.',risk.topOne.toFixed(1)+'%','investments',{householdOwner:'',intelTab:'risk',...axis79ScopeUpdate('')});
   }
   const missing=axis63MissingRows(s).filter(t=>t.date<=asOf).length;
   if(missing)add('classification',1,'Missing classifications','Review before relying on category-based spending summaries',String(missing),'dataHealth');
   if(Math.abs(recent.detailResidual)>.005)add('consistency',0,'Report totals differ','Summary versus category detail · review recorded classifications',usd(recent.detailResidual),'dataHealth');
   const goals=axis43GoalRows(s,asOf);
   if(goals.some(x=>x.overlap||x.saved===null))add('goal-review',1,'Savings goal links need review','Missing account or overlapping linked savings',String(goals.filter(x=>x.overlap||x.saved===null).length),'plan',{planTab:'goals'});
   else if(goals.length){const complete=goals.filter(x=>x.complete).length;add('goals',complete?2:3,'Savings goal progress','Recorded progress, not a prediction of completion dates',complete+' / '+goals.length+' complete','plan',{planTab:'goals'});}
   const active=s.accounts.filter(a=>!a.archived&&!a.closed),unverified=active.filter(a=>!a.reconciledOn).length;
   if(unverified)add('reconcile',3,'Statement verification','Active accounts without a saved reconciliation date',String(unverified),'review',{autoTab:'center'});
   items.sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));
   return {asOf,items,gaps,review:items.filter(x=>x.priority<=1).length};
  });
 }
 function axis90BriefCard(app){
 const b=axis90Brief(app.state.data,iso(),app.state),levels=['Action required','Worth reviewing','Positive progress','Informational'],rows=b.items.slice(0,3).map(x=>({...x,symbol:x.id,label:x.category||x.title}));
 const slide=x=>$('article',{key:x.id,className:'axis32-slide axis93-insight','aria-label':x.title},$('small',{className:'axis100-insight-status '+(x.priority===0?'negative':x.priority===1?'warning':x.priority===2?'positive':'muted')},levels[x.priority]),$('h3',null,x.category?x.category+' budget':x.title),$('strong',{className:'axis93-value'},x.limit? budgetPct341(x.spent,x.limit):x.value),x.limit&&$('div',{className:'stack'},$('div',{className:'bar-track',role:'progressbar','aria-label':'Budget utilization','aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':Math.min(100,Math.max(0,100*x.spent/x.limit))},$('div',{className:'bar-fill',style:{width:Math.min(100,Math.max(0,100*x.spent/x.limit))+'%',background:x.spent>x.limit?'var(--danger)':'var(--warning)'}})),v7Line('Spent / budget',x.value),v7Line(x.spent>x.limit?'Over budget':'Remaining',usd(Math.abs(x.limit-x.spent)))),$('p',{className:'fine'},x.detail),button('Review details ›',()=>app.go(x.page,x.extra),'secondary'));
 return card('Financial briefing','Household · '+date341(b.asOf),rows.length?$(Axis79Carousel,{key:rows.map(x=>x.id).join('|'),rows,region:'Financial briefing carousel',unit:'insight',renderCard:slide}):$('p',{className:'fine'},'No observations available from the recorded information.'),b.items.length>3&&fold('More observations · '+(b.items.length-3),...b.items.slice(3).map(x=>v6Row(x.title,x.detail,x.value,()=>app.go(x.page,x.extra)))),b.gaps.length>0&&fold('Data limitations · '+b.gaps.length,...b.gaps.map((g,i)=>$('p',{key:i,className:'fine'},g))));
 }
 
 App.prototype.planning=function(){return $('div',{className:'stack'},axis90BriefCard(this),button('Monthly financial review ›',()=>this.go('analytics',{householdOwner:'',analyticsTab:'insights',axis46InsightsView:'month',axis45Month:axis111MonthShift(iso().slice(0,7),-1)}),'secondary'),this.planningMenu(),lazy18('Find advanced tools',()=>$(ToolFinder32,{app:this})));};
class ToolFinder32 extends R.Component{
 constructor(p){super(p);this.state={search:''}}
 render(){
  const terms={accountTools:'Rename, archive and cash eligibility',categoryTools:'Categories, subcategories and rules',dataHealth:'Check records and duplicates',valuations:'Review quotes and historical prices',exchangePage:'Import statements or export records',backupTools:'Create or restore a backup',sync:'Sync settings and recovery',loans:'Track loans and repayments',appearance:'Theme, charts and preferences'};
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
 function axis120ReimbursementPanel(app){
  const s=app.state.data,z=app.state,rows=v7Cached(s,'v12-receivables-'+v6Owner(z),()=>axis120Reimbursements(s,z)),scope=v6Scope(s,z),eligible=s.transactions.filter(t=>scope.has(t.account)&&t.type==='expense'&&t.date<=iso()&&v90Activity(s,t).type==='Expense'&&v90Valid(s,v90Activity(s,t))&&!v90Activity(s,t).excluded&&v82MetaIndex(s).has(t.id)).sort((a,b)=>b.date.localeCompare(a.date)),total=money(rows.filter(x=>!x.invalid).reduce((n,x)=>n+x.remaining,0));
  const search=String(z.axis120ReimburseSearch||'').trim().toLowerCase(),found=eligible.filter(t=>!search||[v89Description(t),t.category,t.date].some(v=>String(v).toLowerCase().includes(search))).slice(0,50);
  return card('Expected reimbursements','Explicitly tracked expenses · no receivable added to net worth', $('div',{className:'big'},usd(total)),v7Line('Outstanding claims',String(rows.filter(x=>x.remaining>0&&!x.invalid).length)),
  ...rows.filter(x=>x.remaining>0||x.invalid).slice(0,25).map(x=>$('div',{className:'v7-note',key:x.t.id},v7Line(v89Description(x.t)||x.t.category,usd(x.remaining)), $('small',null,x.t.date+' · Expected '+usd(x.expected)+' · Linked received '+usd(x.received)),x.invalid&&$('p',{className:'warning'},'Inconsistent claim or linked amounts; excluded from total.'),button('Inspect expense',()=>app.setState({modal:{kind:'transactionDetail',item:x.t}}),'text'))),
  rows.some(x=>x.remaining===0&&!x.invalid)&&fold('Completed reimbursements · '+rows.filter(x=>x.remaining===0&&!x.invalid).length,...rows.filter(x=>x.remaining===0&&!x.invalid).slice(0,50).map(x=>v7Line(v89Description(x.t)||x.t.category,usd(x.received)))),
  fold('Set expected reimbursement',$('p',{className:'fine'},'Choose an expense and enter the amount you expect back. Zero stops tracking. Only linked recorded reimbursements reduce the outstanding amount.'),
  $('label',{className:'field'},$('span',null,'Find expense'),$('input',{value:z.axis120ReimburseSearch||'',onChange:e=>app.setState({axis120ReimburseSearch:e.target.value,axis120ReimburseId:''})})),
  $('form',{onSubmit:async e=>{e.preventDefault();if(app.saving||app.state.data!==s)return;try{const f=Object.fromEntries(new FormData(e.currentTarget)),next=axis120MarkExpected(s,f.expense,Number(f.amount));if(!confirm('Update expected reimbursement? No cash or income will be recorded.'))return;await app.save(next);app.structuralUndo={before:s,after:app.state.data};app.setState({axis120ReimburseId:''});app.notify('Expected reimbursement updated. Undo available.');}catch(e){app.notify(e.message);}}},
   $('label',{className:'field'},$('span',null,'Expense'),$('select',{name:'expense',required:true,value:z.axis120ReimburseId||'',onChange:e=>app.setState({axis120ReimburseId:e.target.value})},$('option',{value:''},'Select expense…'),...found.map(t=>$('option',{key:t.id,value:t.id},t.date+' · '+(v89Description(t)||t.category)+' · '+usd(t.amount))))),
   $('label',{className:'field',key:z.axis120ReimburseId||'none'},$('span',null,'Expected amount ($)'),$('input',{type:'number',name:'amount',required:true,min:0,step:.01,max:found.find(t=>t.id===z.axis120ReimburseId)?.amount||undefined,defaultValue:rows.find(x=>x.t.id===z.axis120ReimburseId)?.expected??found.find(t=>t.id===z.axis120ReimburseId)?.amount??''})), $('button',{type:'submit',className:'btn primary',disabled:!z.axis120ReimburseId||app.saving},'Save expected amount'))),
  $('small',{className:'fine'},'Unlinked reimbursements are not assumed to be repayments. Link them using Reimbursement matching below. Older free-text reimbursable notes are not automatically treated as claims.'));
 }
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

 App.prototype.accountDetail=function(){
  const z=this.state,s=z.data,rows=grouped29(s).filter(a=>!loanAccount(a)&&v6OwnerMatch(a,z)&&(!a.archived||a.id===z.detailAccount)),group=groups29(s).find(g=>g.a.id===z.detailAccount),parent=groups29(s).find(g=>g.cash?.id===z.detailAccount||g.v?.id===z.detailAccount)?.a,i=rows.findIndex(a=>a.id===(parent?.id||z.detailAccount));
  const choose=value=>this.setState({detailAccount:value,detailHistoryPage:0,detailChartTab:'balance',detailGainMode:'total'});
  return $('div',{className:'stack'},parent&&button('Back to '+parent.name,()=>choose(parent.id),'secondary'),i>=0&&$('div',{className:'axis150-account-switch'},button('‹',()=>choose(rows[i-1].id),'secondary',{'aria-label':'Previous detail account',disabled:i===0}),$('label',{className:'field'},$('span',null,'Account'),$('select',{'aria-label':'Select detail account',value:rows[i].id,onChange:e=>choose(e.target.value)},...rows.map(a=>$('option',{key:a.id,value:a.id},a.name)))),button('›',()=>choose(rows[i+1].id),'secondary',{'aria-label':'Next detail account',disabled:i===rows.length-1})),i>=0&&!rows[i].virtualLending&&['Savings','HYSA','CD'].includes(rows[i].type)&&savingsCard191(s,rows[i]),group?coinbase29(this,group):this.individualAccountDetail(),i>=0&&accountProducts40(this,rows[i]));
 };

 // historical prices are explicitly fetched and reviewed; never run at startup.
 const axis160Today=()=>[iso(),new Date().toISOString().slice(0,10),new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort()[0];
 class Axis160History extends R.Component{
  constructor(p){super(p);this.state={symbol:'',from:'',to:'',busy:false,preview:null,message:'',accept:false};this.mounted=true;}
  componentWillUnmount(){this.mounted=false;this.controller?.abort();}
  get targets(){return v7Cached(this.props.app.state.data,'axis160-targets-'+axis160Today(),()=>window.AxisHistorical.targets(this.props.app.state.data,axis160Today()));}
  selection(){const t=this.targets.find(t=>t.symbol===this.state.symbol)||this.targets.find(t=>t.kind!=='manual')||this.targets[0];return {t,from:this.state.from||(t?.from||''),to:this.state.to||(t?.to||'')};}
  reset(p={}){this.setState({preview:null,accept:false,message:'',...p});}
  async keySave(key){
   const app=this.props.app;if(app.saving||app.quoteBusy||app.marketPrefsPending||this.state.busy)return;
   app.marketPrefsPending=true;this.setState({busy:true,message:''});
   try{await window.FolioVault.saveMarketPrefs({...window.FolioVault.marketPrefs(),historyKey:key});if(this.mounted)this.setState({message:key?'Historical key saved in the encrypted device vault.':'Historical key removed.'});}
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
   this.controller=new AbortController();this.setState({busy:true,preview:null,accept:false,message:'Requesting 0 / '+jobs.length+' windows…'});
   const rows=[],errors=[];let done=0;
   try{
    for(const job of jobs){
     if(this.controller.signal.aborted||!this.mounted)break;
     try{rows.push(...await H.fetchWindow(job,key,fetch,this.controller.signal));}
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
   return card('Fill missing prices','On demand · stocks / ETFs via Twelve Data · crypto via Coinbase Exchange',
    $('p',{className:'fine'},'Fetch completed daily closes for recorded holding periods, including sold assets. Existing price records are never replaced. Missing sessions remain missing; no prices are fabricated.'),
    $('details',null,$('summary',null,key?'Twelve Data key connected':'Set up historical stock & ETF prices'),$('p',{className:'fine'},'Free personal-use account. Your key stays in the encrypted device vault; requests send only the symbol, dates and key to Twelve Data. Crypto uses public USD pairs.'),
      $('a',{href:'https://twelvedata.com/register',target:'_blank',rel:'noopener noreferrer',style:{color:'var(--accent)'}},'Create a Twelve Data key'),
      $('form',{onSubmit:e=>{e.preventDefault();const form=e.currentTarget,k=form.elements.historyKey.value.trim();if(k){this.keySave(k);form.reset();}}},
      $('label',{className:'field'},$('span',null,'Twelve Data API key'),$('input',{name:'historyKey',type:'password',autoComplete:'off',maxLength:256,required:true})),
      $('div',{className:'page-actions'},$('button',{type:'submit',className:'btn secondary',disabled:busy},'Save historical key'),key&&button('Forget historical key',()=>this.keySave(''),'text',{disabled:busy})))),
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
 return alerts.length?$('section',{className:'alerts27','aria-label':'Needs attention'},...alerts.map(([title,value,path,route])=>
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
function home23(app,hero,...sections){
 const key='axis-home-layout-23',labels=new Map(homeOptions23);
 let order=app.state.home23;
 if(!order)try{order=JSON.parse(localStorage.getItem(key))}catch{}
 order=homeLayout23(order);
 const save=next=>{
  const layout=homeLayout23(next);
  try{localStorage.setItem(key,JSON.stringify(layout))}catch{app.notify('Layout applies to this session only.')}
  app.setState({home23:layout})
 };
 const options=[...order,...[...labels.keys()].filter(id=>!order.includes(id))];
 return $('div',{className:'stack v83-dashboard axis102-dashboard'},priorities27(app),hero,
  ...options.map(id=>{
   if(!order.includes(id))return null;
   const section=sections[homeOptions23.findIndex(([k])=>id===k)]();
   return section&&R.cloneElement?R.cloneElement(section,{key:id}):section
  }),
  fold('Customize Dashboard',hint18('Net worth stays at the top. Layout changes save on this device.'),
   ...options.map(id=>$('div',{key:id,className:'line181'},$('span',null,labels.get(id)),
    $('select',{'aria-label':labels.get(id)+' position',value:String(order.indexOf(id)+1),onChange:e=>{
     const next=order.filter(k=>k!==id),position=+e.target.value;
     if(position)next.splice(position-1,0,id);save(next)
    }},$('option',{value:'0',disabled:order.length===1&&order.includes(id)},'Hidden'),
     ...options.slice(0,order.length+Number(!order.includes(id))).map((_,i)=>$('option',{key:i,value:String(i+1)},'Position '+(i+1)))))),
   order.includes('summary')&&fold('Financial summary cards',...summary24.map(k=>{
    const visible=visibleCards24(app.state),checked=visible.includes(k);
    return $('label',{className:'check-label',key:k},$('input',{type:'checkbox',checked,disabled:checked&&visible.length===1,onChange:()=>changeCards24(app,checked?visible.filter(v=>v!==k):[...visible,k])}),k)
   })),
   button('Restore default layout',()=>{save([]);changeCards24(app,summary24)},'secondary')))
}

function spend18(s,z){
 const today=iso(),options=axis14Scope(s,z).filter(a=>a.type==='Checking'),account=options.find(a=>a.id===z.spendAccount18)||options[0];
 if(!account)return {options};
 const p=axis14Projection(s,{...z,cashflowAccount:account.id,cashflowHorizon:90},today),incomes=p.events.filter(e=>e.kind==='income'&&e.delta>0),pay=z.pay18||incomes[0]?.date||'',reserve=z.reserve18??'0',buffer=z.buffer18??'0',calc=A18.available(p,pay,reserve===''?NaN:+reserve,buffer===''?NaN:+buffer);
 return {options,account,p,incomes,pay,reserve,buffer,calc}
}
function spendView18(app,q){
 if(q.account&&overdue27(app.state.data,app.state).some(e=>e.account===q.account.id&&e.status!=='candidate'))return button('Review outstanding payments first',()=>app.go('cashflow',{cashflowAccount:q.account.id,flow181:'forecast'}),'secondary');
 if(!q.account)return hint18('Add an active checking account to estimate spending.');
 const {options,account,p,pay,reserve,buffer,calc}=q,update=k=>v=>app.setState({[k]:v});
 return stack18(pick18('Checking account',account.id,options.map(a=>[a.id,a.name]),id=>app.setState({spendAccount18:id,pay18:'',reserve18:'0',buffer18:'0'})),input18('Next payday',pay,update('pay18'),{type:'date',min:p.from,max:p.to}),hint18('Defaults to the next scheduled income. Confirm the date and reserves. Includes scheduled outflows through payday and excludes incoming money.'),input18('Savings set aside ($)',reserve,update('reserve18')),input18('Minimum cash buffer ($)',buffer,update('buffer18')),v7Line('Checking now',usd(p.start)),
 calc?stack18(...calc.bills.map(e=>v7Line(e.date+' · '+e.name,usd(e.delta))),v7Line('Scheduled outflows',usd(calc.due)),v7Line(calc.balance<0?'Shortfall':'Available',usd(Math.abs(calc.balance))),calc.balance>0&&v7Line('Daily guide through payday',usd(Math.floor(calc.balance*100/(1+(Date.parse(pay)-Date.parse(iso()))/86400000))/100)),hint18('Check for missing or already paid bills. Unscheduled card balances are excluded.')):hint18(p.invalid.length?'Resolve invalid schedules before using this estimate.':'Choose a date in the next 90 days and enter nonnegative reserves.'),button('Manage schedules ›',()=>app.go('cashflow',{flow181:'forecast',cashflowAccount:account.id}),'text'))
}
function dashboard18(app){
 if(!window.AxisCashFlow)return null;
 const z=app.state,s=z.data,day=iso(),owner=v6Owner(z),{b,m,horizon}=spending24(s,z);
 const summary=axis80Memo(s,['v18-brief',owner,day],()=>{
 const f=breakdown(s,v6Rows(s,z).filter(t=>t.date>=day.slice(0,7)+'-01'&&t.date<=day)),h=axis121HealthSummary(s,z),p=axis14Projection(s,{...z,cashflowHorizon:30,cashflowAccount:''}),due=p.events.filter(e=>e.delta<0&&e.date<=dayShift(day,7));
 return {f,h,due,alerts:p.invalid.length+p.accountShortfalls.length}
 });
 const {f,h,due,alerts}=summary;
 const open=(page,extra)=>button('View details ›',()=>app.go(page,extra),'text');
 const slides=[
 ['Available to spend',m.ready?usd(m.available):spendingIssue32(b,m),'Household · '+horizon+' days'+(m.shortfall?' · '+usd(m.shortfall)+' shortfall':''),()=>fold('See calculation & adjust',axis110SpendCard(app,true),lazy18('Checking through payday',()=>spendView18(app,spend18(s,z))))],
 ['Monthly savings',usd(f.income-f.expense),(owner||'Household')+' · '+(f.income>0?pct(100*(f.income-f.expense)/f.income)+' of income · month to date':'Month to date'),()=>open('analytics')],
 ['Upcoming payments',usd(due.reduce((n,e)=>n-e.delta,0)),(owner||'Household')+' · '+due.length+' scheduled · 7 days'+(alerts?' · '+alerts+' alerts in 30 days':''),()=>fold('Payment details',...due.map(e=>v7Line(e.date+' · '+e.name,usd(-e.delta))),open('cashflow',{flow181:'forecast',cashflowHorizon:30,cashflowAccount:''}))],
 ['Investment performance',null,(owner||'Household')+' · trading today',()=>open('investments',{intelTab:'overview',trading41:true,compare41:true,left41:'1',right41:'7',...axis79ScopeUpdate('')})],
 ['Financial runway',duration35(h.runway),(owner||'Household')+' · all net expenses · '+amt181(h.avgExpense)+' per month',()=>button('Household emergency coverage ›',()=>app.go('health'),'text')],
 ].map(([label,value,note,action])=>({label,value,note,action,symbol:label})).filter(x=>visibleCards24(z).includes(x.label));
 return $(Axis79Carousel,{key:slides.map(x=>x.label).join('|'),rows:slides,app,unit:'summary',region:'Financial summary',renderCard:(x,index,current)=>$('article',{className:'axis32-slide',hidden:index!==current,key:x.label},$('div',{className:'eyebrow'},x.label),x.value===null?(index===current?$(Daily18,{s,z}):null):$('strong',{className:'a18-big'},x.value),hint18(x.note),x.action())})
}
function Daily18({s,z}){
 const {rows,day}=trading27(s,z);
 const incomplete=rows.some(r=>r.daily.carried);
 return stack18($('strong',{className:'a18-big'},amt181(day,true)+(incomplete&&day!=null?' *':'')),hint18('Daily gain/loss · '+(incomplete?(day==null?'Missing prices':'Partial · see Investment overview'):'Includes positions sold today')))
}
// Cash and reinvested income, counted once by source. Principal and trading proceeds stay out.
const sources182=[
 ['hysa','HYSA interest','#267EA1'],['interest','Other interest','#7987C5'],
 ['dividend','Dividends','#16816C'],['staking','Staking','#9965AE'],
 ['lending','Lending','#C6882B'],['promo','Bonuses & promotions','#C35C76'],
 ['other','Other investment income','#78818A']
];
const incomeTabs182=[['month','Month'],['quarter','Quarter'],['year','Year'],['all','All']];
function incomeRecords182(s,z,today=iso()){
 const ctx=v102Context(s),inScope=new Map(ctx.rows.filter(a=>v6OwnerMatch(a,z)).map(a=>[a.id,a]));
 const indexed=new Map(axis44Income(s,[...inScope.values()],'0001-01-01',today).rows.map(x=>[x.id,x]));
 const out=[];
 for(const t of s.transactions){
  if(t.type!=='income'||t.date>today)continue;
  const a=v90Hierarchy(s)?v90Activity(s,t,ctx.loans):null;
  if(a&&(a.excluded||a.type!=='Income'))continue;
  const ref=indexed.get(t.id),src=ref?.source||t.account,account=inScope.get(src);
  if(!account)continue;
  const category=a?.category||catName(s,t),subcat=a?.subcategory||'';
  const promo=[category,subcat,...(!a&&t.category!=='Bonus'?[t.category]:[])].some(k=>/^(promotional rewards?|promotions?|(?:bank |account |sign.up |welcome |investment |referral |cash |promotional )?bonus(?:es)?)$/i.test(k))&&!/employment|salary|payroll/i.test(category);
  let kind=ref?.kind;
  if(promo&&(!kind||kind==='unclassified'))kind='promo';
  if(!kind&&['HYSA','Savings','CD'].includes(account.type)&&[category,subcat].some(k=>/^(?:(?:hysa|savings|bank) )?interest(?: income)?$/i.test(k)))kind='interest';
  if(!kind)continue;
  if(kind==='interest'&&account.type==='HYSA')kind='hysa';
  if(!sources182.some(([k])=>k===kind))kind='other';
  out.push({date:t.date,kind,amount:kind==="lending"?receipt19(s,t):t.amount,sourceId:src,account:account.name,symbol:t.earningsSourceAsset||t.symbol||'',id:t.id})
 }
 return out.sort((a,b)=>a.date.localeCompare(b.date))
}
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
function passive18(app,account){
 const z=app.state,today=iso(),owner=v6Owner(z);
 const allRows=axis80Memo(z.data,['income182',owner,today],()=>incomeRecords182(z.data,z,today));
 const rows=account?v7Cached(z.data,JSON.stringify(['income27',owner,account,today]),()=>allRows.filter(x=>scope29(z.data,[{id:account}]).some(a=>a.id===x.sourceId))):allRows;
 const captionAccount=account?grouped29(z.data).find(a=>a.id===account)?.name||'Selected account':owner||'All accounts';
 const r=analysisDates26(z,today),{period,year,unit}=r;
 const {groups,all}=axis80Memo(z.data,['income-series182',owner,account,r.from,r.to,r.end,unit],()=>incomeSeries182(rows,r));
 const selected=groups.find(x=>x.key===z.incomePick182&&!x.future),detail=selected||all;
 const change=state=>app.setState({incomePick182:'',...state});
 const choose=x=>unit==='year'?change({intelPeriod:'year',incomeYear182:x.key,quarter182:null}):change({incomePick182:selected===x?'':x.key});
 const max=Math.max(.01,...groups.map(g=>g.total)),n=groups.length;
 const format=d=>fmt181(d,{month:'short',day:'numeric',year:'numeric'});
 const caption=unit==='year'?'Tap a year to see its months.':unit==='day'?'Tap a day for its income.':'Tap a month for its income.';
 const bars=$('div',{className:'income182 '+(unit==='year'?'years182':unit==='day'?'days26':''),role:'group','aria-label':'Income by '+unit},
 ...groups.map(g=>{
  const short=unit==='year'?g.key:unit==='day'?g.key.slice(-2):fmt181(g.key+'-01',{month:n>6?'narrow':'short'});
  return $('button',{key:g.key,type:'button',disabled:g.future,onClick:()=>choose(g),'aria-pressed':g===selected,'aria-label':g.label+' · '+(g.future?'Future':usd(g.total)),title:g.label+' · '+usd(g.total)},
  $('span',{className:'bar182',style:{height:Math.max(g.total>0?3:1,Math.round(112*g.total/max))+'px'}},
  ...sources182.filter(([k])=>g.parts[k]>0).map(([k,label,c])=>$('i',{key:k,style:{background:c,flex:g.parts[k]}}))),
  $('span',null,short))
 }));
 const show=sources182.filter(([k])=>all.parts[k]);
 const elapsed=1+(Date.parse(today)-Date.parse(r.from))/86400000;
 return deck(
 hero(big181(captionAccount+' · '+(selected?(unit==='day'?format(selected.key):selected.label):period==='quarter'?'Q'+r.q+' '+year:period==='year'?year:incomeTabs182.find(([k])=>k===period)[1]),usd(detail.total),
  selected?'Period total '+usd(all.total)+' · '+format(r.from)+' – '+format(r.to):format(r.from)+' – '+format(r.to)),
  all.records.length?[bars,sub(selected?'Tap the selected bar again to see the period total.':caption)]:sub('No income recorded for this period.')),
 all.records.length>0&&box('Income sources',selected&&$('div',{className:'line181'},$('b',null,selected.label+' · '+usd(selected.total)),button('Clear',()=>change({}),'text')),
 proportions181(show.map(([k,label,c])=>[detail.parts[k],c])),
 ...show.map(([k,label,c])=>pair(dot181(c,label),usd(detail.parts[k]||0))),
 !detail.records.length&&sub('No income recorded for this period.'),
 detail.records.length>0&&incomeDetail41(z.data,detail,account,z),
 detail.records.length>0&&lazy18('Receipts · '+detail.records.length,()=>detail.records.slice().reverse().map(x=>pair([x.account+(x.symbol?' · '+(x.symbol===lendingSymbol?'USDC Lending':x.symbol):''),sub(format(x.date)+' · '+sources182.find(([k])=>k===x.kind)[1])],usd(x.amount))))),
 all.records.length>0&&period==='year'&&year===today.slice(0,4)&&!selected&&note('At this pace, estimated full-year income is '+usd(all.total*((Date.parse((+today.slice(0,4)+1)+'-01-01')-Date.parse(r.from))/86400000)/elapsed)+'. Partial history and one-time rewards affect this estimate.'),
 sub('Recorded receipts only. Income follows the source account.'),...lendingAccounts(z.data).filter(a=>!a.closed&&!a.archived&&v6OwnerMatch(a,z)&&(!account||a.parent===account)).map(a=>lazy18('Lifetime lending · '+a.name,()=>lendingCard19(z.data,a,true))))
}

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
function indicators32(s,h,amount){
 if(!h.months.length)return [];
 const snapshots=axis96LedgerSeries(s,h.months.map(m=>m.to)),cash=planningAccounts34(s),cards=s.accounts.filter(a=>a.type==='Credit card');
 const earnings=axis44Income(s,scope29(s,portfolioAccounts(s)),h.from,h.to).byMonth;
 const purposes=v90Hierarchy(s)?v82MetaIndex(s):null;
 const fixed=new Map();
 for(const t of s.transactions){
  if(t.type!=='expense'||t.date<h.from||t.date>h.to)continue;
  const key=t.date.slice(0,7),p=purposes?.get(t.id)?.spending_purpose;
  if(purposes){const a=v90Activity(s,t);if(a.excluded||a.type!=='Expense')continue}
  const q=fixed.get(key)||{amount:0,known:!!purposes};
  if(!['Fixed essentials','Variable essentials','Exceptional purchases','Personal and professional development','Discretionary spending'].includes(p))q.known=false;
  if(p==='Fixed essentials')q.amount+=t.amount;
  fixed.set(key,q)
 }
 return h.months.map((m,i)=>{
  const l=snapshots[i],key=m.from.slice(0,7),f=fixed.get(key);
  const balances=planningCash34(s,l),available=money(cash.reduce((n,a)=>n+(balances[a.id]||0),0)-cards.reduce((n,a)=>n+Math.max(0,-(l.balances[a.id]||0)),0));
  return {date:m.from,available,coverage:amount>0?Math.max(0,available)/amount:null,
   savings:axis12Rate(m.income,m.savings),fixed:f?.known?axis12Rate(m.income,f.amount):null,
   investment:m.expense>0?100*(earnings[key]||0)/m.expense:null}
 })
}
function trends32(s,h,amount){
 const rows=axis80Memo(s,['health-trends',h.to,amount],()=>indicators32(s,h,amount));
 if(!rows.length)return box('Monthly indicators',sub('A complete month of activity is needed for comparisons.'));
 const metric=(name,key,format=pct)=>$('tr',{key},$('th',{scope:'row'},name),...rows.map(r=>$('td',{key:r.date},r[key]==null?'—':format(r[key]))));
 return box('Monthly indicators',
  sub('Completed months · '+h.from.slice(0,4)+(h.from.slice(0,4)!==h.to.slice(0,4)?'–'+h.to.slice(0,4):'')),
  $('div',{className:'trend32',style:{'--months':rows.length}},$('table',{'aria-label':'Financial health trends'},
   $('thead',null,$('tr',null,$('th',{scope:'col'},'Household'),...rows.map(r=>$('th',{scope:'col',key:r.date},fmt181(r.date,{month:'short'}))))),
   $('tbody',null,metric('Cash after cards','available',v=>usd(v)),metric('Coverage','coverage',duration35),
    metric('Savings rate','savings'),metric('Fixed costs / income','fixed'),metric('Investment income / expenses','investment')))),
  fold('How to read these figures',sub('Cash is accessible month-end cash after overdrafts and card debt. Scheduled payments and future commitments are considered in Available to spend.'),
   sub('Emergency coverage divides each cash balance by the monthly spending baseline above. Savings rate divides net savings by income.'),
   sub('Fixed essentials use gross expenses with known spending purposes. Investment income uses recorded earnings from investment accounts divided by net expenses. A dash means incomplete classifications or no positive denominator.')))
}
function health18(app){
 const s=app.state.data,z=app.state;
 const {h,e,top,goal}=axis80Memo(s,['health18',iso()],()=>{
 const {h,e}=householdHealth32(s,iso()),top=holdings33(axis79Items(s,axis13Scope(s,{})),'market')[0],goal=axis43GoalRows(s).find(x=>!x.complete&&x.saved!==null);
 return {h,e,top,goal}
 });
 const amount=e?.coverage>=.999999&&e.avg>0?e.avg:h.avgExpense,months=z.runway18??'6',run=amount>0?Math.max(0,h.available)/amount:null;
 return health181(app,h,e,top,goal,amount,months,run);
}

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
function privacy18(app){
 return $('div',{className:'a18-shield',role:'dialog','aria-label':'Privacy mode','aria-modal':true},$('strong',null,'AXIS · Private'),hint18('Balances and activity hidden'),button('Show Axis',()=>app.setState({hidden18:false}),'primary',{autoFocus:true}))
}
function display18(app){
 const mode=app.state.density18||pref18('density','detailed');
 return card('Display preferences','Applies to this device',pick18('Screen density',mode,[['compact','Compact'],['detailed','Detailed']],v=>{store18('density',v);app.setState({density18:v})}),hint18('Use the eye icon under ••• to hide balances. Lock the vault when leaving this device.'))
}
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
 return {key,range:{activityYear:z.activityYear,activityMonth:z.activityMonth,activityFrom:z.activityFrom,activityTo:z.activityTo}}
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
function tabs181(label,arr,selected,change){
 return $('div',{className:'seg181 segmented-control',role:'group','aria-label':label},...arr.map(([v,t])=>button(t,()=>change(v),v===selected?'selected':'text',{key:v,'aria-pressed':v===selected})))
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
 button(z.panel181?'×':'•••',()=>app.setState({panel181:!z.panel181}),'text',{'aria-label':'Privacy and owner','aria-expanded':!!z.panel181}))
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
function analysisPeriod26(app,period,sub,account){
 const r=analysisDates26(app.state),change=patch=>app.setState({incomePick182:'',...patch});
 const label=axis13Scope(app.state.data,app.state,account).find(a=>a.id===account)?.name||'All accounts';
 const range=period==='year'?r.year:period==='quarter'?'Q'+r.q+' '+r.year:period==='month'?fmt181(r.from,{month:'short',year:'numeric'}):'All time';
 return fold($('span',{className:'scope35'},'Filters · '+label+' · '+range),tabs181(sub==='income'?'Income period':'Growth period',incomeTabs182,period,k=>change({intelPeriod:k})),
  $('div',{className:'filters27 '+period},period==='month'&&input20('Analysis month','month',r.from.slice(0,7),v=>change({analysisMonth26:v}),{max:iso().slice(0,7)}),
  ['quarter','year'].includes(period)&&$('div',{className:'line181 incomeSelect182'},
   pick18(sub==='income'?'Income year':'Performance year',r.year,r.years.map(y=>[y,y]),v=>change({incomeYear182:v,quarter182:null})),
   period==='quarter'&&pick18('Quarter',String(r.q),Array.from({length:r.maxQ},(_,i)=>[String(i+1),'Q'+(i+1)]),v=>change({quarter182:v}))),null))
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
 return axis80Memo(s,['growth33',scoped.map(a=>a.id),end],()=>{
  const start=end.slice(0,4)+'-01-01',prior=dayShift(start,-1),accounts=market33(scoped);
  const [before,now]=axis13Snapshots(s,accounts,[prior,end]),f=axis13Flows(s,accounts,start,end);
  const income=axis44Income(s,scope29(s,accounts),start,end),div=income.byKind.dividend||0,staking=income.byKind.staking||0;
  const market=money(now.value-before.value-f.flows.reduce((n,x)=>n+x.amount,0));
  const lending=money(products40(s).filter(p=>scoped.some(a=>a.id===p.parent)).reduce((n,p)=>n+balance40(s,p,end).total-balance40(s,p,prior).total,0)+groups.reduce((n,g)=>n+lending19(s,g.v,end).total-lending19(s,g.v,prior).total,0));
  return {div,staking,lending,other:money(income.total-div-staking),gain:money(market-income.total),total:money(market+lending),invalid:before.coverage.missing||now.coverage.missing||f.counts.missingTransfer,stale:before.coverage.stale||now.coverage.stale}
 })
}
function portfolioView40(s,z,account){
 if(['cash','all'].includes(z.view33)||z.view33==='market'&&axis13Scope(s,z,account).some(a=>features40(a).market))return z.view33;
 if(z.view33==='yield'&&axis13Scope(s,z,account).some(a=>a.features40?.lending||a.products40?.length||groups29(s).some(g=>g.v&&g.a.id===a.id)))return 'yield';
 const scoped=axis13Scope(s,z,account);
 return scoped.some(a=>a.features40?.lending)&&!scoped.some(a=>features40(a).market)?'yield':'market';
}
function portfolio181(app,accounts,account){
 const s=app.state.data,z=app.state,scoped=axis13Scope(s,z,account),custom=products40(s).filter(p=>scoped.some(a=>a.id===p.parent)),view=portfolioView40(s,z,account),items=holdings33(axis79Items(s,scoped,iso(),view==='all'),view),chosen=items.find(x=>x.symbol===z.axis57Holding),value=items.reduce((n,x)=>n+x.value,0);
 const l=totals29(s,axis80Snapshot(s).l),groups=groups29(s).filter(g=>g.v&&scoped.some(a=>a.id===g.a.id));
 const tabs=holdingsHeader41(app,scoped,view);
 if(view==='cash'){
  const eligible=planningAccounts34(s);
  return deck(tabs,box('Brokerage cash',...scoped.map(a=>{
   const use=eligible.some(v=>(v.brokerage34||v.id)===a.id);
   return v6Row(a.name,use?'Eligible for spending':'Outside spending forecast',usd(l.cash[a.id]||0),()=>app.openAccount(a),'accounts');
  }),sub('Cash balances include linked settlement accounts. Lending is shown separately.')));
 }
 if(view==='yield')return deck(tabs,
  !groups.length&&!custom.length&&box('Lending',sub('No lending history for this selection.')),
  custom.length>1?$(Axis79Carousel,{rows:custom.map(p=>({...p,label:p.name})),region:'Lending products',unit:'product',renderCard:p=>$('article',{className:'axis32-slide',key:p.id},productPanel40(app,p))}):custom.length?productPanel40(app,custom[0]):null,...groups.map((g,i)=>$('section',{key:g.a.id},groups.length>1&&$('h3',null,g.a.name),slide181({symbol:lendingSymbol,value:lending19(s,g.v).value,weight:value?100*lending19(s,g.v).value/value:0,standalone:true},app,g.a.id,false,i,groups.length))),
  button('Manage lending products',()=>app.open('catalog40'),'text'));
 const t=view==='all'&&(groups.length||custom.length)?growth33(s,scoped,groups,iso()):null;
 const pick=x=>app.setState({axis57Holding:chosen?.symbol===x.symbol?'':x.symbol});
 return deck(tabs,items.length?axis57Holdings(app,items,chosen,pick,account):box('Holdings',sub('No open positions.')),
 t&&fold('Combined growth · YTD',pair('Market gain after fees',t.invalid?'—':v6Sign(t.gain)),pair('Dividends',usd(t.div)),pair('Staking',usd(t.staking)),t.other!==0&&pair('Other income',usd(t.other)),pair('Lending · estimated',v6Sign(t.lending)),pair('Total growth · estimated',t.invalid?'—':v6Sign(t.total)),!!(t.invalid||t.stale)&&sub('Check missing or older recorded prices.')),
 fold('Gains and account details',pair('Unrealized gain / loss',v6Sign(items.reduce((n,x)=>n+(isYield40(x.symbol)?0:x.value-x.basis),0))),pair('Realized trading gain / loss',v6Sign(scoped.reduce((n,a)=>n+(l.realizedByAccount[a.id]||0),0))),account&&pair('Cash',usd(l.cash[account])),account&&pair('Total',usd(l.balances[account])),axis40InvestmentCoverage(app,account),button('Price coverage',()=>app.go('valuations',{valuationSymbol:'',valuationCoverage:'scoped',valuationCoverageAccount:account}),'text')),
 scoped.some(a=>features40(a).market)&&button('+ Buy / sell',()=>app.open('transactions',null,{type:'buy',account:account||undefined}),'secondary'))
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
 note(mode==='drift'?'Select one investment account to compare its targets in percentage points.':mode==='lifetime'?'Lifetime gains divided by all recorded purchases, including fees. External transfers prevent this calculation.':'Daily gain/loss ÷ current value shows today’s gain as a share of the position. Missing values sort last.'),
 button('Apply and remember',()=>{p.apply(mode,direction);p.close()},'primary'))))
 }
}
function allocation181(app,items,rows,map,chosen,pick,accounts,end,historical,region,onSelect,account,cards,mode,direction,change){
 const z=app.state,open=historical?'histSort181':'sort181',toggle=v=>app.setState({[open]:v});
 const val=items.reduce((a,x)=>a+x.value,0);
 return deck(box(null,$('div',{className:'line181 hold181'},$('h2',null,(historical?'Allocation':'Holdings')+' · '+usd(val)),null),
 rows.length?v110Chart(rows,map,historical?'ALLOCATION':'HOLDINGS'):null,
 cards.length>0&&$('div',{className:'sortrow181'},$('button',{type:'button',onClick:()=>toggle(true),'aria-label':historical?'Sort historical assets':'Sort assets'},'Sort assets by',$('b',null,metrics181[mode])),button(direction==='asc'?'↑':'↓',()=>change(mode,direction==='asc'?'desc':'asc'),'text',{'aria-label':historical?'Reverse historical asset sort':'Reverse portfolio asset sort'}))),
 z[open]&&$(Sort181,{mode,direction,apply:change,close:()=>toggle(false)}),
 $(Axis58Carousel,{key:[historical,end,accounts.map(x=>x.id),mode,direction,cards.map(x=>x.symbol)].join('|'),rows:cards,app,account,selected:chosen?.symbol||'',onSelect,region,historical}),
 chosen&&button('Clear selection',()=>pick(chosen),'text'),sub((items.some(x=>x.symbol==='Cash')?'Positive cash included. ':'Weights exclude cash. ')+'* Carried prices. Daily change divides the gain or loss by current value. Cash flows and income are excluded.'))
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
   fold('Earnings breakdown',...data.map((q,i)=>$('div',{key:groups[i].v.id},data.length>1&&$('h3',null,groups[i].a.name),
    pair('USDC claims',usd(q.parts.claim)),pair('Coinbase One payouts',usd(q.parts.payout)),pair('MORPHO at receipt',usd(q.parts.morpho)),q.parts.other?pair('Other rewards',usd(q.parts.other)):null,
    data.length>1&&q.apy&&pair('Earned APY',rate341(q.apy.rate*100)),q.advertised!=null&&pair('Advertised APY',rate341(q.advertised)),
    sub('USDC valued at $1. Reinvestments count as deposits.')))),
   ...groups.map(g=>button(groups.length===1?'Lending & earnings':g.v?.name,()=>app.openAccount(g.v),'secondary',{key:g.v?.id})));
 }
 const income=Object.values(x.income||{}).reduce((a,b)=>a+b,0),pctDay=axis163DailyPct(x),star=x.carried?'*':'';
 return $('article',{key:x.symbol,className:'axis32-slide box181 hero181 asset181','aria-label':x.symbol+' summary'},
 $('div',{className:'line181'},$('h2',null,x.symbol+' · '+pct(x.weight)),$('span',{className:'sr181'},(index+1)+' of '+count)),
 $('div',{className:'axis32-current big181'},$('span',null,historical?'Value at '+date341(x.end):'Current value'),$('strong',null,usd(x.value))),
 x.isCash&&sub('Positive brokerage cash · included in the account balance and excluded from trading returns.'),
 !x.isCash&&[x.spark.length>1?chart181([{label:'Unit price',dates:x.spark.map(p=>p.observed),values:x.spark.map(p=>p.price)}],x.symbol+' recorded unit price trend'):sub('More recorded prices are needed for a trend.'),
 pair('Daily gain/loss',$('span',{className:'daily36'},amt181(x.day,true),pctDay!=null&&$('small',{'aria-label':'Daily gain/loss as percentage of asset value'},rate341(pctDay,true)+star)),color181(x.day)),
 x.day!=null&&x.previousQuote&&x.previousQuote<dayShift(x.end,-1)&&sub('Compared with '+date341(x.previousQuote)),
 x.day==null&&sub(x.carried?'Latest price '+(date341(x.quote)||'unknown')+' · No daily comparison':'Daily comparison unavailable'),
 pair('Lifetime gain/loss',amt181(x.total,true),color181(x.total)),
 fold('Price, cost basis & earnings',pair('Income YTD',usd(income)),
 x.carried&&x.prior&&pair(['Unit price change',sub(date341(x.prior.observed)+' → '+date341(x.quote))],priceChange341(x.price-x.prior.price)),
 pair(historical?'Recorded price at '+date341(x.end):'Recorded unit price',x.price?displayPrice(x.price):'—'),sub((date341(x.quote)||'No recorded quote')+' · 30-day price trend'),pair('Cost basis',usd(x.basis)),pair('Realized P/L',amt181(x.realized,true)),pair('Unrealized P/L',amt181(x.unrealized,true)),pair('Lifetime attributed earnings',usd(x.earnings)),pair('Open position return',x.basis>0?pct(100*x.unrealized/x.basis):'—'),pair('Total return on purchases',Number.isFinite(x.lifetimeRate)?pct(x.lifetimeRate):'—'),x.drift!=null&&pair('Distance from target',x.drift.toFixed(2)+' points'),...Object.entries(x.income||{}).map(([k,v])=>pair(k+' YTD',usd(v)))),
 button(historical?'View current asset details ›':'View asset details ›',()=>app.go('assetDetail',{perfAccount:account,perfSelected:x.symbol,perfMode:'asset'}),'secondary')])
}
function meter181(value,limit,forecast=value,color='var(--accent)'){
 const max=Math.max(1,limit,forecast,value);
 return $('div',{className:'meter181'},$('i',{style:{background:color,width:100*Math.max(0,value)/max+'%'}}),forecast>limit&&$('b',{style:{left:100*limit/max+'%'}}))
}
function budgetGuide31(rows,daysLeft){
 if(!rows.length||daysLeft<1)return null;
 const remaining=money(rows.reduce((v,x)=>v+x.limit-x.spent,0));
 const daily=Math.floor(Math.max(0,Math.round(remaining*100))/daysLeft)/100;
 let risk=null;
 for(const x of rows){
  const over=money(x.forecast-x.limit);
  if(over>0&&(!risk||over>risk.over))risk={category:x.category,over,already:money(Math.max(0,x.spent-x.limit))};
 }
 return {daily,risk}
}
function savingsChange31(a,b){
 if(!b)return null;
 const income=money(a.income-b.income),spending=money(b.expense-a.expense);
 return {income,spending,change:money(income+spending)}
}
function budgetView181(app,b){
 const z=app.state,s=z.data,current=b.month===month()&&b.multiplier===1,days=+iso().slice(-2),total=new Date(Date.UTC(+month().slice(0,4),+month().slice(5),0)).getUTCDate();
 const rows=b.limits.map(x=>({...x,forecast:current?pace18(s,b,x.category,x.spent,days,total):x.spent})).sort((a,b)=>b.spent/Math.max(b.limit,1)-a.spent/Math.max(a.limit,1));
 const guide=current&&!v6Owner(z)&&budgetGuide31(rows,total-days+1);
 const risks=guide?rows.filter(x=>x.forecast>x.limit&&x.spent<=x.limit).sort((a,b)=>(b.forecast-b.limit)-(a.forecast-a.limit)):[];
 const sum=money(rows.reduce((v,r)=>v+r.forecast,0)),extra=current?[...fixed18(s,b)].filter(([k])=>!rows.some(x=>x.category===k)).reduce((n,x)=>n+x[1],0):0;
 const renderRow=x=>{
 const over=money(x.forecast-x.limit),status=budgetStatus34(x),c=status==='over'?'var(--danger)':status==='near'||over>0?'var(--warning)':'var(--positive)';
 return $('div',{key:x.category,className:'budget181'},pair($('b',null,x.category),usd(x.spent)+' / '+usd(x.limit)),meter181(x.spent,x.limit,x.forecast,c),$('div',{className:'line181'},sub(current?'Forecast '+usd(x.forecast):'Spent '+usd(x.spent)),$('b',{style:{color:c}},(current?'Projected ':'')+usd(Math.abs(over))+(over>0?' over':' left'))))
 };
 return deck(hero(big181(!rows.length?'Net spending':b.remaining<0?'Over budget':'Remaining budget',usd(rows.length?Math.abs(b.remaining):b.spent),rows.length?'Spent '+usd(b.tracked)+' of '+usd(b.limit)+' across '+rows.length+(rows.length===1?' category':' categories'):'No category limits yet'),
 rows.length>0&&meter181(b.tracked,b.limit,b.tracked,b.remaining<0?'var(--danger)':budgetStatus34({spent:b.tracked,limit:b.limit})==='near'?'var(--warning)':'var(--accent)'),pair('Outside the budget',usd(b.unlimitedSpending)),pair('Total net spending',usd(b.spent)),
 guide&&$('section',{className:'guide31','aria-label':'Monthly budget guide'},
  b.limit>0&&$('div',{className:'pace32'},pair('Budget used',budgetPct341(b.tracked,b.limit)),pair('Month elapsed',pct(100*days/total)),
   $('div',{className:'track32','aria-hidden':true},$('i',{style:{width:Math.max(0,Math.min(100,100*b.tracked/b.limit))+'%',background:b.tracked>b.limit?'var(--danger)':b.tracked/b.limit>days/total?'var(--warning)':'var(--accent)'}}),$('b',{style:{left:100*days/total+'%'}}))),
  pair('Daily budget left',usd(guide.daily)),
  risks.length>0&&fold('At risk by month end · '+risks.length,...risks.map(x=>v6Row(x.category,usd(x.spent)+' / '+usd(x.limit),usd(x.forecast-x.limit)+' over',()=>v82Drill(app,'expense',{activityFrom:b.from,activityTo:b.to,activityOwner:''},x.category)))),
  sub('Across categories with limits through month end, including today. Future bills are excluded.'),
  guide.risk&&$('p',{className:'warning'},guide.risk.category+' · '+(guide.risk.already>0?usd(guide.risk.already)+' over today. ':'')+usd(guide.risk.over)+' over at month end if this pace continues.'),
  guide.risk&&button('Review '+guide.risk.category,()=>v82Drill(app,'expense',{activityFrom:b.from,activityTo:b.to,activityOwner:''},guide.risk.category),'secondary'))),
 rows.length>0&&box(current?'Month-end estimates':'Category limits',...rows.slice(0,5).map(renderRow),rows.length>5&&fold('All other categories · '+(rows.length-5),...rows.slice(5).map(renderRow)),
 current&&note('Budgeted categories · projected '+usd(sum)+' · '+usd(Math.abs(sum-b.limit))+(sum>b.limit?' over budget.':' remaining.')),
 current&&Math.abs(b.unlimitedSpending)>.004&&pair('All spending projected',usd(sum+A18.estimate(b.unlimitedSpending,extra,days,total))),
 current&&fold('Forecast details',pair('Outside budget estimate',usd(A18.estimate(b.unlimitedSpending,extra,days,total))),pair('Surplus at income received',usd(breakdown(s,b.rows).income-sum-A18.estimate(b.unlimitedSpending,extra,days,total))),sub('Recorded fixed essentials count once. Other net spending follows the daily pace. Future income and bills are excluded.'))),
 v6Owner(z)&&sub(v6Owner(z)+' spending against shared household limits.'),sub(b.label+' · '+b.from+' → '+b.to+(b.multiplier>1?' · '+b.multiplier+' full monthly limits, not prorated':'')))
}
function duration35(months){
 if(!Number.isFinite(months))return '—';
 return months>=24?(Math.round(months*10/12)/10).toFixed(1)+' years':months.toFixed(1)+' months';
}
function health181(app,h,e,top,goal,amount,months,run){
 const valid=+months>=1&&+months<=120,need=valid&&run!==null?Math.max(0,amount*+months-h.available):null;
 const goalLine=(label,caption,value,cls='')=>pair([label,sub(caption)],value,cls);
 return deck(hero(big181(e?.coverage>=.999999&&e.avg>0?'Essential spending coverage':'Emergency coverage',duration35(run),'Household · '+usd(h.available)+' available · '+amt181(amount)+(e?.coverage>=.999999&&e.avg>0?' monthly essentials':' monthly net expenses')),e?.coverage>=.999999&&e.avg>0&&pair('Runway at all net expenses',duration35(h.runway)),run!==null&&valid&&meter181(run,+months,run,'var(--positive)'),
 $('div',{className:'line181'},'Goal (months)',input18('Months',months,v=>app.setState({runway18:v}),{min:1,max:120,step:1})),need===0?pair('Goal status',run>+months?'Goal exceeded':'Goal reached','positive'):pair('Still needed',amt181(need),'accent181'),button('Review savings plan',()=>app.go('plan',{planTab:'goals'}),'primary')),
 trends32(app.state.data,h,amount),fold('Other indicators',goalLine('Savings rate',h.months.length+' complete months',h.savingsRate==null?'—':pct(h.savingsRate),color181(h.savingsRate)),goalLine('Outstanding debt','Credit cards and other debt',usd(h.cardDebt+h.otherDebt)),goalLine('Largest holding',top?top.symbol:'No holdings',top?pct(top.weight):'—'),goalLine(goal?.g.name||'Savings goal',goal?'Goal '+usd(goal.g.target):'No active goal',goal&&goal.g.target?pct(100*goal.saved/goal.g.target):'—')))
}
function rebal181(app,account){
 if(!account)return box('Rebalance',hint18('Select one investment account to preview a contribution.'));
 const z=app.state,s=z.data,accounts=market33(axis13Scope(s,z,account)),r=axis80Memo(s,['rebalance181',v6Owner(z),account,iso()],()=>axis23Risk(marketSnapshot34(s,z,iso(),account),targetsFor26(s,account),{showTargets:true}));
 const amount=z.axis60Contribution??0,sales=!!z.sales18,rows=A18.trades(r,amount,sales,axis60Rebalance(r,amount)),view=z.preview181;
 const table=(rows||r.drift).slice().sort((a,b)=>b.actual-a.actual);
 const total=table.reduce((a,x)=>a+(x.change||0),0);
 return deck(hero($('div',{className:'big181'},$('span',null,'New contribution'),$('label',{className:'money181'},'$', $('input',{'aria-label':'Additional contribution ($)',value:amount,type:'number',inputMode:'decimal',min:0,max:1e9,step:.01,onChange:e=>app.setState({axis60Contribution:e.target.value===''?'':+e.target.value,preview181:false})})),sub('Portfolio after deposit · '+(Number.isFinite(amount)&&amount>=0?usd(r.invested+amount):'—'))),
 tabs181('Preview method',[['add','Add cash only'],['sell','Allow sales']],sales?'sell':'add',v=>app.setState({sales18:v==='sell',preview181:false})),sub(sales?'Model trades to reach target weights.':'Split cash in proportion to target shortfalls.')),
 box(view?'Projected allocation':sales?'Suggested trades':'Suggested purchases',
 rows&&table.length>0&&$('table',{className:'table181'},$('thead',null,$('tr',null,...['Asset','Now','Target',view?'After':sales?'Change':'Buy'].map(x=>$('th',{key:x},x)))),$('tbody',null,...table.map(x=>$('tr',{key:x.symbol},$('th',null,x.symbol),$('td',null,pct(x.actual)),$('td',null,x.target==null?'—':pct(x.target)),$('td',{className:x.change<0?'negative':'accent181'},view&&rows?pct(x.after):x.change?usd(x.change):'—'))))),
 rows?[pair('Net contribution',usd(total)),note(rows.filter(x=>x.change).slice(0,4).map(x=>x.symbol+' → '+pct(x.after)).join(' · ')||'Enter an amount to preview purchases.')]:note(r.stale||r.missing?'Refresh prices for this account before calculating purchases.':!r.invested?'Add a recorded holding to this account first.':!r.validTargets?'Set targets for this account · '+pct(r.weightTotal)+' assigned. Include every holding, even at 0%, and reach 100%.':'Enter a contribution from $0 to $1 billion.'),
 !rows&&(r.stale||r.missing)?button('Review prices',()=>app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:account}),'secondary'):!rows&&!r.validTargets&&button('Review allocation targets',()=>app.setState({intelAnalysisTab:'risk',intelTab:'analysis',tool41:'targets'}),'secondary')),
 rows&&button(view?'Show suggested amounts':'Preview new allocation',()=>app.setState({preview181:!view}),'primary'),sub('Preview only. Excludes cash, fees, taxes and trading limits. No orders are placed.'))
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
function flow181(app,p){
 const z=app.state,mode=z.mode18||'once',date=z.date18>=p.from&&z.date18<=p.to?z.date18:p.from,amount=z.cost18??'300',buffer=z.min18??'0',set=k=>v=>app.setState({[k]:v}),r=A18.scenario(p,date,mode==='pause'?0:amount===''?NaN:+amount,buffer===''?NaN:+buffer,mode);
 const kind=mode==='spread'?'Extra expenses per 30 days':mode==='pause'?'Pause scheduled income':mode==='monthly'?'Monthly outflow':'One-time expense',edit=!!z.edit181;
 return deck(hero(big181(kind,mode==='pause'?'Income paused':amount===''||+amount<0?'—':usd(+amount),(z.scenarioName181?z.scenarioName181+' · ':'')+(date?fmt181(date):'Select a date')),
 pick18('Account',p.account,[['','All accessible cash accounts'],...p.eligible.map(a=>[a.id,a.name])],set('cashflowAccount')),
 edit&&stack18(pick18('What changes?',mode,[['once','One-time expense or debt payoff'],['monthly','Additional monthly outflow'],['spread','Extra expenses spread over 30 days'],['pause','Pause scheduled income']],set('mode18')),fold('Optional description',input18('Description',z.scenarioName181||'',set('scenarioName181'),{type:'text',maxLength:60})),pick18('Forecast horizon',String(p.horizon),[30,60,90].map(v=>[String(v),v+' days']),v=>app.setState({cashflowHorizon:+v,date18:''})),input18('Start date',date,set('date18'),{type:'date',min:p.from,max:p.to}),mode!=='pause'&&input18(mode==='spread'?'Additional unplanned expenses per 30 days ($)':'Expense ($)',amount,set('cost18')),input18('Minimum desired cash balance ($)',buffer,set('min18')),button('Show preview',()=>app.setState({edit181:false}),'primary',{disabled:!r}))),
 r?box('Cash balance',$('div',{className:'line181'},dot181('var(--accent)','Current plan'),dot181('#338c9d',z.scenarioName181?'With '+z.scenarioName181:'Scenario')),
 $(CashComparison,{key:[p.account,p.to,date,mode,amount].join('|'),plan:p.points,scenario:r.points,start:date}),pair('Scenario low · '+fmt181(r.low.date),usd(r.low.value),r.low.value<0?'negative':''),pair('Minimum buffer',usd(+buffer)),pair(r.margin<0?'Below buffer':'Above buffer',usd(Math.abs(r.margin)),color181(r.margin))):note('Choose a date within this forecast and valid amounts.'),
 note('Preview only. No transaction will be recorded.'),!edit&&button('Change amount or date',()=>app.setState({edit181:true}),'primary'),r&&box('Forecast details',r.breach&&pair('First day below buffer',fmt181(r.breach)),pair('Ending cash',usd(r.end))),sub('Starts with recorded cash. Only scheduled events are included. Paying a debt here does not cancel scheduled payments.'),p.invalid.length>0&&note('Some schedules refer to unavailable accounts and were excluded.'))
}
function cashTabs181(app){
 return tabs181('Cash flow view',[['forecast','Forecast'],['scenario','Scenario']],app.state.flow181||'forecast',v=>app.setState({flow181:v,edit181:false}))
}
function day181(app,s,z,data,visible,amount,label,desc,page,pages,ids){
 const d=data.selected,day=d.date,eligible=visible.filter(x=>axis77DuplicateDraft(s,x)),repeat=t=>app.open('transactions',null,{...axis77DuplicateDraft(s,t),copied181:t.date});
 const controls=$('div',{className:'line181'},button('Add activity on '+day,()=>app.open('transactions',null,{type:'expense',date:day}),'text'),eligible.length>1&&button('Repeat…',()=>app.setState({repeat181:!z.repeat181}),'text'));
 return box(null,axis85DayHeading(app,data),app.splitPanel(),...visible.map(t=>$('div',{key:t.id,className:'dayentry181'},
 txRow182(app,s,t,ids,label,amount,desc),
 z.repeat181&&eligible.length>1&&eligible.includes(t)&&button('Repeat',()=>repeat(t),'text'))),
 !visible.length&&sub('No transactions match these filters.'),
 eligible.length>0&&button('Repeat '+(v89Description(eligible[0])||label(eligible[0])).slice(0,30),()=>repeat(eligible[0]),'primary'),
 day<=iso()&&s.accounts.some(k=>!k.archived&&!loanAccount(k))&&controls,
 pages>1&&$('div',{className:'line181'},button('Previous',()=>app.setState({activityPage:page-1}),'secondary',{disabled:!page}),sub((page+1)+' of '+pages),button('Next',()=>app.setState({activityPage:page+1}),'secondary',{disabled:page>=pages-1})))
}
function repeat181(editor,app,s,x,z,a,op,accounts,valid){
 const h=v90Hierarchy(s)[a.type]||{},file=z.receipt181,categories=Object.keys(h).filter(k=>!['Investments','Loans'].includes(k)||k===x.axisDuplicateClassification.category);
 const fields=(name,k,type,value,change,extra={})=>$('label',{className:'rfield181'},name,$('input',{name:k,type,value,onChange:e=>change(e.target.value),required:true,...extra}));
 const choose=(label,name,value,options,change)=>$('label',{className:'rfield181'},label,$('select',{name,value,onChange:e=>change(e.target.value),required:true},...options.map(([k,t])=>$('option',{key:k,value:k},t))));
 const similar=Number(z.amount)===Number(x.amount)&&z.account===x.account&&z.note===x.note;
 return $('form',{className:'deck181 repeat181',onSubmit:e=>app.v90SaveTransaction(e,a,op,z.detail,null,file)},
 hero($('div',{className:'big181'},$('span',null,'New '+a.type.toLowerCase()),$('label',{className:'money181'},'$', $('input',{name:'amount','aria-label':'Amount',type:'number',step:.01,min:.01,inputMode:'decimal',value:z.amount,required:true,onChange:e=>editor.setState({amount:e.target.value})})),sub('Copied from '+(x.copied181?fmt181(x.copied181):'recent activity')+' · '+(x.note||a.category))),
 fields('Date','date','date',z.tradeDate,v=>editor.setState({tradeDate:v}),{max:iso()}),
 choose('Account','account',z.account,accounts.flatMap(g=>g[1].map(o=>[o.value,o.label])),v=>editor.setState({account:v})),
 choose('Category','activity_category',a.category,categories.map(k=>[k,k]),v=>editor.setState({category:v,subcategory:h[v][0]||'',purpose:''})),
 choose('Subcategory','activity_subcategory',a.subcategory,(h[a.category]||[]).map(k=>[k,k]),v=>editor.setState({subcategory:v,purpose:''})),
 fields('Description','note','text',z.note,v=>editor.setState({note:v}),{maxLength:500,required:false})),
 box('Check before saving',sub(similar?'The amount, account and description match the original. Save only if this is a separate transaction.':'Review the date and amount. The original will stay unchanged.'),button('Save new '+a.type.toLowerCase(),undefined,'primary',{type:'submit','aria-label':'Save',disabled:!valid||app.saving})),
 box('Optional details',$('label',{className:'rfield181'},file?file.name:'Attach receipt', $('span',null,file?'Change':'＋'),$('input',{className:'file181',type:'file',accept:'application/pdf,image/jpeg,image/png',onChange:e=>editor.setState({receipt181:e.target.files[0]})})),file&&button('Remove attachment',()=>editor.setState({receipt181:null}),'text'),sub('JPEG, PNG or PDF up to 2 MB. Encrypted on this device only.'),a.type==='Expense'&&s.classificationMetadata?.spending_purposes?.length>0&&choose('Spending purpose','spending_purpose',z.purpose||'Unspecified',s.classificationMetadata.spending_purposes.map(k=>[k,k]),v=>editor.setState({purpose:v})),fold('Add a note',$('textarea',{maxLength:250,value:z.memo181||'',onChange:e=>editor.setState({memo181:e.target.value}),'aria-label':'Optional note'}),sub('Saved with the description.')),z.memo181&&$('input',{type:'hidden',name:'note',value:[z.note,z.memo181].filter(Boolean).join(' · ')})),button('Cancel',()=>app.close(),'secondary'))
}
function pref181(i,fallback){
 const theme=documentSafe181();
 return theme==='light'||!theme?['#5058b4','#327987','#7365af','#43688c','#378077','#65539e','#6a618a'][i%7]:fallback
}
function documentSafe181(){return typeof document==='undefined'?'':document.documentElement.dataset.theme}
function txRow182(app,s,t,ids,label,amount,desc){return $('button',{type:'button',className:'v83-tx','aria-label':label(t)+' '+amount(t)+' '+desc(t),onClick:()=>app.setState({modal:{kind:'transactionDetail',item:t}})},axis100ActivityIcon(s,t,ids),$('div',{className:'axis100-tx-copy'},$('div',{className:'v83-tx-top'},$('b',{className:'v89-tx-category'},label(t)),$('b',{className:'v89-tx-amount '+(amount(t).startsWith('+')?'positive':/^[−-]/.test(amount(t))?'negative':'')},amount(t))),$('small',{className:'v89-tx-description'},desc(t))))}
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
function budgetDashboard182(app){
 const s=app.state.data,today=iso(),m=today.slice(0,7);
 // Budget is always household-wide.
 const {b,days,points}=budgetSeries182(s,{page:'budget'},today);
 const amount=points.at(-1),limited=b.limits.length>0,over=limited&&b.remaining<0;
 const top=Math.max(1,b.limit,...points),bottom=Math.min(0,...points);
 const x=i=>6+308*i/days,y=n=>95-86*(n-bottom)/(top-bottom),c=over?'var(--danger)':'var(--accent)';
 const path=[0,...points].map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' ');
 const line=(a,b,color,dash)=>$('line',{x1:x(0),x2:x(days),y1:y(a),y2:y(b),stroke:color,strokeWidth:1.5,strokeDasharray:dash});
 const ratio=r=>r.limit>0?r.spent/r.limit:r.spent>0?Infinity:0;
 const sorted=b.limits.slice().sort((a,b)=>ratio(b)-ratio(a)||b.spent-a.spent);
 const bar=(r,main=false)=>{
  const used=ratio(r),status=budgetStatus34(r),high=status==='over',color=high?'var(--danger)':status==='near'?'var(--warning)':'var(--accent)';
  return $('div',{key:r.category,className:main?'meter191 overall191':'meter191'},
   !main&&$('div',{className:'labels191'},$('span',null,r.category),$('b',{style:{color:status!=='ok'?color:undefined}},usd(r.spent)+' / '+usd(r.limit),
    high&&$('small',{className:'over312'},usd(money(r.spent-r.limit))+' over'))),
   $('div',{className:'rail191',role:'img','aria-label':r.category+' · '+usd(r.spent)+' spent of '+usd(r.limit)},$('i',{style:{width:Math.min(100,Math.max(0,used*100))+'%',background:color}})));
 };
 const name=fmt181(today,{month:'long'}),caption=limited?usd(amount)+' of '+usd(b.limit):usd(amount)+' net spending';
 return $('section',{className:'box181 dashbudget182','aria-label':'Monthly budget'},
 $('div',{className:'line181'},$('h2',null,name+' budget'),button('View budget ›',()=>app.go('budget',{budgetPeriod:'month',selectedMonth:m}),'text')),
 sub('Household budget · all owners'),$('div',{className:'line181'},$('b',null,caption),limited&&$('b',{className:over?'negative':'positive'},usd(Math.abs(b.remaining))+(over?' over':' left'))),
 limited&&bar({category:'Household',spent:amount,limit:b.limit},true),
 ...sorted.slice(0,3).map(r=>bar(r)),
 sorted.length>3&&fold('More categories ('+(sorted.length-3)+')',...sorted.slice(3).map(r=>bar(r))),
 limited&&b.unlimitedSpending!==0&&sub(usd(b.unlimitedSpending)+' outside category limits'),
 fold('Spending trend',$('svg',{viewBox:'0 0 320 102',role:'img','aria-label':'Cumulative spending through '+fmt181(today)+' · '+caption},
 line(0,0,'var(--line)'),limited&&line(b.limit,b.limit,'var(--muted)','4 4'),limited&&line(0,b.limit,'var(--muted)','2 4'),
 $('path',{d:path+'L'+x(points.length)+' '+y(0)+'L6 '+y(0)+'Z',fill:c,opacity:.09}),
 $('path',{d:path,stroke:c,strokeWidth:2.6,fill:'none',strokeLinejoin:'round'}),$('circle',{cx:x(points.length),cy:y(amount),r:4,fill:c})),
 $('div',{className:'line181'},sub(fmt181(m+'-01')),sub('Through '+fmt181(today)),sub(fmt181(m+'-'+days))),
 sub(limited?'Household spending against daily pace and the monthly limit.':'Net household spending.')),!limited&&sub('Set limits in Budget to see category progress.'))
}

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
const shotKinds20=[['expense','Expense'],['income','Income'],['refund','Reimbursement'],['out','Transfer out'],['in','Transfer in']];
const norm20=x=>String(x||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function date20(line,ref){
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
 return {date,line:line.replace(m[0],'').replace(/^(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s*/i,'').trim()};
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
  }
  if(/^(?:available |current |opening |closing |statement |ending |total )?balance\b|^total\b|^transactions?$|^posted$|^activity$|^pending$|^this month$|^account summary/i.test(line))continue;
  if(/^[+\-]?\s*[\d,.]+\s*(?:USDC|BTC|ETH|MORPHO|SOL|ATOM|shares?)\b/i.test(line))continue;
  // Preserve a warning whenever a character repair changes the parsed number.
  const corrected=line.replace(/(\$\s*[-+]?\s*)([\dOo,]+\.([\dOo]{2}))(?!\w)/g,(_,prefix,value)=>prefix+value.replace(/[oO]/g,'0'));
  const repaired=corrected!==line;
  line=corrected;
  const amounts=[...line.matchAll(/(?:\(\s*)?[+\-]?\s*\$?\s*[+\-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}(?!\d)\s*\)?/g)];
  if(!amounts.length){
   if(line.length>2&&!/^\d{1,2}:\d{2}/.test(line))carry=line;
   continue;
  }
  const raw=amounts[0][0],amount=raw.replace(/[^\d.]/g,''),note=line.slice(0,amounts[0].index).trim()||carry||line.slice(amounts[0].index+raw.length).trim();
  const suffix=line.slice(amounts[0].index+raw.length).trim();
  const plus=raw.includes('+')||/^(?:(?:CR|credit)\b|\+)/i.test(suffix),minus=/[-(]/.test(raw)||/^(?:(?:DR|debit)\b|-)/i.test(suffix);
  const incoming=plus||(!minus&&/payroll|direct deposit|refund|lending withdrawal|reward|interest paid|received|(?:transfer|xfer) from/i.test(note));
  const transfer=/\b(?:transfer|xfer|lent usdc|lending withdrawal|card payment|payment thank you)\b/i.test(note);
  const kind=transfer?(incoming?'in':'out'):/refund|reimbursement/i.test(note)&&!minus?'refund':incoming?'income':'expense';
  const special=/\b(?:bought|sold|staking|buy|sell|conversion|morpho|trade)\b/i.test(note);
  pending={id:id(),source,file,date:date||ref,fallback:!date,note,amount,kind,category:'',sub:'',other:'',confidence:l.confidence,onHold:onHold||unposted48(line+' '+note),repaired,ambiguous:repaired||amounts.length>1||plus&&minus||!/[$]/.test(raw),unsigned:!plus&&!minus,special,checked:false};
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
function history21(s){
 const rev=axis140ViewRevision(s);
 if(rev?.reviewIndex)return rev.reviewIndex;
 const notes=new Map(),postings=new Map(),merchants=new Map();
 function add(map,key,t){if(!map.has(key))map.set(key,[]);map.get(key).push(t)}
 for(const t of s.transactions){
  if(t.type==='price')continue;
  const key=norm20(t.note);
  if(key.length>=3){add(notes,key,t);add(merchants,merchant26(t.note),t)}
  const x=axis87Draft(s,t);
  add(postings,x.date,x);
  if(x.type==='transfer'&&receiptDate(x)!==x.date)add(postings,receiptDate(x),x);
 }
 const index={notes,postings,merchants};
 if(rev)rev.reviewIndex=index;
 return index;
}
function suggest20(s,r){
 const note=norm20(r.note),index=history21(s),history=index.notes.get(note)||[];
 if(!history.length&&v90Hierarchy(s)&&['expense','income'].includes(r.kind)){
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
  return other&&posting331(s,other.id,'all')===other.id?{...r,other:other.id,suggestion:'Suggested transfer'}:r;
 }
 const categories=options20(s,r.kind),matches=new Map(),loans=loanIds(s);
 for(const t of history){
  if(t.account!==r.source||reviewed(t)||t.date>iso()||t.type!==(r.kind==='refund'?'income':r.kind))continue;
  const a=v90Hierarchy(s)?v90Activity(s,t,loans):{category:t.category,subcategory:''};
  if(a.excluded||v90Hierarchy(s)&&(r.kind==='refund'?a.category!=='Reimbursements':a.type!==(r.kind==='expense'?'Expense':'Income')))continue;
  const category=r.kind==='refund'?a.subcategory:a.category,sub=r.kind==='refund'?'':a.subcategory||'';
  if(Object.hasOwn(categories,category)&&(!categories[category].length||categories[category].includes(sub)))matches.set(JSON.stringify([category,sub]),{category,sub});
 }
 return matches.size===1?{...r,...matches.values().next().value,suggestion:'From history'}:r;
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
 const incoming=k=>['in','income','refund','sell'].includes(k);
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
  if(hits.length){
   const matches=hits.sort((a,b)=>a.rank-b.rank).map(h=>h.text);
   flags.set(r.id,matches[0]);details.set(r.id,matches);
  }
 }
 return flags;
}
// Convert common USD bank CSV layouts to editable drafts. Never trust supplied account IDs.
function csv28(text,ref,source,invert=false){
 const table=csvCells28(text.replace(/^\uFEFF/,'')),rows=[],issues=[];
 const dateKeys=['transaction date','date','posting date','posted date','post date','trans date','effective date'];
 const start=table.findIndex(row=>row.some(x=>dateKeys.includes(norm20(x))));
 if(start<0)throw Error('CSV needs a Date or Transaction Date column.');
 const header=table[start].map(norm20);
 const col=keys=>keys.map(k=>header.indexOf(k)).find(i=>i>=0)??-1;
 const date=col(dateKeys),desc=col(['description','transaction description','details','merchant','payee','name','memo','transaction']),value=col(['amount','transaction amount','amount usd','signed amount','usd amount']),debit=col(['debit','debits','withdrawal','withdrawals','debit amount','money out']),credit=col(['credit','credits','deposit','deposits','credit amount','money in']),status=col(['status','transaction status']),type=col(['type','transaction type','debit credit','credit debit']);
 const split=debit>=0&&credit>=0;
 if(desc<0||!split&&value<0)throw Error('CSV needs Description and either Amount or both Debit and Credit.');
 if([date,desc,...(split?[debit,credit]:[value])].some(i=>header.lastIndexOf(header[i])!==i))throw Error('Remove duplicate CSV column names first.');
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
  const stamp=date20(cells[date],ref),note=cells[desc];
  if(!stamp||stamp.line||!validPostingDate(stamp.date)||!note){bad();continue}
  let amount;
  const mode=norm20(cells[type]);
  if(split){
   const a=number(cells[debit]),b=number(cells[credit]);
   if(!Number.isFinite(a+b)||!!a===!!b){bad();continue}
   amount=b?Math.abs(b):-Math.abs(a);
  }else{
   amount=number(cells[value]);
   if(invert)amount=-amount;
   if(/^(?:debit|dr|withdrawal|purchase|sale|expense)$/.test(mode))amount=-Math.abs(amount);
   if(/^(?:credit|cr|deposit|refund|income)$/.test(mode))amount=Math.abs(amount);
  }
  if(!Number.isFinite(amount)||!amount){bad();continue}
  const transfer=/\b(transfer|xfer|card payment|payment thank you)\b/i.test(note+' '+mode);
  const kind=transfer?(amount<0?'out':'in'):amount<0?'expense':/refund|reimburse/i.test(note+' '+mode)?'refund':'income';
  rows.push({id:id(),source,date:stamp.date,note,amount:Math.abs(amount).toFixed(2),kind,category:'',sub:'',other:'',origin:'CSV row '+(n+1),confidence:100,
   onHold:unposted48([cells[status],mode,note].join(' ')),special:/\b(buy|sell|trade|conversion)\b/i.test(mode+' '+note)});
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
 for(const line of lines){
  const stamp=date20(line.text,ref);
  if(!stamp||!validPostingDate(stamp.date)||!/^\s*(?:\d|[a-z]{3,9}\.?\s+\d)/i.test(line.text))continue;
  const text=stamp.line.replace(/^\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s+/,'');
  if(/^(?:(?:beginning|opening|previous|ending|closing|new|available|daily) )?(?:balance|total|summary)\b/i.test(text))continue;
  const [r]=parse20([{...line,text:stamp.date+' '+text}],ref,source,page);
  if(r&&r.note&&Number(r.amount)>0){
   r.origin='PDF page '+page;
   if(!/\$/.test(text)&&!r.unsigned&&!r.repaired&&(text.match(/\.\d{2}\b/g)||[]).length===1)r.ambiguous=false;
   result.push(r);
  }
 }
 return result;
}
function flagged27(r){
 return !!(r.onHold||r.special||r.unsigned||r.fallback||r.ambiguous||r.repaired||r.confidence<80);
}
function classify27(rows,batch){
 return rows.map(r=>r.checked&&r.kind===batch.kind&&!flagged27(r)?{...r,...batch,override:false,suggestion:''}:r);
}
function prepare20(s,rows,makeId=id){
 const chosen=rows.filter(r=>r.checked),acc=accounts20(s),allowed=new Set(acc.map(a=>a.id)),names=new Map(acc.map(a=>[a.id,a.name])),flags=duplicates20(s,rows);
 if(!chosen.length||chosen.length>100)throw Error('Choose between 1 and 100 transactions.');
 let next=s;const summary=[];
 for(const [i,r] of chosen.entries()){
  const fail=message=>{throw Error((r.note||'Selected row '+(i+1)).slice(0,50)+' · '+message)};
  if(flagged27(r)&&!r.reviewed27)fail('Confirm the warning on this row before importing.');
  if(flags.has(r.id)&&!r.override)fail('Review the possible duplicate before including it.');
  const amount=Number(r.amount),note=r.note.trim(),date=r.date,kind=r.kind;
  if(!validPostingDate(date)||!note||note.length>500||!Number.isFinite(amount)||amount<=0||amount>1e12||money(amount)!==amount||!allowed.has(r.source))fail('Check account, date, description and positive dollar amount.');
  const [from,to]=route20(r),transfer=kind==='out'||kind==='in',vault=axis87Virtual(s,from)||axis87Virtual(s,to);
  if(transfer&&(!allowed.has(to)||!allowed.has(from)||from===to))fail('Choose two different accounts.');
  if(!transfer&&(vault||!['expense','income','refund'].includes(kind)))fail('Use transfers for lending principal. Record rewards in the receiving account.');
  const a=transfer?{type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts'}:kind==='refund'?{type:'Other Movement',category:'Reimbursements',subcategory:r.category}:{type:kind==='expense'?'Expense':'Income',category:r.category,subcategory:r.sub};
  if(!transfer&&!Object.hasOwn(options20(s,kind),r.category)||v90Hierarchy(s)&&!v90Valid(s,a))fail('Choose a category and subcategory.');
  const type=transfer?'transfer':kind==='expense'?'expense':'income',t={id:makeId(),account:from,date,type,amount,note,...(transfer?{to}:{})};
  t.category=v90LedgerCategory(s,a,type,t,null);
  if(vault)next=axis87SaveLending(next,t,null,t.id);
  else{
   next={...next,transactions:[...next.transactions,t]};
   if(v90Hierarchy(s))next=v90Record(next,t,a,null);
  }
  summary.push({review27:flagged27(r)?(r.onHold?'Posting status reviewed':'Manually reviewed'):null,warning:flags.get(r.id),id:r.id,date,note,amount,type,detail:names.get(from)+(transfer?' → '+names.get(to):' · '+[r.category,r.sub].filter(Boolean).join(' / ')),vault:!!vault});
 }
 next=v106Migrate(next);validate(next);ledger(next);
 const added=next.transactions.slice(s.transactions.length);
 return {next:{...next,lastImport:added.map(t=>({id:t.id,fingerprint:fingerprint(t)}))},summary};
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
 async document28(file){
  const {source,date,invert}=this.state;
  if(!file||this.state.busy)return;
  if(!source||!validPostingDate(date)||file.size>25000000)return this.setState({error:'Select an account, a valid date and a file up to 25 MB.'});
  const pdf=/\.pdf$/i.test(file.name)||file.type==='application/pdf';
  this.setState({busy:true,error:'',status:'Reading on this device…'});
  let task,rows=[],texts=[],notice='';
  try{
   if(!pdf){
    if(file.size>2000000)throw Error('Choose a CSV under 2 MB.');
    const text=await file.text(),out=csv28(text,date,source,invert);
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
   this.setState({rows,texts,docName:file.name,notice,review:true,focus:null});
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
  if(!source||!validPostingDate(date)||files.length>10)return this.setState({error:'Select an account, a valid screenshot date and up to ten images.'});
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
  this.setState({rows,texts,files,busy:false,status:'',error:issues.join(' '),review:true});
 }
 edit(i,patch){
  const rows=this.state.rows.slice(),r=rows[i];
  if(patch.kind&&patch.kind!==r.kind&&!confirm('Change '+r.note+' from '+r.kind+' to '+patch.kind+'? This can change the direction of the payment.'))return;
  let next={...r,...patch,override:patch.override===true||('reviewed27' in patch&&r.override),reviewed27:patch.reviewed27===true||('override' in patch&&r.reviewed27)};
  if(r.suggestion&&('note' in patch||'source' in patch))next={...next,category:'',sub:'',other:'',suggestion:''};
  if('source' in patch||'kind' in patch)next=suggest20(this.base,next);
  rows[i]=next;
  if(!('checked' in patch)&&!('override' in patch)&&!('reviewed27' in patch)&&duplicates20(this.base,rows).has(next.id))next.checked=false;
  this.setState({rows,error:''})
 }
 fields(r,change){
  const h=options20(this.base,r.kind),subs=h[r.category]||[];
  return [pick20('Type',r.kind,shotKinds20.filter(([k])=>v90Hierarchy(this.base)||k!=='refund'),kind=>change({kind,category:'',sub:'',other:'',unsigned:false,suggestion:''})),
   ['in','out'].includes(r.kind)?pick20(r.kind==='out'?'To account':'From account',r.other||'',[['','Choose account'],...this.accounts.filter(([k])=>k!==r.source)],other=>change({other,suggestion:''})):
   [pick20(r.kind==='refund'?'Reimbursed category':'Category',r.category,[['','Select category'],...Object.keys(h).map(k=>[k,k])],category=>change({category,sub:h[category]?.length===1?h[category][0]:'',suggestion:''})),
    subs.length>0&&pick20('Subcategory',r.sub,[['','Select subcategory'],...subs.map(k=>[k,k])],sub=>change({sub,suggestion:''}))]]
 }
 removeDrafts28(items){
  const ids=new Set(items.map(r=>r.id)),z=this.state,removed=[];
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
  const peers=!r.sub&&options20(this.base,r.kind)[r.category]?.length?[]:similar21(this.state.rows,r);
  const issues=[r.repaired&&'Check corrected digits',r.onHold&&'Check posting status',r.special&&'Check asset activity in Investments',r.fallback&&'Check date',r.unsigned&&'Check direction',r.ambiguous&&'Check currency or amount',r.confidence<80&&'Low text confidence'].filter(Boolean);
  return $('article',{className:'row20',key:r.id},
   $('div',{className:'head20'},$('input',{type:'checkbox','aria-label':'Include row '+(i+1),checked:r.checked,onChange:e=>change({checked:e.target.checked})}),
   $('b',null,r.note||'Missing description'),$('strong',{className:r.kind==='expense'?'negative':['income','refund'].includes(r.kind)?'positive':''},(r.unsigned?'':(['expense','out'].includes(r.kind)?'−':'+'))+usd(Number(r.amount)||0))),
   $('div',{className:'draft28'},$('small',null,(r.origin?r.origin+' · ':r.file?'Image '+r.file+' · ':'')+r.date+' · '+account),
    button('Remove',()=>this.removeDrafts28([r]),'text',{'aria-label':'Remove row '+(i+1),title:'Remove from this import'})),
   $('small',null,[shotKinds20.find(x=>x[0]===r.kind)[1],other||r.category,r.sub,r.suggestion].filter(Boolean).join(' · ')),
   issues.length>0&&$('b',{className:'negative'},issues.join(' · ')),
   flag&&$('div',{className:'match28'},$('b',null,flag.split(' · ')[0]),$('span',null,flag.slice(flag.indexOf(' · ')+3)),
    matches?.length>1&&fold('Show '+(matches.length-1)+' more '+(matches.length===2?'match':'matches'),...matches.slice(1).map((m,k)=>$('small',{key:k},m)))),
   flagged27(r)&&r.checked&&$('label',null,$('input',{type:'checkbox',checked:!!r.reviewed27,onChange:e=>change({reviewed27:e.target.checked})}),' I checked the warning and want to include this row'),
   flag&&r.checked&&$('label',null,$('input',{type:'checkbox',checked:!!r.override,onChange:e=>change({override:e.target.checked})}),' Include as a separate transaction'),
   fold('Edit & classify',input20('Description','text',r.note,note=>change({note}),{maxLength:500}),
    input20('Date','date',r.date,date=>change({date,fallback:false}),{max:iso()}),
    input20('Amount (USD)','number',r.amount,amount=>change({amount,ambiguous:false,repaired:false}),{step:.01,min:.01,inputMode:'decimal'}),
    pick20('Account',r.source,this.accounts,source=>change({source,other:'',suggestion:''})),
    ...this.fields(r,change),
    peers.length>0&&button('Copy category to '+peers.length+' similar selected '+(peers.length===1?'row':'rows'),()=>this.setState({rows:this.state.rows.map(x=>peers.includes(x)?{...x,category:r.category,sub:r.sub,suggestion:'Copied from row '+(i+1),override:false}:x)}),'secondary'),
    button('Suggest from history',()=>change({...suggest20(this.base,r),override:false}),'text')))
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
  const start=()=>this.setState({focus:false,rows:[],undo28:[],review:false,files:[],texts:[],notice:'',docName:'',invert:false,error:'',preview:null});
  const change=e=>{const files=Array.from(e.target.files);e.target.value='';this.scan(files)};
  const sourcePick=pick20('Activity account',z.source,[['','Choose account'],...this.accounts],source=>this.setState({source,error:''}));
  const manual=()=>this.setState({focus:null,rows:[...z.rows,{id:id(),source:z.source,date:z.date,note:'',amount:'',kind:'expense',category:'',sub:'',other:'',checked:true}],review:true});
  const components=groups29(s).length>0&&$('label',{className:'fine'},$('input',{type:'checkbox',checked:!!z.components34,onChange:e=>this.setState({components34:e.target.checked,source:z.review?z.source:''})}),' Show brokerage components for transfers');
  const setup=[sourcePick,components,input20('Capture or statement end date','date',z.date,date=>this.setState({date}),{max:iso()}),
   $('small',null,'Used for relative dates and missing years. Choose one account at a time.'),
   ...['Choose screenshots','Take a photo'].map((label,i)=>$('label',{className:'file20 btn '+(i?'secondary':'primary'),key:i},label,$('input',{type:'file',accept:'image/*',multiple:!i,capture:i?'environment':undefined,disabled:!z.source,onChange:change}))),
   $('small',null,'Up to 10 images · English · USD. Photos stay on this device. The first scan downloads the reader.'),
   $('label',{className:'file20 btn secondary'},'Choose PDF or CSV',$('input',{type:'file',accept:'.pdf,.csv,application/pdf,text/csv',disabled:!z.source,onChange:e=>{const file=e.target.files[0];e.target.value='';this.document28(file)}})),
   $('small',null,'PDF up to 30 pages · CSV with date, description and amount or debit/credit. US dates and USD. Files stay on this device.'),
   $('label',{className:'fine'},$('input',{type:'checkbox',checked:!!z.invert,onChange:e=>this.setState({invert:e.target.checked})}),' My CSV uses positive amounts for purchases (reverse Amount signs)'),
   button('Enter rows manually',manual,'text',{disabled:!z.source})];
  const preview=()=>{
   try{this.setState({preview:prepare20(s,z.rows),error:''})}catch(e){this.setState({focus:null,error:e.message})}
  };
  const needs=r=>flags.has(r.id)||!r.checked||!r.note||!Number(r.amount)||flagged27(r)||(['in','out'].includes(r.kind)?!r.other:!r.category||!r.sub&&options20(s,r.kind)[r.category]?.length>0);
  const attention=z.rows.filter(needs),focus=z.focus;
  const focusRows=focus&&new Set(focus);
  const selected=chosen.filter(r=>!focusRows||focusRows.has(r.id)),last=z.undo28?.at(-1);
  const review=()=>[components,
   $('b',null,chosen.length+' of '+z.rows.length+' selected · '+flags.size+' possible duplicate'+(flags.size===1?'':'s')),
   $('small',null,'All accounts checked · 7 days before and after each date. Leave matches unchecked to skip them.'),
   flags.size>0&&!focus&&button('Review matches ('+flags.size+')',()=>this.setState({focus:[...flags.keys()]}),'secondary'),
   z.notice&&$('small',{className:'warning'},z.notice),
   z.docName&&fold('Extracted text · '+z.docName,...z.texts.map((t,i)=>$('pre',{key:i},(z.texts.length>1?'Page '+(i+1)+'\n':'')+t))),
   (focus||attention.length>0&&attention.length<z.rows.length)&&button(focus?'Show all rows':'Needs review ('+attention.length+')',()=>this.setState({focus:focus?null:attention.map(r=>r.id)}),'secondary'),
   focus&&$('small',null,'Remove selected affects visible rows only. Hidden rows keep their selection.'),
   $('small',null,'Check amounts, signs and dates against the originals. Use Investments for trades and token conversions.'),
   z.files.length>0&&fold('Compare with originals',...z.files.map((f,i)=>$('div',{key:i},$('b',null,'Image '+(i+1)),$('details',null,$('summary',null,'View image'),$(Original20,{file:f})),$('pre',null,z.texts[i]||'No text recognized')))),
   !focus&&$('div',{className:'tools20'},button('Select ready rows',()=>this.setState({rows:z.rows.map(r=>({...r,checked:r.checked||(!flags.has(r.id)&&!flagged27(r))}))}),'text'),button('Clear selection',()=>this.setState({rows:z.rows.map(r=>({...r,checked:false,override:false}))}),'text')),
   !focus&&fold('Batch classify',sub('Applies only to selected rows of the same type without recognition warnings. Edit direction individually.'),...this.fields(z.batch,p=>this.setState({batch:{...z.batch,...p}})),button('Apply to '+chosen.filter(r=>r.kind===z.batch.kind&&!flagged27(r)).length+' matching rows',()=>this.setState({rows:classify27(z.rows,z.batch),error:''}),'secondary',{disabled:!chosen.some(r=>r.kind===z.batch.kind&&!flagged27(r))})),
   $('div',{className:'removeBar28'},
    button((focus?'Remove visible selected':'Remove selected')+' ('+selected.length+')',()=>this.removeDrafts28(selected),'text',{disabled:!selected.length}),
    last?button('Undo ('+last.length+')',()=>this.undoDrafts28(),'secondary',{title:'Restore last removed rows'}):$('small',null,'This import only')),
   !z.rows.length&&last&&$('small',{role:'status'},'All rows removed from this review. Undo to restore them.'),
   ...z.rows.map((r,i)=>!focus||focusRows.has(r.id)?this.row(r,i,flags.get(r.id),flags.details.get(r.id)):null),button('Add missing row',manual,'text'),button('Start over',()=>{if(!z.rows.length||confirm('Discard current rows?'))start()},'text')];
  const final=()=>{
   const rows=z.preview.summary,sum=t=>usd(money(rows.filter(x=>x.type===t).reduce((n,x)=>n+x.amount,0)));
   return [$('h3',null,'Review before saving'),v7Line('Incoming incl. refunds',sum('income')),v7Line('Expenses',sum('expense')),v7Line('Internal transfers',sum('transfer')),
    rows.some(x=>x.vault)&&$('small',null,'Lending shares will be estimated using the last recorded conversion rate.'),
    ...rows.map(x=>$('div',{key:x.id,className:'row20'},$('b',null,x.note),$('small',null,x.date+' · '+x.detail),v7Line(x.type,usd(x.amount)),x.review27&&$('b',{className:'warning'},x.review27),x.warning&&$('small',{className:'negative'},x.warning+' · override'))),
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
 return dialog40(app,title,form40(app,s,f=>post40(s,p.id,f),({lend:'Record deposit',withdraw:'Record withdrawal',mark:'Save valuation'})[op],[
 sub(p.account.name+' · '+p.name+' · '+p.asset),$('input',{type:'hidden',name:'op',value:op}),
 field('Posting date','date',{type:'date',value:iso(),max:iso()}),
 field(mark?(p.method==='balance'?'Total balance ($)':p.method==='shares'?'USD per share':'USD per token'):'Amount ($)','amount',{type:'number',min:mark&&p.method!=='balance'?'0.000000000001':.01,step:mark&&p.method!=='balance'?'any':.01}),
 !mark&&p.method!=='balance'&&field(p.method==='shares'?'Vault shares':'Token quantity','units',{type:'number',step:'any',min:0}),
 field('Note','note',{required:false}),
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
function accountProducts40(app,a){
 if(!a||loanAccount(a)||debt(a.type)||a.archived||a.closed||a.virtualLending)return null;
 const s=app.state.data;
 return $('div',{className:'stack'},...products40(s).filter(p=>p.parent===a.id).map(p=>productPanel40(app,p)),
 button(features40(a).lending?'Add lending product':'Enable lending and add product',()=>app.setState({modal:{kind:'product40',account:a.id}}),'secondary'));
}
function shortcuts40(editor,app,h){
 const set=(category,subcategory)=>editor.setState({category,subcategory,direction:category==='Internal Transfer'?'transfer':'expense',detail:'',funding:'',purchaseLink:'',tradeSymbol:'',to:''});
 const list=h['Other Movement']||{};
 return [list['Internal Transfer']?.includes('Between Accounts')&&button('Transfer',()=>set('Internal Transfer','Between Accounts'),'text'),
 app.state.data.accounts.some(a=>!a.archived&&!a.closed&&features40(a).market)&&['Buy','Sell'].map(v=>list.Investments?.includes(v)&&button(v,()=>set('Investments',v),'text')),
 products40(app.state.data).length>0&&button('Lending',()=>app.open('catalog40'),'text')];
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
 for(const a of s.accounts)if((!account||a.id===account||groups29(s).some(g=>g.a.id===account&&g.cash?.id===a.id))&&v6OwnerMatch(a,z)&&!loanAccount(a)&&!debt(a.type)){
  const g=groups29(s).find(g=>g.cash?.id===a.id);
  add(institutions,g?.a.institution||g?.a.name||a.institution||a.name,l.balances[a.id]);
 }
 for(const p of products40(s))if((!account||p.parent===account)&&v6OwnerMatch(p.account,z))add(providers,p.provider,balance40(s,p).value);
 for(const a of lendingAccounts(s))if((!account||a.parent===account)&&v6OwnerMatch(a,z))add(providers,'Coinbase · USDC Lending',lending19(s,a).value);
 const panel=(label,m,k)=>{const total=[...m.values()].reduce((a,b)=>a+b,0),list=[...m].sort((a,b)=>b[1]-a[1]);return total>0&&strategyTool41(app,k,label,list[0][0]+' · '+pct(list[0][1]/total*100),()=>deck(...list.map(([name,v])=>pair(name,usd(v)+' · '+pct(v/total*100))),sub(k==='institutions'?'Share of positive account balances. Accounts without an institution use their own name.':'Share of recorded lending by provider.')))};
 return [panel('Institution exposure',institutions,'institutions'),panel('Lending exposure',providers,'providers')];
}

// Period reports share one scope, flow classification and valuation engine across screens.
const periods41=[['1','1D'],['7','7D'],['30','30D'],['90','90D'],['year','YTD'],['365','1Y'],['all','All']];
const label41=k=>periods41.find(([key])=>key===k)?.[1]||'YTD';
function selected41(z){
 let key=z.period41;
 if(!key)try{key=localStorage.getItem('axis-period-41')}catch{}
 return periods41.some(([k])=>k===key)?key:v111Pref('period')==='lifetime'?'all':'year';
}
function periodBar41(app){
 return $('div',{className:'time41'},tabs181('Performance period',periods41,selected41(app.state),period41=>{
  try{localStorage.setItem('axis-period-41',period41)}catch{}
  app.setState({period41});
 }));
}
function result41(s,rows,k,end=iso(),trading=false){
 const accounts=trading?market33(rows):rows;
 return derived341(s,['period41',accounts.map(a=>a.id).sort(),k,end,trading],()=>{
  const r=report41(s,accounts,k,end,trading);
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
 if(r.estimated)return '* Estimate uses older prices';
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
function accountMetrics41(app,a,r){
 return deck(
  $('div',{className:'gain41'},$('b',{className:color181(r.gain)},amount41(r)),$('span',null,'Net growth · '+label41(r.k)),$('b',{className:color181(r.rate)},amount41(r,true))),
  quality41(r)&&sub(quality41(r)),lazy18('Growth breakdown',()=>breakdown41(app.state.data,r)));
}
function accountHistory41(app,r,legacy=null){
 const mode=app.state.detailChartTab==='gain'?'gain':'balance';
 return box('History',tabs181('Chart type',[['balance','Balance'],['gain','Gain / loss']],mode,detailChartTab=>app.setState({detailChartTab})),
  sub((mode==='gain'?'Net growth':'Recorded balance')+' · '+label41(r.k)),
  trend41(app.state.data,r,mode==='balance'),legacy&&mode==='gain'&&fold('Trading history',legacy));
}
function scopeBar41(app,account){
 return $('div',{className:'scope41'},scope181(app,account));
}
function compare41(app,rows){
 const z=app.state,s=z.data,percent=!!z.percent41,compare=!!z.compare41||z.intelTab==='accounts',trading=!!z.trading41;
 const left=z.left41||'1',right=z.right41||'7',keys=compare?[left,right]:[selected41(z)];
 const change=(k,v)=>app.setState({[k]:v,...(v===(k==='left41'?right:left)?{[k==='left41'?'right41':'left41']:k==='left41'?left:right}:{})});
 const details=rows.map(a=>({a,values:keys.map(k=>result41(s,[a],k,iso(),trading))}));
 const balances=totals29(s,axis80Snapshot(s).l).balances;
 return box(null,
  $('div',{className:'toolbar41'},$('h2',null,'Account performance'),tabs181('Display gains',[['usd','$'],['pct','%']],percent?'pct':'usd',v=>app.setState({percent41:v==='pct'}))),
  $('div',{className:'toolbar41'},button('Compare periods',()=>app.setState({compare41:!compare,intelTab:'overview'}),compare?'primary':'secondary',{'aria-pressed':compare}),
   pick18('Measure',trading?'market':'net',[['net','Net growth'],['market','Trading only']],v=>app.setState({trading41:v==='market'}))),
  compare&&$('div',{className:'compare41'},pick18('First period',left,periods41,v=>change('left41',v)),pick18('Second period',right,periods41,v=>change('right41',v))),
  sub(trading?'Trading only · excludes income, lending and separately posted fees.':'Net growth includes market gains, earnings and lending after fees.'),
  $('div',{className:'table41'+(compare?' double41':'')},
   $('div',{className:'columns41'},$('span',null,'Account / balance'),...keys.map(k=>$('span',{key:k},label41(k)))),
   ...details.map(({a,values})=>$('button',{key:a.id,type:'button',className:'row41','aria-label':'Open '+a.name,'aria-description':values.map(r=>[label41(r.k),amount41(r,percent),quality41(r)].join(' ')).join('. '),onClick:()=>app.openAccount(a)},
    $('span',null,$('b',null,a.name),$('small',null,usd(balances[a.id]||0))),
    ...values.map(r=>$('span',{key:r.k},$('b',{className:color181(percent?r.rate:r.gain)},amount41(r,percent))))))),
  details.some(d=>d.values.some(r=>r.estimated&&r.gain!=null))&&sub('* Uses older prices. Changes may span a longer period.'),
  details.some(d=>d.values.some(r=>(percent?r.rate:r.gain)==null))&&sub('— No comparable prices or insufficient capital.'),
  percent&&sub('Time-weighted estimates adjusted for cash flows.'),
  priceCoverage32(app,details,keys));
}
function overview41(app,accounts,account){
 const z=app.state,s=z.data,r=result41(s,accounts,selected41(z)),advanced=z.intelTab==='performance'||z.intelTab==='analysis';
 const period=incomeTabs182.some(([k])=>k===z.intelPeriod)?z.intelPeriod:'year';
 const detailed=()=>axis13Performance(app,v7Cached(s,JSON.stringify(['market41',v6Owner(z),account,period,analysisDates26(z).to]),()=>axis13Report(s,z,account,period,analysisDates26(z).to,true)));
 const history=()=>$('div',{className:'stack'},sub('Market holdings and brokerage cash · excludes lending. Choose a calendar period below.'),
  analysisPeriod26(app,period,'performance',account),detailed(),
  button(z.intelLegacyHistory?'Hide detailed history':'Show detailed history',()=>app.setState({intelLegacyHistory:!z.intelLegacyHistory}),'secondary'),z.intelLegacyHistory&&app.performancePanel());
 return deck(hero(big181(account?'Account value':'Total investment value',usd(r.end)),
  $('div',{className:'gain41'},$('b',{className:color181(r.gain)},amount41(r)),$('span',null,'Net growth · '+label41(r.k)),$('b',{className:color181(r.rate)},amount41(r,true))),
  periodBar41(app),quality41(r)&&sub(quality41(r)),
  r.gain==null?button('Review missing prices',()=>app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:account}),'secondary'):trend41(s,r)),
  compare41(app,accounts),
  lazy18('Growth breakdown',()=>breakdown41(s,r)),
  fold('Contributions and withdrawals',pair('Opening balance',usd(r.start)),pair('Contributions and inflows',usd(r.contributions)),pair('Withdrawals and outflows',usd(r.withdrawals)),pair('Net funding',v6Sign(r.net)),funding24(app,account)),
  fold('Return analysis · '+label41(r.k),pair('Time-weighted estimate',axis13Pct(r.rate)),pair('Money-weighted return',r.invalid||r.partial?'—':axis13Pct(r.periodMWR)),sub('Includes earnings and lending. Rates reflect the timing of external flows.')),
  advanced?$('details',{className:'collapse',open:true},$('summary',null,'Market performance & history'),history()):lazy18('Market performance & history',history),
  lazy18('Price coverage & accuracy',()=>{
   const p=coverage27(s,z,iso(),account);
   return deck(pair('Recent market prices',p.recent+' / '+p.positions),pair('Older than seven days',p.stale),pair('Missing prices',p.missing),
    sub('Market holdings only. Lending uses the last recorded valuation.'),
    button('Review prices',()=>app.go('valuations',{valuationCoverage:'scoped',valuationCoverageAccount:account}),'secondary'));
  }));
}
function incomeDetail41(s,detail,account,z){
 const byAccount=new Map(),byAsset=new Map(),events=new Map(),byId=new Map(s.transactions.map(t=>[t.id,t]));
 const add=(map,k,v)=>map.set(k,money((map.get(k)||0)+v));
 for(const t of s.transactions)if(t.linkedEventId&&t.earningsEventRole==='acquisition')events.set(t.linkedEventId,t);
 const products=new Map(products40(s).map(p=>[p.id,p.name]));
 let cash=0,asset=0,reinvest=0,unknown=0;
 for(const x of detail.records){
  const t=byId.get(x.id),b=events.get(t?.linkedEventId);
  add(byAccount,x.account,x.amount);
  add(byAsset,products.get(t?.product40)||(x.symbol===lendingSymbol?'USDC Lending':x.symbol)||sources182.find(([k])=>k===x.kind)?.[1]||'Other',x.amount);
  if(t?.earningsEventMode==='direct')asset+=x.amount;
  else if(!b&&t?.earningsKind==='interest'&&t.earningsEventMode==='reinvest')reinvest+=x.amount;
  else if(b&&t.earningsEventMode==='reinvest'){
   const used=Math.max(0,Math.min(x.amount,b.amount+(b.fee||0)));reinvest+=used;cash+=x.amount-used;
  }else if(t?.earningsEventMode==='cash')cash+=x.amount;
  else unknown+=x.amount;
 }
 const lines=map=>[...map].sort((a,b)=>b[1]-a[1]).map(([k,v])=>pair(k,usd(v)));
 return deck(fold('By account',...lines(byAccount)),fold('By asset or product',...lines(byAsset)),
 fold('Received and reinvested',pair('Cash retained',usd(cash)),asset>0&&pair('Received in kind',usd(asset)),pair('Reinvested',usd(reinvest)),unknown>0&&pair('Method unrecorded',usd(unknown)),sub('Based on linked receipts and purchases.')),
 lazy18('Effective yield',()=>{
  const savings=grouped29(s).filter(a=>!a.archived&&v6OwnerMatch(a,z)&&(!account||a.id===account)&&['HYSA','Savings','CD'].includes(a.type));
  const vaults=lendingAccounts(s).filter(a=>!a.archived&&v6OwnerMatch(a,z)&&(!account||a.parent===account));
  const products=products40(s).filter(p=>!p.account.archived&&v6OwnerMatch(p.account,z)&&(!account||p.parent===account));
  return deck(sub('Estimates use funded days outside the selected receipt filter. Savings use the last three complete months. Lending uses recorded history.'),
   ...savings.map(a=>deck($('b',null,a.name),yieldView23(savingsYield23(s,a)))),
   ...vaults.map(a=>deck($('b',null,a.name),yieldView23(lending19(s,a).apy,true))),
   ...products.map(p=>deck($('b',null,p.account.name+' · '+p.name),yieldView23(productYield41(s,p),true))),
   !savings.length&&!vaults.length&&!products.length&&sub('Add a savings or lending balance to estimate yield.'));
 }));
}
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
function section41(z){
 if(!z.intelTab||z.intelTab==='accounts'||z.intelTab==='overview')return 'overview';
 const v=investmentView35(z);
 return v.section==='portfolio'?'portfolio':v.section==='strategy'?'strategy':v.sub==='income'?'income':'overview';
}
function strategyTool41(app,key,title,summary,body){
 const z=app.state,open=(z.intelAnalysisTab==='rebalance'&&z.intelTab==='analysis'?'rebalance':z.intelTab==='risk'?'risk':z.tool41)===key;
 return $('section',{className:'card tool41',key},
  button($('span',null,$('b',null,title),$('small',null,summary)),()=>app.setState({intelTab:'analysis',intelAnalysisTab:'risk',tool41:open?'':key}),'text',{'aria-expanded':open,'aria-label':title}),
  open&&$('div',{className:'stack'},body()));
}
function holdingsHeader41(app,scoped,view){
 const z=app.state,s=z.data,totals=totals29(s,axis80Snapshot(s).l),all=axis79Items(s,scoped,iso(),true);
 const sum=f=>usd(money(all.filter(f).reduce((v,h)=>v+h.value,0)));
 const yieldEnabled=scoped.some(a=>a.features40?.lending||a.products40?.length||groups29(s).some(g=>g.v&&g.a.id===a.id));
 const market=scoped.some(a=>features40(a).market)||all.some(h=>!isYield40(h.symbol)&&h.symbol!=='Cash');
 const options=[...(market?[['market','Market investments']]:[]),...(yieldEnabled?[['yield','Lending']]:[]),['cash','Cash']];
 const pick=view33=>app.setState({view33,axis57Holding:'',intelAllocationSelected:'',intelAllocationDate:''});
 return box(null,$('div',{className:'parts41'},...options.map(([k,label])=>button($('span',null,$('small',null,k==='market'?'Market':label),$('b',null,k==='cash'?usd(scoped.reduce((n,a)=>n+(totals.cash[a.id]||0),0)):sum(h=>h.symbol!=='Cash'&&isYield40(h.symbol)===(k==='yield')))),
 ()=>pick(k),view===k?'selected':'text',{'aria-label':label,'aria-pressed':view===k,key:k})),
 button('All holdings',()=>pick('all'),view==='all'?'selected':'text',{'aria-pressed':view==='all',className:'btn all41 '+(view==='all'?'selected':'text')})),
 view==='all'&&sub('All holdings · chart includes positive cash.'));
}
function workspace41(app,forced){
 const z=app.state,s=z.data,accounts=axis13Scope(s,z),account=axis79ScopeId(accounts,z),scoped=axis13Scope(s,z,account),section=forced==='portfolio'?'portfolio':section41(z);
 const choose=k=>{
  const next=k==='overview'||k==='portfolio'?{intelTab:k}:{intelTab:'analysis',intelAnalysisTab:k==='income'?'income':'risk',tool41:''};
  if(forced)app.go('investments',next);else app.setState(next);
 };
 const period=incomeTabs182.some(([k])=>k===z.intelPeriod)?z.intelPeriod:'year',historical=z.intelTab==='allocation'||z.intelHistoricalOpen===true;
 const main=()=>{
  if(section==='income')return deck(analysisPeriod26(app,period,'income',account),passive18(app,account));
  if(!accounts.length)return box('Investments',sub('Enable investments or lending on an account to see its performance.'),button('View accounts',()=>app.go('accounts'),'secondary'));
  if(section==='strategy')return axis23RiskPanel(app,market33(scoped),account);
  if(section==='portfolio')return deck(portfolio181(app,accounts,account),!['cash','yield'].includes(portfolioView40(s,z,account))&&box('Allocation history',
   button(historical?'Hide historical allocation':'Show historical allocation',()=>app.setState({intelTab:'portfolio',intelHistoricalOpen:!historical}),'secondary',{'aria-expanded':historical}),historical&&history25(app,account)));
  return overview41(app,scoped,account);
 };
 return $('div',{className:'stack invest41'},z.page!=='investments'&&axis34PriceHeader(app),
  tabs181('Investment section',[['overview','Overview'],['portfolio','Holdings'],['income','Income'],['strategy','Strategy']],section,choose),
  accounts.length>0&&scopeBar41(app,account),$('div',{key:section,className:'stack'},main()));
}

window.FolioLedgerTest={trendModel47,sources412,earnings412,draft412,assets412,result41,timeline41,section41,productYield41,earningKinds40,household40,post40,balance40,products40,addProduct40,features40,configure40,forecastHistory35,duration35,investmentView35,budgetPct341,rate341,priceChange341,date341,liquidity341,combinedBalances341,v7API,importAccounts34,budgetStatus34,marketSnapshot34,coverage27,planningCash34,reward332,holdings33,growth33,defaults183,posting331,v105AccountGroups,indicators32,spendingIssue32,tileBox22,budgetGuide31,savingsChange31,history295,coinbase29,slide181,managed294,groups29,totals29,trading27,overdue27,flagged27,classify27,targetKey26,targetsFor26,analysisDates26,scheduleList26,merchant26,cashRows25,visibleCards24,unpaidCards23,safeCash23,spending24,homeLayout23,accountOverlap23,yield23,savingsYield23,orderedAccounts22,monthlyCash22,similar21,lines21,statementReview21,csv28,pdfRows28,pdfLines28,parse20,prepare20,suggest20,duplicates20,balanceDot192,accountViews192,savings191,lending19,preview19,batch183,lend183,slot183,incomeRecords182,incomeRange182,incomeSeries182,budgetSeries182,statusKind182,axis164PieLines,axis164PieName,axis164PieCaption,v110Chart,axis140TaxYear,axis140TaxScope,axis140TaxComparison,axis140MarkRevision,axis140ComputeActivityRows,axis130Projection,axis130RecordedInputs,axis120Split,axis120Bulk,axis120Import,axis120Reimbursements,axis120MarkExpected,axis120SubscriptionHistory,axis120MatchChange,axis120ScheduleFingerprint,axis111MonthlyReport,axis111ChecklistChange,axis110CashBase,axis110Spend,axis110Wealth,axis96LedgerSeries,axis95TemplateValid,axis95ChangeTemplates,axis95DescriptionSuggestion,axis95TransferMatches,axis95RecentChoices,axis95Duplicate,axis93ReturnParts,axis92LendingLiquidity,axis91ForecastScenario,axis90Brief,axis87SaveLending,axis87Draft,axis87Route,axis87RouteTrade,AXIS_RELEASE,axis80DashboardModel,axis80DistributionDetails,axis80BalanceSlide,axis80Snapshot,axis80Memo,historyCompute,history,v6NetHistory,axis79Tab,axis79ScopeId,axis79Items,axis79AssetCards,axis163SortAssets,axis163DailyPct,axis79AssetSlide,Axis79Carousel,Axis58Carousel,v88DistributionMap,axis78ImportAudit,axis78ReimbursementRows,axis78LinkReimbursement,axis77DuplicateDraft,axis77BudgetHistory,axis77EssentialSummary,axis77InvestmentBridge,axis65DeleteSubcategory,axis65MissingClassification,axis64Rename,axis64IdentityFields,axis64StatementLabel,axis63CategoryChange,axis63MissingRows,axis62EarningAssets,axis81SaleAssets,axis81TargetAssets,axis81RequireExisting,axis81TradeField,axis60BudgetPace,axis60Rebalance,axis60Overlap,axis51BudgetItems,axis50CategorySeries,axis50Color,Axis50Ring,axis48PeriodKey,axis48PeriodRange,axis48TravelRows,axis48AssignTrip,axis45MonthlySummary,axis43GoalRows,axis44Income,axis42Level,axis42Levels,axis41MonthProgress,axis41Signals,axis40ActivityTotals,axis40AccountMatches,axis40FilterCaption,axis34QuoteOutcomes,axis34PriceHeader,axis32AssetCards,axis32SortAssets,axis32Legend,axis32AccountInvestments,Axis32Carousel,axis31Validation,axis30ReportConsistency,axis25BarChart,axis25Lines,axis23Risk,axis24Simulate,axis24CashScenario,axis25ScheduleReview,axis22Insights,axis20Audit,axis20Ordered,axis20Transfers,axis151Month,axis151ActivityCalendar,axis15ReviewRows,axis15Suggestions,axis15Apply,axis15Duplicates,axis15StatementLedger,axis14Eligible,axis14Scope,axis14Projection,axis14Candidates,axis13Scope,axis13Range,axis13Flows,axis13Snapshots,axis13Report,axis121BudgetRange,axis121BudgetSummary,axis121HealthSummary,axis12Periods,axis12Rate,axis12WealthParts,axis12ComparableRanges,v113DashboardReturns,v111Growth,v111Status,v111AccountStatus,v111Reconcile,v111AssetColor,v111QuoteInfo,v109EarningsSource,v109ActivityAccountMatch,v89AccountLabel,v107Purpose,v107Owner,v107RecordOptions,v107EarningKind,v107EarningSub,v106Migrate,v106Event,v106EventDraft,v106AssetPerformance,v106SameFullExport,v105AccountGroups,v105FundPurchase,v103AccountRows,v102Migrate,v102Context,v102Effective,v102Rewards,v101AccountGrowth,v93Migration,v93ExpenseReport,v93PeriodTotals,v93TripTotals,v93SavingsReport,v92LendingMovement,v92Fingerprint,v92Enabled,v92LendingSummary,v92Migration,v91ActivityDistribution,v91MovementValue,v90Activity,v90Valid,v90Match,v90Categories,v90Subs,v90Hierarchy,v90Record,v891OrdinaryCategories,v891EditorOptions,v891ActivityCategories,v89QuickMatch,v89LoanFilter,v89IsLoan,v89Category,v89Subcategory,v89AccountOptions,v89Description,v89PostingDate,v89Amount,v88Treemap,v86Distribution,v6OwnerOptions,v83Cumulative,v83DateRange,v83ActivityRows,v82Hierarchy,v82Subcategory,v82SubOptions,v82CategoryTotals,v82RecordEdit,v82CheckMigration,v8PeriodComparison,v8AssetHistory,accountGainHistory,accountInvestmentSummary,receiptDate,accountPostingDate,dateMatches,ledgerTotal,scopedTransit,deleteCategory,normalizedBudgets,refineBroadCategory,budgetSpending,effectiveBudgets,categoryList,monthlyExpenseHistory,monthlyExpenseValue,isClassifiedExpense,categoryGroup,categoryItems,groupCategoryItems,groupedCategoryMatch,incomeCategoryMatch,loanDisplayTitle,budgetCategoryMatch,budgetDateRange,deleteTransactionRecords,balanceCorrectionPreview,clearPortfolioData,realAccounts,loanIds,isPersonalLoanMovement,matchesDisplayAccount,accountBalanceHistory,reconciliationPreview,ledger,validate,net,flow,money,importPreview,exchangeRows,exchangeCSV,history,mergeAccounts,changeCategory,breakdown,catName,categoryColor,canonical,accountReview,prepareAccounts,exchangeAccounts,performanceData,combinePerformance,performanceBuckets,portfolioAccounts,portfolioScope,lendingView,lendingAccounts,displayAccounts,lendingPerformanceRows,quoteTargets,applyQuoteRows,dailyObservations,quoteDate,dailyAssetHistory,latestSavedPrices,activePriceRows,portableExport,portableImport,chronological,reviewed};
})();
