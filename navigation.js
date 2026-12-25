// Device-only dashboard navigation. A tool ID never contains a ledger value.
(function(root){
 'use strict';
 const tools=[
  ['trends','Trends','analytics','analytics',{analyticsTab:'trends'},3],
  ['holdings','Holdings','budget','investments',{intelTab:'portfolio'},2],
  ['forecast','Cash flow','transactions','cashflow',{flow181:'forecast',cashflowAccount:''},2],
  ['prices','Prices','investments','valuations',{valuationSymbol:'',valuationCoverage:'scoped',valuationCoverageAccount:''},2],
  ['reconcile','Reconcile','review','review',{autoTab:'balance'},3],
  ['income','Income','income','investments',{intelTab:'analysis',intelAnalysisTab:'income'},2],
  ['import','Import','exchangePage',null,{},2],
  ['compare','Compare','analytics','analytics',{analyticsTab:'compare'},3],
  ['monthly','Monthly review','review','analytics',{analyticsTab:'insights',axis46InsightsView:'month'},2],
  ['budget','Budget','budget','budget',{v6BudgetTab:'month'},2],
  ['goals','Goals','plan','plan',{planTab:'goals'},2],
  ['health','Health','plan','health',{},2],
  ['check','Checklist','review','review',{autoTab:'center'},2],
  ['strategy','Strategy','investments','investments',{intelTab:'analysis',intelAnalysisTab:'risk',tool41:''},2],
  ['scenario','Scenario','transactions','cashflow',{flow181:'scenario'},3],
  ['tax','Tax','review','analytics',{analyticsTab:'tax'},3]
 ].map(([id,label,icon,page,extra,depth])=>({id,label,icon,page,extra,depth}));
 const valid=new Set(tools.map(t=>t.id));
 const cleanList=ids=>[...new Set((Array.isArray(ids)?ids:[]).filter(k=>valid.has(k)))];
 // A Monday bucket based on local calendar days, independent of DST.
 function week(d=new Date()){
  return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000+3)/7);
 }
 function clean(input,w=week()){
  const p=input||{},pins=cleanList(p.pins).slice(0,5),hidden=cleanList(p.hidden).filter(k=>!pins.includes(k)),counts={};
  for(let i=0;i<=4;i++){
   const bucket=p.counts?.[w-i];
   if(!bucket)continue;
   for(const k of valid){
    const count=bucket[k];
    if(Number.isInteger(count)&&count>0&&!hidden.includes(k))(counts[w-i]??={})[k]=Math.min(999,count);
   }
  }
  return {show:p.show!==false,learn:p.learn!==false,pins,hidden,counts};
 }
 function change(input,op,w=week()){
  const p=clean(input,w),{id,type}=op;
  if(type==='reset')p.counts={};
  else if(['show','learn'].includes(type))p[type]=op.value===true;
  else if(!valid.has(id))throw Error('Unknown shortcut.');
  else if(type==='visit'){
   if(p.show&&p.learn&&!p.hidden.includes(id)){
    const bucket=p.counts[w]??={};
    bucket[id]=Math.min(999,(bucket[id]||0)+1);
   }
  }else if(type==='move'){
   const i=p.pins.indexOf(id),j=i+op.by;
   if(i>=0&&Math.abs(op.by)===1&&j>=0&&j<p.pins.length)[p.pins[i],p.pins[j]]=[p.pins[j],p.pins[i]];
  }else if(['pin','auto','hide'].includes(type)){
   p.pins=p.pins.filter(k=>k!==id);p.hidden=p.hidden.filter(k=>k!==id);
   if(type==='pin'){
    if(p.pins.length===5)throw Error('Unpin a shortcut before adding another.');
    p.pins.push(id);
   }
   if(type==='hide'){p.hidden.push(id);for(const row of Object.values(p.counts))delete row[id]}
  }else throw Error('Unknown shortcut preference.');
  return p;
 }
 function select(input,allowed=tools,w=week()){
  const p=clean(input,w);
  if(!p.show)return [];
  const pins=p.pins.map(k=>allowed.find(t=>t.id===k)).filter(Boolean);
  if(!p.learn)return pins;
  // Freeze order throughout the week. Recent weeks and deeper paths carry more weight.
  const score=t=>[1,2,3,4].reduce((n,i)=>n+(p.counts[w-i]?.[t.id]||0)*(5-i),0)*(t.depth===3?1.25:1);
  const rest=allowed.filter(t=>!p.hidden.includes(t.id)&&!p.pins.includes(t.id)).sort((a,b)=>score(b)-score(a));
  return [...pins,...rest].slice(0,5);
 }
 function destination(z,section){
  if(z.modal?.kind==='scan20')return 'import';
  if(z.page==='investments')return section==='portfolio'?'holdings':['strategy','income'].includes(section)?section:'';
  if(z.page==='analytics')return z.analyticsTab==='insights'&&z.axis46InsightsView==='month'?'monthly':
   ['trends','compare','tax'].includes(z.analyticsTab)?z.analyticsTab:'';
  if(z.page==='review')return z.autoTab==='center'?'check':['suggestions','alerts'].includes(z.autoTab)?'':'reconcile';
  if(z.page==='cashflow')return z.flow181==='scenario'?'scenario':'forecast';
  if(z.page==='plan')return z.planTab==='projection'?'':'goals';
  return ({valuations:'prices',health:'health',budget:'budget'})[z.page]||'';
 }
 function wrap(index,n){return n?((index%n)+n)%n:0}
 const api={tools,week,clean,change,select,destination,wrap};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.AxisNavigation=api;
})(typeof window==='undefined'?globalThis:window);
