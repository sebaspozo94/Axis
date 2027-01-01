const assert=require('node:assert/strict');
global.window={AxisInvestment:require('../investment.js'),React:{createElement:(tag,props,...children)=>({tag,props,children}),Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js')};
require('../app.js');const T=window.FolioLedgerTest,s=window.FolioEmpty();s.accounts=[{id:'c',name:'Checking',type:'Checking',opening:2000},{id:'s',name:'Savings',type:'HYSA',opening:0},{id:'i',name:'Investment',type:'Brokerage',opening:0},{id:'cc',name:'Card',type:'Credit card',opening:0}];
const tx=(id,date,type,account,amount,category,extra={})=>({id,date,type,account,amount,category,note:'',...extra});s.transactions=[tx('1','2025-01-01','transfer','c',500,'Transfer',{to:'s'}),tx('2','2025-01-02','income','s',10,'Interest'),tx('3','2025-01-03','transfer','c',500,'Transfer',{to:'i'}),tx('4','2025-01-04','buy','i',100,'Investment purchases',{symbol:'VTI',units:10,price:10,fee:0}),tx('5','2025-12-31','price','i',0,'Price',{symbol:'VTI',units:0,price:12,fee:0}),tx('6','2026-01-01','transfer','c',100,'Transfer',{to:'s'}),tx('7','2026-01-02','income','s',5,'Interest'),tx('8','2026-01-03','transfer','c',100,'Transfer',{to:'i'}),tx('9','2026-01-04','sell','i',65,'Investment sales',{symbol:'VTI',units:5,price:13,fee:1}),tx('10','2026-01-05','income','i',4,'Dividends'),tx('11','2026-01-06','expense','i',3,'Financial Fees'),tx('12','2026-01-07','price','i',0,'Price',{symbol:'VTI',units:0,price:14,fee:0}),tx('13','2026-01-08','expense','cc',100,'Travel'),tx('14','2027-01-01','income','s',90,'Interest')];
const until='2026-12-12',rows=s.accounts,l=T.ledger(s,until),inv=new Set(['i']),before=JSON.stringify(s),year=T.v113DashboardReturns(s,rows,l,inv,'year',until),life=T.v113DashboardReturns(s,rows,l,inv,'lifetime',until);assert.equal(life.get('s'),15);assert.equal(year.get('s'),5);assert.equal(life.get('i'),35);assert.equal(year.get('i'),15);assert(!year.has('c')&&!year.has('cc'));assert.equal(JSON.stringify(s),before);assert.equal(T.v111Growth(s,{},l,'year',until).label,'YTD');console.log('PASS savings interest, investment gains, fees, deposits excluded, YTD, checking/credit excluded');

{
// Render the fixed 2026 YTD fixture in its reporting year.
const RealDate=Date;
global.Date=class extends RealDate {constructor(...args){super(...(args.length?args:['2026-12-20T12:00:00Z']))}};
const prefs=new Map([['folio-v111-period','year']]);global.localStorage={getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v)};
const app=Object.create(window.FolioApp.prototype),d=structuredClone(s);d.transactions=d.transactions.filter(t=>t.date<='2026-12-12');app.state={data:d,accountExpanded:{'Savings & HYSA':true,'Investments':true},dashboardAccountExpanded:{savings:true,investments:true},period:7};app.setState=()=>{};app.go=()=>{};app.openAccount=()=>{};
const nodes=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(nodes)]:[],labels=x=>nodes(x).map(n=>n.props?.['aria-label']).filter(v=>typeof v==='string'&&v.includes('net earnings and investment growth'));
const a=labels(app.accounts()),h=labels(app.overview());for(const v of ['YTD net earnings and investment growth +$5.00','YTD net earnings and investment growth +$15.00']){assert(a.includes(v+(v.endsWith('15.00')?'*':'')),JSON.stringify(a));assert(h.includes(v),JSON.stringify(h));}assert(!a.some(v=>v.startsWith('Lifetime')));
prefs.set('folio-v111-period','lifetime');app.state.period41='7';assert.deepEqual(labels(app.accounts()),a);const life=labels(app.overview());assert(life.includes('Lifetime net earnings and investment growth +$15.00'));assert(life.includes('Lifetime net earnings and investment growth +$35.00'));assert(!life.some(v=>v.startsWith('YTD')));assert.equal(JSON.stringify(s),before);console.log('PASS Accounts stay YTD independent of Investments and Dashboard preferences, with deposits excluded');
global.Date=RealDate;
}

