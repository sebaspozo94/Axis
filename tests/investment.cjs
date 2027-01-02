const assert=require('node:assert/strict'),I=require('../investment.js');
const near=(a,b,tol=1e-8)=>assert(a!==null&&Math.abs(a-b)<tol,String(a)+' vs '+b);
assert.deepEqual(I.boundaries('2024-02-10','2024-03-05'),['2024-02-09','2024-02-29','2024-03-05']);
near(I.xirr([{date:'2025-01-01',amount:-100},{date:'2026-01-01',amount:110}]),.1);
assert.equal(I.xirr([{date:'2025-01-01',amount:-100},{date:'2025-02-01',amount:10},{date:'2025-03-01',amount:-10},{date:'2026-01-01',amount:110}]),null);
let r=I.analyse([{date:'2024-12-31',value:1000},{date:'2025-01-31',value:1500}],[{date:'2025-01-15',amount:500}]);near(r.twr,0);assert.equal(r.profit,0);near(r.periodMWR,0);
r=I.analyse([{date:'2024-12-31',value:1000},{date:'2025-01-31',value:1100},{date:'2025-02-28',value:1210}],[]);near(r.twr,.21);assert.equal(r.profit,210);
assert.equal(I.analyse([{date:'2024-12-31',value:1000},{date:'2025-01-31',value:1100}],[],{invalid:true}).twr,null);
let b=I.benchmark([{symbol:'VTI',date:'2024-12-31',price:100},{symbol:'VTI',date:'2025-01-31',price:110}],'VTI',['2024-12-31','2025-01-15','2025-01-31']);assert.equal(b.points[1].return,null);near(b.return,.1);
assert.equal(I.benchmark([{symbol:'VTI',date:'2024-12-31',price:100}],'VTI',['2024-12-31','2025-01-31']).return,null);
assert.equal(I.allocation([{symbol:'A',value:20},{symbol:'A',value:30},{symbol:'B',value:50}],100).total,200);
console.log('PASS linked Modified Dietz, XIRR, ambiguity guards, no-growth cash flow, benchmark gaps, allocation aggregation');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),AxisInvestment:I,FolioVault:{linked:()=>false}};
require('../app.js');
const T=window.FolioLedgerTest,s=window.FolioEmpty(),a=(id,name,type,opening,owner='Sebastian')=>({id,name,type,opening,owner});
assert.equal(T.displayQuantity(4.179464471003042),'4.179464');
assert.equal(T.displayQuantity(1.567),'1.567');
assert.equal(T.displayQuantity(0.0000001),'<0.000001');
assert.equal(T.displayQuantity(0.07292882),'0.072929');
s.accounts=[a('a','Broker A','Brokerage',1000),a('b','Broker B','Brokerage',500),a('c','Checking','Checking',5000),a('d','Other broker','Brokerage',100,'Claudia')];
const t=(id,date,type,account,amount,category,extra={})=>({id,date,type,account,amount,category,note:'',...extra});
s.transactions=[
 t('1','2025-01-01','buy','a',500,'Investment purchases',{symbol:'VTI',units:5,price:100,fee:0}),
 t('2','2025-01-03','transfer','c',200,'Transfer',{to:'a',destinationDate:'2025-01-05'}),
 t('3','2025-01-07','transfer','a',100,'Transfer',{to:'b',destinationDate:'2025-01-10'}),
 t('4','2025-01-15','income','c',20,'Dividends',{earningsSourceAccount:'a',earningsKind:'dividend',earningsAttribution:'explicit',earningsSourceAsset:'VTI'}),
 t('5','2025-01-20','expense','a',5,'Financial Fees'),
 t('6','2025-01-25','asset_transfer','a',0,'Asset transfer',{to:'b',symbol:'VTI',units:1,fee:0}),
 t('7','2025-01-31','price','a',0,'Price',{symbol:'VTI',units:0,price:120,fee:0})
];
{
 const units=(book,accounts,date,symbol)=>T.axis79AssetCards(book,accounts,T.axis79Items(book,accounts,date),date).find(h=>h.symbol===symbol).shares;
 const [a,b]=s.accounts;
 assert.equal(units(s,[a],'2025-01-24','VTI'),5);
 assert.equal(units(s,[a],'2025-01-31','VTI'),4);
 assert.equal(units(s,[b],'2025-01-31','VTI'),1);
 assert.equal(units(s,[a,b],'2025-01-31','VTI'),5);
 const split={...s,transactions:[0.1,0.2].map((n,i)=>t('fraction'+i,'2025-01-01','buy',[a,b][i].id,n*100,'Investment purchases',{symbol:'TEST',units:n,price:100,fee:0}))};
 assert.equal(units(split,[a,b],'2025-01-31','TEST'),0.3);
}
const before=JSON.stringify(s),scope={householdOwner:'Sebastian'},f=T.axis13Flows(s,T.axis13Scope(s,scope),'2025-01-01','2025-01-31');assert.equal(f.flows.length,2);assert.equal(f.flows.reduce((n,x)=>n+x.amount,0),180);assert.equal(f.earnings.income,20);assert.equal(f.earnings.fees,5);
r=T.axis13Report(s,scope,'','all','2025-01-31');assert.equal(r.start,1500);assert.equal(r.end,1795);assert.equal(r.net,180);assert.equal(r.profit,115);assert.equal(r.accounts.length,2);assert.equal(r.quality.stale,0);
const single=T.axis13Report(s,scope,'a','all','2025-01-31');assert.equal(single.net,-20);assert.equal(single.profit,95);assert(single.counts.staleTransfer>0);
assert.equal(JSON.stringify(s),before);
const app=Object.create(window.FolioApp.prototype);app.state={data:s,householdOwner:'Sebastian',intelTab:'performance',intelPeriod:'all'};app.go=()=>{};app.setState=x=>Object.assign(app.state,x);const txt=x=>x&&typeof x==='object'?(x.children||[]).map(txt).join(' '):typeof x==='string'?x:'';
let page=app.investments();
const inspect=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(inspect)]:[];
const advanced=inspect(page).find(x=>x.props?.title==='Advanced');
assert(advanced);page=advanced.props.render();assert(!txt(page).includes('Investment returns'));assert(txt(page).includes('Time-weighted estimate'));assert(!txt(page).includes('Benchmark comparison'));assert(txt(page).includes('Recent valuation coverage'));assert(txt(page).includes('Monthly return details'));assert(txt(page).includes('Download investment performance'));app.state.intelTab='allocation';page=app.investments();assert(txt(page).includes('Historical allocation'));assert(txt(page).includes('Valuation date'));
console.log('PASS actual ledger account boundaries, delayed transfers, in-kind transfers, externally distributed income, fees, owner filtering, UI and data immutability');

