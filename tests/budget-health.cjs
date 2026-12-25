const assert=require('node:assert/strict');
const R={createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}};
global.window={React:R,AxisAutomation:require('../automation.js'),FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),FolioVault:{linked:()=>false}};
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
app.state.page='health';page=app.health();assert(txt(page).includes('Cash available'));assert(txt(page).includes('Available after lending withdrawal'));assert(txt(page).includes('Available to spend'));assert(!txt(page).includes('Cash runway'));assert(txt(page).includes('Monthly cash flow'));assert(!txt(page).includes('Recurring expense candidates'));assert(txt(page).includes('Review cash flow'));
console.log('PASS monthly, 365-day and YTD budgets, leap-year date ranges, limits, reimbursements, ownership, unchanged monthly edit, cash health and UI');

{const items=T.axis51BudgetItems(s,[{name:'Home',value:-10,rows:[]},{name:'Travel',value:0,rows:[]}],m);assert.equal(items[0].limit,100);assert.equal(items[1].limit,null);assert.equal(items[0].value,-10);assert.equal(items[1].value,0);assert.equal(JSON.stringify(s),before);console.log('PASS selectable budget legend, shared palette, net refunds, zero values and unchanged monthly limits');}

{const added=T.axis63CategoryChange(s,'Expense','New category','First','create');assert.deepEqual(added.classificationMetadata.activity_hierarchy.Expense['New category'],['First']);assert(added.classificationMetadata.activity_hierarchy['Other Movement'].Reimbursements.includes('New category'));const expanded=T.axis63CategoryChange(added,'Expense','New category','Second','subcategory');assert.equal(expanded.classificationMetadata.activity_hierarchy.Expense['New category'].length,2);const removed=T.axis63CategoryChange(s,'Expense','Home','','delete');assert.equal(removed.transactions.length,s.transactions.length);assert.deepEqual(T.ledger(removed,end).balances,T.ledger(s,end).balances);assert.equal(T.breakdown(removed,removed.transactions).expense,T.breakdown(s,s.transactions).expense);assert.equal(T.breakdown(removed,removed.transactions).income,T.breakdown(s,s.transactions).income);assert(!removed.classificationMetadata.activity_hierarchy.Expense.Home);assert(!removed.budgets.some(x=>x.category==='Home'));assert(T.axis63MissingRows(removed).some(x=>x.id==='10'));assert.equal(T.axis20Audit(removed,end).unclassified,T.axis63MissingRows(removed).length);assert.equal(JSON.stringify(s),before);console.log('PASS category creation, deletion with retained reimbursement, unchanged account balances and missing-category audit');}

{const T=window.FolioLedgerTest,added=T.axis63CategoryChange(s,'Expense','Home','Repairs','subcategory'),removed=T.axis65DeleteSubcategory(added,'Expense','Home','Rent');assert.deepEqual(removed.transactions,s.transactions);assert.deepEqual(removed.budgets,s.budgets);assert.deepEqual(T.ledger(removed,end).balances,T.ledger(s,end).balances);assert.equal(T.breakdown(removed,removed.transactions).expense,T.breakdown(s,s.transactions).expense);assert(T.axis63MissingRows(removed).some(t=>t.category==='Home'));assert(!removed.classificationMetadata.activity_hierarchy.Expense.Home.includes('Rent'));assert.throws(()=>T.axis65DeleteSubcategory(removed,'Expense','Home','Repairs'));console.log('PASS subcategory deletion preserves parent budget and transaction amounts, flags missing classification');}

{const T=window.FolioLedgerTest,r=T.axis121BudgetRange('quarter','2026-12','2026-12-14'),past=T.axis121BudgetRange('quarter','2026-02','2026-12-14');assert.equal(r.from,'2026-10-01');assert.equal(r.to,'2026-12-14');assert.equal(r.multiplier,3);assert.equal(past.from,'2026-01-01');assert.equal(past.to,'2026-03-31');assert.equal(T.axis121BudgetSummary(s,{},'quarter','2026-12','2026-12-14').limit,300);console.log('PASS quarterly budget boundaries and scaled limit');}

{const T=window.FolioLedgerTest,tx=s.transactions.find(t=>t.type==='expense'&&T.v90Valid(s,T.v90Activity(s,t))&&T.axis77DuplicateDraft(s,t)),draft=tx&&T.axis77DuplicateDraft(s,tx,'2026-12-14');assert(draft);assert.equal(draft.date,'2026-12-14');assert.equal(draft.amount,tx.amount);assert(!Object.hasOwn(draft,'id'));assert.equal(T.axis77DuplicateDraft(s,{...tx,linkedEventId:'linked'}),null);const history=T.axis77BudgetHistory(s,{},'2026-12-14');assert(history.every(r=>r.to<'2026-12-01'&&r.limit===100));console.log('PASS fresh duplicate draft and historical budget range');}

