const assert=require('node:assert/strict'),A=require('../automation.js'),C=require('../cashflow.js');
let cal=A.calendar('2024-02');assert.equal(cal.last,'2024-02-29');assert.equal(cal.cells.length,35);assert.equal(cal.cells[0].date,'2024-01-28');assert.equal(cal.cells.filter(c=>c.inMonth).length,29);assert.throws(()=>A.calendar('2025-13'));
const c={type:'Expense',category:'Home',subcategory:'Rent'},r=(id,date,extra={})=>({id,date,account:'a',kind:'expense',name:'Example rent',amount:100,classification:c,trusted:true,...extra});
const rows=[r('1','2025-01-01'),r('2','2025-02-01'),r('3','2025-03-01'),r('4','2025-04-01',{trusted:false,review:true})];
assert.equal(A.classify(rows)[0].id,'4');assert.equal(A.classify([...rows,r('5','2025-03-20',{classification:{...c,subcategory:'Utilities'}})]).length,0);assert.equal(A.classify(rows.map(x=>x.id==='4'?{...x,account:'b'}:x)).length,0);
assert.equal(A.duplicates([rows[0],{...rows[0],id:'x'},{...rows[0],id:'y',account:'b'}])[0].length,2);
const csv='date,description,amount\n2025-04-01,"Example, charge",-100\n2025-04-02,Deposit,50\n2025-04-03,Unknown,-20';
const statement=A.parseStatement(csv,'2025-04-05');assert.equal(statement[0].name,'Example, charge');assert.throws(()=>A.parseStatement('date,description,amount\n2025-02-30,x,-1','2025-04-05'));assert.throws(()=>A.parseStatement('date,description,amount\n2025-04-06,x,-1','2025-04-05'));
const ledger=[{id:'a',date:'2025-04-02',amount:-100},{id:'b',date:'2025-04-01',amount:50},{id:'c',date:'2025-04-03',amount:-99}];let m=A.match(statement,ledger);assert.deepEqual(m.rows.map(x=>x.status),['candidate','candidate','unmatched']);assert.equal(m.unmatchedLedger[0].id,'c');m=A.match([...statement,{...statement[0],id:'4'}],ledger);assert.equal(m.rows[0].status,'ambiguous');assert.equal(m.rows[3].status,'ambiguous');assert.equal(A.match(statement,[...ledger,{...ledger[0],id:'d'}]).rows[0].status,'ambiguous');
assert.equal(A.priceChanges([r('1','2025-01-01'),r('2','2025-02-01'),r('3','2025-03-01',{amount:110})],'2025-03-05').length,1);
assert.equal(A.priceChanges([r('1','2025-01-01'),r('2','2025-02-01'),r('3','2025-03-01',{amount:102})],'2025-03-05').length,0);
console.log('PASS calendar leap month, conservative classification, duplicates, CSV validation, mutual-unique statement candidates, recurring price increases');
global.window={AxisActivityAudit:require('../activity-audit.js'),React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),AxisCashFlow:C,AxisAutomation:A,FolioVault:{linked:()=>false}};
require('../app.js');const T=window.FolioLedgerTest,s=window.FolioEmpty(),account=(id,name,type,owner)=>({id,name,type,owner,opening:1000});
s.accounts=[account('a','Checking','Checking','Sebastian'),account('b','Card','Credit card','Sebastian'),account('c','Other checking','Checking','Claudia')];
s.transactions=[{id:'t',date:'2025-01-01',destinationDate:'2025-01-03',type:'transfer',account:'a',to:'b',amount:10,note:'Payment',category:'Internal transfers'},{id:'e',date:'2025-01-02',type:'expense',account:'b',amount:20,note:'Purchase',category:'Home'}];
const before=JSON.stringify(s);assert.deepEqual(T.axis15StatementLedger(s,'a').map(x=>[x.date,x.amount]),[['2025-01-01',-10]]);assert.deepEqual(T.axis15StatementLedger(s,'b').map(x=>[x.date,x.amount]),[['2025-01-03',10],['2025-01-02',-20]]);
const app=Object.create(window.FolioApp.prototype);app.state={data:s,householdOwner:'Sebastian',planTab:'cashflow',flow181:'calendar',cashflowCalendarMonth:'2025-01',cashflowCalendarDay:'2025-01-03'};app.go=()=>{};app.setState=x=>Object.assign(app.state,x);
const nodes=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(nodes)]:[],txt=x=>x&&typeof x==='object'?(x.children||[]).flat(Infinity).map(txt).join(' '):typeof x==='string'?x:'';
let page=app.cashflow();assert(txt(page).includes('January 2025'));assert(txt(page).includes('One-time event'));const next=nodes(page).find(n=>n.props['aria-label']==='Next month');assert(next);next.props.onClick();assert.equal(app.state.cashflowCalendarMonth,'2025-02');assert(txt(app.cashflow()).includes('February 2025'));
app.state.autoTab='statements';assert(txt(app.review()).includes('Match statement transactions'));app.state.autoTab='suggestions';assert(txt(app.review()).includes('Classification suggestions'));assert(txt(app.review()).includes('Possible duplicates'));app.state.autoTab='alerts';assert(txt(app.review()).includes('Financial alerts'));assert.equal(JSON.stringify(s),before);
console.log('PASS posting-date statement legs, month navigation, automation screens and ledger immutability');

