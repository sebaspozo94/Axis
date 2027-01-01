const assert = require('node:assert/strict');
const {test} = require('node:test');
const C = require('../cashflow');
global.window = {
 React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},
 FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisAutomation:require('../automation'),
 AxisCashFlow:C,AxisInvestment:require('../investment'),Axis18:require('../axis18'),FolioVault:{linked:()=>false}
};
require('../app');
require('../sync');
const T=window.FolioLedgerTest, S=window.FolioSync, empty=window.FolioEmpty;
const date='2025-02-03',today='2025-04-05';
function book(){
 const s=T.household40(empty(),{mode:'individual',person:'Alex'}),ownerId40=s.household40.members[0].id;
 s.accounts=[{id:'a',name:'Bank',owner:'Alex',ownerId40,type:'Checking',opening:1000},
 {id:'b',name:'Broker',owner:'Alex',ownerId40,type:'Brokerage',opening:0}];
 return s;
}
const payment=(s,op,loan,amount,extra={})=>T.principal54(s,op,{loan,amount,bank:'a',date,...extra});
const cash=(s,a)=>T.ledger(s,today).balances[a];
const row=(id,type='expense',extra={})=>({id,date,account:'a',type,amount:20,category:'Home',note:'Same-day purchase',...extra});
function classified(s,t,type,category,subcategory,detail=''){
 return T.v90Record({...s,transactions:[...s.transactions,t]},t,{type,category,subcategory},null,detail);
}
test('OnePay contributions move only personal funds, remain restricted and return without income',()=>{
 const s=book(),before=JSON.stringify(s),x=payment(s,'builder','__builder','1');
 assert.equal(JSON.stringify(s),before);
 assert.equal(x.loan.ownerId40,s.accounts[0].ownerId40);
 assert(!T.axis14Eligible(x.loan));
 assert.equal(cash(x.next,'a'),999);assert.equal(cash(x.next,x.loan.id),1);
 assert.equal(x.next.transactions.length,1);assert.equal(x.loan.opening,0);
 assert.equal(T.v90Activity(x.next,x.t).category,'Internal Transfer');
 assert.equal(T.repeat54(x.next,x.t,today).operation,'builder');
 assert.throws(()=>payment(x.next,'builder','__builder',1),/already exists/);
 assert.throws(()=>payment(x.next,'release',x.loan.id,2),/exceeds/);
 let next=x.next;
 for(let i=1;i<12;i++)next=payment(next,'builder',x.loan.id,1).next;
 assert.equal(cash(next,x.loan.id),12);assert.equal(cash(next,'a'),988);
 const end=payment(next,'release',x.loan.id,12);
 assert.equal(cash(end.next,x.loan.id),0);assert.equal(cash(end.next,'a'),1000);
 assert.equal(T.repeat54(end.next,end.t,today).operation,'release');
 const totals=T.breakdown(end.next,end.next.transactions);
 assert.equal(totals.income,0);assert.equal(totals.expense,0);
 assert.equal(T.validate(end.next),end.next);
});
test('Opening principal is signed and does not simulate proceeds or accept excess repayments',()=>{
 for(const op of ['repay','received']){
  const s=book(),q=op==='repay'?-1:1,first=payment(s,op,'__opening',25,{counterparty:'Original lender',opening:'100'});
  const {next,loan,t}=first;
  assert.equal(loan.opening,100*q);assert.equal(cash(next,loan.id),75*q);
  assert.equal(cash(next,'a'),1000+25*q);assert.equal(next.transactions.length,1);
  const repeat=T.repeat54(next,t,today);
  assert.equal(repeat.kind,'v89Loan');assert.equal(repeat.loan,loan.id);assert.equal(repeat.operation,op);
  assert.throws(()=>payment(next,op,loan.id,75.01),/exceeds/);
  assert.throws(()=>payment(next,op,loan.id,75.01,{date:'2024-01-01'}),/exceeds/);
  assert.equal(cash(payment(next,op,loan.id,75).next,loan.id),0);
  assert.throws(()=>payment(s,op,'__new',25),/matching/);
  assert.throws(()=>payment(s,op,'__opening',25,{counterparty:'Lender',opening:20}),/exceeds/);
  assert.throws(()=>payment(s,op,'__opening',25,{counterparty:'Lender',opening:0}),/outstanding/);
 }
 const s=book();
 for(const op of ['lent','borrowed']){
  const {t,next,loan}=payment(s,op,'__new',25,{counterparty:'Origin'});
  assert.equal(T.repeat54(next,t,today).operation,op);assert.equal(loan.opening,0);
 }
});
test('Draft copies retain direction, amount, classifications and trade inputs without record IDs or prior links',()=>{
 let s=book();
 const cases=[
  [row('w','income',{category:'Employment'}),'Income','Employment','Salary'],
  [row('r'),'Expense','Home','Rent'],
  [row('t','transfer',{category:'Internal transfers',to:'b',destinationDate:'2025-02-04'}),'Other Movement','Internal Transfer','Between Accounts'],
  [row('ref','income',{category:'Reimbursement · Home'}),'Other Movement','Reimbursements','Home','Rent'],
  [row('ext','expense',{category:'Reconciliation adjustment'}),'Other Movement','Reconciling','Reconciliation Adjustment'],
  [row('buy','buy',{account:'b',category:'Investment purchases',symbol:'DEMO',units:2,price:10,fee:1}),'Other Movement','Investments','Buy'],
  [row('sell','sell',{account:'b',category:'Investment sales',symbol:'DEMO',units:1,price:20,fee:0}),'Other Movement','Investments','Sell'],
  [row('in-kind','asset_transfer',{account:'b',to:'a',category:'Asset transfer',symbol:'DEMO',amount:0,units:1,price:0,fee:0}),'Other Movement','Internal Transfer','Between Accounts']
 ];
 for(const args of cases)s=classified(s,...args);
 s.classificationMetadata.records.find(r=>r.transaction_id==='ref').linked_purchase_id='r';
 const before=JSON.stringify(s);
 for(const [t,type,category,sub,detail] of cases){
  const m=T.repeat54(s,t,today);assert.equal(m?.kind,'transactions',t.id);
  const x=m.draft;assert.equal(x.account,t.account);assert.equal(x.to,t.to);assert.equal(x.amount,t.amount);
  assert.equal(x.date,today);assert.equal(x.type,t.type);assert.equal(x.symbol,t.symbol);
  assert.deepEqual(x.axisDuplicateClassification||x.route29,{type,category,subcategory:sub});
  if(detail)assert.equal(x.detail54,detail);
  for(const k of ['id','destinationDate','linked_purchase_id','linkedEventId','receipt','audit','funding_account'])assert(!Object.hasOwn(x,k));
 }
 assert.equal(JSON.stringify(s),before);
 assert.equal(T.repeat54(s,row('p','price'),today),null);
 assert.equal(T.repeat54({...s,accounts:s.accounts.map(a=>({...a,archived:true}))},cases[2][0],today),null);
});
test('A repeated investment earning is an independent event with its own IDs',()=>{
 const s=book(),draft={kind:'interest',receive:'cash',source:'a',amount:4,date,note:'Interest'};
 const first=T.earnings412(s,draft,'id1'),repeat=T.repeat54(first.next,first.records[0],today);
 assert.equal(repeat.kind,'earnings106');assert(!repeat.event);assert.equal(repeat.draft.date,today);
 const second=T.earnings412(first.next,repeat.draft,'id2');
 assert.deepEqual(second.next.transactions.map(t=>t.linkedEventId),['id1','id2']);
 assert.equal(cash(second.next,'a'),1008);
});
test('Legitimate decisions are scoped to a whole matching group and reversible after saving or syncing',()=>{
 const s=book();s.transactions=[row('a1'),row('a2'),row('b1','income'),row('b2','income')];
 const {pending}=T.duplicateGroups54(s);assert.equal(pending.length,2);
 const left=T.changeDuplicate54(s,pending[0].key,true);
 assert.equal(left.transactions,s.transactions);assert.equal(T.axis15Duplicates(left,{}).length,1);
 assert.equal(T.duplicateGroups54(JSON.parse(JSON.stringify(left))).reviewed.length,1);
 const right=T.changeDuplicate54(s,pending[1].key,true);
 const all=S.merge(s,left,right);assert.equal(T.axis15Duplicates(all,{}).length,0);
 const reopen=T.changeDuplicate54(all,pending[0].key,false);
 assert.equal(T.axis15Duplicates(S.merge(all,all,reopen),{}).length,1);
 assert.deepEqual(all.transactions,s.transactions);assert.equal(T.validate(all),all);
 const more={...all,transactions:[...all.transactions,row('a3')]};
 assert.equal(T.axis15Duplicates(more,{}).length,1);assert.equal(T.axis15Duplicates(more,{})[0].length,3);
 const edit={...all,transactions:all.transactions.map(t=>t.id==='a1'?{...t,category:'Other'}:t)};
 assert.equal(T.axis15Duplicates(edit,{}).length,1);
 assert.throws(()=>T.changeDuplicate54(more,'no-such-match',true),/group changed/);
 assert.throws(()=>T.validate({...s,duplicateReviews54:['invalid']}),/review markers/);
 assert.equal(T.axis95Duplicate(all,row('new')),true);
});
test('Backdating before a later advance cannot make principal negative between events',()=>{
 const x=payment(book(),'borrowed','__new',100,{counterparty:'Lender',date:'2025-01-01'});
 const paid=payment(x.next,'repay',x.loan.id,90,{date:'2025-01-20'});
 const later=payment(paid.next,'borrowed',x.loan.id,100,{date:'2025-02-10'});
 assert.equal(cash(later.next,x.loan.id),-110);
 assert.throws(()=>payment(later.next,'repay',x.loan.id,20,{date:'2025-01-10'}),/exceeds/);
 assert.equal(cash(payment(later.next,'repay',x.loan.id,10,{date:'2025-01-10'}).next,x.loan.id),-100);
});
test('An existing restricted account is reusable and cannot be confused with a card or another owner',()=>{
 const s=book();
 s.accounts.push({id:'held',name:'OnePay Credit Builder',type:'Savings',opening:7,owner:'Alex'});
 const y=payment(s,'builder','held',2);
 assert.equal(y.created,false);assert.equal(cash(y.next,'held'),9);
 assert.deepEqual(T.axis14Scope(y.next,{}).map(a=>a.id),['a']);
 for(const patch of [{owner:'Taylor'},{type:'Credit card'},{cashEligible:true},{archived:true}]){
  const other={...s,accounts:s.accounts.map(a=>a.id==='held'?{...a,...patch}:a)};
  assert.throws(()=>payment(other,'builder','held',2),/restricted/);
 }
 assert.throws(()=>payment(s,'builder','held',-1),/positive/);
 assert.throws(()=>payment(s,'builder','held',1,{destinationDate:'2023-05-01'}),/dates/);
});
test('Both duplicate detection methods remain visible, same-day search and exact ledger matches',()=>{
 const s=book();
 const buy=row('b1','buy',{account:'b',symbol:'A',units:1,price:20,fee:0,category:'Investment purchases'});
 s.transactions=[row('t1','expense',{note:'Station cafe | first'}),row('t2','expense',{note:'Station cafe | second'}),buy,{...buy,id:'b2'}];
 const {pending}=T.duplicateGroups54(s);assert.equal(pending.length,2);
 const next=T.changeDuplicate54(s,pending[0].key,true);
 assert.equal(T.axis15Duplicates(next,{}).length,1);
 assert.deepEqual(T.duplicateGroups54({...next,transactions:next.transactions.slice().reverse()}).reviewed.map(x=>x.key),[pending[0].key]);
});
test('Repeating either leg of a reinvested dividend creates one fresh income and acquisition pair',()=>{
 const s=book();
 s.transactions=[row('seed','buy',{account:'b',symbol:'DEMO',units:2,price:10,fee:0,category:'Investment purchases'})];
 const first=T.earnings412(s,{kind:'dividend',source:'b',sourceAsset:'DEMO',receive:'reinvest',amount:4,buyUnits:.2,date,note:'Reinvest'},'first');
 assert.equal(first.records.length,2);
 const original=JSON.stringify(first.next);
 for(const t of first.records){
  const m=T.repeat54(first.next,t,today);
  assert.equal(m?.kind,'earnings106');assert(!m.event);
  const second=T.earnings412(first.next,m.draft,'second');
  assert.equal(second.records.length,2);
  assert.deepEqual(second.records.map(t=>t.earningsEventRole).sort(),['acquisition','income']);
  assert(second.records.every(t=>t.linkedEventId==='second'&&t.date===today));
  assert.equal(new Set(second.next.transactions.map(t=>t.id)).size,5);
  assert.equal(T.axis44Income(second.next,s.accounts,date,today).total,8);
  assert.equal(T.ledger(second.next,today).cash.b,T.ledger(first.next,today).cash.b);
  assert.equal(T.ledger(second.next,today).balances.b,T.ledger(first.next,today).balances.b+4);
  assert.equal(JSON.stringify(first.next),original);
 }
});
function previousPayment54(){
 const s=book();
 s.accounts.push({id:'pocket',name:'Test-Credit-Builder',type:'Savings',owner:'Alex',opening:11});
 const old=row('old','expense',{account:'pocket',category:'Debt principal repayment',amount:1,note:'Builder payment'});
 return classified(s,old,'Other Movement','Loans','Repayment Made');
}
test('Repeat a one-account Credit Builder payment as a new principal debit without inventing a bank transfer',()=>{
 const s=previousPayment54(),old=s.transactions[0],original=JSON.stringify(s);
 const m=T.repeat54(s,old,today);
 assert.equal(m.kind,'v89Loan');assert.equal(m.operation,'balancePayment');
 assert.equal(m.loan,'pocket');assert(!m.bank);
 assert.deepEqual(m.draft,{date:today,amount:1,note:old.note,copied181:date});
 const {next,t,created}=T.principal54(s,m.operation,{...m.draft,loan:m.loan,amount:2});
 assert.equal(created,false);assert.equal(next.accounts,s.accounts);
 assert.equal(t.date,today);assert.equal(t.account,'pocket');assert.equal(t.amount,2);
 assert.notEqual(t.id,old.id);assert.equal(t.to,undefined);assert.equal(t.destinationDate,undefined);
 assert.equal(next.transactions.length,2);assert.equal(cash(next,'a'),1000);assert.equal(cash(next,'pocket'),8);
 assert.deepEqual(T.v90Activity(next,t),{type:'Other Movement',category:'Loans',subcategory:'Repayment Made'});
 const totals=T.breakdown(next,next.transactions);
 assert.equal(totals.income,0);assert.equal(totals.expense,0);assert.equal(totals.nonOperatingOut,3);
 assert.equal(T.repeat54(JSON.parse(JSON.stringify(next)),t,today).operation,'balancePayment');
 assert.equal(JSON.stringify(s),original);assert.equal(T.validate(next),next);
 const fromBank=payment(s,'builder','pocket',1,{date:today});
 assert.equal(cash(fromBank.next,'a'),999);assert.equal(cash(fromBank.next,'pocket'),11);
 assert.equal(T.repeat54(fromBank.next,fromBank.t,today).operation,'builder');
});
test('Single-account payments require a compatible prior debit, an active account and sufficient balance on every affected day',()=>{
 const s=previousPayment54();
 const debit=(data,fields={})=>T.principal54(data,'balancePayment',{loan:'pocket',date:today,amount:1,...fields});
 assert.throws(()=>debit(s,{bank:'a'}),/existing Credit/);
 assert.throws(()=>debit(s,{destinationDate:today}),/existing Credit/);
 assert.throws(()=>debit(s,{loan:'a'}),/existing Credit/);
 assert.throws(()=>debit(s,{amount:1.002}),/positive/);
 assert.throws(()=>debit(s,{date:'2100-01-01'}),/date/);
 assert.throws(()=>debit(s,{amount:10.01}),/exceeds/);
 assert.equal(cash(debit(s,{amount:10}).next,'pocket'),0);
 const replenished=payment(s,'builder','pocket',10,{date:today}).next;
 assert.throws(()=>debit(replenished,{amount:11,date:'2025-01-01'}),/exceeds/);
 const modern=payment(book(),'builder','__builder',1);
 assert.throws(()=>debit(modern.next,{loan:modern.loan.id}),/previous balance/);
 for(const patch of [{closed:true},{archived:true},{type:'Loan'},{type:'Credit card'}]){
  const changed={...s,accounts:s.accounts.map(a=>a.id==='pocket'?{...a,...patch}:a)};
  assert.equal(T.repeat54(changed,s.transactions[0],today),null);
  assert.throws(()=>debit(changed),/previous balance/);
 }
 const reversal=classified(book(),row('reverse','income',{category:'Loan repayment reversal'}),'Other Movement','Loans','Repayment Reversal');
 assert.equal(T.repeat54(reversal,reversal.transactions[0],today),null);
 const bankOnly=classified(book(),row('unlinked','expense',{category:'Debt principal repayment'}),'Other Movement','Loans','Repayment Made');
 const m=T.repeat54(bankOnly,bankOnly.transactions[0],today);
 assert.equal(m.operation,'repay');assert.equal(m.bank,'a');assert(!m.loan);
});
test('V67.6 cash earnings, delayed transfer, fees and withholding stay linked',()=>{
 for(const kind of ['dividend','staking']){
  const s=book();
  if(kind==='staking')s.accounts[1].type='Crypto';
  s.transactions=[row('initial','buy',{account:'b',category:'Investment purchases',symbol:'DEMO',units:2,price:10,fee:0})];
  const input={source:'b',sourceAsset:'DEMO',kind,date,amount:'12.50',receive:'transfer',moveTo:'a',
   portion:'8.25',withheld:'1.50',charge:'0.25',sent:'2025-02-05',arrival:'2025-02-07'};
  const {next,records,leftover}=T.earnings412(s,input,'payment');
  assert.equal(records.length,4);
  assert.equal(leftover,2.5);
  assert.equal(cash(next,'a')-cash(s,'a'),8.25);
  assert.equal(T.ledger(next,'2025-02-06').cash.a,1000);
  assert.equal(T.ledger(next,today).cash.b-T.ledger(s,today).cash.b,2.5);
  assert.equal(T.axis44Income(next,s.accounts,date,today).total,12.5);
  const draft=T.draft412(next,'payment');
  assert.equal(draft.moveTo,'a');assert.equal(draft.arrival,input.arrival);
  assert.equal(T.method67(next,input).moveTo,'a');
  const clean=T.deleteTransactionRecords(next,records.map(t=>t.id));
  const edited=T.earnings412(clean,draft,'payment');
  assert.deepEqual(T.ledger(next,today),T.ledger(edited.next,today));
  for(const patch of [{moveTo:'b'},{portion:20},{arrival:date},{charge:-1},{withheld:15}]){
   assert.throws(()=>T.earnings412(s,{...input,...patch},'bad'));
  }
  const partial=T.earnings412(s,{...input,receive:'reinvest',buyUnits:.825},'partial');
  assert.equal(partial.records.find(t=>t.type==='buy').amount,8.25);
  assert.equal(partial.leftover,2.5);
  assert.equal(T.draft412(partial.next,'partial').portion,8.25);
 }
});
test('V67 reviewed matching transfers keep arrival dates and avoid duplicate entries',()=>{
 const s=book();
 const a={id:'one',source:'a',kind:'out',date,amount:'20.00',note:'Transfer',other:''};
 const b={...a,id:'two',source:'b',kind:'in',date:'2025-02-05'};
 const [pair]=T.matches67(s,[a,b]);
 assert(pair);assert.equal(T.matches67(s,[a,b,{...b,id:'three'}]).length,0);
 const rows=T.group67([a,b],pair);
 assert.equal(rows.length,1);assert.equal(rows[0].checked,false);
 assert.equal(T.ungroup67(rows,rows[0]).length,2);
 const result=T.prepare20(s,[{...rows[0],checked:true,reviewed27:true}]);
 assert.equal(result.added.length,1);
 assert.equal(result.added[0].destinationDate,b.date);
 assert.equal(cash(result.next,'b'),20);
});

