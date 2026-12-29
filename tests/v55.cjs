// All investment activity below uses generated, local fixtures.
const assert=require('node:assert/strict');
const {test}=require('node:test');
global.window={
 React:{createElement:(tag,props,...children)=>({tag,props:props||{},children}),Component:class{}},
 FolioFinance:require('../finance'),FolioV7:require('../v7'),AxisAutomation:require('../automation'),
 AxisCashFlow:require('../cashflow'),AxisInvestment:require('../investment'),Axis18:require('../axis18'),FolioVault:{linked:()=>false}
};
require('../app');
const T=window.FolioLedgerTest,day='2025-05-10';
function book(){
 const s=T.household40(window.FolioEmpty(),{mode:'shared',person:'Alex',partner:'Jamie'});
 s.accounts=['bank','broker','second','other','inactive'].map((id,i)=>({
  id,name:'Test '+id,owner:i===3?'Jamie':'Alex',type:i?'Brokerage':'Checking',opening:1000,archived:i===4
 }));
 return s;
}
const order={date:day,account:'broker',symbol:':new',newSymbol:' test-a ',buyMode:'total',units:'0.38769',totalPaid:'100.00',fee:'0.37'};
function post(s,f=order){
 const trade={id:'test',type:'buy',date:f.date,account:f.account,note:'Fractional purchase',category:'Investment purchases',...T.purchase55(s,f)};
 const next=T.v90Record({...s,transactions:[...s.transactions,trade]},trade,{type:'Other Movement',category:'Investments',subcategory:'Buy'},null);
 return {trade,next};
}
test('Current symbols are unique by account and date. Exclude closed positions, quotes, lending and other owners',()=>{
 const s=book();
 const asset=(account,symbol,type='buy',date=day)=>({account,symbol,type,date,amount:type==='price'?0:10,fee:0,price:10,units:type==='price'?0:1,category:'Investment purchases',note:''});
 s.transactions=[asset('broker','ZZZ'),asset('broker','AAA'),asset('broker','AAA'),asset('broker','SOLD'),asset('broker','SOLD','sell'),
  asset('second','ZZZ'),asset('second','BBB'),asset('other','DIFFERENT'),asset('inactive','ARCHIVED'),asset('broker','LATER','buy','2025-05-11'),
  asset('broker','SIRLOINUSDC'),asset('broker','AXL0123456789ABCDEF'),asset('broker','CASH'),asset('broker','QUOTE','price')].map((t,i)=>({...t,id:String(i)}));
 const before=JSON.stringify(s);
 assert.deepEqual(T.purchaseAssets55(s,'broker',day),{held:['AAA','ZZZ'],others:['BBB']});
 assert.deepEqual(T.purchaseAssets55(s,'broker','2025-05-09'),{held:[],others:[]});
 assert.deepEqual(T.purchaseAssets55(s,'second',day),{held:['BBB','ZZZ'],others:['AAA']});
 assert.deepEqual(T.purchaseAssets55(s,'other',day),{held:['DIFFERENT'],others:[]});
 assert.deepEqual(T.purchaseAssets55(s,'',''),{held:[],others:[]});
 assert.equal(T.purchase55(s,{...order,symbol:'BBB'}).symbol,'BBB');
 assert.throws(()=>T.purchase55(s,{...order,symbol:'SOLD'}),/current asset/);
 assert.equal(T.purchase55(s,{...order,symbol:'SOLD'},s.transactions[3]).symbol,'SOLD');
 assert.equal(JSON.stringify(s),before);
});
test('A fractional buy and funding transfer reconcile to the cent with fee counted once',()=>{
 const s=book(),before=JSON.stringify(s),{trade,next}=post(s);
 assert.deepEqual([trade.amount,trade.fee,trade.symbol,trade.price],[99.63,.37,'TEST-A',99.63/.38769]);
 assert.equal(T.ledger(next,day).cash.broker,900);
 const funded=T.v105FundPurchase(next,trade,'bank','transfer'),l=T.ledger(funded,day);
 assert.equal(funded.transactions.at(-1).amount,100);
 assert.equal(l.cash.broker,1000);assert.equal(l.cash.bank,900);
 assert.equal(l.holdings[0].basis,100);assert.equal(l.holdings[0].value,99.63);
 assert.equal(T.breakdown(funded,funded.transactions).expense,0);
 assert.equal(T.validate(funded),funded);
 assert.equal(JSON.stringify(s),before);
 for(const k of ['buyMode','newSymbol','totalPaid'])assert(!Object.hasOwn(trade,k));
 const doc=JSON.stringify(T.portableExport(funded));
 const review=T.accountReview(window.FolioEmpty(),doc);
 const restored=T.prepareAccounts(window.FolioEmpty(),doc,review.map((a,i)=>({target:'create',type:s.accounts[i].type}))).next;
 assert.deepEqual(T.ledger(restored,day),l);
 const repeat=T.repeat54(next,trade,day).draft;
 assert.deepEqual(T.purchase55(next,{...repeat,buyMode:'price'}),T.purchase55(s,order));
});
test('Existing price entry keeps price precision and applies the fee once',()=>{
 const s=book();
 const {trade,next}=post(s,{...order,buyMode:'price',units:2.5,price:'19.9876543',fee:'0.03'});
 assert.deepEqual([trade.amount,trade.price,trade.fee],[49.97,19.9876543,.03]);
 assert.equal(T.ledger(next,day).cash.broker,950);
 assert.equal(T.ledger(next,day).holdings[0].basis,50);
 assert.equal(T.validate(next),next);
});
test('Large and small quantities and repeating decimals match the original debit after serialization',()=>{
 for(const units of [3,7,2.3333333333,.00000347,.0123456789,1234567.890123]){
  for(const total of [.03,.3,1,10.01,100.23,3999.99]){
   const {next}=post(book(),{...order,units,totalPaid:total,fee:'.01'});
   const l=T.ledger(T.validate(JSON.parse(JSON.stringify(next))),day);
   assert.equal(Math.round(l.cash.broker*100),100000-Math.round(total*100));
   assert.equal(Math.round(l.holdings[0].basis*100),Math.round(total*100));
  }
 }
});
test('Reject amounts with sub-cent fees, impossible totals, missing selections and reserved symbols at save',()=>{
 const s=book();
 for(const patch of [{units:0},{units:-1},{units:Infinity},{totalPaid:'1.009'},{fee:-.01},{fee:.001},{fee:100},{fee:101},{fee:'bad'},
  {buyMode:'unknown'},{buyMode:'price',price:0},{buyMode:'price',price:1e-8},{totalPaid:NaN},{account:'none'},{date:'2100-01-01'},
  {symbol:''},{newSymbol:'   '},{newSymbol:'SIRLOINUSDC'},{newSymbol:'CASH'},{newSymbol:'axl0123456789abcdef'}]){
  assert.throws(()=>T.purchase55(s,{...order,...patch}),Error,JSON.stringify(patch));
 }
 assert.equal(T.purchase55(s,{...order,fee:''}).amount,100);
});
