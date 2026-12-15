const assert=require('node:assert/strict');
const R={createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}};
global.window={React:R,FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),FolioVault:{linked:()=>false}};
require('../app.js');
const T=window.FolioLedgerTest,s=window.FolioEmpty(),end='2026-12-13';
const a=(id,name,type,opening,owner='Sebastian',extra={})=>({id,name,type,opening,owner,...extra});
s.accounts=[a('cash','Checking','Checking',1000),a('sav','HYSA','HYSA',4000),a('cc','Card','Credit card',-200),a('cd','CD','CD',1000),a('restricted','Credit Builder','Savings',60),a('neg','Overdraft','Checking',-50),a('loan','Loan payable · Test','Loan',-500),a('other','Claudia checking','Checking',300,'Claudia'),a('closed','Closed checking','Checking',100,'Sebastian',{closed:true,archived:true})];
const H={Income:{Employment:['Main Employment']},Expense:{Home:['Rent'],Travel:['Trip']},'Other Movement':{Reimbursements:['Home'],'Internal Transfer':['Between Accounts']}};
s.categories=[{name:'Home',kind:'expense',color:'#123456'},{name:'Travel',kind:'expense',color:'#123456'},{name:'Employment',kind:'income',color:'#123456'}];
s.budgets=[{category:'Home',limit:100}];
const t=(id,date,type,account,amount,category,sub,extra={})=>({id,date,type,account,amount,category,note:'',...extra});
const rows=[
[t('0','2025-12-13','expense','cash',99,'Home'),'Expense','Home','Rent'],
[t('1','2025-12-14','expense','cash',30,'Home'),'Expense','Home','Rent'],
[t('2','2026-01-01','expense','cash',20,'Home'),'Expense','Home','Rent'],
[t('3','2026-09-01','income','cash',300,'Employment'),'Income','Employment','Main Employment'],
[t('4','2026-09-02','expense','cash',100,'Home'),'Expense','Home','Rent'],
[t('5','2026-10-01','income','cash',300,'Employment'),'Income','Employment','Main Employment'],
[t('6','2026-10-02','expense','cash',100,'Home'),'Expense','Home','Rent'],
[t('7','2026-11-01','income','cash',300,'Employment'),'Income','Employment','Main Employment'],
[t('8','2026-11-02','expense','cash',100,'Home'),'Expense','Home','Rent'],
[t('9','2026-12-01','expense','cash',80,'Home'),'Expense','Home','Rent'],
[t('10','2026-12-02','income','cash',10,'Reimbursement'),'Other Movement','Reimbursements','Home'],
[t('11','2026-12-03','expense','cash',40,'Travel'),'Expense','Travel','Trip'],
[t('12','2026-12-04','expense','other',5,'Home'),'Expense','Home','Rent'],
[t('13','2026-12-14','expense','cash',999,'Home'),'Expense','Home','Rent'],
[t('14','2026-12-05','transfer','cash',50,'Transfer','',{to:'sav'}),'Other Movement','Internal Transfer','Between Accounts']];
s.transactions=rows.map(r=>r[0]);s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{expense:H.Expense,income:H.Income},records:rows.map(([x,type,category,subcategory])=>({transaction_id:x.id,activity_type:type,activity_category:category,activity_subcategory:subcategory,category:x.category,subcategory}))};
const before=JSON.stringify(s),scope={householdOwner:'Sebastian'};
const m=T.axis121BudgetSummary(s,scope,'month','2026-12',end),y=T.axis121BudgetSummary(s,scope,'ytd','2026-12',end),r=T.axis121BudgetSummary(s,scope,'365','2026-12',end);
assert.equal(m.limit,100);assert.equal(m.tracked,70);assert.equal(m.spent,110);assert.equal(m.remaining,30);assert.equal(m.unlimitedSpending,40);assert.equal(m.reimbursements,10);
assert.equal(y.from,'2026-01-01');assert.equal(y.limit,1200);assert.equal(y.tracked,390);assert.equal(y.remaining,810);
assert.equal(r.from,'2025-12-14');assert.equal(r.limit,1200);assert.equal(r.tracked,420);assert.equal(r.remaining,780);assert.equal(r.to,end);assert.equal(T.axis121BudgetSummary(s,{},'month','2026-12',end).tracked,75);
assert.equal(T.axis121BudgetRange('month','2026-02',end).to,'2026-02-28');assert.equal(T.axis121BudgetRange('month','2024-02',end).to,'2024-02-29');assert.equal(T.axis121BudgetRange('month','2027-01',end).month,'2026-12');
const h=T.axis121HealthSummary(s,scope,end);assert.equal(h.cash,5341);assert.equal(h.overdrafts,50);assert.equal(h.cardDebt,200);assert.equal(h.otherDebt,500);assert.equal(h.available,5091);assert.equal(h.avgIncome,300);assert.equal(h.avgExpense,100);assert.equal(h.avgSavings,200);assert.equal(h.runway,50.91);assert.equal(h.from,'2026-09-01');assert.equal(h.to,'2026-11-30');
assert.equal(T.axis121HealthSummary(window.FolioEmpty(),{},end).runway,null);
assert.equal(JSON.stringify(s),before);
const app=Object.create(window.FolioApp.prototype),calls=[];app.state={data:s,householdOwner:'Sebastian',selectedMonth:'2026-12',budgetPeriod:'ytd',v6BudgetTab:'month'};app.go=(...args)=>calls.push(args);app.open=(...args)=>calls.push(args);app.setState=x=>Object.assign(app.state,x);
const nodes=x=>x&&typeof x==='object'?[x,...(x.children||[]).flatMap(nodes)]:[],txt=x=>x&&typeof x==='object'?(x.children||[]).map(txt).join(' '):typeof x==='string'?x:'';
let page=app.budget();assert(txt(page).includes('365 days'));assert(txt(page).includes('YTD budget'));assert(txt(page).includes('$1,200.00'));assert(txt(page).includes('not prorated'));
const ring=nodes(page).find(n=>typeof n.tag==='function'&&n.tag.name==='Axis50Ring');assert(ring);assert(ring.props.budget);const home=ring.props.items.find(x=>x.name==='Home'),travel=ring.props.items.find(x=>x.name==='Travel');assert.equal(home.limit,1200);assert.equal(travel.limit,null);assert.equal(home.color,T.axis50Color(s,'expense','Home'));assert.notEqual(home.color,travel.color);const instance=new ring.tag(ring.props);instance.props=ring.props;instance.setState=p=>Object.assign(instance.state,p);const carousel=nodes(instance.render()).find(n=>typeof n.tag==='function'&&n.tag.name==='Axis61BudgetCarousel');assert(carousel);assert.equal(carousel.props.items[0].name,'Home');const n=calls.length;carousel.props.select('Home');assert.equal(calls.length,n);const detail=carousel.props.renderSelected(home);assert(txt(detail).includes(home.value>home.limit?'Over limit':'Remaining'));const edit=nodes(detail).find(n=>n.tag==='button'&&txt(n)==='Edit monthly limit');assert(edit);edit.props.onClick();assert.equal(calls.at(-1)[1].limit,100);
app.state.v6BudgetTab='health';page=app.budget();assert(txt(page).includes('Cash available'));assert(txt(page).includes('Cash runway'));assert(txt(page).includes('Monthly cash flow'));assert(txt(page).includes('Recurring expense candidates'));
console.log('PASS monthly, 365-day and YTD budgets, leap-year date ranges, limits, reimbursements, ownership, unchanged monthly edit, cash health and UI');

