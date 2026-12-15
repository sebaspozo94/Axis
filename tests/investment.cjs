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
const before=JSON.stringify(s),scope={householdOwner:'Sebastian'},f=T.axis13Flows(s,T.axis13Scope(s,scope),'2025-01-01','2025-01-31');assert.equal(f.flows.length,2);assert.equal(f.flows.reduce((n,x)=>n+x.amount,0),180);assert.equal(f.earnings.income,20);assert.equal(f.earnings.fees,5);
r=T.axis13Report(s,scope,'','all','2025-01-31');assert.equal(r.start,1500);assert.equal(r.end,1795);assert.equal(r.net,180);assert.equal(r.profit,115);assert.equal(r.accounts.length,2);assert.equal(r.quality.stale,0);
const single=T.axis13Report(s,scope,'a','all','2025-01-31');assert.equal(single.net,-20);assert.equal(single.profit,95);assert(single.counts.staleTransfer>0);
assert.equal(JSON.stringify(s),before);
const app=Object.create(window.FolioApp.prototype);app.state={data:s,householdOwner:'Sebastian',intelTab:'performance',intelPeriod:'all'};app.go=()=>{};app.setState=x=>Object.assign(app.state,x);const txt=x=>x&&typeof x==='object'?(x.children||[]).map(txt).join(' '):typeof x==='string'?x:'';
let page=app.investments();assert(txt(page).includes('Investment returns'));assert(txt(page).includes('Benchmark comparison'));app.state.intelTab='allocation';page=app.investments();assert(txt(page).includes('Historical allocation'));assert(txt(page).includes('Valuation date'));
console.log('PASS actual ledger account boundaries, delayed transfers, in-kind transfers, externally distributed income, fees, owner filtering, UI and data immutability');

assert.equal(I.xirr([{date:'2025-01-01',amount:100},{date:'2026-01-01',amount:-110}]),null);
assert.equal(I.benchmark([{symbol:'VTI',date:'2024-12-31',price:100},{symbol:'VTI',date:'2025-01-31',observed:'2025-01-01',price:110}],'VTI',['2024-12-31','2025-01-31']).return,null);
console.log('PASS stale source timestamp and reversed IRR cash-flow guards');

{
const p={holdings:[{symbol:'A',value:600},{symbol:'B',value:400}],cash:200,cashByAccount:{a:200},value:1200,coverage:{missing:0,stale:0}},q=T.axis23Risk(p,[{symbol:'A',weight:50},{symbol:'B',weight:50}],{showTargets:true,shock:20});
assert.equal(q.topOne,60);assert.equal(q.topThree,100);near(q.effective,1/.52);assert.equal(q.impact,-200);assert.equal(q.stressValue,1000);assert.equal(q.drift.find(x=>x.symbol==='A').dollars,-100);assert.equal(q.drift.find(x=>x.symbol==='B').dollars,100);
assert.equal(T.axis23Risk({...p,coverage:{missing:0,stale:1}},[{symbol:'A',weight:100}],{showTargets:true}).validTargets,false);
assert.equal(T.axis23Risk(p,[],{showTargets:false}).drift.length,0);assert.equal(JSON.stringify(s),before);
app.state.intelTab='risk';assert(txt(app.investments()).includes('Portfolio risk'));assert(txt(app.investments()).includes('Market stress test'));console.log('PASS V2.3 concentration, allocation targets, stress test and risk UI');
}

{const p={holdings:[{symbol:'A',value:600},{symbol:'B',value:400}],cash:0,cashByAccount:{a:0},value:1000,coverage:{missing:0,stale:0}};let r=T.axis23Risk(p,[{symbol:'A',weight:100}],{showTargets:true});assert.equal(r.validTargets,false);assert(r.drift.every(x=>x.dollars===null));r=T.axis23Risk(p,[{symbol:'A',weight:100},{symbol:'B',weight:0}],{showTargets:true});assert.equal(r.validTargets,true);assert.equal(r.drift.find(x=>x.symbol==='B').dollars,-400);assert.equal(r.drift.reduce((v,x)=>v+x.dollars,0),0);console.log('PASS complete target coverage gate');}

