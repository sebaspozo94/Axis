const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),{chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'..'),types={'.wasm':'application/wasm','.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png'},password='Synthetic AXIS test password 123!';
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost'),name=url.pathname==='/'?'index.html':url.pathname.slice(1);if(!/^[a-zA-Z0-9_.-]+$/.test(name)||name.startsWith('.')){res.writeHead(404).end();return;}const file=path.join(root,name),content=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(content);}catch{res.writeHead(404).end();}});
async function smoke(engine,name,viewport){
 const browser=await engine.launch({headless:true});const context=await browser.newContext({viewport,acceptDownloads:true,serviceWorkers:'block',isMobile:name==='webkit-mobile',hasTouch:name==='webkit-mobile'});const page=await context.newPage(),errors=[];const shotDir=path.join(root,'visual-verification');await fs.mkdir(shotDir,{recursive:true});const shot=async(label)=>page.screenshot({path:path.join(shotDir,name+'-'+label+'.png'),animations:'disabled'});
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('AXIS screen error'))errors.push(m.text());});page.on('dialog',d=>d.accept());
 // No request to real financial or GitHub APIs is allowed in this test.
 let mockQuotes=false,mockHistory=false;const quoteRequests=[],historyRequests=[];await context.route('**/*',route=>{const request=route.request(),u=new URL(request.url());if(u.hostname==='127.0.0.1')return route.continue();if(mockHistory&&u.origin==='https://api.twelvedata.com'&&u.pathname==='/time_series'){historyRequests.push({symbol:u.searchParams.get('symbol'),adjust:u.searchParams.get('adjust'),from:u.searchParams.get('start_date')});return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({meta:{symbol:u.searchParams.get('symbol'),currency:'USD',interval:'1day'},values:[{datetime:u.searchParams.get('start_date'),close:'123.45'}]})});}if(mockQuotes&&u.origin==='https://finnhub.io'&&u.pathname==='/api/v1/quote'){const symbol=u.searchParams.get('symbol');quoteRequests.push(symbol);return route.fulfill({status:symbol==='VXUS'?503:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({c:125,t:Math.floor(Date.now()/1000)})});}return route.abort();});
 const url='http://127.0.0.1:'+server.address().port+'/',btn=(name,scope=page)=>scope.getByRole('button',{name,exact:true}),text=async(str)=>page.getByText(str,{exact:true}).first().waitFor({state:'visible',timeout:15000}),nav=name=>btn(name,page.getByRole('navigation',{name:'Navigation'})).click(),openMore=()=>btn('Settings',page.getByRole('navigation',{name:'Page history and quick actions'})).click(),openPlanning=()=>nav('Planning');
 const openStrategy=async()=>{
  await openPlanning();
  await page.getByRole('navigation',{name:'Planning tools'}).getByRole('button',{name:/^Investment strategy/}).click();
  await page.getByRole('group',{name:'Strategy view'}).waitFor();
  assert.equal(await btn('Planning',page.getByRole('navigation',{name:'Navigation'})).getAttribute('aria-current'),'page');
 };
 try{
 await page.goto(url);assert.equal(await page.locator('#trust24').isChecked(),false);await page.locator('#trust24').check();await page.locator('#pass').fill(password);await btn('Create vault').click();await page.locator('.release-version').waitFor();const release=/<title>AXIS (V\d+\.\d+(?:\.\d+)?)/.exec(await fs.readFile(path.join(root,'index.html'),'utf8'))?.[1];assert(release,'Missing release in HTML title');assert.equal(await page.locator('.release-version').innerText(),release);
 // New setup is exercised before switching to the existing recovery fixture.
 await btn('Set up household').click();
 const dialog40=page.getByRole('dialog');
 await dialog40.locator('[name=person]').fill('Alex');
 assert(await dialog40.locator('[name=partner]').isHidden());
 await dialog40.locator('[name=mode]').selectOption('shared');assert(await dialog40.locator('[name=partner]').isVisible());
 await dialog40.locator('[name=mode]').selectOption('individual');
 await shot('household40');await btn('Continue to first account').click();
 await dialog40.locator('[name=name]').waitFor({state:'visible'});
 const compactNav=page.getByRole('navigation',{name:'Navigation'});
 assert.equal(await compactNav.locator('button').count(),4);
 if(name==='webkit-mobile')assert.equal(await compactNav.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),4);
 await dialog40.locator('[name=name]').fill('Harbor');
 await dialog40.getByText('Account features',{exact:true}).click();
 await dialog40.locator('[name=preset40]').selectOption('Lending platform');
 await dialog40.locator('[name=opening]').fill('2500');
 await btn('Save',dialog40).click();await dialog40.waitFor({state:'hidden'});
 await openMore();await btn('Manage investment products').click();
 await dialog40.locator('summary').filter({hasText:'Add lending product'}).click();
 await btn('Harbor',dialog40).click();await dialog40.locator('[name=product]').fill('Example yield');
 await dialog40.locator('[name=access]').selectOption('available');
 await shot('product40');await btn('Add product').click();await dialog40.waitFor({state:'hidden'});
 await nav('Investments');await btn('Holdings',page.getByRole('group',{name:'Investment section'})).click();await btn('Lending',page.locator('.parts41')).click();
 const manageLending47=btn('Manage lending products');
 await manageLending47.waitFor();
 assert(await manageLending47.evaluate(el=>el.parentElement.classList.contains('deck181')&&el===el.parentElement.lastElementChild&&!!el.parentElement.querySelector('.product40')));
 await btn('Lend').click();
 await dialog40.locator('[name=amount]').fill('100');
 await btn('Record deposit').click();await dialog40.waitFor({state:'hidden'});
 await btn('Register reward').click();await btn('Reinvest in lending',dialog40).click();
 await dialog40.locator('[name=amount]').fill('3.25');await dialog40.locator('button[type=submit]').click();await dialog40.waitFor({state:'hidden'});
 await text('$103.25');await shot('yield40');
 await page.locator('.product40 summary').first().click();await btn('Edit product').click();
 await dialog40.locator('[name=access]').selectOption('locked');await dialog40.locator('[name=receive]').selectOption('product');
 await btn('Save product').click();await dialog40.waitFor({state:'hidden'});
 await btn('Register reward').click();assert.equal(await btn('Reinvest in lending',dialog40).getAttribute('aria-pressed'),'true');await btn('Cancel',dialog40).click();
 assert.equal(await page.evaluate(()=>window.FolioLedgerTest.axis92LendingLiquidity(window.FolioVault.data,{}).value),0);
 assert.equal(await page.evaluate(()=>{const s=window.FolioVault.data;return window.FolioLedgerTest.ledger(s).balances[s.accounts[0].id]}),2503.25);
 await btn('Add earnings').click();await btn('Lending',dialog40).click();assert.equal(await dialog40.locator('select[name=source] option:checked').innerText(),'Harbor');assert.equal(await btn('Reinvest in lending',dialog40).getAttribute('aria-pressed'),'true');await btn('Cancel',dialog40).click();
 await nav('Dashboard');console.log('PASS V40 initial setup, member, preset, deposit and reinvestment');
 await page.evaluate(async()=>{const s=window.FolioDemo();s.demo=false;s.accounts=s.accounts.map(a=>({...a,owner:'Sebastian'}));const date=n=>{let d=new Date();d.setDate(d.getDate()-n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};s.transactions.push({id:'interest35',date:date(0),type:'income',account:'b',amount:7.25,category:'Interest',note:'Monthly interest'});for(let i=0;i<6;i++)s.transactions.push({id:'history'+i,date:date([120,105,80,60,50,40][i]),type:'expense',account:'a',amount:50,category:'Groceries',note:'Historical sample'});for(let i=0;i<2;i++)s.transactions.push({id:'unusual'+i,date:date(4+i),type:'expense',account:'a',amount:250+i*25,category:'Groceries',note:'Unusual sample '+i});window.FolioLedgerTest.validate(s);await window.FolioVault.save(s);});
 const startup140=performance.now();await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();console.log('V14 synthetic '+name+' startup to shell '+(performance.now()-startup140).toFixed(1)+' ms');
 const baseline=await page.evaluate(()=>JSON.stringify(window.FolioVault.data));

 const swipe22=async(locator,dx)=>locator.evaluate((t,dx)=>{
  for(const type of ['touchstart','touchend']){
   const e=new Event(type,{bubbles:true}),begin=type==='touchstart',p={clientX:180+(begin?0:dx),clientY:80};
   Object.assign(e,{touches:begin?[p]:[],changedTouches:[p]});t.dispatchEvent(e)
  }
 },dx);
 const testGrid22=async grid=>{
  await grid.waitFor();
  const selected=()=>grid.locator('[aria-pressed=true]').first().getAttribute('aria-label');
  const first=await selected();
  await swipe22(grid,98);assert.notEqual((await selected()).slice(0,7),first.slice(0,7));
  await swipe22(grid,-98);assert.equal((await selected()).slice(0,7),first.slice(0,7));
  assert.equal(await grid.locator('.balance192').count(),await grid.getByRole('button',{includeHidden:true}).count());
 };
 // V49–53. Exercise device preferences without putting them in the ledger.
 const wait49=async(fn,arg)=>{
  const limit=Date.now()+6000;
  while(!await page.evaluate(fn,arg)){
   if(Date.now()>limit)throw Error('Did not update: '+fn.toString());
   await new Promise(resolve=>setTimeout(resolve,35));
  }
 };
 const rail49=page.getByRole('region',{name:'Quick access',exact:true});
 await rail49.waitFor();
 const list49=rail49.locator('[data-quick]:visible');
 const order49=()=>list49.evaluateAll(rows=>rows.map(r=>r.dataset.quick));
 const desktop49=name==='chromium-desktop';
 const first49=await order49();
 assert.equal(first49.length,desktop49?5:3);
 assert.equal(first49[0],'trends');
 const row49=rail49.locator('.quick-row49');
 assert(await row49.evaluate(t=>t.scrollWidth<=t.clientWidth+1));
 await shot('quick-access49');
 if(!desktop49){
  await swipe22(row49,-100);assert.equal((await order49())[0],first49[1]);
  await swipe22(row49,100);assert.deepEqual(await order49(),first49);
  await btn('Next shortcuts',rail49).click();assert.notDeepEqual(await order49(),first49);
  await list49.first().press('Home');assert.deepEqual(await order49(),first49);
 }
 await btn('Edit quick access',rail49).click();
 const option49=label=>rail49.getByLabel(label+' shortcut',{exact:true});
 const pin49=async(label,value)=>{
  await option49(label).selectOption(value);
  await wait49(([label,value])=>document.querySelector('.quick49 [aria-label="'+label+' shortcut"]')?.value===value,[label,value]);
 };
 await pin49('Compare','pin');
 await wait49(()=>document.querySelector('[data-quick]')?.dataset.quick==='compare');
 await pin49('Prices','hide');await rail49.locator('[data-quick=prices]').waitFor({state:'detached'});
 const learn49=rail49.getByLabel('Suggest frequently used tools',{exact:true});
 await learn49.click();await wait49(()=>document.querySelectorAll('[data-quick]').length===1);
 await shot('edit-shortcuts49');
 await btn('Done',rail49).click();
 await btn('Open Compare',rail49).click();
 await page.getByRole('group',{name:'Report section'}).getByRole('button',{name:'Compare',exact:true,pressed:true}).waitFor();
 await btn('Go back').click();await rail49.waitFor();
 const counts49=async()=>page.evaluate(async()=>Object.values((await window.FolioVault.navigation49()).counts));
 assert(!(await counts49()).some(w=>w.compare));
 await btn('Edit quick access',rail49).click();
 await learn49.click();await wait49(()=>document.querySelectorAll('[data-quick]').length===5);
 await pin49('Prices','auto');
 await pin49('Compare','auto');
 await wait49(()=>document.querySelector('[data-quick]')?.dataset.quick==='trends');
 await btn('Done',rail49).click();
 await btn('Open Trends',rail49).click();
 await page.getByRole('group',{name:'Report section'}).getByRole('button',{name:'Trends',exact:true,pressed:true}).waitFor();
 await wait49(async()=>Object.values((await window.FolioVault.navigation49()).counts).some(w=>w.trends===1));
 await btn('Go back').click();await rail49.waitFor();
 await btn('Go forward').click();await page.getByRole('group',{name:'Report section'}).waitFor();
 await btn('Go back').click();await rail49.waitFor();
 assert.equal((await counts49()).reduce((sum,w)=>sum+(w.trends||0),0),1);
 await btn('Edit quick access',rail49).click();
 await btn('Clear history',rail49).click();
 await wait49(async()=>!Object.keys((await window.FolioVault.navigation49()).counts).length);
 await btn('Done',rail49).click();
 assert(await page.evaluate(async()=>{
  const d=await new Promise((ok,fail)=>{const r=indexedDB.open('folio-private-ledger-storage');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
  const data=await new Promise((ok,fail)=>{const r=d.transaction('vault').objectStore('vault').get('folio-private-ledger-v2:axis-navigation-v1');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
  d.close();return !!data?.cipher&&!!data.iv&&!('pins' in data)&&!('counts' in data);
 }));
 // Hide and recover the whole row through the independent settings entry.
 await btn('Edit quick access',rail49).click();
 await rail49.getByLabel('Show Quick Access',{exact:true}).click();
 await wait49(()=>!document.querySelector('.quick49 [data-quick]'));
 await btn('Done',rail49).click();
 await rail49.waitFor({state:'detached'});
 const customize593=page.getByRole('button',{name:/^Customize Dashboard/});
 const mode50=page.getByLabel('Dashboard layout',{exact:true});
 const editDashboard=async()=>{
  await page.locator('.axis102-dashboard').waitFor();
  assert.equal(await page.getByText('Customize Dashboard',{exact:true}).count(),0);
  assert.equal(await mode50.count(),0);
  await openMore();
  await customize593.click();
  await page.getByRole('heading',{name:'Customize Dashboard',exact:true}).waitFor();
  await mode50.waitFor();
  assert.equal(await btn('Settings').getAttribute('aria-current'),'page');
 };
 await editDashboard();
 await shot('dashboard-settings593');
 const preferences49=page.getByText('Quick access settings',{exact:true});
 await preferences49.click();
 const folded49=preferences49.locator('..');
 await folded49.getByLabel('Show Quick Access',{exact:true}).click();
 await wait49(async()=>(await window.FolioVault.navigation49()).show);
 await btn('Done',folded49).click();
 assert(await preferences49.evaluate(el=>!el.closest('details').open&&document.activeElement===el));
 await btn('Go back').click();await customize593.waitFor();
 await btn('Go back').click();await rail49.waitFor();
 const skip53=page.getByRole('link',{name:'Skip to content'});
 await skip53.focus();await skip53.press('Enter');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'workspace53');
 const homeChart50=page.locator('.axis102-net-worth');
 const full50=await homeChart50.evaluate(x=>x.offsetHeight);
 await editDashboard();
 await mode50.selectOption('compact');
 await nav('Dashboard');
 await page.locator('.compact50').waitFor();
 assert(await homeChart50.evaluate((x,h)=>x.offsetHeight<h-40,full50));
 await page.locator('.toast').waitFor({state:'hidden'});
 await page.evaluate(()=>window.scrollTo(0,0));await shot('compact50');
 await editDashboard();
 assert.equal(await mode50.inputValue(),'compact');
 await mode50.selectOption('standard');
 await nav('Dashboard');await homeChart50.waitFor();
 assert.equal(await page.locator('.compact50').count(),0);
 const group52=page.getByRole('region',{name:'Financial summary'});
 await page.emulateMedia({reducedMotion:'reduce'});
 await btn('Next summary',group52).click();
 await group52.getByText(/^2 \/ 5/).waitFor();
 assert(await group52.evaluate(el=>matchMedia('(prefers-reduced-motion: reduce)').matches&&el.getAnimations({subtree:true}).length===0));
 await page.emulateMedia({reducedMotion:'no-preference'});
 const slider52=homeChart50.getByRole('slider',{name:'Inspect chart date'});
 await slider52.press('Home');
 const trend52=page.getByRole('region',{name:'Monthly budget'}).getByText('Spending trend',{exact:true});
 await trend52.click();
 const details52=btn('View details ›',group52);
 // Capture the actual departure position after any browser focus/scroll adjustment.
 await details52.evaluate(el=>{
  el.scrollIntoView({block:'center',behavior:'instant'});
  el.addEventListener('click',()=>{window.depart52={y:scrollY,height:document.documentElement.scrollHeight}},{once:true,capture:true});
 });
 await details52.click();
 const departure52=await page.evaluate(()=>window.depart52);
 assert(departure52.y>0);
 await page.getByRole('group',{name:'Report section'}).waitFor();
 await btn('Go back').click();await group52.getByText(/^2 \/ 5/).waitFor();
 const arrival52=await page.evaluate(async()=>{
  for(let i=0;i<5;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
  return {y:scrollY,height:document.documentElement.scrollHeight};
 });
 console.log('V52 history',name,departure52,arrival52);
 assert(Math.abs(arrival52.y-departure52.y)<5,'Restore the departure scroll position');
 assert.equal(await slider52.inputValue(),'0');
 assert(await trend52.evaluate(el=>el.closest('details').open));
 await btn('Previous summary',group52).click();await trend52.click();
 await slider52.press('End');
 await openPlanning();await page.getByRole('navigation',{name:'Planning tools'}).waitFor();
 await page.evaluate(()=>window.scrollTo(0,0));await shot('planning51');
 await page.getByRole('button',{name:/^Independence /}).click();await text('Financial independence projection');
 await btn('Go back').click();await page.getByRole('navigation',{name:'Planning tools'}).waitFor();
 assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);
 console.log('PASS V49–53 shortcut controls, encrypted storage, compact chart, Planning, history and ledger integrity');
 // V18 · exercise view-only workflows on a disposable vault.
 await nav('Dashboard');
 const summary18=page.getByRole('region',{name:'Financial summary'});
 await summary18.waitFor();
 await editDashboard();
 const layout=page.getByLabel('Monthly budget position',{exact:true});
 await layout.selectOption('0');
 await nav('Dashboard');await summary18.waitFor();
 assert.equal(await page.getByRole('region',{name:'Monthly budget'}).count(),0);
 await editDashboard();
 assert.equal(await layout.inputValue(),'0');
 await layout.selectOption('2');assert.equal(await page.getByLabel('Account balances position',{exact:true}).inputValue(),'1');
 await page.getByText('Financial summary cards',{exact:true}).click();
 await page.getByRole('checkbox',{name:'Financial runway',exact:true}).uncheck();
 await shot('home-layout');
 await nav('Dashboard');await summary18.waitFor();
 assert.equal(await summary18.locator('article').count(),4);
 assert(await page.getByRole('region',{name:'Monthly budget'}).evaluate(el=>!!(Array.from(document.querySelectorAll('h2')).find(x=>x.textContent==='Account balances').compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)));
 await editDashboard();
 await btn('Restore default layout').click();
 assert.equal(await layout.inputValue(),'1');
 await nav('Dashboard');await summary18.waitFor();
 assert.equal(await summary18.locator('article').count(),5);
 assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);
 console.log('PASS V59.3 Settings dashboard editor, shortcut recovery, layout, section visibility, summary cards and reset');
 const monthly191=page.getByRole('region',{name:'Monthly budget'});
 assert.equal(await monthly191.locator('.meter191:visible').count(),4);
 for(const label of await monthly191.locator('.labels191:visible').all()){
  const amount=label.locator('b');
  assert.match(await amount.innerText(),/\$[\d,.]+ \/ \$[\d,.]+/);
  assert(await label.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 }
 await monthly191.getByText('Spending trend',{exact:true}).click();
 await monthly191.getByRole('img',{name:/Cumulative spending/}).waitFor();
 await monthly191.getByText('Spending trend',{exact:true}).click();
 assert(await summary18.evaluate(e=>!!(Array.from(document.querySelectorAll('h2')).find(x=>x.textContent==='Account balances').compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)));
 assert.equal(await page.locator('.save-strip').count(),0);
 assert.equal(await btn('Save status').locator('.signal182.local').count(),1);
 await btn('YTD',page.locator('.axis102-net-worth')).click();
 await btn('30D',page.locator('.axis102-net-worth')).click();
 await btn('Hide financial information').click();
 assert.equal(await page.locator('.axis102-net-worth').isVisible(),false);
 await btn('Show Axis').click();
 await btn('Save status').click();await text('Backup prepared');await btn('Save status').click();
 await summary18.getByText('See calculation & adjust',{exact:true}).click();
 await summary18.getByText('Checking through payday',{exact:true}).click();
 await summary18.getByLabel('Minimum cash buffer ($)').fill('250');
 const track182=summary18.locator('.axis32-track');
 await wait49(()=>{const t=document.querySelector('[aria-label="Financial summary"] .axis32-track');return t.clientHeight>=t.children[0].offsetHeight});
 await track182.focus();
 await track182.press('End');await summary18.getByText(/^5 \/ 5/).waitFor();
 await track182.press('Home');await summary18.getByText(/^1 \/ 5/).waitFor();
 const expanded182=await track182.evaluate(t=>t.clientHeight);
 await btn('Next summary',summary18).click();
 await summary18.getByText(/^2 \/ 5/).waitFor();
 assert(await track182.evaluate((t,h)=>t.clientHeight<h&&Math.abs(t.clientHeight-t.children[1].offsetHeight)<=10,expanded182));
 await btn('Previous summary',summary18).click();await btn('Previous summary',summary18).click();
 await summary18.getByText(/^5 \/ 5/).waitFor();
 await track182.evaluate(t=>{
   const swipe=(type,x)=>{const e=new Event(type,{bubbles:true});const p={clientX:x,clientY:30};Object.assign(e,{touches:type==='touchstart'?[p]:[],changedTouches:[p]});t.dispatchEvent(e)};
   swipe('touchstart',260);swipe('touchend',50)
 });
 await summary18.getByText(/^1 \/ 5/).waitFor();
 const swipe191=async(dx,dy=0)=>track182.evaluate((t,[dx,dy])=>{
  for(const type of ['touchstart','touchend']){
   const e=new Event(type,{bubbles:true}),begin=type==='touchstart',p={clientX:150+(begin?0:dx),clientY:90+(begin?0:dy)};
   Object.assign(e,{touches:begin?[p]:[],changedTouches:[p]});t.dispatchEvent(e);
  }
 },[dx,dy]);
 for(const [dx,dy,i] of [[-100,0,1],[16,0,1],[80,140,1],[110,0,0],[100,0,4],[-120,0,0]]){
  await swipe191(dx,dy);
  await track182.locator('article').nth(i).waitFor({state:'visible'});
  assert(await track182.evaluate((t,i)=>{const c=t.children[i];return c.offsetWidth>0&&t.scrollWidth===t.clientWidth&&Math.abs(c.getBoundingClientRect().left-t.getBoundingClientRect().left)<1&&[...t.children].filter(x=>x.offsetWidth).length===1},i),'Exactly one dashboard summary must be aligned after a swipe');
 }
 await summary18.getByText('See calculation & adjust',{exact:true}).click();
 await btn('Next summary',summary18).click();
 await btn('Save status').click();await page.getByText('Save and sync colors',{exact:true}).click();await text('Saved and synced');await btn('Save status').click();
 await openPlanning();await page.getByRole('button',{name:/^Cash flow /}).click();
 const scheduled22=page.getByRole('group',{name:'Monthly financial calendar'});
 await text('Available to spend');await page.getByText('Available to spend',{exact:true}).scrollIntoViewIfNeeded();await shot('safe-spending');
 const cashViews=page.getByRole('group',{name:'Cash flow view'});
 await btn('Calendar',cashViews).click();
 await testGrid22(scheduled22);await scheduled22.scrollIntoViewIfNeeded();await shot('scheduled-calendar');
 await btn('Scenario').click();await text('Cash balance');
 const comparison=page.getByRole('slider',{name:'Projected cash by date'});
 assert.equal(await comparison.getAttribute('aria-valuenow'),'1');
 const waitDay=async n=>page.locator('[aria-label="Projected cash by date"][aria-valuenow="'+n+'"]').waitFor({timeout:4000});
 await comparison.press('Home');await waitDay(0);
 await comparison.click();await page.locator('[aria-label="Projected cash by date"]:not([aria-valuenow="0"])').waitFor({timeout:4000});assert.ok(Number(await comparison.getAttribute('aria-valuenow'))>1);
 await comparison.press('End');await waitDay(await comparison.getAttribute('aria-valuemax'));
 await btn('Change amount or date').click();
 await page.getByLabel('What changes?',{exact:true}).selectOption('monthly');
 await page.getByLabel('Expense ($)',{exact:true}).fill('500');await btn('Show preview').click();await page.getByText(/^(Above|Below) buffer$/).waitFor();await comparison.scrollIntoViewIfNeeded();await shot('cash-scenario');
 await nav('Investments');
 const tabs41=page.getByRole('group',{name:'Investment section'}),p41=page.getByRole('group',{name:'Performance period'});
 assert.deepEqual(await tabs41.getByRole('button').allTextContents(),['Overview','Holdings','Performance','Income']);
 assert.equal(await btn('Overview',tabs41).getAttribute('aria-pressed'),'true');await text('Account performance');
 await btn('30D',p41).click();await page.locator('.invest41 .hero181 .chart-frame svg').first().waitFor();
 await shot('overview41');
 assert(await tabs41.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await btn('Performance',tabs41).click();
 await page.locator('.hero181 .chart-readout').first().waitFor();
 await text('Same return with and without dividends and staking.');
 assert.equal(await page.locator('.hero181 .gains58').count(),0);
 await shot('returns65');
 await btn('7D',p41).click();await btn('Compare periods').click();
 await page.getByLabel('First period',{exact:true}).selectOption('30');await btn('%',page.locator('.toolbar41')).click();
 assert.equal(await page.getByLabel('First period',{exact:true}).inputValue(),'30');await shot('compare41');
 await btn('$',page.locator('.toolbar41')).click();await btn('Compare periods').click();
 const etf411=page.locator('.row41').filter({hasText:'ETF portfolio'});
 await btn('1D',p41).click();
 assert.match(await etf411.innerText(),/1,928\.00\*/);
 await btn('%',page.locator('.toolbar41')).click();
 assert.match(await etf411.innerText(),/8\.74%\*/);
 await btn('$',page.locator('.toolbar41')).click();await btn('7D',p41).click();
 await nav('Accounts');assert.equal(await p41.count(),0);
 assert.match(await page.locator('.v111-growth').first().innerText(),/YTD/);
 await shot('accounts41');await nav('Investments');assert.equal(await btn('7D',p41).getAttribute('aria-pressed'),'true');
 await btn('YTD',p41).click();
 const advanced41=page.locator('.invest41 summary').filter({hasText:/^Advanced$/});
 await text('Performance breakdown');await text('Asset performance');
 assert.equal(await page.getByText('Investment returns',{exact:true}).count(),0);
 await page.getByText('Contributions',{exact:true}).first().click();
 await text('Last 12 months');await advanced41.click();
 await text('What changed?');await page.locator('details[open]').getByText('Time-weighted estimate',{exact:true}).first().waitFor();await page.locator('details[open]').getByText('Money-weighted return',{exact:true}).first().waitFor();
 const filters35=page.locator('.range65 summary');
 await filters35.click();
 await btn('Month',page.getByRole('group',{name:'Growth period'})).click();const growth26=page.getByRole('group',{name:'Growth period'});
 assert.deepEqual(await growth26.getByRole('button').allTextContents(),['Month','Quarter','Year','Custom']);
 await btn('Year',growth26).click();await shot('portfolio-growth');await btn('Income',tabs41).click();
 if(!await btn('Quarter',page.getByRole('group',{name:'Income period'})).isVisible())await filters35.click();await btn('Quarter',page.getByRole('group',{name:'Income period'})).click();await text('Income sources');await text('HYSA interest');
 const incomePeriod182=page.getByRole('group',{name:'Income period'});
 assert.deepEqual(await incomePeriod182.getByRole('button').allTextContents(),['Month','Quarter','Year','Custom']);
 await btn('Year',incomePeriod182).click();
 await page.getByRole('combobox',{name:'Income year'}).waitFor();
 const month182=page.getByRole('group',{name:'Income by month'}).getByRole('button');
 assert.equal(await month182.count(),12);
 const annual35=page.locator('.big181').filter({hasText:'All accounts'}).first();
 assert.equal(await annual35.locator('strong').innerText(),'$7.25');
 await month182.first().click();assert.equal(await month182.first().getAttribute('aria-pressed'),'true');
 assert.equal(await annual35.locator('strong').innerText(),await month182.first().getAttribute('aria-label').then(s=>s.split(' · ').pop()));
 await page.locator('.big181').filter({hasText:'January'}).first().waitFor();await shot('passive-income');await month182.first().click();assert.equal(await month182.first().getAttribute('aria-pressed'),'false');
 const incomeScope=page.getByLabel('Income scope',{exact:true});
 await incomeScope.selectOption('savings');
 const incomeAccount=page.getByRole('combobox',{name:'Account',exact:true});
 await incomeAccount.selectOption('b');await text('HYSA interest');
 await incomeScope.selectOption('investments');
 assert.equal(await incomeAccount.locator('option[value=b]').count(),0);
 await incomeAccount.selectOption('c');
 await text('No income recorded for this period.');assert.equal(await month182.count(),0);
 await page.getByRole('combobox',{name:'Account',exact:true}).selectOption('');
 await incomeScope.selectOption('all');await btn('Month',incomePeriod182).click();
 assert(await page.getByRole('group',{name:'Income by day'}).getByRole('button').count()>=28);
 await btn('Performance',tabs41).click();await advanced41.click();
 if(!await btn('Month',growth26).isVisible())await filters35.click();assert.equal(await btn('Month',growth26).getAttribute('aria-pressed'),'true');
 await btn('Year',growth26).click();
 await openStrategy();await btn('Rebalance').click();
 const account26=page.getByRole('combobox',{name:'Account',exact:true}).first();
 await account26.selectOption('c');await page.getByLabel('Additional contribution ($)').fill('500');await text('Suggested purchases');await btn('Allow sales').click();await text('Suggested trades');await btn('Add cash only').click();await shot('rebalance');await account26.selectOption('');
 await page.evaluate(async()=>{
 const v=window.FolioVault,id=v.data.transactions[0].id;
 await v.receipt18(id,new File(['fixture'], 'fixture.pdf',{type:'application/pdf'}));
 if(atob((await v.receipt18(id)).bytes)!=='fixture')throw Error('Receipt did not round trip');
 await v.receipt18(id,null);
 if(await v.receipt18(id))throw Error('Receipt was not removed');
 });
 assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);
 console.log('PASS V18 privacy, status, dashboard, forecast, passive income, local receipt and unchanged ledger');
 await nav('Dashboard');
 // V16.2 responsive navigation: rotation without a reload; compact phones and medium desktop widths.
 await nav('Dashboard');
 const verifyNav=async(width,height,compact)=>{
   await page.setViewportSize({width,height});
   const gestures=await page.evaluate(()=>({
     viewport:document.querySelector('meta[name=viewport]').content,
     actions:['html','body','.shell>main','.shell nav button'].map(selector=>getComputedStyle(document.querySelector(selector)).touchAction)
   }));
   assert.doesNotMatch(gestures.viewport,/user-scalable\s*=\s*(?:no|0)|maximum-scale/i);
   for(const action of gestures.actions)assert(action==='manipulation'||['pan-x','pan-y','pinch-zoom'].every(token=>action.includes(token)),action);
   const geometry=await page.getByRole('navigation',{name:'Navigation'}).evaluate(el=>{
     const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
     const sidebar=el.closest('aside'),main=document.querySelector('.shell>main'),top=document.querySelector('.v103-top-nav');
     return {viewport:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,sidebar:rect(sidebar),position:getComputedStyle(sidebar).position,main:rect(main),top:rect(top),buttons:[...el.querySelectorAll('button')].map(b=>({rect:rect(b),scroll:b.scrollWidth,client:b.clientWidth}))};
   });
   assert.equal(geometry.buttons.length,5);assert(geometry.scrollWidth<=geometry.viewport+2,JSON.stringify(geometry));for(const b of geometry.buttons){assert(b.rect.x>=-1&&b.rect.right<=geometry.viewport+1);assert(b.scroll<=b.client+2,JSON.stringify(geometry));}
   if(compact){assert.equal(geometry.position,'fixed');assert(Math.abs(geometry.sidebar.bottom-height)<=2);assert(geometry.sidebar.width>=width-2);assert(Math.abs(geometry.top.x)<=1);assert(geometry.buttons.every(b=>Math.abs(b.rect.y-geometry.buttons[0].rect.y)<=1));for(let i=1;i<5;i++)assert(geometry.buttons[i].rect.x>=geometry.buttons[i-1].rect.right-1);}
   else{assert.equal(geometry.position,'sticky');assert(geometry.main.x>=geometry.sidebar.right-1);for(let i=1;i<5;i++)assert(geometry.buttons[i].rect.y>=geometry.buttons[i-1].rect.bottom-1);}
 };
 if(name==='webkit-mobile'){await verifyNav(844,390,true);await shot('landscape-navigation');await btn('Add activity').click();const landscapeEditor=page.getByRole('dialog',{name:'transaction'});await landscapeEditor.waitFor();assert(await landscapeEditor.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1&&r.width<=innerWidth+1;}));await btn('Cancel',landscapeEditor).click();await verifyNav(390,844,true);}
 else{await verifyNav(980,700,false);await verifyNav(812,375,true);await shot('narrow-landscape-navigation');await verifyNav(viewport.width,viewport.height,false);}
 assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);console.log('PASS V16.2 responsive navigation geometry, landscape rotation and unchanged ledger');

 await openPlanning();await text('Financial briefing');const briefing=page.getByRole('region',{name:'Financial briefing carousel'});await briefing.waitFor();
 const checkBriefHeight=async()=>assert(await briefing.locator('.axis32-track').evaluate(track=>{
  const card=track.querySelector('article:not([data-offscreen])');
  return card&&card.clientHeight>0&&Math.abs(track.clientHeight-card.offsetHeight)<3&&
   [...track.children].every(e=>e===card||getComputedStyle(e).visibility==='hidden');
 }));
 await checkBriefHeight();await shot('planning35');
 if(await briefing.locator('article').count()>1){
  await btn('Next insight',briefing).click();await briefing.getByText(/^2 \/ /).waitFor();await checkBriefHeight();
  await btn('Previous insight',briefing).click();await briefing.getByText(/^1 \/ /).waitFor();
 }
 assert(await briefing.locator('.axis32-track > article').count()<=3);assert(await briefing.evaluate(e=>e.scrollWidth<=e.clientWidth+2));await text('Spending & budget');await text('Financial security');await text('Goals & projections');assert(await briefing.getByRole('button',{name:/Review details/}).count()>0);assert.equal(await page.getByRole('navigation',{name:'Navigation'}).getByRole('button').count(),5);assert.equal(await page.getByRole('button',{name:'Planning',exact:true}).getAttribute('aria-current'),'page');assert.equal(await page.getByRole('button',{name:/^Vault & backups /}).count(),0);await openMore();await text('Data & security');assert.equal(await page.getByRole('button',{name:/^Reports /}).count(),0);await btn('Go back').click();await text('Spending & budget');await text('Financial security');await text('Goals & projections');await openStrategy();await btn('Risk',page.getByRole('group',{name:'Strategy view'})).click();const stress=btn('Market stress test');await stress.waitFor();assert.equal(await stress.getAttribute('aria-expanded'),'false');await stress.click();assert.equal(await stress.getAttribute('aria-expanded'),'true');await nav('Dashboard');

 const checkFormFooter=async modal=>{
  const footer=modal.locator('.axis101-save');
  const layout=await footer.evaluate(async el=>{
   el.closest('[role=dialog]').scrollTop=el.closest('[role=dialog]').scrollHeight;
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const rect=el.getBoundingClientRect(),box=el.closest('[role=dialog]').getBoundingClientRect();
   const covered=[...el.closest('form').querySelectorAll('input,select,textarea,summary')]
    .filter(field=>(field.matches('summary')||!field.closest('details:not([open])'))&&field.getClientRects().length&&field.getBoundingClientRect().bottom>rect.top+1)
    .map(field=>[field.name||field.tagName,field.getBoundingClientRect().bottom]);
   return {mode:getComputedStyle(el).position,top:rect.top,bottom:rect.bottom,start:Math.max(0,box.top),end:Math.min(innerHeight,box.bottom),covered};
  });
  assert(['static','sticky'].includes(layout.mode)&&layout.top>=layout.start-1&&layout.bottom<=layout.end+1&&!layout.covered.length,
    'Save controls should follow visible fields and scroll into view '+JSON.stringify(layout));
 };
 await btn('Add earnings').click();const earning=page.getByRole('dialog',{name:'Register earnings'});await earning.locator('select[name=source]').selectOption('c');await earning.locator('select[name=sourceAsset]').selectOption('VTI');assert.deepEqual(await earning.getByRole('group',{name:'Earnings type'}).getByRole('button').allTextContents(),['Dividend','Staking','Lending','Interest']);assert.deepEqual(await earning.getByRole('group',{name:'Receiving method'}).getByRole('button').allTextContents(),['Cash','Reinvest','Transfer']);
 await earning.getByText('Quick entry',{exact:true}).click();
 await earning.getByLabel('Describe earnings').fill('$12.50 VTI dividend');
 await btn('Fill draft',earning).click();
 assert.equal(await earning.locator('input[name=amount]').inputValue(),'12.5');
 assert.equal(await earning.locator('select[name=source]').inputValue(),'c');
 assert.equal(await earning.locator('select[name=sourceAsset]').inputValue(),'VTI');
 await earning.getByText('Quick entry',{exact:true}).click();
 await earning.locator('input[name=amount]').fill('84.50');
 assert.equal(await earning.locator('[name=destination], [name=target], [name=targetAsset], [name=purchaseDate]').count(),0);
 assert.match(await earning.locator('button[type=submit]').innerText(),/84\.50/);
 await checkFormFooter(earning);await shot('earnings-cash');
 await btn('Transfer',earning).click();
 await earning.getByLabel('Transfer to',{exact:true}).waitFor();
 await earning.getByText('Additional details',{exact:true}).click();
 await earning.getByLabel('Transfer amount ($)',{exact:true}).fill('30');
 await earning.getByLabel('Tax withheld ($)',{exact:true}).fill('1');
 await earning.getByText('Additional details',{exact:true}).click();
 await checkFormFooter(earning);await shot('earnings-transfer67');
 await btn('Reinvest',earning).click();
 assert.equal(await earning.locator('input[name=amount]').inputValue(),'84.50');
 assert.equal(await earning.locator('[name=targetAsset], [name=buyPrice], [name=target]').count(),0);
 await earning.locator('input[name=buyUnits]').fill('1.5');
 await checkFormFooter(earning);await shot('earnings-reinvest');
 for(const name of ['Staking','Interest']){
  await btn(name,earning).click();
  assert.deepEqual(await earning.getByRole('group',{name:'Receiving method'}).getByRole('button').allTextContents(),name==='Staking'?['Cash','Reinvest','Transfer']:['Cash','Reinvest']);
  await btn('Reinvest',earning).click();assert.equal(await earning.locator('[name=targetAsset],[name=destination]').count(),0);
 }
 await btn('Cancel',earning).click();console.log('PASS V41.2 source-only earnings and reinvestment');
 await btn('Add activity').click();const trade=page.getByRole('dialog',{name:'transaction'});await trade.locator('select[name=type]').selectOption('sell');await trade.locator('select[name=account]').selectOption('c');assert.deepEqual((await trade.locator('select[name=symbol] option').allTextContents()).slice(1),['JEPI','SPHY','SPMO','VTI','VXUS']);await trade.locator('select[name=account]').selectOption('d');assert.equal(await trade.locator('select[name=symbol] option').count(),1);await trade.locator('select[name=type]').selectOption('buy');await trade.locator('select[name=symbol]').selectOption(':new');await trade.locator('input[name=newSymbol]').fill('NEW');assert.equal(await trade.locator('input[name=newSymbol]').inputValue(),'NEW');await btn('Cancel',trade).click();assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);

 await nav('Dashboard');const netWorth=page.locator('.axis102-net-worth');await netWorth.waitFor();assert(await netWorth.evaluate(e=>e.scrollWidth<=e.clientWidth+2));assert.equal(await netWorth.getByRole('button',{name:'Change growth period'}).count(),0);assert.equal(await netWorth.getByRole('button',{name:'30D',exact:true}).getAttribute('aria-pressed'),'true');assert.equal(await netWorth.getByLabel(/YTD net worth growth/).count(),0);
 await netWorth.getByLabel(/30D net worth growth/).waitFor();
 if(name==='webkit-mobile'){
  const ranges=netWorth.getByRole('group',{name:'Net worth chart range'});
  assert(await ranges.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&[...el.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44)));
 }
 await btn('YTD',netWorth).click();await netWorth.getByLabel(/YTD net worth growth/).waitFor();await btn('30D',netWorth).click();await page.evaluate(()=>window.scrollTo(0,0));
 const chartSlider=netWorth.getByRole('slider',{name:'Inspect chart date'});
 assert((await chartSlider.boundingBox()).height>=44);await chartSlider.press('Home');
 const firstPoint=await chartSlider.getAttribute('aria-valuetext');
 assert(firstPoint.includes('$'));
 await chartSlider.press('End');
 assert.notEqual(await chartSlider.getAttribute('aria-valuetext'),firstPoint);
 await page.evaluate(()=>window.scrollTo(0,0));
 await shot('dashboard');
 const owner=page.getByLabel('Household owner',{exact:true});
 await owner.waitFor();
 assert(await owner.evaluate(el=>el.closest('header').scrollWidth<=el.closest('header').clientWidth+2));
 const currentTheme=await page.evaluate(()=>document.documentElement.dataset.theme);
 await page.evaluate(()=>document.documentElement.dataset.theme='dark');
 await shot('dashboard-dark');
 await page.evaluate(t=>{if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme},currentTheme);
 if(name==='webkit-mobile'){
  await verifyNav(320,640,true);
  await shot('dashboard-small');
  await verifyNav(390,844,true);
 }
 await page.evaluate(()=>localStorage.setItem('folio-chart-format-v1','pie'));await btn('Distribution').click();const assets=page.getByRole('region',{name:'Assets distribution carousel'}),liabilities=page.getByRole('region',{name:'Liabilities distribution carousel'});await assets.waitFor();await liabilities.waitFor();
 const balanceTrack=assets.locator('.axis32-track');
 assert(await balanceTrack.evaluate(t=>new Set([...t.children].map(c=>c.offsetHeight)).size===1));
 await swipe22(balanceTrack,-100);await assets.getByText(/^2 \/ /).waitFor();
 assert(await balanceTrack.evaluate(t=>Math.abs(t.children[1].getBoundingClientRect().left-t.getBoundingClientRect().left)<2));
 await swipe22(balanceTrack,100);await assets.getByText(/^1 \/ /).waitFor();
 await assets.scrollIntoViewIfNeeded();await shot('dashboard-distribution');assert(await assets.locator('.axis32-track > article').count()>1);assert.equal(await liabilities.getByRole('article').count(),1);assert.equal(await page.locator('#dashboard-distribution .v86-legend').count(),0);await assets.getByText('30D balance change',{exact:true}).first().waitFor();await liabilities.getByText('30D debt change',{exact:true}).first().waitFor();await assets.getByText('Last posted activity',{exact:true}).first().waitFor();await liabilities.getByText('Last statement verified',{exact:true}).first().waitFor();const assetMap=page.getByRole('group',{name:'Assets account pie chart'}),secondTile=assetMap.getByRole('button').nth(1);await secondTile.scrollIntoViewIfNeeded();const slicePoint=await secondTile.evaluate(el=>{const svg=el.ownerSVGElement,p=svg.createSVGPoint();for(let i=0;i<720;i++){const a=(i+.5)*Math.PI/360;p.x=120+88*Math.cos(a);p.y=120+88*Math.sin(a);if(el.isPointInFill(p)){const q=p.matrixTransform(el.getScreenCTM());if(document.elementFromPoint(q.x,q.y)===el)return {x:q.x,y:q.y};}}throw Error('No visible hit point on selected pie segment');});if(name==='webkit-mobile')await page.touchscreen.tap(slicePoint.x,slicePoint.y);else await page.mouse.click(slicePoint.x,slicePoint.y);await assets.getByText(/^2 \/ /).waitFor();assert.equal(await secondTile.getAttribute('aria-pressed'),'true');await btn('Previous account',assets).click();assert.equal(await assetMap.getByRole('button').first().getAttribute('aria-pressed'),'true');const dashboardCenter=assetMap.locator('[data-pie-center-label]');const accountLabel=await dashboardCenter.getAttribute('data-pie-center-label');assert(accountLabel&&accountLabel!=='SELECTED');assert((await assetMap.locator('[aria-pressed=true]').getAttribute('aria-label')).startsWith(accountLabel+' '));await nav('Investments');assert.equal(await page.getByRole('group',{name:'Investment tools shortcuts'}).count(),0);const tabs=page.getByRole('group',{name:'Investment section'});assert.equal(await tabs.getByRole('button').count(),4);await btn('Overview',tabs).click();await text('Account performance');assert.equal(await page.getByRole('region',{name:'Asset growth carousel'}).count(),0);assert.equal(await page.getByRole('region',{name:'Portfolio asset summary carousel'}).count(),0);await btn('Holdings',tabs).click();const holdingsCarousel=page.getByRole('region',{name:'Portfolio asset summary carousel'});await holdingsCarousel.waitFor();assert.equal(await holdingsCarousel.locator('.axis32-track > article').count(),5);await holdingsCarousel.getByText('Lifetime gain/loss',{exact:true}).first().waitFor();await holdingsCarousel.getByText('Daily gain/loss',{exact:true}).first().waitFor();const sortAssets=btn('Sort assets'),chooseSort=async label=>{await sortAssets.click();const dlg=page.getByRole('dialog',{name:'Sort assets'});await dlg.getByRole('button',{name:new RegExp('^'+label)}).click();await btn('Apply and remember',dlg).click()},reverseAssets=btn('Reverse portfolio asset sort'),assetOrder=async()=>holdingsCarousel.locator('.axis32-track > article').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label').replace(/ summary$/,'')));assert.match(await sortAssets.innerText(),/Current value/);const originalOrder=await assetOrder(),ascendingOrder=await holdingsCarousel.locator('.axis32-track > article').evaluateAll(es=>es.map(e=>({symbol:e.getAttribute('aria-label').replace(/ summary$/,''),value:Number(e.querySelector('.axis32-current>strong').textContent.replace(/[^0-9.-]/g,''))})).sort((a,b)=>a.value-b.value||a.symbol.localeCompare(b.symbol)).map(e=>e.symbol));await reverseAssets.click();assert.deepEqual(await assetOrder(),ascendingOrder);await holdingsCarousel.getByText('1 / 5',{exact:true}).waitFor();await holdingsCarousel.getByRole('article',{name:ascendingOrder[0]+' summary',exact:true}).waitFor();const holdingsMap=page.getByRole('group',{name:/^Portfolio allocation (treemap|pie chart)$/});assert.match(await holdingsMap.locator('[aria-pressed=true]').getAttribute('aria-label'),new RegExp('^'+ascendingOrder[0]+' '));await btn('Next asset',holdingsCarousel).click();await holdingsCarousel.getByText('2 / 5',{exact:true}).waitFor();await holdingsCarousel.getByRole('article',{name:ascendingOrder[1]+' summary',exact:true}).waitFor();assert.match(await holdingsMap.locator('[aria-pressed=true]').getAttribute('aria-label'),new RegExp('^'+ascendingOrder[1]+' '));assert.equal(await holdingsMap.locator('[data-pie-center-label]').getAttribute('data-pie-center-label'),ascendingOrder[1]);assert.equal(await holdingsMap.locator('[data-pie-center-label] tspan').first().textContent(),ascendingOrder[1]);await shot('pie-selected-asset');await page.evaluate(()=>localStorage.setItem('folio-chart-format-v1','treemap'));await chooseSort('Daily gain/loss [(]');await chooseSort('Daily change');assert.match(await sortAssets.innerText(),/Daily change/);const daily36=holdingsCarousel.locator('article:not([data-offscreen]) .daily36').first();await daily36.waitFor();if((await daily36.innerText()).trim()!=='—')await daily36.getByLabel('Daily unit price change').waitFor();assert(await sortAssets.locator('..').locator('..').evaluate(e=>e.scrollWidth<=e.clientWidth+2));await chooseSort('Current value');await reverseAssets.click();assert.deepEqual(await assetOrder(),originalOrder);await holdingsCarousel.scrollIntoViewIfNeeded();await shot('portfolio');
 const display62=page.getByRole('group',{name:'Holdings display'});
 await holdingsCarousel.locator('.holding-units76').first().waitFor({state:'attached'});
 await btn('Compare',display62).click();
 const grid62=page.getByRole('region',{name:'Compare holdings'});
 await grid62.getByRole('columnheader',{name:'Total return'}).waitFor();
 assert(await grid62.locator('tbody tr').count()>1);
 const ticker62=grid62.getByRole('button',{name:'Highlight SPMO',exact:true});
 await grid62.getByRole('columnheader',{name:'Asset / Units',exact:true}).waitFor();
 assert.match(await ticker62.locator('.holding-units76').innerText(),/^\d+(?:\.\d{1,6})?$/);
 assert.equal(await ticker62.getAttribute('aria-describedby'),await ticker62.locator('.holding-units76').getAttribute('id'));
 assert.equal(await ticker62.evaluate(b=>{
  const range=document.createRange();range.selectNodeContents(b.firstElementChild.firstChild);
  return new Set(Array.from(range.getClientRects(),r=>r.top)).size;
 }),1,'Keep short ticker symbols on one line');
 await grid62.getByRole('button').first().click();await shot('table62');
 const columns89=page.locator('.compare-tools89 summary');
 assert(await ticker62.locator('.ticker89').evaluate(el=>getComputedStyle(el).getPropertyValue('--swatch').trim().length>0));
 await columns89.click();await btn('Reset columns').waitFor();
 await columns89.click();await btn('Cards',display62).click();
 const active36=holdingsCarousel.locator('article:not([data-offscreen])').first();
 const price36=active36.getByText('Price, cost basis & earnings',{exact:true});
 assert(!await active36.getByText('Income YTD',{exact:true}).isVisible());
 await price36.click();await active36.getByText('Income YTD',{exact:true}).waitFor();
 const navCard=holdingsCarousel.getByRole('button',{name:'Next asset',exact:true});
 await navCard.click();await active36.getByText('Income YTD',{exact:true}).waitFor();
 assert.equal(await holdingsCarousel.locator('details[open]').filter({hasText:'Price, cost basis & earnings'}).count(),5);
 await price36.click();
 assert.equal(await holdingsCarousel.locator('details[open]').filter({hasText:'Price, cost basis & earnings'}).count(),0);
 console.log('PASS V16.3 sort modes, reverse ordering and synchronized chart selection');assert.equal(await page.getByRole('heading',{name:'Accounts',exact:true}).count(),0);assert.equal(await page.getByRole('heading',{name:'Compare accounts',exact:true}).count(),0);const scopeSelect=page.getByRole('combobox',{name:'Account',exact:true});await scopeSelect.selectOption('c');await holdingsCarousel.waitFor();assert.equal(await holdingsCarousel.locator('.axis32-track > article').count(),5);assert.equal(await scopeSelect.inputValue(),'c');await scopeSelect.selectOption('');assert.equal(await scopeSelect.inputValue(),'');assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);console.log('PASS V9.4 exclusive account and portfolio views, canonical asset cards, scope and immutable ledger');await btn('Show historical allocation').click();await page.getByRole('region',{name:'Historical allocation carousel'}).waitFor();await page.getByText('Valuation date',{exact:true}).waitFor();const historyRange=page.getByRole('group',{name:'Allocation history range'});
 await btn('365D',historyRange).click();const dates25=page.locator('select[aria-label="Valuation date"]');await dates25.locator('option').nth(11).waitFor({state:'attached'});assert(await dates25.locator('option').count()>=12);
 await btn('Month',historyRange).click();assert.equal(await dates25.locator('option').count(),2);
 await dates25.selectOption({index:1});await historyRange.evaluate(e=>e.scrollIntoView({block:'start'}));await dates25.evaluate(e=>e.scrollIntoView({block:'center'}));await shot('history-range');
 await btn('Hide historical allocation').click();await openStrategy();await btn('Diversification',page.getByRole('group',{name:'Strategy view'})).click();await btn('Market concentration').click();await text('Portfolio risk');assert.equal(await page.getByLabel('Range',{exact:true}).count(),0);await btn('Allocation',page.getByRole('group',{name:'Strategy view'})).click();await btn('Allocation targets').click();
 assert.equal(await btn('Clear portfolio').count(),0);await page.locator('.targets66').waitFor();await nav('Investments');await btn('Performance',tabs).click();await advanced41.click();await text('Market data & return methods');assert.equal(await page.getByText('Benchmark comparison',{exact:true}).count(),0);assert.equal(await page.getByText('EST. TIME-WEIGHTED',{exact:true}).count(),0);await openStrategy();await btn('Diversification',page.getByRole('group',{name:'Strategy view'})).click();await btn('Market concentration').click();await text('Portfolio risk');await btn('Allocation',page.getByRole('group',{name:'Strategy view'})).click();await btn('Allocation targets').click();assert.equal(await page.getByLabel('Range',{exact:true}).count(),0);
 assert.equal(await btn('Clear portfolio').count(),0);await page.locator('.targets66').waitFor();await nav('Investments');await btn('Overview',tabs).click();
 await nav('Activity');await text('Activity calendar');assert.equal(await btn('Filters').getAttribute('aria-expanded'),'false');assert.equal(await page.getByRole('searchbox',{name:'Search activity'}).isVisible(),false);for(const name of ['Type','Category','Subcategory'])assert(await page.getByRole('combobox',{name,exact:true}).isVisible());
 assert.equal(await page.getByRole('combobox',{name:'Type',exact:true}).locator('option[value=""]').innerText(),'All');
 const monthGrid=page.getByRole('group',{name:'Monthly activity calendar'});await monthGrid.waitFor();await testGrid22(monthGrid);
 assert(await monthGrid.evaluate(grid=>{
  const days=[...grid.querySelectorAll('.axis100-calendar-day')],dots=days.map(d=>d.querySelector('.bullet181')).filter(Boolean);
  return dots.length>0&&Math.max(...dots.map(d=>d.getBoundingClientRect().width))<=12&&
   days.every(d=>d.querySelector('.balance192')&&(!d.disabled||!d.querySelector('.bullet181')))&&
   dots.every(d=>d.getBoundingClientRect().width>=4&&getComputedStyle(d).backgroundColor!=='rgba(0, 0, 0, 0)');
 }));
 const dailySummary=page.locator('.axis86-day-summary');await page.getByText('Daily & monthly details',{exact:true}).click();assert(await monthGrid.locator('.axis100-calendar-day').count()>=28);assert(await dailySummary.locator('.axis100-day-metrics').count()===1);assert(await monthGrid.evaluate(e=>e.scrollWidth<=e.clientWidth+2));await dailySummary.getByText('Expenses',{exact:true}).waitFor();await dailySummary.getByText('Reimbursements',{exact:true}).waitFor();assert.equal(await dailySummary.getByText('Day balance',{exact:true}).count(),0);await page.getByText(/· Day balance$/).first().waitFor();assert.equal(await dailySummary.getByText('Net expenses',{exact:true}).count(),0);assert.equal(await dailySummary.getByText('Matching movements',{exact:true}).count(),0);await page.getByRole('button',{name:'Jump to activity month and year'}).click();await page.getByRole('combobox',{name:'Calendar year',exact:true}).selectOption('2020');await page.getByRole('combobox',{name:'Calendar month',exact:true}).selectOption('06');assert.equal(await page.getByRole('combobox',{name:'Calendar year',exact:true}).inputValue(),'2020');assert.match(await page.getByRole('button',{name:'Jump to activity month and year'}).innerText(),/June 2020/);await page.getByRole('button',{name:/^2020-06-01 ·/}).click();const prevDay=page.getByRole('button',{name:'Previous activity day'}),nextDay=page.getByRole('button',{name:'Next activity day'});await prevDay.click();await page.getByText('Transactions · 2020-05-31',{exact:true}).waitFor();assert.equal(await page.getByRole('combobox',{name:'Calendar month',exact:true}).inputValue(),'05');await nextDay.click();await page.getByText('Transactions · 2020-06-01',{exact:true}).waitFor();assert.equal(await page.getByRole('combobox',{name:'Calendar month',exact:true}).inputValue(),'06');await btn('Today').click();assert(await nextDay.isDisabled());assert(await monthGrid.locator('[aria-pressed=true]').evaluate(el=>getComputedStyle(el).backgroundColor===getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||getComputedStyle(el).backgroundColor!==getComputedStyle(el.parentElement).backgroundColor));assert(await dailySummary.evaluate(el=>el.getBoundingClientRect().top)<await page.locator('.axis83-calendar-totals').evaluate(el=>el.getBoundingClientRect().top));await monthGrid.scrollIntoViewIfNeeded();await shot('calendar');assert.equal(await page.getByRole('combobox',{name:'Calendar year',exact:true}).count(),0);assert(await monthGrid.evaluate(e=>e.getBoundingClientRect().top)<await page.locator('.axis83-calendar-totals').evaluate(e=>e.getBoundingClientRect().top));await btn('List').click();await text('Activity at a glance');await btn('Filters').click();await page.getByRole('searchbox',{name:'Search activity'}).fill('Historical sample');await page.getByText('Saved views',{exact:true}).click();await page.getByLabel('View name').fill('History test');await btn('Save current view').click();await btn('History test').waitFor();assert.equal(await page.evaluate(async()=> (await window.FolioVault.activityViews())[0].filters.activitySearch),'Historical sample');await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();await nav('Activity');await btn('List').click();await btn('Filters').click();await page.getByText('Saved views',{exact:true}).click();await btn('History test').click();assert.equal(await page.getByRole('searchbox',{name:'Search activity'}).inputValue(),'Historical sample');await page.getByRole('searchbox',{name:'Search activity'}).fill('');await page.getByRole('combobox',{name:'Account',exact:true}).waitFor();await btn('Filters').click();await btn('Calendar').click();await text('Activity calendar');await nav('Accounts');await page.getByRole('searchbox',{name:'Find account'}).fill('ETF portfolio');await page.getByRole('button',{name:/^ETF portfolio /}).waitFor();await btn('Clear search').click();await nav('Activity');await text('Activity calendar');
 await openPlanning();await page.getByRole('button',{name:/^Reports /}).click();await text('Financial pulse');assert.equal(await page.getByText('Worth reviewing',{exact:true}).count(),0);await btn('Month to date').click();await text('Month-to-date progress');assert.equal(await page.getByText('Financial pulse',{exact:true}).count(),0);await btn('Past months').click();await text('Monthly review');await text('Month-end checklist');const reviewMonth=page.getByLabel('Review month',{exact:true}),reviewKey=await reviewMonth.inputValue(),reviewBefore=await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),check=page.getByRole('checkbox',{name:'Reconcile all active accounts',exact:true});await check.check();await page.getByText('1 / 5 completed',{exact:true}).waitFor();assert.equal(await check.isChecked(),true);assert.equal(await page.evaluate(async k=>(await window.FolioVault.monthlyChecklist())[k].includes('reconcile'),reviewKey),true);await btn('Previous review month').click();await page.getByText('0 / 5 completed',{exact:true}).waitFor();await btn('Next review month').click();await page.getByText('1 / 5 completed',{exact:true}).waitFor();assert.equal(await reviewMonth.inputValue(),reviewKey);await swipe22(page.locator('.axis111-review'),90);assert.notEqual(await reviewMonth.inputValue(),reviewKey);
 await swipe22(page.locator('.axis111-review'),-90);assert.equal(await reviewMonth.inputValue(),reviewKey);
 await reviewMonth.evaluate(e=>e.scrollIntoView({block:'center'}));await shot('monthly-review');
 const deck25=page.getByRole('region',{name:'Monthly review details'});
 if(name==='webkit-mobile'){
  const rect=await btn('Next review card',deck25).boundingBox();assert(rect.width>=44&&rect.height>=44);
 }
 await swipe22(deck25.locator('.axis32-track'),-90);await deck25.getByText(/^2 .*Wealth/).waitFor();
 assert.equal(await reviewMonth.inputValue(),reviewKey);await btn('Previous review card',deck25).click();
 const notes25=page.getByRole('region',{name:'Monthly observations'});
 if(await notes25.locator('article').count()>1){await swipe22(notes25.locator('.axis32-track'),-90);await notes25.getByText(/^2 \/ /).waitFor();assert.equal(await reviewMonth.inputValue(),reviewKey)}
 const reports25=page.getByRole('group',{name:'Report section'});
 await btn('Trends',reports25).click();
 const periods47=page.getByRole('group',{name:'Trend period',exact:true}),cards47=page.locator('.trendCards47 strong'),jump47=page.getByLabel('Jump to period',{exact:true});
 assert.equal(await cards47.count(),4);
 assert.equal(await btn('Month',periods47).getAttribute('aria-pressed'),'true');
 const month47=await cards47.allTextContents(),key47=await jump47.inputValue();
 await btn('Quarter',periods47).click();assert.match(await jump47.inputValue(),/^\d{4} Q[1-4]$/);
 await btn('Year',periods47).click();assert.equal(await jump47.inputValue(),key47.slice(0,4));
 await btn('Month',periods47).click();assert.deepEqual(await cards47.allTextContents(),month47);
 await page.locator('.trendCards47 button').last().click();assert.equal(await jump47.inputValue(),key47);
 const bars47=page.locator('.trendBars47 button');
 if(await bars47.count()>1){
  await bars47.first().click();assert.notEqual(await jump47.inputValue(),key47);
  await jump47.selectOption(key47);assert.deepEqual(await cards47.allTextContents(),month47);
 }
 await btn('Custom',periods47).click();await btn('All time').click();
 await btn('Month',periods47).click();assert.deepEqual(await cards47.allTextContents(),month47);
 assert.equal(await page.getByText('Net across accounts',{exact:true}).count(),0);
 await shot('trends47');await page.getByText('Net cash movements',{exact:true}).click();
 await text('Net across accounts');await shot('cash-movements');
 await btn('Compare',reports25).click();await btn('Month').first().click();
 const period25=page.getByLabel('Period A',{exact:true}),prior25=page.getByLabel('Period B',{exact:true}),key25=await period25.inputValue();
 await btn('Swap periods').click();assert.equal(await prior25.inputValue(),key25);await shot('compare');
 await btn('Insights',reports25).click();assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),reviewBefore);await btn('Last 30 days').click();await text('Financial pulse');assert.equal(await page.getByRole('group',{name:'Insight sensitivity'}).count(),0);await page.getByRole('img',{name:'Recent versus usual financial activity'}).waitFor();await text('Typical 30 days');assert.equal(await page.getByText(/Accent =/).count(),0);const unusual=page.getByRole('region',{name:'Unusual expense carousel'});await unusual.waitFor();const count=await unusual.locator('.axis47-expense').count();assert(count>=2);await btn('Next expense',unusual).click();await unusual.getByText('2 / '+count,{exact:true}).waitFor();await btn('Previous expense',unusual).click();await unusual.getByText('1 / '+count,{exact:true}).waitFor();assert(await page.locator('.axis47-spending-row').count()>0);const ring=page.locator('.axis50-ring').first(),category=ring.locator('.axis47-spending-row').first(),firstName=await category.locator('b').innerText();await category.click();assert.equal(await category.getAttribute('aria-pressed'),'true');await ring.getByRole('button',{name:'View '+firstName+' transactions',exact:true}).waitFor();await text('Financial pulse');await category.click();assert.equal(await category.getAttribute('aria-pressed'),'false');assert.equal(await page.getByText('View recent movements',{exact:true}).count(),0);
 await nav('Investments');
 await btn('Overview',tabs).click();await btn('Compare periods').click();await page.getByLabel('Measure',{exact:true}).selectOption('market');await page.getByLabel('First period',{exact:true}).selectOption('1');
 const accountComparison313=page.locator('.row41').filter({hasText:'ETF portfolio'});
 await accountComparison313.waitFor();
 assert(await accountComparison313.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 assert(await accountComparison313.evaluate(e=>Array.from(e.querySelectorAll('span:not(:first-child) b')).every(b=>b.textContent.endsWith('*')&&b.getClientRects().length===1)),'Keep estimated values and asterisks together');
 await accountComparison313.scrollIntoViewIfNeeded();await shot('account-comparison');
 const priceFold32=page.locator('summary').filter({hasText:'Price coverage · 1D'});
 await priceFold32.click();await priceFold32.locator('..').getByRole('button',{name:'Review saved prices'}).waitFor();assert.match(await priceFold32.locator('..').textContent(),/VTI.*opening price from/);await shot('coverage');await priceFold32.click();
 await page.getByRole('button',{name:'Open ETF portfolio',exact:true}).first().click();
 await text('Net growth · YTD');assert.equal(await p41.count(),0);
 await page.getByRole('group',{name:'Compact holdings legend'}).waitFor();
 assert.equal(await page.locator('.axis32-legend-row').count(),5);
 const legendText=await page.locator('.axis32-legend').innerText();
 assert.equal(legendText.includes('$'),false);
 const treemap=page.getByRole('group',{name:'Holdings treemap'}),legend=page.getByRole('group',{name:'Compact holdings legend'}),vti=treemap.getByRole('button',{name:/^Select VTI /}),vtiLegend=legend.getByRole('button',{name:/^Select asset VTI /});await vti.click();
 assert(await treemap.evaluate(el=>[...el.querySelectorAll('button')].every(b=>getComputedStyle(b).opacity==='1')),'Retain readable neighboring tile labels');
 assert(await treemap.evaluate(el=>[...el.querySelectorAll('button')].every(b=>{
  const label=b.querySelector('.v91-tile-label b');if(!label)return true;
  const lum=color=>color.match(/[0-9]+/g).slice(0,3).reduce((sum,x,i)=>{
   const c=Number(x)/255;
   return sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
  },0);
  const a=lum(getComputedStyle(b).backgroundColor),z=lum(getComputedStyle(label).color);
  return (Math.max(a,z)+.05)/(Math.min(a,z)+.05)>=4.5;
 })),'Holdings labels need sufficient contrast');
 assert.equal(await vtiLegend.getAttribute('aria-pressed'),'true');await vtiLegend.click();assert.equal(await vti.getAttribute('aria-pressed'),'false');await legend.getByRole('button',{name:/^Select asset SPMO /}).click();assert.equal(await treemap.getByRole('button',{name:/^Select SPMO /}).getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'View investment assets ›',exact:true}).click();await page.getByRole('button',{name:'Go back',exact:true}).click();await treemap.waitFor();assert.equal(await legend.getByRole('button',{name:/^Select asset SPMO /}).getAttribute('aria-pressed'),'true');
 await btn('Performance',page.getByRole('group',{name:'Account investment section'})).click();
 const carousel=page.getByRole('region',{name:'Asset performance carousel'});
 await carousel.waitFor();
 assert.equal(await carousel.locator('.axis32-slide').count(),5);
 await btn('Next asset',carousel).click();
 await carousel.getByText('2 / 5',{exact:true}).waitFor();
 await btn('Previous asset',carousel).click();
 await carousel.getByText('1 / 5',{exact:true}).waitFor();
 await page.getByRole('combobox',{name:'Sort asset performance'}).selectOption('name');
 await carousel.getByText('1 / 5',{exact:true}).waitFor();await carousel.getByRole('article',{name:'JEPI performance card'}).waitFor();
 await carousel.locator('.axis32-track').evaluate(el=>{el.scrollLeft=el.children[1].offsetLeft-el.children[0].offsetLeft;});
 await carousel.getByText('2 / 5',{exact:true}).waitFor();await carousel.getByRole('article',{name:'SPHY performance card'}).waitFor();
 await carousel.locator('.axis32-slide').nth(1).getByRole('button',{name:'Details ›'}).click();
 await text('Price freshness');
 await openStrategy();await btn('Diversification',page.getByRole('group',{name:'Strategy view'})).click();await btn('Market concentration').click();await text('Portfolio risk');assert.equal(await page.getByLabel('Range',{exact:true}).count(),0);
 assert.equal(await btn('Clear portfolio').count(),0);await page.getByRole('img',{name:'Portfolio ticker weights'}).waitFor();await btn('Allocation',page.getByRole('group',{name:'Strategy view'})).click();await btn('Allocation targets').click();await page.locator('.targets66').waitFor();await btn('Diversification',page.getByRole('group',{name:'Strategy view'})).click();await btn('Fund overlap').click();await text('Portfolio overlap');await shot('strategy41');
 await openPlanning();
 const finder32=page.getByText('Find advanced tools',{exact:true});await finder32.click();
 const search32=page.getByLabel('Search advanced tools');await search32.fill('prices');await search32.locator('..').getByRole('button',{name:/Asset prices/}).waitFor();await finder32.click();
 await page.getByRole('button',{name:/^Financial health /}).click();await text('Cash available');await text('Available to spend');
 const trends32=page.getByRole('table',{name:'Financial health trends'});
 await trends32.scrollIntoViewIfNeeded();assert.equal(await trends32.locator('tbody tr').count(),5);await shot('health-trends');
 const cash22=page.getByRole('group',{name:'Monthly cash flow chart'});await cash22.waitFor();
 const firstCash=cash22.getByRole('button').first();await firstCash.click();assert.equal(await firstCash.getAttribute('aria-pressed'),'true');
 await cash22.evaluate(e=>e.scrollIntoView({block:'center'}));await shot('monthly-cash-flow');
 const reserveFold=page.locator('details').filter({has:page.getByText('Reserve assumptions & calculation',{exact:true})});const reserveAction32=btn('Set emergency reserve ›');
 if(await reserveAction32.isVisible()){await reserveAction32.click();assert(await page.getByLabel('Emergency reserve ($)',{exact:true}).isVisible())}else await reserveFold.locator('summary').click();await page.getByLabel('Emergency reserve ($)',{exact:true}).fill('1000');await page.getByLabel('Additional savings commitments ($)',{exact:true}).fill('200');assert.equal(await page.getByLabel('Emergency reserve ($)',{exact:true}).inputValue(),'1000');await shot('available-to-spend');assert.equal(await page.getByRole('button',{name:'Budget',exact:true}).count(),0);await openPlanning();await page.getByRole('button',{name:/^Cash flow /}).click();await text('Cash flow forecast');await text('Projected cash balance');await page.getByRole('img',{name:'Projected cash after scheduled transactions'}).waitFor();
 await btn('90 days').click();await page.getByText('Spending calculation',{exact:true}).click();
 assert.equal(await page.getByLabel('Emergency reserve ($)',{exact:true}).inputValue(),'1000');
 await btn('30 days').click();await btn('Scenario').click();await btn('Change amount or date').click();
 await page.getByLabel('What changes?',{exact:true}).selectOption('spread');
 const extraCash=page.getByLabel('Additional unplanned expenses per 30 days ($)',{exact:true});
 await extraCash.fill('450');await page.getByLabel('Minimum desired cash balance ($)',{exact:true}).fill('1000');
 await btn('Show preview').click();await text('Extra expenses per 30 days');
 await openPlanning();await page.getByRole('button',{name:/^Savings goals /}).click();
 assert.equal(await btn('Cash flow').count(),0);assert.equal(await btn('Simulator').count(),0);assert.equal(await btn('Scenario').count(),0);
 await btn('Review cash flow').click();await text('Cash flow forecast');
 await openPlanning();await page.getByRole('button',{name:/^Savings goals /}).click();
 await btn('Independence').click();await text('Financial independence projection');const fi=page.locator('.axis130'),fiStart=fi.getByLabel('Initial investments ($)',{exact:true}),fiMonthly=fi.getByLabel('Monthly contribution ($)',{exact:true}),fiSpend=fi.getByLabel('Desired monthly spending in today’s dollars ($)',{exact:true}),fiReturn=fi.getByRole('slider',{name:'Annual return (%)',exact:true}),fiInflation=fi.getByRole('slider',{name:'Annual inflation (%)',exact:true}),fiYears=fi.getByRole('slider',{name:'Investment horizon (years)',exact:true});assert.equal(await fiStart.inputValue(),'25000');assert.equal(await fiMonthly.inputValue(),'1500');assert.equal(await fiSpend.inputValue(),'3000');assert.equal(await fiReturn.inputValue(),'7');assert.equal(await fiInflation.inputValue(),'2.5');assert.equal(await fiYears.inputValue(),'20');assert.equal(await fiReturn.getAttribute('max'),'12');assert.equal(await fiInflation.getAttribute('max'),'6');assert.equal(await fiYears.getAttribute('max'),'40');assert.equal(await fi.getByTestId('fi-target').innerText(),'$900,000.00');await page.getByRole('img',{name:'Projected investment value comparison'}).waitFor();await shot('financial-independence');const nominal=await fi.getByTestId('fi-nominal').innerText();await fiMonthly.fill('0');assert.notEqual(await fi.getByTestId('fi-nominal').innerText(),nominal);await fiSpend.fill('1000');assert.equal(await fi.getByTestId('fi-target').innerText(),'$300,000.00');await fiSpend.fill('0');await page.getByText(/Enter valid nonnegative investment amounts/).waitFor();assert.equal(await fi.getByTestId('fi-target').count(),0);await fi.getByRole('button',{name:'Reset assumptions',exact:true}).click();assert.equal(await fi.getByTestId('fi-nominal').innerText(),nominal);assert.equal(await btn('Use recorded figures').count(),0);assert.equal(await fi.getByText('Advanced investment & cash flow scenarios',{exact:true}).count(),0);assert(await fi.evaluate(e=>e.scrollWidth<=e.clientWidth+2));assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);console.log('PASS V13 financial independence interface, live output, input guard, optional actual values, advanced scenario and ledger unchanged');await openPlanning();await page.getByRole('button',{name:/^Reports /}).click();await btn('Tax',page.getByRole('group',{name:'Report section'})).click();await text('Tax center');await page.getByLabel('Tax year',{exact:true}).waitFor();await page.getByLabel('Recorded owner',{exact:true}).selectOption('Sebastian');await page.getByLabel('Account',{exact:true}).selectOption('b');await btn('Compare document totals').click();await page.getByLabel('Document Interest ($)',{exact:true}).fill('20');await page.getByTestId('tax-difference-interest').waitFor();const actualDifference=await page.evaluate(()=>{const T=window.FolioLedgerTest,d=window.FolioVault.data,year=new Date().getFullYear(),r=T.axis140TaxScope(T.axis140TaxYear(d,year),'Sebastian','b');return T.axis140TaxComparison('20',r.earnings.interest);});assert.equal(await page.getByTestId('tax-difference-interest').innerText(),(actualDifference>0?'+':'')+new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(actualDifference));await btn('Clear document figures').click();assert.equal(await page.getByLabel('Document Interest ($)',{exact:true}).inputValue(),'');await btn('Hide document comparison').click();await shot('tax-center');assert(await page.locator('.axis140-tax').evaluate(e=>e.scrollWidth<=e.clientWidth+2));assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);console.log('PASS V14 tax center filters, document comparison and ledger unchanged');assert.equal(await page.getByRole('combobox',{name:'Household owner'}).count(),0);await nav('Accounts');await page.getByRole('combobox',{name:'Household owner'}).selectOption('Sebastian');
 await openPlanning();await page.getByRole('button',{name:/^Financial checklist & reconciliation /}).click();await text('Financial checklist');await page.locator('.axis49-check').first().waitFor({state:'attached'});
 await openMore();await page.getByRole('button',{name:/^Database health /}).click();await btn('Run complete validation').click();await btn('Download validation summary (CSV)').waitFor();await text('Validation center');
 await openMore();await page.getByRole('button',{name:/^Vault & backups /}).click();await text('Encrypted backup');await text('Recovery points');await text('Local revision');await text('Last backup verified');
 const downloadPromise=page.waitForEvent('download');await btn('Export encrypted backup').first().click();const download=await downloadPromise,file=await download.path();assert(file);
 await btn('Recovery',page.getByRole('group',{name:'Vault and backup tools'})).click();await text('Verify encrypted backup');await page.locator('input[name=verifyBackup]').setInputFiles(file);await page.locator('input[name=verifyPassword]').fill('wrong password');await btn('Verify without restoring').click();await page.getByText(/Could not verify backup/).waitFor();
 await page.locator('input[name=verifyPassword]').fill(password);await btn('Verify without restoring').click();await text('Backup decrypted and validated');assert(await page.getByText('Matches current ledger',{exact:true}).isVisible());assert(await page.getByText('Yes',{exact:true}).first().isVisible());
 assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);
 // Rehearse actual restoration only inside a disposable second browser context.
 const restoreContext=await browser.newContext({viewport});try{const restored=await restoreContext.newPage();restored.on('dialog',d=>d.accept());await restoreContext.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());await restored.goto(url);await restored.locator('#start27').selectOption('restore');await restored.locator('#pass').fill(password);await btn('Continue to recovery',restored).click();await restored.locator('.release-version').waitFor();await restored.locator('input[name=backup]').setInputFiles(file);await restored.locator('input[name=backupPassword]').fill(password);await btn('Restore backup',restored).click();await restored.getByText('Backup restored and saved.',{exact:true}).waitFor({timeout:20000});assert.equal(await restored.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);assert.equal(await restored.evaluate(()=>window.FolioVault.linked()),false);}finally{await restoreContext.close();}
 // Mock the quote provider; only synthetic market data enters this disposable vault.
 mockQuotes=true;
 await nav('Investments');await btn('Asset prices').click();
 await text('Market prices');const auto=page.getByRole('button',{name:'Save daily prices automatically'});if(await auto.getAttribute('aria-pressed')==='true'){await auto.click();await page.getByText('Stock key not configured.',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>window.FolioVault.marketPrefs().auto),false);}assert.equal(await auto.getAttribute('aria-pressed'),'false');await page.getByText('Set up stock quotes',{exact:true}).click();await page.locator('input[name=marketKey]').fill('synthetic-test-key');await btn('Save key').click();await text('Stock quotes connected');
 await nav('Investments');await btn('↻ Update prices').click();try{await page.getByText('Updated (4/5)',{exact:true}).waitFor({timeout:45000});}catch(e){console.log('Synthetic refresh status:',await page.locator('.axis34-price-count').innerText(),'Mock requests:',quoteRequests);await btn('Asset prices').click();const results=page.getByText('Refresh results',{exact:true});if(await results.count())await results.click();console.log('Synthetic provider diagnostics:',await page.getByText('Market prices',{exact:true}).locator('..').locator('..').locator('..').innerText());throw e;}assert.equal(await page.getByText('Market prices',{exact:true}).count(),0);assert.equal(await page.getByRole('button',{name:'Apply prices',exact:true}).count(),0);
 const priced=await page.evaluate(()=>window.FolioVault.data);assert.equal(priced.transactions.filter(t=>t.id.startsWith('daily-quote-v1:')).length,4);assert.deepEqual(priced.transactions.filter(t=>!t.id.startsWith('daily-quote-v1:')),JSON.parse(baseline).transactions);
 await btn('Asset prices').click();await page.getByText('Refresh results',{exact:true}).click();await text('Quote unavailable');await nav('Investments');await text('Updated (4/5)');

 // V16 synthetic historical import: key storage, explicit preview, discard, re-preview and save.
 await btn('Asset prices').click();await text('Historical prices');const historyFold=page.locator('details.collapse').filter({has:page.locator('summary').getByText('Historical prices',{exact:true})});assert.equal(await historyFold.count(),1);assert.equal(await historyFold.evaluate(e=>e.open),false);const savedFold=page.locator('details.collapse').filter({has:page.locator('summary').getByText('Latest saved prices',{exact:true})});assert.equal(await savedFold.count(),1);assert.equal(await savedFold.evaluate(e=>e.open),false);await savedFold.locator('summary').first().click();const priceList=page.getByRole('group',{name:'Latest saved prices list'});await priceList.waitFor({state:'visible'});assert.equal(await priceList.getByRole('button').count(),5);assert(await priceList.evaluate(e=>e.scrollWidth<=e.clientWidth+2));await savedFold.locator('summary').first().click();assert.equal(await priceList.isVisible(),false);assert(await historyFold.evaluate(e=>{const h=[...document.querySelectorAll('h2')].find(x=>x.textContent==='Coverage scope');return !!(h.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)}));await historyFold.locator('summary').first().click();assert.equal(historyRequests.length,0);await page.getByText('Set up Twelve Data',{exact:true}).click();await page.locator('input[name=historyKey]').fill('synthetic-history-key');await btn('Save Twelve Data key').click();await text('Twelve Data key connected');assert.equal(await page.evaluate(()=>window.FolioVault.marketPrefs().historyKey),'synthetic-history-key');assert.equal(await page.evaluate(()=>window.FolioVault.marketPrefs().key),'synthetic-test-key');
 await page.getByLabel('Historical asset',{exact:true}).selectOption('VTI');mockHistory=true;const historyBase=await page.evaluate(()=>JSON.stringify(window.FolioVault.data));await btn('Preview missing prices').click();await text('Review VTI · 1 new prices');assert.equal(await btn('Save 1 prices').isDisabled(),true);assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),historyBase);await btn('Discard preview').click();assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),historyBase);
 await btn('Preview missing prices').click();await text('Review VTI · 1 new prices');await page.getByRole('checkbox',{name:/recorded share quantities/}).check();await shot('historical-price-preview');await btn('Save 1 prices').click();await text('1 historical prices saved. Cash, quantities and trade records unchanged.');assert.equal(historyRequests.length,2);assert(historyRequests.every(x=>x.symbol==='VTI'&&x.adjust==='none'));assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.filter(t=>t.note.includes('Historical close')).length),1);assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data.transactions.filter(t=>!t.note.includes('Historical close')))),JSON.stringify(JSON.parse(historyBase).transactions));assert.equal(await page.evaluate(()=>window.FolioVault.marketPrefs().historyKey),'synthetic-history-key');mockHistory=false;console.log('PASS V16 historical preview, discard, split acknowledgement, encrypted key, save and unchanged recorded trades');

  await openMore();await page.getByRole('button',{name:/^Manage accounts /}).click();
  await page.getByText('Account order',{exact:true}).click();
  const order22=page.locator('.order22 select'),first22=await order22.first().getAttribute('aria-label');
  await order22.first().selectOption({label:'2'});assert.equal(await order22.nth(1).getAttribute('aria-label'),first22);
  await order22.first().evaluate(e=>e.scrollIntoView({block:'center'}));await shot('account-order');
  await btn('Save order').click();await text('Account order updated.');
  assert.equal(await order22.nth(1).getAttribute('aria-label'),first22);
 // Use a disposable classified budget fixture after all original vault assertions.
 await openStrategy();
 await btn('Allocation',page.getByRole('group',{name:'Strategy view'})).click();await btn('Allocation targets').click();
 await account26.selectOption('c');
 const weights66=page.getByRole('group',{name:'Actual versus target portfolio weights'});
 for(const [account,weight] of [['c','35'],['d','65']]){
  await account26.selectOption(account);
  await btn('+ Set target').click();
  const dialog=page.getByRole('dialog');
  const asset=dialog.getByLabel('Asset',{exact:true});
  await shot('target-open651');
  assert.deepEqual(errors,[]);
  await asset.waitFor();
  const listed=await asset.locator('option').allTextContents();
  if(account==='c'){
   assert.deepEqual(listed,['Select an asset','JEPI','SPHY','SPMO','VTI','VXUS','+ Enter another ticker']);
   await asset.selectOption('VTI');
   assert.equal(await dialog.locator('input[name=symbol]').count(),0);
   await shot('target651');
  }else{
   assert(!listed.includes('VTI')&&!listed.includes('VXUS'));
   await asset.selectOption({label:'+ Enter another ticker'});
   await dialog.locator('input[name=symbol]').fill('VTI');
  }
  await dialog.locator('input[name=weight]').fill(weight);
  await btn('Save',dialog).click();await dialog.waitFor({state:'hidden'});
 }
 const targets26=await page.evaluate(()=>window.FolioVault.data.targets.filter(x=>x.symbol==='VTI'));
 assert.equal(targets26.find(x=>x.account==='c').weight,35);assert.equal(targets26.find(x=>x.account==='d').weight,65);
 assert(targets26.some(x=>!x.account));
 await account26.selectOption('c');
 const vti66=weights66.locator('summary').filter({hasText:'VTI'});
 await vti66.waitFor();
 assert.match(await vti66.innerText(),/35\.0%/);
 assert(await weights66.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
 assert.equal(await btn('Remove VTI target').isVisible(),false);
 await weights66.evaluate(el=>el.scrollIntoView({block:'center'}));await shot('account-targets');
 await vti66.click();
 await btn('Remove VTI target').waitFor();
 await btn('Edit VTI target').click();
 const edit66=page.getByRole('dialog',{name:'allocation target'});
 assert.equal(await edit66.locator('input[name=weight]').inputValue(),'35');
 await btn('Cancel',edit66).click();
 await btn('Remove VTI target').click();
 const unset66=weights66.getByRole('button',{name:/^Set target for VTI,/});
 await unset66.click();
 assert.equal(await edit66.getByLabel('Asset',{exact:true}).inputValue(),'VTI');
 await btn('Cancel',edit66).click();
 assert.equal(await page.evaluate(()=>window.FolioVault.data.targets.find(t=>t.account==='d'&&t.symbol==='VTI').weight),65);
 console.log('PASS V66.1 compact allocation rows and account-specific edit, remove and add');
 await page.evaluate(async()=>{const s=window.FolioEmpty(),date=new Date().toLocaleDateString('sv-SE');s.accounts=[{id:'budget-cash',name:'Budget checking',type:'Checking',opening:1000,owner:'Sebastian'}];s.categories=[{name:'Home',kind:'expense',color:'#123456'},{name:'Travel',kind:'expense',color:'#123456'}];s.budgets=[{category:'Home',limit:200}];s.transactions=[{id:'budget-home',date,type:'expense',account:'budget-cash',amount:100,category:'Home',note:'Rent'},{id:'budget-travel',date,type:'expense',account:'budget-cash',amount:25,category:'Travel',note:'Trip'}];s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:{Income:{},Expense:{Home:['Rent'],Travel:['Trip']},'Other Movement':{}},category_hierarchy:{income:{},expense:{Home:['Rent'],Travel:['Trip']}},records:s.transactions.map((t,i)=>({transaction_id:t.id,category:t.category,subcategory:i?'Trip':'Rent',activity_type:'Expense',activity_category:t.category,activity_subcategory:i?'Trip':'Rent'}))};window.FolioLedgerTest.validate(s);await window.FolioVault.save(s);});
 await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();
 const before95=await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),editor140=performance.now();await btn('Add activity').click();const recentModal=page.getByRole('dialog',{name:'transaction'});await recentModal.locator('.axis100-amount').waitFor();console.log('V14 synthetic '+name+' activity editor '+(performance.now()-editor140).toFixed(1)+' ms');const amountFirst=recentModal.locator('input[name=amount]');assert.equal(await amountFirst.count(),1);assert(await recentModal.evaluate(el=>el.querySelector('[name=amount]').compareDocumentPosition(el.querySelector('[name=activity_category]'))&Node.DOCUMENT_POSITION_FOLLOWING));await checkFormFooter(recentModal);await amountFirst.fill('123.45');assert.deepEqual(await recentModal.getByRole('group',{name:'Activity type'}).getByRole('button').allTextContents(),['Expense','Income','Other']);await recentModal.getByRole('button',{name:'Expense',exact:true}).click();assert.equal(await recentModal.getByRole('button',{name:'Expense',exact:true}).getAttribute('aria-pressed'),'true');assert.match(await recentModal.locator('button[type=submit]').innerText(),/123\.45/);assert.equal(await amountFirst.inputValue(),'123.45');await amountFirst.fill('');for(const theme of ['light','dark','graphite','forest','ocean','sand','plum','teal']){await page.evaluate(t=>window.FolioAppearance.set(t),theme);assert.equal(await page.locator('html').getAttribute('data-theme'),theme);assert(await recentModal.evaluate(e=>e.scrollWidth<=e.clientWidth+2));assert(await recentModal.locator('.axis100-amount').evaluate(e=>e.scrollWidth<=e.clientWidth+2));}await page.evaluate(()=>{window.FolioAppearance.setSystemPalette('day','ocean');window.FolioAppearance.setSystemPalette('night','plum');window.FolioAppearance.set('system')});await page.emulateMedia({colorScheme:'light'});await page.locator('html[data-theme="ocean"]').waitFor({state:'attached'});assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).getPropertyValue('--accent').trim()),'#17678A');await page.emulateMedia({colorScheme:'dark'});await page.locator('html[data-theme="plum"]').waitFor({state:'attached'});assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).getPropertyValue('--accent').trim()),'#C9AAF3');await page.evaluate(()=>{window.FolioAppearance.setSystemPalette('day','light');window.FolioAppearance.setSystemPalette('night','dark')});await page.emulateMedia({colorScheme:'light'});await page.locator('html[data-theme="light"]').waitFor({state:'attached'});await shot('entry-default');console.log('PASS V10.1 segmented type, amount-linked Save, eight themes, system day/night and modal sizing');await recentModal.getByText('Repeat & favorites',{exact:true}).click();assert.equal(await recentModal.getByRole('group',{name:'Recent choices'}).getByRole('button').count(),2);await recentModal.getByRole('button',{name:/Home · Rent/}).click();assert.equal(await recentModal.locator('select[name=activity_category]').inputValue(),'Home');assert.equal(await recentModal.locator('select[name=activity_subcategory]').inputValue(),'Rent');assert.equal(await recentModal.locator('select[name=account]').inputValue(),'budget-cash');assert.equal(await recentModal.locator('input[name=amount]').inputValue(),'');assert.equal(await recentModal.locator('.axis101-field-row').count(),4);assert.equal(await recentModal.getByText('Additional details',{exact:true}).locator('..').getAttribute('open'),null);assert.equal(await recentModal.locator('input[name=note]').inputValue(),'');await recentModal.getByText('Favorites & templates',{exact:true}).click();await recentModal.getByRole('textbox',{name:'Template name'}).fill('Rent favorite');await recentModal.getByRole('button',{name:'Save current setup'}).click();await recentModal.getByRole('button',{name:/Rent favorite · Budget checking/}).waitFor();await recentModal.locator('.axis101-favorites').scrollIntoViewIfNeeded();await shot('favorites');await btn('Cancel',recentModal).click();await btn('Add activity').click();await recentModal.getByText('Repeat & favorites',{exact:true}).click();await recentModal.getByText('Favorites & templates · 1',{exact:true}).click();await recentModal.getByRole('button',{name:/Rent favorite · Budget checking/}).click();await recentModal.getByText('Favorites & templates · 1',{exact:true}).click();await recentModal.locator('input[name=amount]').fill('84.50');await recentModal.locator('input[name=note]').fill('Synthetic rent');await recentModal.locator('.axis100-amount').scrollIntoViewIfNeeded();assert.equal(await recentModal.locator('.modal-head .launch20').count(),1);await shot('entry-filled');await recentModal.locator('input[name=amount]').fill('');assert.equal(await recentModal.locator('select[name=activity_category]').inputValue(),'Home');assert.equal(await recentModal.locator('input[name=amount]').inputValue(),'');await btn('Cancel',recentModal).click();assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),before95);assert.equal(await page.evaluate(async()=>(await window.FolioVault.transactionTemplates()).length),1);console.log('PASS V9.5 recent activity shortcut preserves empty amount and description and ledger');
 await btn('Add activity').click();
 await recentModal.getByText('Quick entry',{exact:true}).click();
 assert.equal(await recentModal.getByText('Calculator',{exact:true}).count(),0);
 await recentModal.getByLabel('Describe an expense or income').fill('Yesterday $25 at Target using Budget checking');
 await btn('Fill draft',recentModal).click();
 assert.equal(await amountFirst.inputValue(),'25');
 assert.equal(await recentModal.locator('[name=note]').inputValue(),'Target');
 assert.equal(await recentModal.locator('select[name=account]').inputValue(),'budget-cash');
 await btn('Cancel',recentModal).click();
 assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),before95);
 console.log('PASS V74 quick entry and unchanged ledger');
 await openPlanning();await page.getByRole('button',{name:/^Budget /}).click();await text('Remaining budget');await text('Month-end estimates');await page.getByLabel('Monthly budget guide',{exact:true}).waitFor();await text('Month elapsed');await shot('budget-forecast');await page.getByText('Spending breakdown',{exact:true}).click();
 const chartStyle592=async choice=>{
  await openMore();
  const appearance=page.getByRole('button',{name:/^Appearance/});
  await appearance.click();
  const styles=page.getByRole('group',{name:'Chart style',exact:true});
  await btn(choice,styles).click();
  assert.equal(await btn(choice,styles).getAttribute('aria-pressed'),'true');
  await btn('Go back').click();await appearance.waitFor();await btn('Go back').click();
 };
 const budgetTree592=page.getByRole('group',{name:'Budget spending categories treemap'});
 await budgetTree592.waitFor();
 await btn('Select Travel',budgetTree592).click();
 assert.equal(await btn('Select Travel',budgetTree592).getAttribute('aria-pressed'),'true');
 await btn('Select Home',budgetTree592).click();
 assert.equal(await btn('Select Home',budgetTree592).getAttribute('aria-pressed'),'true');
 await budgetTree592.screenshot({path:path.join(shotDir,name+'-budgetTree592.png')});
 const categories=page.getByRole('region',{name:'Budget category carousel'}),track=categories.locator('.axis32-track');
 await track.scrollIntoViewIfNeeded();
 const fitted=async index=>assert.ok(await track.evaluate((t,i)=>{
  const r=t.getBoundingClientRect(),c=t.children[i].getBoundingClientRect(),panel=t.closest('.axis50-ring').getBoundingClientRect();
  return r.width>100&&r.left>=Math.max(0,panel.left)-1&&r.right<=Math.min(innerWidth,panel.right)+1&&Math.abs(c.left-r.left)<2&&Math.abs(c.width-r.width)<2
 },index),'Budget card must fit the ring panel and viewport');
 await fitted(0);await swipe22(track,-100);await fitted(1);await shot('budget-category');
 await btn('Previous budget category',categories).click();await fitted(0);
 await openPlanning();await page.getByRole('button',{name:/^Reports /}).click();await btn('Travel',reports25).click();
 await btn('Assign expenses to a trip').click();await btn('Select unassigned').waitFor();await page.getByText('View allocation',{exact:true}).click();const travel25=page.getByRole('group',{name:/^Travel allocation (pie chart|treemap)$/});
 const tile25=travel25.getByRole('button').first();await tile25.focus();await tile25.press('Enter');
 assert.equal(await tile25.getAttribute('aria-pressed'),'true');await shot('travel-allocation');

 await chartStyle592('Pie / donut');
 await page.getByRole('group',{name:'Travel allocation pie chart'}).waitFor();
 await nav('Activity');await btn('Calendar').click();await btn('Today').click();await page.locator('.dayentry181').first().waitFor();
 assert.equal(await page.locator('.dayentry181 .v931-day-header').count(),0);await page.locator('.dayentry181 .axis100-tx-icon').first().waitFor();await page.locator('.dayentry181 .v89-tx-amount.negative').first().waitFor();await page.locator('.dayentry181').filter({hasText:/Rent|Trip/}).getByRole('button',{name:/^Repeat /}).first().click();const copy=page.getByRole('dialog',{name:'transaction'});await copy.getByText('Repeat activity',{exact:true}).waitFor();await copy.getByText('Check before saving',{exact:true}).waitFor();await shot('repeat-activity');await btn('Cancel',copy).click();assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),before95);await openPlanning();await page.getByRole('button',{name:/^Budget /}).click();if(!await page.locator('.axis50-ring').isVisible())await page.getByText('Spending breakdown',{exact:true}).click();const budgetRing=page.locator('.axis50-ring'),homeSegment=budgetRing.getByRole('button',{name:'Select Home',exact:true}),travelSegment=budgetRing.getByRole('button',{name:'Select Travel',exact:true}),budgetCarousel=budgetRing.getByRole('region',{name:'Budget category carousel'});await budgetCarousel.waitFor();await budgetRing.getByRole('group',{name:'Budget spending categories pie chart'}).waitFor();assert.equal(await homeSegment.getAttribute('aria-pressed'),'true');assert.equal(await budgetRing.locator('[data-pie-center-label]').getAttribute('data-pie-center-label'),'Home');await budgetCarousel.getByRole('article',{name:'Home budget summary'}).getByRole('button',{name:'Edit monthly limit'}).waitFor();await budgetRing.screenshot({path:path.join(shotDir,name+'-budgetPie592.png')});await budgetCarousel.getByRole('button',{name:'Next budget category'}).click();assert.equal(await travelSegment.getAttribute('aria-pressed'),'true');assert.equal(await budgetRing.locator('[data-pie-center-label]').getAttribute('data-pie-center-label'),'Travel');await homeSegment.scrollIntoViewIfNeeded();const point=await homeSegment.evaluate(el=>{const p=el.ownerSVGElement.createSVGPoint();p.x=207;p.y=120;const q=p.matrixTransform(el.ownerSVGElement.getScreenCTM());return {x:q.x,y:q.y};});if(name==='webkit-mobile')await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);assert.equal(await homeSegment.getAttribute('aria-pressed'),'true');await budgetCarousel.getByRole('button',{name:'Show total spending'}).click();assert.equal(await homeSegment.getAttribute('aria-pressed'),'false');assert.equal(await budgetRing.locator('[data-pie-center-label]').getAttribute('data-pie-center-label'),'TOTAL');await btn('Quarter',page.getByRole('group',{name:'Budget period'})).click();await page.getByText(/Quarterly budget ·/).first().waitFor();await btn('YTD',page.getByRole('group',{name:'Budget period'})).click();await budgetCarousel.getByRole('article',{name:'Home budget summary'}).getByRole('button',{name:'Edit monthly limit'}).waitFor();
 await openMore();await page.getByRole('button',{name:/^Categories & rules /}).click();await page.getByRole('button',{name:'Delete category Home'}).waitFor({state:'visible'});await openPlanning();await page.getByRole('button',{name:/^Financial checklist & reconciliation /}).click();await btn('Reconcile',page.getByRole('group',{name:'Reconciliation tools'})).click();await text('Statement reconciliation');await text('Match statement transactions');assert.equal(await page.getByRole('group',{name:'Reconciliation tools'}).getByRole('button',{name:'Statements',exact:true}).count(),0);
 // Two tabs share IndexedDB: stale saves cannot replace a newer encrypted ledger.
  const second=await context.newPage();try{await second.goto(url);await second.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await second.locator('#pass').isVisible()){await second.locator('#pass').fill(password);await btn('Unlock',second).click();}await second.locator('.release-version').waitFor();
  const before=await page.evaluate(()=>window.FolioVault.recoveryInfo());await page.evaluate(async()=>{const s=JSON.parse(JSON.stringify(window.FolioVault.data));s.transactions[0].note='Protection test current revision';await window.FolioVault.save(s,{forceRecovery:true,requireUnlinked:true});});const after=await page.evaluate(()=>window.FolioVault.recoveryInfo());assert.notEqual(after.points[0].id,before.points[0]?.id);
  const rejected=await second.evaluate(async()=>{const s=JSON.parse(JSON.stringify(window.FolioVault.data));s.transactions[0].note='Stale tab overwrite';try{await window.FolioVault.save(s);return '';}catch(e){return e.message;}});assert.match(rejected,/Local vault changed in another tab/);
  await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions[0].note),'Protection test current revision');
  }finally{await second.close();}
  // Exercise the real App.save path with a disposable ledger; audit snapshots persist in the encrypted vault.
  const change=await page.evaluate(async()=>{const base=window.FolioVault.data,t=base.transactions[0],app=Object.create(window.FolioApp.prototype);app.state={data:base};app.setState=p=>Object.assign(app.state,p);const next={...base,transactions:base.transactions.map(x=>x.id===t.id?{...x,note:'Audit browser edit'}:x)};await app.save(next);const log=window.FolioVault.data.activityAudit;return {id:t.id,before:log.at(-1).before.transaction.note,after:log.at(-1).after.transaction.note};});assert.equal(change.before,'Protection test current revision');assert.equal(change.after,'Audit browser edit');await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();assert.equal(await page.evaluate(()=>window.FolioVault.data.activityAudit.at(-1).after.transaction.note),'Audit browser edit');await openMore();await page.getByRole('button',{name:/^Database health /i}).click();await btn('History',page.getByRole('group',{name:'Database health tools'})).click();await text('Activity change history');await page.getByText(/UTC · edited · Audit browser edit/).waitFor();console.log('PASS encrypted activity history and audit screen after reload');

  // V8.7: exercise the standard transfer form in a disposable classified vault.
  await page.evaluate(async()=>{const s=window.FolioEmpty(),H={Income:{Employment:['Salary'],Investments:['Lending']},Expense:{Home:['Rent']},'Other Movement':{'Internal Transfer':['Between Accounts'],Investments:['Buy','Sell']}};s.accounts=[{id:'p',name:'Coinbase',type:'Crypto',opening:1000,owner:'Sebastian'},{id:'cash',name:'Coinbase Cash',type:'Checking',opening:200,owner:'Sebastian'},{id:'saving',name:'OnePay Savings',type:'HYSA',opening:0,owner:'Sebastian'}];s.transactions=[{id:'seed-vault',date:'2025-02-01',type:'buy',account:'p',amount:500,category:'Investment purchases',note:'Seed vault',symbol:'SIRLOINUSDC',units:500,price:1,fee:0}];s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:H.Income,expense:H.Expense},v7_0_reorganization:{},records:[]};window.FolioLedgerTest.validate(s);await window.FolioVault.save(s);});
  await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();
  // Synthetic pixels exercise the local worker and the actual review form.
  const original20=await page.evaluate(()=>window.FolioVault.data.transactions.length);
  await btn('Add activity').click();await btn('Import screenshot, PDF or CSV').click();
  const scan=page.getByRole('dialog',{name:'Import screenshot, PDF or CSV'});
  const account34=scan.getByLabel('Activity account',{exact:true});
  assert.deepEqual(await account34.locator('option').evaluateAll(items=>items.filter(x=>x.textContent.includes('Coinbase')).map(x=>x.value)),['cash']);
  const components34=scan.getByLabel('Show brokerage components for transfers');
  await components34.check();
  assert.equal(await account34.locator('option[value="p"]').count(),1);
  await components34.uncheck();
  await account34.selectOption('cash');
  const image20=await fixture20(page);
  await scan.getByLabel('Choose screenshots').setInputFiles([{name:'bank.png',mimeType:'image/png',buffer:image20}]);
  const cards=scan.locator('.row20');
  await cards.nth(3).waitFor({timeout:45000});
  assert.equal(await cards.count(),4);
  assert(await scan.evaluate(e=>e.scrollWidth<=e.clientWidth+2));
  await shot('screenshot-review');
  const originals=await cards.locator('.head20 b').allTextContents();
  await btn('Remove row 2',scan).click();
  assert.equal(await cards.count(),3);
  await btn('Clear selection',scan).click();
  await scan.getByLabel('Include row 1').check();
  await scan.getByLabel('Include row 3').check();
  await btn('Remove selected (2)',scan).click();
  assert.deepEqual(await cards.locator('.head20 b').allTextContents(),[originals[2]]);
  await shot('remove-drafts');
  await btn('Undo (2)',scan).click();await btn('Undo (1)',scan).click();
  assert.deepEqual(await cards.locator('.head20 b').allTextContents(),originals);
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),original20);
  console.log('PASS single and bulk draft removal, repeated undo and unchanged saved activity');
  await btn('Select ready rows',scan).click();
  for(let i=0;i<4;i++){
   // Classified rows move into the collapsed ready group. Follow the original row number.
   const input='[aria-label="Include row '+(i+1)+'"]';
   const row=cards.filter({has:page.locator(input)});
   const ready=scan.locator('details.ready80:not([open])').filter({has:page.locator(input)});
   if(await ready.count())await ready.locator('summary').first().click();
   await row.locator(input).check();
   if(await ready.count())await ready.locator('summary').first().click();
   await row.getByText('Edit & classify',{exact:true}).click();
   assert.equal(await row.getByLabel('Date',{exact:true}).inputValue(),'2025-01-12');
   if(i===3)await row.getByLabel('To account').selectOption('saving');
   else await row.getByLabel('Category',{exact:true}).selectOption(i===2?'Employment':'Home');
   assert.equal(await row.locator(input).isChecked(),true);
  }
  await btn('Review selected (4)',scan).click();
  await scan.getByText('Review before saving').waitFor();
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),original20);
  await btn('Confirm import (4)',scan).click();await scan.waitFor({state:'hidden',timeout:8000});
  assert.deepEqual(await page.evaluate(()=>window.FolioVault.data.transactions.slice(-4).map(t=>[t.type,t.amount])),[['expense',42.75],['expense',6.25],['income',825],['transfer',100]]);
  // Two near amounts from one file and a canceled row require separate review.
  await btn('Add activity').click();await btn('Import screenshot, PDF or CSV').click();
  await account34.selectOption('saving');
  await scan.getByLabel('Choose PDF or CSV').setInputFiles({
   name:'batch.csv',mimeType:'text/csv',
   buffer:Buffer.from('Date,Description,Amount,Status\n01/01/25,Harbor shop,-81,Posted\n01/08/25,Harbor shop,-82,Posted\n01/09/25,Other,-61,Canceled')
  });
  await cards.nth(2).waitFor();
  assert.match(await cards.nth(1).innerText(),/see row 1/);
  assert.match(await cards.nth(2).innerText(),/Check posting status/);
  await btn('Select ready rows',scan).click();
  for(const n of [1,2,3])assert.equal(await scan.getByLabel('Include row '+n,{exact:true}).isChecked(),n===1);
  await btn('Close activity import',scan).click();
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),original20+4);
  // Different account, description and posting date from the screenshot above.
  for(const file of [
   {name:'bank.csv',mimeType:'text/csv',buffer:Buffer.from('Date,Description,Amount\n01/19/2025,Grocery Shop,-42.75')},
   {name:'bank.pdf',mimeType:'application/pdf',buffer:pdfFixture28()}]){
   await btn('Add activity').click();await btn('Import screenshot, PDF or CSV').click();
   await scan.getByLabel('Activity account').selectOption('saving');
   await scan.getByLabel('Choose PDF or CSV').setInputFiles(file);
   try{await btn('Review matches (1)',scan).waitFor({timeout:15000})}catch(e){console.log('File review',file.name,await scan.innerText());throw e}
   await btn('Review matches (1)',scan).click();
   assert.equal(await cards.count(),1);
   assert.match(await cards.first().innerText(),/Coinbase Cash.*2025-01-12.*Corner Market.*different account.*7d apart/);
   const include=scan.getByLabel('Include row 1');
   assert.equal(await include.isChecked(),false);
   await shot('match-'+file.name.slice(-3));
   await include.check();await btn('Review selected (1)',scan).click();
   await scan.getByRole('alert').filter({hasText:'Review the possible duplicate'}).waitFor();
   await cards.first().getByText('Edit & classify',{exact:true}).click();
   await cards.first().getByLabel('Category',{exact:true}).selectOption('Home');
   await include.check();
   await scan.getByLabel('Include as a separate transaction').check();
   await btn('Review selected (1)',scan).click();
   await scan.getByText('Review before saving').waitFor();
   assert.match(await scan.innerText(),/Corner Market/);
   await btn('Close activity import',scan).click();
   assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),original20+4);
  }
  console.log('PASS local PDF and CSV, cross-account seven-day review, duplicate protection and cancellation');
  await page.evaluate(async()=>{const app=Object.create(window.FolioApp.prototype);app.state={data:window.FolioVault.data};app.setState=p=>Object.assign(app.state,p);app.notify=()=>{};await app.undoExchange()});
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),original20);
  await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();
  console.log('PASS local screenshot OCR, transfer, review, import and undo');
  await btn('Add activity').click();const lt=page.getByRole('dialog',{name:'transaction'});assert.deepEqual(await lt.locator('select[name=account] option').evaluateAll(rows=>rows.filter(o=>['p','cash'].includes(o.value)).map(o=>[o.value,o.textContent])),[['cash','Coinbase']]);await lt.getByRole('button',{name:'Other',exact:true}).click();assert.equal(await lt.getByRole('button',{name:'Other',exact:true}).getAttribute('aria-pressed'),'true');await lt.locator('select[name=activity_category]').selectOption('Internal Transfer');await lt.locator('select[name=activity_subcategory]').selectOption('Between Accounts');await lt.locator('select[name=account]').selectOption('view:coinbase-lending:p');await lt.locator('select[name=to]').selectOption('cash');await lt.locator('input[name=amount]').fill('100');await lt.locator('input[name=note]').fill('Lending withdrawal test');await btn('Save',lt).click();await lt.waitFor({state:'hidden'});const lb=await page.evaluate(()=>window.FolioLedgerTest.ledger(window.FolioVault.data).cash);assert.equal(lb.p,500);assert.equal(lb.cash,300);assert.equal(await page.evaluate(()=>window.FolioLedgerTest.ledger(window.FolioVault.data).holdings.find(h=>h.symbol==='SIRLOINUSDC').shares),400);console.log('PASS standard lending transfer routes cash to selected account');await openPlanning();
 await page.getByRole('button',{name:/^Financial health /}).click();await text('Redeemable lending (recorded)');await text('Available after lending withdrawal');const lendingDetails=page.locator('details').filter({has:page.getByText('Lending account details',{exact:true})});await lendingDetails.locator('summary').click();await lendingDetails.getByText('$400.00',{exact:true}).waitFor();await openPlanning();await page.getByRole('button',{name:/^Cash flow /}).click();await text('Redeemable lending outside cash forecast');console.log('PASS V9.2 lending liquidity visible separately from forecast cash');

  await btn('Add earnings').click();
  const earn183=page.getByRole('dialog',{name:'Register earnings'});
  await btn('Lending',earn183).click();
  assert.equal(await earn183.locator('select[name=destination]').count(),0);
  assert.equal(await earn183.locator('select[name=source] option:checked').innerText(),'Coinbase');
  assert.deepEqual(await earn183.getByRole('group',{name:'Receiving method'}).getByRole('button').allTextContents(),['Receive as cash','Reinvest in lending','Receive as asset']);
  assert.equal(await earn183.locator('[name=rewardSource],[name=purchaseDate],[name=target],[name=product]').count(),0);
  assert.deepEqual(await earn183.locator('[name=source] option').allTextContents(),['Choose account…','Coinbase']);
  await btn('Receive as asset',earn183).click();
  await earn183.getByText('No recorded market assets in this account on this date.').waitFor();
  assert(await earn183.locator('button[type=submit]').isDisabled());
  await btn('Reinvest in lending',earn183).click();
  assert.equal(await earn183.locator('[name=targetAsset]').count(),0);
  assert.equal(await btn('Reinvest in lending',earn183).getAttribute('aria-pressed'),'true');
  await shot('lending-methods');
  assert.equal(await earn183.locator('input[name=buyUnits]').count(),0);
  assert(await earn183.evaluate(el=>el.querySelector('.axis101-save').getBoundingClientRect().top>=el.querySelector('input[name=date]').getBoundingClientRect().bottom));
  await earn183.locator('input[name=amount]').fill('2.50');
  await earn183.getByRole('button',{name:/Save earnings/}).click();await earn183.waitFor({state:'hidden',timeout:7000});
  assert.deepEqual(await page.evaluate(()=>{const s=window.FolioVault.data,T=window.FolioLedgerTest,rows=s.transactions.filter(t=>t.linkedEventId),l=T.ledger(s),before=T.ledger({...s,transactions:s.transactions.filter(t=>!t.linkedEventId)});return [rows.length,rows.filter(t=>t.type==='income').length,l.cash.cash-before.cash.cash,l.balances.p-before.balances.p]}),[3,1,0,2.5]);
  await nav('Investments');await btn('Holdings',page.getByRole('group',{name:'Investment section'})).click();
  const view33=page.locator('.parts41');
  await btn('Cash',view33).click();await text('Brokerage cash');await shot('cash41');
  await btn('Market investments',view33).click();assert.equal(await page.getByLabel('USDC Lending summary',{exact:true}).count(),0);
  await btn('Lending',view33).click();await text('Earnings YTD · est.');await view33.scrollIntoViewIfNeeded();await shot('yield33');
  await btn('All holdings',view33).click();await page.getByText('Combined growth · YTD',{exact:true}).click();await text('Market gain after fees');
  const cards33=page.getByRole('region',{name:'Portfolio asset summary carousel'});
  await cards33.scrollIntoViewIfNeeded();await shot('all33');
  await btn('Next asset',cards33).click();await cards33.getByLabel('USDC Lending summary',{exact:true}).waitFor();
  await btn('Previous asset',cards33).click();await cards33.getByLabel('Cash summary',{exact:true}).waitFor();
  await btn('Market investments',view33).click();
  await nav('Dashboard');assert.equal(await page.getByText('Earnings breakdown',{exact:true}).count(),0);
  await nav('Accounts');await page.getByRole('searchbox',{name:'Find account'}).fill('Coinbase Lending');await page.getByRole('button',{name:/Coinbase/}).first().click();
  const top295=page.locator('[aria-label="Combined investment balance"]');
  await top295.waitFor();await shot('coinbase');
  assert.equal(await top295.locator('.account-value').count(),1);
  assert.equal(await top295.getByText('USDC Lending',{exact:true}).count(),0);
  const deck295=page.getByRole('region',{name:'Coinbase breakdown'});
  await deck295.scrollIntoViewIfNeeded();await shot('coinbase-lending');
  const arrow295=deck295.getByRole('button',{name:'Next component'});
  await arrow295.click();await text('2 / 3 · Crypto');
  await arrow295.click();await text('3 / 3 · Cash');
  await deck295.getByText('Cash reconciliation',{exact:true}).click();await btn('Merge Coinbase cash').click();await text('Merged into Coinbase');await arrow295.click();await text('1 / 3 · USDC Lending');
  await btn('Withdraw').click();await lt.waitFor();
  assert.equal(await lt.locator('select[name=account]').inputValue(),'view:coinbase-lending:p');
  assert.equal(await lt.locator('select[name=to]').inputValue(),'cash');
  await btn('Close dialog',lt).click();
  await btn('Lend').click();await lt.waitFor();
  assert.equal(await lt.locator('select[name=account]').inputValue(),'cash');
  assert.equal(await lt.locator('select[name=to]').inputValue(),'view:coinbase-lending:p');
  await btn('Close dialog',lt).click();
  await btn('Lending & earnings').click();
  await page.getByRole('img',{name:/Estimated cumulative earnings/}).waitFor();
  assert.equal(await page.getByText('Estimated lifetime earnings',{exact:true}).isVisible(),false);
  await page.getByText('Earnings breakdown',{exact:true}).first().click();await page.getByText('Estimated lifetime earnings',{exact:true}).first().waitFor();
  await page.getByLabel('Select detail account',{exact:true}).selectOption('saving');
  await text('Interest earned');await nav('Activity');
  await openMore();await page.getByText('Manage activity',{exact:true}).click();
  const manage=page.getByRole('dialog',{name:'Manage activity'});
  await manage.locator('input[type=search]').fill('USDC lending reward');
  await manage.getByRole('checkbox').first().check();
  await manage.locator('input[type=search]').fill('Lending withdrawal test');
  await manage.getByRole('checkbox').first().check();
  await btn('Selected only',manage).click();
  assert.equal(await manage.getByRole('checkbox',{checked:true}).count(),2);
  await manage.locator('input[type=date]').fill('2025-03-05');
  await btn('Review changes',manage).click();await manage.waitFor({state:'hidden',timeout:7000});
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.filter(t=>t.date==='2025-03-05').length),5);
  await page.getByText('Manage activity',{exact:true}).click();
  await manage.locator('input[type=search]').fill('USDC lending reward');
  await manage.getByRole('checkbox').first().check();
  await manage.getByLabel('Action',{exact:true}).selectOption('delete');
  await btn('Review changes',manage).click();await manage.waitFor({state:'hidden',timeout:7000});
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.some(t=>t.linkedEventId)),false);
  console.log('PASS linked lending reinvestment and atomic batch delete');
  // Confirm editing a parent schedule does not move it into the settlement subaccount.
  await page.evaluate(async()=>{
   const s=window.FolioLedgerTest.household40(window.FolioEmpty(),{person:'Alex',mode:'individual'});
   s.accounts=[{id:'p',name:'Coinbase',type:'Crypto',owner:'Alex',opening:200},
    {id:'cash',name:'Coinbase Cash',type:'Checking',owner:'Alex',opening:100}];
   s.cashFlowSchedules=[{id:'bill',name:'Harbor invoice',account:'p',amount:61,kind:'expense',
    start:new Date().toLocaleDateString('sv-SE'),frequency:'once',paused:false}];
   window.FolioLedgerTest.validate(s);
   await window.FolioVault.save(s);
  });
  await page.reload();
  await page.locator('.release-version, #pass').first().waitFor({state:'visible'});
  if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click()}
  await page.locator('.release-version').waitFor();
  await openPlanning();await page.getByRole('button',{name:/^Cash flow /}).click();
  await text('Cash flow forecast');
  const cashFilter48=page.locator('label.field').filter({has:page.getByText('Cash account',{exact:true})}).locator('select');
  await cashFilter48.selectOption('cash');
  assert.equal(await cashFilter48.inputValue(),'cash');
  await btn('Calendar',page.getByRole('group',{name:'Cash flow view'})).click();
  const calendar48=page.locator('.axis83-calendar-card').filter({hasText:'Financial calendar'});
  const estimates74=calendar48.getByRole('checkbox',{name:/Show estimates/});
  await estimates74.uncheck();
  assert.equal(await estimates74.isChecked(),false);
  await estimates74.check();
  await btn('Edit schedule',calendar48).click();
  const form48=page.locator('form').filter({has:btn('Save schedule')});
  assert.equal(await form48.locator('select[name=account]').inputValue(),'p');
  await form48.locator('input[name=name]').fill('Updated invoice');
  await btn('Save schedule',form48).click();
  await form48.waitFor({state:'hidden'});
  await btn('Recurring',page.getByRole('group',{name:'Cash flow view'})).click();
  await page.getByText('Manage schedules · 1',{exact:true}).click();
  await page.locator('[data-action=schedules32]').getByText('Updated invoice',{exact:true}).waitFor();
  assert.deepEqual(await page.evaluate(()=>window.FolioVault.data.cashFlowSchedules.map(x=>[x.id,x.account])),[['bill','p']]);
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),0);
  console.log('PASS V48 Coinbase calendar, management and original posting ID on edit');
  // V12: disposable classified cash vault, actual reviewed import, split, claim and payment confirmation.
  await page.evaluate(async()=>{const s=window.FolioEmpty(),H={Income:{Employment:['Salary']},Expense:{Home:['Rent','Utilities'],Subscriptions:['Streaming']},'Other Movement':{Reimbursements:['Home'],'Internal Transfer':['Between Accounts']}};const d=new Date(),today=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');s.accounts=[{id:'cash',name:'Test checking',type:'Checking',opening:1000,owner:'Sebastian'}];s.classificationMetadata={schema:'folio-category-metadata-v1',activity_hierarchy:H,category_hierarchy:{income:H.Income,expense:H.Expense},records:[]};s.cashFlowSchedules=[{id:'test-payment',name:'Synthetic planned payment',kind:'expense',account:'cash',amount:43.25,frequency:'once',start:today,paused:false}];await window.FolioVault.save(s);});
  await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();
  await openPlanning();await page.getByRole('button',{name:/^Financial checklist & reconciliation /}).click();await btn('Reconcile',page.getByRole('group',{name:'Reconciliation tools'})).click();await text('Match statement transactions');const today12=await page.evaluate(()=>window.FolioVault.data.cashFlowSchedules[0].start);await page.getByLabel('Or paste CSV',{exact:true}).fill('date,description,amount\n'+today12+',Synthetic scheduled,-43.25\n'+today12+',Synthetic split,-78.90');await btn('Find matches').click();const importFold=page.locator('details').filter({has:page.getByText('Import unmatched statement rows · 2',{exact:true})});await importFold.locator('summary').click();for(const i of [1,2]){await importFold.getByRole('checkbox').nth(i-1).check();await importFold.locator('select[name=row'+i+'_category]').selectOption('Home');await importFold.locator('select[name=row'+i+'_subcategory]').selectOption('Rent');}await shot('statement-import');const save140=performance.now();await btn('Review & import 2 rows').click();await text('2 statement activities imported. Undo available.');console.log('V14 synthetic '+name+' two-row import through encrypted save '+(performance.now()-save140).toFixed(1)+' ms');assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),2);assert.equal(await page.evaluate(()=>window.FolioLedgerTest.ledger(window.FolioVault.data).cash.cash),877.85);
  // Selecting a file starts review. No second import or balance verification.
  await page.getByLabel('Select CSV',{exact:true}).setInputFiles({
   name:'review.csv',mimeType:'text/csv',buffer:Buffer.from('date,description,amount\n'+today12+',Synthetic scheduled,-43.25\n'+today12+',Synthetic split,-78.90\n'+today12+',Synthetic scheduled,-9.12')
  });
  await text('Same date, description and amount · 2');
  await text('No AXIS entry found · 1');
  const suggestions21=page.locator('details').filter({has:page.getByText('Import unmatched statement rows · 1',{exact:true})});
  await suggestions21.locator('summary').click();
  await suggestions21.getByRole('checkbox').check();
  assert.equal(await suggestions21.locator('select[name=row3_category]').inputValue(),'Home');
  assert.equal(await suggestions21.locator('select[name=row3_subcategory]').inputValue(),'Rent');
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),2);
  await shot('statement-review');
  await nav('Activity');await btn('List',page.getByRole('group',{name:'Activity view'})).click();await page.getByRole('button',{name:/Synthetic split/}).first().click();await btn('Split expense').click();await text('Portion 1');await btn('+ Add portion').click();await page.getByLabel('Portion 2 amount ($)',{exact:true}).fill('20');await page.locator('select[name=part1_subcategory]').selectOption('Utilities');await shot('expense-split');await btn('Save split').click();await text('Expense split. Undo available.');assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.length),4);assert.equal(await page.evaluate(()=>window.FolioLedgerTest.ledger(window.FolioVault.data).cash.cash),877.85);assert.equal(await page.evaluate(()=>window.FolioLedgerTest.axis15StatementLedger(window.FolioVault.data,'cash').find(x=>x.name.includes('split purchase')).amount),-78.9);
  await openPlanning();await page.getByRole('button',{name:/^Financial checklist & reconciliation /}).click();await btn('Suggestions',page.getByRole('group',{name:'Reconciliation tools'})).click();await text('Expected reimbursements');await page.getByText('Set expected reimbursement',{exact:true}).click();await page.getByLabel('Find expense',{exact:true}).fill('Synthetic scheduled');const expectedId=await page.evaluate(()=>window.FolioVault.data.transactions.find(t=>t.note==='Synthetic scheduled').id);await page.locator('select[name=expense]').selectOption(expectedId);await page.getByLabel('Expected amount ($)',{exact:true}).fill('20');await btn('Save expected amount').click();await text('Expected reimbursement updated. Undo available.');assert(await page.evaluate(()=>window.FolioVault.data.classificationMetadata.records.some(r=>r.reimbursable==='Expected USD: 20.00')));await shot('expected-reimbursements');
  await btn('Checklist',page.getByRole('group',{name:'Reconciliation tools'})).click();await text('Scheduled movement review');await page.getByText('Possible matches',{exact:true}).click();await btn('Review reserve').waitFor();
  await btn('Confirm match').click();await btn('Unconfirm').waitFor();assert.equal(await page.evaluate(async()=>(await window.FolioVault.paymentReviews()).length),1);await btn('Unconfirm').click();await btn('Confirm match').waitFor();assert.equal(await page.evaluate(async()=>(await window.FolioVault.paymentReviews()).length),0);await btn('Alerts',page.getByRole('group',{name:'Reconciliation tools'})).click();await text('Subscription price history');assert.equal(await page.evaluate(()=>window.FolioLedgerTest.ledger(window.FolioVault.data).cash.cash),877.85);console.log('PASS V12 reviewed statement import, multi-part split, expected claim and encrypted payment confirmation');
  // Synthetic V54 entries. Never post to any external service.
  const reload54=async()=>{
   await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});
   if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click()}
   await page.locator('.release-version').waitFor();
  };
  await page.evaluate(async()=>{
   const T=window.FolioLedgerTest,d=new Date();d.setDate(d.getDate()-2);
   const date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
   let s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
   s.accounts=[{id:'bank',name:'Everyday',owner:'Alex',type:'Checking',opening:1000},{id:'save',name:'Rainy day',owner:'Alex',type:'Savings',opening:0}];
   for(const [id,type,note,category,sub,amount] of [['p1','expense','Station cafe','Home','Rent',8],['p2','expense','Station cafe','Home','Rent',8],
    ['inc','income','Payroll demo','Employment','Salary',260],['move','transfer','Save for later','Internal Transfer','Between Accounts',30]]){
    const t={id,type,account:'bank',date,amount,category,note,...(type==='transfer'?{to:'save',destinationDate:date}:{})};
    s=T.v90Record({...s,transactions:[...s.transactions,t]},t,{type:type==='income'?'Income':type==='expense'?'Expense':'Other Movement',category,subcategory:sub},null);
   }
   T.validate(s);await window.FolioVault.save(s);
  });
  await reload54();
  const tx54=async()=>page.evaluate(()=>window.FolioVault.data.transactions);
  const original54=await tx54(),dialog54=page.getByRole('dialog'),field54=name=>dialog54.locator('[name="'+name+'"]');
  const add54=async type=>{await btn('Add activity').click();await btn(type,dialog54).click()};
  const pick54=async(type,title)=>{
   await add54(type);await dialog54.getByText('Repeat & favorites',{exact:true}).click();await dialog54.getByText('Repeat previous activity',{exact:true}).click();
   await dialog54.getByLabel('Find previous activity').fill(title);
   await dialog54.getByRole('button',{name:new RegExp(title)}).first().click();
  };
  await pick54('Income','Payroll demo');
  await text('Repeat activity');
  assert.equal(+await field54('amount').inputValue(),260);
  assert.notEqual(await field54('date').inputValue(),original54[2].date);
  await field54('amount').fill('275.50');await btn('Save',dialog54).click();await dialog54.waitFor({state:'hidden'});
  const pay54=(await tx54()).at(-1);assert.equal(pay54.type,'income');assert.equal(pay54.amount,275.50);
  assert.notEqual(pay54.id,'inc');
  await pick54('Other','Save for later');await text('Repeat activity');
  assert.equal(await field54('account').inputValue(),'bank');assert.equal(await field54('to').inputValue(),'save');
  assert.equal(await field54('destinationDate').inputValue(),'');await shot('repeat-transfer54');
  await btn('Save',dialog54).click();await dialog54.waitFor({state:'hidden'});
  const move54=(await tx54()).at(-1);assert.equal(move54.type,'transfer');assert.equal(move54.to,'save');assert.equal(move54.amount,30);
  await add54('Other');await btn('Loan payment',dialog54).click();
  await btn('OnePay Credit Builder payment',dialog54).click();await field54('bank').selectOption('bank');
  await field54('amount').fill('1');await shot('credit-builder54');
  await btn('Save',dialog54).click();await dialog54.waitFor({state:'hidden'});
  const saving54=(await tx54()).at(-1);
  assert.equal(saving54.type,'transfer');assert.equal(saving54.account,'bank');assert.equal(saving54.amount,1);
  assert(await page.evaluate(id=>window.FolioVault.data.accounts.some(a=>a.id===id&&a.cashEligible===false&&a.opening===0),saving54.to));
  await pick54('Other','OnePay Credit Builder payment');
  assert.equal(await field54('loan').inputValue(),saving54.to);await btn('Cancel',dialog54).click();
  await add54('Other');await btn('Loan payment',dialog54).click();
  await field54('bank').selectOption('bank');await field54('loan').selectOption('__opening');
  await field54('counterparty').fill('Example lender');await field54('opening').fill('100');await field54('amount').fill('25');
  await btn('Save',dialog54).click();await dialog54.waitFor({state:'hidden'});
  const loan54=(await tx54()).at(-1);
  assert.equal(loan54.category,'Loan repayment made');
  assert.equal(await page.evaluate(id=>window.FolioLedgerTest.ledger(window.FolioVault.data).balances[id],loan54.to),-75);
  await pick54('Other','Example lender');
  assert.equal(await field54('loan').inputValue(),loan54.to);assert.equal(await field54('bank').inputValue(),'bank');
  await btn('Cancel',dialog54).click();
  const before54=await tx54();assert.deepEqual(before54.slice(0,4),original54);assert.equal(before54.length,8);
  await openPlanning();await page.getByRole('button',{name:/^Financial health /}).click();
  await page.getByText('Possible duplicates · 1 to review',{exact:true}).click();
  await page.locator('.review54 summary').first().click();
  await page.locator('.review54 .v6-row').first().click();
  await text('Transaction details');await btn('Close dialog',dialog54).click();
  await btn('Mark all as legitimate').scrollIntoViewIfNeeded();await shot('duplicates54');
  await btn('Mark all as legitimate').click();await text('Possible duplicates · 0 to review');
  assert.deepEqual(await tx54(),before54);await reload54();
  await openPlanning();await page.getByRole('button',{name:/^Financial checklist & reconciliation /}).click();
  await btn('Suggestions',page.getByRole('group',{name:'Reconciliation tools'})).click();
  await text('No same-day duplicate candidates.');
  await page.getByText('Marked legitimate (1)',{exact:true}).click();
  await page.locator('.review54 summary').first().click();await btn('Reopen review').click();
  await text('1 group to review');assert.deepEqual(await tx54(),before54);
  console.log('PASS V54 repeating income and transfers, restricted savings, opening loan, persisted and reversible duplicate decisions');
  // Older statement imports may have a principal debit on just one restricted account.
  await page.evaluate(async()=>{
   const T=window.FolioLedgerTest,d=new Date(),date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
   let s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
   s.accounts=[{id:'daily',name:'Daily',owner:'Alex',type:'Checking',opening:50},{id:'held',name:'Test-Credit-Builder',owner:'Alex',type:'Savings',opening:11}];
   const rows=[
    [{id:'legacy',date,type:'expense',account:'held',category:'Debt principal repayment',amount:1,note:'Example principal payment'},'Loans','Repayment Made'],
    [{id:'other',date,type:'transfer',account:'daily',to:'held',category:'Internal transfers',amount:4,note:'Bank contribution'},'Internal Transfer','Between Accounts']
   ];
   for(const [t,category,subcategory] of rows)s=T.v90Record({...s,transactions:[...s.transactions,t]},t,{type:'Other Movement',category,subcategory},null);
   await window.FolioVault.save(T.validate(s));
  });
  await reload54();
  const before541=await tx54();
  await nav('Activity');await btn('Calendar').click();await btn('Today').click();
  const old541=page.locator('.dayentry181').filter({hasText:'Repayment Made'});
  const repeat541=old541.getByRole('button',{name:/^Repeat /});
  await repeat541.waitFor();
  assert.equal(await page.getByRole('button',{name:/^Repeat /}).count(),2);
  assert.equal(await btn('Repeat…').count(),0);
  assert(await page.locator('.dayentry181').evaluateAll(nodes=>nodes.every(el=>{
   const [a,b]=el.querySelectorAll('button');
   return b&&a.getBoundingClientRect().right<=b.getBoundingClientRect().left+1&&b.getBoundingClientRect().right<=innerWidth;
  })));
  await repeat541.scrollIntoViewIfNeeded();await shot('calendar541');
  await repeat541.click();await text('Payment from the existing balance');
  assert.equal(await field54('loan').inputValue(),'held');assert.equal(await field54('bank').count(),0);
  assert.equal(+await field54('amount').inputValue(),1);
  assert.equal(await field54('note').inputValue(),'Example principal payment');
  await shot('balance541');
  await btn('Paid from my bank instead',dialog54).click();
  assert.equal(await field54('operation').inputValue(),'builder');
  assert.equal(await field54('bank').inputValue(),'');assert.equal(await field54('loan').inputValue(),'held');
  await btn('Cancel',dialog54).click();
  await add54('Other');await btn('Credit Builder',dialog54).click();
  await btn('Pay from Credit Builder balance',dialog54).click();
  assert.equal(await field54('loan').inputValue(),'held');await btn('Cancel',dialog54).click();
  await pick54('Other','Example principal payment');
  assert.equal(await field54('operation').inputValue(),'balancePayment');await btn('Cancel',dialog54).click();
  assert.deepEqual(await tx54(),before541);
  await old541.locator('.v83-tx').click();await btn('Repeat as new activity',dialog54).click();
  await field54('amount').fill('2');await btn('Save',dialog54).click();await dialog54.waitFor({state:'hidden'});
  await reload54();
  const saved541=await tx54();
  assert.equal(saved541.length,3);assert.deepEqual(saved541.slice(0,2),before541);
  assert.equal(saved541[2].amount,2);assert.notEqual(saved541[2].id,'legacy');assert(!saved541[2].to);
  assert.deepEqual(await page.evaluate(()=>{
   const T=window.FolioLedgerTest,s=window.FolioVault.data,t=s.transactions.at(-1),l=T.ledger(s);
   return [s.accounts.length,l.balances.daily,l.balances.held,T.v90Activity(s,t).subcategory,T.breakdown(s,s.transactions).expense];
  }),[2,46,12,'Repayment Made',0]);
  console.log('PASS V54.1 compact calendar, legacy debit, bank switch, new entry, search, detail, cancel and persisted principal');
  await page.evaluate(async()=>{
   const T=window.FolioLedgerTest,d=new Date();d.setDate(d.getDate()-2);
   const date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
   let s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
   s.accounts=['bank','broker','another'].map((id,i)=>({id,name:['Day to day','Investing','Retirement'][i],owner:'Alex',type:i?'Brokerage':'Checking',opening:500}));
   for(const [account,symbol] of [['broker','ALFA'],['another','BETA']]){
    const t={id:'seed'+account,type:'buy',date,account,symbol,amount:20,price:10,units:2,fee:0,note:'Seed position',category:'Investment purchases'};
    s=T.v90Record({...s,transactions:[...s.transactions,t]},t,{type:'Other Movement',category:'Investments',subcategory:'Buy'},null);
   }
   await window.FolioVault.save(T.validate(s));
  });
  await reload54();
  const begin55=async()=>{
   await add54('Other');await btn('Buy',dialog54).click();
   await field54('account').selectOption('broker');
  };
  await begin55();
  assert.deepEqual(await field54('symbol').locator('option').evaluateAll(options=>options.map(o=>o.value)),['','ALFA','BETA',':new']);
  await field54('symbol').selectOption('ALFA');
  await field54('account').selectOption('another');assert.equal(await field54('symbol').inputValue(),'');
  await field54('account').selectOption('broker');
  await field54('symbol').selectOption('ALFA');
  await field54('funding_account').selectOption('bank');
  await field54('totalPaid').fill('100.00');await field54('units').fill('0.38769');await field54('fee').fill('0.37');
  const preview55=dialog54.locator('.preview55');
  assert.match(await preview55.innerText(),/\$100\.00/);
  assert.match(await preview55.innerText(),/\$99\.63/);
  await btn('Price per share',dialog54).click();
  assert.equal(Number(await field54('price').inputValue()),99.63/.38769);
  await btn('Total paid',dialog54).click();
  assert.equal(Number(await field54('totalPaid').inputValue()),100);
  await field54('note').fill('Fractional purchase');
  await dialog54.locator('.purchase55').scrollIntoViewIfNeeded();await shot('purchase55');
  assert(await dialog54.locator('.purchase55').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await btn('Save',dialog54).click();await dialog54.waitFor({state:'hidden'});
  await reload54();
  const ledger55=()=>page.evaluate(()=>{
   const T=window.FolioLedgerTest,s=window.FolioVault.data,l=T.ledger(s);
   return [l.cash.bank,l.cash.broker,l.holdings.find(x=>x.account==='broker'&&x.symbol==='ALFA').basis,T.breakdown(s,s.transactions).expense];
  });
  assert.deepEqual(await ledger55(),[400,480,120,0]);
  const funded55=await tx54(),trade55=funded55.find(t=>t.note==='Fractional purchase');
  assert.equal(funded55.length,4);
  assert.deepEqual([trade55.symbol,trade55.units,trade55.price,trade55.fee,trade55.amount],['ALFA',.38769,99.63/.38769,.37,99.63]);
  assert.equal(funded55.find(t=>t.type==='transfer').amount,100);
  await pick54('Other','Fractional purchase');
  assert.equal(await field54('symbol').inputValue(),'ALFA');assert.equal(await field54('funding_account').inputValue(),'');
  assert.equal(+await field54('price').inputValue(),trade55.price);
  assert.match(await preview55.innerText(),/\$100\.00/);await btn('Cancel',dialog54).click();
  assert.deepEqual(await tx54(),funded55);
  await begin55();
  await field54('symbol').selectOption(':new');await field54('newSymbol').fill('demo.x');
  await btn('Price per share',dialog54).click();
  await field54('price').fill('19.9876543');await field54('units').fill('2.5');await field54('fee').fill('0.03');
  await field54('note').fill('New asset purchase');
  assert.match(await preview55.innerText(),/\$50\.00/);
  await dialog54.locator('.purchase55').scrollIntoViewIfNeeded();await shot('new-asset55');
  await btn('Save',dialog54).click();await dialog54.waitFor({state:'hidden'});
  const latest55=(await tx54()).at(-1);
  assert.deepEqual([latest55.symbol,latest55.price,latest55.amount],['DEMO.X',19.9876543,49.97]);
  assert.deepEqual(await ledger55(),[400,430,120,0]);
  await nav('Activity');await btn('Calendar').click();await btn('Today').click();
  await page.locator('.dayentry181 .v83-tx').filter({hasText:'New asset purchase'}).click();
  await btn('Edit',dialog54).click();
  assert.equal(await field54('symbol').inputValue(),'DEMO.X');
  await btn('Total paid',dialog54).click();assert.equal(+await field54('totalPaid').inputValue(),50);
  await field54('totalPaid').fill('50.23');await btn('Save',dialog54).click();await dialog54.waitFor({state:'hidden'});
  assert.deepEqual(await ledger55(),[400,429.77,120,0]);
  const after55=await tx54();
  assert.equal(after55.length,5);assert.equal(after55.at(-1).id,latest55.id);
  assert.equal(after55.at(-1).amount,50.2);
  console.log('PASS V55 asset picker, fractional shares, cash and fee reconciliation, price entry, repeat, edit and reload');
  // V56 changes remain inside this synthetic, encrypted browser context.
  await page.evaluate(async()=>{
   const T=window.FolioLedgerTest,v=window.FolioVault;
   let s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
   s.accounts=[{id:'main56',name:'Daily',owner:'Alex',type:'Checking',opening:900}];
   const t={id:'tx56',account:'main56',date:'2025-12-01',amount:23,type:'expense',category:'Food',note:'Example meal'};
   s=T.v90Record({...s,transactions:[t]},t,{type:'Expense',category:'Food',subcategory:'Dining'},null);
   s.budgets=[{category:'Home',limit:600},{category:'Food',limit:200}];
   await v.save(s);
   await v.changeTransactionTemplates({kind:'save',name:'Meal 56',template:{account:'main56',type:'Expense',category:'Food',subcategory:'Dining',note:'Eat'}});
   await v.changeActivityViews({kind:'save',name:'Meals 56',filters:{activityQuick:'expense',activityCategory:'Food',activitySubcategory:'Dining'}});
  });
  await reload54();
  const categories56=async()=>{await openMore();await page.getByRole('button',{name:/^Categories & rules /}).click();await text('Activity categories');};
  const state56=()=>page.evaluate(async()=>{
   const v=window.FolioVault,s=v.data,row=s.classificationMetadata.records[0];
   const tpl=(await v.transactionTemplates()).find(t=>t.name==='Meal 56');
   const view=(await v.activityViews()).find(t=>t.name==='Meals 56').filters;
   return [row.activity_category,row.activity_subcategory,tpl.category,tpl.subcategory,view.activityCategory,view.activitySubcategory,s.activityAudit?.length||0];
  });
  const check56=async(c,u,n=1)=>assert.deepEqual(await state56(),[c,u,c,u,c,u,n]);
  const edit56=page.locator('.edit56'),name56=edit56.locator('[name=name]'),parent56=edit56.locator('[name=parent]');
  const child56=async(c,u)=>{
   const box=page.locator('.category56').filter({has:btn('Edit category '+c)});
   const child=btn('Edit subcategory '+c+' / '+u,box);
   if(!await child.isVisible())await box.locator('summary').first().click();
   await child.click();
  };
  const review56=async()=>{await btn('Review changes',edit56).click();await edit56.locator('.path56').waitFor()};
  const save56=async(confirm='Save changes')=>{await btn(confirm,edit56).click();await edit56.waitFor({state:'hidden'});};
  await categories56();await check56('Food','Dining',0);
  await btn('Edit category Food').click();await name56.fill('home');
  await btn('Review changes',edit56).click();await edit56.getByRole('alert').waitFor();
  await name56.fill('Meals');await review56();await btn('Cancel',edit56).click();await check56('Food','Dining',0);
  await btn('Edit category Food').click();await name56.fill('Meals');await review56();await save56();
  await check56('Meals','Dining');
  await child56('Meals','Dining');await name56.fill('Eating out');await parent56.selectOption('Home');
  await name56.blur();await shot('move56');await review56();await save56();await check56('Home','Eating out');
  await btn('Undo structural change').click();
  await wait49(()=>window.FolioVault.data.transactions[0].category==='Meals');
  await check56('Meals','Dining');
  await child56('Meals','Dining');await name56.fill('Restaurants');await parent56.selectOption('');
  await edit56.locator('[name=first]').fill('Dinner');await review56();await save56();await check56('Restaurants','Dinner');
  await btn('Edit category Restaurants').click();await name56.fill('Eating out');await parent56.selectOption('Home');
  await review56();await shot('review56');
  assert(await edit56.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.match(await edit56.innerText(),/Dinner/);
  await save56('Move and save');await reload54();await check56('Home','Eating out');
  await categories56();await btn('Edit category Home').click();await parent56.selectOption('Meals');
  await review56();assert.match(await edit56.innerText(),/Rent, Utilities, Household, Eating out/);
  await btn('Combine and save',edit56).waitFor();await btn('Cancel',edit56).click();await check56('Home','Eating out');
  assert.deepEqual(await page.evaluate(()=>{
   const s=window.FolioVault.data,r=s.activityAudit[0];
   return [r.before.classification.activity_category,r.after.classification.activity_category,s.transactions[0].amount,s.classificationMetadata.records[0].local_classification_history||null];
  }),['Restaurants','Home',23,null]);
  await btn('Income').click();await btn('Edit category Employment').waitFor();
  assert.equal(await btn('Edit category Investments').count(),0);
  await btn('Other Movement').click();assert.equal(await btn('Edit category Loans').count(),0);
  console.log('PASS V56 category promotion, demotion, rename, move, cancel, undo, local preferences and last edit after reload');
  // Simulate a device upgraded with the previous dividend switch off.
  await page.evaluate(()=>localStorage.setItem('folio-v111-includeDividends','false'));
  await page.evaluate(async()=>{
   const T=window.FolioLedgerTest,ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString('sv-SE')};
   let s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
   s.accounts=[{id:'b',name:'Broker',owner:'Alex',type:'Brokerage',opening:100}];
   const t={id:'1',date:ago(18),type:'buy',account:'b',symbol:'DEMO',amount:100,units:1,fee:0,price:100,category:'Investment purchases',note:''};
   s=T.v90Record({...s,transactions:[t]},t,{type:'Other Movement',category:'Investments',subcategory:'Buy'},null);
   s=T.earnings412(s,{kind:'dividend',source:'b',sourceAsset:'DEMO',date:ago(1),receive:'cash',amount:30},'earn').next;
   s.transactions.push({...t,id:'q',date:ago(4),category:'Price',type:'price',price:72.67,amount:0,units:0});
   T.validate(s);await window.FolioVault.save(s);
  });
  await reload54();
  const rows57=()=>page.evaluate(()=>JSON.stringify(window.FolioVault.data.transactions)),before57=await rows57();
  await openMore();await page.getByRole('button',{name:/^Appearance/}).click();
  await text('Growth display period');
  assert.equal(await page.getByText('Include dividends in gain/loss',{exact:true}).count(),0);
  const compare58=async(panel,expected=['+$2.67','-$27.33'])=>{
   assert.deepEqual(await panel.locator('.gain-row58 strong').allTextContents(),expected);
   assert.equal(await panel.locator('.chart svg path[stroke]:not([stroke-dasharray])').count(),1);
   assert.equal(await panel.locator('.chart svg path[stroke-dasharray]').count(),1);
   assert.equal(await panel.locator('.chart svg circle').count(),2);
   assert.deepEqual(await panel.locator('.chart svg g text').allTextContents(),['−$30','−$20','−$10','$0','$10']);
   assert.match(await panel.getByRole('slider').getAttribute('aria-valuetext'),/With dividends .*Without dividends/);
   assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+2&&Array.from(el.querySelectorAll('svg circle')).every(c=>{
    const y=Number(c.getAttribute('cy'));return y>=12&&y<=166;
   })));
  };
  const range58=async(panel,label,days)=>{
   await btn(label,panel).click();
   assert.equal(await btn(label,panel).getAttribute('aria-pressed'),'true');
   assert.equal(await panel.getByRole('slider').getAttribute('max'),String(days));
   await compare58(panel);
  };
  const inspect58=async panel=>{
   const slider=panel.getByRole('slider',{name:'Inspect chart date'});
   await slider.press('ArrowLeft');await compare58(panel);
   assert.match(await panel.locator('.gain-date58').innerText(),/\$30\.00 in dividends/);
   await slider.press('ArrowLeft');await compare58(panel,['-$27.33','-$27.33']);
   assert.match(await panel.locator('.gain-date58').innerText(),/\$0\.00 in dividends/);
   const heights=await panel.locator('.chart circle').evaluateAll(cs=>cs.map(c=>c.getAttribute('cy')));
   assert.equal(heights[0],heights[1]);
   await slider.press('End');
   for(const [mode,v] of [['Unrealized','-$27.33'],['Realized','$0.00']]){
    await btn(mode,panel).click();
    assert.equal(await panel.locator('.chart-readout b').innerText(),v);
    assert.equal(await panel.locator('.chart svg path[stroke-dasharray]').count(),0);
   }
   await btn('Total',panel).click();await compare58(panel);
  };
  await nav('Investments');await btn('Holdings',page.getByRole('group',{name:'Investment section'})).click();
  await btn('Performance',tabs41).click();
  await btn('30D',p41).click();
  const returns65=page.locator('.invest41 .hero181');
  const measure65=returns65.getByLabel('Measure',{exact:true});
  await measure65.selectOption('net');
  await btn('$',returns65).click();
  assert.deepEqual(await returns65.locator('.gain-row58 strong').allTextContents(),['+$2.67','-$27.33']);
  await returns65.getByLabel('Asset',{exact:true}).selectOption('DEMO');
  assert.deepEqual(await returns65.locator('.gain-row58 strong').allTextContents(),['+$2.67','-$27.33']);
  await btn('%',returns65).click();
  assert.match(await returns65.locator('.gain-row58 strong').first().innerText(),/%/);
  await btn('$',returns65).click();
  await measure65.selectOption('market');
  assert.equal(await returns65.locator('.gain-row58').count(),0);
  assert.equal(await returns65.locator('.chart-readout b').innerText(),'-$27.33');
  await measure65.selectOption('net');
  await page.evaluate(()=>window.scrollTo(0,0));await shot('performance65');
  await filters35.click();await btn('Custom',growth26).click();
  const dates65=returns65.locator('.dates65');
  const yesterday65=await page.evaluate(()=>{const d=new Date();d.setDate(d.getDate()-1);return d.toLocaleDateString('sv-SE')});
  await dates65.getByLabel('From',{exact:true}).fill(yesterday65);
  await dates65.getByLabel('To',{exact:true}).fill(yesterday65);
  await btn('Apply dates',returns65).click();
  assert.equal(await returns65.locator('input.chart-scrubber').getAttribute('max'),'1');
  await btn('Income',tabs41).click();await text('Dates · Custom');
  await btn('30D',p41).click();
  await openStrategy();await btn('Risk',page.getByRole('group',{name:'Strategy view'})).click();await btn('Drawdown & volatility').click();
  await text('Maximum drawdown');await text('Monthly volatility');
  await nav('Investments');await btn('Holdings',tabs41).click();
  console.log('PASS V65 unified periods, optional asset filtering, net and trading curves, dollar and percentage views, risk tools');
  await btn('Details ›',page.getByRole('article',{name:'DEMO summary'})).click();
  const panel57=page.locator('.v81-history-panel');
  await btn('Gain / loss',panel57).click();await btn('Total',panel57).click();
  await compare58(panel57);await range58(panel57,'7D',7);await inspect58(panel57);
  await panel57.screenshot({path:path.join(shotDir,name+'-asset58.png')});
  await btn('Unrealized',panel57).click();assert((await panel57.getByRole('status').innerText()).includes('+$2.67'));
  await nav('Investments');await btn('Overview',page.getByRole('group',{name:'Investment section'})).click();
  assert.equal(await page.locator('.table41').count(),0,'Single-account overview omits the duplicate table');
  await btn('Compare periods').click();
  await btn('Open Broker',page.locator('.table41')).click();
  await btn('Gain / loss',page.getByRole('group',{name:'Chart type'})).click();
  await page.locator('summary').filter({hasText:'Trading history'}).click();
  const account58=page.locator('.account-gain-history');
  await account58.waitFor();
  for(const [label,days] of [['All',19],['90D',90],['1Y',365],['30D',30],['7D',7]])await range58(account58,label,days);
  await inspect58(account58);
  await account58.screenshot({path:path.join(shotDir,name+'-account58.png')});
  if(name==='webkit-mobile'){
   await page.setViewportSize({width:375,height:812});
   await compare58(account58);
   await account58.screenshot({path:path.join(shotDir,'portrait-account58.png')});
   await page.setViewportSize({width:812,height:375});
   await compare58(account58);
   await page.setViewportSize(viewport);
  }
  assert.equal(await rows57(),before57);
  console.log('PASS V58 account and asset dividend comparison, ranges, dates, components and unchanged vault');
  const original651=await page.evaluate(async()=>{
   const T=window.FolioLedgerTest,original=window.FolioVault.data;
   const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString('sv-SE')};
   let s=T.household40(window.FolioEmpty(),{mode:'individual',person:'Alex'});
   s.accounts=[{id:'b',name:'Coinbase',owner:'Alex',type:'Crypto',opening:100}];
   const t={id:'1',date:ago(18),type:'buy',account:'b',symbol:'DEMO',amount:100,units:1,fee:0,price:100,category:'Investment purchases',note:''};
   s=T.v90Record({...s,transactions:[t]},t,{type:'Other Movement',category:'Investments',subcategory:'Buy'},null);
   s=T.earnings412(s,{kind:'staking',source:'b',sourceAsset:'DEMO',date:ago(7),receive:'reinvest',buyUnits:.05,amount:5},'earn').next;
   const interest={id:'reward',type:'income',date:ago(2),note:'Reward Income',category:'Investments',account:'b',amount:3,earningsSourceAccount:'b',earningsKind:'interest',earningsSourceAsset:'USDC',earningsAttribution:'explicit'};
   s=T.v90Record({...s,transactions:[...s.transactions,interest]},interest,{type:'Income',category:'Investments',subcategory:'Interest'},null);
   s.transactions.push({...t,id:'q',date:ago(0),category:'Price',type:'price',price:97,amount:0,units:0});
   for(const [days,price] of [[9,20],[4,21]])s.transactions.push({...t,id:'ref'+days,symbol:'REF',date:ago(days),category:'Price',type:'price',price,amount:0,units:0});
   T.validate(s);await window.FolioVault.save(s);return original;
  });
  await reload54();await nav('Investments');await btn('Performance',tabs41).click();
  await btn('30D',p41).click();await measure65.selectOption('net');await btn('$',returns65).click();
  const crypto651=returns65.getByLabel('Asset',{exact:true});
  await crypto651.waitFor();
  assert.deepEqual(await crypto651.locator('option').allTextContents(),['Entire portfolio','DEMO']);
  await crypto651.selectOption('DEMO');
  assert.deepEqual(await returns65.locator('.gain-row58 strong').allTextContents(),['+$1.85','-$3.15']);
  assert.match(await returns65.getByRole('slider').getAttribute('aria-valuetext'),/With staking .*Without staking/);
  await page.evaluate(()=>window.scrollTo(0,0));await shot('staking651');
  const ref652=returns65.getByLabel('Compare with',{exact:true});
  await ref652.selectOption('REF');
  const match652=returns65.getByRole('region',{name:'Benchmark comparison'});
  assert.match(await match652.innerText(),/Shared dates/);
  assert.match(await match652.innerText(),/5\.00%/);
  await match652.locator('.chart-scrubber').waitFor();
  await match652.evaluate(el=>el.scrollIntoView({block:'center'}));await shot('compare652');
  assert(await match652.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
  await btn('%',returns65).click();
  assert.match(await match652.innerText(),/Shared dates/);
  await ref652.selectOption('');
  assert.equal(await match652.count(),0);
  console.log('PASS V65.2 shared dates and benchmark chart in both display modes');
  await page.evaluate(s=>window.FolioVault.save(s),original651);
  console.log('PASS V65.1 staking comparison, interest-only currency filtering and account target picker');
  // Exercise the third Activity tab with all three types and an exact custom interval.
  await page.evaluate(async()=>{
   const T=window.FolioLedgerTest;
   let s=window.FolioVault.data;
   s={...s,accounts:[...s.accounts,{id:'daily59',name:'Everyday',owner:'Alex',type:'Checking',opening:1000}]};
   for(const [id,date,category,subcategory,amount] of [
    ['rent59','2025-01-31','Home','Rent',120],['bill59','2025-02-01','Home','Utilities',50],['meal59','2025-02-02','Food','Dining',30]
   ]){
    const t={id,date,category,amount,type:'expense',account:'daily59',note:'Example '+subcategory};
    s=T.v90Record({...s,transactions:[...s.transactions,t]},t,{type:'Expense',category,subcategory},null);
   }
   T.validate(s);await window.FolioVault.save(s);
  });
  await reload54();
  const before59=await rows57(),views59=page.getByRole('group',{name:'Activity view'});
  const chart59=page.locator('.activity59'),total59=async value=>{
   assert.equal(await chart59.locator('[data-chart-total]').getAttribute('data-chart-total'),String(value));
   assert(await chart59.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
  };
  const row59=name=>chart59.locator('.row59').filter({hasText:name});
  await nav('Activity');await btn('Charts',views59).click();
  await btn('All',chart59).click();await total59(330);
  assert.equal(await chart59.getByRole('group',{name:'Activity chart style'}).count(),0);
  assert.equal(await chart59.getByRole('button',{name:/^(Treemap|Pie|Pie \/ donut)$/}).count(),0);
  await chart59.getByRole('group',{name:'Activity type pie chart'}).waitFor();
  await chartStyle592('Treemap');await total59(330);
  await chart59.getByRole('group',{name:'Activity type treemap'}).waitFor();
  assert.equal(await chart59.locator('.row59').count(),3);
  await chart59.screenshot({path:path.join(shotDir,name+'-type59.png')});
  const type59=chart59.getByRole('combobox',{name:'Chart type'}),category59=chart59.getByRole('combobox',{name:'Chart category'});
  await btn('Category',chart59).click();await total59(330);
  assert.equal(await type59.inputValue(),'');assert.equal(await category59.count(),0);
  await type59.selectOption({label:'Income'});await total59(30);
  await type59.selectOption({label:'All'});await total59(330);
  await type59.selectOption({label:'Expense'});await total59(200);
  await btn('Subcategory',chart59).click();assert.equal(await type59.inputValue(),'Expense');
  assert.deepEqual(await category59.locator('option').allTextContents(),['All','Food','Home']);
  await category59.selectOption({label:'Food'});await total59(30);
  await type59.selectOption({label:'Other Movement'});await total59(100);
  assert.equal(await category59.inputValue(),'');
  await type59.selectOption({label:'All'});await total59(330);
  await category59.selectOption({label:'Home'});await total59(170);
  await chart59.screenshot({path:path.join(shotDir,name+'-scope59.png')});
  await category59.selectOption({label:'All'});await total59(330);
  await btn('Type',chart59).click();assert.equal(await type59.count(),0);
  await row59('Expense').click();await total59(330);await btn('View categories',chart59).click();await total59(200);
  assert.equal(await type59.inputValue(),'Expense');
  await chartStyle592('Pie / donut');await total59(200);
  assert.equal(await type59.inputValue(),'Expense');
  await chart59.getByRole('group',{name:'Activity category pie chart'}).waitFor();
  await row59('Home').click();await btn('View subcategories',chart59).click();await total59(170);
  assert.equal(await type59.inputValue(),'Expense');assert.equal(await category59.inputValue(),'Home');
  await row59('Rent').click();await chart59.getByText('View records (1)',{exact:true}).click();
  await chart59.getByRole('button',{name:/Example Rent/}).waitFor();
  await chart59.screenshot({path:path.join(shotDir,name+'-detail59.png')});
  await category59.selectOption({label:'All'});await total59(200);
  assert.equal(await chart59.locator('.picked59').count(),0);
  await type59.selectOption({label:'All'});await total59(330);
  console.log('PASS V59.1 type and category selectors, All options, chart totals and drill-down');
  await btn('Type',chart59).click();await btn('Custom',chart59).click();
  await chart59.getByLabel('From',{exact:true}).fill('2025-02-01');
  await chart59.getByLabel('To',{exact:true}).fill('2025-02-02');
  await total59(80);
  await chart59.screenshot({path:path.join(shotDir,name+'-custom59.png')});
  await btn('Week',chart59).click();await total59(200);
  await btn('Previous activity week',chart59).click();await total59(0);
  await btn('Next activity week',chart59).click();await total59(200);
  await btn('Year',chart59).click();await total59(200);
  await btn('Month',chart59).click();await total59(120);
  await btn('Next activity month',chart59).click();await total59(80);
  await btn('List',views59).click();await text('2 records');
  await btn('Charts',views59).click();await total59(80);
  await nav('Accounts');await nav('Activity');await chart59.waitFor();
  await btn('All',chart59).click();
  await chart59.getByRole('group',{name:'Activity type pie chart'}).waitFor();
  await chartStyle592('Treemap');await chart59.getByRole('group',{name:'Activity type treemap'}).waitFor();
  console.log('PASS V59.2 shared Appearance chart setting, history restoration, Budget, Travel and Activity');
  assert.equal(await rows57(),before59);
  console.log('PASS V59 Activity charts, group paths, records, range controls, layout, memory and unchanged ledger');
  // Exercise the real startup tick and encrypted checkpoint using a disposable fund.
  const reload66=async()=>{
   await page.reload();
   await page.locator('.release-version, #pass').first().waitFor({state:'visible'});
   if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}
   await page.locator('.release-version').waitFor();
  };
  const requests66=[];
  await page.route('https://finnhub.io/api/v1/quote?*',route=>{
   requests66.push('primary');
   return route.fulfill({status:403,headers:{'access-control-allow-origin':'*'},body:'{}'});
  });
  await page.route('https://api.twelvedata.com/time_series?*',route=>{
   const params=new URL(route.request().url()).searchParams;
   requests66.push(params.get('symbol'));
   const end=new Date(params.get('end_date')+'T00:00:00Z');
   while([0,6].includes(end.getUTCDay()))end.setUTCDate(end.getUTCDate()-1);
   return route.fulfill({status:200,headers:{'access-control-allow-origin':'*'},json:{
    meta:{symbol:params.get('symbol'),interval:'1day',currency:'USD'},
    values:[{datetime:end.toISOString().slice(0,10),close:'54.25'},{datetime:params.get('start_date'),close:'52.50'}]}});
  });
  await page.evaluate(async()=>{
   const v=window.FolioVault,s=window.FolioEmpty();
   s.accounts=[{id:'fund66',name:'Example',owner:'Sebastian',type:'Brokerage',opening:500}];
   const date=window.AxisHistorical.shift(new Date().toISOString().slice(0,10),-28);
   s.transactions=[{id:'t66',account:'fund66',date,type:'buy',symbol:'FUNDX',units:1,price:50,fee:0,amount:50,category:'Investment',note:''}];
   window.FolioLedgerTest.validate(s);
   await v.save(s);await v.saveMarketPrefs({key:'mock-primary',historyKey:'mock-secondary',auto:true,lastAttempt:0,fill66:{}});
  });
  await reload66();
  // Wait on the visible receipt without evaluating a string under the app's CSP.
  await nav('Investments');await btn('Asset prices').click();
  await page.locator('.fill66').getByText('Daily fill · 2 prices added',{exact:true}).waitFor({timeout:15000});
  assert(await page.evaluate(()=>window.FolioVault.marketPrefs().fill66.complete));
  assert.deepEqual(requests66,['primary','FUNDX','FUNDX']);
  await page.getByText('Refresh results',{exact:true}).click();
  await page.locator('.quote66').getByText(/Saved · Twelve Data/).waitFor();
  await shot('automatic-prices66');
  await reload66();
  assert.equal(await page.evaluate(()=>window.FolioVault.marketPrefs().fill66.count),2);
  assert.equal(await page.evaluate(()=>window.FolioVault.data.transactions.filter(t=>t.type==='price').length),3);
  await page.evaluate(()=>new Promise(resolve=>setTimeout(resolve,2500)));
  assert.equal(requests66.length,3);
  console.log('PASS V66.2 automatic Twelve Data fallback, history fill and encrypted progress after reload');
  if(name==='chromium-desktop'){const offline=await browser.newContext({viewport,serviceWorkers:'allow'});try{const p=await offline.newPage();await p.goto(url);await p.locator('#pass').fill(password);await btn('Create vault',p).click();await p.locator('.release-version').waitFor();await p.evaluate(async()=>{await window.FolioVault.save(window.FolioDemo());await navigator.serviceWorker.ready;});const offlineCount=await p.evaluate(()=>window.FolioVault.data.transactions.length);assert(offlineCount>0);await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await offline.setOffline(true);await p.reload();await p.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await p.locator('#pass').isVisible()){await p.locator('#pass').fill(password);await btn('Unlock',p).click();}await p.locator('.release-version').waitFor();assert.equal(await p.evaluate(()=>window.FolioVault.linked()),false);assert.equal(await p.evaluate(()=>window.FolioVault.data.transactions.length),offlineCount);console.log('PASS Chromium offline encrypted vault reload');}finally{await offline.close();}}
  assert.deepEqual(errors,[]);console.log('PASS '+name+': actual browser vault creation, navigation, chart SVG, validation, encrypted backup, wrong-password rejection and ledger immutability');
 }finally{await context.close();await browser.close();}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await smoke(chromium,'chromium-desktop',{width:1280,height:900});await smoke(webkit,'webkit-mobile',{width:390,height:844});}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

async function fixture20(page){
 return Buffer.from(await page.evaluate(()=>{
 const el=document.createElement('canvas');el.width=840;el.height=560;
 const g=el.getContext('2d');g.fillStyle='white';g.fillRect(0,0,840,560);g.fillStyle='black';g.font='32px Arial';
 g.fillText('Transactions',32,52);
 g.fillText('Jan 12, 2025',32,125);
 for(const [i,[name,value]] of [['Corner Market','-$42.75'],['Coffee Shop','-$6.25'],['Payroll','+$825.00'],['Transfer to Savings','-$100.00']].entries()){
 g.textAlign='left';g.fillText(name,32,210+i*88);g.textAlign='right';g.fillText(value,800,210+i*88);
 }
 return el.toDataURL().split(',')[1];
 }),'base64')
}

function pdfFixture28(){
 const commands='BT /F1 12 Tf 60 700 Td (01/19/2025 Grocery Shop -$42.75) Tj ET';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+commands.length+' >>\nstream\n'+commands+'\nendstream'];
 let pdf='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n';
 objects.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 return Buffer.from(pdf+xref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n');
}
