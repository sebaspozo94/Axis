const assert=require('node:assert/strict'),C=require('../cashflow.js');
const sched=(id,kind,account,amount,start,frequency='monthly',extra={})=>({id,name:id,kind,account,amount,start,frequency,paused:false,...extra});
const rent=sched('Rent','expense','checking',1000,'2026-01-31');
assert.deepEqual(C.expand(rent,'2026-02-01','2026-04-30').map(x=>x.date),['2026-02-28','2026-03-31','2026-04-30']);
assert.deepEqual(C.expand({...rent,skip:['2026-03-31']},'2026-02-01','2026-04-30').map(x=>x.date),['2026-02-28','2026-04-30']);
assert.deepEqual(C.expand({...rent,paused:true},'2026-02-01','2026-04-30'),[]);
assert.equal(C.occurrence(sched('Leap','income','checking',1,'2024-02-29','yearly'),1),'2025-02-28');
assert.equal(C.occurrence(sched('Pay','income','checking',1,'2026-01-01','biweekly'),2),'2026-01-29');
assert.equal(C.expand(sched('Once','expense','checking',1,'2026-01-01','once'),'2026-02-01','2026-03-01').length,0);
const rows=[sched('Salary','income','checking',2000,'2026-01-15','once'),sched('Rent','expense','checking',900,'2026-01-02','once'),sched('Card payment','transfer','checking',200,'2026-01-03','once',{to:'card'}),sched('Move savings','transfer','checking',300,'2026-01-20','once',{to:'savings'}),sched('Invest','transfer','checking',100,'2026-01-21','once',{to:'broker'}),sched('Missing','expense','gone',50,'2026-01-01','once')];
C.validate(rows);assert.throws(()=>C.validate([rows[0],rows[0]]));assert.throws(()=>C.validate([{...rows[0],amount:-1}]));assert.throws(()=>C.validate([{...rows[0],start:'2026-02-30'}]));
const balances={checking:1000,savings:500,card:-200,broker:5000},known=Object.keys(balances),before=JSON.stringify(rows);
let r=C.forecast(rows,balances,'2026-01-01','2026-01-31',['checking','savings'],known);assert.equal(r.start,1500);assert.equal(r.end,2300);assert.equal(r.inflow,2000);assert.equal(r.outflow,1200);assert.equal(r.low,400);assert.equal(r.invalid.length,1);
r=C.forecast(rows,balances,'2026-01-01','2026-01-31',['checking'],known);assert.equal(r.start,1000);assert.equal(r.end,1500);assert.equal(r.low,-100);assert.equal(r.firstShortfall,'2026-01-03');assert.equal(JSON.stringify(rows),before);
let obs=['2026-09-15','2026-10-15','2026-11-15'].map(date=>({date,kind:'income',account:'checking',name:'Payroll',amount:2000}));let c=C.candidates(obs,'2026-12-01');assert.equal(c.length,1);assert.equal(c[0].start,'2026-12-15');assert.equal(c[0].frequency,'monthly');
console.log('PASS recurrence, leap dates, skip/pause, cash boundaries, card payments, cash shortfall, candidate detection and immutability');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),AxisCashFlow:C,AxisAutomation:require('../automation.js'),FolioVault:{linked:()=>false}};
require('../app.js');require('../sync.js');const T=window.FolioLedgerTest,s=window.FolioEmpty();
s.accounts=[{id:'checking',name:'Checking',type:'Checking',opening:1000,owner:'Sebastian'},{id:'savings',name:'Savings',type:'HYSA',opening:500,owner:'Sebastian'},{id:'card',name:'Credit card',type:'Credit card',opening:-200,owner:'Sebastian'},{id:'broker',name:'Broker',type:'Brokerage',opening:5000,owner:'Sebastian'},{id:'other',name:'Other checking',type:'Checking',opening:50,owner:'Claudia'}];
s.cashFlowSchedules=rows;const p=T.axis14Projection(s,{householdOwner:'Sebastian',cashflowHorizon:30},'2025-12-31');assert.equal(p.start,1500);assert.equal(p.end,2300);assert.equal(p.eligible.length,2);
const old=window.FolioEmpty(),a={...old,cashFlowSchedules:[rows[0]]},b={...old,cashFlowSchedules:[rows[1]]},merged=window.FolioSync.merge(old,a,b);assert.equal(merged.cashFlowSchedules.length,2);assert.throws(()=>window.FolioSync.merge(a,{...a,cashFlowSchedules:[{...rows[0],amount:10}]},{...a,cashFlowSchedules:[{...rows[0],amount:20}]}),/conflict/i);
assert.equal(window.FolioSync.merge(old,old,old).cashFlowSchedules,undefined);
assert.deepEqual(window.FolioSync.clean(a).cashFlowSchedules,a.cashFlowSchedules);
const app=Object.create(window.FolioApp.prototype);app.state={data:s,householdOwner:'Sebastian',planTab:'cashflow'};app.go=()=>{};app.setState=x=>Object.assign(app.state,x);
const txt=x=>x&&typeof x==='object'?(x.children||[]).flat(Infinity).map(txt).join(' '):typeof x==='string'?x:'';
let page=app.cashflow();assert(txt(page).includes('Cash flow forecast'));app.state.flow181='calendar';assert(txt(app.cashflow()).includes('Financial calendar'));app.state.flow181='recurring';page=app.cashflow();assert(txt(page).includes('Manage schedules'));assert(txt(page).includes('Suggested payments'));assert(!txt(page).includes('PROJECTED VALUE'));
app.state.planTab='goals';assert(txt(app.plan()).includes('Financial goals'));app.state.planTab='projection';const walk=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(walk)]:[];const sim=walk(app.plan()).find(n=>n.tag?.name==='Axis130Independence');assert(sim);const instance=new sim.tag(sim.props);instance.props=sim.props;assert(txt(instance.render()).includes('Financial independence projection'));assert.equal(walk(instance.render()).find(n=>n.props['data-testid']==='fi-target').children[0],'$900,000.00');
console.log('PASS ledger cash scope, optional encrypted sync collection, concurrent schedule conflicts and planning UI');

