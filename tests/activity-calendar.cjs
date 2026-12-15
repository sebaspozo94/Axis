const assert=require('node:assert/strict'),A=require('../automation.js'),C=require('../cashflow.js');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),AxisCashFlow:C,AxisAutomation:A,FolioVault:{linked:()=>false}};
require('../app.js');
const T=window.FolioLedgerTest,s=window.FolioEmpty();
s.accounts=[{id:'a',name:'Checking',type:'Checking',opening:1000,owner:'Sebastian'},{id:'b',name:'Savings',type:'HYSA',opening:0,owner:'Sebastian'},{id:'c',name:'Other checking',type:'Checking',opening:100,owner:'Claudia'}];
const H={Income:{Employment:['Main Employment']},Expense:{Home:['Rent','Utilities'],Travel:['Trip']},'Other Movement':{Reimbursements:['Home'],'Internal Transfer':['Between Accounts']}};
const t=(id,date,type,account,amount,category,extra={})=>({id,date,type,account,amount,category,note:id,...extra});
const rows=[
[t('salary','2025-01-05','income','a',500,'Employment'),'Income','Employment','Main Employment'],
[t('rent','2025-01-05','expense','a',100,'Home'),'Expense','Home','Rent'],
[t('utility','2025-01-05','expense','a',20,'Home'),'Expense','Home','Utilities'],
[t('refund','2025-01-05','income','a',10,'Refund / reimbursement · Home'),'Other Movement','Reimbursements','Home'],
[t('transfer','2025-01-05','transfer','a',30,'Internal transfers',{to:'b',destinationDate:'2025-01-06'}),'Other Movement','Internal Transfer','Between Accounts'],
[t('travel','2025-01-07','expense','a',25,'Travel'),'Expense','Travel','Trip'],
[t('other','2025-01-05','expense','c',15,'Home'),'Expense','Home','Rent'],
[t('prior','2024-12-31','expense','a',90,'Home'),'Expense','Home','Rent'],
[t('next','2025-02-01','expense','a',100,'Home'),'Expense','Home','Rent']];
s.transactions=rows.map(x=>x[0]);s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:H.Income,expense:H.Expense},records:rows.map(([t,type,category,subcategory])=>({transaction_id:t.id,activity_type:type,activity_category:category,activity_subcategory:subcategory,category:t.category,subcategory}))};
const before=JSON.stringify(s),z={activityYear:'2025',activityMonth:'01',activityCalendarDay:'2025-01-05'};
let c=T.axis151ActivityCalendar(s,z,'2025-01','2025-01-31');assert.equal(c.selected.count,6);assert.equal(c.selected.income,500);assert.equal(c.selected.expense,125);assert.equal(c.selected.net,375);assert.equal(c.total.net,350);assert.equal(c.total.count,7);assert.equal(c.days.get('2025-01-06').count,0);
c=T.axis151ActivityCalendar(s,{...z,householdOwner:'Sebastian',activityAccount:'a'},'2025-01','2025-01-31');assert.equal(c.selected.net,390);assert.equal(c.selected.count,5);assert.equal(c.total.net,365);
c=T.axis151ActivityCalendar(s,{...z,activityAccount:'b',activityCalendarDay:'2025-01-06'},'2025-01','2025-01-31');assert.equal(c.selected.count,1);assert.equal(c.selected.net,0);
c=T.axis151ActivityCalendar(s,{...z,activityCategory:'Home',activitySubcategory:'Rent'},'2025-01','2025-01-31');assert.equal(c.selected.count,2);assert.equal(c.selected.net,-115);
c=T.axis151ActivityCalendar(s,{...z,activityQuick:'income'},'2025-01','2025-01-31');assert.equal(c.selected.net,500);assert.equal(c.selected.count,1);
c=T.axis151ActivityCalendar(s,{...z,activityQuick:'other'},'2025-01','2025-01-31');assert.equal(c.selected.net,10);assert.equal(c.selected.count,2);
assert.equal(T.axis151Month(z),'2025-01');assert.equal(T.axis151Month({activityFrom:'2024-02-14'}),'2024-02');assert.equal(JSON.stringify(s),before);
const app=Object.create(window.FolioApp.prototype);app.state={data:s,...z,activityView:'calendar'};app.setState=x=>Object.assign(app.state,x);app.go=()=>{};
const nodes=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(nodes)]:[],txt=x=>x&&typeof x==='object'?(x.children||[]).flat(Infinity).map(txt).join(' '):typeof x==='string'?x:'';
let page=app.transactions();assert(txt(page).includes('Activity calendar'));assert(txt(page).includes('Transactions · 2025-01-05'));assert(txt(page).includes('Day balance'));let btn=nodes(page).find(n=>n.props['aria-label']?.startsWith('2025-01-07 ·'));assert(btn);btn.props.onClick();assert.equal(app.state.activityCalendarDay,'2025-01-07');page=app.transactions();assert(txt(page).includes('Transactions · 2025-01-07'));assert(nodes(page).filter(n=>n.props.className==='v83-tx').length===1);
const account=nodes(page).find(n=>n.tag==='select'&&n.props['aria-label']==='Account');assert(account);account.props.onChange({target:{value:'a'}});assert.equal(app.state.activityAccount,'a');
page=app.transactions();const next=nodes(page).find(n=>n.props['aria-label']==='Next activity month');next.props.onClick();assert.equal(app.state.activityMonth,'02');assert.equal(app.state.activityCalendarDay,'');page=app.transactions();assert(txt(page).includes('February 2025'));const list=nodes(page).find(n=>n.tag==='button'&&txt(n)==='List');list.props.onClick();assert.equal(app.state.activityView,'list');assert.equal(app.state.activityMonth,'02');assert.equal(app.state.activityAccount,'a');assert(!txt(app.transactions()).includes('Activity calendar'));
console.log('PASS Activity calendar daily/month totals, reimbursements, excluded transfers, account posting dates, owner/category/subcategory filters, selected-day list and navigation');