assert.equal(I.xirr([{date:'2025-01-01',amount:100},{date:'2026-01-01',amount:-110}]),null);
assert.equal(I.benchmark([{symbol:'VTI',date:'2024-12-31',price:100},{symbol:'VTI',date:'2025-01-31',observed:'2025-01-01',price:110}],'VTI',['2024-12-31','2025-01-31']).return,null);
console.log('PASS stale source timestamp and reversed IRR cash-flow guards');

{
const p={holdings:[{symbol:'A',value:600},{symbol:'B',value:400}],cash:200,cashByAccount:{a:200},value:1200,coverage:{missing:0,stale:0}},q=T.axis23Risk(p,[{symbol:'A',weight:50},{symbol:'B',weight:50}],{showTargets:true,shock:20});
assert.equal(q.topOne,60);assert.equal(q.topThree,100);near(q.effective,1/.52);assert.equal(q.impact,-200);assert.equal(q.stressValue,1000);assert.equal(q.drift.find(x=>x.symbol==='A').dollars,-100);assert.equal(q.drift.find(x=>x.symbol==='B').dollars,100);
assert.equal(T.axis23Risk({...p,coverage:{missing:0,stale:1}},[{symbol:'A',weight:100}],{showTargets:true}).validTargets,false);
assert.equal(T.axis23Risk(p,[],{showTargets:false}).drift.length,0);assert.equal(JSON.stringify(s),before);
app.state.intelTab='risk';assert(txt(app.investments()).includes('Portfolio risk'));Object.assign(app.state,{intelTab:'strategy',strategy82:'risk',tool41:''});assert(txt(app.investments()).includes('Market stress test'));console.log('PASS V2.3 concentration, allocation targets, stress test and risk UI');
}

