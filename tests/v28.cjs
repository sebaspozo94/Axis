// Synthetic ledger only.
const assert=require('node:assert/strict');
global.window={React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisCashFlow:require('../cashflow'),AxisAutomation:require('../automation'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),FolioVault:{linked:()=>false}};
require('../app');const T=window.FolioLedgerTest, empty=window.FolioEmpty;
const a=(id,name,type,opening,owner="Sebastian")=>({id,name,type,opening,owner});
const t=(id,date,type,account,amount,category,extra={})=>({id,date,type,account,amount,category,note:'',...extra});
const source='b',end='2025-01-31',csv=(text,flip=false)=>T.csv28(text,end,source,flip);
const s={...empty(),accounts:[a('a','First','Checking',500),a('b','Second','Savings',500)],transactions:[
 t('1','2024-12-31','expense','a',90,'Home',{note:'Landlord'}),
 t('2','2025-01-01','expense','b',90,'Home',{note:'Rent'}),
 t('3','2025-01-10','transfer','a',35,'Internal transfers',{to:'b',destinationDate:'2025-01-18'})]};
const snapshot=JSON.stringify(s);
const out=csv('Transaction Date,Description,Amount,Status\r\n1/7/25,"My, apartment",-90,Posted\r\n1/25/25,Coffee,+35,Pending\r\n02/30/25,Invalid,8,Posted');
assert.deepEqual(out.issues,[4]);
const [r,p]=out.rows;
assert.equal(r.note,'My, apartment');assert(p.onHold);
const flags=T.duplicates20(s,out.rows);
assert.equal(flags.details.get(r.id).length,2);
assert.match(flags.details.get(r.id)[1],/First.*Landlord.*different account/);
assert.match(flags.get(p.id),/Recorded transfer.*2025-01-18/);
const match=patch=>T.duplicates20(s,[{...r,...patch}]).get(r.id);
assert(!match({date:'2025-01-09'}));
assert(match({date:'2024-12-24'}));
assert(!match({date:'2024-12-23'}));
assert(!match({amount:'91'}));assert(match({amount:'91',note:'Rent'}));
assert.throws(()=>T.prepare20(s,[{...r,checked:true}]),/possible duplicate/);
assert.equal(csv('Date,Description,Amount\n2025-01-05,Shop,32',true).rows[0].kind,'expense');
const split=csv('Date,Payee,Debit,Credit\n01/02/25,Store,"$1,123.00",\n01/03/25,Payroll,,500\n01/04/25,Both,3,2');
assert.deepEqual(split.rows.map(x=>[x.kind,x.amount]),[['expense','1123.00'],['income','500.00']]);assert.deepEqual(split.issues,[4]);
const lines=T.pdfLines28(['-$90.00','Rent','01/07/25'].map((str,i)=>({str,height:10,transform:[1,0,0,1,300-i*90,200+i]})));
const pdf=T.pdfRows28(lines,end,source,1);
assert.equal(pdf[0].note,'Rent');assert.equal(pdf[0].amount,'90.00');
assert(T.duplicates20(s,pdf).has(pdf[0].id));
assert.equal(JSON.stringify(s),snapshot);
console.log('PASS V28 local activity drafts, PDF columns, CSV directions, account and date boundaries, duplicate guard and immutability');

