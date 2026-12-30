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
const setting=include=>T.v111SetPref('includeDividends',include);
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
test('Lifetime history and ranking switch together, without changing trading results or data',()=>{
 assert.equal(T.v111Pref('includeDividends'),true);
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
 for(const enabled of [true,false,true]){
  setting(enabled);
  const expected=enabled?2.67:-27.33,rows=cards(s),x=rows.find(x=>x.symbol==='DEMO');
  assert.equal(x.total,expected);
  assert(Math.abs(x.lifetimeRate-expected)<1e-8);
  assert.equal(x.earnings,30);
  assert.equal(x.income.dividend,30);
  for(const mode of ['total','lifetime'])assert.equal(T.axis163SortAssets(rows,mode,'desc')[0].symbol,enabled?'DEMO':'GROW');
  assert.equal(account().total,expected);
  assert.equal(hist().total.at(-1),expected);
  for(const field of ['realized','unrealized','dividends','values'])assert.deepEqual(hist()[field],h[field]);
  assert.equal(summary().total,2.67);
  assert.deepEqual(T.ledger(s,day),ledger);
  assert.equal(JSON.stringify(s),before);
 }
 assert.equal(prefs.get('folio-v111-includeDividends'),'true');
});
test('Only the income leg of reinvestment contributes, and fees stay in basis',()=>{
 const s=payout(base(),'reinvest',5,0.05);
 T.validate(s);
 const h=T.v8AssetHistory(s,a,'DEMO',30,day);
 assert.equal(h.values.at(-1),105);
 assert.equal(h.unrealized.at(-1),0);
 assert.equal(h.total.at(-1),5);
 assert.equal(cards(s)[0].basis,105);
 setting(false);
 assert.equal(T.v8AssetHistory(s,a,'DEMO',30,day).total.at(-1),0);
 assert.equal(cards(s)[0].basis,105);
 setting(true);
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
 setting(false);
 assert.equal(T.v8AssetHistory(s,a,'DEMO',30,day).total.at(-1),-21);
 setting(true);
});
test('Two accounts with fractional sale basis round once, including after an internal move',()=>{
 const b=payout(base(), 'cash',2),accounts=[a,{...a,id:'b2',name:'Second broker'}];
 const trades=accounts.flatMap(({id})=>[
  {...buy,id:id+'-buy',account:id,units:3,price:100/3},
  {...buy,id:id+'-sell',account:id,type:'sell',price:34,amount:34,date:'2026-11-14'}
 ]);
 const transfer={...buy,id:'move',type:'asset_transfer',date:'2026-11-15',to:'b2',units:0.5,price:0,amount:0};
 const s={...b,accounts,transactions:[...trades,transfer,...b.transactions.filter(t=>t.type==='income')]};
 for(const enabled of [false,true]){
  setting(enabled);
  const h=T.v8AssetHistory(s,accounts,'DEMO','all',day),items=T.axis79Items(s,accounts,day);
  const card=T.axis79AssetCards(s,accounts,items,day).find(x=>x.symbol==='DEMO');
  assert.equal(h.realized.at(-1),1.33);
  assert.equal(card.realized,1.33);
  assert.equal(h.total.at(-1),enabled?6:4);
  assert.equal(card.total,h.total.at(-1));
  assert.equal(card.lifetimeRate,enabled?3:2);
  assert.equal(cards(s)[0].lifetimeRate,null);
 }
});
