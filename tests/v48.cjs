// Synthetic regressions for the independent review of V47.2.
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
const account=(id,name,type,owner='Alex')=>({id,name,type,owner,opening:1000});
const broker=account('p','Coinbase','Crypto'), cash=account('c','Coinbase Cash','Checking');
const bank=account('b','Bank','Checking','Jamie');
const date='2025-02-01', end='2025-02-28', jan='2025-01-31';
const transfer=(sourceDay,receiptDay)=>({
 id:'wire',date:sourceDay,destinationDate:receiptDay,type:'transfer',account:'b',to:'p',
 amount:80,note:'Moving cash',category:'Internal transfers'
});
const nodes=x=>x&&typeof x==='object'?[x,...x.children.flat(Infinity).flatMap(nodes)]:[];
const text=x=>x&&typeof x==='object'?x.children.map(text).join(' '):typeof x==='string'?x:'';
function view(data,state={}){
 const app=Object.create(window.FolioApp.prototype);
 app.state={data,...state};
 app.setState=patch=>Object.assign(app.state,patch);
 return app;
}

test('Concurrent sync preserves a household rename, IDs and independent edits in both directions',()=>{
 const base=T.household40({...empty(),accounts:[broker]}, {mode:'individual'});
 const renamed=T.household40(base,{person0:'River',mode:'individual',interface:'simple'});
 const other={...base,plan:{...base.plan,monthly:700}};
 const before=JSON.stringify([base,renamed,other]);
 for(const [left,right] of [[renamed,other],[other,renamed]]){
  const result=S.merge(base,left,right);
  assert.deepEqual(result.household40,renamed.household40);
  assert.equal(result.accounts[0].owner,result.household40.members[0].name);
  assert.equal(result.accounts[0].ownerId40,base.household40.members[0].id);
  assert.equal(result.plan.monthly,700);
  T.validate(result);
 }
 assert.equal(JSON.stringify([base,renamed,other]),before);
 assert(!Object.hasOwn(S.merge(empty(),empty(),empty()),'household40'));
});

test('Diverging household settings and stale owner links must stop an automatic merge',()=>{
 const base=T.household40({...empty(),accounts:[broker]},{mode:'individual'});
 const left=T.household40(base,{mode:'individual',interface:'simple'});
 const right=T.household40(base,{mode:'shared',person:'Jamie'});
 assert(S.mergePlan(base,left,right).conflicts.some(x=>x.key==='household40'&&!x.canResolve));
 assert.throws(()=>S.merge(base,left,right),/conflict/i);
 const renamed=T.household40(base,{mode:'individual',person0:'River'});
 const added={...base,accounts:[...base.accounts,{...cash,ownerId40:base.household40.members[0].id}]};
 assert.throws(()=>S.merge(base,renamed,added),/conflict/i);
});

test('All history starts with received funds and earlier income paid outside the brokerage',()=>{
 const s={...empty(),accounts:[broker,bank],transactions:[transfer(date,jan)]};
 const early=T.result41(s,[broker],'all',end);
 assert.equal(early.from,jan);
 assert.equal(early.net,80);
 assert.equal(early.gain,0);
 assert.equal(T.result41(s,[broker],'all',jan).net,80);
 const late={...s,transactions:[transfer(jan,date)]};
 assert.equal(T.result41(late,[broker],'all',end).from,date);
 const dividend={id:'payout',type:'income',account:'b',date:'2025-01-12',note:'Dividend',
  category:'Dividends',amount:11,earningsSourceAccount:'p',earningsKind:'dividend',earningsAttribution:'explicit'};
 const paid={...late,accounts:[broker,{...bank,owner:broker.owner}],transactions:[dividend,...late.transactions]};
 const all=T.result41(paid,[broker],'all',end);
 assert.equal(all.from,dividend.date);
 assert.equal(all.gain,11);
 assert.equal(T.timeline41(paid,all).gains.at(-1),11);
 assert.equal(T.result41(paid,[broker],'all',end,true).gain,0);
});

