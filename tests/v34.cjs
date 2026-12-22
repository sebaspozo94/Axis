// Synthetic ledger only.
const assert=require('node:assert/strict');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisCashFlow:require('../cashflow'),AxisAutomation:require('../automation'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),FolioVault:{linked:()=>false}};
require('../app');const T=window.FolioLedgerTest, empty=window.FolioEmpty;
const a=(id,name,type,opening,owner="Sebastian")=>({id,name,type,opening,owner});
const t=(id,date,type,account,amount,category,extra={})=>({id,date,type,account,amount,category,note:'',...extra});
const H={Income:{Employment:['Salary'],Investments:['Lending','Staking','Interest','Dividends']},Expense:{Home:['Rent']},'Other Movement':{'Internal Transfer':['Between Accounts'],Investments:['Buy','Sell']}};
const symbol='SIRLOINUSDC',s=empty(),date='2026-12-01';
s.accounts=[a('p','Coinbase','Crypto',4000),a('cash','Coinbase Cash','Checking',1000)];
s.transactions=[t('lend','2026-10-01','buy','p',3000,'Investment purchases',{symbol,units:3000,price:1,fee:0}),t('btc','2026-10-01','buy','p',1000,'Investment purchases',{symbol:'BTC',units:.02,price:50000,fee:0}),t('mark','2026-11-01','price','p',0,'Market price observation',{symbol,units:0,price:1.005,fee:0})];
s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:H.Income,expense:H.Expense},v7_0_reorganization:{},records:[]};
T.validate(s);
const day='2026-12-21',z={householdOwner:''};
function fixture(amount,stale=false){
 const x=structuredClone(s);
 x.accounts[0].opening=amount+1700;
 x.transactions[0].amount=x.transactions[0].units=amount;
 x.transactions[2].date=stale?'2026-12-01':day;
 x.transactions[2].price=1;
 x.transactions.push(t('eth',day,'buy','p',600,'Investment purchases',{symbol:'ETH',price:100,units:6,fee:0}),
 t('alt',day,'buy','p',100,'Investment purchases',{symbol:'ALT',price:100,units:1,fee:0}),
 t('quote',day,'price','p',0,'Market price observation',{symbol:'BTC',price:50000,units:0,fee:0}));
 T.validate(x);
 return x;
}
for(const x of [fixture(3000),fixture(1000),fixture(3000,true)]){
 const r=T.axis23Risk(T.marketSnapshot34(x,z,day)),brief=T.axis90Brief(x,day,z).items;
 const alert=brief.find(y=>y.id==='concentration');
 assert.equal(r.invested,1700);
 assert.equal(alert.value,'58.8%');
 assert.match(alert.title,/BTC/);
 assert.equal(r.rows[0].symbol,'BTC');
 assert(!brief.some(y=>y.id==='prices'));
}
const x=fixture(3000,true),group=T.groups29(x)[0];
const stale=structuredClone(x);
stale.transactions.at(-1).note='Quote time UTC: 2026-12-10T15:00:00Z | Daily snapshot';
assert.equal(T.v111QuoteInfo(stale,'BTC',day).age,11);
assert.equal(T.coverage27(stale,z,day).stale,1);
assert.match(T.axis90Brief(stale,day,z).items.find(y=>y.id==='prices').detail,/BTC/);
const merged=T.mergeAccounts(x,['cash'],'p'),inside=structuredClone(x);
inside.accounts.pop();inside.accounts[0].opening+=1000;
for(const y of [x,merged,inside]){
 const before=JSON.stringify(y);
 assert.equal(T.axis121HealthSummary(y,z,day).cash,1000);
 assert.equal(T.axis14Projection(y,z,day).start,1000);
 assert.equal(T.axis110CashBase(y,day).cash,1000);
 assert.equal(T.axis14Scope(y,{householdOwner:'Claudia'}).length,0);
 assert.equal(T.importAccounts34(y).length,1);
 assert.equal(T.importAccounts34(y)[0][0],y===inside?'p':'cash');
 assert(T.importAccounts34(y,true).some(([id])=>id===group.v.id));
 assert.equal(T.v89AccountOptions(y,z).filter(a=>a.label.includes('Coinbase')).length,1);
 assert(T.v89AccountOptions(y,{activityAdvanced:true}).some(a=>a.value===group.v.id));
 assert.equal(JSON.stringify(y),before);
 const restricted=structuredClone(y);restricted.accounts[0].cashEligible=false;
 assert.equal(T.axis121HealthSummary(restricted,z,day).cash,0);
}
for(const shares of ['',2.54]){
 const id='earnings:test34',data=T.reward332(merged,{source:group.v.id,date:day,method:'reinvest',targetAsset:symbol,shares,amount:'2.54',rewardSource:'payout'},id).next;
 const rows=data.transactions.filter(t=>t.linkedEventId===id),old=rows.find(t=>t.type==='buy');
 const draft=T.v106EventDraft(data,id),base=T.deleteTransactionRecords(data,rows.map(t=>t.id));
 const revised=T.reward332(base,{...draft,note:'Updated description'},id,old).next;
 assert.deepEqual(T.ledger(revised,day).balances,T.ledger(data,day).balances);
 assert.deepEqual(revised.transactions.filter(t=>t.linkedEventId===id).map(t=>t.id),rows.map(t=>t.id));
 assert.equal(T.v111QuoteInfo(revised,symbol,day).stale,!shares);
 assert.equal(T.v106EventDraft(revised,id).rewardSource,'payout');
 assert.deepEqual(T.v106EventDraft(revised,id).vault34,draft.vault34);
}
for(const [spent,expected] of [[87,'ok'],[89.99,'ok'],[90,'near'],[100,'near'],[100.01,'over']]){
 const budget=empty();budget.accounts=[a('bank','Bank','Checking',1000)];budget.budgets=[{category:'Groceries',limit:100}];
 budget.transactions=[t('expense',day,'expense','bank',spent,'Groceries')];
 assert.equal(T.budgetStatus34({spent,limit:100}),expected);
 assert.equal(T.axis90Brief(budget,day,z).items.find(t=>t.id==='budget')?.priority,expected==='ok'?undefined:expected==='near'?1:0);
}
console.log('PASS consistent market exposure, quote age, account selectors, cash, reward edits and budget thresholds');

