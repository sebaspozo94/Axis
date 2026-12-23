// Synthetic ledger only.
const assert=require('node:assert/strict');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisCashFlow:require('../cashflow'),AxisAutomation:require('../automation'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),FolioVault:{linked:()=>false}};
require('../app');const T=window.FolioLedgerTest, empty=window.FolioEmpty;
const date='2026-06-10';
let s=T.household40(empty(),{mode:'shared',person:'Alex',partner:'Jamie'});
assert.deepEqual(s.household40.members.map(m=>m.name),['Alex','Jamie','Joint']);
assert.throws(()=>T.household40(s,{person:'alex'}));
s.accounts=[{id:'a',name:'Harbor',owner:'Alex',type:'Brokerage',opening:2000}];
s=T.household40(s,{person0:'River',mode:'shared'});
assert.equal(s.accounts[0].ownerId40,s.household40.members[0].id);
assert.equal(s.accounts[0].owner,'River');
assert(T.axis95TemplateValid(s,{}, {account:'a',name:'Rent',note:'test',type:'Expense',category:'Home',subcategory:'Rent'}));
for(const method of ['balance','shares','token'])s=T.addProduct40(s,'a',{product:method,provider:'Example',asset:'USDC',method,access:method==='shares'?'available':'locked',apy:''});
const [a,b,c]=T.products40(s);
const post=(p,op,amount,f={})=>{s=T.post40(s,p.id,{op,amount,date,...f})};
post(a,'lend',100);post(b,'lend',200,{units:100});post(c,'lend',300,{units:300});
post(b,'mark',2.1);post(c,'mark',1.1);post(a,'mark',105);
assert.deepEqual(T.products40(s).map(p=>T.balance40(s,p,date).value),[105,210,330]);
assert.equal(T.axis92LendingLiquidity(s,{},date).value,210);
assert.equal(T.liquidity341(s,{},date).cash,1400);
assert.equal(T.marketSnapshot34(s,{},date).value,1400);
assert.equal(T.marketSnapshot34(s,{},date).holdings.length,0);
assert.equal(T.ledger(s,date).balances.a,2045);
assert.equal(T.quoteTargets(s,date).length,0);
assert.throws(()=>post(b,'withdraw',300,{units:101}));
post(a,'withdraw',21);post(a,'reward',10,{receive:'product'});post(c,'reward',5,{receive:'cash'});
post(b,'reward',10,{receive:'asset',ticker:'MORPHO',units:5});post(b,'reward',15,{receive:'reinvest',ticker:'BTC',units:.0001,cost:12});
assert.equal(T.balance40(s,a,date).value,94);
assert.equal(T.balance40(s,b,date).total,35);
assert.equal(T.axis44Income(s,s.accounts,'2026-01-01',date).total,40);
assert.equal(T.ledger(s,date).balances.a,2085);
assert.equal(T.marketSnapshot34(s,{},date).holdings.length,2);
assert.equal(T.growth33(s,s.accounts,[],date).total,85);
const exp=T.portableExport(s);
const review=T.accountReview(empty(),JSON.stringify(exp));
const restored=T.prepareAccounts(empty(),JSON.stringify(exp),review.map(x=>({target:'create',type:'Brokerage'}))).next;
assert.deepEqual(T.ledger(s,date),T.ledger(restored,date));
assert.deepEqual(s.household40,restored.household40);
console.log('PASS independent product valuations, household, rewards, spending, market and portable round trip');
const old=empty(),symbol='SIRLOINUSDC';
old.accounts=[{id:'a',name:'Coinbase',owner:'Alex',type:'Crypto',opening:4000},{id:'b',name:'Coinbase',owner:'Jamie',type:'Crypto',opening:2000}];
old.transactions=[{id:'x',account:'a',amount:3000,symbol,price:1,units:3000,type:'buy',date,fee:0,note:'',category:'Investment purchases'},{id:'y',account:'a',amount:0,symbol,price:1.005,units:0,type:'price',date,fee:0,note:'',category:'Market price observation'},{id:'z',account:'b',amount:1000,symbol,price:1.25,units:800,type:'buy',date,fee:0,note:'',category:'Investment purchases'}];
assert.equal(T.ledger(old,date).balances.a,4015);
assert.equal(T.ledger(old,date).balances.b,2000);
assert.equal(T.marketSnapshot34({...old,accounts:old.accounts.map(a=>({...a,name:'Harbor'}))},{},date).value,2000);
const edited=T.addProduct40(s,'a',{product:'Long term',provider:'Example',access:'locked',apy:'4.3',receive:'reinvest'},b.id);
assert.deepEqual(T.ledger(edited,date),T.ledger(s,date));
assert.equal(T.axis92LendingLiquidity(edited,{},date).value,0);
assert.equal(T.products40(edited)[1].method,'shares');
assert.equal(T.products40(edited)[1].receive,'reinvest');
assert.throws(()=>T.validate({...s,household40:{...s.household40,members:[s.household40.members[0],s.household40.members[0]]}}));
assert.throws(()=>T.validate({...s,transactions:s.transactions.filter(t=>t.earningsEventRole!=='acquisition')}));
const locked={...s,accounts:s.accounts.map(a=>({...a,type:'IRA',cashEligible:true}))};
assert.equal(T.liquidity341(locked,{},date).cash,0);
const simple={...edited,household40:{...edited.household40,simple:true},accounts:edited.accounts.map(a=>({...a,features40:{cash:true,market:false,interest:false,staking:false,lending:true}}))};
assert.deepEqual(T.earningKinds40(simple),[['lending','Lending']]);
assert.deepEqual(T.earningKinds40({...simple,accounts:[{id:'a',type:'Checking',name:'Bank',owner:'Alex'}],transactions:[]}),[['interest','Interest']]);

