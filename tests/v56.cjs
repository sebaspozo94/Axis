const assert=require('node:assert/strict');
const {test}=require('node:test');
const A=require('../activity-audit');
global.window={
 React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},
 FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisAutomation:require('../automation'),
 AxisCashFlow:require('../cashflow'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),AxisActivityAudit:A,FolioVault:{linked:()=>false}
};
require('../app');
require('../sync');
const T=window.FolioLedgerTest,S=window.FolioSync,day='2026-11-01',prefix='Refund / reimbursement · ';
const H=s=>s.classificationMetadata.activity_hierarchy,meta=(s,id)=>s.classificationMetadata.records.find(r=>r.transaction_id===id);
const path=(s,id)=>{const a=T.v90Activity(s,s.transactions.find(t=>t.id===id));return [a.type,a.category,a.subcategory];};
const plan=(s,category,name,sub='',parent='',type='Expense',first='General')=>T.editCategory56(s,{type,category,sub,parent,name,first});
let seq=0;
const log=(s,next,at='2026-11-01T00:00:00Z')=>A.record(s,next,{at,makeId:()=>String(++seq)});
function book(){
 let s=T.household40(window.FolioEmpty(),{mode:'shared',person:'Alex',partner:'Jamie'});
 s.accounts=[{id:'a',name:'Main bank',owner:'Alex',type:'Checking',opening:1200}];
 s.categories=[{name:'Home',kind:'expense',color:'#acacac'},{name:prefix+'Home',kind:'income',color:'#acacac'},{name:'Food',kind:'expense',color:'#111111'}];
 s.budgets=[{category:'Home',limit:120.55},{category:'Food',limit:200.1}];
 s.rules=[{id:'r',match:'lease',kind:'expense',category:'Home'},{id:'other',match:'meal',kind:'expense',category:'Food'}];
 for(const [id,type,category,subcategory,amount,detail] of [
  ['rent','Expense','Home','Rent',100],['utilities','Expense','Home','Utilities',15],['lunch','Expense','Food','Dining',12],
  ['refund','Other Movement','Reimbursements','Home',40,'Rent'],['return','Other Movement','Reimbursements','Home',5,'Rent'],
  ['unlinked','Other Movement','Reimbursements','Home',3,'Utilities'],['pay','Income','Employment','Salary',520],['trip','Expense','Travel','Flights',200]
 ]){
  const t={id,date:day,account:'a',type:type==='Other Movement'?(id==='return'?'expense':'income'):type.toLowerCase(),amount,note:id,category:detail?(id==='return'?'':prefix)+subcategory:category};
  s=T.v90Record({...s,transactions:[...s.transactions,t]},t,{type,category,subcategory},null,detail);
 }
 meta(s,'refund').linked_purchase_id='rent';
 meta(s,'refund').reimbursed_expense_subcategory='';
 meta(s,'rent').beneficiary='Example';
 meta(s,'trip').trip_label='Test';
 return T.validate(s);
}
test('Rename a category with both directions of refunds, rules, limits and a linked purchase',()=>{
 const s=book(),copy=structuredClone(s);
 const {next,activities,refunds,plan:p}=plan(s,'Home','Housing');
 assert.deepEqual(s,copy);
 assert.deepEqual([activities,refunds],[2,3]);
 assert.equal(H(next).Expense.Home,undefined);
 assert.deepEqual(H(next).Expense.Housing,H(s).Expense.Home);
 assert.deepEqual(next.classificationMetadata.category_hierarchy.expense,H(next).Expense);
 assert(H(next)['Other Movement'].Reimbursements.includes('Housing'));
 assert(!H(next)['Other Movement'].Reimbursements.includes('Home'));
 assert.equal(next.categories[0].color,'#acacac');
 assert.equal(next.categories[1].name,prefix+'Housing');
 assert.equal(next.budgets[0].category,'Housing');assert.equal(next.rules[0].category,'Housing');
 assert.deepEqual(path(next,'refund'),['Other Movement','Reimbursements','Housing']);
 assert.equal(next.transactions.find(t=>t.id==='return').category,'Housing');
 assert.equal(meta(next,'rent').beneficiary,'Example');
 assert.equal(meta(next,'refund').linked_purchase_id,'rent');
 assert.equal(T.breakdown(next,next.transactions).spent.Housing,77);
 assert.deepEqual(T.ledger(next,day).balances,T.ledger(s,day).balances);
 assert.equal(T.preferences56(p)('views',{filters:{activityCategory:'Housing'}}).filters.activityCategory,'Housing');
 assert.equal(T.preferences56(p)('views',{filters:{activityCategory:'Reimbursements',activitySubcategory:'Home'}}).filters.activitySubcategory,'Housing');
});
test('Move and rename a subcategory with linked and unlinked recoveries, promote it, then demote and combine budgets',()=>{
 const s=book(),{next:a,plan:p}=plan(s,'Home','Dining room','Rent','Food');
 assert.deepEqual(path(a,'rent'),['Expense','Food','Dining room']);
 assert.equal(meta(a,'refund').reimbursed_expense_subcategory,'Dining room');
 assert.equal(meta(a,'return').activity_subcategory,'Food');
 assert.equal(meta(a,'unlinked').activity_subcategory,'Home');
 assert.deepEqual(a.budgets,s.budgets);
 const prefs=T.preferences56(p),row={name:'Template',type:'Expense',category:'Home',subcategory:'Rent',note:'Example'};
 assert.deepEqual(prefs('templates',row),{...row,category:'Food',subcategory:'Dining room'});
 assert.deepEqual(prefs('views',{filters:{activityCategory:'Home',activitySubcategory:'Rent'}}).filters,{activityCategory:'Food',activitySubcategory:'Dining room'});
 const {next:b}=plan(a,'Food','Lease','Dining room','','Expense','Main');
 assert.deepEqual(path(b,'rent'),['Expense','Lease','Main']);
 assert.deepEqual(H(b).Expense.Lease,['Main']);
 assert.equal(meta(b,'return').reimbursed_expense_subcategory,'Main');
 assert.deepEqual(b.budgets,s.budgets);
 const {next:c}=plan(b,'Home','Utilities and home','','Food');
 assert(!H(c).Expense.Home);
 assert.deepEqual(path(c,'utilities'),['Expense','Food','Utilities and home']);
 assert.equal(meta(c,'unlinked').reimbursed_expense_subcategory,'Utilities and home');
 assert.deepEqual(c.budgets,[{category:'Food',limit:320.65}]);
 assert.equal(c.rules[0].category,'Food');
 assert.equal(T.breakdown(c,c.transactions).expense,T.breakdown(s,s.transactions).expense);
 assert.deepEqual(T.ledger(c,day).balances,T.ledger(s,day).balances);
 const doc=JSON.stringify(T.portableExport(c)),empty=window.FolioEmpty();
 const restored=T.prepareAccounts(empty,doc,T.accountReview(empty,doc).map(x=>({target:'create',type:'Checking'}))).next;
 assert.deepEqual(path(restored,'rent'),path(c,'rent'));
 assert.deepEqual(H(restored),H(c));
});
test('Income, last child, protected groups, duplicate names, invalid paths and metadata preservation',()=>{
 const s=book(),{next:a}=plan(s,'Employment','Pay','Salary','Employment','Income');
 assert.deepEqual(path(a,'pay'),['Income','Employment','Pay']);
 const {next:b}=plan(a,'Employment','Wages','Pay','','Income');
 assert.deepEqual(path(b,'pay'),['Income','Wages','General']);
 const {next:c}=plan(b,'Wages','Main','General','Employment','Income');
 assert.deepEqual(H(c).Income.Wages,['Other']);
 assert.deepEqual(H(c).Expense,H(s).Expense);
 for(const args of [['Food','home'],['Home','Income','Rent','Employment'],['Home','Dining','Rent','Food'],['Home','Home','','Home'],['Home','__proto__'],['Home','Loans'],['Home','  '],['Home','Food','Rent'],['Home','constructor','Rent','Home'],['Investments','Assets','','','Income'],['Employment','Pay','Salary','Investments','Income'],['Loans','Cash','','','Other Movement']])assert.throws(()=>plan(s,...args));
 const {next:travel}=plan(s,'Travel','Trips'),{next:demoted}=plan(travel,'Trips','Holidays','','Home');
 assert(T.travel56(demoted,{type:'Expense',category:'Home',subcategory:'Holidays'}));
 assert(!T.travel56(demoted,{type:'Expense',category:'Home',subcategory:'Rent'}));
 assert.equal(meta(demoted,'trip').trip_label,'Test');
});
test('One edit per existing activity across repeated edits, old imports, exports and sync',()=>{
 const s=book(),a=log(s,plan(s,'Home','House').next),b=log(a,plan(a,'House','Housing').next,'2026-11-02T00:00:00Z');
 assert.equal(a.activityAudit.length,5);
 assert.equal(b.activityAudit.length,5);
 assert(!b.activityAudit.some(r=>r.transactionId==='pay'));
 const edited=b.activityAudit.find(r=>r.transactionId==='rent');
 assert.equal(edited.before.classification.activity_category,'House');
 assert.equal(edited.after.classification.activity_category,'Housing');
 const legacy=structuredClone(b);
 legacy.activityAudit=[...a.activityAudit,...b.activityAudit,{...edited,id:'creation',at:'2025-12-01',kind:'created',before:null}];
 meta(legacy,'rent').local_classification_history=[{category:'Home'},{category:'House'}];
 meta(legacy,'pay').local_classification_history=[{category:'Career'},{category:'Work'}];
 const trimmed=A.compact(legacy);
 assert.equal(trimmed.activityAudit.length,5);
 assert.equal(meta(trimmed,'rent').local_classification_history,undefined);
 assert.deepEqual(meta(trimmed,'pay').local_classification_history,[{category:'Work'}]);
 assert.equal(A.compact(trimmed),trimmed);
 assert.equal(legacy.activityAudit.length,11);
 assert.equal(T.portableExport(legacy).activity_audit.length,5);
 assert.deepEqual(S.merge(legacy,trimmed,legacy).activityAudit,b.activityAudit);
 assert.equal(T.axis78ImportAudit(b,{full_history:true,folio_export_version:7,activity_audit:legacy.activityAudit}).activityAudit.length,5);
 const removed=log(b,{...b,transactions:b.transactions.filter(x=>x.id!=='rent')});
 assert.equal(removed.activityAudit.length,4);
 assert.equal(S.merge(b,removed,b).activityAudit.length,4);
});
test('Clock skew cannot replace the selected activity edit with an older snapshot during sync',()=>{
 const s=book(),update=(x,amount)=>({...x,transactions:x.transactions.map(t=>t.id==='lunch'?{...t,amount}:t)});
 const base=log(s,update(s,24),'2026-11-01T01:00:00Z');
 const saved=log(base,update(base,36),'2026-11-01T00:30:00Z');
 for(const [l,r] of [[base,saved],[saved,base]]){
  const merged=S.merge(base,l,r);
  assert.equal(merged.activityAudit.length,1);
  assert.equal(merged.activityAudit[0].after.transaction.amount,36);
  assert.equal(merged.activityAudit[0].before.transaction.amount,24);
 }
});