{const rows=[{id:'out',name:'Bill',kind:'expense',account:'a',amount:120,frequency:'once',start:'2026-01-02',paused:false}],balances={a:100,b:1000};assert.equal(C.forecast(rows,balances,'2026-01-01','2026-01-05',['a','b'],['a','b']).firstShortfall,null);const x=C.accountShortfalls(rows,balances,'2026-01-01','2026-01-05',['a','b'],['a','b']);assert.deepEqual(x,[{account:'a',firstShortfall:'2026-01-02',low:-20,lowDate:'2026-01-02',end:-20}]);console.log('PASS individual account shortfall despite positive household cash');}

{ const before=JSON.stringify(p),q=T.axis91ForecastScenario(p,-300,100);
 assert.equal(q.points[0].value,p.start);assert.equal(q.end,p.end-300);
 assert.equal(q.low,Math.min(...q.points.map(x=>x.value)));assert.equal(q.headroom,Math.max(0,q.low-100));assert.equal(JSON.stringify(p),before);
 const zero=T.axis91ForecastScenario(p,0,0);assert.deepEqual(zero.points,p.points);
 const severe=T.axis91ForecastScenario(p,-30000,100);assert(severe.firstShortfall);assert(severe.firstBufferBreach);assert.equal(severe.headroom,0);
 assert.equal(T.axis91ForecastScenario(p,'',100),null);assert.equal(T.axis91ForecastScenario(p,0,-1),null);
 assert.equal(T.axis91ForecastScenario(p,300,0).end,p.end+300);
 const p90=T.axis14Projection(s,{householdOwner:'Sebastian',cashflowHorizon:90},'2025-12-31');assert.equal(T.axis91ForecastScenario(p90,-300,0).end,p90.end-900);
 console.log('PASS V9.1 expected versus scenario forecast, 30/90 day adjustment, cash buffer, headroom, invalid input and immutability');}