{const F=require('../finance.js'),c=new Map();let count=0;assert.equal(F.boundedCache(c,'a',()=>++count,2),1);assert.equal(F.boundedCache(c,'a',()=>++count,2),1);F.boundedCache(c,'b',()=>2,2);F.boundedCache(c,'c',()=>3,2);assert(!c.has('a'));assert.equal(F.statementStatus({reconciledOn:'2026-10-01',reconciledBalance:100},100,'2026-12-14').status,'Older verification');assert.equal(F.statementStatus({reconciledOn:'2026-12-01',reconciledBalance:100},101,'2026-12-14').status,'Changed since verification');console.log('PASS bounded calculation cache and historical statement verification');}

{const F=require('../finance.js'),rows=F.changeViews([],{kind:'save',name:'My expenses',filters:{activityQuick:'expense',activitySearch:'Example',token:'must-not-store'}});assert.deepEqual(rows,[{name:'My expenses',filters:{activitySearch:'Example',activityQuick:'expense'}}]);assert.deepEqual(F.changeViews(rows,{kind:'remove',name:'My expenses'}),[]);assert.equal(F.changeViews(rows,{kind:'save',name:'My expenses',filters:{activityQuick:'income'}}).length,1);console.log('PASS named view filter whitelist and replacement');}

{const F=require('../finance.js'),old={id:'a',reconciledOn:'2026-01-31',reconciledBalance:100},next=F.recordStatement(old,'2026-02-28',120,'2026-03-01T00:00:00Z');assert.deepEqual(F.statementHistory(next).map(r=>[r.date,r.balance]),[['2026-02-28',120],['2026-01-31',100]]);assert.equal(F.statementHistory(F.recordStatement(next,'2026-02-28',120,'2026-03-02T00:00:00Z')).length,2);assert(!old.reconciliationHistory);const t={id:'tr',type:'transfer',account:'a',to:'b',date:'2026-01-01',destinationDate:'2026-01-03',amount:20};assert.equal(F.pendingTransfers([t],'2026-01-02',new Set(['a']))[0].direction,'Awaiting receipt');assert.equal(F.pendingTransfers([t],'2026-01-03',new Set(['a'])).length,0);console.log('PASS statement timeline preserves previous verification and delayed transfer posting');}

