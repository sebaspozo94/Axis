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
let c=T.axis151ActivityCalendar(s,z,'2025-01','2025-01-31');assert.equal(c.selected.count,6);assert.equal(c.selected.income,500);assert.equal(c.selected.expense,125);assert.equal(c.selected.grossExpense,135);assert.equal(c.selected.reimbursements,10);assert.equal(c.selected.net,375);assert.equal(c.total.net,350);assert.equal(c.total.count,7);assert.equal(c.days.get('2025-01-06').count,0);
c=T.axis151ActivityCalendar(s,{...z,householdOwner:'Sebastian',activityAccount:'a'},'2025-01','2025-01-31');assert.equal(c.selected.net,390);assert.equal(c.selected.count,5);assert.equal(c.total.net,365);
c=T.axis151ActivityCalendar(s,{...z,activityAccount:'b',activityCalendarDay:'2025-01-06'},'2025-01','2025-01-31');assert.equal(c.selected.count,1);assert.equal(c.selected.net,0);
c=T.axis151ActivityCalendar(s,{...z,activityCategory:'Home',activitySubcategory:'Rent'},'2025-01','2025-01-31');assert.equal(c.selected.count,2);assert.equal(c.selected.net,-115);
c=T.axis151ActivityCalendar(s,{...z,activityQuick:'income'},'2025-01','2025-01-31');assert.equal(c.selected.net,500);assert.equal(c.selected.count,1);
c=T.axis151ActivityCalendar(s,{...z,activityQuick:'other'},'2025-01','2025-01-31');assert.equal(c.selected.net,10);assert.equal(c.selected.grossExpense,0);assert.equal(c.selected.reimbursements,10);assert.equal(c.selected.count,2);
assert.equal(T.axis151Month(z),'2025-01');assert.equal(T.axis151Month({activityFrom:'2024-02-14'}),'2024-02');assert.equal(JSON.stringify(s),before);
const app=Object.create(window.FolioApp.prototype);app.state={data:s,...z,activityView:'calendar'};app.setState=x=>Object.assign(app.state,x);app.go=()=>{};
const nodes=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(nodes)]:[],txt=x=>x&&typeof x==='object'?(x.children||[]).flat(Infinity).map(txt).join(' '):typeof x==='string'?x:'';
let page=app.transactions();assert(txt(page).includes('Activity calendar'));assert(txt(page).includes('Transactions · 2025-01-05'));assert(txt(page).includes('Day balance'));const daySummary=nodes(page).find(n=>n.props.className==='v7-note axis86-day-summary axis100-day-summary');assert(daySummary);const summaryRows=nodes(daySummary).find(n=>n.props.className==='axis100-day-metrics').children.flat(Infinity).filter(n=>n?.tag==='div').map(txt);assert.deepEqual(summaryRows.slice(0,3),['Income $500.00','Expenses $135.00','Reimbursements $10.00']);assert(txt(page).includes('375.00'));assert.equal(summaryRows.length,3);
// Refund-only and oversize-reimbursement days must show gross expenses rather than negative net expenses.
const refundFixture=structuredClone(s);refundFixture.transactions=refundFixture.transactions.filter(t=>['rent','refund'].includes(t.id));refundFixture.classificationMetadata.records=refundFixture.classificationMetadata.records.filter(r=>['rent','refund'].includes(r.transaction_id));refundFixture.transactions.find(t=>t.id==='refund').amount=200;const rc=T.axis151ActivityCalendar(refundFixture,z,'2025-01','2025-01-31');assert.equal(rc.selected.grossExpense,100);assert.equal(rc.selected.expense,-100);assert.equal(rc.selected.reimbursements,200);assert.equal(rc.selected.net,100);const refundApp=Object.create(window.FolioApp.prototype);refundApp.state={data:refundFixture,...z,activityView:'calendar'};const refundSummary=nodes(refundApp.transactions()).find(n=>n.props.className==='v7-note axis86-day-summary axis100-day-summary');const refundRows=nodes(refundSummary).find(n=>n.props.className==='axis100-day-metrics').children.flat(Infinity).filter(n=>n?.tag==='div').map(txt);assert.deepEqual(refundRows.slice(1),['Expenses $100.00','Reimbursements $200.00']);assert.equal(refundRows[0],'Income $0.00');assert(txt(refundApp.transactions()).includes('+$100.00'));assert.equal(refundRows.length,3);
let btn=nodes(page).find(n=>n.props['aria-label']?.startsWith('2025-01-07 ·'));assert(btn);btn.props.onClick();assert.equal(app.state.activityCalendarDay,'2025-01-07');page=app.transactions();assert(txt(page).includes('Transactions · 2025-01-07'));assert(nodes(page).filter(n=>n.props.className==='v83-tx').length===1);
const account=nodes(page).find(n=>n.tag==='select'&&n.props['aria-label']==='Account');assert(account);account.props.onChange({target:{value:'a'}});assert.equal(app.state.activityAccount,'a');
page=app.transactions();const next=nodes(page).find(n=>n.props['aria-label']==='Next activity month');next.props.onClick();assert.equal(app.state.activityMonth,'02');assert.equal(app.state.activityCalendarDay,'');page=app.transactions();assert(txt(page).includes('February 2025'));const list=nodes(page).find(n=>n.tag==='button'&&txt(n)==='List');list.props.onClick();assert.equal(app.state.activityView,'list');assert.equal(app.state.activityMonth,'02');assert.equal(app.state.activityAccount,'a');assert(!txt(app.transactions()).includes('Activity calendar'));
app.state.activityView='calendar';page=app.transactions();nodes(page).find(n=>n.props['aria-label']==='Jump to activity month and year').props.onClick();page=app.transactions();const jumpYear=nodes(page).find(n=>n.props['aria-label']==='Calendar year');assert(jumpYear);assert(jumpYear.children.flat(Infinity).some(n=>n.props?.value==='2020'));jumpYear.props.onChange({target:{value:'2020'}});assert.equal(app.state.activityYear,'2020');assert.equal(app.state.activityAccount,'a');page=app.transactions();nodes(page).find(n=>n.props['aria-label']==='Calendar month').props.onChange({target:{value:'06'}});assert.equal(app.state.activityMonth,'06');assert.equal(app.state.activityCalendarDay,'');page=app.transactions();nodes(page).find(n=>n.tag==='button'&&txt(n)==='Today').props.onClick();assert.equal(app.state.activityYear,new Date().toISOString().slice(0,4));assert.equal(app.state.activityCalendarJumpOpen,false);
// Day navigation uses real adjacent calendar dates and retains the current filter scope.
app.state={data:s,activityView:'calendar',activityYear:'2025',activityMonth:'01',activityCalendarDay:'2025-01-01',activityAccount:'a',activityCategory:'Home',activityPage:2,activitySelected:['rent']};
const dayArrow=(name)=>nodes(app.transactions()).find(n=>n.props['aria-label']===name);
const prevDay='Previous activity day',nextDay='Next activity day';
dayArrow(prevDay).props.onClick();assert.equal(app.state.activityCalendarDay,'2024-12-31');assert.equal(app.state.activityYear,'2024');assert.equal(app.state.activityMonth,'12');assert.equal(app.state.activityAccount,'a');assert.equal(app.state.activityCategory,'Home');assert.equal(app.state.activityPage,0);assert.deepEqual(app.state.activitySelected,[]);assert(txt(app.transactions()).includes('Transactions · 2024-12-31'));
dayArrow(nextDay).props.onClick();assert.equal(app.state.activityCalendarDay,'2025-01-01');assert(txt(app.transactions()).includes('No transactions match these filters.'));
app.state.activityYear='2024';app.state.activityMonth='02';app.state.activityCalendarDay='2024-02-28';dayArrow(nextDay).props.onClick();assert.equal(app.state.activityCalendarDay,'2024-02-29');dayArrow(nextDay).props.onClick();assert.equal(app.state.activityCalendarDay,'2024-03-01');
const todayKey=new Date().toISOString().slice(0,10);app.state.activityYear=todayKey.slice(0,4);app.state.activityMonth=todayKey.slice(5,7);app.state.activityCalendarDay=todayKey;assert.equal(dayArrow(nextDay).props.disabled,true);dayArrow(nextDay).props.onClick();assert.equal(app.state.activityCalendarDay,todayKey);
app.state.activityYear='1900';app.state.activityMonth='01';app.state.activityCalendarDay='1900-01-01';assert.equal(dayArrow(prevDay).props.disabled,true);dayArrow(prevDay).props.onClick();assert.equal(app.state.activityCalendarDay,'1900-01-01');
app.state.activityView='list';assert.equal(dayArrow(prevDay),undefined);assert.equal(dayArrow(nextDay),undefined);
app.state={data:s,...z,activityView:'calendar',activityAccount:'a'};
console.log('PASS Activity calendar daily/month totals, reimbursements, excluded transfers, account posting dates, owner/category/subcategory filters, selected-day list and navigation, adjacent days, year boundaries, leap day and future-date guard');

