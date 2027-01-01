'use strict';
// Recurring estimates, investment outlook and read-only cash scenarios.
(function(root, factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.AxisForecasts=factory;
})(typeof window==='undefined'?globalThis:window,function({iso,dayShift,days21,money,ledger,isYield40,axis96LedgerSeries,norm20,liquidity341}){

function ended78(r,from){
 return !!(r.end&&r.end<from||r.frequency==='once'&&(r.start<from||r.skip?.includes(r.start)));
}

function preview83(s,z,base,estimates){
 // Compute an isolated scenario. Keep editable schedules and saved balances untouched.
 const C=window.AxisCashFlow,today=base.points[0].date;
 const {balances}=liquidity341(s,z,today);
 const scope=base.eligible.filter(a=>!base.account||a.id===base.account).map(a=>a.id);
 const known=s.accounts.filter(a=>!a.archived&&!a.closed).map(a=>a.id);
 const extra=estimates.flatMap((e,i)=>{
  const account=e.payout?base.eligible.find(a=>a.brokerage34===e.sourceId||a.id===e.sourceId)?.id:e.account;
  if(!account)return [];
  return [{id:'estimate-'+i,estimate:true,name:e.name,account,to:e.to||'',kind:e.payout?'income':e.kind,
   amount:e.amount,frequency:'once',start:e.date}];
 });
 const all=[...base.schedules,...extra],args=[all,balances,base.from,base.to,scope,known];
 return {...base,...C.forecast(...args),invalid:base.invalid,accountShortfalls:C.accountShortfalls(...args),estimates};
}

// Forecast suggestions remain outside the schedule store and ledger.
function expected74(candidates,payouts,p,from,to,today){
 const result=[],C=window.AxisCashFlow,eligible=new Set(p.eligible.map(a=>a.id));
 const selected=p.eligible.find(a=>a.id===p.account),cashBySource=new Map(p.eligible.filter(a=>a.brokerage34).map(a=>[a.brokerage34,a.id]));
 const end=dayShift(today,365);
 if(to<=today||from>end)return result;
 const delta=(id)=>p.account?id===p.account:eligible.has(id);
 for(const r of candidates){
  if(r.saved||(!delta(r.account)&&!(r.kind==='transfer'&&delta(r.to))))continue;
  const frequency=r.pattern||r.frequency;
  const direction=r.kind==='income'?1:r.kind==='expense'?-1:Number(delta(r.to))-Number(delta(r.account));
  const anchor=r.last||r.start;
  const months={quarterly:3,semiannual:6}[frequency];
  for(let i=r.last?1:0;i<=740;i++){
   const date=frequency==='daily'?dayShift(anchor,i):months?C.occurrence({start:anchor,frequency:'monthly'},i*months):C.occurrence({start:anchor,frequency},i);
   if(!date||date>to||date>end)break;
   if(date<from||date<=today)continue;
   result.push({...r,date,delta:money(direction*r.amount),estimate:true});
  }
 }
 for(const r of payouts){
  if(r.date<from||r.date>to||r.date<=today||r.date>end)continue;
  if(p.account&&r.sourceId!==p.account&&r.sourceId!==selected?.brokerage34)continue;
  const name=r.symbol+' · '+(r.kind==='staking'?'Staking':'Dividend');
  if(p.schedules.some(a=>a.kind==='income'&&(a.account===r.sourceId||a.account===cashBySource.get(r.sourceId))&&
    norm20(a.name).split(' ').includes(norm20(r.symbol))&&C.expand({...a,paused:false,skip:[]},r.date,r.date).length))continue;
  result.push({...r,name,delta:r.amount,estimate:true,payout:true});
 }
 return result.sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name));
}

