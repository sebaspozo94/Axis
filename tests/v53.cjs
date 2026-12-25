// No ledger data, URLs, form contents or precise timestamps in navigation storage.
const assert=require('node:assert/strict');
const {test}=require('node:test'),N=require('../navigation');
const show=(prefs,w=40,tools=N.tools)=>N.select(prefs,tools,w).map(t=>t.id);
const edit=(p,type,id,extra={},w=40)=>N.change(p,{type,id,...extra},w);
test('Five unique deep links with pinned user order and no primary pages',()=>{
 const initial=N.clean(null,40);
 assert.deepEqual(show(initial),['trends','holdings','forecast','prices','reconcile']);
 for(const t of N.tools)assert(!['overview','accounts','planning','transactions','settings'].includes(t.page));
 let p=edit(initial,'pin','tax');
 p=edit(p,'pin','compare');p=edit(p,'move','compare',{by:-1});
 assert.deepEqual(show(p),['compare','tax','trends','holdings','forecast']);
 assert.deepEqual(initial,N.clean(null,40));
 for(const k of ['reconcile','goals','health'])p=edit(p,'pin',k);
 assert.throws(()=>edit(p,'pin','trends'),/Unpin/);
 p=edit(p,'hide','tax');
 assert(!show(p).includes('tax'));assert.equal(show(p).length,5);
 assert.equal(new Set(show(p)).size,5);
 assert.deepEqual(show(p,40,N.tools.filter(x=>x.id==='health')),['health']);
});
test('Counts are aggregated by local week, age out and do not reorder within a week',()=>{
 const w=N.week(new Date(2026,11,27,23,59));
 assert.equal(w+1,N.week(new Date(2026,11,28)));
 let p=N.clean({counts:{36:{health:3},37:{budget:1}},pins:['import']},40);
 for(let i=0;i<9;i++)p=edit(p,'visit','tax');
 assert(!show(p).includes('tax'));
 assert.equal(p.counts[40].tax,9);
 assert.deepEqual(show(p,41).slice(0,3),['import','tax','budget']);
 assert.deepEqual(N.clean(p,45).counts,{});
 const tied={counts:{39:{budget:1,compare:1}}};
 assert.equal(show(tied)[0],'compare');
 assert.equal(show({counts:{36:{budget:3},39:{forecast:1}}})[0],'forecast');
});
test('Disable, hide, clear and unpin are independent, private and reversible',()=>{
 let p=edit(null,'pin','goals');p=edit(p,'visit','compare');
 const counts=p.counts;
 p=edit(p,'learn',null,{value:false});
 assert.deepEqual(show(p),['goals']);assert.deepEqual(edit(p,'visit','tax').counts,counts);
 p=edit(p,'learn',null,{value:true});p=edit(p,'show',null,{value:false});
 assert.deepEqual(show(p),[]);assert.deepEqual(edit(p,'visit','health').counts,counts);
 p=edit(p,'show',null,{value:true});p=edit(p,'hide','compare');
 assert(!edit(p,'visit','compare').counts[40]?.compare);
 p=edit(p,'reset');assert.deepEqual(p.counts,{});assert.deepEqual(p.pins,['goals']);
 assert.deepEqual(p.hidden,['compare']);
 assert.deepEqual(edit(p,'auto','goals').pins,[]);
});
test('Only fixed tool IDs survive normalization, counts are bounded',()=>{
 const dirty={pins:['x','health','health','toString'],hidden:['unknown','health'],amount:500,accounts:['bank'],
  counts:{39:{health:1e6,import:-3,bank:99},41:{goals:5},10:{check:5}},note:'private'};
 assert.deepEqual(N.clean(dirty,40),{show:true,learn:true,pins:['health'],hidden:[],counts:{39:{health:999}}});
 assert.throws(()=>edit(null,'visit','unknown'));
 assert.throws(()=>edit(null,'other','trends'));
 assert(!JSON.stringify(N.change(null,{type:'visit',id:'compare',amount:12,owner:'Example'},40)).includes('Example'));
});
test('All shortcuts resolve to the expected subview without financial actions',()=>{
 for(const t of N.tools){
  const z={page:t.page,...t.extra,modal:t.id==='import'?{kind:'scan20'}:null};
  const section=z.intelTab==='portfolio'?'portfolio':z.intelAnalysisTab==='income'?'income':'strategy';
  assert.equal(N.destination(z,section),t.id);
 }
 for(const page of ['overview','planning','transactions','accounts','settings','accountDetail','assetDetail'])assert.equal(N.destination({page}),'');
 assert.equal(N.destination({page:'investments'},'overview'),'');
 assert.equal(N.destination({page:'analytics',analyticsTab:'insights',axis46InsightsView:'recent'}),'');
});
test('Carousel indices wrap in either direction on every length',()=>{
 assert.equal(N.wrap(0,0),0);
 for(let n=1;n<=120;n++){
  assert.equal(N.wrap(-1,n),n-1);assert.equal(N.wrap(n,n),0);
  assert.equal(N.wrap(-5*n-1,n),n-1);
 }
});
