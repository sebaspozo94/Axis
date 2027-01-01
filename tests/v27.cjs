// Synthetic ledger only.
const assert=require('node:assert/strict');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisCashFlow:require('../cashflow'),AxisAutomation:require('../automation'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),FolioVault:{linked:()=>false}};
require('../app');const T=window.FolioLedgerTest, empty=window.FolioEmpty;
const a=(id,name,type,opening,owner="Sebastian")=>({id,name,type,opening,owner});
const t=(id,date,type,account,amount,category,extra={})=>({id,date,type,account,amount,category,note:'',...extra});
const now='2026-12-19', prior='2026-12-18', tomorrow='2026-12-20';
const opts={axis110Reserve:'300',axis110Commitments:'0',cashflowHorizon:30};
const bank=a('bank','Everyday checking','Checking',2000);
const book=(accounts,transactions=[],extra={})=>{let s={...empty(),accounts,transactions,...extra};T.validate(s);return s}
function spend(s,d=now){
 const r=T.spending24(s,opts,d);return {date:d,cash:r.b.cash,scheduled:r.b.obligations,status:T.axis25ScheduleReview(s,{},d).map(x=>x.status),available:r.m.available,ready:r.m.ready};
}
const due={id:'rent',name:'Rent',kind:'expense',account:'bank',amount:1200,start:now,frequency:'once',paused:false};
const unposted=book([bank],[],{cashFlowSchedules:[due]}),posted=book([bank],[t('rn',now,'expense','bank',1200,'Housing',{note:'Rent'})],{cashFlowSchedules:[due]});
const restricted=book([bank,a('rs','Restricted savings','Savings',5000)]);
const renamed=T.axis64Rename(restricted,'rs',{name:'Reserve fund'});
const trade=(id,date,type,symbol,price,account='b')=>t(id,date,type,account,type==='price'?0:10*price,type==='price'?'Price':type==='buy'?'Investment purchases':'Investment sales',{symbol,price,units:type==='price'?0:10,fee:0});
const broker=a('b','Broker','Brokerage',3000),broker2=a('c','Other brokerage','Brokerage',1000);
let data=book([broker,bank],[trade('1',prior,'buy','AAA',100),trade('2',prior,'buy','BBB',100),trade('3',now,'sell','AAA',110),trade('4',now,'price','BBB',98)]);
let acct=T.axis13Scope(data,{}),cards=T.axis79AssetCards(data,acct,T.axis79Items(data,acct,now),now),details=T.v8PeriodComparison(data,now);
const alt=book([broker,bank],[trade('1','2026-11-19','buy','AAA',100),trade('2',now,'price','AAA',110)]);
const dividends=[['b',8],['c',20]].map(([id,amount],i)=>t(String(i+3),now,'income',id,amount,'Dividends',{earningsSourceAccount:id,earningsKind:'dividend',earningsAttribution:'explicit',earningsSourceAsset:'AAA'}));
let divdata=book([broker,broker2,bank],[trade('1',prior,'buy','AAA',100),trade('2',prior,'buy','AAA',100,'c'),...dividends]);
const txt=x=>Array.isArray(x)?x.map(txt).join(' '):typeof x==='object'&&x!==null?(x.children||[]).flat(Infinity).map(txt).join(' '):typeof x==='string'?x:'';
const app=Object.create(window.FolioApp.prototype);
function render(data,account,sub){app.state={page:'investments',data,perfAccount:account,intelAccount:account,intelTab:'analysis',intelAnalysisTab:sub,intelPeriod:'all',period41:'all'};app.go=()=>{};app.setState=x=>Object.assign(app.state,x);return txt(app.investments()).replace(/\s+/g,' ').slice(0,545)}
const nodes=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(nodes)]:[];
const imageText = ['Posted','Dec 18, 2026','Corner Market -$42.75','Payroll +$825.00','Pending','Market Hold -$18.00'].map(text=>({text,confidence:98}));
const imageRows=T.parse20(imageText,now,"bank",1);
const H={Income:{Employment:['Main Employment']},Expense:{Food:['Groceries']},'Other Movement':{Reimbursements:['Food'],'Internal Transfer':['Between Accounts']}};
const imgbook=book([bank],[],{classificationMetadata:{schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:H.Income,expense:H.Expense},records:[]}});
app.state={page:'transactions',modal:{kind:'scan20'},data:imgbook};
const descriptor=app.modal(),scan=new descriptor.tag(descriptor.props);scan.props=descriptor.props;scan.setState=p=>{scan.state={...scan.state,...p}};
scan.setState({source:'bank',date:now,rows:imageRows.map(r=>({...r,checked:!r.onHold})),review:true,batch:{kind:'expense',category:'Food',sub:'Groceries'}});
const tap=label=>{const b=nodes(scan.render()).find(node=>node.tag==='button'&&txt(node)===label);if(!b)throw new Error(label);b.props.onClick()};
const archived=book([bank,T.v111AccountStatus(renamed,renamed.accounts[1],'archived')]);
assert.deepEqual([prior,now,tomorrow].map(d=>spend(unposted,d).available),[500,500,500]);
assert.equal(spend(posted).available,500);
for(const ledger of [restricted,renamed,archived])assert.equal(spend(ledger).available,1700);
assert.equal(T.net(renamed,now),T.net(restricted,now));
assert.equal(T.trading27(data,{},now).day,80);
assert.equal(T.trading27(alt,{},now).day,null);
assert.equal(T.trading27(alt,{},now).week,null);
assert.equal(T.axis79AssetCards(alt,[broker],T.axis79Items(alt,[broker],now),now)[0].day,null);
assert.ok(render(divdata,'b','income').includes('Dividends $8.00'));
assert.ok(render(divdata,'c','income').includes('Dividends $20.00'));
tap('Select ready rows');
tap('Apply to 1 matching rows');
assert.deepEqual(scan.state.rows.map(r=>[r.kind,r.category,r.checked]),[
 ['expense','Food',true],['income','',true],['expense','',false]
]);
assert.equal(imgbook.transactions.length,0);
console.log('PASS V27 spending, rename, closed positions, sparse prices, income scope and mixed screenshot review');
// The shared screenshot, CSV and PDF review must never remove hidden selections.
const beforeRemove=structuredClone(scan.state.rows);
scan.setState({focus:[beforeRemove[1].id]});
tap('Remove visible selected (1)');
assert.deepEqual(scan.state.rows,[beforeRemove[0],beforeRemove[2]]);
assert.equal(scan.state.focus,null);
tap('Remove selected (1)');
assert.deepEqual(scan.state.rows,[beforeRemove[2]]);
tap('Remove');
assert.equal(scan.state.rows.length,0);
for(let i=0;i<3;i++)tap('Undo (1)');
assert.deepEqual(scan.state.rows,beforeRemove);
assert.equal(imgbook.transactions.length,0);
console.log('PASS filtered selection, empty draft and undo with categories preserved');

