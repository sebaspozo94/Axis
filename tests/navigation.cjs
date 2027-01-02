const assert=require('node:assert/strict');
const R={createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}};
global.window={React:R,FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),FolioVault:{linked:()=>false}};
require('../app.js');
const app=Object.create(window.FolioApp.prototype),calls=[];
app.state={data:window.FolioEmpty(),page:'settings'};
app.go=(...args)=>calls.push(args);
app.setState=patch=>Object.assign(app.state,patch);
const nodes=x=>x&&typeof x==='object'?[x,...(x.children||[]).flatMap(nodes)]:[];
const txt=x=>x&&typeof x==='object'?(x.children||[]).map(txt).join(' '):typeof x==='string'?x:'';
const tree=app.settings(),buttons=nodes(tree).filter(n=>n.tag==='button'&&n.props.className==='v6-row');
assert.equal(buttons.length,10);
for(const name of ['Accounts & activity','Data & security','Personalization','Household','Investments'])assert(txt(tree).includes(name));
for(const name of ['Portfolio tools','Asset prices','Reports','Budget & financial health'])assert(!txt(tree).includes(name));assert(!txt(tree).includes('Optional breakdowns on Home'));
buttons.forEach(x=>x.props.onClick());
assert.equal(app.state.modal.kind,'manage183');app.state.modal=null;
assert.deepEqual(calls.map(c=>c[0]),['appearance','customize','accountTools','categoryTools','dataHealth','exchangePage','sync','backupTools','valuations']);
{
 const prefs=new Map([['axis-home-layout-23','["summary","balances"]'],['axis-summary-24','["Monthly savings"]'],['axis18-dashboard50','compact']]);
 global.localStorage={getItem:key=>prefs.get(key),setItem:(key,value)=>prefs.set(key,value)};
 assert(txt(buttons[1]).includes('Customize Dashboard'));
 const view=()=>nodes(app.customize());
 const option=name=>view().find(n=>n.props['aria-label']===name).props;
 assert.equal(option('Dashboard layout').value,'compact');
 assert.equal(option('Financial summary position').value,'1');
 assert.equal(option('Monthly budget position').value,'0');
 assert.equal(view().filter(n=>n.tag==='input'&&n.props.checked&&n.props.disabled).length,1);
 option('Account balances position').onChange({target:{value:'0'}});
 assert.equal(prefs.get('axis-home-layout-23'),'["summary"]');
 assert(view().find(n=>n.props['aria-label']==='Financial summary position').children[0].props.disabled);
 view().find(n=>n.tag==='button'&&txt(n)==='Restore default layout').props.onClick();
 assert.equal(option('Monthly budget position').value,'1');
 assert.equal(option('Dashboard layout').value,'standard');
 assert.equal(view().filter(n=>n.tag==='input'&&n.props.checked).length,5);
 delete global.localStorage;
}
calls.length=0;const hub=app.planning(),links=nodes(hub).filter(n=>n.tag==='button'&&n.props.className==='v6-row');assert.equal(links.length,9);links.forEach(n=>n.props.onClick());assert.deepEqual(calls.map(c=>c[0]),['budget','cashflow','health','review','plan','strategy','plan','analytics','analytics']);
const routes=new Map(calls.slice(0,5).concat([calls[7]]));
assert.equal(calls[6][1].planTab,'projection');
assert.equal(calls[8][1].axis46InsightsView,'month');
assert.equal(calls[7][1].axis46InsightsView,'recent');
assert.equal(nodes(hub).find(n=>n.props['aria-label']==='Planning tools').tag,'nav');
assert.equal(routes.get('health'),undefined);assert.equal(routes.get('cashflow'),undefined);assert.equal(routes.get('budget').v6BudgetTab,'month');
assert.equal(routes.get('plan').planTab,'goals');assert.equal(routes.get('analytics').analyticsTab,'insights');assert.equal(routes.get('review').autoTab,'center');
for(const title of ['Spending & budget','Financial security','Goals & projections','Reports & review'])assert(txt(hub).includes(title));
assert(!txt(hub).includes('Vault & backups'));
app.state.page='analytics';
app.state.analyticsTab='compare';
let report=app.analytics();assert(txt(report).includes('Compare periods')||txt(report).includes('Compare'));
assert(nodes(report).filter(n=>n.props['aria-label']==='Report section').length===1);
app.state.analyticsTab='wealth';report=app.analytics();assert(!txt(report).includes('Net worth history')||txt(report).includes('Net worth history remains on Dashboard'));assert(txt(report).includes('Wealth attribution'));assert(txt(report).includes('Calculate wealth attribution'));assert(!txt(report).includes('Monthly cash flow'));assert(!txt(report).includes('Account balances'));
assert(txt(app.overviewTools()).includes('Wealth attribution'));
console.log('PASS grouped Settings routes, canonical report sections, legacy wealth link');

