const assert=require('node:assert/strict'),R=require('../reliability.js');
const base=Date.parse('2026-12-01T01:00:00Z');let points=[];
for(let i=0;i<7;i++){const now=base+i*86400000;assert(R.due(points,now));points=R.append(points,{id:String(i),createdAt:now,record:{cipher:'encrypted-test'}});assert(!R.due(points,now+1000));}
assert.equal(points.length,5);assert.deepEqual(points.map(p=>p.id),['6','5','4','3','2']);assert.equal(R.append(points,points[0]).length,5);
const ok=R.syncResult(null,true,base),bad=R.syncResult(ok,false,base+1000,Error('Sync conflict: private transaction ABC'));assert.equal(bad.lastSuccess,base);assert.equal(bad.lastAttempt,base+1000);assert.equal(bad.status,'Conflict — both copies retained');assert(!JSON.stringify(bad).includes('ABC'));assert.equal(R.syncResult(bad,true,base+2000).lastSuccess,base+2000);console.log('PASS recovery retention, once-per-day policy and redacted sync diagnostics');

assert.equal(R.kind(Error('Local vault changed in another tab.')),'Local vault changed — reload before editing');