// V67 · image/PDF/CSV share earnings posting, review and duplicate checks.
{
 let book=T.household40(empty(),{mode:'individual',person:'Alex'});
 const account=a('b','Tokens','Crypto',100,'Alex');
 const buy=t('buy','2025-01-01','buy','b',100,'Investment purchases',{symbol:'ATOM',units:10,price:10,fee:0});
 book=T.v90Record({...book,accounts:[account],transactions:[buy]},buy,{type:'Other Movement',category:'Investments',subcategory:'Buy'},null);
 const before=JSON.stringify(book);
 const [row]=csv('Timestamp,Transaction Type,Asset,Quantity Transacted,Price Currency,Total (inclusive of fees and/or spread),Notes\n2025-01-10 01:02:03 UTC,Staking Income,ATOM,0.12345678,USD,$1.25,Reward').rows;
 const reward={...T.suggest20(book,row),checked:true};
 assert.deepEqual([reward.kind,reward.sourceAsset,reward.receive,reward.buyUnits,reward.amount],['staking','ATOM','reinvest','0.12345678','1.25']);
 assert.throws(()=>T.prepare20(book,[reward]),/Confirm the warning/);
 const approved={...reward,reviewed27:true};
 assert.throws(()=>T.prepare20(book,[{...approved,buyUnits:''}]),/units/);
 assert.throws(()=>T.prepare20(book,[{...approved,sourceAsset:'UNKNOWN'}]),/asset/);
 const result=T.prepare20(book,[approved]);
 assert.equal(result.next.lastImport.length,2);
 assert.equal(result.next.transactions[1].earningsKind,'staking');
 assert.equal(result.next.transactions[2].units,.12345678);
 assert.equal(result.next.transactions[1].linkedEventId,result.next.transactions[2].linkedEventId);
 assert(T.duplicates20(result.next,[reward]).has(reward.id));
 assert.equal(JSON.stringify(book),before);
 const [div]=csv('Run Date,Action,Symbol,Description,Amount ($)\n01/25/2025,DIVIDEND RECEIVED,ATOM,Example,$3.20').rows;
 const cash=T.prepare20(book,[{...T.suggest20(book,div),checked:true,reviewed27:true}]);
 assert.equal(cash.next.lastImport.length,1);
 assert.equal(cash.next.transactions.at(-1).earningsSourceAsset,'ATOM');
 assert.equal(cash.next.transactions.at(-1).earningsKind,'dividend');
 const lines=(...texts)=>texts.map(text=>({text,confidence:98}));
 const [stake]=T.parse20(lines('Jan 9, 2025','Staking reward +0.12 ATOM +$1.42'),end,'b',1);
 assert.deepEqual([stake.kind,stake.amount,stake.buyUnits,stake.assetHint],['staking','1.42','0.12','ATOM']);
 const [wrapped]=T.pdfRows28(lines('01/08/25 Cash Dividend ATOM','+$3.23'),end,'b',2);
 assert.equal(wrapped.kind,'dividend');assert.equal(wrapped.amount,'3.23');assert(wrapped.ambiguous);
 assert.equal(T.suggest20(book,wrapped).sourceAsset,'ATOM');
 assert.equal(csv('Date,Description,Amount\n01/02/25,Dividend withholding tax,-1').rows[0].kind,'expense');
 assert.equal(csv('Date,Description,Amount,Currency\n01/02/25,Coffee,-5,EUR').issues.length,1);
}
{
 const hierarchy={Expense:{Food:['Groceries','Restaurants'],Home:['Rent']},Income:{},'Other Movement':{}};
 const book={...s,transactions:[],classificationMetadata:{schema:'folio-category-metadata-v1',activity_hierarchy:hierarchy,category_hierarchy:{expense:hierarchy.Expense,income:{}},records:[]}};
 const [store,listed]=csv('Date,Description,Amount,Category\n01/02/25,Whole Foods,-1,\n01/03/25,Other vendor,-4,Rent').rows;
 assert.equal(T.suggest20(book,store).sub,'Groceries');
 assert.equal(T.suggest20(book,listed).sub,'Rent');
}