{const items=T.axis51BudgetItems(s,[{name:'Home',value:-10,rows:[]},{name:'Travel',value:0,rows:[]}],m);assert.equal(items[0].limit,100);assert.equal(items[1].limit,null);assert.equal(items[0].value,-10);assert.equal(items[1].value,0);assert.equal(JSON.stringify(s),before);console.log('PASS selectable budget legend, shared palette, net refunds, zero values and unchanged monthly limits');}

{const added=T.axis63CategoryChange(s,'Expense','New category','First','create');assert.deepEqual(added.classificationMetadata.activity_hierarchy.Expense['New category'],['First']);assert(added.classificationMetadata.activity_hierarchy['Other Movement'].Reimbursements.includes('New category'));const expanded=T.axis63CategoryChange(added,'Expense','New category','Second','subcategory');assert.equal(expanded.classificationMetadata.activity_hierarchy.Expense['New category'].length,2);const removed=T.axis63CategoryChange(s,'Expense','Home','','delete');assert.equal(removed.transactions.length,s.transactions.length);assert.deepEqual(T.ledger(removed,end).balances,T.ledger(s,end).balances);assert.equal(T.breakdown(removed,removed.transactions).expense,T.breakdown(s,s.transactions).expense);assert.equal(T.breakdown(removed,removed.transactions).income,T.breakdown(s,s.transactions).income);assert(!removed.classificationMetadata.activity_hierarchy.Expense.Home);assert(!removed.budgets.some(x=>x.category==='Home'));assert(T.axis63MissingRows(removed).some(x=>x.id==='10'));assert.equal(T.axis20Audit(removed,end).unclassified,T.axis63MissingRows(removed).length);assert.equal(JSON.stringify(s),before);console.log('PASS category creation, deletion with retained reimbursement, unchanged account balances and missing-category audit');}

