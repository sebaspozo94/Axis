'use strict';
// Asset returns, comparison paths and price changes.
(function(root, factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.AxisPerformance=factory;
})(typeof window==='undefined'?globalThis:window,function({money,metric18,scope29,derived341,isYield40,axis20Ordered,posKey,axis13Observation,incomeRows57,isDistribution65,axis44Income,dayShift,investmentSnapshots341}){

function axis163DailyPct(x){
 const prior=x.prior?.price;
 if(x.isCash||!Number.isFinite(x.day)||!(prior>0)||!Number.isFinite(x.price))return null;
 return 100*(x.price-prior)/prior;
}
function axis163SortAssets(cards,mode='value',direction='desc'){
 const metric=x=>!['day','percent','value'].includes(mode)?(Number.isFinite(metric18(x,mode))?metric18(x,mode):null):mode==='day'?(!x.isCash&&Number.isFinite(x.day)?x.day:null):mode==='percent'?axis163DailyPct(x):Number.isFinite(x.value)?x.value:null;
 return cards.slice().sort((a,b)=>{const x=metric(a),y=metric(b);if(x===null||y===null){if(x!==y)return x===null?1:-1;}else if(x!==y)return direction==='asc'?x-y:y-x;return a.symbol.localeCompare(b.symbol);});
}

function assetBook65(s,r){
 const ids=new Set(scope29(s,r.accounts).map(a=>a.id));
 return derived341(s,['asset-book65',[...ids].sort(),r.from,r.to,r.trading],()=>{
  const book=new Map(),quotes=new Map(),positions=new Set(),start=r.snapshots[0],end=r.snapshots.at(-1);
  function row(symbol){
   if(!book.has(symbol))book.set(symbol,{symbol,flows:[],payouts:[],missing:false,older:false,opening:0,closing:0});
   return book.get(symbol);
  }
  for(const [snap,side] of [[start,'opening'],[end,'closing']]){
   for(const h of snap.holdings)if(!isYield40(h.symbol))row(h.symbol)[side]+=h.value;
   for(const m of snap.marks||[]){
    if(!book.has(m.symbol))continue;
    const x=row(m.symbol);
    if(!m.observed)x.missing=true;
    else if(window.AxisInvestment.days(m.observed,snap.date)>7||side==='closing'&&m.observed<snap.date)x.older=true;
   }
  }
  for(const t of axis20Ordered(s)){
   if(t.date>r.to)break;
   if(!t.symbol||isYield40(t.symbol))continue;
   const inside=ids.has(t.account);
   if(['buy','sell','price'].includes(t.type)&&t.price>0)quotes.set(t.symbol,t);
   if(inside&&['buy','sell','asset_transfer'].includes(t.type))positions.add(posKey(t.account,t.symbol));
   if(t.type==='asset_transfer'&&ids.has(t.to))positions.add(posKey(t.to,t.symbol));
   if(t.date<r.from)continue;
   if((t.type==='buy'||t.type==='sell')&&inside){
    row(t.symbol).flows.push({date:t.date,amount:money((t.type==='buy'?t.amount:-t.amount)+(t.fee||0))});
   }else if(t.type==='asset_transfer'&&inside!==ids.has(t.to)){
    const x=row(t.symbol),q=quotes.get(t.symbol);
    if(!q){x.missing=true;continue}
    if(window.AxisInvestment.days(axis13Observation(q),t.date)>7)x.older=true;
    x.flows.push({date:t.date,amount:money(t.units*q.price*(inside?-1:1))});
   }
  }
  if(!r.trading)for(const p of incomeRows57(s)){
   if(!p.sym||isYield40(p.sym)||!ids.has(p.account)||p.row.date<r.from||p.row.date>r.to)continue;
   // A currency on an interest receipt is not a market position. Preserve
   // distributions after a sale and interest on a separately held security.
   if(!isDistribution65(p)&&!positions.has(posKey(p.account,p.sym)))continue;
   const x=row(p.sym);
   x.payouts.push(p);
   // Distributions exit the position. Linked reinvestment purchases enter once.
   x.flows.push({date:p.row.date,amount:-p.row.amount});
  }
  for(const x of book.values()){
   const gain=money(x.closing-x.opening-x.flows.reduce((a,f)=>a+f.amount,0));
   const q=quotes.get(x.symbol);
   x.unavailable=x.missing||(!gain&&!x.payouts.length&&!x.flows.length&&(!q||axis13Observation(q)<r.from));
   x.gain=x.unavailable?null:gain;
  }
  return book;
 });
}
function assetReport65(s,r,entry){
 const symbol=entry.symbol;
 return derived341(s,['position65',r.accounts.map(a=>a.id),symbol,r.from,r.to,r.trading],()=>{
  const snapshots=r.snapshots.map(snap=>positionSnapshot65(snap,symbol)),flows=entry.flows;
  const invalid=entry.missing||snapshots.some(p=>p.coverage.missing);
  const stats=window.AxisInvestment.analyse(snapshots,flows,{invalid});
  const unavailable=invalid||entry.unavailable;
  return {...r,...stats,invalid,flows,snapshots,symbol,payouts:entry.payouts,partial:false,earlier:false,
   gain:unavailable?null:stats.profit,rate:unavailable?null:stats.twr,
   estimated:entry.older||snapshots.some(p=>p.coverage.stale)};
 });
}
function positionSnapshot65(snap,symbol){
 const holdings=snap.holdings.filter(h=>h.symbol===symbol),marks=snap.marks.filter(m=>m.symbol===symbol);
 return {date:snap.date,value:money(holdings.reduce((v,h)=>v+h.value,0)),holdings,marks,
  coverage:{missing:marks.filter(m=>!m.observed).length,stale:marks.filter(m=>m.observed&&window.AxisInvestment.days(m.observed,snap.date)>7).length}};
}
function distributionFlows65(s,r){
 if(r.trading)return [];
 if(r.symbol)return r.payouts.filter(isDistribution65).map(p=>({date:p.row.date,amount:p.row.amount,kind:p.kind}));
 return axis44Income(s,scope29(s,r.accounts),r.from,r.to).rows.filter(isDistribution65);
}
function performancePath65(s,r){
 return derived341(s,['path65',r.accounts.map(a=>a.id),r.from,r.to,r.trading,r.symbol],()=>{
  const I=window.AxisInvestment,first=r.snapshots[0].date,days=I.days(first,r.to),n=Math.max(1,Math.min(days,180));
  const dates=Array.from({length:n+1},(_,i)=>dayShift(first,Math.round(i*days/n)));
  const raw=investmentSnapshots341(s,r.accounts,dates,true);
  const samples=r.symbol?raw.map(x=>positionSnapshot65(x,r.symbol)):raw;
  if(r.gain==null||samples.some(x=>x.coverage.missing))return [];
  return I.returnPath(r.snapshots,r.flows,distributionFlows65(s,r),samples);
 });
}
function risk65(r,points){
 if(!points.length||r.rate==null||r.invalid||r.partial)return {drawdown:null,volatility:null,months:0};
 return window.AxisInvestment.riskStats(points,r);
}

return {axis163DailyPct,axis163SortAssets,assetBook65,assetReport65,positionSnapshot65,distributionFlows65,performancePath65,risk65};
});