{const p={holdings:[{symbol:'A',value:600},{symbol:'B',value:400}],cash:0,cashByAccount:{a:0},value:1000,coverage:{missing:0,stale:0}};let r=T.axis23Risk(p,[{symbol:'A',weight:100}],{showTargets:true});assert.equal(r.validTargets,false);assert(r.drift.every(x=>x.dollars===null));r=T.axis23Risk(p,[{symbol:'A',weight:100},{symbol:'B',weight:0}],{showTargets:true});assert.equal(r.validTargets,true);assert.equal(r.drift.find(x=>x.symbol==='B').dollars,-400);assert.equal(r.drift.reduce((v,x)=>v+x.dollars,0),0);console.log('PASS complete target coverage gate');}

{const account=s.accounts[0],asOf='2025-01-31',summary=T.accountInvestmentSummary(s,account,T.ledger(s,asOf)),rows=T.axis32AssetCards(s,account,summary,asOf),r=rows.find(x=>x.symbol==='VTI');assert.equal(r.value,480);assert.equal(r.unrealized,80);assert.equal(r.dividends,20);assert.equal(r.total,100);near(r.openReturn,20);assert.equal(r.quote,asOf);assert.equal(r.periods.length,3);assert.equal(r.periods[2].gain,80);assert.equal(r.spark.length,2);assert.equal(T.axis32SortAssets([{symbol:'B',value:5,total:10},{symbol:'A',value:10,total:0}],'gain')[0].symbol,'B');let route;app.go=(...x)=>route=x;const legend=T.axis32Legend(app,account,summary),children=(e)=>e&&typeof e==='object'?[e,...(e.children||[]).flat(Infinity).flatMap(children)]:[];const b=children(legend).find(e=>e.tag==='button');assert(txt(b).includes('100.0%')||txt(b).includes('100%'));assert(!txt(b).includes('480'));app.setState=x=>Object.assign(app.state,typeof x==='function'?x(app.state):x);b.props.onClick();assert.equal(route,undefined);assert.equal(app.state.detailHoldingSelected,'VTI');let holding=T.axis32AccountInvestments(s,account,T.ledger(s,asOf),app);const tile=children(holding).find(e=>e.props.className?.includes('v110-holding-tile'));assert.equal(tile.props['aria-pressed'],true);assert.equal(children(holding).find(e=>e.props.className?.includes('axis33-selected')).props['aria-pressed'],true);tile.props.onClick();assert.equal(app.state.detailHoldingSelected,'');assert.equal(route,undefined);children(holding).find(e=>e.tag==='button'&&txt(e)==='View investment assets ›').props.onClick();assert.deepEqual(route,['portfolioTools',{perfAccount:'a',perfSelected:''}]);app.state={data:s,detailAssetTab:'performance'};const page=T.axis32AccountInvestments(s,account,T.ledger(s,asOf),app);assert(txt(page).includes('Sort assets by'));const Carousel=T.Axis32Carousel,instance=new Carousel({rows,app,account});instance.props={rows,app,account};const view=instance.render();assert(txt(view).includes('Lifetime gain/loss'));assert(txt(view).includes('Dividends included'));assert(txt(view).includes('Open position return'));assert(txt(view).includes('Details ›'));assert.equal(JSON.stringify(s),before);console.log('PASS compact holdings, account-scoped asset P/L, sorting and carousel rendering');}

{const fixture=structuredClone(s);fixture.transactions.find(t=>t.type==='asset_transfer').price=0;const today='2025-01-31',target=T.quoteTargets(fixture,today).find(x=>x.symbol==='VTI'),q={...target,source:'Finnhub US quote',asOf:'2025-01-31T20:00:00.000Z',value:123},fail={symbol:'OTHER',reason:'Quote unavailable'},res=T.applyQuoteRows(fixture,[q,fail],today);assert.equal(res.count,1);assert.equal(T.axis34QuoteOutcomes(fixture,res.next,[q,fail],today)[0].outcome,'Saved');assert.equal(T.axis34QuoteOutcomes(fixture,res.next,[q,fail],today)[1].outcome,'Quote unavailable');const again=T.applyQuoteRows(res.next,[q],today);assert.equal(again.count,0);assert.equal(T.axis34QuoteOutcomes(res.next,again.next,[q],today)[0].outcome,'Already recorded');assert.equal(T.ledger(res.next,today).cash.a,T.ledger(fixture,today).cash.a);assert.equal(JSON.stringify(s),before);app.state={data:s,quoteSummary:{phase:'done',updated:1,total:T.quoteTargets(s).length}};assert(txt(T.axis34PriceHeader(app)).includes('Updated (1/'+T.quoteTargets(s).length+')'));assert(txt(app.investments()).includes('Update prices'));assert(!txt(app.investments()).includes('Market prices'));console.log('PASS compact quote counter, saved vs unchanged results, and price-only changes');}