// V41 account periods share the same report as Overview.
{
 const rows=T.axis13Scope(s,{}),end=date;
 assert.equal(T.result41(s,rows,'year',end).gain,85);
 assert.equal(T.result41(s,rows,'year',end,true).gain,0);
 assert.equal(T.result41(s,rows,'year',end).earnings.income,40);
 assert.equal(T.timeline41(s,T.result41(s,rows,'all',end)).gains.at(-1),85);
 assert.equal(T.section41({}),'overview');
 assert.equal(T.section41({intelTab:'accounts'}),'overview');
 assert.equal(T.section41({intelTab:'analysis',intelAnalysisTab:'income'}),'income');
 assert.equal(T.section41({intelTab:'risk'}),'strategy');
 assert.equal(T.section41({intelTab:'portfolio'}),'portfolio');
}
{
 const s=empty(),friday='2026-12-18',monday='2026-12-21';
 const broker={id:'b',owner:'Alex',name:'Broker',type:'Brokerage',opening:1000};
 const bank={id:'a',owner:'Alex',name:'Savings',type:'HYSA',opening:2000};
 s.accounts=[broker,bank];
 const row=(id,date,type,amount,category,extra={})=>({id,date,type,account:'b',amount,category,note:'',...extra});
 s.transactions=[
  row('trade',friday,'buy',1000,'Investment purchases',{symbol:'AAA',units:10,price:100,fee:0}),
  row('mark',monday,'price',0,'Market price observation',{symbol:'AAA',units:0,price:103,fee:0}),
  row('funds',monday,'transfer',800,'Transfer',{account:'a',to:'b'}),
  row('div',monday,'income',5,'Dividends',{earningsSourceAccount:'b',earningsKind:'dividend',earningsAttribution:'explicit',earningsSourceAsset:'AAA'}),
  row('fee',monday,'expense',2,'Investment fees'),
  row('interest',monday,'income',8,'Interest',{account:'a',earningsSourceAccount:'a',earningsKind:'interest',earningsAttribution:'explicit'})
 ];
 T.validate(s);
 const before=JSON.stringify(s);
 const day=T.result41(s,[broker],'1',monday);
 assert.equal(day.gain,33);assert.equal(day.earlier,true);
 assert.equal(T.result41(s,[broker],'1',monday,true).gain,30);
 assert.equal(day.end,1833);
 assert.equal(T.result41(s,[bank],'1',monday).gain,8);
 for(const key of ['1','7','30','90','year','365','all']){
  const r=T.result41(s,s.accounts,key,monday);
  assert.equal(r.gain,41);assert.equal(r.net,0);assert.equal(T.timeline41(s,r).gains.at(-1),41);assert(Math.abs(r.rate-41/3000)<1e-8);
 }
 const stale={...s,transactions:s.transactions.filter(t=>t.id!=='mark')};
 const carried=T.result41(stale,[broker],'1',monday);
 assert.equal(carried.gain,3);assert.equal(carried.estimated,true);
 assert(Math.abs(carried.rate-3/1400)<1e-8);
 assert.equal(T.timeline41(stale,carried).gains.at(-1),3);
 assert.equal(T.result41(stale,[broker],'1',monday,true).rate,null);
 assert.equal(JSON.stringify(s),before);
 console.log('PASS V41 period net growth, market-only P/L, transferred principal, interest, fees, Monday quotes, unavailable rates and chart reconciliation');
}

