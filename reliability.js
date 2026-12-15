/* AXIS V1.1: encrypted recovery point policy and credential-free sync diagnostics. */
(function(root){'use strict';
const LIMIT=5;
function day(time){return new Date(time).toISOString().slice(0,10);}
function due(points,now){return !points.some(p=>day(p.createdAt)===day(now));}
function append(points,point){return [point,...points.filter(p=>p.id!==point.id)].sort((a,b)=>b.createdAt-a.createdAt).slice(0,LIMIT);}
function kind(error){const m=String(error&&error.message||'');return /local vault changed/i.test(m)?'Local vault changed — reload before editing':/conflict|concurrent|rolled back|replaced/i.test(m)?'Conflict — both copies retained':/token|access denied|permission|rate limit/i.test(m)?'Access or rate limit':/decrypt|passphrase|vault format/i.test(m)?'Vault verification':/network|fetch|abort|offline/i.test(m)?'Network unavailable':'Sync paused';}
function syncResult(old,ok,now,error){return {lastAttempt:now,lastSuccess:ok?now:old?.lastSuccess||null,status:ok?'Synced':kind(error)};}
const api={LIMIT,day,due,append,kind,syncResult};if(typeof module==='object'&&module.exports)module.exports=api;else root.AxisReliability=api;
})(typeof window==='object'?window:globalThis);