// V2.1: device-local view preference, calendar date draft and list date shortcuts.
{
const prefs21=new Map();global.localStorage={getItem:k=>prefs21.get(k)||null,setItem:(k,v)=>prefs21.set(k,v)};
app.state={data:s,...z,activityView:'calendar'};let draft21;app.open=(...args)=>{draft21=args};let view21=app.transactions();const add21=nodes(view21).find(n=>txt(n)==='Add activity on 2025-01-05'&&n.tag==='button');assert(add21);add21.props.onClick();assert.deepEqual(draft21,['transactions',null,{type:'expense',date:'2025-01-05'}]);
nodes(view21).find(n=>n.tag==='button'&&txt(n)==='List').props.onClick();assert.equal(prefs21.get('axis-activity-view'),'list');view21=app.transactions();const all21=nodes(view21).find(n=>n.tag==='button'&&txt(n)==='All dates');assert(all21);all21.props.onClick();assert.equal(app.state.activityYear,'all');assert.equal(app.state.activityMonth,'all');view21=app.transactions();nodes(view21).find(n=>n.tag==='button'&&txt(n)==='Calendar').props.onClick();assert.equal(prefs21.get('axis-activity-view'),'calendar');assert.equal(JSON.stringify(s),before);console.log('PASS V2.1 activity view preference, date shortcuts and calendar entry draft');
}