{const T=window.FolioLedgerTest,added=T.axis63CategoryChange(s,'Expense','Home','Repairs','subcategory'),removed=T.axis65DeleteSubcategory(added,'Expense','Home','Rent');assert.deepEqual(removed.transactions,s.transactions);assert.deepEqual(removed.budgets,s.budgets);assert.deepEqual(T.ledger(removed,end).balances,T.ledger(s,end).balances);assert.equal(T.breakdown(removed,removed.transactions).expense,T.breakdown(s,s.transactions).expense);assert(T.axis63MissingRows(removed).some(t=>t.category==='Home'));assert(!removed.classificationMetadata.activity_hierarchy.Expense.Home.includes('Rent'));assert.throws(()=>T.axis65DeleteSubcategory(removed,'Expense','Home','Repairs'));console.log('PASS subcategory deletion preserves parent budget and transaction amounts, flags missing classification');}

{const T=window.FolioLedgerTest,r=T.axis121BudgetRange('quarter','2026-12','2026-12-14'),past=T.axis121BudgetRange('quarter','2026-02','2026-12-14');assert.equal(r.from,'2026-10-01');assert.equal(r.to,'2026-12-14');assert.equal(r.multiplier,3);assert.equal(past.from,'2026-01-01');assert.equal(past.to,'2026-03-31');assert.equal(T.axis121BudgetSummary(s,{},'quarter','2026-12','2026-12-14').limit,300);console.log('PASS quarterly budget boundaries and scaled limit');}

{const T=window.FolioLedgerTest,tx=s.transactions.find(t=>t.type==='expense'&&T.v90Valid(s,T.v90Activity(s,t))&&T.axis77DuplicateDraft(s,t)),draft=tx&&T.axis77DuplicateDraft(s,tx,'2026-12-14');assert(draft);assert.equal(draft.date,'2026-12-14');assert.equal(draft.amount,tx.amount);assert(!Object.hasOwn(draft,'id'));assert.equal(T.axis77DuplicateDraft(s,{...tx,linkedEventId:'linked'}),null);const history=T.axis77BudgetHistory(s,{},'2026-12-14');assert(history.every(r=>r.to<'2026-12-01'&&r.limit===100));console.log('PASS fresh duplicate draft and historical budget range');}
