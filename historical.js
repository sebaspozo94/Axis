/* AXIS market observations. Only provider-specific symbols, dates and keys leave the device. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AxisHistorical=api;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const DAY=86400000,stockTypes=new Set(['Brokerage','401(k)','IRA','Roth IRA','HSA']),symbolOK=s=>typeof s==='string'&&/^[A-Z][A-Z0-9.-]{0,14}$/.test(s);
const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+DAY*n).toISOString().slice(0,10);
const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/DAY);
const rowKey=(symbol,date)=>symbol+'|'+date;
const marketDay=(kind,d)=>kind==='crypto'||![0,6].includes(new Date(d+'T00:00:00Z').getUTCDay());
function targets(s,today){
 if(!dateOK(today))throw Error('Invalid current date');
 const until=shift(today,-1),accounts=new Map(s.accounts.map(a=>[a.id,a])),groups=new Map(),prices=new Map();
 for(const t of s.transactions){
  if(t.type==='price'&&dateOK(t.date)&&t.price>0){let q=prices.get(t.symbol);if(!q)prices.set(t.symbol,q=new Set());q.add(t.date);}
  if(!['buy','sell','asset_transfer'].includes(t.type)||!symbolOK(t.symbol)||!dateOK(t.date)||t.date>today||t.symbol==='SIRLOINUSDC'||t.symbol===t.product40)continue;
  const a=accounts.get(t.account),b=accounts.get(t.to);if(!a)continue;
  let g=groups.get(t.symbol);if(!g)groups.set(t.symbol,g={symbol:t.symbol,kinds:new Set(),trades:[],accounts:new Set()});
  for(const x of [a,b].filter(Boolean)){g.accounts.add(x.id);g.kinds.add(x.type==='Crypto'?'crypto':stockTypes.has(x.type)?'stock':'manual');}
  if(t.type==='buy'||t.type==='sell')g.trades.push(t);
 }
 const result=[];
 for(const g of groups.values()){
  if(!g.trades.length)continue;
  const byDate=new Map();for(const t of g.trades){const q=byDate.get(t.date)||{delta:0,buy:false};q.delta+=(t.type==='buy'?1:-1)*t.units;q.buy||=t.type==='buy';byDate.set(t.date,q);}
  let units=0,start='',periods=[];
  for(const [d,v] of [...byDate].sort((a,b)=>a[0].localeCompare(b[0]))){if(!start&&v.buy)start=d;units+=v.delta;if(start&&units<=1e-12){periods.push({from:start,to:d<until?d:until});start='';units=0;}}
  if(start)periods.push({from:start,to:until});
  if(g.symbol==='ANT'&&g.kinds.size===1&&g.kinds.has('stock'))periods=periods.map(p=>({...p,from:p.from<'2026-11-19'?'2026-11-19':p.from}));
  periods=periods.filter(p=>p.from<=p.to);if(!periods.length)continue;
  const kind=g.kinds.size!==1||g.symbol==='ANT'&&!g.kinds.has('stock')?'manual':[...g.kinds][0],account=[...g.accounts].sort()[0],existing=prices.get(g.symbol)||new Set();
  const saved=[...existing].filter(d=>periods.some(p=>p.from<=d&&d<=p.to)).length;
  result.push({symbol:g.symbol,kind,account,periods,from:periods[0].from,to:periods.at(-1).to,saved,existing});
 }
 return result.sort((a,b)=>a.symbol.localeCompare(b.symbol));
}
function plan(target,from,to){
 if(!target||!['stock','crypto'].includes(target.kind))throw Error('Manual historical prices required for this asset.');
 if(!dateOK(from)||!dateOK(to)||from>to||days(from,to)>3650)throw Error('Select a valid range of up to 10 years.');
 const windows=missingWindows(target,from,to,target.kind==='crypto'?280:3651);
 if(windows.length>14)throw Error('Use a shorter date range (maximum 14 requests).');
 return windows;
}
function missingWindows(target,from,to,limit,daily=false){
 const windows=[];
 for(const p of target.periods){
  let a=p.from>from?p.from:from,b=p.to<to?p.to:to;
  for(let cursor=a;cursor<=b;cursor=shift(cursor,limit)){
   const end=shift(cursor,limit-1)<b?shift(cursor,limit-1):b;let first='',last='';
   for(let d=cursor;d<=end;d=shift(d,1))if(marketDay(target.kind,d)&&!target.existing.has(d)){first||=d;last=d;}
   if(first)windows.push({symbol:target.symbol,kind:target.kind,from:first,to:last,
    ...(daily&&{id:[target.kind,target.symbol,cursor,end].join('|')})});
  }
 }
 return windows;
}
// A daily sweep can span several short sessions. Keep completed windows (including
// exchange holidays) separate from saved observations, and favour recent gaps.
function dailyPlan(s,today,withStocks,completed=[]){
 const done=new Set(completed),jobs=[];
 for(const t of targets(s,today)){
  if(t.kind!=='crypto'&&!(withStocks&&t.kind==='stock'))continue;
  for(const job of missingWindows(t,t.from,t.to,t.kind==='crypto'?280:365,true)){
   if(!done.has(job.id))jobs.push(job);
  }
 }
 return jobs.sort((a,b)=>b.to.localeCompare(a.to)||a.symbol.localeCompare(b.symbol));
}
// Map daily bars to their exchange date. A partial US session is not a closing price.
const nyClock=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
async function lastClose(symbol,key,request,signal,now=Date.now()){
 const parts=Object.fromEntries(nyClock.formatToParts(now).map(x=>[x.type,x.value]));
 const date=[parts.year,parts.month,parts.day].join('-'),to=+parts.hour<16?shift(date,-1):date;
 const rows=await fetchWindow({symbol,kind:'stock',from:shift(date,-7),to},key,request,signal);
 if(!rows.length)throw Error('No recent closing price');
 return rows.at(-1);
}
const sourceFor=k=>k==='stock'?'Twelve Data unadjusted daily close':'Coinbase Exchange UTC daily close';
function parse(job,body){
 const {kind,symbol,from,to}=job,rows=new Map();
 function add(date,value){const price=typeof value==='number'||typeof value==='string'&&value.trim()?Number(value):NaN;if(!dateOK(date)||date<from||date>to||!marketDay(kind,date)||!Number.isFinite(price)||price<=0)return;const old=rows.get(date);if(old!==undefined&&old!==price)throw Error('Provider returned conflicting closes for one date.');rows.set(date,price);}
 if(kind==='stock'){
  if(body?.status==='error'||!Array.isArray(body?.values))throw Error(body?.code===429?'Provider rate limit reached':body?.code===401||body?.code===403?'Provider access denied':'Historical data unavailable for this symbol or plan');
  const m=body.meta;if(!m||String(m.symbol).toUpperCase()!==symbol||m.currency!=='USD'||m.interval!=='1day')throw Error('Provider symbol, currency or interval mismatch.');
  for(const r of body.values)add(r.datetime,r.close);
 }else{
  if(!Array.isArray(body))throw Error('Historical USD pair unavailable.');
  for(const r of body){if(!Array.isArray(r)||r.length<5||!Number.isFinite(r[0])||r[0]%86400!==0||!Number.isFinite(r[0]*1000)||Math.abs(r[0]*1000)>8640000000000000)continue;add(new Date(r[0]*1000).toISOString().slice(0,10),r[4]);}
 }
 return [...rows].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,price])=>({symbol,kind,date,price,source:sourceFor(kind)}));
}
async function fetchWindow(job,key,request=globalThis.fetch,signal){
 if(!symbolOK(job.symbol)||!dateOK(job.from)||!dateOK(job.to)||job.from>job.to||!['stock','crypto'].includes(job.kind))throw Error('Invalid historical request.');
 if(job.kind==='stock'&&!key)throw Error('Set up a Twelve Data API key first.');
 if(days(job.from,job.to)>(job.kind==='crypto'?279:3650))throw Error('Historical request is too large.');
 const controller=new AbortController(),cancel=()=>controller.abort(),timer=setTimeout(cancel,15000);
 if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
 try{
  const url=job.kind==='stock'?new URL('https://api.twelvedata.com/time_series'):new URL('https://api.exchange.coinbase.com/products/'+encodeURIComponent(job.symbol)+'-USD/candles');
  const params=job.kind==='stock'?{symbol:job.symbol,country:'United States',interval:'1day',start_date:job.from,end_date:job.to,adjust:'none',outputsize:'5000',apikey:key}:{start:job.from+'T00:00:00Z',end:shift(job.to,1)+'T00:00:00Z',granularity:'86400'};
  for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
  let response;try{response=await request(url.toString(),{signal:controller.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});}catch(e){throw Error(controller.signal.aborted?'Request cancelled or timed out':'Network or browser access error');}
  if(!response.ok)throw Error(response.status===429?'Provider rate limit reached':response.status===401||response.status===403?'Provider access denied':'Provider historical prices unavailable');
  let body;try{body=await response.json();}catch{throw Error('Invalid historical provider response');}
  return parse(job,body);
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
}
function prepare(s,rows,today){
 const targetMap=new Map(targets(s,today).map(t=>[t.symbol,t])),existing=new Set(s.transactions.filter(t=>t.type==='price').map(t=>rowKey(t.symbol,t.date))),ids=new Set(s.transactions.map(t=>t.id)),added=new Map();
 for(const r of rows){
  const t=targetMap.get(r.symbol),key=rowKey(r.symbol,r.date),id='daily-quote-v1:'+r.date+':'+r.symbol;
  if(!t||t.kind!==r.kind||!['stock','crypto'].includes(t.kind)||r.source!==sourceFor(t.kind)||!dateOK(r.date)||r.date>=today||!marketDay(t.kind,r.date)||!t.periods.some(p=>p.from<=r.date&&r.date<=p.to)||!Number.isFinite(r.price)||r.price<=0||existing.has(key)||ids.has(id))continue;
  const record={id,date:r.date,type:'price',account:t.account,symbol:r.symbol,units:0,price:r.price,fee:0,amount:0,category:'Update market price',note:r.source+' | Historical close | Daily snapshot'};
  if(added.has(key)&&added.get(key).price!==r.price)throw Error('Conflicting historical prices. Nothing saved.');
  added.set(key,record);
 }
 const records=[...added.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.symbol.localeCompare(b.symbol));
 if(records.length>3651)throw Error('Too many observations. Use a shorter date range.');
 return {records,next:records.length?{...s,transactions:[...s.transactions,...records]}:s,count:records.length};
}
return {targets,plan,dailyPlan,lastClose,parse,fetchWindow,prepare,shift,dateOK};
});