{
const d=structuredClone(s);d.transactions=[];d.classificationMetadata.records=[];
function add22(id,date,type,amount,cat,sub,account='a',rawType='expense',rawCat=cat){d.transactions.push(t(id,date,rawType,account,amount,rawCat));d.classificationMetadata.records.push({transaction_id:id,activity_type:type,activity_category:cat,activity_subcategory:sub,category:rawCat,subcategory:sub});}
for(const [i,date] of ['2025-01-01','2025-01-10','2025-02-05','2025-03-01','2025-03-15','2025-03-25'].entries())add22('old'+i,date,'Expense',50,'Home','Rent');
add22('new','2025-04-05','Expense',200,'Home','Rent');
add22('pay','2025-04-07','Income',1000,'Employment','Main Employment','a','income');
add22('refund','2025-04-08','Other Movement',20,'Reimbursements','Home','a','income','Refund / reimbursement · Home');
add22('other','2025-04-09','Expense',500,'Home','Rent','c');
add22('today','2025-05-01','Expense',900,'Home','Rent');
const before22=JSON.stringify(d),q=T.axis22Insights(d,{householdOwner:'Sebastian'},'2025-05-01');
assert.equal(q.from,'2025-04-01');assert.equal(q.to,'2025-04-30');assert.equal(q.ready,true);assert.equal(q.now.income,1000);assert.equal(q.now.expense,180);assert.equal(q.now.savings,820);assert.equal(q.avg.expense,100);assert.equal(q.changes[0].delta,80);assert.equal(q.top[0].share,100);assert.equal(q.unusual.length,1);assert.equal(q.unusual[0].id,'new');assert.equal(q.unusual[0].median,50);
assert.equal(T.axis22Insights(d,{householdOwner:'Claudia'},'2025-05-01').ready,false);assert.equal(T.axis22Insights(d,{},'2025-05-01').now.expense,680);assert.equal(JSON.stringify(d),before22);
app.state={data:d,analyticsTab:'insights'};assert(txt(app.analytics()).includes('Financial pulse'));assert(txt(app.analytics()).includes('Unusual expenses'));console.log('PASS V2.2 matched windows, owner scope, reimbursement netting, insufficient history, unusual expenses and immutable ledger');
}

{
app.state={data:s,analyticsTab:'insights'};
const page25=app.analytics();assert(txt(page25).includes('Financial pulse'));assert(nodes(page25).some(n=>n.tag==='svg'||n.props.className==='donut-wrap')||txt(page25).includes('No positive net category expenses'));
const f=window.FolioLedgerTest.axis24Simulate(1000,100,1,[0,5,10]);assert.equal(f.contributions,1200);assert.equal(f.series[0].end,2200);assert(f.series[2].end>f.series[1].end);assert.throws(()=>window.FolioLedgerTest.axis24Simulate(1000,-1,1,[0]));
assert.deepEqual(window.FolioLedgerTest.axis24CashScenario([{date:'2025-01-01',value:100},{date:'2025-01-02',value:80}],30).map(p=>p.value),[100,81]);
console.log('PASS V2.4 scenario math and Insights chart availability');
}

{
const d=structuredClone(s),today=new Date(),asOf=new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())).toISOString().slice(0,10),ago=n=>C.shift(asOf,-n);
d.transactions=[];d.classificationMetadata.records=[];
for(const [i,day] of [120,110,85,60,50,40,10].entries()){const id='plot'+i;d.transactions.push(t(id,ago(day),'expense','a',i===6?200:50,'Home'));d.classificationMetadata.records.push({transaction_id:id,category:'Home',subcategory:'Rent',activity_type:'Expense',activity_category:'Home',activity_subcategory:'Rent'});}
app.state={data:d,analyticsTab:'insights'};const page=app.analytics(),labels=nodes(page).filter(n=>n.tag==='svg').map(n=>n.props['aria-label']);assert(labels.includes('Recent versus usual financial activity'));assert(nodes(page).some(n=>n.props['aria-label']==='Net expense changes by category'));assert(nodes(page).some(n=>n.props.className==='axis47-spending-legend'));const carousel=nodes(page).find(n=>typeof n.tag==='function'&&n.tag.name==='Axis47ExpenseCarousel');assert(carousel);assert(carousel.props.rows.length>0);assert(txt(page).includes('Typical 30 days'));assert(!txt(page).includes('Accent ='));assert(!txt(page).includes('View recent movements'));const c47=new carousel.tag(carousel.props);c47.props=carousel.props;const cv=c47.render();assert(nodes(cv).some(n=>n.props['aria-label']==='Unusual expense carousel'));assert(nodes(cv).filter(n=>n.props.className==='axis32-slide axis47-expense').length===carousel.props.rows.length);assert(txt(cv).includes('Recorded expense'));assert(txt(cv).includes('Typical expense'));
window.AxisInvestment=require('../investment.js');app.state={data:d,planTab:'simulator'};const sim=app.plan();assert(txt(sim).includes('Financial simulator'));assert(nodes(sim).some(n=>n.props['aria-label']==='Hypothetical investment growth'));assert(nodes(sim).some(n=>n.props['aria-label']==='Cash flow sensitivity'));console.log('PASS actual Insights chart rendering and simulator chart rendering');
}

