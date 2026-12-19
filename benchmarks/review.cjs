// Run with node benchmarks/review.cjs. No browser, vault, provider or network.
const {performance}=require('node:perf_hooks'),assert=require('node:assert/strict');
global.window={React:{createElement:()=>null,Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js'),AxisAutomation:require('../automation.js')};
require('../app.js');
const T=window.FolioLedgerTest;
function time(fn){const start=performance.now();fn();return +(performance.now()-start).toFixed(1)}
const report=[];
for(const size of [1000,10000,25000,50000]){
 const s=window.FolioEmpty();
 s.accounts=[{id:'a',type:'Checking',name:'Checking',opening:0,owner:'Sebastian'}];
 s.transactions=Array.from({length:size},(_,i)=>({id:'t'+i,type:'expense',account:'a',date:new Date(Date.UTC(2020,0,1+i%1827)).toISOString().slice(0,10),note:'Merchant '+i%300,category:'Home',amount:i%75+1}));
 T.axis140MarkRevision(s);
 const scan=Array.from({length:50},(_,i)=>({id:'s'+i,date:'2025-02-01',source:'a',amount:String(i+1),note:'Merchant '+i,kind:'expense'}));
 const csv=s.transactions.slice(0,500).map(t=>({...t,amount:-t.amount,name:t.note}));
 const suggestions=time(()=>scan.forEach(r=>T.suggest20(s,r)));
 const edits=time(()=>{for(let i=0;i<10;i++)assert.equal(T.duplicates20(s,scan).size,0)});
 const statement=time(()=>assert.equal(window.AxisAutomation.match(csv,csv.concat(s.transactions.slice(500).map(t=>({...t,amount:-t.amount})))).rows.length,500));
 const months=time(()=>{for(let i=1;i<=12;i++)assert(T.v83ActivityRows(s,{activityYear:'2020',activityMonth:String(i).padStart(2,'0')}).length)});
 report.push({size,suggestions,edits,statement,months});
}
console.table(report);