// V2.1: device-local view preference, calendar date draft and list date shortcuts.
{
const prefs21=new Map();global.localStorage={getItem:k=>prefs21.get(k)||null,setItem:(k,v)=>prefs21.set(k,v)};
app.state={data:s,...z,activityView:'calendar'};let draft21;app.open=(...args)=>{draft21=args};let view21=app.transactions();const add21=nodes(view21).find(n=>txt(n)==='Add activity on 2025-01-05'&&n.tag==='button');assert(add21);add21.props.onClick();assert.deepEqual(draft21,['transactions',null,{type:'expense',date:'2025-01-05'}]);
nodes(view21).find(n=>n.tag==='button'&&txt(n)==='List').props.onClick();assert.equal(prefs21.get('axis-activity-view-v83'),'list');view21=app.transactions();nodes(view21).find(n=>n.tag==='button'&&txt(n)==='Advanced filters').props.onClick();view21=app.transactions();const all21=nodes(view21).find(n=>n.tag==='button'&&txt(n)==='All dates');assert(all21);all21.props.onClick();assert.equal(app.state.activityYear,'all');assert.equal(app.state.activityMonth,'all');view21=app.transactions();nodes(view21).find(n=>n.tag==='button'&&txt(n)==='Calendar').props.onClick();assert.equal(prefs21.get('axis-activity-view-v83'),'calendar');assert.equal(JSON.stringify(s),before);console.log('PASS V2.1 activity view preference, date shortcuts and calendar entry draft');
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
app.state={data:d,analyticsTab:'insights'};const page=app.analytics(),labels=nodes(page).filter(n=>n.tag==='svg').map(n=>n.props['aria-label']);assert(labels.includes('Recent versus usual financial activity'));assert(nodes(page).some(n=>n.props['aria-label']==='Net expense changes by category'));const ring=nodes(page).find(n=>typeof n.tag==='function'&&n.tag.name==='Axis50Ring');assert(ring);const ri=new ring.tag(ring.props);ri.props=ring.props;ri.state={selected:ring.props.items[0].name};assert(nodes(ri.render()).some(n=>n.props.className==='axis50-readout'));const carousel=nodes(page).find(n=>typeof n.tag==='function'&&n.tag.name==='Axis47ExpenseCarousel');assert(carousel);assert(carousel.props.rows.length>0);assert(txt(page).includes('Typical 30 days'));assert(!txt(page).includes('Accent ='));assert(!txt(page).includes('View recent movements'));const c47=new carousel.tag(carousel.props);c47.props=carousel.props;const cv=c47.render();assert(nodes(cv).some(n=>n.props['aria-label']==='Unusual expense carousel'));assert(nodes(cv).filter(n=>n.props.className==='axis32-slide axis47-expense').length===carousel.props.rows.length);assert(txt(cv).includes('Recorded expense'));assert(txt(cv).includes('Typical expense'));
window.AxisInvestment=require('../investment.js');app.state={data:d,planTab:'simulator'};const sim=app.plan(),fi=nodes(sim).find(n=>typeof n.tag==='function'&&n.tag.name==='Axis130Independence');assert(fi);const instance=new fi.tag(fi.props);instance.props=fi.props;const main=instance.render();assert(txt(main).includes('Financial independence projection'));assert(nodes(main).some(n=>n.props['aria-label']==='Projected investment value comparison'));assert(!txt(main).includes('Cash flow sensitivity'));assert(nodes(main).some(n=>n.props['data-testid']==='fi-real'));assert(nodes(main).some(n=>n.props['data-testid']==='fi-target'));assert(!txt(main).includes('Advanced investment & cash flow scenarios'));assert(!nodes(main).some(n=>n.props['aria-label']==='Hypothetical investment growth'));console.log('PASS actual Insights charts and simplified FI calculator; advanced scenario math separately verified');
}

