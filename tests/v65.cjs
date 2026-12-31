const assert=require('node:assert/strict');
const {test}=require('node:test');
const A=require('../activity-audit');
global.window={
 React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},
 FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisAutomation:require('../automation'),
 AxisCashFlow:require('../cashflow'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),AxisActivityAudit:A,FolioVault:{linked:()=>false}
};
require('../app');
const T=window.FolioLedgerTest,I=window.AxisInvestment,end='2026-11-30';
const broker={id:'b',name:'Broker',owner:'Alex',type:'Brokerage',opening:100};
const savings={id:'s',name:'Savings',owner:'Alex',type:'HYSA',opening:2000};
const buy={id:'b1',account:'b',category:'Investment purchases',date:'2026-11-12',amount:100,units:1,symbol:'DEMO',fee:0,price:100,type:'buy',note:''};
const quote={...buy,id:'p',category:'Price',type:'price',amount:0,units:0,price:97,date:end};
function example(receive='cash'){
 let s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
 s=T.v90Record({...s,accounts:[broker,savings],transactions:[buy]},buy,{type:'Other Movement',category:'Investments',subcategory:'Buy'},null);
 s=T.earnings412(s,{kind:'dividend',source:'b',sourceAsset:'DEMO',date:'2026-11-27',receive,amount:5,buyUnits:receive==='cash'?0:0.05},'earn').next;
 s=T.earnings412(s,{kind:'interest',source:'s',date:'2026-11-28',receive:'cash',amount:4},'save').next;
 s.transactions.push(quote);T.validate(s);return s;
}
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,JSON.stringify({a,b}));
test('Shared range and account results reconcile both curves, both units and filtered income',()=>{
 const s=example(),before=JSON.stringify(s);
 const w=T.window65({data:s,period41:'30'},end);
 assert.equal(w.from,'2026-11-01');
 for(const trading of [true,false]){
  const r=T.report65(s,[broker],w,trading),book=T.assetBook65(s,r);
  assert.equal(r.gain,trading?-3:2);
  for(const v of [r,T.assetReport65(s,r,book.get('DEMO'))]){
   const path=T.performancePath65(s,v),last=path.at(-1);
   assert.equal(last.gain,v.gain);assert.equal(last.without,-3);assert.equal(last.dividends,trading?0:5);
   close(last.rate,v.rate);
   assert.equal(path.find(x=>x.date==='2026-11-26').dividends,0);
  }
 }
 const p=T.performancePath65(s,T.report65(s,[broker],w)).at(-1);
 close(p.rate,.02);close(p.withoutRate,-.03);
 const scope=(intelSource65,intelIncomeAccount65)=>T.incomeScope65(s,{intelSource65,intelIncomeAccount65},end);
 const total=x=>x.rows.reduce((n,a)=>n+a.amount,0);
 assert.equal(total(scope('all')),9);assert.equal(total(scope('investments')),5);assert.equal(total(scope('savings')),4);
 assert.equal(total(scope('all','s')),4);assert.deepEqual(scope('savings').options.map(a=>a.id),['s']);
 assert.deepEqual(scope('investments').options.map(a=>a.id),['b']);
 assert.equal(JSON.stringify(s),before);
});
test('Reinvested dividends count once and opening marks exclude prior income',()=>{
 const s=example('reinvest');
 const r=T.result41(s,[broker],'30',end);
 const v=T.assetReport65(s,r,T.assetBook65(s,r).get('DEMO'));
 close(r.gain,1.85);close(v.gain,r.gain);
 for(const x of [r,v]){
  const p=T.performancePath65(s,x).at(-1);
  assert.equal(p.dividends,5);close(p.gain-p.without,5);
 }
 const w=T.window65({data:s,intelWindow65:'custom',intelFrom65:end,intelTo65:end},end);
 const day=T.report65(s,[broker],w);
 assert.equal(day.from,end);assert.equal(day.to,end);
 assert.equal(T.performancePath65(s,day).at(-1).dividends,0);
});
test('Closed positions after fees, transfers valued at market and stale returns',()=>{
 const s=example();
 s.transactions.push({...buy,type:'sell',id:'sell',date:'2026-11-29',price:96,amount:96,fee:1});
 const r=T.result41(s,[broker],'30',end),x=T.assetBook65(s,r).get('DEMO');
 assert.equal(x.closing,0);assert.equal(x.gain,0);assert.equal(r.gain,0);
 const t=example(),other={...broker,id:'c',name:'Second',opening:0};
 t.accounts.push(other);
 t.transactions.push({...buy,type:'asset_transfer',id:'move',date:'2026-11-29',to:'c',amount:0,price:0});
 const gain=accounts=>T.assetBook65(t,T.result41(t,accounts,'30',end)).get('DEMO').gain;
 assert.equal(gain([broker]),5);assert.equal(gain([other]),-3);assert.equal(gain([broker,other]),2);
 const old=example();old.transactions=[buy];
 const stale=T.result41(old,[broker],'7',end);
 assert.equal(stale.gain,null);assert.deepEqual(T.performancePath65(old,stale),[]);
 assert.equal(T.assetBook65(old,stale).get('DEMO').gain,null);
});
test('Custom, calendar and rolling ranges share dates without future postings',()=>{
 const data=example(),w=z=>T.window65({data,...z},end);
 for(const key of ['1','7','30','90','365'])assert.equal(I.days(w({period41:key}).from,end),+key-1);
 assert.equal(w({intelWindow65:'quarter',quarter182:2}).to,'2026-06-30');
 assert.equal(w({intelWindow65:'month',analysisMonth26:'2026-02'}).to,'2026-02-28');
 assert.equal(w({intelWindow65:'year'}).to,end);
 const dates=w({intelWindow65:'custom',intelFrom65:'2026-11-27',intelTo65:'2026-11-28'});
 assert.equal(T.report65(data,[broker],dates).gain,5);
 assert.equal(T.incomeSeries182(T.incomeScope65(data,{},end).rows,dates).all.total,9);
 assert.equal(w({intelWindow65:'custom',intelFrom65:end,intelTo65:'2026-12-01'}).to,end);
});
test('Deposits do not create drawdown, monthly volatility uses funded complete months, benchmark gaps remain unknown',()=>{
 const snapshots=['2025-12-31','2026-01-31','2026-02-28','2026-03-31'].map((date,i)=>({date,value:[100,110,99,99][i]}));
 const points=I.returnPath(snapshots,[],[],snapshots);
 const stats=I.riskStats(points,I.analyse(snapshots,[]));
 close(stats.drawdown,-.1);close(stats.volatility,.1);assert.equal(stats.months,3);
 const cash=[{date:'2026-02-12',amount:-11}];
 const adjusted=I.riskStats(I.returnPath(snapshots,cash,[],snapshots),I.analyse(snapshots,cash));
 close(adjusted.drawdown,0);
 assert.equal(T.comparison65(example(),'DEMO',points),null);
 const history=[buy,{date:'2026-11-15'},quote],benchmark=T.comparison65(example(),'DEMO',history);
 close(benchmark.return,-.03);assert.equal(T.comparison65(example(),'DEMO',[buy,{date:'2026-11-22'},quote]).points[1].return,null);
});