{const b=T.axis25BarChart([{label:'Negative expense change',values:[-50,0,null]},{label:'Positive change',values:[100]}],{label:'Test'});assert(txt(b).includes('50'));assert(txt(b).includes('100'));assert(nodes(b).filter(n=>n.tag==='rect').length===3);const l=T.axis25Lines([{label:'Values',values:[10,20,30],color:'red'}],['2025-01-01','2025-01-02','2025-01-11'],'Date plot');const lines=nodes(l).filter(n=>n.tag==='line'&&n.props.stroke==='red');assert.equal(lines.length,2);assert(Math.abs((lines[1].props.x2-lines[1].props.x1)/(lines[0].props.x2-lines[0].props.x1)-9)<1e-8);assert(txt(l).includes('Chart values'));console.log('PASS chart visible numbers, missing-vs-zero, date spacing and exact endpoints');}

{const r=T.axis40ActivityTotals(s,z,T.v83ActivityRows(s,z),'2025-01-31');assert.equal(r.count,7);assert.equal(r.income,500);assert.equal(r.expense,150);assert.equal(r.net,350);assert.equal(T.axis40AccountMatches(s.accounts,'Claudia checking')[0].id,'c');assert.equal(T.axis40AccountMatches(s.accounts,'hysa')[0].id,'b');app.state={data:s,...z,activityView:'list'};const v=app.transactions();assert(txt(v).includes('Activity at a glance'));assert(nodes(v).some(e=>e.props.id==='axis40-activity-filters'&&e.props.hidden));nodes(v).find(e=>e.tag==='button'&&txt(e)==='Date, account & category filters').props.onClick();assert.equal(app.state.activityFiltersOpen,true);assert.equal(JSON.stringify(s),before);console.log('PASS V4 filtered activity summary, account search matching and collapsible filters');}

{const d=structuredClone(s);d.transactions.push(t('first-feb','2025-02-02','expense','a',60,'Home'));d.classificationMetadata.records.push({transaction_id:'first-feb',activity_type:'Expense',activity_category:'Home',activity_subcategory:'Rent'});const p=T.axis41MonthProgress(d,{},'2025-02-06');assert.equal(p.days,5);assert.equal(p.to,'2025-02-05');assert.equal(p.priorTo,'2025-01-05');assert.equal(p.current.expense,160);assert.equal(p.prior.expense,125);assert.equal(T.axis41MonthProgress(d,{},'2025-02-01').ready,false);assert.equal(T.axis41MonthProgress(d,{},'2025-03-31').days,28);assert.equal(T.axis41MonthProgress(d,{householdOwner:'Claudia'},'2025-02-06').ready,false);const prior=JSON.stringify(d);const signals=T.axis41Signals(d,{},'2025-02-06');assert(Array.isArray(signals));assert.equal(JSON.stringify(d),prior);app.state={data:d,analyticsTab:'insights'};const page=app.analytics();assert(txt(page).includes('Worth reviewing'));assert(!txt(page).includes('Month-to-date progress'));const mtd=nodes(page).find(n=>n.tag==='button'&&txt(n)==='Month to date');assert(mtd);mtd.props.onClick();assert(txt(app.analytics()).includes('Month-to-date progress'));assert(!txt(app.analytics()).includes('Financial pulse'));console.log('PASS V4.1 matched completed-day comparison, month boundaries, insufficient scope, read-only priorities');}