test('Trends includes each owner’s posting month and keeps transfers out of savings',()=>{
 for(const [sent,received] of [[jan,date],[date,jan]]){
  const s={...empty(),accounts:[broker,bank],transactions:[transfer(sent,received)]};
  const household=T.trendModel47(s,{},end);
  assert.deepEqual(household.rows.map(r=>r.count),[1,1]);
  for(const [owner,day,delta] of [['Alex',received,80],['Jamie',sent,-80]]){
   const z={householdOwner:owner,analyticsFrequency:'custom'};
   const {current}=T.trendModel47(s,z,end);
   assert.equal(current.from,day);
   assert.equal(current.count,1);
   assert.equal(current.savings,0);
   assert.deepEqual(T.cashRows25(s,z,current.from,end).map(r=>r.value),[delta]);
   const other=day===date?jan:date;
   const filter={activityOwner:owner,activityFrom:day,activityTo:day};
   assert.equal(T.v83ActivityRows(s,filter).length,1);
   assert.equal(T.v83ActivityRows(s,{...filter,activityFrom:other,activityTo:other}).length,0);
  }
  assert.equal(T.trendModel47(s,{analyticsFrequency:'custom'},end).current.count,1);
 }
 const s={...empty(),accounts:[broker,bank],transactions:[transfer(date,date)]};
 assert.equal(T.trendModel47(s,{},end).current.count,1);
});

test('A parent schedule appears once in forecast, calendar and management, with the stored ID on edit',()=>{
 const start=C.shift(new Date().toLocaleDateString('en-CA'),2);
 const bill={id:'bill',name:'Harbor invoice',account:'p',kind:'expense',amount:61,frequency:'once',start,paused:false};
 const s=T.household40(empty(),{mode:'shared',person:'Alex',partner:'Jamie'});
 s.accounts=[broker,cash,bank];
 s.cashFlowSchedules=[bill,{...bill,id:'missing',account:'gone',name:'Missing source'}];
 const before=JSON.stringify(s);
 const app=view(s,{cashflowAccount:'c',flow181:'calendar',cashflowCalendarMonth:start.slice(0,7),cashflowCalendarDay:start});
 const p=T.axis14Projection(s,app.state);
 assert.equal(p.outflow,61);
 assert.equal(T.axis14Projection(s,{cashflowAccount:'p'}).account,'c');
 assert.equal(p.events.length,1);
 assert.equal(p.invalid.length,0);
 assert.equal(T.axis14Projection(s,{}).invalid.length,1);
 const tree=app.cashflow();
 assert.match(text(tree),/Scheduled on selected day\s+1/);
 assert.match(text(view(s,{cashflowAccount:'c',flow181:'recurring'}).cashflow()),/Manage schedules · 1/);
 nodes(tree).find(n=>n.tag==='button'&&text(n)==='Edit schedule').props.onClick();
 assert.equal(app.state.cashflowDraft.account,'p');
 const form=app.cashflow();
 const select=nodes(form).find(n=>n.tag==='select'&&n.props.name==='account');
 assert.equal(select.props.defaultValue,'p');
 const full=text(view(s,{flow181:'recurring'}).cashflow());
 assert.match(full,/Manage schedules · 2/);
 assert.match(full,/Missing source/);
 assert.equal(JSON.stringify(s),before);
});

test('An unrelated purchase does not release a bill reserve just because the amount matches',()=>{
 const bill={id:'power',name:'Power company',account:'b',kind:'expense',amount:90,frequency:'once',start:date,paused:false};
 const expense={...bill,id:'expense',type:'expense',date,note:'Grocery shop',category:'Groceries'};
 const s={...empty(),accounts:[bank],cashFlowSchedules:[bill],transactions:[expense]};
 assert.equal(T.axis110CashBase(s,date).obligations,90);
 const paid={...s,transactions:[{...expense,note:' POWER company  '}]};
 assert.equal(T.axis110CashBase(paid,date).obligations,0);
 assert.equal(T.axis110CashBase({...s,cashFlowSchedules:[{...bill,skip:[date]}]},date).obligations,0);
});

test('Import detects close same-merchant amounts within one batch and holds canceled payments',()=>{
 const rows=T.csv28('Date,Description,Amount,Status\n01/01/25,Shop,-100,Posted\n01/08/25,Shop,-101,Posted\n01/09/25,Other,-100.50,Canceled\n01/17/25,Shop,-100.75,Posted',end,'b').rows;
 const flags=T.duplicates20({...empty(),accounts:[bank]},rows);
 assert.deepEqual(rows.map(r=>flags.has(r.id)),[false,true,false,false]);
 assert.match(flags.get(rows[1].id),/row 1/);
 assert(T.flagged27(rows[2]));
 assert(!T.flagged27(rows[0]));
});