function crypto65(mode='reinvest'){
 const coin={...broker,name:'Coinbase',type:'Crypto'};
 let s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
 s=T.v90Record({...s,accounts:[coin],transactions:[buy]},buy,{type:'Other Movement',category:'Investments',subcategory:'Buy'},null);
 s=T.earnings412(s,{kind:'staking',source:'b',sourceAsset:'DEMO',date:'2026-11-24',receive:mode,amount:5,buyUnits:mode==='reinvest'?.05:0},'reward').next;
 s.transactions.push(quote);T.validate(s);return s;
}
test('Cash and reinvested staking separate the curves once without becoming dividends',()=>{
 for(const mode of ['cash','reinvest']){
  const s=crypto65(mode),a=s.accounts[0],before=JSON.stringify(s),gain=mode==='cash'?2:1.85;
  const r=T.result41(s,[a],'30',end),x=T.assetReport65(s,r,T.assetBook65(s,r).get('DEMO'));
  for(const v of [r,x]){
   const path=T.performancePath65(s,v),last=path.at(-1);
   assert.equal(last.dividends,0);assert.equal(last.staking,5);
   close(last.gain,gain);close(last.without,gain-5);
   assert(last.rate>last.withoutRate);
   const early=path.find(p=>p.date==='2026-11-23');
   assert.equal(early.gain,early.without);
  }
  for(const h of [T.accountGainHistory(s,a,'all',end),T.v8AssetHistory(s,a,'DEMO','all',end)]){
   close(h.total.at(-1),gain);close(h.withoutDividends.at(-1),gain-5);
   assert.equal(h.dividends.at(-1),0);assert.equal(h.staking.at(-1),5);
   assert.equal(h.realized.at(-1),0);close(h.unrealized.at(-1),gain-5);
  }
  const trade=T.result41(s,[a],'30',end,true);
  assert.equal(T.performancePath65(s,trade).at(-1).staking,0);
  const after=T.result41(s,[a],'1',end);
  assert.equal(T.performancePath65(s,after).at(-1).staking,0);
  assert.equal(JSON.stringify(s),before);
 }
});
test('Attribution keeps cash interest out of the market and the distribution comparison',()=>{
 let s=crypto65('cash');
 const a=s.accounts[0];
 const cash={id:'interest',date:'2026-11-27',type:'income',account:'b',amount:3,category:'Investments',note:'Reward Income',
  earningsKind:'interest',earningsSourceAccount:'b',earningsSourceAsset:'USDC',earningsAttribution:'explicit'};
 s=T.v90Record({...s,transactions:[...s.transactions,cash]},cash,{type:'Income',category:'Investments',subcategory:'Interest'},null);
 const div={...cash,id:'div',date:'2026-11-26',earningsKind:'dividend',amount:2,earningsSourceAsset:'DEMO'};
 s=T.v90Record({...s,transactions:[...s.transactions,div]},div,{type:'Income',category:'Investments',subcategory:'Dividends'},null);
 const r=T.result41(s,[a],'30',end),book=T.assetBook65(s,r),last=T.performancePath65(s,r).at(-1);
 assert.deepEqual([...book.keys()],['DEMO']);
 assert.equal(last.gain,7);assert.equal(last.without,0);
 assert.equal(last.dividends,2);assert.equal(last.staking,5);
 const x=T.performancePath65(s,T.assetReport65(s,r,book.get('DEMO'))).at(-1);
 assert.equal(x.gain,4);assert.equal(x.without,-3);
 const actual={...s,transactions:[...s.transactions,{...buy,id:'spot',symbol:'USDC',date:'2026-11-28',amount:1,price:1}]};
 assert(T.assetBook65(actual,T.result41(actual,[a],'30',end)).has('USDC'));
});
test('Target choices contain only this account’s open market holdings, preserving allocated assets',()=>{
 const s=crypto65(),other={...broker,id:'c'};
 s.accounts.push(other);
 s.transactions.push({...buy,id:'other',symbol:'OTHER',account:'c'}, {...buy,id:'lend',symbol:'SIRLOINUSDC'},
  {...buy,id:'closed',symbol:'CLOSED'}, {...buy,id:'sold',symbol:'CLOSED',type:'sell',date:end},
  {...buy,id:'new',symbol:'NEW',date:'2026-12-01'});
 s.targets=[{symbol:'DEMO',account:'b',weight:20}];
 assert.deepEqual(T.targetAssets65(s,{},'b',end),[{symbol:'DEMO',assigned:true}]);
 assert.deepEqual(T.targetAssets65(s,{},'c',end),[{symbol:'OTHER',assigned:false}]);
 assert.deepEqual(T.targetAssets65(s,{},'',end),[]);
});
test('A later benchmark uses matching closes for portfolio and asset, prefers prices, and ignores later earnings',()=>{
 const s=example(),ref=(date,price)=>({...quote,id:'ref'+date,price,symbol:'REF',date});
 s.transactions.push(ref('2026-11-16',20),ref('2026-11-23',21),
  {...quote,date:'2026-11-23',price:98,id:'middle'},
  {...buy,id:'trade',date:'2026-11-23',account:'other',symbol:'REF',price:18,amount:18},
  ref('2026-12-01',30));
 const r=T.result41(s,[broker],'30',end),asset=T.assetReport65(s,r,T.assetBook65(s,r).get('DEMO'));
 for(const v of [r,asset]){
  const m=T.matched65(s,v,'REF');
  assert.deepEqual([m.opening,m.end,m.partial],['2026-11-16','2026-11-23',true]);
  close(m.price,.05);close(m.rate,-.02);
  close(m.series.at(-1).rate,m.rate);close(m.benchmark.at(-1),5);
  assert.equal(m.series[0].date,m.opening);assert.equal(m.series.at(-1).date,m.end);
  assert.equal(m.series[0].rate,0);assert.equal(m.series.at(-1).dividends,0);
 }
 assert(T.matched65(s,T.result41(s,[broker],'1',end),'REF').missing);
});
test('Single and repeated observations cannot fabricate a return. Interior gaps keep valid endpoints.',()=>{
 const s=example(),ref=(date,price,note='')=>({...quote,id:'ref'+date,price,note,symbol:'REF',date});
 const r=T.result41(s,[broker],'30',end);
 s.transactions.push(ref('2026-11-12',20),ref('2026-11-15',20,'Quote time UTC: 2026-11-12'));
 assert(T.matched65(s,r,'REF').missing);
 s.transactions.push(ref(end,22));
 const m=T.matched65(s,r,'REF');
 close(m.price,.10);assert.equal(m.benchmark[0],0);assert(m.benchmark.includes(null));close(m.benchmark.at(-1),10);
 const full=T.matched65(s,T.result41(s,[broker],'custom',end,false,'2026-11-13'),'REF');
 assert(!full.partial);close(full.rate,.02);
});