{const T=window.FolioLedgerTest,d=window.FolioEmpty();d.accounts=[{id:'cash',name:'Checking',type:'Checking',owner:'Sebastian',opening:100},{id:'debt',name:'Credit card',type:'Credit card',owner:'Sebastian',opening:-100},{id:'other',name:'Other checking',type:'Checking',owner:'Claudia',opening:50}];d.transactions=[{id:'one',date:'2026-12-14',account:'cash',type:'income',amount:20,category:'Salary',note:'test'},{id:'two',date:'2026-12-15',account:'debt',type:'expense',amount:10,category:'Dining',note:'test'}];const end='2026-12-15',b=JSON.stringify(d),m=T.axis80DistributionDetails(d,end,'year');assert.equal(m.get('cash').month,20);assert.equal(m.get('cash').last,'2026-12-14');assert.equal(m.get('debt').day,10);assert.equal(m.get('debt').month,10);assert.equal(m.get('debt').owed,true);assert.strictEqual(T.axis80DistributionDetails(d,end,'year'),m);const edit={...d,transactions:d.transactions.map(t=>t.id==='two'?{...t,amount:30}:t)};assert.equal(T.axis80DistributionDetails(edit,end,'year').get('debt').day,30);const z={period:7,householdOwner:'Sebastian'},model=T.axis80DashboardModel(d,z,end);assert.strictEqual(T.axis80DashboardModel(d,{...z,dashboardSelected:{Assets:'cash'}},end),model);assert.notStrictEqual(T.axis80DashboardModel(d,{...z,householdOwner:'Claudia'},end),model);const h=T.v6NetHistory(d,z);assert.deepEqual(h.vals,h.dates.map(date=>T.ledgerTotal(T.ledger(d,date),new Set(['cash','debt']))));assert.strictEqual(T.v6NetHistory(d,z),h);assert.equal(JSON.stringify(d),b);console.log('PASS distribution signed debt, balance movements, owner scope and immutable cache invalidation');}

 // V8.7 synthetic vault transfer: no migration, real cash destination and preserved shares.
 {
 const x=window.FolioEmpty(), day='2025-02-01', H={Income:{Employment:['Salary']},Expense:{Home:['Rent']},'Other Movement':{'Internal Transfer':['Between Accounts']}};
 x.accounts=[{id:'p',name:'Coinbase',type:'Crypto',opening:1000,owner:'Sebastian'},{id:'cash',name:'Coinbase Cash',type:'Checking',opening:200,owner:'Sebastian'},{id:'saving',name:'OnePay Savings',type:'HYSA',opening:0,owner:'Sebastian'}];
 const symbol="SIRLOINUSDC"; 
 const sym=T.lendingSymbol||symbol;
 x.transactions=[{id:'seed-vault',date:day,type:'buy',account:'p',amount:500,category:'Investment purchases',note:'Seed vault',symbol:sym,units:500,price:1,fee:0}];
 x.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:H.Income,expense:H.Expense},v7_0_reorganization:{},records:[]};
 const virtual='view:coinbase-lending:p', before=JSON.stringify(x);
 // V19 reconciles an existing position without adding any cash.
 const seed={...x,classificationMetadata:{...x.classificationMetadata,records:[{transaction_id:'seed-vault'}]}};
 const original=T.portableExport(seed).transactions[0];
 const quote={id:'obs',type:'price',account:'Coinbase',category:'Market price observation',amount:0,units:0,price:1.01,date:'2025-02-02',symbol:sym,fee:0,note:'Observation'};
 const doc={axis19Migration:{originals:[original],quote:quote.id},transactions:[original,quote],classification_metadata:{records:[
  {transaction_id:original.id,lending19:{kind:'deposit',usd:'500.003',date:day,amount:500}},
  {transaction_id:quote.id,lending19:{kind:'balance',date:quote.date,balance:505,reported:4.99}}
 ]}};
 const migrated=T.preview19(seed,doc).next,a=T.displayAccounts(migrated).find(a=>a.virtualLending);
 assert.equal(T.lending19(migrated,a).total,5);
 assert.equal(T.lending19(migrated,a).apy,null);
 const withMark={...migrated,transactions:[...migrated.transactions,{...quote,account:a.parent,id:'next-mark',date:'2025-03-04',price:1.012}]};
 const apy=T.lending19(withMark,a).apy;
 assert.equal(apy.days,31);assert.equal(apy.earned,6);assert.equal(apy.average,(500+30*505)/31);
 assert.equal(T.lending19(migrated,a).statement.reported,4.99);
 assert.equal(T.preview19(migrated,doc).next,migrated);
 assert.throws(()=>T.preview19({...seed,transactions:[{...x.transactions[0],note:'Changed'}]},doc),/Lending records changed/);
 assert.equal(T.ledger(migrated).cash.p,T.ledger(seed).cash.p);
 const next=T.axis87SaveLending(x,{account:virtual,to:'cash',amount:'100',date:'2025-02-02',note:'Withdrawal'},null,'test-withdraw');
 assert.equal(JSON.stringify(x),before);const l=T.ledger(next);assert.equal(l.cash.p,500);assert.equal(l.cash.cash,300);assert.equal(l.holdings.find(h=>h.symbol===sym).shares,400);assert.equal(T.axis87Draft(next,next.transactions.find(t=>t.id==='test-withdraw')).to,'cash');
 const edited=T.axis87SaveLending(next,{account:virtual,to:'saving',amount:'100',date:'2025-02-02',note:'Correct destination'},next.transactions.find(t=>t.id==='test-withdraw'),'test-withdraw');assert.equal(T.ledger(edited).cash.cash,200);assert.equal(T.ledger(edited).cash.saving,100);assert.equal(T.ledger(edited).cash.p,500);
 const deposit=T.axis87SaveLending(edited,{account:'cash',to:virtual,amount:'50',date:'2025-02-03',note:'Deposit'},null,'test-deposit');assert.equal(T.ledger(deposit).cash.cash,150);assert.equal(T.ledger(deposit).cash.p,500);assert.equal(T.ledger(deposit).holdings.find(h=>h.symbol===sym).shares,450);
 }
 