{const nodes=e=>e&&typeof e==='object'?[e,...(e.children||[]).flat(Infinity).flatMap(nodes)]:[];for(const intelTab of ['accounts','performance','allocation','risk']){app.state={data:s,intelTab};const view=app.investments();assert(nodes(view).some(n=>n.tag==='button'&&n.props['aria-label']==='Asset prices'));assert(!txt(view).includes('All assets & tools'));assert(!nodes(view).some(n=>n.props['aria-label']==='Investment tools shortcuts'));}console.log('PASS V8.3 price details accessible across tabs without redundant shortcuts');}

{const I=require('../investment.js'),r=I.returnBridge(100,{realized:20,unrealized:50},{realized:50,unrealized:100},25,5);assert.deepEqual(r,{realized:30,unrealized:50,income:25,fees:5,other:0,check:0});console.log('PASS period return bridge with fees not double-counted');}

{const ac=s.accounts[0],items=T.axis79Items(s,[ac],'2025-01-31'),r=T.axis79AssetCards(s,[ac],items,'2025-01-31').find(x=>x.symbol==='VTI');assert.equal(r.value,480);assert.equal(r.basis,400);assert.equal(r.unrealized,80);assert.equal(r.quote,'2025-01-31');assert.equal(r.end,'2025-01-31');assert.equal(r.total,r.realized+r.unrealized+r.earnings);assert.equal(T.axis79Tab('allocation'),'portfolio');assert.equal(T.axis79Tab('risk'),'analysis');assert.equal(T.axis79Tab('performance'),'analysis');assert.equal(T.axis79ScopeId([ac],{perfAccount:ac.id}),ac.id);assert.equal(T.axis79ScopeId([ac],{perfAccount:'',intelAccount:ac.id}),'');const cash=T.axis79AssetCards(s,[ac],[{symbol:'Cash',value:100,weight:100}],'2025-01-31')[0];assert.equal(cash.isCash,true);assert(txt(T.axis79AssetSlide(r,app,ac.id,true)).includes('Recorded price at Jan 31, 2025'));assert(txt(T.axis79AssetSlide(r,app,ac.id,true)).includes('Lifetime gain/loss'));console.log('PASS shared asset cards, historical cutoff, cash semantics and consolidated navigation');}

{const ac=s.accounts[0],date='2025-01-31',items=T.axis79Items(s,[ac],date),cards=T.axis79AssetCards(s,[ac],items,date);assert.strictEqual(T.axis79Items(s,[ac],date),items);assert.strictEqual(T.axis79AssetCards(s,[ac],items,date),cards);const copy={...s,transactions:s.transactions.map(t=>t.type==='price'&&t.symbol==='VTI'?{...t,price:t.price+1}:t)},next=T.axis79AssetCards(copy,[ac],T.axis79Items(copy,[ac],date),date);assert.notStrictEqual(next,cards);assert.equal(next.find(x=>x.symbol==='VTI').value,T.ledger(copy,date).holdings.find(h=>h.account===ac.id&&h.symbol==='VTI').value);assert.equal(JSON.stringify(s),before);console.log('PASS cached investment cards and invalidation on ledger revision');}

