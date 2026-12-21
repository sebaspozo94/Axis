// Synthetic ledger only.
const assert=require('node:assert/strict');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisCashFlow:require('../cashflow'),AxisAutomation:require('../automation'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),FolioVault:{linked:()=>false}};
require('../app');const T=window.FolioLedgerTest, empty=window.FolioEmpty;
const a=(id,name,type,opening,owner="Sebastian")=>({id,name,type,opening,owner});
const t=(id,date,type,account,amount,category,extra={})=>({id,date,type,account,amount,category,note:'',...extra});
const H={Income:{Employment:['Salary'],Investments:['Lending','Staking','Interest','Dividends']},Expense:{Home:['Rent']},'Other Movement':{'Internal Transfer':['Between Accounts'],Investments:['Buy','Sell']}};
const symbol='SIRLOINUSDC',s=empty(),date='2026-12-01';
s.accounts=[a('p','Coinbase','Crypto',4000),a('cash','Coinbase Cash','Checking',1000)];
s.transactions=[t('lend','2026-10-01','buy','p',3000,'Investment purchases',{symbol,units:3000,price:1,fee:0}),t('btc','2026-10-01','buy','p',1000,'Investment purchases',{symbol:'BTC',units:.02,price:50000,fee:0}),t('mark','2026-11-01','price','p',0,'Market price observation',{symbol,units:0,price:1.005,fee:0})];
s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:H.Income,expense:H.Expense},v7_0_reorganization:{},records:[]};
T.validate(s);
for(const merged of [false,true]){
 for(const account of ['cash','p','first']){
  const x=structuredClone(s);
  x.classificationMetadata.activity_hierarchy.Expense={'Taxes & Fees':['Financial Fees']};
  if(account==='first')x.transactions.find(r=>r.id==='btc').fee=5;
  else x.transactions.push(t('fee','2026-11-15','expense',account,5,'Taxes & Fees',{subcategory:'Financial Fees'}));
  T.validate(x);
  const y=merged?T.mergeAccounts(x,['cash'],'p'):x;
  const g=T.groups29(y)[0],r=T.axis13Report(y,{},'p','all',date);
  assert.equal(r.end,5010);
  assert.equal(r.profit,10);
  assert.equal(T.axis80DashboardModel(y,{},date).returns.get('p'),r.profit);
  assert.equal(T.history295(y,g,'all',date).gain.at(-1),r.profit);
 }
 const y=merged?T.mergeAccounts(s,['cash'],'p'):s;
 const z={...y,transactions:y.transactions.filter(r=>r.symbol==='BTC')};
 T.validate(z);
 assert.equal(T.groups29(z)[0].cash.id,'cash');
 assert.equal(T.axis13Report(z,{},'p','all',date).end,5000);
 assert.equal(T.v86Distribution(z,{}).positive.total,T.net(z,date));
 assert.equal(T.managed294(z).length,merged?1:2);
 if(!merged)assert.equal(T.managed294(T.mergeAccounts(z,['cash'],'p')).length,1);
 const other={...z,accounts:z.accounts.map(r=>r.id==='cash'?{...r,owner:'Claudia'}:r)};
 assert.equal(T.axis13Report(other,{},'p','all',date).end,4000);
}
const plan=T.budgetGuide31([{category:'Rent',limit:500,spent:500,forecast:500},{category:'Food',limit:100,spent:69.99,forecast:120}],3);
assert.equal(plan.daily,10);
assert.equal(plan.risk.category,'Food');
assert.equal(plan.risk.over,20);
assert.equal(T.budgetGuide31([],2),null);
assert.equal(T.budgetGuide31([{limit:10,spent:11,forecast:11}],1).daily,0);
console.log('PASS Coinbase first-day and settlement fees, optional lending, ownership and budget guidance');
assert.deepEqual(T.savingsChange31({income:1100,expense:800},{income:1000,expense:750}),{income:100,spending:-50,change:50});
assert.equal(T.savingsChange31({income:100,expense:0},null),null);
const large=window.FolioDemo();
for(let i=0;i<10000;i++)large.transactions.push(t('row'+i,'2026-11-05','expense','a',1,'Groceries'));
T.validate(large);
T.axis140MarkRevision(large);
const start=performance.now(),series=T.budgetSeries182(large,{},'2026-11-30'),built=performance.now();
assert.equal(T.budgetSeries182(large,{},'2026-11-30'),series);
const elapsed=performance.now()-built;
const changed={...large,transactions:[...large.transactions,t('more','2026-11-06','expense','a',1,'Groceries')]};
assert.equal(T.budgetSeries182(changed,{},'2026-11-30').b.spent,series.b.spent+1);
console.log('PASS monthly savings bridge and 10k budget invalidation. Build / reuse ms', (built-start).toFixed(2),elapsed.toFixed(2));
for(const transactions of [s.transactions,s.transactions.filter(x=>x.symbol==='BTC')]){
 const data={...s,transactions};T.validate(data);
 const node=T.coinbase29({state:{data,detailPeriod:'all'},editActions:()=>null},T.groups29(data)[0]);
 const deck=node.children.find(x=>x?.props?.region==='Coinbase breakdown');
 assert.deepEqual(deck.props.rows.map(x=>x.name),transactions.length===1?['Crypto','Cash']:['USDC Lending','Crypto','Cash']);
}
