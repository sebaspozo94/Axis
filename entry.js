'use strict';
// Parse descriptions into editable, unsaved activity and earnings drafts.
(function(root, factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.AxisEntry=factory;
})(typeof window==='undefined'?globalThis:window,function({iso,usd,norm20,date20,validPostingDate,earningKinds40,sources412,assets412,source412,destinations67,earning67,clearMove67,clearCosts67,active54,loanAccount,v6OwnerMatch,posting331,history68,merchant26,category67,options20}){

function entryParts75(line,today){
 // Extract dates first so a calendar day or year cannot become the dollar amount.
 const when=date20(line,today,false);
 let text=(when?when.line:line).trim().replace(/\s+/g,' ');
 const hits=[...text.matchAll(/(?:^|\s)(\$\s*)?((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)(?=\s|$|[,.](?:\s|$))/g)];
 const marked=hits.filter(m=>m[1]),match=marked.length===1?marked[0]:hits.length===1?hits[0]:null;
 if(!match)return null;
 const value=Number(match[2].replace(/,/g,''));
 if(!(value>0&&value<=1e12))return null;
 text=(text.slice(0,match.index)+' '+text.slice(match.index+match[0].length)).replace(/\s+/g,' ').replace(/^[ ,]+|[ ,.]+$/g,'');
 return {text,value,date:when?.date||today};
}
function phrase68(s,scope,line,today=iso(),selected=''){
 if(earningsIntent77(line))return null;
 const parsed=entryParts75(line,today);
 if(!parsed)return null;
 if(/\b(?:transfer(?:red)?|move(?:d)?|send|sent)\b/i.test(parsed.text)){
  const route=parsed.text.match(/^(?:transfer(?:red)?|move(?:d)?|send|sent)\s+(?:from\s+)?(.+?)\s+(?:to|into)\s+(.+)$/i);
  if(!route)return null;
  const accountFor=name=>{
   const rows=s.accounts.filter(a=>active54(a)&&!loanAccount(a)&&!a.virtualLending&&v6OwnerMatch(a,scope));
   const labels=a=>[a.name,a.statementName,a.nickname,...(Array.isArray(a.aliases)?a.aliases:[])].filter(Boolean).map(norm20);
   const key=norm20(name),exact=rows.filter(a=>labels(a).includes(key));
   const hits=exact.length?exact:rows.filter(a=>labels(a).some(v=>(' '+v+' ').includes(' '+key+' ')));
   return hits.length===1?posting331(s,hits[0].id,'all'):'';
  };
  const account=accountFor(route[1]),to=accountFor(route[2]);
  return {type:'Other Movement',category:'Internal Transfer',subcategory:'Between Accounts',direction:'transfer',
   amount:String(parsed.value),account,to:account===to?'':to,note:'Transfer',tradeDate:parsed.date,arrival:'',purchaseLink:'',detail:'',purpose:'',funding:''};
 }
 const {text,value,date}=parsed;
 const parts=text.split(/\s+(?:using|with|on my|paid (?:from|with)|into|via)\s+(?:my )?/i);
 if(parts.length===1&&!/\b(?:income|payroll|received|earned)\b/i.test(text)){
  const from=text.match(/^(.+)\s+from\s+(.+)$/i);
  if(from)parts.splice(0,1,from[1],from[2]);
 }
 const hint=norm20(parts.slice(1).join(' ')),body=parts[0].trim();
 const type=/\b(?:income|salary|payroll|received|paycheck|earned|direct deposit|wages)\b/i.test(body)?'Income':'Expense';
 const note=body.split(/\s+at\s+/i).at(-1).replace(/^(?:spent|paid|received|earned)\s+/i,'').replace(/^(?:at|for|from|to)\s+/i,'').trim();
 if(!note)return null;
 const eligible=s.accounts.filter(a=>active54(a)&&!loanAccount(a)&&!a.virtualLending&&v6OwnerMatch(a,scope));
 const labels=a=>[a.name,a.statementName,a.nickname,...(Array.isArray(a.aliases)?a.aliases:[])].filter(Boolean).map(norm20);
 const exact=hint?eligible.filter(a=>labels(a).includes(hint)):[];
 const named=exact.length?exact:hint?eligible.filter(a=>labels(a).some(x=>(' '+x+' ').includes(' '+hint+' '))):[];
 const ids=[...new Set(named.map(a=>posting331(s,a.id,'all')))];
 const recent=history68(s,scope).filter(x=>x.type===type&&x.name===merchant26(note));
 const fallback=eligible.find(a=>a.id===selected)?.id||(eligible.length===1?eligible[0].id:'');
 const account=hint?(ids.length===1?ids[0]:''):fallback||(recent.length&&recent[0].count>(recent[1]?.count||0)?recent[0].account:'');
 const prior=recent.filter(x=>x.account===account),best=prior.length&&prior[0].count>(prior[1]?.count||0)?prior[0]:null;
 const guess=category67(s,{kind:type.toLowerCase(),note:body}),tree=options20(s,type.toLowerCase());
 const category=guess.category||best?.category||'',subs=tree[category]||[];
 const subcategory=guess.sub||(best?.category===category?best.subcategory:'')||(subs.length===1?subs[0]:'');
 return {amount:String(value),note,type,account,category,subcategory,tradeDate:date,direction:type.toLowerCase(),to:'',purchaseLink:'',detail:'',purpose:'',funding:''};
}

// Match only accounts and assets eligible in the existing earnings form.
function earningsIntent77(line){
 return /\b(?:dividends?|div|drip|staking|stacking|staked|lending|interest)\b/i.test(line);
}
function portion77(text){
 let part='';
 const input=text.replace(/(\b(?:transfer(?:red)?|send|sent|move(?:d)?|reinvest(?:ed)?)\s+)(half|\$?\d+(?:\.\d{1,2})?)(?=\s+(?:to|into)\b|[.,]?$)/i,
  (_,verb,v)=>{part=v.toLowerCase();return verb});
 const unclear=/\b(?:transfer(?:red)?|send|sent|move(?:d)?|reinvest(?:ed)?)\s+(?!to\b|into\b|all\b)(?:\d|\$|half|some|part|quarter|the rest|one|a third)/i.test(input);
 return {part,input,unclear};
}
function earningPhrase75(s,scope,line,current={},today=iso()){
 const qty=line.match(/\b(\d+(?:\.\d+)?)\s+(?:shares?|units?|tokens?)\b/i);
 const {part,input,unclear}=portion77(qty?line.replace(qty[0],' '):line);
 if(unclear)return {error:'Specify the amount to move in dollars or enter it manually.'};
 if((/\b(?:staking|stacking|staked)\b/i.test(input)||current.kind==='staking'&&!earningsIntent77(input))&&!/\$\s*\d|\bUSD\b/i.test(input))
  return {error:'Include the dollar value, e.g. $5 for 0.25 units.'};
 if(/\b(?:withheld|withholding|fee|fees|tax)\b/i.test(input)||/\d\s*%/.test(input))return {error:'Enter gross earnings only. Add deductions in Additional details.'};
 const parsed=entryParts75(input,today);
 if(!parsed)return null;
 const {text,date,value}=parsed;
 if(!validPostingDate(date))return {error:'Use a valid payment date through today.'};
 const kinds=earningKinds40(s);
 const kind=/\b(?:staking|stacking|staked)\b/i.test(text)?'staking':
  /\b(?:dividends?|div|drip)\b/i.test(text)?'dividend':
  /\b(?:lending|lend)\b/i.test(text)?'lending':
  /\b(?:interest|hysa)\b/i.test(text)?'interest':current.kind;
 const label=kinds.find(([k])=>k===kind)?.[1];
 if(!label)return {error:'Choose an available earnings type.'};
 const rows=sources412(s,kind,scope);
 if(!rows.length)return {error:'No eligible account for '+label.toLowerCase()+'.'};
 const transfer=text.match(/(?:\b(?:transfer(?:red)?|move(?:d)?|send|sent)(?:\s+to)?\b|→|->)\s*(.*)$/i);
 if(transfer&&!earning67(kind))return {error:'Transfers are available for dividends and staking.'};
 const body=transfer?text.slice(0,transfer.index):text;
 const reinvest=!!qty||/\b(?:reinvest(?:ed|ment)?|drip|compound(?:ed)?)\b/i.test(body);
 if(transfer&&reinvest)return {error:'Choose either transfer or reinvestment.'};
 const receive=transfer?'transfer':reinvest?(kind==='lending'?'product':'reinvest'):'cash';
 if(qty&&kind==='interest')return {error:'Enter interest in dollars without units.'};
 const matchAccounts=(list,phrase)=>{
  const words=' '+norm20(phrase)+' ';
  const scores=list.map(row=>{
   const a=row.account||row;
   const labels=[row.name,a.name,a.nickname,a.statementName,...(Array.isArray(a.aliases)?a.aliases:[])].filter(Boolean);
   let score=0;
   for(const name of labels){
    const full=norm20(name),short=full.replace(/^(?:i|c|s|cc|hysa) /,'');
    if(full&&words.includes(' '+full+' '))score=Math.max(score,1000+full.length);
    else if(short.length>=3&&words.includes(' '+short+' '))score=Math.max(score,short.length);
    else for(const part of short.split(' '))if(part.length>=4&&!/^(bank|cash|checking|savings|stock|credit|card|lending|interest|brokerage|crypto)$/.test(part)&&words.includes(' '+part+' '))score=Math.max(score,1);
   }
   return {row,score};
  });
  const max=Math.max(0,...scores.map(x=>x.score));
  return max?scores.filter(x=>x.score===max).map(x=>x.row):[];
 };
 const named=matchAccounts(rows,body),needs=earning67(kind);
 const symbols=new Set(body.toUpperCase().split(/[^A-Z0-9.-]+/).map(x=>x.replace(/\.$/,'')));
 const assets=r=>assets412(s,r,date).filter(x=>symbols.has(x.toUpperCase()));
 const candidates=named.length?named:rows;
 const held=needs?candidates.filter(r=>assets(r).length):[];
 const choices=held.length?held:candidates;
 const explicit=/\b(?:at|using|in|with|on)\s+\S/i.test(body);
 const row=choices.length===1&&(named.length||!explicit)?choices[0]:
  !named.length&&!explicit?choices.find(r=>r.id===current.source):null;
 const selected=row?source412([row],row.id,row.id===current.source?current.product:''):source412([]);
 const matched=needs&&row?assets(row):[];
 const sourceAsset=matched.length===1?matched[0]:'';
 const dest=transfer&&row?matchAccounts(destinations67(s,row.id,scope),transfer[1]):[];
 const product=row?.routes.find(p=>p.id===selected.product);
 const portion=part==='half'?Math.round(Math.round(value*100)/2)/100:part?Number(part.replace('$','')):null;
 if(part&&(!earning67(kind)||!(portion>0&&portion<=value)||!(transfer||reinvest)))return {error:'Check the portion against the total earnings.'};
 const draft={...clearMove67,...clearCosts67,...selected,kind,portion:part?String(portion):'',amount:String(value),date,receive,sourceAsset,
  moveTo:dest.length===1?dest[0].id:'',buyUnits:needs&&qty?qty[1]:'',shares:kind==='lending'&&qty?qty[1]:'',
  rewardSource:'',vault34:null,note:line.trim()};
 const missing=[!row&&'account',needs&&!sourceAsset&&'asset',kind==='lending'&&!product&&'lending product',
  transfer&&!draft.moveTo&&'transfer destination',needs&&reinvest&&!draft.buyUnits&&'units received'].filter(Boolean);
 const method=transfer?'Transfer to '+(dest.length===1?dest[0].name:'…'):reinvest?'Reinvest':'Cash';
 return {draft,missing,preview:[label,usd(value),row?.name,sourceAsset,product?.name,method,part&&usd(portion),qty&&qty[0],date].filter(Boolean).join(' · ')};
}

return {earningsIntent77,earningPhrase75,entryParts75,phrase68};
});