{const d=structuredClone(s),date='2025-01-31',original=JSON.stringify(d);d.transactions.push(t('8','2025-01-31','sell','b',120,'Investment sales',{symbol:'VTI',units:1,price:120,fee:0}));assert.deepEqual(T.axis81SaleAssets(d,'a',date),['VTI']);assert.deepEqual(T.axis81SaleAssets(d,'b',date),[]);assert.deepEqual(T.axis81SaleAssets(d,'b',date,d.transactions.at(-1)),['VTI']);assert.deepEqual(T.axis81SaleAssets(d,'b','2025-01-24'),[]);assert.deepEqual(T.axis81TargetAssets(d,'b'),['VTI']);assert.deepEqual(T.axis81TargetAssets(d,'c'),[]);assert.throws(()=>T.axis81RequireExisting(d,'sell','a','FAKE',date),/Select an asset held/);assert.throws(()=>T.axis81RequireExisting(d,'sell','b','VTI',date),/Select an asset held/);assert.doesNotThrow(()=>T.axis81RequireExisting(d,'buy','a','NEW',date));const nodes=e=>e&&typeof e==='object'?[e,...(e.children||[]).flat(Infinity).flatMap(nodes)]:[];const field=T.axis81TradeField(d,'sell','a',date,'FAKE',()=>{});assert.equal(nodes(field).find(e=>e.tag==='select').props.value,'');assert.deepEqual(nodes(field).filter(e=>e.tag==='option').map(e=>e.props.value),['','VTI']);assert.deepEqual(T.purchaseAssets55(d,'a',date).held,['VTI']);assert.equal(T.purchase55(d,{account:'a',date,symbol:':new',newSymbol:'NEW',buyMode:'price',price:5,units:2}).symbol,'NEW');const draft={kind:'dividend',method:'reinvest',source:'a',sourceAsset:'VTI',date,destination:'c',target:'b',targetAsset:'FAKE',amount:20,buyUnits:1,buyPrice:10,fee:0,purchaseDate:date};assert.throws(()=>T.v106Event(d,draft,'invalid'),/Select a recorded asset in the receiving/);assert.equal(JSON.stringify(s),original);console.log('PASS account-scoped trade and earnings selectors, closed positions, historical edits, unknown-symbol guards and buy-only new assets');}

{const nodes=e=>e&&typeof e==='object'?[e,...(e.children||[]).flat(Infinity).flatMap(nodes)]:[];app.state={data:s,intelTab:'accounts',householdOwner:'Sebastian',perfAccount:'a',intelAccount:'a'};const accounts=app.investments();assert(txt(accounts).includes('Compare periods'));assert(!txt(accounts).includes('Asset growth account'));assert(!nodes(accounts).some(n=>n.props?.region==='Asset growth carousel'));const jump=nodes(accounts).find(n=>n.tag==='button'&&txt(n).trim()==='Holdings');assert(jump);jump.props.onClick();assert.equal(app.state.intelTab,'portfolio');assert.equal(app.state.perfAccount,'a');assert.equal(app.state.intelAccount,'a');const portfolio=app.investments();assert(txt(portfolio).includes('Gains and account details'));assert(!nodes(portfolio).some(n=>n.tag==='h2'&&txt(n).trim()==='Accounts'));assert(txt(portfolio).includes('Overview'));assert(!txt(portfolio).includes('Investment account balances'));assert.equal(JSON.stringify(s),before);console.log('PASS V9.4 canonical investment tabs and scope retention without data changes');}

{const rows=[{symbol:'LARGE',value:1000,day:20,prior:{price:100},price:102},{symbol:'SMALL',value:100,day:10,prior:{price:100},price:110},{symbol:'LOSS',value:200,day:-5,prior:{price:100},price:98},{symbol:'MISSING',value:50,day:null},{symbol:'ZERO',value:0,day:0},{symbol:'Cash',value:400,isCash:true}],copy=JSON.stringify(rows),order=(m,d)=>T.axis163SortAssets(rows,m,d).map(x=>x.symbol);assert.deepEqual(order('value','desc'),['LARGE','Cash','LOSS','SMALL','MISSING','ZERO']);assert.deepEqual(order('day','desc'),['LARGE','SMALL','ZERO','LOSS','Cash','MISSING']);assert.deepEqual(order('day','asc'),['LOSS','ZERO','SMALL','LARGE','Cash','MISSING']);assert.deepEqual(order('percent','desc'),['SMALL','LARGE','LOSS','Cash','MISSING','ZERO']);assert.deepEqual(order('percent','asc'),['LOSS','LARGE','SMALL','Cash','MISSING','ZERO']);assert.equal(T.axis163DailyPct(rows[0]),2);assert.equal(T.axis163DailyPct(rows[1]),10);assert.equal(T.axis163DailyPct(rows[4]),null);assert.equal(JSON.stringify(rows),copy);assert.equal(JSON.stringify(s),before);console.log('PASS V16.3 signed asset sorting, unit price percentage, missing last and immutable data');}