// V34.1. Use both storage layouts and preserve the underlying posting IDs.
for(const layout of [merged,inside]){
 const y=structuredClone(layout);
 y.accounts[0].name='I-Coinbase';delete y.accounts[0].aliases;
 y.goals=[{id:'g',name:'Goal',target:5000,saved:0,linkedAccount:'p'}];
 if(y.accounts.length>1)y.goals.push({...y.goals[0],id:'other',name:'Other',linkedAccount:'cash'});
 T.validate(y);T.axis140MarkRevision(y);
 const before=JSON.stringify(y);
 assert.equal(T.groups29(y).length,1);
 assert.equal(T.importAccounts34(y).length,1);
 assert.equal(T.axis121HealthSummary(y,z,day).lending.value,3000);
 assert.equal(T.axis110CashBase(y,day).linkedGoals,1000);
 for(const goal of T.axis43GoalRows(y,day)){
  assert.equal(goal.saved,5700);assert(goal.complete);
  assert.equal(goal.overlap,y.goals.length>1);
 }
 for(const [amount,balance] of [[200,800],[1200,-200]]){
  const d={...y,transactions:[...y.transactions,t('buy',day,'buy','p',amount,'Investment purchases',{symbol:'ETH',units:amount/100,price:100,fee:0})]};
  T.validate(d);T.axis140MarkRevision(d);
  const check=window.FolioV7.health(d,day,T.v7API);
  assert.deepEqual(check.cashDiff,[]);
  assert.deepEqual(check.negativeCash.map(a=>[a.account,a.cash]),balance<0?[['p',balance]]:[]);
  const q=T.axis23Risk(T.marketSnapshot34(d,z,day));
  assert.equal(q.margin,Math.max(0,-balance));
  const h=T.axis121HealthSummary(d,z,day);
  assert.equal(h.available,balance);
  assert.equal(T.axis14Projection(d,z,day).start,balance);
  assert.equal(T.axis121HealthSummary(d,{householdOwner:'Claudia'},day).cash,0);
  assert.equal(T.axis121HealthSummary(d,z,'2026-12-20').cash,1700);
  assert.equal(T.axis43GoalRows(d,day)[0].saved,5700);
 }
 for(const status of ['archived','closed']){
  const d=structuredClone(y);
  d.accounts[0]=T.v111AccountStatus(d,d.accounts[0],status,'',day);
  T.validate(d);T.axis140MarkRevision(d);
  assert.equal(T.axis110CashBase(d,day).cash,0);
  assert.deepEqual(T.importAccounts34(d,true),[]);
  assert(!T.v105AccountGroups(d).flatMap(g=>g[1]).length);
  assert.equal(T.axis43GoalRows(d,day)[0].saved,5700);
  const reopened={...d,accounts:d.accounts.map(a=>a.id==='p'?T.v111AccountStatus(d,a,'active'):a)};
  assert.equal(T.axis110CashBase(reopened,day).cash,1000);
 }
 const shared=[
  ()=>T.axis121HealthSummary(y,z,day),()=>T.axis43GoalRows(y,day),
  ()=>T.axis121BudgetSummary(y,z,'month','2026-12',day),
  ()=>T.axis44Income(y,y.accounts,date,day),()=>T.axis23Risk(T.marketSnapshot34(y,z,day))
 ];
 for(const read of shared)assert.strictEqual(read(),read());
 assert.equal(T.axis121HealthSummary(y,z,day).cash,1000);
 assert.equal(JSON.stringify(y),before);
}
assert.equal(T.budgetPct341(99.99,100),'99.99%');
assert.equal(T.budgetPct341(100.01,100),'100.01%');
assert.equal(T.budgetPct341(10000.01,10000),'>100%');
assert.equal(T.budgetPct341(8999.99,10000),'<90%');
assert.equal(T.budgetPct341(100,100),'100.0%');
assert.equal(T.rate341(.0001,true),'0.00%');
assert.equal(T.rate341(-.0001,true),'0.00%');
assert.equal(T.rate341(7.06),'7.06%');
assert.equal(T.priceChange341(.0035-.0033),'+$0.0002');
assert.equal(T.priceChange341(.0033-.0035),'-$0.0002');
assert.equal(T.date341(day),'Dec 21, 2026');
console.log('PASS V34.1 shared results, owner and date isolation, linked goals, settlement warnings, storage compatibility and precision');