// V8.7 route IDs remain ordinary ledger records, with no virtual account persisted.

// V9.6: series must equal the ordinary transfer-first replay, including in-transit cash and quote changes.
{const fixture=structuredClone(s);fixture.transactions.push(tx('series-delayed','2026-01-09','transfer','c',31.25,'Transfer',{to:'s',destinationDate:'2026-01-12'}),tx('series-reverse','2026-01-13','transfer','s',12.34,'Transfer',{to:'c',destinationDate:'2026-01-10'}),tx('series-asset','2026-01-11','asset_transfer','i',0,'Asset transfer',{to:'s',symbol:'VTI',units:1,price:0,fee:0}));const dates=['2024-12-31','2025-01-03','2025-01-04','2025-12-31','2026-01-04','2026-01-09','2026-01-10','2026-01-11','2026-01-12','2026-01-13','2026-01-13','2027-01-01'];const before=JSON.stringify(fixture);assert.deepEqual(T.axis96LedgerSeries(fixture,dates),dates.map(d=>T.ledger(fixture,d)));assert.deepEqual(T.axis96LedgerSeries(fixture,dates.slice().reverse()),dates.slice().reverse().map(d=>T.ledger(fixture,d)));const fractional=structuredClone(fixture);fractional.transactions.find(t=>t.type==='buy').fee=.005;assert.deepEqual(T.axis96LedgerSeries(fractional,dates),dates.map(d=>T.ledger(fractional,d)));assert.equal(JSON.stringify(fixture),before);console.log('PASS V9.6 exact history parity including delayed transfers, trades, duplicates and fractional-cent fallback');}
{const fixture=structuredClone(s);const start=Date.parse('2025-01-01');for(let i=0;i<6000;i++){const date=new Date(start+Math.floor(i/12)*86400000).toISOString().slice(0,10);fixture.transactions.push(tx('perf-'+i,date,i%3?'expense':'income','c',i%7+1.25,'Synthetic'));}const dates=Array.from({length:366},(_,i)=>new Date(start+i*86400000).toISOString().slice(0,10));const a=performance.now(),expected=dates.map(d=>T.ledger(fixture,d)),b=performance.now(),actual=T.axis96LedgerSeries(fixture,dates),c=performance.now();assert.deepEqual(actual,expected);console.log('PASS V9.6 synthetic history benchmark: '+fixture.transactions.length+' records, '+dates.length+' points, repeated '+(b-a).toFixed(1)+' ms, batched '+(c-b).toFixed(1)+' ms');}