app.state.page='plan';app.state.planTab='goals';let plan=app.plan();assert(txt(plan).includes('Financial goals'));assert(!txt(plan).includes('PROJECTED VALUE'));assert(!nodes(plan).some(n=>n.tag==='button'&&txt(n)==='Cash flow'));
app.state.planTab='projection';plan=app.plan();const simulatorNode=nodes(plan).find(n=>n.tag?.name==='Axis130Independence');assert(simulatorNode,'Legacy projection route must reach the actual independence simulator');const simulator=new simulatorNode.tag(simulatorNode.props);simulator.props=simulatorNode.props;const simulatorView=simulator.render();assert(txt(simulatorView).includes('Financial independence projection'));assert.equal(nodes(simulatorView).find(n=>n.props['data-testid']==='fi-target').children[0],'$900,000.00');assert(!txt(simulatorView).includes('Linked goals'));
app.state.page='review';let review=app.review();assert(txt(review).includes('Statement reconciliation'));
app.state.page='analytics';app.state.analyticsTab='trends';report=app.analytics();assert(txt(report).includes('Savings rate'));assert(nodes(report).some(n=>n.props['aria-label']==='Chart periods'));
assert.deepEqual(nodes(report).filter(n=>n.props['aria-label']==='Trend period').flatMap(n=>n.children.map(txt)),['Month','Quarter','Year','Custom']);
assert(nodes(report).some(n=>n.props.title==='Net cash movements'&&typeof n.props.content==='function'));
console.log('PASS goals/projections, statement reconciliation and financial trends screen');

{const p=Object.create(window.FolioApp.prototype);p.state={data:window.FolioEmpty(),page:'accounts'};p.backStack=[];p.forwardStack=[];p.routeSnapshot=()=>({values:p.state});let route;p.navigateRoute=x=>route=x;global.localStorage={getItem:()=>null};p.go('transactions');assert.equal(route.activityView,'calendar');global.localStorage={getItem:k=>k==='axis-activity-view-v83'?'list':null};p.go('transactions');assert.equal(route.activityView,'list');p.go('budget',{v6BudgetTab:'health'});assert.equal(route.page,'health');p.go('plan',{planTab:'cashflow'});assert.equal(route.page,'cashflow');p.go('transactions',{activityView:'list',activityAccount:'a'});assert.equal(route.activityView,'list');assert.equal(route.activityAccount,'a');console.log('PASS RC1 Activity preference on normal navigation; explicit drilldown preserved');}

assert(!txt(tree).includes('Net worth history'));assert(!txt(tree).includes('Risk & strategy'));console.log('PASS single canonical routes for wealth and risk');

assert.match(window.FolioLedgerTest.AXIS_RELEASE,/^V\d+\.\d+(?:\.\d+)?$/);assert(!txt(report).includes('Account cash movements'));const fs=require('node:fs'),path=require('node:path');const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');assert(html.includes('<title>AXIS '+window.FolioLedgerTest.AXIS_RELEASE));assert(sw.includes('axis-app-v'+window.FolioLedgerTest.AXIS_RELEASE.slice(1).replaceAll('.','-')));assert(txt(hub).includes('Financial checklist & reconciliation'));console.log('PASS consistent release label, cache version, canonical checklist route and uncluttered trends');

// V6.6 pure intelligence calculations.
{const T=window.FolioLedgerTest,q={validTargets:true,invested:1000,drift:[{symbol:'A',value:800,target:60},{symbol:'B',value:200,target:40}]},r=T.axis60Rebalance(q,200);assert.equal(r.reduce((n,x)=>n+x.add,0),200);assert.equal(r.find(x=>x.symbol==='B').add,200);assert.equal(T.axis60Rebalance({...q,validTargets:false},200),null);const o=T.axis60Overlap('AAPL, 10\nMSFT, 20','AAPL, 8\nMSFT, 22');assert.equal(o.rows.reduce((n,x)=>n+x.value,0),28);assert.throws(()=>T.axis60Overlap('AAPL, 101','AAPL, 8'));const p=T.axis60BudgetPace(window.FolioEmpty(),{},{name:'Dining',value:140,limit:300},{month:'2026-12',from:'2026-12-01',multiplier:1},'2026-12-14');assert.equal(p.total,31);assert.equal(p.projected,310);assert.equal(p.remaining,160);assert.equal(T.axis60BudgetPace(window.FolioEmpty(),{},{name:'Dining',value:140,limit:300},{month:'2026-11',from:'2026-11-01',multiplier:1},'2026-12-14'),null);console.log('PASS V6.6 contribution-only allocation, manual ETF overlap and calendar-aware budget forecast');}

