const assert=require('node:assert/strict'),C=require('../compression.js'),crypto=require('node:crypto').webcrypto;
global.crypto=crypto;
const enc=new TextEncoder(),dec=new TextDecoder();
const ledger={accounts:[{id:'a',name:'Savings — café',opening:1000,owner:'Example'}],transactions:Array.from({length:1500},(_,i)=>({id:'t'+i,date:'2026-01-01',type:'expense',account:'a',amount:i+.01,note:'Recurring description — café'})),holdings:[],targets:[],budgets:[],goals:[],cashFlowSchedules:[],classificationMetadata:{records:Array.from({length:1500},(_,i)=>({transaction_id:'t'+i,category:'Home',activity_type:'Expense',activity_subcategory:'Rent'}))}};
global.window={AxisCompression:C,FolioLedgerTest:{validate:s=>assert(Array.isArray(s.transactions))},FolioEmpty:()=>({accounts:[],transactions:[],holdings:[],targets:[],budgets:[],goals:[]})};
require('../sync.js');const S=window.FolioSync,raw=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64'),salt=Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64'),uid='github:123:main',meta={provider:'github',owner:'example',repo:'private-vault',token:'github_pat_test',branch:'main',raw,salt,uid,rev:1,sha:'a'.repeat(40),base:structuredClone(ledger)};
(async()=>{
const before=JSON.stringify(ledger),plain=enc.encode(before),gz=await C.pack(plain);
assert.equal(dec.decode(await C.unpack(gz)),before);assert(gz.byteLength<plain.byteLength*.3);assert((await C.estimate(ledger)).compressedBytes<(await C.estimate(ledger)).legacyBytes);await assert.rejects(C.unpack(new Uint8Array([1,2,3])));
const v1=await S.seal(ledger,meta,1),v2=await S.seal(ledger,{...meta,format:2},2);assert.equal(v1.format,1);assert.equal(v2.format,2);assert.deepEqual(await S.open({revision:1,envelope:v1},meta),ledger);assert.deepEqual(await S.open({revision:2,envelope:v2},meta),ledger);assert(v2.cipher.length<v1.cipher.length*.3);
await assert.rejects(S.open({revision:2,envelope:{...v2,format:1}},meta),/decrypt/);await assert.rejects(S.open({revision:3,envelope:v2},meta),/decrypt/);const corrupt=Buffer.from(v2.cipher,'base64');corrupt[5]^=1;await assert.rejects(S.open({revision:2,envelope:{...v2,cipher:corrupt.toString('base64')}},meta),/decrypt/);
let row={revision:1,envelope:v1},sha=meta.sha,writes=0,saved=null;
global.fetch=async (url,opt={})=>{const response=x=>new Response(JSON.stringify(x),{status:200,headers:{'Content-Type':'application/json'}});if(url.endsWith('/repos/example/private-vault'))return response({id:123,private:true,visibility:'private',default_branch:'main'});
if(opt.method==='PUT'){const body=JSON.parse(opt.body);assert.equal(body.sha,sha);row=JSON.parse(Buffer.from(body.content,'base64'));sha=String(++writes+1).padStart(40,'0');return response({content:{sha}});}
if(url.includes('/contents/'))return response({type:'file',sha,size:Buffer.byteLength(JSON.stringify(row))});
if(url.includes('/git/blobs/'))return response(row);throw Error('Unexpected endpoint');};
const persist=async(data,m)=>{saved={data,m:structuredClone(m)};};
let r=await S.run(ledger,meta,persist);assert.equal(writes,0);assert.equal(r.meta.format,undefined);
r=await S.run(ledger,meta,persist,{upgrade:true});assert.equal(writes,1);assert.equal(row.revision,2);assert.equal(row.envelope.format,2);assert.equal(saved.m.format,2);assert.deepEqual(r.data,ledger);assert.deepEqual(await S.open(row,meta),ledger);
let other=await S.run(ledger,meta,persist);assert.equal(writes,1);assert.equal(other.meta.format,2);assert.deepEqual(other.data,ledger);
let changed={...ledger,transactions:[...ledger.transactions,{id:'new',date:'2026-01-02',account:'a',type:'income',amount:5}]};
other=await S.run(changed,other.meta,persist);assert.equal(writes,2);assert.equal(row.envelope.format,2);assert.deepEqual(await S.open(row,meta),changed);
const adopted=await S.run(ledger,r.meta,persist);assert.deepEqual(adopted.data,changed);assert.equal(adopted.meta.format,2);
row={revision:4,envelope:await S.seal(changed,{...meta,format:1},4)};sha='f'.repeat(40);await assert.rejects(S.run(changed,adopted.meta,persist),/older format/);assert.equal(writes,2);assert.equal(JSON.stringify(ledger),before);
// Connection checks and ambiguous write recovery, using only mock GitHub responses.
let attempted=0,networkReads=0,readOnlyWrites=0;
const response=x=>new Response(JSON.stringify(x),{status:200});
const opts={owner:'example',repo:'private-vault',token:'github_pat_test'};
global.fetch=async(url,opt={})=>{if(opt.method==='PUT'){readOnlyWrites++;throw Error('Unexpected write');}
if(url.endsWith('/repos/example/private-vault')){if(networkReads++===0)throw new TypeError('offline');return response({id:123,private:true,visibility:'private',default_branch:'main'});}
if(url.includes('/branches/'))return response({name:'main'});
if(url.includes('/contents/'))return new Response('',{status:404});throw Error('Unexpected endpoint');};
assert.deepEqual(await S.testConnection(opts),{branch:'main',exists:false,push:true});assert.equal(readOnlyWrites,0);assert.equal(networkReads,2);
row={revision:1,envelope:v1};sha=meta.sha;
global.fetch=async(url,opt={})=>{if(url.endsWith('/repos/example/private-vault'))return response({id:123,private:true,visibility:'private',default_branch:'main'});
if(opt.method==='PUT'){attempted++;const body=JSON.parse(opt.body);assert.equal(body.sha,sha);row=JSON.parse(Buffer.from(body.content,'base64'));sha='b'.repeat(40);throw new TypeError('response lost after commit');}
if(url.includes('/contents/'))return response({type:'file',sha,size:Buffer.byteLength(JSON.stringify(row))});
if(url.includes('/git/blobs/'))return response(row);throw Error('Unexpected endpoint');};
let recovered=await S.run(changed,meta,persist);assert.equal(attempted,1);assert.equal(recovered.meta.sha,sha);assert.deepEqual(await S.open(row,meta),changed);
let testPath='',testWrites=0,testDeletes=0;
global.fetch=async(url,opt={})=>{if(url.endsWith('/repos/example/private-vault'))return response({id:123,private:true,visibility:'private',default_branch:'main'});
if(opt.method==='PUT'){testPath=url;assert.match(url,/axis-sync-test-[0-9a-f]{24}\.txt$/);assert(!url.includes('financial-vault'));assert.equal(Buffer.from(JSON.parse(opt.body).content,'base64').toString(),'AXIS write permission test. No financial information.\n');testWrites++;return response({content:{sha:'c'.repeat(40)}});}
if(opt.method==='DELETE'){assert.equal(url,testPath);assert.equal(JSON.parse(opt.body).sha,'c'.repeat(40));testDeletes++;return response({});}throw Error('Unexpected endpoint');};
assert.deepEqual(await S.testWrite(opts),{cleaned:true});assert.equal(testWrites,1);assert.equal(testDeletes,1);
global.fetch=async(url,opt={})=>{if(url.endsWith('/repos/example/private-vault'))return response({id:123,private:true,visibility:'private',default_branch:'main'});
if(opt.method==='PUT')return new Response(JSON.stringify({message:'Bad credentials'}),{status:401,headers:{'x-github-request-id':'AB12:CD34'}});
throw Error('Unexpected endpoint');};
await assert.rejects(S.testWrite(opts),/HTTP 401.*Bad credentials.*AB12:CD34/);
let initial;
global.fetch=async(url,opt={})=>{if(url.endsWith('/repos/example/private-vault'))return response({id:123,private:true,visibility:'private',default_branch:'main'});
if(opt.method==='PUT'){initial=JSON.parse(Buffer.from(JSON.parse(opt.body).content,'base64'));return response({content:{sha:'d'.repeat(40)}});}
if(url.includes('/contents/'))return new Response('',{status:404});throw Error('Unexpected endpoint');};
const created=await S.connect({...opts,phrase:'test passphrase at least sixteen',mode:'publish'},ledger,null,persist);assert.equal(initial.envelope.format,2);assert.equal(created.meta.format,2);assert.deepEqual(await S.open(initial,created.meta),ledger);
// Two devices independently edit the same base, then reconcile; conflicting edits must not persist.
const base=structuredClone(ledger),left=structuredClone(base),right=structuredClone(base);left.transactions[0].amount=11;right.transactions[1].amount=22;const merged=S.merge(base,left,right);assert.equal(merged.transactions[0].amount,11);assert.equal(merged.transactions[1].amount,22);right.transactions[0].amount=33;assert.throws(()=>S.merge(base,left,right),/conflict/i);assert.equal(base.transactions[0].amount,ledger.transactions[0].amount);
const conflict=S.mergePlan(base,left,right);assert.equal(conflict.conflicts.length,1);assert.equal(conflict.conflicts[0].canResolve,true);assert.equal(S.merge(base,left,right,{'transactions / t0':'local'}).transactions[0].amount,11);assert.throws(()=>S.merge(base,left,right,{'transactions / t0':'unexpected'}),/conflict/i);
const pairL=structuredClone(base),pairR=structuredClone(base);pairL.transactions[0].amount=12;pairL.classificationMetadata.records[0].activity_subcategory='Left';pairR.transactions[0].amount=13;pairR.classificationMetadata.records[0].activity_subcategory='Right';const pair=S.merge(base,pairL,pairR,{'transactions / t0':'remote'});assert.equal(pair.transactions[0].amount,13);assert.equal(pair.classificationMetadata.records[0].activity_subcategory,'Right');
const btrade=structuredClone(base),ltrade=structuredClone(base),rtrade=structuredClone(base);for(const [i,t] of [ltrade,rtrade].entries())t.transactions.push({id:'trade'+i,date:'2026-01-01',type:'buy',symbol:'ABC',amount:100});assert(S.mergePlan(btrade,ltrade,rtrade).conflicts.some(c=>!c.canResolve));assert.throws(()=>S.merge(btrade,ltrade,rtrade),/concurrent/i);
row={revision:2,envelope:await S.seal(pairR,meta,2)};sha='e'.repeat(40);let resolveWrites=0;global.fetch=async(url,opt={})=>{if(url.endsWith('/repos/example/private-vault'))return response({id:123,private:true,visibility:'private',default_branch:'main'});if(opt.method==='PUT'){resolveWrites++;const body=JSON.parse(opt.body);assert.equal(body.sha,sha);row=JSON.parse(Buffer.from(body.content,'base64'));sha='f'.repeat(40);return response({content:{sha}});}if(url.includes('/contents/'))return response({type:'file',sha,size:Buffer.byteLength(JSON.stringify(row))});if(url.includes('/git/blobs/'))return response(row);throw Error('Unexpected endpoint');};
const preview=await S.previewConflicts(pairL,meta);assert.equal(resolveWrites,0);assert.equal(preview.conflicts[0].canResolve,true);const resolution={...preview,choices:{'transactions / t0':'local'}};await assert.rejects(S.run({...pairL,transactions:pairL.transactions.slice(1)},meta,persist,{resolution}),/expired/);assert.equal(resolveWrites,0);const result=await S.run(pairL,meta,persist,{resolution});assert.equal(resolveWrites,1);assert.equal(result.data.transactions[0].amount,12);assert.equal(result.data.classificationMetadata.records[0].activity_subcategory,'Left');assert.deepEqual(await S.open(row,meta),result.data);
const ql=structuredClone(base),qr=structuredClone(base),q={id:'daily-quote-v1:ABC:2026-01-01',type:'price',date:'2026-01-01',symbol:'ABC',account:'a',price:100,note:'Quote time UTC: 2026-01-01T16:00:00Z | Daily snapshot'};ql.transactions.push(q);qr.transactions.push({...q,price:101,note:'Quote time UTC: 2026-01-01T17:00:00Z | Daily snapshot'});assert.equal(S.merge(base,ql,qr).transactions.find(t=>t.id===q.id).price,101);
const blockedL=structuredClone(base),blockedR=structuredClone(base);blockedL.transactions[0].category='Reimbursement';blockedR.transactions[0].category='Reimbursement';blockedL.transactions[0].amount=1;blockedR.transactions[0].amount=2;assert.equal(S.mergePlan(base,blockedL,blockedR).conflicts[0].canResolve,false);
console.log('PASS independent device edits, read-only conflict preview, explicit paired resolution, stale review and trade blocking');
console.log('PASS write probe isolation and cleanup, HTTP diagnostics, compressed initial publish');
console.log('PASS read-only connection test, transient read retry, verified interrupted upload');
console.log('PASS lossless gzip, legacy AES-GCM, authenticated version and revision, corruption rejection, explicit cloud upgrade, second-device adoption, compressed edits and rollback guard');
})().catch(e=>{console.error(e);process.exitCode=1;});