const classified=window.FolioEmpty();classified.accounts=[account('a','Checking','Checking','Sebastian')];
classified.transactions=rows.map(x=>({id:x.id,date:x.date,account:x.account,type:x.kind,amount:x.amount,note:x.name,category:x.id==='4'?'Review':'Home'}));
classified.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:{Income:{},Expense:{Home:['Rent']},'Other Movement':{}},records:classified.transactions.slice(0,3).map(t=>({transaction_id:t.id,category:'Home',subcategory:'Rent',activity_type:'Expense',activity_category:'Home',activity_subcategory:'Rent'}))};
const original=JSON.stringify(classified),suggest=T.axis15Suggestions(classified,{householdOwner:'Sebastian'});assert.equal(suggest.length,1);assert.equal(suggest[0].id,'4');const approved=T.axis15Apply(classified,{householdOwner:'Sebastian'},suggest[0]);assert.equal(approved.transactions[3].category,'Home');assert.equal(approved.transactions[3].amount,classified.transactions[3].amount);assert.equal(approved.transactions[3].date,classified.transactions[3].date);assert.equal(approved.transactions[3].account,classified.transactions[3].account);assert.equal(T.axis15Suggestions(approved,{}).length,0);assert.equal(JSON.stringify(classified),original);assert.throws(()=>T.axis15Apply(approved,{},suggest[0]),/no longer applicable/);console.log('PASS explicit classification approval, preservation of financial fields and stale suggestion guard');

{
const fixture=structuredClone(s);fixture.cashFlowSchedules=[{id:'p1',name:'Payment',kind:'transfer',account:'a',to:'b',amount:10,frequency:'once',start:'2025-01-01',paused:false},{id:'p2',name:'Unmatched',kind:'expense',account:'a',amount:90,frequency:'once',start:'2025-01-05',paused:false}];const original25=JSON.stringify(fixture),found=T.axis25ScheduleReview(fixture,{householdOwner:'Sebastian'},'2025-01-20');assert.equal(found.find(x=>x.id==='p1').status,'candidate');assert.equal(found.find(x=>x.id==='p1').transactionId,'t');assert.equal(found.find(x=>x.id==='p2').status,'unmatched');fixture.cashFlowSchedules.push({...fixture.cashFlowSchedules[0],id:'p3'});assert(T.axis25ScheduleReview(fixture,{},'2025-01-20').filter(x=>x.id==='p1'||x.id==='p3').every(x=>x.status==='ambiguous'));fixture.cashFlowSchedules.pop();assert.equal(JSON.stringify(fixture),original25);
console.log('PASS V2.5 past schedule matching, mutual uniqueness and read-only review');
}

app.state={data:s,autoTab:'center',householdOwner:'Sebastian'};assert(txt(app.review()).includes('Financial checklist'));assert(txt(app.review()).includes('Scheduled movement review'));assert.equal(JSON.stringify(s),before);console.log('PASS advanced review center UI');

{const d=structuredClone(s);d.transactions=[{id:'edge',date:'2025-01-01',type:'expense',account:'a',amount:90,note:'Same',category:'Home'}];d.cashFlowSchedules=[{id:'a1',name:'A',kind:'expense',account:'a',amount:90,frequency:'once',start:'2024-12-31',paused:false},{id:'a2',name:'B',kind:'expense',account:'a',amount:90,frequency:'once',start:'2025-01-02',paused:false}];const r=T.axis25ScheduleReview(d,{},'2025-01-31');assert.equal(r.length,1);assert.equal(r[0].id,'a2');assert.equal(r[0].status,'ambiguous');console.log('PASS schedule window boundary mutual uniqueness');}