{const b=T.axis25BarChart([{label:'Negative expense change',values:[-50,0,null]},{label:'Positive change',values:[100]}],{label:'Test'});assert(txt(b).includes('50'));assert(txt(b).includes('100'));assert(nodes(b).filter(n=>n.tag==='rect').length===3);const l=T.axis25Lines([{label:'Values',values:[10,20,30],color:'red'}],['2025-01-01','2025-01-02','2025-01-11'],'Date plot');const lines=nodes(l).filter(n=>n.tag==='line'&&n.props.stroke==='red');assert.equal(lines.length,2);assert(Math.abs((lines[1].props.x2-lines[1].props.x1)/(lines[0].props.x2-lines[0].props.x1)-9)<1e-8);assert(txt(l).includes('Chart values'));console.log('PASS chart visible numbers, missing-vs-zero, date spacing and exact endpoints');}

{const r=T.axis40ActivityTotals(s,z,T.v83ActivityRows(s,z),'2025-01-31');assert.equal(r.count,7);assert.equal(r.income,500);assert.equal(r.expense,150);assert.equal(r.net,350);assert.equal(T.axis40AccountMatches(s.accounts,'Claudia checking')[0].id,'c');assert.equal(T.axis40AccountMatches(s.accounts,'hysa')[0].id,'b');app.state={data:s,...z,activityView:'list'};const v=app.transactions();assert(txt(v).includes('Activity at a glance'));assert(nodes(v).some(e=>e.props.id==='axis40-activity-filters'&&e.props.hidden));nodes(v).find(e=>e.tag==='button'&&txt(e)==='Filters').props.onClick();assert.equal(app.state.activityFiltersOpen,true);assert.equal(JSON.stringify(s),before);console.log('PASS V4 filtered activity summary, account search matching and collapsible filters');}

