// Protect the single implementation of each application method and chart text contrast.
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(require.resolve('../app.js'),'utf8');
const assigned=[...source.matchAll(/\bApp\.prototype\.(\w+)\s*=/g)].map(m=>m[1]);
assert.equal(new Set(assigned).size,assigned.length,'Unexpected App method override');
assert(!/=\s*App\.prototype\.\w+/.test(source),'Call named methods directly');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisCashFlow:require('../cashflow'),AxisAutomation:require('../automation'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),FolioVault:{linked:()=>false}};
require('../app');
const T=window.FolioLedgerTest;
for(const [color,text] of [['#5058b4','#fff'],['#101827','#fff'],['#FFFFFF','#000'],['#ad776c','#000']]){
 assert.equal(T.tileBox22({x:0,y:0,w:50,h:35},color).color,text);
}
console.log('PASS unique screen methods and light/dark treemap labels');

// Drive the real Appearance control and render both formats with one synthetic ledger.
const prefs=new Map(),key='folio-chart-format-v1';
global.localStorage={getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v)};
const nodes=x=>x&&typeof x==='object'?[x,...(x.children||[]).flat(Infinity).flatMap(nodes)]:[];
const data=window.FolioDemo(),app=Object.create(window.FolioApp.prototype);
const cash=data.accounts.find(a=>a.type==='Checking'),broker=data.accounts.find(a=>a.type==='Brokerage');
const today=new Date().toISOString().slice(0,10);
app.state={data,activityYear:'all',activityMonth:'all',activityMapExpanded:true,detailAnalysisYear:'all'};
app.themeSettings=()=>null;app.forceUpdate=()=>{};
const dist=T.v86Distribution(data,{}),assets=T.axis79Items(data,[broker],today);
const items=[{name:'Home',value:80,color:'#344562'},{name:'Travel',value:20,color:'#177855'},{name:'Food',value:-15,color:'#935244'}];
function renderRing(props){
 const component=new T.Axis50Ring(props);
 component.props=props;component.setState=patch=>Object.assign(component.state,patch);
 return component;
}
const selected=renderRing({items,label:'Expense categories'});
const value=tree=>nodes(tree).find(n=>n.props.className==='v110-pie-amount'||n.tag==='strong').children[0];
for(const format of ['treemap','pie','treemap']){
 const button=nodes(app.themeAndChartSettings()).find(n=>n.tag==='button'&&n.children[0]===(format==='pie'?'Pie / donut':'Treemap'));
 button.props.onClick();assert.equal(prefs.get(key),format);
 const suffix=format==='pie'?'pie chart':'treemap';
 const check=(tree,name)=>{
  const plot=nodes(tree).find(n=>n.props['aria-label']===name+' '+suffix);
  assert(plot,name+' must use '+suffix);
  assert(!nodes(tree).some(n=>n.props['aria-label']===name+' '+(format==='pie'?'treemap':'pie chart')));
  const parts=nodes(plot).filter(n=>n.tag==='button'||n.props.role==='button');
  assert(parts.length>0,name+' missing chart segments');
  assert(parts.every(n=>n.tag===(format==='pie'?'path':'button')));
  return parts;
 };
 check(T.v88DistributionMap(app,dist.positive,'Assets'),'Assets account');
 check(T.v88DistributionMap(app,dist.negative,'Liabilities'),'Liabilities account');
 check(T.axis32AccountInvestments(data,broker,T.ledger(data,today),app),'Holdings');
 for(const historical of [false,true]){
  check(T.axis79AllocationView(app,assets,null,()=>{},[broker],today,{historical}),historical?'Historical allocation':'Portfolio allocation');
 }
 for(const level of ['category','subcategory']){
  app.state.detailAnalysisLevel=level;
  const account=T.v103AccountAnalysis(app,data,cash);
  check(account,'Income');check(account,'Expenses');
 }
 check(T.travelMap27(app,[{label:'Trip',net:30}]),'Travel allocation');
 app.state.activityView='list';check(app.transactions(),'Activity category');
 app.state.activityView='charts';app.state.activityChartStyle=format==='pie'?'treemap':'pie';
 for(const level of ['type','category','subcategory']){
  app.state.activityChartLevel=level;
  check(app.transactions(),'Activity '+level);
 }
 for(const label of ['Budget spending categories','Spending categories','Income categories','Expense categories']){
  const chart=renderRing({items,label,budget:label==='Budget spending categories'});
  const parts=check(chart.render(),label);
  assert.equal(parts.length,2);
  parts[1].props.onClick();
  assert.equal(check(chart.render(),label)[1].props['aria-pressed'],true);
  assert.equal(value(chart.render()),'$20.00');
  check(chart.render(),label)[0].props.onClick();assert.equal(value(chart.render()),'$80.00');
  const current=check(chart.render(),label)[0];current.props.onClick();
  assert.equal(value(chart.render()),'$85.00','Refund must reduce the net total');
 }
 const legacy=nodes(app.basicCategoryDistribution(data,data.transactions,'income',{})).find(n=>n.tag===T.Axis50Ring);
 assert(legacy);check(renderRing(legacy.props).render(),'Category distribution');
 if(!selected.state.selected)check(selected.render(),'Expense categories')[1].props.onClick();
 assert.equal(check(selected.render(),'Expense categories')[1].props['aria-pressed'],true);
 const refunds=renderRing({items:[items[2]],label:'Refunds',budget:true}).render();
 assert.equal(value(refunds),'-$15.00');
 assert(!nodes(refunds).some(n=>n.props.className==='v110-pie'||n.props.className==='v91-map v110-holdings-map'));
}
console.log('PASS shared formats across Dashboard, Activity, Accounts, Investments, Travel, Budget and category reports');
