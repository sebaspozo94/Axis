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

 // V11: cash headroom uses only active cash, reserves card debt once, ignores expected receipts, preserves ledger.
 {const f=window.FolioEmpty(),d='2026-12-16',a=(id,type,opening,extra={})=>({id,name:id,type,opening,owner:'Owner A',...extra});
 f.accounts=[a('cash','Checking',10000),a('savings','HYSA',2000),a('card','Credit card',-1000),a('overdrawn','Checking',-50),a('invest','Investment',9000),a('archived','Checking',5000,{archived:true})];
 f.cashFlowSchedules=[{id:'p',name:'Card payment',kind:'transfer',account:'cash',to:'card',amount:1200,frequency:'once',start:'2026-12-20',paused:false},{id:'e',name:'Rent',kind:'expense',account:'cash',amount:600,frequency:'once',start:'2026-12-21',paused:false},{id:'t',name:'Internal cash',kind:'transfer',account:'cash',to:'savings',amount:300,frequency:'once',start:'2026-12-22',paused:false},{id:'i',name:'Future income',kind:'income',account:'cash',amount:5000,frequency:'once',start:'2026-12-23',paused:false}];
 const before=JSON.stringify(f),b=T.axis110CashBase(f,d);assert.equal(b.cash,12000);assert.equal(b.overdraft,50);assert.equal(b.cardDebt,1000);assert.equal(b.obligations,800);assert.equal(b.coveredCardPayments,1000);assert.equal(b.suggestedReserve,null);
 const p=T.axis110Spend(b,5000,1000);assert.equal(p.available,4150);assert.equal(p.shortfall,0);assert.equal(T.axis110Spend(b,20000,0).shortfall,9850);assert.equal(T.axis110Spend(b,'',0).available,null);assert.equal(T.axis110Spend(b,0,-1).ready,false);assert.equal(T.axis110Spend({...b,invalid:1},0,0).ready,false);assert.equal(T.axis110Spend({...b,eligible:0},0,0).ready,false);assert.strictEqual(T.axis110CashBase(f,d),b);assert.equal(JSON.stringify(f),before);
 const w=T.axis110Wealth(T.axis12WealthParts(s,'2025-01-01','2025-01-31'));assert.equal(w.savings,700);assert.equal(w.income,20);assert.equal(w.created+w.other,825);assert(w.share>0&&w.share<100);
 const neg=T.axis110Wealth({change:-50,parts:[['Savings excluding investment income, support and explicit financial fees',100],['Recorded investment income',0],['Trading & valuation change (trade fees included)',-150]]});assert.equal(neg.share,null);assert.equal(neg.created,-50);assert.equal(neg.other,0);
 console.log('PASS V11 spending headroom, no double card reserve, excluded inflows/assets, invalid assumptions, signed wealth contributions and conservation');}

{const d='2025-04-16',x=JSON.parse(JSON.stringify(s));x.budgets=[{category:'Home',limit:20}];const before=JSON.stringify(x),q=T.axis111MonthlyReport(x,{},d,'2025-03');assert.equal(q.key,'2025-03');assert.equal(q.a.expense,30);assert.equal(q.a.savings,-30);assert.equal(q.b,null);assert.equal(q.budget.over[0].category,'Home');assert(q.notes.some(x=>x.id==='budget'));assert(q.notes.some(x=>x.id==='savings'));assert.equal(q.wealthChange,-30);assert.equal(q.wealth.returns,0);assert.equal(JSON.stringify(x),before);
 const jan=T.axis111MonthlyReport(x,{},d,'2025-01');assert.equal(jan.a.income,1070);assert.equal(jan.gross,405);assert.equal(jan.reimbursements,100);assert.equal(jan.wealthChange,825);assert.equal(jan.wealth.returns,20);assert.equal(T.axis111MonthlyReport(x,{householdOwner:'Owner A'},d,'2025-01').wealth,null);assert.equal(T.axis111MonthlyReport(x,{},d,'2025-04').key,'2025-03');assert.equal(T.axis111MonthlyReport(window.FolioEmpty(),{},d).notes.length,0);
 const first=T.axis111ChecklistChange({},{month:'2025-03',task:'budget',checked:true},d);assert.deepEqual(first,{'2025-03':['budget']});const second=T.axis111ChecklistChange(first,{month:'2025-02',task:'prices',checked:true},d);assert.deepEqual(second,{'2025-03':['budget'],'2025-02':['prices']});assert.deepEqual(T.axis111ChecklistChange(second,{month:'2025-03',task:'budget',checked:false},d),{'2025-02':['prices']});assert.throws(()=>T.axis111ChecklistChange(first,{month:'2025-04',task:'budget',checked:true},d));assert.throws(()=>T.axis111ChecklistChange(first,{month:'2025-03',task:'invalid',checked:true},d));assert.throws(()=>T.axis111ChecklistChange({'2025-03':['budget','budget']},{month:'2025-03',task:'budget',checked:true},d));assert.deepEqual(first,{'2025-03':['budget']});
 console.log('PASS V11.1 completed-month review, refunds, budget flags, wealth and scope, empty months, independent checklist progress and validation');}

