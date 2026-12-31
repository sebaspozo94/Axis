const assert=require('node:assert/strict'),H=require('../historical.js');
const t=(id,date,type,account,symbol,units,price,to)=>({id,date,type,account,symbol,units,price,to,amount:type==='price'||type==='asset_transfer'?0:Math.round(units*price*100)/100,fee:0,category:'Investment',note:''});
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),AxisHistorical:H,FolioVault:{linked:()=>false}};
require('../app.js');const T=window.FolioLedgerTest,s=window.FolioEmpty();
s.accounts=[{id:'a',name:'Broker',type:'Brokerage',opening:10000},{id:'b',name:'Crypto',type:'Crypto',opening:10000},{id:'c',name:'Closed broker',type:'Brokerage',opening:1000,archived:true,closed:true}];
s.transactions=[t('a1','2025-01-02','buy','a','VTI',2,100),t('a2','2025-01-06','price','a','VTI',0,101),t('a3','2025-01-10','sell','a','VTI',2,105),t('a4','2025-01-20','buy','a','VTI',1,110),t('b1','2024-01-01','buy','b','BTC',.1,1000),t('lend','2025-01-02','buy','b','SIRLOINUSDC',10,1),t('c1','2025-01-02','buy','c','XYZ',1,10),t('c2','2025-01-03','sell','c','XYZ',1,12)];
const today='2025-01-24',before=JSON.stringify(s),targets=H.targets(s,today),vti=targets.find(x=>x.symbol==='VTI'),btc=targets.find(x=>x.symbol==='BTC'),xyz=targets.find(x=>x.symbol==='XYZ');
assert.deepEqual(vti.periods,[{from:'2025-01-02',to:'2025-01-10'},{from:'2025-01-20',to:'2025-01-23'}]);assert.equal(xyz.to,'2025-01-03');assert.equal(vti.saved,1);assert(!targets.some(x=>x.symbol==='SIRLOINUSDC'));assert.equal(H.plan(btc,btc.from,btc.to).length,2);assert(H.plan(btc,btc.from,btc.to).every(x=>(Date.parse(x.to)-Date.parse(x.from))/86400000<=279));assert.equal(H.plan(vti,'2025-01-06','2025-01-06').length,0);assert.equal(H.plan(vti,'2025-01-04','2025-01-05').length,0);assert.throws(()=>H.plan(vti,'2025-02-30','2025-03-02'));
const job=H.plan(vti,vti.from,vti.to)[0],body={meta:{symbol:'VTI',currency:'USD',interval:'1day'},values:[{datetime:'2025-01-03',close:'102'},{datetime:'2025-01-06',close:'999'},{datetime:'2025-01-04',close:'103'},{datetime:'2025-01-07',close:'0'},{datetime:'2025-01-08',close:'104'},{datetime:'2025-01-11',close:'200'}]};
const rows=H.parse(job,body);assert.deepEqual(rows.map(x=>x.date),['2025-01-03','2025-01-06','2025-01-08']);assert.throws(()=>H.parse(job,{...body,meta:{...body.meta,currency:'EUR'}}));assert.throws(()=>H.parse(job,{...body,meta:{...body.meta,symbol:'SPY'}}));assert.throws(()=>H.parse(job,{status:'error',code:429}),/rate limit/);
const out=H.prepare(s,[...rows,...rows,{...rows[0],date:'2025-01-15'},{...rows[0],date:today}],today);assert.equal(out.count,2);assert.equal(JSON.stringify(s),before);assert.deepEqual(out.next.transactions.slice(0,s.transactions.length),s.transactions);assert.equal(H.prepare(out.next,rows,today).count,0);assert.equal(H.prepare(s,[{...rows[0],source:'unknown'}],today).count,0);assert.throws(()=>H.prepare(s,[rows[0],{...rows[0],price:123}],today),/Conflicting/);
T.validate(out.next);const initial=T.ledger(s,today),after=T.ledger(out.next,today);assert.deepEqual(after.cash,initial.cash);assert.deepEqual(after.realizedByAccount,initial.realizedByAccount);assert.deepEqual(after.holdings.map(h=>[h.symbol,h.shares,h.basis]),initial.holdings.map(h=>[h.symbol,h.shares,h.basis]));assert.equal(T.ledger(out.next,'2025-01-03').holdings.find(h=>h.symbol==='VTI').price,102);assert.equal(T.ledger(out.next,'2025-01-06').holdings.find(h=>h.symbol==='VTI').price,101);assert.equal(T.ledger(out.next,today).holdings.find(h=>h.symbol==='VTI').price,110);
assert.equal(H.parse({symbol:'BTC',kind:'crypto',from:'2025-01-01',to:'2025-01-02'},[[Date.parse('2025-01-02')/1000,1,3,2,2.5,10],[Date.parse('2025-01-03')/1000,1,3,2,2.5,10]])[0].price,2.5);
(async()=>{let seen;const result=await H.fetchWindow(job,'synthetic-key',async(url,opts)=>{seen=new URL(url);assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');return {ok:true,json:async()=>body};});assert.equal(seen.origin,'https://api.twelvedata.com');assert.equal(seen.searchParams.get('adjust'),'none');assert.equal(seen.searchParams.get('country'),'United States');assert.equal(seen.searchParams.get('apikey'),'synthetic-key');assert.deepEqual(result,rows);
await assert.rejects(()=>H.fetchWindow(job,'synthetic-key',async()=>({ok:false,status:429})),/rate limit/);
const cj={symbol:'BTC',kind:'crypto',from:'2025-01-01',to:'2025-01-02'};await H.fetchWindow(cj,'',async(url)=>{const u=new URL(url);assert.equal(u.origin,'https://api.exchange.coinbase.com');assert.equal(u.pathname,'/products/BTC-USD/candles');assert.equal(u.searchParams.get('end'),'2025-01-03T00:00:00Z');assert.equal(u.searchParams.get('granularity'),'86400');assert.equal(u.searchParams.has('apikey'),false);return {ok:true,json:async()=>[]};});console.log('PASS V16 historical ranges, sold assets, validation, crypto pagination, provider request shape, no overwrites, cash and holdings invariant, historical ledger valuation and safe retries');})().catch(e=>{console.error(e);process.exitCode=1;});


{const ant=structuredClone(s);ant.transactions.push(t('ant-stock','2026-11-10','buy','a','ANT',1,83));const end='2026-12-17';const q=T.quoteTargets(ant,end).find(x=>x.symbol==='ANT');assert.equal(q.kind,'stock');const ht=H.targets(ant,end).find(x=>x.symbol==='ANT');assert.equal(ht.kind,'stock');assert.equal(ht.from,'2026-11-19');assert.equal(H.plan(ht,'2026-11-10','2026-11-20')[0].from,'2026-11-19');const observation={symbol:'ANT',kind:'stock',source:'Twelve Data unadjusted daily close',price:100};assert.equal(H.prepare(ant,[{...observation,date:'2026-11-18'},{...observation,date:'2026-11-19'}],end).count,1);const crypto=structuredClone(s);crypto.transactions.push(t('ant-crypto','2026-11-19','buy','b','ANT',1,1));assert.equal(T.quoteTargets(crypto,end).find(x=>x.symbol==='ANT').kind,'manual');assert.equal(H.targets(crypto,end).find(x=>x.symbol==='ANT').kind,'manual');ant.transactions.push(t('ant-crypto','2026-11-19','buy','b','ANT',1,1));assert.equal(T.quoteTargets(ant,end).find(x=>x.symbol==='ANT').kind,'manual');assert.equal(H.targets(ant,end).find(x=>x.symbol==='ANT').kind,'manual');console.log('PASS V16.1 ANT listed stock only, no pre-IPO automatic prices or ticker confusion');}

// V66.2 provider fallback and automatic fill use only generated responses.
(async()=>{
 const target={symbol:'FUNDX',kind:'stock',account:'a'},calls=[];
 const day=H.shift(new Date().toISOString().slice(0,10),-2);
 const closeDay=[day,H.shift(day,-1),H.shift(day,-2)].find(d=>![0,6].includes(new Date(d).getUTCDay()));
 const request=async url=>{
  const u=new URL(url);calls.push(u.hostname);
  if(u.hostname==='finnhub.io'){
   assert.equal(u.searchParams.get('token'),'primary');
   return {ok:false,status:403};
  }
  assert.equal(u.hostname,'api.twelvedata.com');assert.equal(u.searchParams.get('apikey'),'backup');
  assert.equal(u.searchParams.get('symbol'),target.symbol);
  return {ok:true,json:async()=>({meta:{symbol:target.symbol,currency:'USD',interval:'1day'},
   values:[{datetime:closeDay,close:'54.56'},{datetime:H.shift(closeDay,-1),close:'53'}]})};
 };
 const q=await T.fetchQuote(target,'primary','backup',request);
 assert.deepEqual(calls,['finnhub.io','api.twelvedata.com']);
 assert.equal(q.observed,closeDay);assert.equal(q.value,54.56);
 const end=H.shift(closeDay,1),book={...s,transactions:[t('fund',closeDay,'buy','a',target.symbol,1,52)]};
 const saved=T.applyQuoteRows(book,[q],end);assert.equal(saved.count,1);
 assert.equal(saved.next.transactions.at(-1).date,closeDay);
 assert.equal(T.applyQuoteRows(saved.next,[q],end).count,0);
 assert.equal(T.axis34QuoteOutcomes(saved.next,saved.next,[q],end)[0].outcome,'Already recorded');
 assert.equal(T.applyQuoteRows({...book,transactions:[...book.transactions,t('manual',closeDay,'price','a',target.symbol,0,51)]},[q],end).count,0);
 let hits=0;
 const ok=await T.fetchQuote(target,'primary','backup',async()=>{hits++;return {ok:true,json:async()=>({c:56,t:Math.floor(Date.now()/1000)})};});
 assert.equal(ok.value,56);assert.equal(hits,1);
 assert.equal((await T.fetchQuote(target,'primary','',request)).reason,'Provider access denied');
 assert.equal(calls.length,3);
 const early=await H.lastClose('VTI','backup',async url=>{
  assert.equal(new URL(url).searchParams.get('end_date'),'2025-01-23');
  return {ok:true,json:async()=>({meta:body.meta,values:[{datetime:'2025-01-24',close:99},{datetime:'2025-01-23',close:98}]})};
 },null,Date.parse('2025-01-24T15:00:00Z'));
 assert.equal(early.date,'2025-01-23');
 const jobs=H.dailyPlan(s,today,true);
 assert(jobs.some(j=>j.symbol==='XYZ'));assert(jobs.every(j=>j.to<today&&j.symbol!=='SIRLOINUSDC'));
 assert(H.dailyPlan(s,today,false).every(j=>j.kind==='crypto'));
 assert.equal(H.dailyPlan(s,today,true,jobs.map(j=>j.id)).length,0);
 const closed={...s,transactions:s.transactions.filter(t=>t.symbol==='XYZ')};
 const app=Object.create(window.FolioApp.prototype),prefs={historyKey:'synthetic'},oldFetch=global.fetch;
 app.alive=true;app.autoPrices=true;app.state={data:closed};app.setState=patch=>Object.assign(app.state,patch);
 window.FolioVault.marketPrefs=()=>({...prefs});
 global.document={hidden:false};Object.defineProperty(global,'navigator',{value:{onLine:true},configurable:true});
 let fetched=0,writes=0;
 app.save=async(data,options)=>{writes++;app.state.data=data;prefs.fill66=options.priceFill66;};
 try{
  global.fetch=async()=>{fetched++;return {ok:true,json:async()=>({meta:{...body.meta,symbol:'XYZ'},values:[{datetime:'2025-01-02',close:'11'}]})};};
  app.state.modal={};await app.fillPrices66();assert.equal(fetched,0);
  app.state.modal=null;await app.fillPrices66();await app.fillPrices66();
  assert.equal(writes,1);assert.equal(fetched,1);assert.equal(prefs.fill66.count,1);assert(prefs.fill66.complete);
  assert.equal(app.state.data.transactions.at(-1).price,11);
 }finally{global.fetch=oldFetch;}
 console.log('PASS V66.2 Finnhub fallback, exchange dates, manual prices and one daily fill including closed positions');
})().catch(e=>{console.error(e);process.exitCode=1;});
