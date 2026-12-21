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
for(const data of [s,{...s,accounts:[s.accounts[0],{...s.accounts[1],coinbaseParent:'p'}]},{...s,accounts:s.accounts.slice(0,1)}]){
 const cash=data.accounts[1]?.id||'p';
 for(const mode of ['all','investment','asset','lendingTransfer','funding']){
  const expected=['investment','asset'].includes(mode)?'p':cash;
  const options=T.v105AccountGroups(data,[],mode).flatMap(g=>g[1]).filter(o=>['p','cash'].includes(o.value));
  assert.deepEqual(options,[{value:expected,label:'Coinbase'}]);
  assert.equal(T.posting331(data,'p',mode),expected);
  assert.equal(T.posting331(data,cash,mode),expected);
 }
 assert.equal(T.posting331(data,'p','all','p'),'p');
 assert(!T.v105AccountGroups(data,[],'lendingTransfer',cash).flatMap(g=>g[1]).some(o=>['p','cash'].includes(o.value)));
}
const v=T.lendingAccounts(s)[0],before=JSON.stringify(s);
const reinvest=T.lend183(s,{source:v.id,date,destination:'cash',rewardSource:'payout',amount:'2.50'},'earnings:abc').next;
const deposit=T.axis87SaveLending(s,{account:'cash',to:v.id,amount:'100',date,note:'Deposit'},null,'another');
for(const [x,gain] of [[deposit,0],[reinvest,2.5]]){
 const q=T.axis13Report(x,{},'p','month',date),r=T.lending19(x,v,date);
 assert.deepEqual([q.contributions,q.withdrawals,q.profit,q.end],[0,0,gain,5015+gain]);
 assert.equal(T.v86Distribution(x,{}).positive.items.length,1);
 assert.equal(T.v86Distribution(x,{}).positive.total,T.net(x,date));
 assert.equal(r.apy,null);assert.equal(r.observed,'2026-11-01');assert.equal(r.total,15+gain);
 assert(T.v111QuoteInfo(x,symbol,date).stale);
 assert.equal(T.axis79Items(x,T.axis13Scope(x,{},'p'),date).reduce((n,r)=>n+r.value,0),5015+gain);
}
assert.equal(JSON.stringify(s),before);
console.log('PASS consolidated Coinbase allocation, internal flows, verified quote age and reward conservation');
for(const state of [deposit,reinvest]){
 const original=structuredClone(state);
 const merged=T.mergeAccounts(state,['cash'],'p');
 assert.deepEqual(state,original);
 assert.deepEqual(merged.transactions,state.transactions);
 assert.equal(T.managed294(merged).length,1);
 const child=T.groups29(merged)[0].cash;
 assert.equal(child.id,'cash');assert.equal(child.coinbaseParent,'p');
 assert(child.aliases.includes('Coinbase Cash'));
 assert.equal(T.net(merged,date),T.net(state,date));
 assert.deepEqual(T.ledger(merged,date).balances,T.ledger(state,date).balances);
 assert.throws(()=>T.mergeAccounts(merged,['cash'],'p'));
 assert.throws(()=>T.mergeAccounts(state,['p'],'cash'));
 assert.throws(()=>T.mergeAccounts({...state,accounts:state.accounts.map(x=>x.id==='cash'?{...x,owner:'Claudia'}:x)},['cash'],'p'));
}
console.log('PASS Coinbase cash component merge preserves postings, balances, alias and linked earnings');
for(const state of [deposit,reinvest]){
 const group=T.groups29(state)[0],hist=T.history295(state,group,30,date);
 assert(!group.v.name.includes('(not insured)'));
 assert.equal(hist.rows.at(-1).value,T.net(state,date));
 assert.equal(hist.gain.at(-1),state===deposit?0:2.5);
 const app={state:{data:state,detailAccount:'p'},editActions:()=>null};
 const asset=T.slide181({symbol,value:3000,weight:60},app,'p',false,2,4);
 assert(asset.props.className.includes('asset181'));
 assert(JSON.stringify(asset).includes('3 of 4'));
 assert(!JSON.stringify(asset).includes('Daily trading P/L'));
 const rows=T.v83ActivityRows(state,{activityAccount:'view:coinbase-all:p',activityYear:'all',activityMonth:'all'});
 assert(rows.some(x=>x.id==='btc'));assert(rows.some(x=>x.id==='lend'));
 if(state===reinvest)assert.equal(rows.filter(t=>t.type==='income').length,1);
}
console.log('PASS combined history, activity, lending asset styling and counter');
// Market returns treat lending principal as a boundary flow, even for linked rewards.
for(const [data,reward] of [[deposit,0],[reinvest,2.5]]){
 const accounts=T.axis13Scope(data,{},'p'),all=T.axis79Items(data,accounts,date,true);
 assert.deepEqual(T.holdings33(all,'market').map(x=>[x.symbol,x.weight]),[['BTC',100]]);
 assert.equal(T.holdings33(all,'yield')[0].weight,100);
 const market=T.axis13Report(data,{},'p','month',date,true);
 assert.equal(market.profit,0);
 assert.deepEqual(market.snapshots.at(-1).holdings.map(x=>x.symbol),['BTC']);
 const r=T.growth33(data,accounts,T.groups29(data),date);
 assert.equal(r.gain,0);assert.equal(r.total,15+reward);assert.equal(r.lending,r.total);
 assert.equal(T.defaults183(data,v.id).destination,'cash');
}
const internal={...s,accounts:[s.accounts[0]]};
assert.equal(T.defaults183(internal,v.id).destination,'p');
const linked=T.lend183(internal,{source:v.id,date,destination:'p',rewardSource:'payout',amount:'2.50'},'earnings:internal');
assert.equal(linked.records.length,2);
assert.equal(T.axis13Report(linked.next,{},'p','month',date,true).profit,0);
assert.equal(T.net(linked.next,date)-T.net(internal,date),2.5);
console.log('PASS V33 market isolation, internal cash, lending and reinvestment');
const withdrawal=T.axis87SaveLending(internal,{account:v.id,to:'p',amount:'50',date,note:'Withdraw to brokerage cash'},null,'withdraw');
assert.equal(T.ledger(withdrawal,date).cash.p,50);
assert.equal(T.axis13Report(withdrawal,{},'p','month',date,true).profit,0);
const funding=T.v105AccountGroups(s,[],'funding','p');
assert(funding.some(([name,options])=>name==='Investments'&&options.some(o=>o.label==='Coinbase'&&o.value==='cash')));
const purchase=t('trade',date,'buy','p',100,'Investment purchases',{symbol:'ETH',units:1,price:100,fee:1});
const funded=T.v105FundPurchase({...s,transactions:[...s.transactions,purchase]},purchase,'cash','funding');
T.validate(funded);
assert.equal(T.ledger(funded,date).cash.cash,899);
assert.equal(T.ledger(funded,date).cash.p,0);
assert.equal(T.axis13Report(funded,{},'p','month',date,true).profit,-1);
assert.equal(T.growth33(funded,[s.accounts[0]],T.groups29(funded),date).total,14);
console.log('PASS brokerage cash withdrawals, purchase funding and fees');

