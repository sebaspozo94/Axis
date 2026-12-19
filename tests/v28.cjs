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