{assert.deepEqual(T.axis164PieLines('VTI'),['VTI']);assert.deepEqual(T.axis164PieLines('Emergency savings'),['Emergency savings']);assert.equal(T.axis164PieName({a:{name:'My savings'},name:'Wrong'}),'My savings');assert.equal(T.axis164PieName({symbol:'VTI',name:'Other'}),'VTI');assert.equal(T.axis164PieName({name:'Housing'}),'Housing');const long='Groceries & Household Supplies and other long names',lines=T.axis164PieLines(long,15);assert.equal(lines.length,2);assert(lines.every(l=>Array.from(l).length<=15));assert(lines[1].endsWith('…'));const caption=T.axis164PieCaption(long,{x:80,y:69,size:9,width:82,limit:15});assert.equal(caption.props['aria-label'],long);assert.equal(caption.props['data-pie-center-label'],long);const old=global.localStorage;global.localStorage={getItem:()=> 'pie'};try{const h=window.React.createElement,rows=[{symbol:'VTI',name:'VTI',value:100},{name:'Housing',value:200}],map=h('div',{'aria-label':'Test treemap'},h('button',{'aria-pressed':true}),h('button',{'aria-pressed':false})),chart=T.v110Chart(rows,map,'HOLDINGS'),svg=chart.children[0],label=svg.children.flat(Infinity).find(n=>n?.props?.['data-pie-center-label']);assert.equal(label.props['data-pie-center-label'],'VTI');assert.equal(svg.children.flat(Infinity).find(n=>n?.props?.className==='v110-pie-amount').children[0],'$100.00');const cleared=T.v110Chart(rows,h('div',{},h('button',{}),h('button',{})),'HOLDINGS');assert.equal(cleared.children[0].children.flat(Infinity).find(n=>n?.props?.['data-pie-center-label']).props['data-pie-center-label'],'HOLDINGS');}finally{global.localStorage=old;}assert.equal(JSON.stringify(s),before);console.log('PASS V16.4 selected chart names, long label fitting, selected amount and unchanged totals');}
{
 const rows=[{symbol:'A',weight:20,total:5,lifetimeRate:6,basis:200,unrealized:-3,income:{interest:2},drift:12},{symbol:'B',weight:80,total:3,lifetimeRate:2,basis:100,unrealized:1,income:{dividend:1,staking:3},drift:1},{symbol:'Cash',isCash:true}];
 for(const [key,first] of Object.entries({total:'A',lifetime:'A',weight:'B',return:'B',income:'B',drift:'A'})){
  const sorted=T.axis163SortAssets(rows,key,'desc');
  assert.equal(sorted[0].symbol,first);assert.equal(sorted.at(-1).symbol,'Cash');
 }
 assert.equal(rows[0].symbol,'A');
 console.log('PASS V18 additional portfolio sort orders');
}
// A contribution well after the report begins earns a return only while invested.
{
 const report=I.analyse([{date:'2024-01-01',value:0},{date:'2026-01-01',value:1100}],[{date:'2025-01-01',amount:1000}]);
 near(report.periodMWR,.10);assert.equal(report.fundedDays,365);
 const holdings=[['a','X',30],['a','X',10],['a','Y',60],['b','X',150],['b','Z',50],['c','Y',900]].map(([account,symbol,value])=>({account,symbol,value}));
 const pairs=T.accountOverlap23(holdings,[{id:'a'},{id:'b'}]);
 assert.equal(pairs.length,1);near(pairs[0].weight,.4);assert.equal(pairs[0].shared[0].symbol,'X');
 assert.equal(T.accountOverlap23(holdings,[{id:'a'}]).length,0);
 assert.deepEqual(T.homeLayout23(['budget','budget','bad','balances']),['budget','balances']);
 assert.equal(T.homeLayout23([]).length,4);
 assert.equal(T.yield23(5,0,90),null);assert.equal(T.yield23(5,200,15),null);
 const bank=window.FolioEmpty();
 bank.accounts=[a('bank','Bank','HYSA',1000),a('cash','Cash','Checking',3000)];
 bank.transactions=[t('dep','2025-01-31','transfer','cash',1000,'Transfer',{to:'bank'}),t('int','2025-03-31','income','bank',15,'Interest',{earningsSourceAccount:'bank',earningsKind:'interest',earningsAttribution:'explicit'})];
 const before=JSON.stringify(bank),q=T.savingsYield23(bank,bank.accounts[0],'2025-04-12');
 assert.equal(q.days,90);near(q.average,149000/90);near(q.rate,Math.pow(1+15/149000,365)-1);
 assert.equal(JSON.stringify(bank),before);
 console.log('PASS funded return period, weighted overlap, home order and balance-adjusted APY');
}
{
 const tree=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(tree)]:[];
 app.state={data:s,intelTab:'allocation',intelPeriod:'quarter'};
 for(const [label,min,max] of [['365D',13,14],['Month',2,2]]){
  const range=tree(app.investments()).find(x=>x.props['aria-label']==='Allocation history range');
  tree(range).find(x=>x.tag==='button'&&txt(x)===label).props.onClick();
  const dates=tree(app.investments()).find(x=>x.props['aria-label']==='Valuation date');
  assert(dates.children.length>=min&&dates.children.length<=max,dates.children.length+' dates');
  assert.equal(app.state.intelPeriod,'quarter');
 }
 console.log('PASS independent allocation dates and performance range');
}
{
 const start={date:'2024-01-01',value:1000},exit={date:'2025-01-01',amount:-1100};
 for(const end of ['2025-01-01','2025-03-31','2026-01-01']){
  const q=I.analyse([start,{date:end,value:0}],[exit]);
  near(q.periodMWR,.1);near(q.twr,.1);assert.equal(q.profit,100);assert.equal(q.fundedDays,366);
 }
 const q=I.analyse([{date:'2023-11-30',value:0},{date:'2024-03-31',value:1050},{date:'2025-01-31',value:0},{date:'2026-01-01',value:0}],[exit,{date:start.date,amount:1000}]);
 near(q.periodMWR,.1);near(q.twr,.1);assert.equal(q.fundedFrom,start.date);assert.equal(q.fundedTo,exit.date);
 const same=I.analyse([{date:'2024-12-31',value:0},{date:'2025-01-01',value:1000}],[{date:'2025-01-01',amount:1000}]);
 assert.equal(same.twr,null);assert.equal(same.periodMWR,null);
 console.log('PASS late entry and early exit preserve funded returns and suppress zero-day rates');
}
{
 const d=window.FolioEmpty(),bank=a('bank','Savings','HYSA',0);
 d.accounts=[bank,a('cash','Cash','Checking',1000)];
 d.transactions=[t('int','2025-01-01','income','bank',5,'Interest',{earningsSourceAccount:'bank',earningsKind:'interest',earningsAttribution:'explicit'}),t('dep','2025-01-08','transfer','cash',500,'Transfer',{to:'bank'})];
 assert.equal(T.savingsYield23(d,bank,'2025-04-01'),null);
 const late={...d,transactions:[{...d.transactions[0],date:'2025-03-31'},d.transactions[1]]};
 assert.equal(T.savingsYield23(late,bank,'2025-04-01').days,82);
 const overdraft={...late,transactions:[...late.transactions,t('withdraw','2025-03-31','transfer','bank',510,'Transfer',{to:'cash'})]};
 assert.equal(T.savingsYield23(overdraft,bank,'2025-04-01'),null);
 console.log('PASS unsupported interest and final-day overdraft suppress APY estimates');
}
{
 for(const [intelPeriod,from,to] of [['month','2024-02-01','2024-02-29'],['quarter','2025-04-01','2025-06-30'],['year','2025-01-01','2025-12-31']]){
  const data={...s,transactions:[{...s.transactions[0],date:'2024-01-01'},...s.transactions]};
  const r=T.analysisDates26({data,intelPeriod,incomeYear182:'2025',quarter182:2,analysisMonth26:'2024-02'},'2026-01-31');
  assert.equal(r.from,from);assert.equal(r.to,to);
  assert.deepEqual(T.axis13Range(data,data.accounts,intelPeriod,r.to),{from,to});
 }
 console.log('PASS synchronized historical analysis periods and leap month');
}