test('V75 earnings drafts use eligible assets and keep the ledger unchanged',()=>{
 const s=book();
 s.accounts[1].type='Crypto';
 s.transactions=[row('initial','buy',{account:'b',category:'Investment purchases',symbol:'DEMO',units:2,price:10,fee:0})];
 const before=JSON.stringify(s);
 const parse=line=>T.earningPhrase75(s,{},line,{},today);
 const transfer=parse('Yesterday $12.50 DEMO dividend at Broker transfer to Bank').draft;
 assert.deepEqual([transfer.source,transfer.sourceAsset,transfer.kind,transfer.amount,transfer.date,transfer.receive,transfer.moveTo],
  ['b','DEMO','dividend','12.5','2025-04-04','transfer','a']);
 assert.equal(T.earnings412(s,transfer,'quick75').records.filter(t=>t.type==='transfer').length,1);
 const stake=parse('$5 DEMO staking at Broker reinvest 0.25 units').draft;
 assert.deepEqual([stake.kind,stake.sourceAsset,stake.receive,stake.buyUnits],['staking','DEMO','reinvest','0.25']);
 assert.ok(parse('0.25 DEMO staking reward').error);
 assert.equal(parse('$10 DEMO dividend at Broker transfer half to Bank').draft.portion,'5');
 assert.equal(parse('$10 DEMO dividend at Broker transfer $4 to Bank').draft.portion,'4');
 assert.ok(parse('$10 DEMO dividend at Broker transfer $15 to Bank').error);
 assert.equal(parse('$3 interest at Bank').draft.source,'a');
 assert.equal(parse('$9 UNKNOWN dividend at Broker').draft.sourceAsset,'');
 assert.equal(parse('DEMO dividend at Broker'),null);
 assert.ok(parse('$5 dividend $1 fee').error);
 assert.equal(JSON.stringify(s),before);
 const other={...s,accounts:[...s.accounts,{...s.accounts[0],name:'North Savings',id:'x'},{...s.accounts[0],name:'North Checking',id:'y'}]};
 assert.equal(T.earningPhrase75(other,{},'$4 interest at North',{},today).draft.source,'');
});
