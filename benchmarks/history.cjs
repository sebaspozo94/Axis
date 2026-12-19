// Synthetic transfer-heavy annual history. Timings are local and informational.
const assert=require('node:assert/strict');
global.window={React:{createElement:()=>null,Component:class{}},FolioFinance:require('../finance.js'),FolioV7:require('../v7.js')};
require('../app.js');
const T=window.FolioLedgerTest,s=window.FolioEmpty();
s.accounts=['a','b'].map(id=>({id,name:id,type:'Checking',opening:5000}));
const date=i=>new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
const dates=Array.from({length:365},(_,i)=>date(i));
s.transactions=Array.from({length:25000},(_,i)=>{
 const d=i%365;
 return {id:String(i),type:'transfer',date:dates[d],destinationDate:date(d+(i%4?0:i%3-1)),account:i%2?'a':'b',to:i%2?'b':'a',amount:1.25};
});
const runs=[];
for(let i=0;i<6;i++){
 const start=performance.now(),series=T.axis96LedgerSeries(s,dates);
 if(i)runs.push(performance.now()-start);
 for(const j of [0,179,364])assert.deepEqual(series[j],T.ledger(s,dates[j]));
 assert(series.every(row=>T.ledgerTotal(row)===10000));
}
console.log('25k transfers, 365 daily snapshots, median of five runs (ms)',runs.sort((a,b)=>a-b)[2].toFixed(1));