for(const data of [s,{...s,accounts:s.accounts.slice(0,1)}]){
 const cash=data.accounts.length===1?'p':'cash', start=T.ledger(data);
 const fields={source:v.id,date,amount:'2.54',purchaseDate:date};
 for(const [method,targetAsset,delta] of [['cash','',2.54],['direct','MORPHO',0],['reinvest','MORPHO',.54],['reinvest',symbol,0],['reinvest',':other',.54]]){
  const result=T.reward332(data,{...fields,method,targetAsset,ticker:'eth',units:2,unitPrice:1.27,buyUnits:2,buyPrice:1,rewardSource:method==='direct'?'morpho':'claim'},'earnings:test332');
  const l=T.ledger(result.next),income=result.records.filter(t=>t.type==='income');
  assert.equal(income.length,1);assert.equal(income[0].amount,2.54);
  assert.equal(income[0].earningsSourceAccount,v.id);
  assert.equal(Math.round((l.cash[cash]-start.cash[cash])*100),Math.round(delta*100));
  if(targetAsset)assert.equal(result.records.find(t=>t.type==='buy').symbol,targetAsset===':other'?'ETH':targetAsset);
  if(targetAsset!==symbol)assert.equal(l.holdings.find(h=>h.symbol===symbol).shares,start.holdings.find(h=>h.symbol===symbol).shares);
 }
 assert.throws(()=>T.reward332(data,{...fields,method:'reinvest',targetAsset:'BTC',buyUnits:1,buyPrice:3},'over'),/exceeds/);
}
console.log('PASS lending receipt, MORPHO, retained cash, new tokens and vault reinvestment');