// Friday's price is the opening mark for Monday, including a partial sale.
const monday='2026-12-21';
function marketGap(type='Brokerage',start=prior,end=monday,extra=[]){
 const account={...broker,type},s=book([account],[
  trade('open','2026-11-02','buy','AAA',80),
  trade('close',start,'price','AAA',100),...extra,
  trade('mark',end,'price','AAA',101.29)]);
 const card=T.axis79AssetCards(s,[account],T.axis79Items(s,[account],end),end)[0];
 const total=T.trading27(s,{},end);
 assert.equal(total.day,card.day);
 assert.equal(total.week,null);
 return card;
}
const mondayCard=marketGap();
assert.equal(mondayCard.day,12.90);
assert.equal(mondayCard.previousQuote,prior);
assert.equal(mondayCard.carried,false);
assert.ok(Math.abs(T.axis163DailyPct(mondayCard)-1.29)<1e-9);
assert.equal(marketGap('Brokerage',prior,'2026-12-22').day,12.90);
assert.equal(marketGap('Crypto').day,null);
assert.equal(marketGap('Brokerage',prior,monday,[{...trade('partial',monday,'sell','AAA',99),units:2,amount:198,fee:1}]).day,7.32);
assert.equal(marketGap('Brokerage',prior,monday,[trade('newer','2026-12-20','price','AAA',102)]).day,-7.10);
console.log('PASS prior stock quotes, trading flows, fees and crypto isolation');