function median70(list){
 const sorted=list.slice().sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);
 return sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
}
function cadence70(dates){
 const sample=[...new Set(dates)].sort().slice(-7);
 if(sample.length<3)return null;
 const gaps=sample.slice(1).map((d,i)=>Math.abs(days21(sample[i],d))),mid=median70(gaps);
 const choice=[[1,0,'daily'],[7,2,'weekly'],[14,2,'biweekly'],[30,5,'monthly'],[91,10,'quarterly'],[182,14,'semiannual'],[365,18,'yearly']]
  .find(([days,tolerance])=>Math.abs(days-mid)<=tolerance&&gaps.filter(g=>Math.abs(g-days)<=tolerance).length>=Math.ceil(gaps.length*.75));
 if(!choice)return null;
 const [days,tolerance,frequency]=choice,start=sample.at(-1),months={monthly:1,quarterly:3,semiannual:6,yearly:12}[frequency];
 const date=n=>months?window.AxisCashFlow.occurrence({frequency:'monthly',start},n*months):dayShift(start,n*days);
 return {days,tolerance,frequency,start,date};
}
function outlook70(s,scope,today=iso(),calendarOnly=false){
 const held=ledger(s,today).holdings.filter(h=>h.shares>0&&!isYield40(h.symbol)),groups=new Map(),upcoming=[],missed=[],comparison=[];
 const key=(id,ticker)=>JSON.stringify([id,ticker]);
 const active=new Set(held.map(h=>key(h.account,h.symbol)));
 for(const r of scope.rows){
  if(!['staking','dividend'].includes(r.kind)||!r.symbol||r.date>today||!active.has(key(r.sourceId,r.symbol)))continue;
  const k=JSON.stringify([r.sourceId,r.symbol,r.kind]);
  if(!groups.has(k))groups.set(k,new Map());
  const byDate=groups.get(k);
  byDate.set(r.date,{...r,amount:money((byDate.get(r.date)?.amount||0)+r.amount)});
 }
 let annual=0;
 for(const map of groups.values()){
  const rows=[...map.values()].sort((a,b)=>a.date.localeCompare(b.date)),latest=rows.at(-1);
  const prior=rows.slice(0,-1),before=cadence70(prior.map(x=>x.date));
  if(before)comparison.push({...latest,expectedDate:before.date(1),expected:money(median70(prior.slice(-4).map(x=>x.amount)))});
  const pattern=cadence70(rows.map(x=>x.date));
  if(!pattern)continue;
  const amount=money(median70(rows.slice(-4).map(x=>x.amount)));
  if(pattern.date(1)<dayShift(today,-Math.max(2,pattern.tolerance)))missed.push({...latest,amount,date:pattern.date(1)});
  if(pattern.date(3)<today)continue;
  for(let i=1;i<=370;i++){
   const date=pattern.date(i);
   if(date>dayShift(today,365))break;
   if(date<=today)continue;
   annual+=amount;
   if(calendarOnly||date<=dayShift(today,100))upcoming.push({...latest,date,amount});
  }
 }
 const dates=Array.from({length:90},(_,i)=>dayShift(today,i-90));
 const stake=scope.rows.filter(x=>x.kind==='staking'&&x.date>dates[0]&&x.date<=today&&x.symbol);
 const basis=new Map();
 if(!calendarOnly&&stake.length){
  const symbols=new Set(stake.map(x=>key(x.sourceId,x.symbol)));
  for(const snapshot of axis96LedgerSeries(s,dates))for(const h of snapshot.holdings){
   const k=key(h.account,h.symbol);
   if(symbols.has(k)&&h.value>0)basis.set(k,(basis.get(k)||0)+h.value);
  }
 }
 const yields=[];
 for(const [k,capitalDays] of basis){
  const rows=stake.filter(r=>key(r.sourceId,r.symbol)===k),paid=money(rows.reduce((v,t)=>v+t.amount,0));
  const rate=100*Math.expm1(365*Math.log1p(paid/capitalDays));
  yields.push({...rows[0],paid,rate:Number.isFinite(rate)?rate:null});
 }
 return {annual:money(annual),upcoming:upcoming.sort((a,b)=>a.date.localeCompare(b.date)),comparison,missed,yields};
}

function daily73(p){
 const byDay=new Map();
 for(const e of p.events){
  if(!byDay.has(e.date))byDay.set(e.date,[]);
  byDay.get(e.date).push(e);
 }
 return p.points.map(({date,value},i)=>({date,value,events:byDay.get(date)||[],opening:i===0,closing:i===p.points.length-1}));
}

return {ended78,preview83,expected74,median70,cadence70,outlook70,daily73};
});