{const f=window.FolioEmpty();f.accounts=[a('p','Coinbase','Crypto',1000),a('cash','Coinbase Cash','Checking',200),a('card','Card','Credit card',-50),a('other','Other savings','HYSA',100,'Claudia')];f.transactions=[{id:'vault',date:'2026-12-01',type:'buy',account:'p',amount:500,category:'Investment purchases',note:'Synthetic',symbol:'SIRLOINUSDC',units:500,price:1,fee:0}];const initial=JSON.stringify(f),x=T.axis121HealthSummary(f,{householdOwner:'Sebastian'},end);assert.equal(x.cash,200);assert.equal(x.available,150);assert.equal(x.lending.value,500);assert.equal(x.potentialLiquidity,700);assert.equal(x.netLiquidity,650);assert.equal(x.lending.stale,true);assert.equal(T.axis121HealthSummary(f,{householdOwner:'Claudia'},end).lending.value,0);assert.equal(T.axis121HealthSummary(f,{},'2026-11-30').lending.value,0);assert.equal(JSON.stringify(f),initial);
 const redeem={...f,transactions:[...f.transactions,{id:'withdraw',date:'2026-12-05',type:'sell',account:'p',amount:100,category:'Investment sales',note:'Synthetic withdrawal',symbol:'SIRLOINUSDC',units:100,price:1,fee:0},{id:'settle',date:'2026-12-05',type:'transfer',account:'p',to:'cash',amount:100,category:'Internal transfers',note:''}]};const y=T.axis121HealthSummary(redeem,{householdOwner:'Sebastian'},end);assert.equal(y.cash,300);assert.equal(y.lending.value,400);assert.equal(y.netLiquidity,x.netLiquidity);assert.equal(T.axis121HealthSummary({...f,accounts:f.accounts.map(a=>a.id==='p'?{...a,closed:true}:a)},{},end).lending.value,0);
 console.log('PASS V9.2 lending liquidity separation, owner and date scope, stale valuation, redemption conservation and immutability');}

{const before95=JSON.stringify(s),recent=T.axis95RecentChoices(s,{householdOwner:'Sebastian'},'Expense','',end);assert(recent.length>0&&recent.length<=3);assert(recent.every(x=>x.account==='cash'));assert.equal(new Set(recent.map(x=>x.key)).size,recent.length);assert.equal(T.axis95RecentChoices(s,{householdOwner:'Claudia'},'Expense','',end)[0].account,'other');assert.deepEqual(T.axis95RecentChoices(s,{},'Other Movement','',end),[]);const source=s.transactions.find(t=>t.id==='9'),copy={...source,id:'new-95',note:'  '+source.note+'  '};assert(T.axis95Duplicate(s,copy));assert(!T.axis95Duplicate(s,{...copy,amount:source.amount+1}));assert(!T.axis95Duplicate(s,{...copy,date:'2026-12-11'}));assert.equal(JSON.stringify(s),before95);console.log('PASS V9.5 recent classified choices, ownership, exact duplicate guard and read-only history');}

