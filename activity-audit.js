/* AXIS V7.8 — pure audit history and reimbursement matching. No storage or network. */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x)), norm=x=>Array.isArray(x)?x.map(norm):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>[k,norm(x[k])])):x,eq=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b)),cents=x=>Math.round(x*100),day=86400000;
const classificationKeys=['activity_type','activity_category','activity_subcategory','category','subcategory','spending_purpose','economic_type','linked_purchase_id','reimbursed_expense_subcategory','trip_label','beneficiary','frequency','project','location','life_stage','reimbursable','activity_excluded','v7_0_bookkeeping_allocation','review_note'];
function validate(rows){if(!Array.isArray(rows)||rows.length>200000)throw Error('Invalid or oversized activity audit history.');const ids=new Set();for(const r of rows){if(!r||typeof r.id!=='string'||!r.id||r.id.length>120||ids.has(r.id)||typeof r.transactionId!=='string'||!r.transactionId||r.transactionId.length>500||typeof r.at!=='string'||!Number.isFinite(Date.parse(r.at))||!['created','edited','deleted'].includes(r.kind)||!['local','import','sync-resolution'].includes(r.source))throw Error('Invalid activity audit entry.');for(const v of [r.before,r.after])if(v!==null&&(!v||typeof v!=='object'||!v.transaction||v.transaction.id!==r.transactionId||typeof v.transaction.type!=='string'||v.transaction.type==='price'||!Number.isFinite(v.transaction.amount)||v.classification!==null&&(!v.classification||typeof v.classification!=='object'||Array.isArray(v.classification))))throw Error('Invalid activity audit snapshot.');if(r.kind==='created'&&(r.before!==null||r.after===null)||r.kind==='edited'&&(r.before===null||r.after===null)||r.kind==='deleted'&&(r.before===null||r.after!==null))throw Error('Invalid activity audit action.');ids.add(r.id);}return rows;}
// Accept legacy event logs at the boundary. An unchanged activity needs no copy.
// Validate event identities before discarding superseded versions.
function union(...lists){
 const ids=new Map(),latest=new Map();
 for(const list of lists){
  validate(list??[]);
  for(const row of list??[]){
   const duplicate=ids.get(row.id);
   if(duplicate&&duplicate!==row&&!eq(duplicate,row))throw Error('Activity audit entry conflict. Review both copies.');
   ids.set(row.id,row);
   const old=latest.get(row.transactionId);
   if(!old||order(old,row)<0)latest.set(row.transactionId,row);
  }
 }
 return validate([...latest.values()].filter(r=>r.kind==='edited').sort(order));
}
function order(a,b){return Date.parse(a.at)-Date.parse(b.at)||(a.id<b.id?-1:a.id>b.id?1:0);}
function compact(data){
 if(!data)return data;
 const history=data.activityAudit;
 let next=data,edited;
 if(history!==undefined){
  validate(history);
  const live=new Set(data.transactions.filter(t=>t.type!=='price').map(t=>t.id));
  let rows=history;
  edited=new Set();
  const needsTrim=history.some((r,i)=>{
   if(r.kind!=='edited'||!live.has(r.transactionId)||i>0&&order(history[i-1],r)>0||edited.has(r.transactionId))return true;
   edited.add(r.transactionId);
   return false;
  });
  if(needsTrim){
   rows=union(history).filter(r=>live.has(r.transactionId));
   next={...data,activityAudit:rows};
   edited=new Set(rows.map(r=>r.transactionId));
  }
 }
 // Older ledgers may have only the classification history. Keep that last
 // change until the first full edit replaces it, never a parallel history.
 const m=data.classificationMetadata;
 if(m?.records){
  let records;
  for(let i=0;i<m.records.length;i++){
   const r=m.records[i],changes=r.local_classification_history;
   if(!Array.isArray(changes))continue;
   const full=edited?.has(r.transaction_id);
   if(!full&&changes.length===1)continue;
   records??=m.records.slice();
   const copy={...r};
   if(full||!changes.length)delete copy.local_classification_history;
   else copy.local_classification_history=changes.slice(-1);
   records[i]=copy;
  }
  if(records)next={...next,classificationMetadata:{...m,records}};
 }
 return next;
}
function index(s){const meta=new Map((s.classificationMetadata?.records||[]).map(r=>[r.transaction_id,r]));return new Map(s.transactions.filter(t=>t.type!=='price').map(t=>[t.id,{transaction:t,metadata:meta.get(t.id)||null}]));}
function snapshot(x){if(!x)return null;const r=x.metadata;return {transaction:x.transaction,classification:r?Object.fromEntries(classificationKeys.filter(k=>Object.hasOwn(r,k)).map(k=>[k,r[k]])):null};}
// Clock skew can make an older device's edit look newer. When two edits
// compete, prefer the snapshot matching the accepted ledger version.
function forLedger(data,...lists){
 const latest=union(...lists),live=index(data),byId=new Map(latest.map(r=>[r.transactionId,r]));
 const competing=new Set();
 for(const list of lists)for(const r of list||[]){
  const winner=byId.get(r.transactionId);
  if(winner&&r.kind==='edited'&&winner.id!==r.id)competing.add(r.transactionId);
 }
 if(!competing.size)return latest.filter(r=>live.has(r.transactionId));
 const current=new Map([...competing].filter(id=>live.has(id)).map(id=>[id,snapshot(live.get(id))]));
 const matched=new Map();
 for(const list of lists)for(const r of list||[]){
  const id=r.transactionId;
  if(r.kind!=='edited'||!current.has(id)||!eq(current.get(id),r.after))continue;
  const prior=matched.get(id);
  if(!prior||order(prior,r)<0)matched.set(id,r);
 }
 return latest.filter(r=>live.has(r.transactionId)).map(r=>matched.get(r.transactionId)||r).sort(order);
}
function record(before,after,{at,makeId,source='local'}={}){
 if(before.transactions===after.transactions&&before.classificationMetadata===after.classificationMetadata&&before.activityAudit===after.activityAudit)return compact(after);
 const old=index(before),next=index(after);
 const history=before.activityAudit===after.activityAudit?(after.activityAudit||[]):forLedger(after,before.activityAudit,after.activityAudit);
 const rows=new Map(history.filter(r=>old.has(r.transactionId)&&next.has(r.transactionId)).map(r=>[r.transactionId,r]));
 // A full import may bring edits for newly imported records. An undo of a
 // deletion is a fresh creation and must not revive an old snapshot.
 if(source==='import')for(const r of after.activityAudit||[])if(!old.has(r.transactionId)&&next.has(r.transactionId))rows.set(r.transactionId,r);
 for(const [id,current] of next){
  const previous=old.get(id);
  if(!previous||previous.transaction===current.transaction&&previous.metadata===current.metadata)continue;
  const b=snapshot(previous),n=snapshot(current);
  if(b.transaction===n.transaction&&eq(b.classification,n.classification)||eq(b,n))continue;
  rows.set(id,{id:makeId(),transactionId:id,at,kind:'edited',source,before:clone(b),after:clone(n)});
 }
 if(!rows.size&&!Object.hasOwn(after,'activityAudit'))return compact(after);
 return compact({...after,activityAudit:[...rows.values()].sort(order)});
}
function matches(rows,asOf,maxDays=180){const spent=new Map(),groups=new Map(),reimburse=[];for(const r of rows){if(r.date>asOf||!Number.isFinite(r.amount)||r.amount<=0)continue;if(r.kind==='reimbursement'){if(r.link)spent.set(r.link,(spent.get(r.link)||0)+cents(r.amount)*(r.direction==='income'?1:-1));else if(r.direction==='income')reimburse.push(r);continue;}if(r.kind==='expense'&&r.owner&&r.category){const key=JSON.stringify([r.owner,r.category]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}}
return reimburse.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id)).map(r=>{const amount=cents(r.amount),key=JSON.stringify([r.owner,r.category]),possible=r.owner?(groups.get(key)||[]):[],candidates=possible.flatMap(p=>{const age=Math.round((Date.parse(r.date)-Date.parse(p.date))/day),linked=spent.get(p.id)||0,remaining=cents(p.amount)-linked;if(!Number.isFinite(age)||age<0||age>maxDays||linked<0||remaining<amount||r.subcategory&&p.subcategory!==r.subcategory)return [];return [{id:p.id,date:p.date,amount:p.amount,remaining:remaining/100,exact:remaining===amount,age}];}).sort((a,b)=>Number(b.exact)-Number(a.exact)||a.age-b.age||a.id.localeCompare(b.id));return {id:r.id,candidates};});}
const api={validate,union,forLedger,compact,record,matches};if(typeof module==='object'&&module.exports)module.exports=api;else root.AxisActivityAudit=api;
})(typeof window==='object'?window:globalThis);
