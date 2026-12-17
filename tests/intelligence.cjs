const assert=require('node:assert/strict');
global.window={React:{createElement:(tag,props,...children)=>({tag,props,children}),Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js')};
window.AxisCashFlow=require('../cashflow.js');window.AxisInvestment=require('../investment.js');
require('../app.js');
const T=window.FolioLedgerTest,s=window.FolioEmpty();
s.accounts=[{id:'c',name:'Checking',type:'Checking',opening:1000,owner:'Owner A'},{id:'d',name:'Savings',type:'HYSA',opening:0,owner:'Owner B'}];
const h={Income:{Employment:['Main Employment'],Support:['Family Support'],Investments:['Interest']},Expense:{Home:['Rent'],'Taxes & Fees':['Financial Fees']},'Other Movement':{Reimbursements:['Home'],'Internal Transfer':['External Money','Between Accounts'],Reconciling:['Reconciliation Adjustment']}};
const tx=(id,date,type,account,amount,category,extra={})=>({id,date,type,account,amount,category,note:'',...extra});
const mk=(t,type,category,subcategory)=>({transaction_id:t.id,activity_type:type,activity_category:category,activity_subcategory:subcategory});
const list=[
[tx('1','2025-01-01','income','c',1000,'Employment'),'Income','Employment','Main Employment'],
[tx('2','2025-01-02','expense','c',400,'Home'),'Expense','Home','Rent'],
[tx('3','2025-01-03','income','c',100,'Home refund'),'Other Movement','Reimbursements','Home'],
[tx('4','2025-01-04','income','c',50,'Support'),'Income','Support','Family Support'],
[tx('5','2025-01-05','income','d',20,'Investments'),'Income','Investments','Interest'],
[tx('6','2025-01-06','expense','c',5,'Taxes & Fees'),'Expense','Taxes & Fees','Financial Fees'],
[tx('7','2025-01-07','transfer','c',200,'Transfer',{to:'d',destinationDate:'2025-01-08'}),'Other Movement','Internal Transfer','Between Accounts'],
[tx('8','2025-01-08','income','c',70,'External Money'),'Other Movement','Internal Transfer','External Money'],
[tx('9','2025-01-09','expense','c',10,'Reconciliation Adjustment'),'Other Movement','Reconciling','Reconciliation Adjustment'],
[tx('10','2025-03-01','expense','d',30,'Home'),'Expense','Home','Rent'],
[tx('11','2025-04-01','income','c',200,'Employment'),'Income','Employment','Main Employment']];
s.transactions=list.map(x=>x[0]);s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:h,records:list.map(x=>mk(...x))};
const before=JSON.stringify(s),r=T.axis12Periods(s,{},'month','2025-01-01','2025-03-15');
assert.equal(r.length,3);assert.equal(r[0].income,1070);assert.equal(r[0].expense,305);assert.equal(r[0].savings,765);assert(Math.abs(r[0].rate-765/1070*100)<1e-9);assert.equal(r[1].income,0);assert.equal(r[1].rate,null);assert.equal(r[2].savings,-30);assert(r[2].partial);
const a=T.axis12Periods(s,{householdOwner:'Owner A'},'month','2025-01-01','2025-01-31')[0],b=T.axis12Periods(s,{householdOwner:'Owner B'},'month','2025-01-01','2025-01-31')[0];assert.equal(a.income+b.income,r[0].income);assert.equal(a.expense+b.expense,r[0].expense);
const annual=T.axis12Periods(s,{},'year','2025-01-01','2025-03-15')[0];assert.equal(annual.savings,735);assert(annual.partial);assert.equal(T.axis12Rate(0,0),null);
const w=T.axis12WealthParts(s,'2025-01-01','2025-01-31'),p=Object.fromEntries(w.parts);assert.equal(w.change,825);assert.equal(w.check,0);assert.equal(w.residual,0);assert.equal(p['Recorded investment income'],20);assert.equal(p['Scholarships, gifts and family support'],50);assert.equal(p['Explicit financial fees'],-5);assert.equal(p['External capital movements'],70);assert.equal(p['Currency conversion & reconciliation'],-10);assert.equal(JSON.stringify(s),before);
console.log('PASS period totals, refunds, transfer exclusion, savings rate, owner scope, annual partial coverage, non-overlapping wealth attribution');

const [matchedA,matchedB]=T.axis12ComparableRanges({from:'2025-12-01',to:'2025-12-13',partial:true},{from:'2024-12-01',to:'2024-12-31',partial:false});assert.equal(matchedA.to,'2025-12-13');assert.equal(matchedB.to,'2024-12-13');assert.equal(T.axis12ComparableRanges({from:'2025-12-01',to:'2025-12-13',partial:true},{from:'2024-12-01',to:'2024-12-31',partial:false},false)[1].to,'2024-12-31');
const recurring=window.FolioFinance.recurring(['2025-01-01','2025-02-01','2025-03-01'].map((date,i)=>({date,account:'c',type:'expense',amount:50,note:'Example insurance',category:'Vehicle Insurance'})),t=>t.category,'2025-04-01',['Vehicle Insurance']);assert.equal(recurring.length,1);assert.equal(recurring[0].monthly,50);assert.equal(recurring[0].category,'Vehicle Insurance');
console.log('PASS comparable partial periods and approved recurring expense subcategories');

{const q=T.axis12Periods(s,{},'quarter','2025-01-01','2025-03-15');assert.equal(q.length,1);assert.equal(q[0].key,'2025 Q1');assert.equal(q[0].savings,735);assert(q[0].partial);const all=T.axis12Periods(s,{},'quarter','2024-01-01','2024-12-31');assert.deepEqual(all.map(r=>r.key),['2024 Q1','2024 Q2','2024 Q3','2024 Q4']);assert.equal(all[0].to,'2024-03-31');assert.equal(all[3].to,'2024-12-31');assert.equal(JSON.stringify(s),before);console.log('PASS calendar quarters and conservation of period totals');}

{ const d='2025-01-31',x=JSON.parse(JSON.stringify(s));x.budgets=[{category:'Home',limit:300}];x.cashFlowSchedules=[{id:'due',name:'Synthetic bill',kind:'expense',account:'c',amount:4000,frequency:'once',start:'2025-02-03'}];const snapshot=JSON.stringify(x),q=T.axis90Brief(x,d);
 assert.equal(q.items[0].priority,0);assert(q.items.some(i=>i.id==='cash'&&i.page==='cashflow'));assert(q.items.some(i=>i.id==='due'&&i.value.includes('4,000')));assert(q.items.some(i=>i.id==='budget'));assert(q.gaps.length>0);assert.equal(JSON.stringify(x),snapshot);assert.strictEqual(T.axis90Brief(x,d),q);
 const empty=T.axis90Brief(window.FolioEmpty(),d);assert(empty.gaps.length>0);assert(!empty.items.some(i=>i.id==='wealth'||i.id==='reserves'||i.id==='cash'));
 const edited={...x,budgets:[{category:'Home',limit:1000}]};assert(!T.axis90Brief(edited,d).items.some(i=>i.id==='budget'));
 console.log('PASS V9.0 financial briefing priorities, planned outflows, budget, incomplete history, immutability and cache invalidation');}

{const r={start:1000,contributions:200,withdrawals:100,profit:90,invalid:false},q={realized:30,unrealized:40,fees:5},income={byKind:{dividend:15,staking:5,lending:5}},m=T.axis93ReturnParts(r,q,income);assert.equal(m.capital,1100);assert.equal(m.residual,0);assert.equal(m.parts.reduce((n,x)=>n+x[1],0),90);assert.equal(T.axis93ReturnParts({...r,invalid:true},q,income),null);console.log('PASS V9.3 attribution conservation and missing valuation suppression');}