{window.AxisActivityAudit=require('../activity-audit.js');const d=structuredClone(classified);d.classificationMetadata.activity_hierarchy['Other Movement']={Reimbursements:['Home']};d.transactions.push({id:'refund',type:'income',date:'2025-04-03',account:'a',amount:50,category:'Reimbursements',note:'Partial refund'});d.classificationMetadata.records.push({transaction_id:'refund',activity_type:'Other Movement',activity_category:'Reimbursements',activity_subcategory:'Home',category:'Reimbursements',subcategory:''});const b=JSON.stringify(d),next=T.axis78LinkReimbursement(d,'refund','1','2025-04-04');assert.deepEqual(next.transactions,d.transactions);assert.deepEqual(T.ledger(next,'2025-04-04').balances,T.ledger(d,'2025-04-04').balances);assert.equal(next.classificationMetadata.records.find(r=>r.transaction_id==='refund').linked_purchase_id,'1');assert.throws(()=>T.axis78LinkReimbursement(next,'refund','1','2025-04-04'),/no longer applicable/);assert.equal(JSON.stringify(d),b);console.log('PASS explicit reimbursement link leaves financial records unchanged');}

{const A=window.AxisActivityAudit,d=structuredClone(classified),edited={...d,transactions:d.transactions.map((t,i)=>i===0?{...t,note:'Edited rent'}:t)},saved=A.record(d,edited,{at:'2026-12-14T00:00:00Z',makeId:()=> 'portable-history'}),doc=T.portableExport(saved);assert.deepEqual(doc.activity_audit,saved.activityAudit);assert.deepEqual(T.axis78ImportAudit(d,doc).activityAudit,saved.activityAudit);assert.throws(()=>T.axis78ImportAudit(d,{...doc,full_history:false}));assert.equal(T.portableExport(saved,'2025-01-01','2025-04-01','').activity_audit,undefined);console.log('PASS full portable audit preservation and filtered export exclusion');}

{const d=structuredClone(classified);d.classificationMetadata.activity_hierarchy.Expense.Home.push('Utilities');d.classificationMetadata.activity_hierarchy.Income={Employment:['Salary']};d.classificationMetadata.activity_hierarchy['Other Movement']={Reimbursements:['Home']};const before=JSON.stringify(d),a={type:'Expense',category:'Home',subcategory:'Utilities'},t=d.transactions[0],parts=[{amount:20,category:'Home',subcategory:'Rent'},{amount:30,category:'Home',subcategory:'Utilities'},{amount:50,category:'Home',subcategory:'Rent'}];let i=0;const split=T.axis120Split(d,t,parts,()=> 'split-'+(++i));assert.equal(split.transactions.length,d.transactions.length+2);assert.deepEqual(T.ledger(split,'2025-04-04').balances,T.ledger(d,'2025-04-04').balances);assert.equal(T.axis15StatementLedger(split,'a').find(x=>x.id===t.id).amount,-100);assert.throws(()=>T.axis120Split(split,split.transactions[0],parts));assert.throws(()=>T.axis120Split(d,t,parts.slice(1)));const bulk=T.axis120Bulk(d,['1','2'],'category',a,'');assert.equal(bulk.classificationMetadata.records[0].activity_subcategory,'Utilities');assert.equal(bulk.transactions[0].amount,100);assert.throws(()=>T.axis120Bulk(split,['1'],'category',a,''));const statement=A.parseStatement('date,description,amount\n2025-04-05,New item,-23\n2025-04-06,Salary,200','2025-04-07');const choices=[{rowId:'1',classification:a},{rowId:'2',classification:{type:'Income',category:'Employment',subcategory:'Salary'}}];const imported=T.axis120Import(d,'a',statement,choices,()=> 'import-'+(++i),'2025-04-07');assert.equal(imported.transactions.length,d.transactions.length+2);assert.equal(T.ledger(imported,'2025-04-07').cash.a-T.ledger(d,'2025-04-07').cash.a,177);assert.throws(()=>T.axis120Import(imported,'a',statement,choices,()=> 'duplicate','2025-04-07'));assert.equal(JSON.stringify(d),before);
 const claim=T.axis120MarkExpected(d,'1',80);assert.equal(T.axis120Reimbursements(claim,{},'2025-04-07')[0].remaining,80);assert.equal(T.axis120Reimbursements(T.axis120MarkExpected(claim,'1',0),{},'2025-04-07').length,0);assert.throws(()=>T.axis120MarkExpected(d,'1',101));assert.deepEqual(claim.transactions,d.transactions);
 const sub=structuredClone(d);sub.classificationMetadata.activity_hierarchy.Expense.Subscriptions=['Streaming'];sub.transactions=sub.transactions.slice(0,3).map((t,i)=>({...t,category:'Subscriptions',note:'Service',amount:10+i}));sub.classificationMetadata.records=sub.transactions.map(t=>({transaction_id:t.id,activity_type:'Expense',activity_category:'Subscriptions',activity_subcategory:'Streaming',category:'Subscriptions',subcategory:'Streaming'}));const hist=T.axis120SubscriptionHistory(sub,{},'2025-04-07');assert.equal(hist.length,1);assert.equal(hist[0].delta,1);
 console.log('PASS V12 reviewed statement import, duplicate rejection, multi-split conservation and statement grouping, bulk guards, explicit claims and subscription history');}
{const d=structuredClone(s);d.cashFlowSchedules=[{id:'payment',name:'Payment',kind:'transfer',account:'a',to:'b',amount:10,frequency:'once',start:'2025-01-01',paused:false}];const x=T.axis25ScheduleReview(d,{},'2025-01-20')[0],rows=T.axis120MatchChange(d,[],{...x,checked:true},'2025-01-20');assert.equal(rows.length,1);assert.equal(rows[0].signature,T.axis120ScheduleFingerprint(d,x));assert.deepEqual(T.axis120MatchChange(d,rows,{...x,checked:false},'2025-01-20'),[]);assert.throws(()=>T.axis120MatchChange(d,[],{...x,transactionId:'other',checked:true},'2025-01-20'));assert.notEqual(T.axis120ScheduleFingerprint({...d,transactions:d.transactions.map(t=>t.id==='t'?{...t,amount:11}:t)},x),rows[0].signature);console.log('PASS V12 explicit payment confirmation, stale fingerprint, invalid match and unconfirm');}