{
 const s=empty(),end='2026-12-22',start='2026-12-21';
 const a={id:'b',name:'Broker',type:'Brokerage',opening:1000,owner:'Alex'};
 s.accounts=[a];s.transactions=[];
 const add=(date,type,symbol,price)=>s.transactions.push({id:'x'+s.transactions.length,date,type,symbol,account:'b',
  category:type==='buy'?'Investment purchases':'Market price observation',units:type==='buy'?1:0,price,fee:0,amount:type==='buy'?price:0,note:''});
 for(let i=0;i<10;i++){
  const symbol='AS'+i;
  add('2026-11-01','buy',symbol,100);
  add('2026-12-15','price',symbol,100);
  add(start,'price',symbol,100);
  if(i<8)add(end,'price',symbol,101);
  else add('2026-12-23','price',symbol,900);
 }
 T.validate(s);
 const before=JSON.stringify(s);
 for(const k of ['1','7'])for(const trading of [false,true]){
  const r=T.result41(s,[a],k,end,trading);
  assert.equal(r.covered,8);assert.equal(r.positions,10);
  assert.equal(r.gain,8);assert(Math.abs(r.rate-.008)<1e-10);assert(r.estimated);
  assert.deepEqual(r.issues.map(x=>x.symbol).sort(),['AS8','AS9']);
  assert.equal(T.timeline41(s,r).gains.at(-1),8);
 }
 const allOld={...s,transactions:s.transactions.filter(t=>t.date!==end)};
 assert.equal(T.result41(allOld,[a],'1',end).gain,null);
 const flat={...s,transactions:s.transactions.map(t=>t.date===end?{...t,price:100}:t)};
 assert.equal(T.result41(flat,[a],'1',end).rate,0);
 const openingGap={...s,transactions:s.transactions.filter(t=>t.date<='2026-11-01'||t.date>=end)};
 const gap=T.result41(openingGap,[a],'1',end);
 assert.equal(gap.gain,8);assert.equal(gap.covered,0);assert(gap.estimated);
 assert(gap.issues.some(x=>x.symbol==='AS0'&&x.reason.includes('Nov')));
 const fresh={...s,transactions:s.transactions.map(t=>t.date>end?{...t,date:end,price:100}:t)};
 assert.equal(T.result41(fresh,[a],'1',end).estimated,false);
 assert.equal(JSON.stringify(s),before);
 console.log('PASS V41.1 mixed 8/10 price coverage, carried marks, old opening marks, no look-ahead and actual flat returns');
}
// A single visible account may use a separate settlement posting internally.
{
 const day='2026-12-08',initial='2026-11-01',symbol='SIRLOINUSDC',H={Income:{Investments:['Lending','Interest','Dividends','Staking']},Expense:{Home:['Rent']},'Other Movement':{'Internal Transfer':['Between Accounts'],Investments:['Buy','Sell']}};
 const acct=(id,name,type,opening=1000)=>({id,name,type,opening,owner:'Alex'});
 const buy=(account,symbol,price,when=initial)=>({id:'seed-'+symbol,date:when,type:'buy',account,symbol,units:1,price,fee:0,amount:price,category:'Investment purchases',note:''});
 const data={...empty(),accounts:[acct('p','Coinbase','Crypto'),acct('c','Coinbase Cash','Checking'),acct('b','Other','Brokerage'),acct('h','Savings','HYSA')],
  transactions:[buy('p',symbol,100),buy('p','MORPHO',2),buy('b','ABC',5),buy('p','NEXT',10,'2026-12-10')],
  classificationMetadata:{schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:H.Income,expense:H.Expense},v7_0_reorganization:{},records:[]}};
 T.validate(data);
 const original=JSON.stringify(data),product=T.groups29(data)[0].v.id;
 const fields={kind:'lending',source:'p',product,date:day,amount:10,buyUnits:5,targetAsset:'MORPHO',destination:'h',target:'b',purchaseDate:initial};
 assert.deepEqual(T.sources412(data,'lending').map(x=>x.id),['p']);
 assert.deepEqual(T.sources412(data,'lending',{householdOwner:'Jamie'}),[]);
 for(const s of [data,{...data,accounts:data.accounts.filter(a=>a.id!=='c')}]){
  const cash=s.accounts.some(a=>a.id==='c')?'c':'p';
  for(const receive of ['cash','product','asset']){
   const key='earnings:source'+receive,{next,records}=T.earnings412(s,{...fields,receive},key);
   const old=T.ledger(s,day),now=T.ledger(next,day),income=records[0],trade=records.at(-1);
   assert.equal(income.account,cash);assert.equal(income.earningsSourceAccount,product);
   assert.equal(income.earningsSourceAsset,symbol);assert.equal(income.earningsKind,'lending');
   assert.equal(T.v102Rewards(next,product,day),10);
   assert.equal(T.result41(next,[s.accounts[0]],'1',day).earnings.income,10);
   assert.equal(T.result41(next,[s.accounts[0]],'1',day).gain,10);
   assert.equal(now.cash[cash]-old.cash[cash],receive==='cash'?10:0);
   assert.equal(records.length,receive==='cash'?1:cash==='p'?2:3);
   assert(records.every(t=>t.date===day&&t.linkedEventId===key));
   if(receive!=='cash'){
    assert.equal(trade.symbol,receive==='product'?symbol:'MORPHO');
    assert.equal(T.v90Activity(next,trade).category,receive==='product'?'Internal Transfer':'Investments');
    assert.equal(trade.amount,10);assert.equal(trade.account,'p');
   }
   const draft=T.draft412(next,key);assert.equal(draft.receive,receive);
   const restored=T.deleteTransactionRecords(next,records.map(t=>t.id));
   const edited=T.earnings412(restored,{...draft,note:'Updated'},key,{},trade);
   assert.deepEqual(T.ledger(edited.next,day),now);
   assert.throws(()=>T.earnings412(next,{...fields,receive},key));
  }
 }
 for(const targetAsset of ['ABC','NEXT',symbol,'NEW',''])assert.throws(()=>T.earnings412(data,{...fields,receive:'asset',targetAsset},'bad'));
 assert.throws(()=>T.earnings412(data,{...fields,receive:'cash',source:'b'},'bad'));
 assert.equal(JSON.stringify(data),original);
 for(const [kind,source,sourceAsset] of [['dividend','b','ABC'],['staking','p','MORPHO'],['interest','h','']]){
  for(const receive of ['cash','reinvest']){
   const z={...fields,kind,source,sourceAsset,receive,buyUnits:kind==='dividend'?2:5,targetAsset:'FOREIGN'};
   const {next,records}=T.earnings412(data,z,'event');
   assert.equal(records[0].earningsSourceAccount,source);
   assert.equal(records[0].earningsKind,kind);assert.equal(T.axis44Income(next,data.accounts,day,day).total,10);
   if(receive==='cash'||kind==='interest')assert.equal(records.length,1);
   else {assert.equal(records.at(-1).symbol,sourceAsset);assert.equal(records.at(-1).account,source);assert.equal(records.at(-1).date,day)}
   assert.equal(T.draft412(next,'event').receive,receive);
   assert.throws(()=>T.earnings412(data,{...z,receive:'asset'},'bad'));
  }
 }
 const plain={...data,classificationMetadata:undefined,accounts:data.accounts.slice(2),transactions:[buy('b','ABC',5)]};
 const {next}=T.earnings412(plain,{kind:'dividend',source:'b',sourceAsset:'ABC',date:day,receive:'reinvest',amount:10,buyUnits:2},'simple');
 assert.equal(T.axis44Income(next,plain.accounts,day,day).total,10);
 let multi=data;
 for(const method of ['balance','shares','token'])multi=T.addProduct40(multi,'b',{product:method,method,provider:'Example',asset:'USD',access:'available',apy:''});
 const choices=T.sources412(multi,'lending');
 assert.deepEqual(choices.map(row=>row.id),['p','b']);assert.equal(choices[1].routes.length,3);
 for(const p of T.products40(multi))for(const receive of ['cash','product','asset']){
  const z={...fields,product:p.id,source:'b',receive,shares:5,targetAsset:'ABC',buyUnits:2};
  const {next,records}=T.earnings412(multi,z,'multi');
  assert.equal(T.balance40(next,p,day).rewards,10);assert.equal(T.balance40(next,p,day).value,receive==='product'?10:0);
  assert.equal(T.axis44Income(next,next.accounts,day,day).byKind.lending,10);
  assert.equal(T.ledger(next,day).cash.b-T.ledger(multi,day).cash.b,receive==='cash'?10:0);
  assert.equal(records[0].earningsSourceAsset,p.name);assert.equal(T.draft412(next,'multi').receive,receive);
  if(receive!=='cash')assert.equal(T.v90Activity(next,records[1]).category,receive==='asset'?'Investments':'Internal Transfer');
 }
 console.log('PASS V41.2 same-account income, reinvestment, compound interest, product isolation, asset guards and edit round trips');
}