{const f=T.axis130Projection(25000,1500,3000,7,2.5,20),m=Math.pow(1.07,1/12)-1,n=240,nominal=25000*Math.pow(1+m,n)+1500*(Math.pow(1+m,n)-1)/m;assert(Math.abs(f.nominal-nominal)<.00001);assert(Math.abs(f.real-nominal/Math.pow(1.025,20))<.00001);assert.equal(f.target,900000);assert(Math.abs(f.coverage-f.real/900000*100)<1e-10);assert.equal(f.contributions,385000);
 const flat=T.axis130Projection(1000,100,1000,0,0,5);assert.equal(flat.nominal,7000);assert.equal(flat.real,7000);assert.equal(flat.target,300000);assert.equal(T.axis130Projection(0,0,1000,12,6,40).coverage,0);assert(T.axis130Projection(1e6,0,1000,0,0,5).coverage>100);assert(T.axis130Projection(25000,1500,3000,7,0,20).real>f.real);
 for(const args of [[-1,0,1000,7,2,20],[0,-1,1000,7,2,20],[0,0,0,7,2,20],[0,0,1000,13,2,20],[0,0,1000,7,7,20],[0,0,1000,7,2,4],[0,0,1000,7,2,20.5],['',0,1000,7,2,20],[0,NaN,1000,7,2,20]])assert.throws(()=>T.axis130Projection(...args));
 const b=JSON.stringify(s),empty=T.axis130RecordedInputs(window.FolioEmpty(),{},'2025-04-16');assert.equal(empty.start,null);assert.equal(empty.spending,null);assert.equal(empty.monthly,null);const recorded=T.axis130RecordedInputs(s,{},'2025-04-16');assert.equal(recorded.start,null);assert.equal(recorded.spending,null);assert.equal(recorded.monthly,null);assert.equal(JSON.stringify(s),b);
 console.log('PASS V13 nominal and real compound projection, 4% target, zero returns/inflation, target overshoot, input bounds, missing data and immutable ledger');}

{const d=window.FolioEmpty(),H={Income:{Investments:['Interest','Dividends','Staking','Lending','Rewards'],Employment:['Salary']},Expense:{Home:['Rent']},'Other Movement':{Investments:['Buy','Sell'],Reimbursements:['Home'],'Internal Transfer':['Between Accounts']}};d.accounts=[{id:'bank',name:'Savings',type:'HYSA',owner:'A',opening:1000},{id:'inv',name:'Brokerage',type:'Brokerage',owner:'B',opening:1000},{id:'crypto',name:'Crypto',type:'Crypto',owner:'B',opening:1000}];
 const data=[
 [tx('prior','2024-12-01','buy','inv',100,'Investment purchases',{symbol:'XYZ',units:10,price:10,fee:2}),'Other Movement','Investments','Buy'],
 [tx('interest','2025-01-01','income','bank',20,'Investments'),'Income','Investments','Interest'],
 [tx('div','2025-01-02','income','inv',10,'Investments'),'Income','Investments','Dividends'],
 [tx('reinvest','2025-01-02','buy','inv',10,'Investment purchases',{symbol:'XYZ',units:1,price:10,fee:0}),'Other Movement','Investments','Buy'],
 [tx('staking','2025-01-03','income','crypto',4,'Investments'),'Income','Investments','Staking'],
 [tx('lend','2025-01-04','income','crypto',3,'Investments'),'Income','Investments','Lending'],
 [tx('other','2025-01-04','income','crypto',2,'Investments'),'Income','Investments','Rewards'],
 [tx('refund','2025-01-05','income','bank',100,'Home reimbursement'),'Other Movement','Reimbursements','Home'],
 [tx('salary','2025-01-05','income','bank',300,'Employment'),'Income','Employment','Salary'],
 [tx('sale','2025-02-01','sell','inv',60,'Investment sales',{symbol:'XYZ',units:3,price:20,fee:1}),'Other Movement','Investments','Sell'],
 [tx('future','2025-12-01','income','bank',50,'Investments'),'Income','Investments','Interest']];
 d.transactions=data.map(x=>x[0]);d.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:H,records:data.map(x=>mk(...x))};
 const before=JSON.stringify(d),r=T.axis140TaxYear(d,2025,'2025-06-01'),all=T.axis140TaxScope(r);assert.equal(all.total,39);assert.deepEqual(all.earnings,{interest:20,dividend:10,staking:4,lending:3,other:2});assert.equal(all.proceeds,60);assert.equal(all.fees,1);assert.equal(all.basis,30.55);assert.equal(all.gain,28.45);assert.equal(T.axis140TaxScope(r,'A').total,20);assert.equal(T.axis140TaxScope(r,'B','inv').total,10);assert.equal(T.axis140TaxScope(r,'B','inv').gain,28.45);assert.equal(T.axis140TaxScope(r,'A','inv').total,0);assert.equal(T.axis140TaxYear(d,2024,'2025-06-01').sales.length,0);assert.equal(T.axis140TaxComparison('18.00',20),2);assert.equal(T.axis140TaxComparison('',20),null);assert.equal(T.axis140TaxComparison('x',20),null);assert.throws(()=>T.axis140TaxYear(d,2026,'2025-06-01'));assert.equal(JSON.stringify(d),before);console.log('PASS V14 recorded annual investment earnings, reinvestment counted once, average-cost disposals, year/owner/account filters, statement comparison and immutable ledger');}
