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