{const s={transactions:[{type:'buy',account:'a',symbol:'VTI'},{type:'sell',account:'a',symbol:'SPMO'},{type:'buy',account:'b',symbol:'VXUS'},{type:'asset_transfer',account:'b',to:'a',symbol:'JEPI'},{type:'price',account:'a',symbol:'UNKNOWN'}],holdings:[]};assert.deepEqual(window.FolioLedgerTest.axis62EarningAssets(s,'a'),['JEPI','SPMO','VTI']);assert.deepEqual(window.FolioLedgerTest.axis62EarningAssets(s,'missing'),[]);console.log('PASS earnings source asset account scope, historical positions and exclusion of quote-only tickers');}

{const T=window.FolioLedgerTest,s=window.FolioEmpty();s.accounts=[{id:'a',name:'S-Old',type:'Checking',opening:500,owner:'Sebastian'}];s.categories=[{name:'Home',kind:'expense',color:'#123456'}];s.transactions=[{id:'t',date:'2026-12-01',type:'expense',account:'a',amount:10,category:'Home',note:'Test'}];s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:{Income:{},Expense:{Home:['Rent']},'Other Movement':{}},category_hierarchy:{income:{},expense:{Home:['Rent']}},records:[{transaction_id:'t',activity_type:'Expense',activity_category:'Home',activity_subcategory:'Rent',category:'Home',subcategory:'Rent'}]};const next=T.axis64Rename(s,'a',{name:'Checking',statementName:'Bank everyday checking',accountLast4:'0123'});assert.equal(next.accounts[0].name,'Checking');assert.equal(next.accounts[0].accountLast4,'0123');assert(next.accounts[0].aliases.includes('S-Old'));assert.deepEqual(next.transactions,s.transactions);assert.deepEqual(T.ledger(next,'2026-12-14').balances,T.ledger(s,'2026-12-14').balances);assert.throws(()=>T.axis64Rename(s,'a',{name:'Checking',accountLast4:'123456789'}));const p=Object.create(window.FolioApp.prototype);p.state={data:s};const editor=p.categoryAdmin();assert.equal(editor.tag.name,'Axis63CategoryAdmin');const instance=new editor.tag(editor.props);instance.props=editor.props;assert(nodes(instance.render()).some(n=>n.props['aria-label']==='Delete category Home'));const plain=Object.create(window.FolioApp.prototype);plain.state={data:window.FolioEmpty()};assert(txt(plain.categoryAdmin()).includes('Manage categories'));console.log('PASS account identity preserves ledger and old aliases; actual category editor active and deletion visible');}

{const p=Object.create(window.FolioApp.prototype);p.state={data:window.FolioEmpty(),axis65BackupTab:'restore'};const old=window.FolioVault.linked;window.FolioVault.linked=()=>true;try{const r=p.backupTools();assert(txt(r).includes('Restore unavailable while synchronization is connected.'));assert(!nodes(r).some(n=>n.props.name==='backupPassword'));assert(nodes(r).some(n=>n.tag?.name==='Axis31BackupVerifier'));p.state.axis65BackupTab='advanced';assert(nodes(p.backupTools()).filter(n=>n.tag==='button'&&['Erase all records','Load sample data'].includes(txt(n))).every(n=>n.props.disabled===true));}finally{window.FolioVault.linked=old;}console.log('PASS linked-vault recovery and reset controls are safely disabled, verification remains available');}

{
 const T=window.FolioLedgerTest,s=window.FolioEmpty();
 s.accounts=['A','B','C'].map(id=>({id,name:id,opening:10,type:'Checking',owner:'Sebastian'}));
 const next=T.orderedAccounts22(s,['C','A','B']);
 assert.deepEqual(next.accounts.map(a=>a.id),['C','A','B']);
 assert.equal(next.transactions,s.transactions);assert.equal(next.accounts[0],s.accounts[2]);
 assert.equal(s.accounts[0].id,'A');assert.throws(()=>T.orderedAccounts22(s,['A','A','C']));
 assert.throws(()=>T.orderedAccounts22(s,['C','A']));
 const h={months:[{from:'2025-01-01',income:500,expense:200,savings:300},{from:'2025-02-01',income:0,expense:-20,savings:20}]};
 const controls=nodes(T.monthlyCash22(app,h)).filter(x=>x.tag==='button');
 assert.equal(controls.length,2);assert(controls[1].props['aria-pressed']);
 controls[0].props.onClick();assert(txt(T.monthlyCash22(app,h)).includes('$300.00'));
 console.log('PASS account order validates membership and preserves ledger, cash chart selection and refund month');
}