{const d=structuredClone(s);d.transactions.push(t('first-feb','2025-02-02','expense','a',60,'Home'));d.classificationMetadata.records.push({transaction_id:'first-feb',activity_type:'Expense',activity_category:'Home',activity_subcategory:'Rent'});const p=T.axis41MonthProgress(d,{},'2025-02-06');assert.equal(p.days,5);assert.equal(p.to,'2025-02-05');assert.equal(p.priorTo,'2025-01-05');assert.equal(p.current.expense,160);assert.equal(p.prior.expense,125);assert.equal(T.axis41MonthProgress(d,{},'2025-02-01').ready,false);assert.equal(T.axis41MonthProgress(d,{},'2025-03-31').days,28);assert.equal(T.axis41MonthProgress(d,{householdOwner:'Claudia'},'2025-02-06').ready,false);const prior=JSON.stringify(d);const signals=T.axis41Signals(d,{},'2025-02-06');assert(Array.isArray(signals));assert.equal(JSON.stringify(d),prior);app.state={data:d,analyticsTab:'insights'};const page=app.analytics();assert(!txt(page).includes('Worth reviewing'));assert(!txt(page).includes('Month-to-date progress'));const mtd=nodes(page).find(n=>n.tag==='button'&&txt(n)==='Month to date');assert(mtd);mtd.props.onClick();assert(txt(app.analytics()).includes('Month-to-date progress'));assert(!txt(app.analytics()).includes('Financial pulse'));console.log('PASS V4.1 matched completed-day comparison, month boundaries, insufficient scope, read-only priorities');}

{const d=structuredClone(s),before42=JSON.stringify(d),r={detailResidual:2,unusual:[{category:'Home',date:'2025-02-01',amount:75}],ready:true,changes:[{category:'Home',delta:40}],from:'2025-01-01',to:'2025-01-31'};assert.equal(T.axis42Level('invalid'),'balanced');const signals=level=>T.axis41Signals(d,{},'2025-02-06',r,level).map(x=>x.id);assert(signals('focused').includes('consistency'));assert(!signals('focused').includes('unusual'));assert(signals('balanced').includes('unusual'));assert(!signals('balanced').includes('change'));assert(signals('detailed').includes('change'));app.state={data:d,analyticsTab:'insights'};const v=app.analytics();const detailed=nodes(v).find(n=>n.tag==='button'&&txt(n)==='Detailed');assert(!detailed);assert(!txt(v).includes('Worth reviewing'));assert.equal(JSON.stringify(d),before42);console.log('PASS V4.2 sensitivity presets, critical signal retention, removed sensitivity controls and immutable ledger');}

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