{ const f=window.FolioEmpty();f.accounts=[{id:'p',name:'Coinbase',type:'Crypto',opening:1000,owner:'Sebastian'},{id:'cash',name:'Coinbase Cash',type:'Checking',opening:200,owner:'Sebastian'}];f.transactions=[{id:'vault',date:'2025-12-01',type:'buy',account:'p',amount:500,category:'Investment purchases',note:'Synthetic',symbol:'SIRLOINUSDC',units:500,price:1,fee:0}];const p=T.axis14Projection(f,{householdOwner:'Sebastian',cashflowHorizon:30},'2025-12-31');assert.equal(p.start,200);assert.equal(p.end,200);assert.equal(T.axis92LendingLiquidity(f,{householdOwner:'Sebastian'},'2025-12-31').value,500);assert.equal(T.axis91ForecastScenario(p,-300,0).end,-100);console.log('PASS V9.2 recorded lending excluded from cash forecast until settled');}

// V18: dated, read-only previews and activity filters.
{
 const V=require('../axis18.js');
 const p=C.forecast([sched('Pay','income','c',800,'2026-02-01','once'),sched('Rent','expense','c',650,'2026-01-31','once')],{c:2000},'2026-01-01','2026-03-31',['c'],['c']);
 const baseline=JSON.stringify(p);
 assert.equal(V.available(p,'2026-02-01',100,200).balance,1050);
 assert.equal(V.available(p,'2026-02-01',-10,0),null);
 assert.equal(V.available({...p,invalid:[{}]},'2026-02-01',10,0),null);
 const one=V.scenario(p,'2026-01-31',1200,300,'once');
 assert.equal(one.low.value,150);assert.equal(one.breach,'2026-01-31');
 assert.equal(V.scenario(p,'2026-01-31',200,300,'monthly').end,1550);
 assert.equal(V.scenario(p,'2026-02-01',0,300,'pause').end,1350);
 assert.equal(V.scenario(p,'2026-04-01',50,300,'once'),null);
 assert.equal(JSON.stringify(p),baseline);
 assert.equal(V.estimate(1400,1200,10,30),1800);
 assert.equal(V.estimate(1200,1200,1,31),1200);
 assert.equal(V.search('Market >50 December')(51,['Market Place','December']),true);
 assert.equal(V.search('Market >50')(50,['Market']),false);
 const q={validTargets:true,invested:1000,drift:[{symbol:'A',value:800,target:60},{symbol:'B',value:200,target:40}]};
 assert.deepEqual(V.trades(q,100,true,[]).map(x=>x.change),[240,-140]);
 assert.deepEqual(V.trades(q,100,false,[{symbol:'B',add:100}]).map(x=>x.change),[100,0]);
 console.log('PASS V18 payday, scenarios, budget, contribution and search');
}
{
 const forecast={start:1000,outflow:200,inflow:900,eligible:[{}],invalid:[],horizon:60,accountShortfalls:[]},scenario={adjustment:-100,buffer:300};
 assert.deepEqual(T.safeCash23(forecast,scenario),{left:300,daily:5,extra:200});
 assert.equal(T.safeCash23({...forecast,accountShortfalls:[{}]},scenario),null);
 assert.equal(T.safeCash23({...forecast,invalid:[{}]},scenario),null);
 assert.equal(T.safeCash23({...forecast,start:10},scenario).daily,0);
}
{
 const bank=window.FolioEmpty();
 bank.accounts=[{id:'visa',name:'Card',type:'Credit card',opening:-400,owner:'Sebastian'},{id:'other',name:'Second',type:'Credit card',opening:-100,owner:'Claudia'}];
 const view={points:[{date:'2026-01-01'}],events:[{kind:'transfer',to:'visa',delta:-250}]};
 assert.equal(T.unpaidCards23(bank,{},view),250);
 assert.equal(T.unpaidCards23(bank,{householdOwner:'Sebastian'},view),150);
 assert.equal(T.unpaidCards23(bank,{},{...view,account:'x'}),0);
 assert.equal(T.safeCash23({...view,eligible:[{}],horizon:30,invalid:[],accountShortfalls:[],start:1000,outflow:250},{adjustment:0,buffer:100},250).left,400);
}
{
 const d=window.FolioEmpty(),date='2026-01-01',opts={axis110Reserve:'100',axis110Commitments:'50'};
 d.accounts=[{id:'bank',name:'Checking',owner:'Sebastian',type:'Checking',opening:1000},{id:'card',owner:'Sebastian',name:'Visa',type:'Credit card',opening:-300}];
 d.cashFlowSchedules=[sched('payment','transfer','bank',200,'2026-01-05','once',{to:'card'}),sched('rent','expense','bank',240,'2026-02-15','once'),sched('pay','income','bank',500,'2026-01-05','once')];
 const before=JSON.stringify(d);
 for(const page of ['overview','health','cashflow']){
  assert.equal(T.spending24(d,{...opts,page},date).m.available,550);
  assert.equal(T.spending24(d,{...opts,page,cashflowHorizon:60},date).m.available,310);
 }
 assert.equal(T.spending24(d,{...opts,axis110Reserve:''},date).m.ready,false);
 const plan=T.axis14Projection(d,{cashflowHorizon:60},date);
 const spread=require('../axis18.js').scenario(plan,'2026-02-01',300,10,'spread');
 assert.equal(spread.end,plan.end-300);
 assert.equal(JSON.stringify(d),before);
 console.log('PASS shared spending horizons, card transfers counted once, 30-day spread and unchanged ledger');
}
{
 const lost=sched('Closed','expense','gone',500,'2025-12-01','once');
 const check=(x,end='2026-01-31')=>C.forecast([x],{a:100},'2026-01-01',end,['a'],['a']).invalid.length;
 assert.equal(check(lost),0);
 assert.equal(check({...lost,frequency:'monthly',end:'2025-12-31'}),0);
 assert.equal(check({...lost,frequency:'monthly',skip:['2026-01-01']}),0);
 assert.equal(check({...lost,frequency:'monthly'}),1);
 assert.equal(check({...lost,start:'2026-02-01'}),0);
 assert.equal(check({...lost,start:'2026-02-01'},'2026-02-01'),1);
 console.log('PASS expired, skipped and later schedules only affect applicable forecast windows');
}
{
 const base={...old,targets:[{symbol:'ETF',weight:50}]};
 const left={...base,targets:[...base.targets,{account:'a',symbol:'ETF',weight:70}]};
 const right={...base,targets:[...base.targets,{account:'b',symbol:'ETF',weight:30}]};
 const out=window.FolioSync.merge(base,left,right);
 assert.equal(out.targets.length,3);assert.equal(T.targetsFor26(out,'a')[0].weight,70);
 assert.equal(T.targetsFor26(out,'b')[0].weight,30);assert.equal(T.targetsFor26(out,'').length,0);
 T.validate(out);
 assert.throws(()=>T.validate({...out,targets:[...out.targets,{account:'a',symbol:'ETF',weight:10}]}));
 assert.throws(()=>window.FolioSync.merge(base,left,{...left,targets:[...base.targets,{account:'a',symbol:'ETF',weight:20}]}));
 const list=T.scheduleList26([{...rent,skip:['2026-01-31']},...rows],'2026-01-01','checking');
 assert.equal(list[0].r.id,'Rent');assert.equal(list.find(x=>x.r===rows[3]).next,'2026-01-20');
 assert.equal(list.find(x=>x.r.skip)?.next,'2026-02-28');assert(!list.some(x=>x.r.account==='gone'));
 console.log('PASS per-account target sync isolation, conflicting edits, schedule order and skipped dates');
}