{const account=s.accounts[0],asOf='2025-01-31',summary=T.accountInvestmentSummary(s,account,T.ledger(s,asOf)),rows=T.axis32AssetCards(s,account,summary,asOf),r=rows.find(x=>x.symbol==='VTI');assert.equal(r.value,480);assert.equal(r.total,80);near(r.openReturn,20);assert.equal(r.quote,asOf);assert.equal(r.periods.length,3);assert.equal(r.periods[2].gain,80);assert.equal(r.spark.length,2);assert.equal(T.axis32SortAssets([{symbol:'B',value:5,total:10},{symbol:'A',value:10,total:0}],'gain')[0].symbol,'B');let route;app.go=(...x)=>route=x;const legend=T.axis32Legend(app,account,summary),children=(e)=>e&&typeof e==='object'?[e,...(e.children||[]).flat(Infinity).flatMap(children)]:[];const b=children(legend).find(e=>e.tag==='button');assert(txt(b).includes('100.0%')||txt(b).includes('100%'));assert(!txt(b).includes('480'));app.setState=x=>Object.assign(app.state,typeof x==='function'?x(app.state):x);b.props.onClick();assert.equal(route,undefined);assert.equal(app.state.detailHoldingSelected,'VTI');let holding=T.axis32AccountInvestments(s,account,T.ledger(s,asOf),app);const tile=children(holding).find(e=>e.props.className?.includes('v110-holding-tile'));assert.equal(tile.props['aria-pressed'],true);assert.equal(children(holding).find(e=>e.props.className?.includes('axis33-selected')).props['aria-pressed'],true);tile.props.onClick();assert.equal(app.state.detailHoldingSelected,'');assert.equal(route,undefined);children(holding).find(e=>e.tag==='button'&&txt(e)==='View investment assets ›').props.onClick();assert.deepEqual(route,['portfolioTools',{perfAccount:'a',perfSelected:''}]);app.state={data:s,detailAssetTab:'performance'};const page=T.axis32AccountInvestments(s,account,T.ledger(s,asOf),app);assert(txt(page).includes('Sort assets by'));const Carousel=T.Axis32Carousel,instance=new Carousel({rows,app,account});instance.props={rows,app,account};const view=instance.render();assert(txt(view).includes('Lifetime trading P/L'));assert(txt(view).includes('Open position return'));assert(txt(view).includes('View asset details'));assert.equal(JSON.stringify(s),before);console.log('PASS compact holdings, account-scoped asset P/L, sorting and carousel rendering');}

{const fixture=structuredClone(s);fixture.transactions.find(t=>t.type==='asset_transfer').price=0;const today='2025-01-31',target=T.quoteTargets(fixture,today).find(x=>x.symbol==='VTI'),q={...target,source:'Finnhub US quote',asOf:'2025-01-31T20:00:00.000Z',value:123},fail={symbol:'OTHER',reason:'Quote unavailable'},res=T.applyQuoteRows(fixture,[q,fail],today);assert.equal(res.count,1);assert.equal(T.axis34QuoteOutcomes(fixture,res.next,[q,fail],today)[0].outcome,'Saved');assert.equal(T.axis34QuoteOutcomes(fixture,res.next,[q,fail],today)[1].outcome,'Quote unavailable');const again=T.applyQuoteRows(res.next,[q],today);assert.equal(again.count,0);assert.equal(T.axis34QuoteOutcomes(res.next,again.next,[q],today)[0].outcome,'Already recorded');assert.equal(T.ledger(res.next,today).cash.a,T.ledger(fixture,today).cash.a);assert.equal(JSON.stringify(s),before);app.state={data:s,quoteSummary:{phase:'done',updated:1,total:T.quoteTargets(s).length}};assert(txt(T.axis34PriceHeader(app)).includes('Updated (1/'+T.quoteTargets(s).length+')'));assert(txt(app.investments()).includes('Update prices'));assert(!txt(app.investments()).includes('Market prices'));console.log('PASS compact quote counter, saved vs unchanged results, and price-only changes');}

{for(const intelTab of ['accounts','performance','allocation','risk']){app.state={data:s,intelTab};const view=app.investments();assert(txt(view).includes('Asset prices'));assert(txt(view).includes('All assets & tools'));assert(txt(view).includes('Trades & dividends'));}console.log('PASS V4 persistent investment shortcuts across all tabs');}

{const I=require('../investment.js'),r=I.returnBridge(100,{realized:20,unrealized:50},{realized:50,unrealized:100},25,5);assert.deepEqual(r,{realized:30,unrealized:50,income:25,fees:5,other:0,check:0});console.log('PASS period return bridge with fees not double-counted');}

{const ac=s.accounts[0],items=T.axis79Items(s,[ac],'2025-01-31'),r=T.axis79AssetCards(s,[ac],items,'2025-01-31').find(x=>x.symbol==='VTI');assert.equal(r.value,480);assert.equal(r.basis,400);assert.equal(r.unrealized,80);assert.equal(r.quote,'2025-01-31');assert.equal(r.end,'2025-01-31');assert.equal(r.total,r.realized+r.unrealized+r.earnings);assert.equal(T.axis79Tab('allocation'),'portfolio');assert.equal(T.axis79Tab('risk'),'analysis');assert.equal(T.axis79Tab('performance'),'analysis');assert.equal(T.axis79ScopeId([ac],{perfAccount:ac.id}),ac.id);assert.equal(T.axis79ScopeId([ac],{perfAccount:'',intelAccount:ac.id}),'');const cash=T.axis79AssetCards(s,[ac],[{symbol:'Cash',value:100,weight:100}],'2025-01-31')[0];assert.equal(cash.isCash,true);assert(txt(T.axis79AssetSlide(r,app,ac.id,true)).includes('Recorded price at 2025-01-31'));assert(txt(T.axis79AssetSlide(r,app,ac.id,true)).includes('Lifetime growth'));console.log('PASS shared asset cards, historical cutoff, cash semantics and consolidated navigation');}
