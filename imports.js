'use strict';
// Local statement parsing, reconciliation and review grouping.
(function(root, factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.AxisImports=factory;
})(typeof window==='undefined'?globalThis:window,function({accounts20,norm20,money,earning67,trade69,options20,flagged27}){

function statement69(s,text){
 const institution=text.match(/\b(?:chase|jpmorgan|fidelity|coinbase|onepay|interactive brokers|ibkr|discover|openbank|bask bank|bank of america|wells fargo|capital one)\b/i)?.[0]||'';
 const digits=[...text.matchAll(/(?:ending(?: in)?|account(?: number)?|acct|[*•x]{2,})\s*[:#-]?\s*[*•x-]*\s*(\d{4})\b/ig)].map(x=>x[1]);
 const hits=accounts20(s).filter(a=>{
  const labels=[a.name,a.statementName,...(a.aliases||[])].filter(Boolean).map(norm20);
  if(digits.length)return digits.includes(String(a.accountLast4||''));
  return institution&&labels.some(l=>l.includes(norm20(institution)));
 });
 const balance=k=>{
  const m=text.match(new RegExp('(?:'+k+')\\s+balance\\s*[:,]?\\s*([-($\\d.,)]+)','i'));
  if(!m)return '';
  const n=Number(m[1].replace(/[,$()]/g,''));
  return Number.isFinite(n)?String(m[1].includes('(')?-Math.abs(n):n):'';
 };
 return {institution,account:hits.length===1?hits[0].id:'',opening:balance('opening|beginning|previous'),closing:balance('closing|ending|new')};
}
function reconcile69(rows,doc){
 let net=0;
 for(const r of rows){
  if(r.onHold)continue;
  if(earning67(r.kind)){
   const available=money(+r.amount-Number(r.charge||0)-Number(r.withheld||0));
   net+=available-(r.receive==='cash'?0:Number(r.portion||available));
  }else net+=['buy','expense','out'].includes(r.kind)?-Number(r.amount):Number(r.amount);
 }
 net=money(net);
 const expected=doc.opening===''?null:money(+doc.opening+net);
 return {net,expected,difference:expected==null||doc.closing===''?null:money(+doc.closing-expected)};
}

function review69(rows,flags,s){
 const lists={Ready:[],Suggested:[],Duplicates:[],Uncertain:[],Linked:[]};
 for(const r of rows){
  const incomplete=earning67(r.kind)?!r.sourceAsset||!r.receive:trade69(r.kind)?!r.tradeUnits||!r.tradeAsset:['out','in'].includes(r.kind)? !r.other:!r.category||!!(s&&!r.sub&&options20(s,r.kind)[r.category]?.length);
  const key=flags.has(r.id)?'Duplicates':r.group67||r.refundFor||r.refundBy?'Linked':flagged27(r)||incomplete||!r.source||!r.note||!(+r.amount>0)?'Uncertain':r.suggestion?'Suggested':'Ready';
  lists[key].push(r.id);
 }
 return lists;
}

function inferTrade69(r,text,asset='',units='',fee=0){
 if(earning67(r.kind)||/\b(?:dividend|conversion|convert|refund|transfer|buying power|sell order pending)\b/i.test(text))return r;
 const sale=/\b(?:sell|sold)\b/i.test(text)||!!(asset&&units&&/\bsale\b/i.test(text)),buy=/\b(?:buy|bought|reinvestment|reinvested)\b/i.test(text)||!!(asset&&units&&/\bpurchase\b/i.test(text));
 if(sale===buy)return r;
 return {...r,kind:sale?'sell':'buy',tradeAsset:asset.toUpperCase(),tradeUnits:units,tradeFee:fee,special:true,checked:false};
}

return {statement69,reconcile69,review69,inferTrade69};
});