{const d=structuredClone(s),date='2026-02-01';for(let i=0;i<6000;i++)d.transactions.push(tx('v14-perf-'+i,'2025-12-01',i%3?'expense':'income','c',i%9+1.25,'Synthetic'));const before=JSON.stringify(d),count=40,a=performance.now();let expected;for(let i=0;i<count;i++)expected=T.ledger(d,date);const b=performance.now();T.axis140MarkRevision(d);let actual;for(let i=0;i<count;i++)actual=T.ledger(d,date);const c=performance.now();assert.deepEqual(actual,expected);actual.cash.c=999;actual.holdings.forEach(h=>h.value=999);assert.deepEqual(T.ledger(d,date),expected);const edit={...d,transactions:[...d.transactions,tx('v14-edit','2026-01-01','income','c',25,'Synthetic')]};assert.equal(T.ledger(edit,date).cash.c,expected.cash.c+25);T.axis140MarkRevision(edit);assert.equal(T.ledger(edit,date).cash.c,expected.cash.c+25);assert.equal(JSON.stringify(d),before);console.log('PASS V14 view revision replay cache: '+d.transactions.length+' records, '+count+' requests, uncached '+(b-a).toFixed(1)+' ms, cached '+(c-b).toFixed(1)+' ms; exact result, copy isolation and edit invalidation');}

// V19.1 • Savings tracks the interest source, excluding funding, future and unrelated income.
{
 const s=window.FolioDemo(),source=s.accounts.find(a=>a.id==='b');
 const payment={id:'paid',date:'2025-01-05',type:'income',amount:1.25,category:'Interest',account:'b',note:''};
 s.transactions.push(payment,{...payment,id:'elsewhere',date:'2025-02-01',amount:2,account:'a',earningsSourceAccount:'b',earningsKind:'interest',earningsAttribution:'explicit'},
 {...payment,id:'later',date:'2025-04-30'},{...payment,id:'transfer',type:'transfer',account:'a',to:'b',category:'Transfer',amount:250});
 const x=T.savings191(s,source,'2025-03-01');
 assert.equal(x.total,3.25);assert.deepEqual(x.series.map(p=>p.value),[1.25,3.25]);
 assert.deepEqual(x.months,[['2025-02',2],['2025-01',1.25]]);
}
{
 const d=window.FolioEmpty(),year=new Date().getFullYear(),jan=year+'-01-01',prev=(year-1)+'-12-31';
 d.accounts=[{id:'a',name:'Cash',owner:'Sebastian',type:'Checking',opening:100},{id:'b',name:'Savings',owner:'Claudia',type:'Savings',opening:300}];
 d.transactions=[tx('start',jan,'income','a',25,'Income'),tx('other',jan,'expense','b',10,'Food'),tx('future',(year+1)+'-01-01','income','a',4000,'Income')];
 for(const period of ['all','ytd']){
  const h=T.v6NetHistory(d,{period}),owner=T.v6NetHistory(d,{period,householdOwner:'Sebastian'});
  assert.equal(h.dates[0],prev);assert.equal(h.vals[0],400);assert.equal(h.vals.at(-1),415);
  assert.equal(owner.vals.at(-1)-owner.vals[0],25);
 }
 assert.deepEqual(T.historyCompute(d,'custom',jan,jan).vals,[400,415]);
 console.log('PASS opening balances include the first day, isolate owners and exclude future activity');
}
{
 const d=window.FolioEmpty(),day=i=>new Date(Date.UTC(2024,0,i+1)).toISOString().slice(0,10);
 d.accounts=['a','b','c'].map(id=>({id,name:id,type:'Checking',opening:1000}));
 d.transactions=Array.from({length:730},(_,i)=>tx('t'+i,day((i*17)%365),'transfer',i%2?'a':'b',i%11+0.23,'Transfer',{to:'c',destinationDate:day((i*17)%365+i%9-4)}));
 const dates=Array.from({length:375},(_,i)=>day(i-5)),series=T.axis96LedgerSeries(d,dates);
 assert.deepEqual(series,dates.map(date=>T.ledger(d,date)));
 assert(series.every(p=>T.ledgerTotal(p)===3000));
 console.log('PASS all 375 daily balances and clearing entries for overlapping early and delayed transfers');
}
