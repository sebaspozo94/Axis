'use strict';
// Attribution, linked payouts and income reporting.
(function(root, factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.AxisEarnings=factory;
})(typeof window==='undefined'?globalThis:window,function({money,usd,iso,derived341,v102Context,axis20Ordered,v102Effective,validPostingDate,destinations67,posting331,axis80Format,v6OwnerMatch,axis44Income,v90Hierarchy,v90Activity,catName,sources182,receipt19}){

// Attribute only the income leg of a payout. Cash can post to another account.
// A dividend with no symbol belongs to its source account, never to a guessed holding.
function isDistribution65(p){return p.kind==='dividend'||p.kind==='staking'}
function incomeRows57(s){
 return derived341(s,['investment-income'],()=>{
  const rows=[],ctx=v102Context(s);
  for(const row of axis20Ordered(s)){
   if(row.type!=='income')continue;
   const source=v102Effective(s,row,ctx);
   if(!source)continue;
   const sym=typeof row.earningsSourceAsset==='string'?row.earningsSourceAsset.toUpperCase():'';
   rows.push({row,sym,account:source.earningsSourceAccount,kind:source.earningsKind});
  }
  return rows;
 });
}
function payouts57(s,ids,symbols,end){
 const income=incomeRows57(s);
 const bySymbol=new Map();
 for(const p of income){
  if(p.row.date>end)break;
  if(!p.sym||!symbols.has(p.sym)||!ids.has(p.account))continue;
  if(!bySymbol.has(p.sym))bySymbol.set(p.sym,[]);
  bySymbol.get(p.sym).push(p);
 }
 return bySymbol;
}
function assetResult57(realized,unrealized,payouts=[]){
 const earnings=money(payouts.reduce((sum,p)=>sum+p.row.amount,0));
 const dividends=money(payouts.reduce((sum,p)=>sum+(p.kind==='dividend'?p.row.amount:0),0));
 const staking=money(payouts.reduce((sum,p)=>sum+(p.kind==='staking'?p.row.amount:0),0));
 return {realized,unrealized,earnings,dividends,staking,total:money(realized+unrealized+earnings)};
}

function payout67(s,z,scope={}){
 const cents=(v,label)=>{
  const n=Number(v||0);
  if(!Number.isFinite(n)||n<0||n>1e12||money(n)!==n)throw Error('Check '+label+' in dollars and cents.');
  return Math.round(n*100);
 };
 const gross=cents(z.amount,'gross earnings'),tax=cents(z.withheld,'tax withheld'),fee=cents(z.charge,'fees');
 const available=gross-tax-fee;
 if(!gross||available<0)throw Error('Deductions cannot exceed the gross payment.');
 const buy=z.receive==='reinvest',move=z.receive==='transfer';
 const used=buy||move?(z.portion===''||z.portion==null?available:cents(z.portion,'partial amount')):0;
 if((buy||move)&&(!used||used>available))throw Error('Use a positive amount up to '+usd(available/100)+'.');
 const sent=z.sent||z.date,arrival=z.arrival||sent;
 if(move){
  if(!destinations67(s,z.source,scope).some(a=>a.id===z.moveTo))throw Error('Choose a different active cash account.');
  if(!validPostingDate(sent)||!validPostingDate(arrival)||sent<z.date||arrival<sent)throw Error('Check the earnings, withdrawal and arrival dates in order.');
 }
 const settlement=posting331(s,z.source,'funding');
 const changes=new Map([[settlement,(available-used)/100]]);
 if(move)changes.set(z.moveTo,used/100);
 if(buy)changes.set(z.source,money((changes.get(z.source)||0)+used/100));
 const name=k=>s.accounts.find(a=>a.id===k)?.name||k;
 const lines=[...changes].map(([k,v])=>[name(k),usd(v)]);
 if(tax)lines.push(['Tax withheld',usd(tax/100)]);
 if(fee)lines.push(['Fees',usd(fee/100)]);
 if(buy){
  lines.push(['Reinvested',usd(used/100)],['Cash remaining',usd((available-used)/100)]);
  if(Number(z.buyUnits)>0)lines.push(['Price per unit','$'+axis80Format({maximumSignificantDigits:10}).format(used/100/Number(z.buyUnits))]);
 }
 if(move)lines.push(['Transfer dates',sent+(arrival!==sent?' → '+arrival:'')]);
 lines.push(['Net worth at receipt prices',usd(available/100)]);
 return {settlement,sent,arrival,used:used/100,leftover:(available-used)/100,tax:tax/100,fee:fee/100,lines,
  count:1+Number(buy)+Number(move)+Number(buy&&settlement!==z.source)+Number(!!fee)+Number(!!tax)};
}

function incomeRecords182(s,z,today=iso()){
 const ctx=v102Context(s),inScope=new Map(ctx.rows.filter(a=>v6OwnerMatch(a,z)).map(a=>[a.id,a]));
 const indexed=new Map(axis44Income(s,[...inScope.values()],'0001-01-01',today).rows.map(x=>[x.id,x]));
 const out=[];
 for(const t of s.transactions){
  if(t.type!=='income'||t.date>today)continue;
  const a=v90Hierarchy(s)?v90Activity(s,t,ctx.loans):null;
  if(a&&(a.excluded||a.type!=='Income'))continue;
  const ref=indexed.get(t.id),src=ref?.source||t.account,account=inScope.get(src);
  if(!account)continue;
  const category=a?.category||catName(s,t),subcat=a?.subcategory||'';
  const promo=[category,subcat,...(!a&&t.category!=='Bonus'?[t.category]:[])].some(k=>/^(promotional rewards?|promotions?|(?:bank |account |sign.up |welcome |investment |referral |cash |promotional )?bonus(?:es)?)$/i.test(k))&&!/employment|salary|payroll/i.test(category);
  let kind=ref?.kind;
  if(promo&&(!kind||kind==='unclassified'))kind='promo';
  if(!kind&&['HYSA','Savings','CD'].includes(account.type)&&[category,subcat].some(k=>/^(?:(?:hysa|savings|bank) )?interest(?: income)?$/i.test(k)))kind='interest';
  if(!kind)continue;
  if(kind==='interest'&&account.type==='HYSA')kind='hysa';
  if(!sources182.some(([k])=>k===kind))kind='other';
  out.push({date:t.date,kind,amount:kind==="lending"?receipt19(s,t):t.amount,sourceId:src,account:account.name,symbol:t.earningsSourceAsset||t.symbol||'',id:t.id})
 }
 return out.sort((a,b)=>a.date.localeCompare(b.date))
}

return {isDistribution65,incomeRows57,payouts57,assetResult57,payout67,incomeRecords182};
});
