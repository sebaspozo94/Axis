/* AXIS V1.5 — deterministic, read-only review helpers. */
(function(root){'use strict';
const DAY=86400000,days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/DAY),shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*DAY).toISOString().slice(0,10),valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' '),cents=n=>Math.round(n*100);
function calendar(month){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)||month<'1900-01'||month>'2200-12')throw Error('Invalid calendar month.');
 const first=month+'-01',d=new Date(first+'T00:00:00Z'),offset=d.getUTCDay();d.setUTCMonth(d.getUTCMonth()+1);const last=shift(d.toISOString().slice(0,10),-1),count=+last.slice(-2),cells=Array.from({length:Math.ceil((offset+count)/7)*7},(_,i)=>{const date=shift(first,i-offset);return {date,inMonth:date.slice(0,7)===month};});return {first,last,cells};}
function classify(rows,min=3){const groups=new Map(),key=r=>JSON.stringify([r.account,r.kind,norm(r.name)]);
 for(const r of rows)if(r.trusted&&norm(r.name)){const k=key(r);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
 return rows.filter(r=>r.review&&norm(r.name)).flatMap(r=>{const candidates=(groups.get(key(r))||[]).filter(x=>x.id!==r.id&&x.date<r.date),unique=new Set(candidates.map(x=>JSON.stringify(x.classification)));return candidates.length>=min&&unique.size===1?[{id:r.id,classification:candidates[0].classification,count:candidates.length}]:[];});}
function duplicates(rows){const groups=new Map();for(const r of rows){if(!norm(r.name)||!Number.isFinite(r.amount))continue;const k=JSON.stringify([r.account,r.to||'',r.kind,r.date,r.received||'',cents(r.amount),norm(r.name)]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
 return [...groups.values()].filter(g=>g.length>1).sort((a,b)=>b[0].date.localeCompare(a[0].date));}
function csv(text){if(typeof text!=='string'||text.length>2000000)throw Error('Statement file exceeds 2 MB.');let rows=[],row=[],v='',q=false,closed=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){v+='"';i++;}else{q=false;closed=true;}}else v+=c;continue;}if(c==='"'&&!v&&!closed){q=true;continue;}if(c===','||c==='\n'||c==='\r'){row.push(v);v='';closed=false;if(c!==','){if(c==='\r'&&text[i+1]==='\n')i++;rows.push(row);row=[];}continue;}if(closed||c==='"')throw Error('Invalid CSV quoting.');v+=c;}if(q)throw Error('Unclosed CSV quote.');if(v||row.length||closed){row.push(v);rows.push(row);}return rows.filter(r=>r.some(x=>x.trim()));}
function parseStatement(text,asOf){const rows=csv(text.replace(/^\uFEFF/,'')),header=rows.shift()?.map(norm)||[],date=header.indexOf('date'),desc=header.indexOf('description'),amt=header.indexOf('amount');if([date,desc,amt].some(i=>i<0)||new Set(header).size!==header.length)throw Error('CSV requires date, description, amount columns.');if(!rows.length||rows.length>5000)throw Error('Use 1–5,000 statement rows.');
 return rows.map((r,i)=>{const d=r[date]?.trim(),n=r[amt]?.trim();if(r.length!==header.length||!valid(d)||d>asOf||!/^[-+]?\d+(?:\.\d{1,2})?$/.test(n||'')||!Number.isFinite(+n)||+n===0||Math.abs(+n)>1e10)throw Error('Invalid statement row '+(i+2)+': use ISO date and signed USD amount.');return {id:String(i+1),date:d,name:r[desc].trim().slice(0,500),amount:+n};});}
// Compare signed cents and posting days. A repeated amount can never claim a
// ledger entry twice, even when one of the descriptions is a closer match.
const merchant=s=>norm(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function match(statement,ledger,tolerance=3){
 const buckets=new Map(),reverse=new Map(),exactClaims=new Map();
 for(const t of ledger){
  const k=cents(t.amount);
  if(!buckets.has(k))buckets.set(k,[]);
  buckets.get(k).push(t);
 }
 const dates=new Map();
 const day=d=>{if(!dates.has(d))dates.set(d,Date.parse(d)/DAY);return dates.get(d)};
 const rows=statement.map(row=>{
  const d=day(row.date),matches=[];
  for(const t of buckets.get(cents(row.amount))||[]){
   if(!(Math.abs(d-day(t.date))<=tolerance))continue;
   matches.push(t);
   reverse.set(t.id,(reverse.get(t.id)||0)+1);
  }
  const name=merchant(row.name);
  const exact=matches.filter(t=>name.length>=3&&row.date===t.date&&merchant(t.matchName||t.name)===name);
  for(const t of exact)exactClaims.set(t.id,(exactClaims.get(t.id)||0)+1);
  return {row,matches,exactId:exact.length===1?exact[0].id:null};
 });
 let first='',last='';
 for(const x of rows){
  const {row,matches}=x;
  if(!first||row.date<first)first=row.date;
  if(!last||row.date>last)last=row.date;
  const unique=matches.length===1&&reverse.get(matches[0].id)===1;
  x.status=unique?'candidate':matches.length?'ambiguous':'unmatched';
  const name=merchant(row.name);
  const same=t=>name.length>=3&&merchant(t.matchName||t.name)===name;
  // A mutual exact description can guide review but must never clear a conflict.
  if(x.exactId!==null&&exactClaims.get(x.exactId)!==1)x.exactId=null;
  x.exact=unique&&x.exactId!==null;
  if(matches.length>1){
   const score=t=>(same(t)?10:0)-Math.abs(day(row.date)-day(t.date));
   matches.sort((a,b)=>score(b)-score(a));
  }
 }
 return {rows,first,last,unmatchedLedger:ledger.filter(t=>t.date>=first&&t.date<=last&&!reverse.has(t.id))};
}
function priceChanges(rows,asOf){const groups=new Map();for(const r of rows){if(r.kind!=='expense'||!norm(r.name)||r.date<shift(asOf,-183)||r.date>asOf)continue;const k=JSON.stringify([r.account,norm(r.name)]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
 return [...groups.values()].flatMap(g=>{g.sort((a,b)=>a.date.localeCompare(b.date));const recent=g.slice(-3);if(recent.length<3||new Set(recent.map(r=>r.date.slice(0,7))).size!==3)return [];const gaps=recent.slice(1).map((r,i)=>days(recent[i].date,r.date)),[a,b,c]=recent;if(gaps.some(n=>n<24||n>38)||days(c.date,asOf)>50||Math.abs(a.amount-b.amount)>Math.max(1,a.amount*.05))return [];const prior=(a.amount+b.amount)/2;return c.amount-prior>=Math.max(1,prior*.05)?[{name:c.name,account:c.account,date:c.date,prior,amount:c.amount}]:[];});}
const api={calendar,classify,duplicates,parseStatement,match,priceChanges,norm};if(typeof module==='object'&&module.exports)module.exports=api;else root.AxisAutomation=api;
})(typeof window==='object'?window:globalThis);