test('Receipt day is selectable under the receiving owner, also across years and in search',()=>{
 const t=transfer('2024-12-31','2025-01-02');
 const s={...empty(),accounts:[broker,bank],transactions:[t]};
 const scope={activityOwner:'Alex',activityCalendarDay:t.destinationDate,activitySearch:t.destinationDate};
 T.axis140MarkRevision(s);
 const calendar=T.axis151ActivityCalendar(s,scope,'2025-01',end);
 assert.deepEqual(calendar.selected.rows,[t]);
 assert.equal(calendar.selected.net,0);
 assert.equal(T.axis151ActivityCalendar(s,{activityOwner:'Alex'},'2024-12',end).total.count,0);
 const household=T.trendModel47(s,{analyticsFrequency:'year'},end);
 assert.deepEqual(household.rows.map(r=>[r.key,r.count]),[['2024',1],['2025',1]]);
 assert.deepEqual(T.v83ActivityRows(s,{activityYear:'all'}),[t]);
 assert.equal(T.trendModel47(s,{analyticsFrequency:'custom',analyticsFrom:date},end).current.count,0);
});

test('Restricted and missing schedule sources stay reviewable without blocking unrelated accounts',()=>{
 const start='2025-02-02',bill={id:'bill',name:'Rent',kind:'expense',account:'c',amount:75,frequency:'once',start,paused:false};
 const s={...empty(),accounts:[bank,{...cash,cashEligible:false}],cashFlowSchedules:[bill]};
 const before=JSON.stringify(s);
 const invalid=rows=>T.axis14Projection({...s,cashFlowSchedules:rows},{},date).invalid.map(x=>x.id);
 assert.deepEqual(invalid([bill]),['bill']);
 assert.deepEqual(invalid([{...bill,paused:true}]),[]);
 assert.deepEqual(invalid([{...bill,skip:[start]}]),[]);
 assert.deepEqual(invalid([{...bill,start:'2025-04-30'}]),[]);
 assert.equal(T.axis14Projection(s,{cashflowAccount:'b'},date).invalid.length,0);
 assert.equal(T.axis110CashBase(s,date).invalid,1);
 const app=view(s,{flow181:'recurring',cashflowDraft:bill});
 const source=nodes(app.cashflow()).find(n=>n.tag==='select'&&n.props.name==='account');
 assert.equal(source.props.defaultValue,'');
 assert.match(text(source),/Choose a replacement/);
 assert.equal(JSON.stringify(s),before);
});

test('Near matches respect cent and date boundaries and require explicit inclusion',()=>{
 const s=T.household40(empty(),{person:'Jamie',mode:'individual'});
 s.accounts=[bank];
 const r={id:'a',kind:'expense',date,source:'b',amount:'50',note:'Coffee',checked:true,category:'Home',sub:'Rent'};
 const flags=(patch={})=>T.duplicates20(s,[r,{...r,id:'b',...patch}]);
 assert(flags({amount:'51',note:'Coffee ref ABC123'}).has('b'));
 assert(!flags({amount:'51.01'}).has('b'));
 for(const [lo,hi,warn] of [[50,51,true],[50,51.01,false],[150,152,true],[150,152.01,false]]){
  for(const [first,next] of [[lo,hi],[hi,lo]]){
   const saved={id:'prior',type:'expense',account:'b',amount:first,note:r.note,date,category:'Home'};
   const incoming={...r,id:'b',amount:String(next)};
   assert.equal(T.duplicates20({...s,transactions:[saved]},[incoming]).has('b'),warn,'saved '+first+' vs '+next);
   assert.equal(T.duplicates20(s,[{...r,amount:String(first)},incoming]).has('b'),warn,'batch '+first+' vs '+next);
  }
 }
 assert(!flags({amount:'51',date:'2025-02-09'}).has('b'));
 assert(!flags({amount:'51',note:'Breakfast'}).has('b'));
 assert(flags({note:'Breakfast'}).has('b'));
 const second={...r,id:'b',amount:'51'};
 assert.throws(()=>T.prepare20(s,[r,second]),/possible duplicate/);
 assert.equal(T.prepare20(s,[r,{...second,override:true}]).next.transactions.length,2);
 for(const status of ['Canceled','Cancelled','Voided','Processing','Reversed']){
  const [hold]=T.parse20([status+' transactions','02/01/25','Coffee -$50.00'].map(text=>({text,confidence:98})),end,'b',1);
  assert(hold.onHold);
  assert.throws(()=>T.prepare20(s,[{...r,onHold:true}]),/Confirm the warning/);
 }
 assert.equal(s.transactions.length,0);
});
