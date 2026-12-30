const assert=require('node:assert/strict');
const {test}=require('node:test');
const A=require('../activity-audit');
global.window={
 React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},
 FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisAutomation:require('../automation'),
 AxisCashFlow:require('../cashflow'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),AxisActivityAudit:A,FolioVault:{linked:()=>false}
};
require('../app');
const T=window.FolioLedgerTest,day='2026-11-30';
const prefs=new Map();
global.localStorage={getItem:k=>prefs.get(k)??null,setItem:(k,v)=>prefs.set(k,v)};
// Simulate upgrading a device whose switch used to be off.
prefs.set('folio-v111-includeDividends','false');
const a={id:'b',name:'Broker',owner:'Alex',type:'Brokerage',opening:1000};
const buy={id:'1',account:'b',category:'Investment purchases',date:'2026-11-01',amount:100,units:1,symbol:'DEMO',fee:0,price:100,type:'buy',note:''};
const quote={...buy,id:'price',type:'price',category:'Price',amount:0,units:0,price:72.67,date:'2026-11-16'};
function base(){
 const s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
 return T.v90Record({...s,accounts:[a],transactions:[buy]},buy,{type:'Other Movement',category:'Investments',subcategory:'Buy'},null);
}
function payout(s,receive='cash',amount=30,buyUnits=0){
 return T.earnings412(s,{kind:'dividend',source:'b',sourceAsset:'DEMO',date:'2026-11-20',receive,amount,buyUnits},'earn').next;
}
function cards(s,asOf=day){
 return T.axis79AssetCards(s,[a],T.axis79Items(s,[a],asOf),asOf).filter(x=>!x.isCash);
}
test('Both curves, cards and rankings ignore an old switch without changing trading results or data',()=>{
 const b=payout(base()),growth={...buy,id:'grow',symbol:'GROW'};
 const s={...b,transactions:[quote,growth,...b.transactions]},before=JSON.stringify(s),ledger=T.ledger(s,day);
 T.validate(s);
 const hist=()=>T.v8AssetHistory(s,a,'DEMO','all',day);
 const h=hist(),at=d=>h.dates.indexOf('2026-11-'+d);
 assert.equal(h.total[at(15)],0);
 assert.equal(h.total[at(19)],-27.33);
 assert.equal(h.total[at(20)],2.67);
 assert.equal(h.total.at(-1),2.67);
 assert.equal(h.dividends.at(-1),30);
 assert.equal(h.realized.at(-1),0);
 assert.equal(h.unrealized.at(-1),-27.33);
 assert.equal(h.values.at(-1),72.67);
 assert.equal(T.v8AssetHistory(s,a,'DEMO',7,day).total[0],2.67);
 assert.equal(cards(s,'2026-11-19').find(x=>x.symbol==='DEMO').total,-27.33);
 const summary=()=>T.v106AssetPerformance(s,'DEMO',['b'],day);
 const account=()=>T.axis32AssetCards(s,a,T.accountInvestmentSummary(s,a,ledger),day).find(x=>x.symbol==='DEMO');
 const rows=cards(s),x=rows.find(x=>x.symbol==='DEMO');
 assert.equal(x.total,2.67);
 assert(Math.abs(x.lifetimeRate-2.67)<1e-8);
 assert.equal(x.earnings,30);
 assert.equal(x.income.dividend,30);
 for(const mode of ['total','lifetime'])assert.equal(T.axis163SortAssets(rows,mode,'desc')[0].symbol,'DEMO');
 assert.equal(account().total,2.67);
 assert.equal(summary().total,2.67);
 for(const period of [7,30,90,365,'all']){
  const asset=T.v8AssetHistory(s,a,'DEMO',period,day),account=T.accountGainHistory(s,a,period,day);
  for(const field of ['total','withoutDividends','realized','unrealized','dividends','dates'])assert.deepEqual(account[field],asset[field]);
  assert.equal(asset.dates.length,period==='all'?31:period+1);
  for(const [i,date] of asset.dates.entries()){
   const trading=date<quote.date?0:-27.33,paid=date<'2026-11-20'?0:30;
   assert.equal(asset.withoutDividends[i],trading);
   assert.equal(asset.dividends[i],paid);
   assert.equal(asset.total[i],paid?2.67:trading);
  }
 }
 assert.deepEqual(T.ledger(s,day),ledger);
 assert.equal(JSON.stringify(s),before);
 assert.equal(prefs.get('folio-v111-includeDividends'),'false');
});
test('Only the income leg of reinvestment contributes, and fees stay in basis',()=>{
 const s=payout(base(),'reinvest',5,0.05);
 T.validate(s);
 const h=T.v8AssetHistory(s,a,'DEMO',30,day);
 assert.equal(h.values.at(-1),105);
 assert.equal(h.unrealized.at(-1),0);
 assert.equal(h.total.at(-1),5);
 assert.equal(cards(s)[0].basis,105);
 assert.equal(h.withoutDividends.at(-1),0);
 const account=T.accountGainHistory(s,a,7,day);
 assert.equal(account.total[0],5);
 assert.equal(account.withoutDividends.at(-1),0);
 assert.equal(account.dividends.at(-1),5);
});
test('Source account, date and symbol scope include only attributed amounts, even after a sale',()=>{
 const b=payout(base()),income=b.transactions.find(t=>t.type==='income');
 const other={...a,id:'b2',name:'Other'},cash={...a,id:'c',type:'Checking',name:'Cash'};
 const s={...b,accounts:[a,other,cash],transactions:[
  buy,{...income,account:'c'},
  {...income,id:'other',earningsSourceAccount:'b2',amount:15},
  {...income,id:'symbol',earningsSourceAsset:'OTHER',amount:60},
  {...income,id:'unassigned',earningsSourceAsset:'',amount:90},
  {...income,id:'later',date:'2026-12-01',amount:100},
  {...buy,id:'sold',type:'sell',date:'2026-11-15',price:80,amount:80,fee:1}
 ]};
 const h=T.v8AssetHistory(s,a,'DEMO',30,day);
 assert.equal(h.realized.at(-1),-21);
 assert.equal(h.unrealized.at(-1),0);
 assert.equal(h.dividends.at(-1),30);
 assert.equal(h.total.at(-1),9);
 assert.equal(T.v8AssetHistory(s,[a,other],'DEMO',30,day).total.at(-1),24);
 assert.equal(h.withoutDividends.at(-1),-21);
 const account=T.accountGainHistory(s,a,'all',day);
 // Account includes its other symbol and symbol-less dividend, but no other account or future income.
 assert.equal(account.dividends.at(-1),180);
 assert.equal(account.withoutDividends.at(-1),-21);
 assert.equal(account.total.at(-1),159);
 assert.equal(T.accountGainHistory(s,other,'all',day).total.at(-1),15);
 assert.equal(T.accountGainHistory(s,cash,'all',day).total.at(-1),0);
});
test('Two accounts with fractional sale basis round once, including after an internal move',()=>{
 const b=payout(base(), 'cash',2),accounts=[a,{...a,id:'b2',name:'Second broker'}];
 const trades=accounts.flatMap(({id})=>[
  {...buy,id:id+'-buy',account:id,units:3,price:100/3},
  {...buy,id:id+'-sell',account:id,type:'sell',price:34,amount:34,date:'2026-11-14'}
 ]);
 const transfer={...buy,id:'move',type:'asset_transfer',date:'2026-11-15',to:'b2',units:0.5,price:0,amount:0};
 const s={...b,accounts,transactions:[...trades,transfer,...b.transactions.filter(t=>t.type==='income')]};
 const h=T.v8AssetHistory(s,accounts,'DEMO','all',day),items=T.axis79Items(s,accounts,day);
 const card=T.axis79AssetCards(s,accounts,items,day).find(x=>x.symbol==='DEMO');
 assert.equal(h.realized.at(-1),1.33);
 assert.equal(card.realized,1.33);
 assert.equal(h.total.at(-1),6);
 assert.equal(h.withoutDividends.at(-1),4);
 assert.equal(card.total,h.total.at(-1));
 assert.equal(card.lifetimeRate,3);
 assert.equal(cards(s)[0].lifetimeRate,null);
 for(const account of accounts){
  const local=T.accountGainHistory(s,account,'all',day);
  for(const [i,d] of local.dates.entries()){
   const summary=T.accountInvestmentSummary(s,account,T.ledger(s,d));
   assert.equal(local.withoutDividends[i],summary.total);
   assert.equal(local.realized[i],summary.realized);
   assert.equal(local.unrealized[i],summary.unrealized);
  }
 }
});
test('Only dividends separate the curves, with no inferred symbol or missed opening payout',()=>{
 const b=payout(base()),income=b.transactions.find(t=>t.type==='income');
 const s={...b,transactions:[
  {...income,id:'early',date:'2026-10-15',amount:5},
  {...income,id:'other',earningsKind:'interest',amount:3},
  {...income,id:'second',amount:4},...b.transactions
 ]};
 for(const h of [T.accountGainHistory(s,a,'all',day),T.v8AssetHistory(s,a,'DEMO','all',day)]){
  assert.equal(h.dates[0],'2026-10-14');
  assert.equal(h.total[0],0);
  assert.equal(h.total[1],5);
  assert.equal(h.withoutDividends[1],0);
  assert.equal(h.dividends.at(-1),39);
 }
 const asset=T.v8AssetHistory(s,a,'DEMO',7,day);
 assert.equal(asset.withoutDividends[0],3);
 assert.equal(asset.total[0],42);
 const account=T.accountGainHistory(s,a,7,day);
 assert.equal(account.withoutDividends[0],0);
 assert.equal(account.total[0],39);
 const noIncome=T.accountGainHistory(base(),a,'all',day);
 assert.deepEqual(noIncome.total,noIncome.withoutDividends);
});