{const d=structuredClone(s),before50=JSON.stringify(d);for(const mode of ['year','quarter','month']){const rows=T.axis12Periods(d,{},mode,'2025-01-01','2025-01-31'),e=T.axis50CategorySeries(d,d.transactions,rows,'expense'),i=T.axis50CategorySeries(d,d.transactions,rows,'income');assert.equal(e.reduce((n,r)=>n+r.value,0),150);assert.equal(i.reduce((n,r)=>n+r.value,0),500);const home=T.axis50CategorySeries(d,d.transactions,rows,'expense','Home'),travel=T.axis50CategorySeries(d,d.transactions,rows,'expense','Travel');assert.equal(home[0].value+travel[0].value,e[0].value);assert.notEqual(T.axis50Color(d,'expense','Home'),T.axis50Color(d,'expense','Travel'));}app.state={data:d,analyticsTab:'trends',v6TrendKind:'income',analyticsFrequency:'quarter'};const p=app.analytics();
 const detail=(view,title)=>nodes(view).find(n=>n.props?.title===title&&typeof n.props.content==='function').props.content();
 assert(!txt(p).includes('QUARTERLY AVERAGE'));
 const incomePanel=detail(p,'Income by category');
 assert(txt(incomePanel).includes('View transactions'));
 const historyPanel=detail(detail(p,'Period details'),'Category history');
 assert(txt(historyPanel).includes('QUARTERLY AVERAGE'));
 assert(txt(historyPanel).includes('Download category trend (CSV)'));
 assert.equal(JSON.stringify(d),before50);console.log('PASS unified category trends, refund netting, stable palette and immutable ledger');}

// Synthetic cloud scheduler: no credentials, network, or live ledger.
{
 const d=structuredClone(s),copy=JSON.stringify(d);
 const cash=(owner,to)=>T.cashRows25(d,{householdOwner:owner},'2025-01-05',to).reduce((n,r)=>n+r.value,0);
 assert.equal(cash('Sebastian','2025-01-05'),360);
 assert.equal(cash('Sebastian','2025-01-06'),390);
 assert.equal(cash('','2025-01-06'),375);
 app.state={data:d,page:'analytics',analyticsTab:'spending'};
 const trip=nodes(app.analytics()).find(n=>n.props['aria-label']==='Unassigned trip 100.0%');
 assert(trip);trip.props.onClick();assert.equal(app.state.travelTile25,'Unassigned trip');
 app.state={data:d,page:'analytics',analyticsTab:'compare',v7ComparisonMode:'month',v7CompareA:'2025-01',v7CompareB:'2024-12'};
 const comparison=app.analytics();assert(txt(comparison).includes('Change in net savings'));
 nodes(comparison).find(n=>n.tag==='button'&&txt(n)==='Swap periods').props.onClick();
 assert.equal(app.state.v7CompareA,'2024-12');assert.equal(app.state.v7CompareB,'2025-01');
 assert.equal(JSON.stringify(d),copy);
 console.log('PASS signed cash postings, travel selection and comparison swap');
}

(async()=>{const now=Date.now,oldVault=window.FolioVault;let clock=Date.parse('2026-12-17T23:59:59Z'),calls=0,saves=0,fail=false;const data=window.FolioEmpty(),test=Object.create(window.FolioApp.prototype);test.alive=true;test.autoPrices=false;test.state={data};test.setState=x=>Object.assign(test.state,x);global.document={hidden:false};Object.defineProperty(global,'navigator',{value:{onLine:true},configurable:true});window.AxisActivityAudit={record:(_before,after)=>after};window.FolioVault={linked:()=>true,save:async()=>{saves++},sync:async()=>{calls++;if(fail)throw Error('Synthetic conflict');return test.state.data;}};Date.now=()=>clock;try{
 assert.equal(window.FolioLedgerTest.slot183(Date.parse('2026-07-01T23:00:00Z')),'2026-07-01');
 await test.startupPrices();assert.equal(calls,0);clock+=1000;
 await test.startupPrices();assert.equal(calls,1);await test.startupPrices();assert.equal(calls,1);
 await test.save(data);assert.equal(saves,1);assert.match(test.state.syncStatus,/Sync pending/);test.state.modal={};test.close();await new Promise(r=>setTimeout(r,10));assert.equal(calls,1);clock+=86399999;await test.startupPrices();assert.equal(calls,1);clock++;test.state.modal={};await test.startupPrices();assert.equal(calls,1);test.close();await test.startupPrices();assert.equal(calls,2);await test.syncNow();assert.equal(calls,3);fail=true;clock+=86400000;await test.startupPrices();assert.equal(calls,4);assert.match(test.state.syncStatus,/Sync paused/);await test.save(data);assert.match(test.state.syncStatus,/Sync paused/);await test.startupPrices();assert.equal(calls,4);clock+=900000;await test.startupPrices();assert.equal(calls,4);console.log('PASS Chicago 6 PM only, DST, immediate local save, manual, editor and conflict guard');}finally{Date.now=now;window.FolioVault=oldVault;}})().catch(e=>{console.error(e);process.exitCode=1;});