// V35 uses the same spending history for a brokerage and its settlement component.
for(const layout of [merged,inside]){
 const d=structuredClone(layout);
 d.transactions.push(t('rent35','2026-09-01','expense','p',300,'Home'),
  t('second35','2026-10-20','expense',layout===merged?'cash':'p',60,'Home'));
 d.accounts.push(a('other','Other bank','Checking',500,'Claudia'));
 d.transactions.push(t('other35','2026-10-01','expense','other',90,'Home'));
 T.validate(d);T.axis140MarkRevision(d);
 const p=T.axis14Projection(d,z,day),owner=T.axis14Projection(d,{householdOwner:'Sebastian'},day);
 assert.equal(T.forecastHistory35(d,p),150);
 assert.equal(T.forecastHistory35(d,owner),120);
 assert.equal(T.forecastHistory35(d,T.axis14Projection(d,{cashflowAccount:owner.eligible[0].id},day)),120);
 assert.equal(owner.start,640);
 assert.equal(T.axis121HealthSummary(d,z,day).lending.value,3000);
 for(const status of ['archived','closed']){
  const archived={...d,accounts:d.accounts.map(a=>a.id==='p'?T.v111AccountStatus(d,a,status,'',day):a)};
  const h=T.axis121HealthSummary(archived,z,day);
  assert.equal(h.lending.value,0);
  assert.equal(h.netLiquidity,410);
  assert.equal(T.net(archived,day),T.net(d,day));
 }
}
assert.equal(T.duration35(231),'19.3 years');
assert.equal(T.duration35(6),'6.0 months');
assert.equal(T.duration35(null),'—');
for(const [intelTab,intelAnalysisTab,section] of [['accounts','','portfolio'],['risk','income','strategy'],['performance','risk','performance'],['analysis','rebalance','strategy'],['analysis','income','performance']])
 assert.equal(T.investmentView35({intelTab,intelAnalysisTab}).section,section);
console.log('PASS V35 scoped forecasts, inactive lending, duration and saved investment views');