{
 const ids=['1','2'],d=T.batch183(classified,ids,{action:'date',day:'2025-03-12'});
 assert(d.transactions.slice(0,2).every(t=>t.date==='2025-03-12'));
 assert.equal(T.batch183(d,ids,{action:'note',note:'New'}).transactions[1].note,'New');
 assert.equal(T.batch183(d,ids,{action:'delete'}).transactions.length,d.transactions.length-2);
 assert.throws(()=>T.batch183(d,ids,{action:'date',day:'2099-01-01'}));
 assert.throws(()=>T.batch183(d,['missing'],{action:'delete'}));assert.equal(JSON.stringify(classified),original);
 console.log('PASS multi-select date, description, deletion and stale guard');
}

{
 const entry=(id,name,date='2025-01-10',amount=-20)=>({id,name,date,amount});
 const row=entry('bank','Market #4'),exact=entry('ledger','MARKET 4');
 const check=(input,book)=>A.match(input,book).rows;
 assert(check([row],[exact])[0].exact);
 assert(!check([row],[{...exact,date:'2025-01-09'}])[0].exact);
 assert.equal(check([row],[{...exact,amount:20}])[0].status,'unmatched');
 const conflict=check([row],[entry('other','Other'),exact])[0];
 assert.equal(conflict.status,'ambiguous');assert.equal(conflict.matches[0].id,'ledger');
 assert(check([row,{...row,id:'second'}],[exact]).every(x=>x.status==='ambiguous'&&!x.exact));
 const missing=A.match([row],[]);
 const hint=(m,diff)=>JSON.stringify(window.FolioLedgerTest.statementReview21(m,()=>null,{diff,date:'2025-01-12'}));
 assert.match(hint(missing,-20),/could explain/);
 assert.doesNotMatch(hint(missing,20),/could explain/);
 assert.doesNotMatch(hint(A.match([row,{...row,id:'second'}],[]),-20),/could explain/);
 console.log('PASS exact matches, competing claims, signed balance explanations and ambiguous differences');
}
{
 const early={...s,transactions:[{...s.transactions[0],date:'2025-02-02',destinationDate:'2025-01-31'}]};
 assert.deepEqual(T.axis15StatementLedger(early,'a','2025-01-31'),[]);
 const received=T.axis15StatementLedger(early,'b','2025-01-31');
 assert.equal(received[0].amount,10);assert.equal(received[0].date,'2025-01-31');
 const d=structuredClone(classified);
 d.classificationMetadata.activity_hierarchy.Expense.Home.push('Utilities');
 const split=T.axis120Split(d,d.transactions[0],[{amount:60,category:'Home',subcategory:'Rent'},{amount:40,category:'Home',subcategory:'Utilities'}],()=> 'extra');
 const entries=T.axis15StatementLedger(split,'a'),line={id:'x',name:'Example rent',date:'2025-01-01',amount:-100};
 assert.equal(A.match([line],entries).rows[0].exact,true);
 const conflict=A.match([line],[...entries,{...line,id:'other',name:'Groceries'}]).rows[0];
 assert.equal(conflict.status,'ambiguous');assert.equal(conflict.exactId,'1');assert(!conflict.exact);
 assert(A.match([line,{...line,id:'y'}],entries).rows.every(x=>!x.exact&&x.exactId===null));
 console.log('PASS early transfer receipt, split receipt description and unique conflict hints');
}