// Calendar markers compare absolute net flow across both signs, never gross transfers.
{
 const dot=(net,peak=100)=>T.balanceDot192({net,count:1},peak);
 assert.equal(T.balanceDot192({net:0,count:0},0),null);
 assert.equal(dot(0,0).background,'var(--muted)');
 assert.equal(dot(-25).background,'var(--danger)');
 assert.equal(dot(25).background,'var(--positive)');
 assert.equal(dot(-25).width,dot(25).width);
 assert.equal(dot(-100).width,'12px');
 assert.equal(dot(-25,25).width,'12px');
 assert(parseFloat(dot(1).width)<parseFloat(dot(-25).width));
 const scope=window.FolioEmpty(),parent={id:'p',name:'Coinbase',type:'Crypto',opening:0};
 scope.accounts=[parent];scope.transactions=[{symbol:'SIRLOINUSDC',account:'p',type:'buy'}];
 scope.classificationMetadata={v7_0_reorganization:{}};
 const views=txt(T.accountViews192(scope,parent));
 assert(views.includes('Coinbase — Crypto')&&views.includes('Coinbase Lending'));
 assert.equal(T.accountViews192(scope,{id:'cash'}),null);
}
// Screenshot review uses the same classification metadata and transfer records.
{
 const read=(...lines)=>T.parse20(lines.map(text=>({text,confidence:95})),'2025-01-12','a',1);
 const [rent,xfer]=read('Balance $450.00','Jan 5, 2025','rent -$100.00','Yesterday','Transfer to Savings -$32.00');
 assert.equal(rent.date,'2025-01-05');assert.equal(xfer.date,'2025-01-11');
 assert.equal(T.suggest20(s,rent).sub,'Rent');
 const move={...T.suggest20(s,xfer),checked:true};
 assert.equal(move.other,'b');
 const double={...move,id:'second'};
 assert(T.duplicates20(s,[rent,move,double]).has(double.id));
 assert.throws(()=>T.prepare20(s,[{...rent,checked:true}]),/duplicate/);
 const before=JSON.stringify(s),result=T.prepare20(s,[move]);
 assert.equal(JSON.stringify(s),before);
 assert.equal(result.next.transactions.at(-1).to,'b');
 assert.equal(result.next.lastImport.length,1);
 assert.throws(()=>T.prepare20(s,[{...move,other:'a'}]),/different accounts/);
 assert.throws(()=>T.prepare20(s,[{...move,amount:'0'}]),/positive/);
 assert.deepEqual(read('Tea -$3.10','Today','Dinner -$10.50','Dec 31').map(r=>r.date),['2025-01-12','2024-12-31']);
 assert.equal(read('Sold MORPHO -$0.10')[0].special,true);
}