{const snapshot=JSON.stringify(s),r={name:'Rent template',type:'Expense',category:'Home',subcategory:'Rent',account:'cash',to:'',note:'Rent',amount:999,date:end};const saved=T.axis95ChangeTemplates(s,[],{kind:'save',name:r.name,template:r});assert.equal(saved.length,1);assert(!Object.hasOwn(saved[0],'amount'));assert(!Object.hasOwn(saved[0],'date'));assert(T.axis95TemplateValid(s,{},saved[0]));assert(!T.axis95TemplateValid(s,{householdOwner:'Claudia'},saved[0]));assert(!T.axis95TemplateValid(s,{}, {...saved[0],account:'closed'}));assert.deepEqual(T.axis95ChangeTemplates(s,saved,{kind:'remove',name:r.name}),[]);const transfer={name:'Savings route',type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts',account:'cash',to:'sav',note:''};assert(T.axis95TemplateValid(s,{},transfer));assert(!T.axis95TemplateValid(s,{}, {...transfer,to:'cash'}));assert.equal(JSON.stringify(s),snapshot);console.log('PASS V9.5 named templates strip amounts and dates, scope and active accounts validated');}
{const f=structuredClone(s);const sample=f.transactions.find(t=>t.id==='9');for(let i=0;i<3;i++){const id='suggest-'+i;f.transactions.push({...sample,id,note:'Local Shop',date:'2026-12-01'});f.classificationMetadata.records.push({transaction_id:id,activity_type:'Expense',activity_category:'Home',activity_subcategory:'Rent',category:'Home',subcategory:'Rent'});}const q=T.axis95DescriptionSuggestion(f,{},'Expense','cash',' local  shop ',end);assert.equal(q?.count,3);assert.equal(q.category,'Home');assert.equal(T.axis95DescriptionSuggestion(f,{},'Expense','sav','local shop',end),null);f.classificationMetadata.records.at(-1).activity_category='Travel';f.classificationMetadata.records.at(-1).activity_subcategory='Trip';assert.equal(T.axis95DescriptionSuggestion(f,{},'Expense','cash','Local Shop',end),null);console.log('PASS V9.5 description suggestions require three agreeing classified records');}
{const f=structuredClone(s);f.classificationMetadata.activity_hierarchy['Other Movement']['Internal Transfer'].push('External Money');for(const [id,type,account,date] of [['out','expense','cash','2026-12-05'],['in','income','sav','2026-12-06']]){f.transactions.push({id,type,account,date,amount:500,note:'Transfer',category:'External deposits of own money'});f.classificationMetadata.records.push({transaction_id:id,activity_type:'Other Movement',activity_category:'Internal Transfer',activity_subcategory:'External Money'});}const before=JSON.stringify(f),q=T.axis95TransferMatches(f,end);assert.equal(q[0]?.status,'Possible match');assert.equal(q[0].list[0].id,'in');assert.equal(JSON.stringify(f),before);f.transactions.push({...f.transactions.at(-1),id:'in2'});f.classificationMetadata.records.push({...f.classificationMetadata.records.at(-1),transaction_id:'in2'});assert.equal(T.axis95TransferMatches(f,end)[0].status,'Ambiguous');console.log('PASS V9.5 read-only transfer pairing and ambiguity');}
// V18.2 dashboard uses the Budget calculation. A reimbursement reduces the running total.
{
 const dashboard=T.budgetSeries182(s,{page:'budget'},end);
 assert.equal(dashboard.days,31);assert.equal(dashboard.points.length,13);
 assert.deepEqual(dashboard.points.slice(0,5),[80,70,70,75,75]);
 assert.equal(dashboard.points.at(-1),dashboard.b.tracked);assert.equal(dashboard.b.unlimitedSpending,40);
 const noLimits=T.budgetSeries182({...s,budgets:[]},{},end);
 assert.equal(noLimits.points.at(-1),115);assert.equal(T.budgetSeries182(s,{},'2024-02-09').days,29);
 assert.equal(JSON.stringify(s),before);
 assert.equal(T.statusKind182({saveStatus:'Saved'},false),'local');
 assert.equal(T.statusKind182({saveStatus:'Saved',syncStatus:'Synced · 12:30'},true),'ok');
 assert.equal(T.statusKind182({saveStatus:'Saved',syncStatus:'Sync pending'},true),'wait');
 assert.equal(T.statusKind182({saveStatus:'Save failed'},false),'error');
 assert.equal(T.statusKind182({saveStatus:'Saved',syncStatus:'Sync paused'},true),'error');
}
{
 const book=window.FolioEmpty();
 book.accounts=[a('h','High yield','HYSA',0),a('b','Broker','Brokerage',0),a('c','Checking','Checking',0),a('d','Digital','Crypto',0),a('o','Other','HYSA',0,'Claudia')];
 const records=[
  ['2024-02-29','h',1,'Interest'],['2026-09-04','h',5,'Interest'],['2026-11-04','c',8,'Dividends',{earningsSourceAccount:'b',earningsSourceAsset:'VTI',earningsKind:'dividend'}],
  ['2026-12-08','d',3,'Staking'],['2026-12-10','d',4,'Lending'],['2026-12-11','c',10,'Promotional Rewards'],
  ['2026-12-12','o',40,'Interest'],['2026-12-13','h',11,'Interest'],['2026-12-14','h',500,'Interest'],
  ['2026-12-12','c',100,'Bonus'],['2026-12-12','c',250,'Between Accounts',{type:'transfer',to:'h'}]
 ];
 const income={Investments:['Interest','Dividends','Staking','Lending'],Rewards:['Promotional Rewards'],Employment:['Bonus']};
 book.transactions=records.map(([date,account,amount,kind,x],i)=>t(String(i),date,'income',account,amount,kind,'',x));
 book.classificationMetadata={activity_hierarchy:{Income:income,Expense:{},'Other Movement':{'Internal Transfer':['Between Accounts']}},category_hierarchy:{income,expense:{}},records:records.map(([,,,kind],i)=>({transaction_id:String(i),activity_type:kind==='Between Accounts'?'Other Movement':'Income',activity_category:kind==='Between Accounts'?'Internal Transfer':Object.keys(income).find(k=>income[k].includes(kind)),activity_subcategory:kind}))};
 const copy=JSON.stringify(book),events=T.incomeRecords182(book,scope,end);
 const model=(period,year,quarter)=>T.incomeSeries182(events,T.incomeRange182(events,{intelPeriod:period,incomeYear182:year,quarter182:quarter},end));
 const ytd=model('year');assert.equal(ytd.all.total,41);assert.deepEqual(ytd.all.parts,{hysa:16,dividend:8,staking:3,lending:4,promo:10});
 assert.equal(ytd.groups[10].records[0].account,'Broker');assert.equal(ytd.groups[10].records[0].symbol,'VTI');
 assert.equal(model('month').all.total,28);assert.equal(model('month').groups.length,31);
 assert.equal(model('quarter').all.total,36);assert.equal(model('quarter','2026',3).all.total,5);
 const prior=model('year','2024');assert.equal(prior.groups.length,12);assert.equal(prior.groups[1].total,1);assert.equal(prior.groups[2].total,0);
 assert.equal(model('all').all.total,42);assert.equal(model('all').groups.length,3);
 assert.equal(T.incomeRecords182(book,{},end).reduce((n,x)=>n+x.amount,0),82);
 assert.equal(JSON.stringify(book),copy);
 console.log('PASS dashboard pace, status colors, income attribution, HYSA, owner and calendar boundaries, no mutations');
}
{
 window.AxisAutomation=require('../automation.js');
 const d=structuredClone(s),date='2026-12-13';
 for(const z of [{},scope]){
  const calendar=T.axis151ActivityCalendar(d,z,'2026-12',date).total;
  const budget=T.budgetSeries182(d,z,date),trend=T.axis12Periods(d,z,'month','2026-12-01',date)[0];
  assert.equal(budget.points.at(-1),z===scope?70:75);
  assert.equal(calendar.expense,z===scope?110:115);
  assert.equal(calendar.expense,budget.b.tracked+budget.b.unlimitedSpending);
  assert.equal(calendar.reimbursements,10);assert.equal(trend.expense,calendar.expense);
  assert.equal(trend.savings,calendar.net);
  const report=T.axis45MonthlySummary(d,z,'2027-01-02','2026-12');
  assert.equal(report.a.expense,T.axis121BudgetSummary(d,z,'month','2026-12','2027-01-02').spent);
 }
 console.log('PASS calendar, Dashboard budget, Trends and monthly review agree across ownership scopes');
}

// One date follows grouping changes. Prices, transfers and future rows do not alter the totals.
{
 const book=structuredClone(s),copy=JSON.stringify(book),model=(analyticsFrequency,extra={})=>T.trendModel47(book,{analyticsFrequency,...extra},end);
 const dec=model('month'),q4=model('quarter'),year=model('year'),all=model('custom');
 assert.deepEqual([dec,q4,year,all].map(m=>m.current.expense),[115,315,435,564]);
 assert.equal(dec.current.rate,null);assert.equal(dec.current.savings,-115);
 assert.equal(dec.prior.to,'2026-11-13');assert.equal(dec.prior.expense,100);
 assert.equal(model('quarter',{analyticsAnchor:'2026-09-10'}).current.expense,100);
 assert.equal(model('month',{householdOwner:'Sebastian'}).current.expense,110);
 assert.equal(model('custom',{analyticsFrom:'2026-12-01'}).current.expense,115);
 assert.equal(all.current.rate,336/900*100);assert.equal(all.current.income,900);
 assert.equal(model('month').rows,dec.rows);
 assert.throws(()=>model('custom',{analyticsFrom:'2026-12-05',analyticsTo:'2026-12-01'}));
 const empty=T.trendModel47(window.FolioEmpty(),{},end);assert.equal(empty.current.count,0);assert.equal(empty.current.rate,null);
 assert.equal(JSON.stringify(book),copy);
 const changed=structuredClone(book);changed.transactions.find(t=>t.id==='9').amount+=10;
 assert.equal(T.trendModel47(changed,{},end).current.expense,125);
 console.log('PASS V47 calendar selection, matched dates, reimbursements, owner scope, rate gaps and cache invalidation');
}