// A stale symbol must not erase another holding's P/L. The saved quote on
// Dec 11 precedes the weekly cutoff. Dec 18 cannot be used for that cutoff.
const mixed=book([broker,broker2],[
 trade('a0','2026-11-02','buy','AAA',80),trade('b0','2026-11-02','buy','BBB',80),
 trade('c0','2026-11-02','buy','CCC',80,'c'),
 trade('a1','2026-12-11','price','AAA',95),trade('a2',prior,'price','AAA',100),
 trade('a3',monday,'price','AAA',101),trade('b1',prior,'price','BBB',85),
 trade('c1',monday,'price','CCC',85,'c'),
 t('income',monday,'income','b',10,'Dividends')
]);
const partial=T.trading27(mixed,{},monday);
assert.equal(partial.day,10);
assert.equal(partial.week,60);
const br=partial.rows.find(r=>r.a.id==='b'),other=partial.rows.find(r=>r.a.id==='c');
assert.equal(br.daily.included,1);
assert.equal(br.daily.count,2);
assert.deepEqual(br.daily.missingCurrent,['BBB']);
assert.equal(br.weekly.gain,60);
assert.deepEqual(br.weekly.earlier,['2026-12-11']);
assert.equal(other.daily.gain,null);
assert.deepEqual(other.daily.missingOpening,['CCC']);
const even=book([broker],[trade('x1',prior,'buy','AAA',90),trade('x2',monday,'price','AAA',90),trade('y1',prior,'buy','BBB',20)]);
assert.equal(T.trading27(even,{},monday).day,0);
console.log('PASS partial coverage, previous weekly mark, no future prices, income exclusion and zero gain');

// Inclusive five-day limits for the previous session and the weekly cutoff.
function gap32(date){
 const s=book([broker],[trade('b','2026-10-01','buy','AAA',90),trade('q',date,'price','AAA',100),trade('p',monday,'price','AAA',110)]);
 return T.trading27(s,{},monday)
}
assert.equal(gap32('2026-12-16').day,100);
assert.equal(gap32('2026-12-15').day,null);
assert.equal(gap32('2026-12-09').week,100);
assert.equal(gap32('2026-12-08').week,null);
const old32=gap32('2026-11-02');
assert.equal(old32.day,null);
assert.equal(old32.week,null);
assert.equal(old32.rows[0].daily.quotes[0].opening,'2026-11-02');
const health32=book([broker,bank],[t('one','2026-09-01','income','bank',500,'Salary'),t('two','2026-11-01','income','bank',900,'Salary'),t('three','2026-11-14','expense','bank',400,'Housing'),t('earn','2026-11-15','income','b',100,'Dividends')]);
const trend32=T.indicators32(health32,T.axis121HealthSummary(health32,{},monday),400);
assert.equal(trend32.length,3);
assert.equal(trend32.at(-1).available,3000);
assert.equal(trend32.at(-1).coverage,7.5);
assert.equal(trend32.at(-1).investment,25);
assert.equal(trend32.at(-1).fixed,null);
assert.equal(trend32[1].savings,null);
assert.equal(T.spendingIssue32({eligible:1,obligations:0},{reserve:null}),'Set emergency reserve');
console.log('PASS comparison cutoffs, stale quotes, household trends and spending prompts');