// A screenshot can contain two independent columns, headers and pending charges.
{
 const line=(text,x,y)=>({text,confidence:95,bbox:{x0:x,x1:x+100,y0:y,y1:y+20}});
 const lines=T.lines21([line('Jan 12, 2025',0,0),line('Coffee',0,30),line('Payroll',0,60),
  line('$4. 75 DR',150,31),line('$900.00 CR',150,61),line('Pending transactions',0,90),
  line('Bookstore -$8.00',0,120),line('Posted',0,150),line('Available credit $75.00',0,180),line('Lunch -$12.00',0,210)]);
 const parsed=T.parse20(lines,'2025-01-12','a',1);
 assert.deepEqual(parsed.map(r=>[r.note,r.kind,r.amount,r.onHold]),[
  ['Coffee','expense','4.75',false],['Payroll','income','900.00',false],
  ['Bookstore','expense','8.00',true],['Lunch','expense','12.00',false]]);
 const first={...parsed[0],category:'Home',sub:'Rent',checked:true};
 const same={...first,id:'peer',category:'',sub:'',note:'COFFEE!'};
 const skipped=[{...same,source:'b'},{...same,kind:'income'},{...same,checked:false},{...same,category:'Travel'}];
 assert.deepEqual(T.similar21([first,same,...skipped],first),[same]);
 const db=structuredClone(s);
 db.transactions.push(t('late','2025-01-31','transfer','a',57,'Internal transfers',{to:'b',destinationDate:'2025-02-02'}));
 const snapshot=JSON.stringify(db);
 const queries=['a','b',''].flatMap(activityAccount=>['01','02'].map(activityMonth=>({activityMonth,activityYear:'2025',activityAccount})));
 const expected=queries.map(q=>T.v83ActivityRows(db,q));
 T.axis140MarkRevision(db);
 assert.deepEqual(queries.map(q=>T.v83ActivityRows(db,q)),expected);
 const shot=(note,date,amount,source='a',kind='expense',other='')=>({id:'x',source,date,amount,note,kind,other});
 const flag=r=>T.duplicates20(db,[r]).get('x');
 assert.match(flag(shot('bank','2025-02-04',57,'b','in','a')),/Recorded transfer.*Checking.*2025-02-02/);
 assert(flag(shot('bank','2025-02-06',57,'b','in','a')));
 assert(flag(shot('prior','2025-01-02',90)));
 assert(flag(shot('prior','2025-01-04',90)));
 assert(flag(shot('prior','2025-01-02',90,'b')));
 assert(flag(shot('prior','2025-01-02',90,'a','income')));
 assert(flag(shot('unrelated','2025-01-02',90)));
 assert.equal(JSON.stringify(db),snapshot);
 db.transactions=db.transactions.filter(x=>x.id!=='prior');
 T.axis140MarkRevision(db);
 assert.equal(flag(shot('prior','2025-01-02',90)),undefined);
 console.log('PASS OCR columns and pending rows, safe category reuse, delayed transfer and revision invalidation');
}{
 const lines=['Jan 10, 2025','Lunch -$1O.25','Store $32.00 DR $500.00','Coffee -$2.50','Jan 12, 2025','Coffee -$2.50'];
 const parsed=T.parse20(lines.map(text=>({text,confidence:99})),'2025-01-12','a',1);
 assert.equal(parsed[0].amount,'10.25');assert(parsed[0].repaired&&parsed[0].ambiguous);
 assert.equal(parsed[1].kind,'expense');assert(parsed[1].ambiguous);
 assert.match(T.duplicates20(s,parsed).get(parsed[3].id),/Similar entry/);
 assert.equal(T.merchant26('Lunch Ref #238920'),'lunch');assert.equal(T.merchant26('Store 12345'),'store 12345');
 console.log('PASS OCR corrections require review and nearby repeats stay flagged');
}