{const d=structuredClone(s),before42=JSON.stringify(d),r={detailResidual:2,unusual:[{category:'Home',date:'2025-02-01',amount:75}],ready:true,changes:[{category:'Home',delta:40}],from:'2025-01-01',to:'2025-01-31'};assert.equal(T.axis42Level('invalid'),'balanced');const signals=level=>T.axis41Signals(d,{},'2025-02-06',r,level).map(x=>x.id);assert(signals('focused').includes('consistency'));assert(!signals('focused').includes('unusual'));assert(signals('balanced').includes('unusual'));assert(!signals('balanced').includes('change'));assert(signals('detailed').includes('change'));app.state={data:d,analyticsTab:'insights'};const v=app.analytics();const detailed=nodes(v).find(n=>n.tag==='button'&&txt(n)==='Detailed');assert(detailed);detailed.props.onClick();assert.equal(app.state.axis42InsightLevel,'detailed');assert.equal(JSON.stringify(d),before42);console.log('PASS V4.2 sensitivity presets, critical signal retention, controls and immutable ledger');}

{
const d=structuredClone(s);d.goals=[{id:'g1',name:'Emergency',target:1200,saved:0,linkedAccount:'b'},{id:'g2',name:'Travel',target:100,saved:0,linkedAccount:'b'},{id:'g3',name:'Completed',target:50,saved:75},{id:'g4',name:'Missing',target:200,saved:50,linkedAccount:'missing'},{id:'g5',name:'Manual',target:100,saved:1}];
const before43=JSON.stringify(d),rows=T.axis43GoalRows(d,'2025-01-31',6),g=id=>rows.find(x=>x.g.id===id);
assert.equal(g('g1').saved,30);assert.equal(g('g1').gap,1170);assert.equal(g('g1').monthly,195);assert.equal(g('g1').overlap,true);assert.equal(g('g2').overlap,true);assert.equal(g('g3').complete,true);assert.equal(rows.at(-1).g.id,'g3');assert.equal(g('g4').saved,null);assert.equal(g('g4').monthly,null);assert.equal(g('g5').monthly,16.5);
app.state={data:d,planTab:'goals'};const v=app.plan();assert(txt(v).includes('Savings goals'));assert(txt(v).includes('Shares an account with another goal'));assert(txt(v).includes('Reached goals (1)'));const six=nodes(v).find(n=>n.tag==='button'&&txt(n)==='6 mo');assert(six);six.props.onClick();assert.equal(app.state.axis43GoalMonths,6);assert.equal(JSON.stringify(d),before43);console.log('PASS goal funding gaps, horizon math, overlapping accounts, missing links, completed targets and immutable ledger');
}
{
const d=structuredClone(s);d.accounts.push({id:'broker',name:'Brokerage',type:'Brokerage',opening:1000,owner:'Sebastian'});d.classificationMetadata.activity_hierarchy.Income.Investments=['Dividends','Interest','Staking','Lending','Rewards'];d.classificationMetadata.category_hierarchy.income.Investments=['Dividends','Interest','Staking','Lending','Rewards'];
function earn(id,date,account,amount,sub,extra={}){const tx=t(id,date,'income',account,amount,'Investments',extra);d.transactions.push(tx);d.classificationMetadata.records.push({transaction_id:id,activity_type:'Income',activity_category:'Investments',activity_subcategory:sub,category:'Investments',subcategory:sub});}
earn('div','2025-01-12','a',40,'Dividends',{earningsSourceAccount:'broker',earningsKind:'dividend',earningsAttribution:'explicit'});
earn('int','2025-01-15','broker',12,'Interest');
earn('reward','2025-01-18','broker',8,'Rewards');
earn('otherbank','2025-01-19','b',200,'Interest');
earn('future','2025-02-01','broker',100,'Interest');
const before44=JSON.stringify(d),scope=d.accounts.filter(a=>a.id==='broker'),q=T.axis44Income(d,scope,'2025-01-01','2025-01-31'),r=T.axis13Flows(d,scope,'2025-01-01','2025-01-31');
assert.equal(q.total,60);assert.equal(q.count,3);assert.equal(q.byKind.dividend,40);assert.equal(q.byKind.interest,12);assert.equal(q.byKind.unclassified,8);assert.equal(q.byMonth['2025-01'],60);assert.equal(q.unattributed,1);assert.equal(q.total,r.earnings.income);assert.equal(JSON.stringify(d),before44);console.log('PASS investment income by source and kind, cross-account dividends, fallback attribution, date scope, and reconciliation to performance');
}

