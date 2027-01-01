'use strict';
// Shared disclosures, search controls and segmented tabs.
(function(root, factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.AxisComponents=factory;
})(typeof window==='undefined'?globalThis:window,function({R,$,button,sub}){

function info79(label,...body){
 return $('details',{className:'info79'},$('summary',null,$('span',{'aria-hidden':true},'ⓘ '),label),...body);
}

class Find80 extends R.Component{
 constructor(p){super(p);this.state={term:''}}
 render(){
  const {label,items,change}=this.props,q=this.state.term.toLowerCase().trim();
  const hits=items.filter(x=>String(x.label).toLowerCase().includes(q)).slice(0,8);
  return $('details',{className:'find80'},$('summary',null,'Search '+label.toLowerCase()),
   $('input',{type:'search','aria-label':'Search '+label.toLowerCase(),value:this.state.term,autoComplete:'off',
    onChange:e=>this.setState({term:e.target.value}),onKeyDown:e=>{if(e.key==='Enter')e.preventDefault()}}),
   hits.length?hits.map(x=>button(x.label,e=>{
    const d=e.currentTarget.closest('details');d.open=false;d.querySelector('summary').focus();
    this.setState({term:''});change(x.value);
   },'text',{key:JSON.stringify(x.value)})):sub('No matches'));
 }
}
function searchable80(field,label,items,change){
 return items.length<10?field:$('div',{className:'search80',key:label},field,$(Find80,{label,items,change}));
}

function tabs181(label,arr,selected,change){
 return $('div',{className:'seg181 segmented-control',role:'group','aria-label':label},...arr.map(([v,t])=>button(t,()=>change(v),v===selected?'selected':'text',{key:v,'aria-pressed':v===selected})))
}

return {info79,Find80,searchable80,tabs181};
});