// The chart must use the full filtered period, including the selected leg of a transfer.
{
 const chart=(scope,data=s,asOf='2025-02-01')=>T.chartGroups59(data,scope,T.v83ActivityRows(data,scope),asOf);
 const january=chart(z),find=(m,k)=>m.items.find(g=>g.name===k);
 assert.equal(january.count,7);
 assert.equal(january.total,700);
 assert.deepEqual(january.items.map(x=>[x.name,x.value]),[['Income',500],['Expense',160],['Other Movement',40]]);
 const category=chart({...z,activityChartLevel:'category',activityChartPath:['Expense']});
 assert.equal(category.total,160);
 assert.equal(find(category,'Home').value,135);
 const rent=chart({...z,activityChartLevel:'subcategory',activityChartPath:['Expense','Home'],activityAccount:'a'});
 assert.equal(rent.total,120);assert.equal(find(rent,'Rent').value,100);
 assert.equal(chart({...z,activityQuick:'expense',activitySearch:'rent'}).total,115);
 const week=T.chartDates59('week','2025-01-05');
 assert.equal(week.activityFrom,'2024-12-30');assert.equal(week.activityTo,'2025-01-05');
 assert.equal(chart(week).total,765);
 assert.equal(chart({...week,activityAccount:'b'}).count,0);
 assert.equal(chart({...T.chartDates59('week','2025-01-06'),activityAccount:'b'}).total,30);
 assert.equal(chart(T.chartDates59('year','2025-01-15')).total,800);
 const custom={activityFrom:'2025-01-05',activityTo:'2025-01-06',activityChartPeriod:'custom'};
 assert.equal(chart(custom).total,675);
 assert.equal(chart({...custom,activityOwner:'Sebastian'}).total,660);
 assert.equal(chart({...custom,activityAccount:'b'}).count,1);
 const allDates=T.chartDates59('all','2025-01-01');
 assert.equal(chart(allDates).total,890);
 assert.equal(chart(allDates,s,'2025-01-31').future,1);
 assert.equal(chart(allDates,s,'2025-01-31').total,790);
 assert.equal(chart(T.chartDates59('month','2024-02-29')).count,0);
 const mixed=structuredClone(s);
 mixed.classificationMetadata.activity_hierarchy.Income.Home=['Rent'];
 Object.assign(mixed.classificationMetadata.records[0],{activity_category:'Home',activity_subcategory:'Rent'});
 const dup=chart({...z,activityChartLevel:'subcategory'},mixed).items.filter(g=>g.name==='Rent');
 assert.equal(dup.length,2);assert.notEqual(dup[0].key,dup[1].key);
 const homes=chart({...z,activityChartLevel:'subcategory',activityChartPath:['','Home']},mixed);
 assert.equal(homes.total,635);assert.equal(homes.count,4);
 assert.equal(homes.items.filter(x=>x.name==='Rent').length,2);
 assert.equal(chart({...z,activityChartLevel:'subcategory',activityChartPath:['Expense','']}).total,160);
 assert.equal(chart({...z,activityChartLevel:'subcategory',activityChartPath:['','Home'],activityAccount:'a'}).total,120);
 const state=app.state;
 app.state={data:s,...z,activityView:'list'};
 const pick=label=>nodes(app.transactions()).find(n=>n.tag==='button'&&txt(n)===label).props.onClick();
 pick('Charts');assert.equal(app.state.activityView,'charts');
 assert.equal(global.localStorage.getItem('axis-activity-view-v83'),'charts');
 const parent=label=>nodes(app.transactions()).find(n=>n.tag==='select'&&n.props['aria-label']==='Chart '+label);
 const choose=(label,value)=>parent(label).props.onChange({target:{value}});
 const options=label=>nodes(parent(label)).filter(n=>n.tag==='option').map(txt);
 const total=()=>nodes(app.transactions()).find(n=>n.props['data-chart-total']!=null).props['data-chart-total'];
 assert(!parent('type'));pick('Category');assert(!parent('category'));
 assert.deepEqual(options('type'),['All','Expense','Income','Other Movement']);
 assert.equal(total(),700);choose('type','Expense');assert.equal(total(),160);
 pick('Subcategory');assert.equal(parent('type').props.value,'Expense');
 assert.deepEqual(options('category'),['All','Home','Travel']);
 choose('category','Home');assert.equal(total(),135);
 const saved=window.FolioFinance.filterView(app.state);
 assert.deepEqual(saved.activityChartPath,['Expense','Home']);assert.equal(chart(saved).total,135);
 assert(!window.FolioFinance.filterView({...saved,activityChartPath:['Expense','Home',{}]}).activityChartPath);
 const rename=T.preferences56({type:'Expense',kind:'expense',category:'Home',target:'Housing'});
 assert.deepEqual(rename('views',{filters:saved}).filters.activityChartPath,['Expense','Housing']);
 assert.deepEqual(saved.activityChartPath,['Expense','Home']);
 choose('type','');assert.equal(parent('category').props.value,'Home');assert.equal(total(),135);
 choose('type','Income');assert.equal(parent('category').props.value,'');assert.equal(total(),500);
 assert.deepEqual(options('category'),['All','Employment']);
 choose('type','Other Movement');choose('category','Internal Transfer');assert.equal(total(),30);
 pick('Month');nodes(app.transactions()).find(n=>n.props['aria-label']==='Next activity month').props.onClick();
 assert.equal(total(),0);assert.equal(parent('category').props.value,'Internal Transfer');
 nodes(app.transactions()).find(n=>n.props['aria-label']==='Previous activity month').props.onClick();
 assert.equal(total(),30);choose('category','');assert.equal(total(),40);
 pick('Category');assert.equal(parent('type').props.value,'Other Movement');assert.equal(total(),40);
 choose('type','');assert.equal(total(),700);pick('Type');assert(!parent('type'));
 pick('Week');assert.equal(app.state.activityFrom,'2024-12-30');
 pick('Month');
 assert(!nodes(app.transactions()).some(n=>n.props['aria-label']==='Activity chart style'));
 const oldStyle={...app.state,activityChartStyle:'treemap'};
 assert(!Object.hasOwn(window.FolioFinance.filterView(oldStyle),'activityChartStyle'));
 app.state=oldStyle;
 global.localStorage.setItem('folio-chart-format-v1','pie');
 assert(nodes(app.transactions()).some(n=>n.props['aria-label']==='Activity type pie chart'));
 global.localStorage.setItem('folio-chart-format-v1','treemap');pick('Category');pick('Subcategory');
 assert(nodes(app.transactions()).some(n=>n.props['aria-label']==='Activity subcategory treemap'));
 pick('Year');pick('Custom');pick('List');assert.equal(app.state.activityFrom,'2025-01-01');
 app.state=state;
 console.log('PASS Activity charts, full hierarchy, identical labels, periods, source dates, filters and tab transitions');
}