{
const d=structuredClone(s),before45=JSON.stringify(d),q=T.axis45MonthlySummary(d,{},'2025-02-15');assert.equal(q.key,'2025-01');assert.equal(q.range.to,'2025-01-31');assert.equal(q.a.income,500);assert.equal(q.a.expense,150);assert.equal(q.a.savings,350);assert.equal(q.b,null);assert.equal(T.axis45MonthlySummary(d,{},'2025-02-15','2025-02').key,'2025-01');assert.equal(T.axis45MonthlySummary(d,{householdOwner:'Claudia'},'2025-02-15').a.expense,15);
const old=t('nov','2024-11-15','expense','a',25,'Home');d.transactions.push(old);d.classificationMetadata.records.push({transaction_id:old.id,activity_type:'Expense',activity_category:'Home',activity_subcategory:'Rent',category:'Home',subcategory:'Rent'});const full=T.axis45MonthlySummary(d,{},'2025-02-15');assert.equal(full.b.expense,90);assert(full.comparable);assert.equal(full.changes[0].category,'Home');
app.state={data:d,analyticsTab:'insights',axis46InsightsView:'month',axis45Month:'2025-01'};const view=app.analytics();assert(txt(view).includes('Monthly review'));const prev=nodes(view).find(n=>n.props['aria-label']==='Previous review month');assert(prev);prev.props.onClick();assert.equal(app.state.axis45Month,'2024-12');d.transactions.pop();d.classificationMetadata.records.pop();assert.equal(JSON.stringify(d),before45);console.log('PASS completed-month review, prior-period coverage, scope, navigation, net spending and read-only ledger');
}

{const d=structuredClone(s);const before=JSON.stringify(d),rows=T.axis48TravelRows(d,{},'2025-01-01','2025-01-31');assert.equal(rows.length,1);assert.equal(rows[0].id,'travel');const n=T.axis48AssignTrip(d,['travel'],'Winter trip',{},'2025-01-01','2025-01-31');assert.deepEqual(n.transactions,d.transactions);assert.deepEqual(n.accounts,d.accounts);assert.equal(n.classificationMetadata.records.find(r=>r.transaction_id==='travel').trip_label,'Winter trip');assert.throws(()=>T.axis48AssignTrip(d,['travel'],'Wrong date',{},'2025-02-01','2025-02-28'));assert.equal(JSON.stringify(d),before);const u=T.axis48AssignTrip(n,['travel'],'',{},'2025-01-01','2025-01-31');assert.equal(u.classificationMetadata.records.find(r=>r.transaction_id==='travel').trip_label,'');app.state={data:n,analyticsTab:'spending'};const page=app.analytics();assert(txt(page).includes('Travel'));assert(txt(page).includes('Winter trip'));assert(!txt(page).includes('Everyday vs Travel'));console.log('PASS trip metadata assignment, date guard, unassignment, ledger immutability');}
