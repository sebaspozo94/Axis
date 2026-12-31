/* AXIS V1.3: pure cash-flow-adjusted investment reporting. No storage or network. */
(function(root){'use strict';
const DAY=86400000,days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/DAY),shift=(d,n)=>new Date(Date.parse(d)+n*DAY).toISOString().slice(0,10),money=v=>Math.round((v+Number.EPSILON)*100)/100;
function boundaries(from,to){if(from>to)throw Error('Invalid investment period.');const result=[shift(from,-1)];let d=new Date(from.slice(0,7)+'-01T00:00:00Z');while(result.at(-1)<to){if(result.length>1201)throw Error('Period exceeds 100 years.');d.setUTCMonth(d.getUTCMonth()+1);const end=shift(d.toISOString().slice(0,10),-1);result.push(end<to?end:to);}return result;}
function aggregate(flows){const map=new Map();for(const f of flows)map.set(f.date,(map.get(f.date)||0)+f.amount);return [...map].map(([date,amount])=>({date,amount:money(amount)})).filter(x=>Math.abs(x.amount)>=.005).sort((a,b)=>a.date.localeCompare(b.date));}
// One sign change is required to avoid ambiguous IRRs. Solve in log(1+r).
function xirr(flows){const a=aggregate(flows);if(a.length<2||a[0].date===a.at(-1).date||a[0].amount>=0||a.at(-1).amount<=0)return null;let changes=0;for(let i=1;i<a.length;i++)if(Math.sign(a[i].amount)!==Math.sign(a[i-1].amount))changes++;if(changes!==1)return null;
 const first=a[0].date,npv=x=>a.reduce((n,f)=>n+f.amount*Math.exp(-x*days(first,f.date)/365),0);
 let lo=-20,hi=20,fl=npv(lo),fh=npv(hi);if(!Number.isFinite(fl)||!Number.isFinite(fh)||Math.sign(fl)===Math.sign(fh))return null;
 for(let i=0;i<100;i++){const m=(lo+hi)/2,f=npv(m);if(f===0){lo=hi=m;break;}if(Math.sign(f)===Math.sign(fl)){lo=m;fl=f;}else hi=m;}
 const r=Math.expm1((lo+hi)/2);return Number.isFinite(r)?r:null;
}
function analyse(snapshots,flows,{invalid=false,chartOnly=false}={}){
 if(snapshots.length<2)throw Error('No valuation period.');
 const start=snapshots[0],end=snapshots.at(-1),all=flows.filter(f=>f.date>start.date&&f.date<=end.date),net=money(all.reduce((n,f)=>n+f.amount,0)),contributions=money(all.filter(f=>f.amount>0).reduce((n,f)=>n+f.amount,0)),withdrawals=money(-all.filter(f=>f.amount<0).reduce((n,f)=>n+f.amount,0)),profit=money(end.value-start.value-net);
 const daily=aggregate(all),periods=[],series=[{date:start.date,return:0}],duration=days(start.date,end.date);
 let factor=1,valid=!invalid,used=0;
 // Exclude empty days before initial funding and after a full exit.
 // Treat boundary deposits and withdrawals as opening and closing flows.
 const firstFlow=daily[0],lastFlow=daily.at(-1);
 const fundedFrom=start.value===0&&firstFlow?.amount>0?firstFlow.date:start.date;
 const fundedTo=end.value===0&&lastFlow?.amount<0?lastFlow.date:end.date;
 const fundedDays=Math.max(0,days(fundedFrom,fundedTo));
 let cursor=0;
 for(let i=1;i<snapshots.length;i++){
  const a=snapshots[i-1],b=snapshots[i],inside=[];
  while(cursor<daily.length&&daily[cursor].date<=b.date)inside.push(daily[cursor++]);
  const from=a.date<fundedFrom?fundedFrom:a.date,to=b.date>fundedTo?fundedTo:b.date;
  const length=days(from,to),flow=inside.reduce((n,f)=>n+f.amount,0);
  const weighted=length>0?inside.reduce((n,f)=>{
   const weight=f.date===fundedFrom?1:f.date===fundedTo&&end.value===0?0:(days(f.date,to)+.5)/length;
   return n+f.amount*weight;
  },0):0;
  const denom=a.value+weighted,gain=money(b.value-a.value-flow);
  let r=null;
  if(Math.abs(a.value)<.005&&Math.abs(b.value)<.005&&!inside.length){/* inactive segment */}
  else if(length<=0&&gain===0){/* funding only, no elapsed exposure */}
  else if(length<=0||a.value<-.005||b.value<-.005||denom<=.005){valid=false;}
  else{r=gain/denom;if(!Number.isFinite(r)||r<=-1){valid=false;r=null;}else{factor*=1+r;used++;}}
  periods.push({from:shift(a.date,1),to:b.date,opening:a.value,closing:b.value,flow:money(flow),gain,capital:denom,return:r});series.push({date:b.date,return:valid&&used?factor-1:valid?0:null});
 }
 const twr=valid&&used&&Number.isFinite(factor)?factor-1:null,irr=chartOnly||invalid||start.value<0||end.value<0?null:xirr([{date:start.date,amount:-start.value},...daily.map(f=>({date:f.date,amount:-f.amount})),{date:end.date,amount:end.value}]),periodMWR=irr===null?null:Math.expm1(Math.log1p(irr)*fundedDays/365),annualTWR=twr===null||fundedDays<365?null:Math.expm1(Math.log1p(twr)*365/fundedDays);
 return {start:start.value,end:end.value,net,contributions,withdrawals,profit,duration,fundedDays,fundedFrom,fundedTo,twr,irr,periodMWR:Number.isFinite(periodMWR)?periodMWR:null,annualTWR:Number.isFinite(annualTWR)?annualTWR:null,periods,series};
}
function benchmark(quotes,symbol,dates,maxAge=7){const list=quotes.filter(q=>q.symbol===symbol&&q.price>0).slice().sort((a,b)=>a.date.localeCompare(b.date));let i=0,last=null,base=null;const points=dates.map((date,j)=>{while(i<list.length&&list[i].date<=date)last=list[i++];const age=last?days(last.observed||last.date,date):null,valid=last&&age>=0&&age<=maxAge;if(j===0&&valid)base=last.price;return {date,observed:last?.observed||last?.date||null,return:valid&&base!==null?last.price/base-1:null};});return {points,return:points.at(-1)?.return??null};}
function allocation(holdings,cash){const map=new Map();for(const h of holdings)if(h.value>0)map.set(h.symbol,(map.get(h.symbol)||0)+h.value);if(cash>0)map.set('Cash',cash);const total=money([...map.values()].reduce((n,v)=>n+v,0));return {total,rows:[...map].map(([symbol,v])=>({symbol,value:money(v),weight:total?100*v/total:0})).sort((a,b)=>b.value-a.value)};}
function returnBridge(profit,opening,closing,income,fees){const realized=money(closing.realized-opening.realized),unrealized=money(closing.unrealized-opening.unrealized),other=money(profit-realized-unrealized-income+fees);return {realized,unrealized,income:money(income),fees:money(fees),other,check:money(profit-realized-unrealized-income+fees-other)};}
// Use the same linked subperiods as analyse. Removing distributions changes
// only the numerator of each period, so both curves use identical capital.
function returnPath(snapshots,flows,distributions,samples){
 const points=[],income=aggregate(distributions),cash=aggregate(flows);
 const staking=aggregate(distributions.filter(p=>p.kind==='staking'));
 let net=0,paid=0,staked=0,f=0,d=0,b=0,k=0;
 const prefix=[];
 for(const sample of samples){
  while(f<cash.length&&cash[f].date<=sample.date)net+=cash[f++].amount;
  while(d<income.length&&income[d].date<=sample.date)paid+=income[d++].amount;
  while(k<staking.length&&staking[k].date<=sample.date)staked+=staking[k++].amount;
  while(b<snapshots.length&&snapshots[b].date<sample.date)prefix.push(snapshots[b++]);
  const gain=money(sample.value-snapshots[0].value-net);
  let rate=0,withoutRate=0;
  if(prefix.length){
   const report=analyse([...prefix,sample],cash,{chartOnly:true});
   rate=report.twr;
   if(rate===null){withoutRate=null;}
   else{
    let factor=1,i=0;
    for(const p of report.periods){
     let excluded=0;
     while(i<income.length&&income[i].date<=p.to)excluded+=income[i++].amount;
     if(p.return===null){if(excluded)factor=NaN;continue}
     factor*=1+(p.gain-money(excluded))/p.capital;
    }
    withoutRate=Number.isFinite(factor)?factor-1:null;
   }
  }
  points.push({date:sample.date,gain,without:money(gain-paid),dividends:money(paid-staked),staking:money(staked),rate,withoutRate});
 }
 return points;
}
// Peak-to-trough loss on sampled flow-adjusted wealth. Monthly volatility
// uses complete funded calendar months only, with no annualization.
function riskStats(points,report){
 let peak=1,drawdown=null,count=0;
 for(const p of points){
  if(!Number.isFinite(p.rate))continue;
  const value=1+p.rate;
  peak=Math.max(peak,value);
  drawdown=Math.min(drawdown??0,value/peak-1);count++;
 }
 const months=report.periods.filter(p=>Number.isFinite(p.return)&&p.from.endsWith('-01')&&
  shift(p.to,1).endsWith('-01')&&p.from>=report.fundedFrom&&p.to<=report.fundedTo).map(p=>p.return);
 const n=months.length,mean=n?months.reduce((a,v)=>a+v,0)/n:0;
 return {drawdown:count>1?drawdown:null,months:n,volatility:n<2?null:Math.sqrt(months.reduce((a,v)=>a+(v-mean)**2,0)/(n-1))};
}
const api={returnPath,riskStats,days,shift,boundaries,aggregate,xirr,analyse,benchmark,allocation,returnBridge};if(typeof module==='object'&&module.exports)module.exports=api;else root.AxisInvestment=api;
})(typeof window==='object'?window:globalThis);