{window.AxisActivityAudit=require('../activity-audit.js');const b={accounts:[],transactions:[],holdings:[],targets:[],budgets:[],goals:[]},t={id:'t',type:'expense',date:'2026-12-01',amount:20,account:'a',category:'Home'},at='2026-12-14T00:00:00Z',l=window.AxisActivityAudit.record({...b,transactions:[{...t,amount:18}]},{...b,transactions:[t]},{at,makeId:()=> 'left'}),r=window.AxisActivityAudit.record({...b,transactions:[{...t,id:'other',amount:10}]},{...b,transactions:[{...t,id:'other'}]},{at,makeId:()=> 'right'});const m=S.merge(b,l,r);assert.equal(m.activityAudit.length,2);assert.equal(m.transactions.length,2);console.log('PASS independent encrypted audit entries merge without history loss');}

{const b=structuredClone(ledger),l=structuredClone(b),r=structuredClone(b);b.classificationMetadata.records[1].linked_purchase_id='t0';l.classificationMetadata.records[1].linked_purchase_id='t0';r.classificationMetadata.records[1].linked_purchase_id='t0';l.transactions[0].amount=20;r.transactions[0].amount=21;assert.equal(S.mergePlan(b,l,r).conflicts[0].canResolve,false);console.log('PASS linked original expense conflict blocked');}