// V68–73 draft. These fixtures use no live account data.
{
 const draft=T.phrase68(s,{},'Yesterday $45 groceries at Store using First',end);
 assert.equal(draft.account,'a');
 assert.equal(draft.tradeDate,'2025-01-30');
 assert.equal(draft.amount,'45');
 assert.equal(draft.note,'Store');
 const mapped=T.csv28('PostedOn,What,Net,Units,Asset,Cost\n01/23/25,Bought,-101,2,TEST,1',end,source,false,
  ['Date','Description','Amount','Quantity','Symbol','Fees']);
 assert.deepEqual(mapped.issues,[]);
 const [buy]=mapped.rows;
 assert.equal(buy.kind,'buy');
 assert.equal(buy.tradeAsset,'TEST');
 assert.equal(buy.tradeFee,1);
 assert.deepEqual(T.reconcile69([buy,{kind:'income',amount:'10'},{kind:'expense',amount:'3',onHold:true}],{opening:'200',closing:'109'}),
  {net:-91,expected:109,difference:0});
 assert.equal(T.review69([buy],new Map(),s).Uncertain.length,1);
 assert.equal(T.cadence70(['2024-11-30','2024-12-31','2025-01-31']).date(1),'2025-02-28');
 assert.equal(T.cadence70(['2024-12-31','2025-01-31']),null);
 const book={...s,accounts:[a('a','First','Checking',100)],transactions:
  ['2024-11-05','2024-12-05','2025-01-05'].map((date,i)=>t('r'+i,date,'expense','a',i===2?65:50,'Home',{note:'Lease'}))};
 const before=JSON.stringify(book);
 assert.equal(T.issues71(book,{},end).get('Negative cash')[0].account,'a');
 const pattern=T.patterns72(book,{},end).find(r=>r.name==='Lease');
 assert.equal(pattern.frequency,'monthly');
 assert.equal(pattern.start,'2025-02-05');
 assert.ok(pattern.change);
 const lease={id:'lease',kind:'expense',name:'Lease',account:'a',amount:65,frequency:'monthly',start:'2024-11-05'};
 const planned=r=>T.patterns72({...book,cashFlowSchedules:[{...lease,...r}]},{},end);
 assert.equal(planned({paused:true}).length,0);
 assert.equal(planned({end:'2025-01-06'})[0].saved,undefined);
 assert.equal(planned({frequency:'once'})[0].saved,undefined);
 const base=T.axis14Projection(book,{},end);
 const forecast=T.preview83(book,{},base,[{...pattern,date:pattern.start}]);
 assert.equal(forecast.end,base.end-65);
 assert.equal(base.events.length,0);
 assert.equal(forecast.schedules.length,0);
 assert.equal(forecast.events[0].estimate,true);
 const days=T.daily73({points:[{date:end,value:100},{date:'2025-02-01',value:-5}],events:[{date:'2025-02-01',name:'Lease',delta:-105}]});
 assert.equal(days[0].events.length,0);
 assert.equal(days[1].events[0].name,'Lease');
 assert.equal(days[1].value,-5);
 assert.equal(JSON.stringify(book),before);
 assert.equal(JSON.stringify(s),snapshot);
}

// V74 · phrases from the entry guide and a calendar with both saved and inferred events.
{
 const data={...s,transactions:[],accounts:[a('c','C-Chase','Checking',0),a('d','Discover','Credit card',0)],
  classificationMetadata:{activity_hierarchy:{Expense:{Food:['Groceries','Dining']},Income:{Employment:['Salary']},'Other Movement':{}},records:[]}};
 const enter=x=>T.phrase68(data,{},x,end);
 const move=enter('Transfer $100 from Chase to Discover');
 assert.deepEqual([move.direction,move.account,move.to],['transfer','c','d']);
 assert.equal(enter('VTI dividend $15'),null);
 const groceries=enter('45 groceries at Walmart using Chase');
 assert.deepEqual([groceries.note,groceries.account,groceries.category,groceries.subcategory],['Walmart','c','Food','Groceries']);
 const store=enter('Yesterday $25 at Target using Discover');
 assert.deepEqual([store.note,store.account,store.tradeDate],['Target','d','2025-01-30']);
 const salary=enter('Received $2,500 salary into Chase');
 assert.deepEqual([salary.type,salary.amount,salary.subcategory,salary.account],['Income','2500','Salary','c']);
 assert.equal(T.phrase68(data,{},'Target $25',end,'d').account,'d');
 assert.equal(enter('01/15/2025 $30 at Station 2').amount,'30');
 assert.equal(enter('25+10 at Target'),null);
 const p={account:'',eligible:[{id:'c'},{id:'x',brokerage34:'invest'}],schedules:[]};
 const rent={kind:'expense',account:'c',name:'Rent',amount:900,start:'2025-02-28',last:'2025-01-31',frequency:'monthly'};
 const payouts=[{date:'2025-03-07',kind:'dividend',symbol:'TEST',sourceId:'invest',account:'Brokerage',amount:3}];
 const month=state=>T.expected74([rent,{...rent,saved:{id:'saved'}}],payouts,state,'2025-03-01','2025-03-31',end);
 assert.deepEqual(month(p).map(x=>[x.date,x.delta]),[['2025-03-07',3],['2025-03-31',-900]]);
 assert.equal(month({...p,account:'c'}).length,1);
 assert.equal(month({...p,account:'x'})[0].payout,true);
 assert.equal(month({...p,schedules:[{name:'TEST dividend',kind:'income',account:'x',frequency:'once',start:'2025-03-07'}]}).length,1);
 assert.equal(p.schedules.length,0);
}
