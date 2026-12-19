/* AXIS V1.4 — planned cash events, not ledger transactions. */
(function(root){'use strict';
const DAY=86400000, money=n=>Math.round((n+Number.EPSILON)*100)/100;
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/DAY);
const kinds=['income','expense','transfer'],frequencies=['once','weekly','biweekly','monthly','yearly'];
function validate(rows){if(rows===undefined)return; if(!Array.isArray(rows)||rows.length>500)throw Error('Invalid cash-flow schedules (maximum 500).');const ids=new Set();
 for(const r of rows){if(!r||typeof r.id!=='string'||!r.id||r.id.length>150||ids.has(r.id)||typeof r.name!=='string'||!r.name.trim()||r.name.length>100||!kinds.includes(r.kind)||!frequencies.includes(r.frequency)||!validDate(r.start)||r.start<'1900-01-01'||r.start>'2200-12-31'||!Number.isFinite(r.amount)||r.amount<=0||r.amount>1e10||money(r.amount)!==r.amount||typeof r.account!=='string'||!r.account||r.account.length>150||typeof r.paused!=='boolean'||(r.kind==='transfer'&&(typeof r.to!=='string'||!r.to||r.to===r.account||r.to.length>150))||(r.kind!=='transfer'&&r.to!==undefined)||r.end!==undefined&&(!validDate(r.end)||r.end<r.start)||r.skip!==undefined&&(!Array.isArray(r.skip)||r.skip.length>1000||r.skip.some(d=>!validDate(d))||new Set(r.skip).size!==r.skip.length))throw Error('Invalid cash-flow schedule.');ids.add(r.id);}
}
function occurrence(r,i){if(r.frequency==='once')return i===0?r.start:null;if(r.frequency==='weekly'||r.frequency==='biweekly')return shift(r.start,i*(r.frequency==='weekly'?7:14));
 const [y,m,d]=r.start.split('-').map(Number),step=r.frequency==='yearly'?12:1,month=m-1+i*step,first=new Date(Date.UTC(y,month,1)),last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
 return new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),Math.min(d,last))).toISOString().slice(0,10);
}
function expand(r,from,to){if(r.paused||from>to||to<r.start)return [];let i=0;
 if(r.frequency==='weekly'||r.frequency==='biweekly')i=Math.max(0,Math.floor(days(r.start,from)/(r.frequency==='weekly'?7:14))-1);
 else if(r.frequency==='monthly'||r.frequency==='yearly'){const month=d=>+d.slice(0,4)*12+ +d.slice(5,7);i=Math.max(0,Math.floor((month(from)-month(r.start))/(r.frequency==='yearly'?12:1))-1);}
 const out=[],skip=new Set(r.skip||[]);for(let n=0;n<1000;n++,i++){const d=occurrence(r,i);if(!d||d>to||r.end&&d>r.end)break;if(d>=from&&!skip.has(d))out.push({...r,date:d});}return out;
}
function forecast(rows,balances,from,to,scope,availableIds){
 const ids=new Set(scope),known=new Set(availableIds),invalid=rows.filter(r=>!r.paused&&(!known.has(r.account)||r.kind==='transfer'&&!known.has(r.to))&&expand(r,from,to).length>0),events=[];
 const invalidSet=new Set(invalid);for(const r of rows){if(invalidSet.has(r))continue;const a=ids.has(r.account),b=r.kind==='transfer'&&ids.has(r.to);if(!a&&!b)continue;
  for(const e of expand(r,from,to)){const amount=money(r.amount*(r.kind==='income'?(a?1:0):r.kind==='expense'?(a?-1:0):(b?1:0)-(a?1:0)));events.push({...e,delta:amount});}}
 events.sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
 const start=money(scope.reduce((n,k)=>n+(balances[k]||0),0)),byDay=new Map();for(const e of events)byDay.set(e.date,(byDay.get(e.date)||0)+e.delta);
 let value=start,low=start,lowDate=shift(from,-1),inflow=0,outflow=0;const points=[{date:shift(from,-1),value:start}],shortfalls=[];
 for(let d=from;d<=to;d=shift(d,1)){value=money(value+(byDay.get(d)||0));if(value<low){low=value;lowDate=d;}points.push({date:d,value});if(value<0)shortfalls.push(d);}
 for(const e of events){inflow+=Math.max(0,e.delta);outflow+=Math.max(0,-e.delta);}
 return {start,end:value,low,lowDate,firstShortfall:start<0?shift(from,-1):shortfalls[0]||null,inflow:money(inflow),outflow:money(outflow),events,points,invalid};
}
const median=a=>{const s=a.slice().sort((x,y)=>x-y),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;};
function candidates(observations,asOf){
 const start=shift(asOf,-183),map=new Map();
 for(const o of observations){if(o.date<start||o.date>asOf||o.amount<=0||!o.name.trim())continue;const key=JSON.stringify([o.kind,o.account,o.to||'',o.name.toLowerCase().replace(/\s+/g,' ').trim()]);if(!map.has(key))map.set(key,[]);map.get(key).push(o);}
 const out=[];for(const list of map.values()){list.sort((a,b)=>a.date.localeCompare(b.date));const dates=[...new Set(list.map(o=>o.date))];if(dates.length<3)continue;const gaps=dates.slice(1).map((d,i)=>days(dates[i],d)),g=median(gaps),frequency=g>=6&&g<=8&&gaps.every(x=>x>=5&&x<=9)?'weekly':g>=12&&g<=16&&gaps.every(x=>x>=11&&x<=17)?'biweekly':g>=26&&g<=35&&gaps.every(x=>x>=24&&x<=38)&&new Set(dates.map(d=>d.slice(0,7))).size===dates.length?'monthly':null;
  if(!frequency||days(dates.at(-1),asOf)>g*1.7)continue;const last=list.at(-1),amount=money(median(list.map(o=>o.amount))),draft={...last,amount,frequency,start:dates.at(-1),paused:false};delete draft.date;let i=1,next=occurrence(draft,i);while(next<=asOf&&i<100){next=occurrence(draft,++i);}out.push({...draft,start:next,count:dates.length,last:dates.at(-1)});}
 return out.sort((a,b)=>a.start.localeCompare(b.start)||a.name.localeCompare(b.name));
}
function accountShortfalls(rows,balances,from,to,scope,availableIds){return [...new Set(scope)].map(account=>{const p=forecast(rows,balances,from,to,[account],availableIds);return {account,firstShortfall:p.firstShortfall,low:p.low,lowDate:p.lowDate,end:p.end};}).filter(p=>p.firstShortfall).sort((a,b)=>a.firstShortfall.localeCompare(b.firstShortfall)||a.low-b.low||a.account.localeCompare(b.account));}
const api={validDate,shift,days,validate,occurrence,expand,forecast,accountShortfalls,candidates,kinds,frequencies};
if(typeof module==='object'&&module.exports)module.exports=api;else root.AxisCashFlow=api;
})(typeof window==='object'?window:globalThis);
