const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path'),{chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'..'),types={'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png'},password='Synthetic AXIS test password 123!';
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost'),name=url.pathname==='/'?'index.html':url.pathname.slice(1);if(!/^[a-zA-Z0-9_.-]+$/.test(name)||name.startsWith('.')){res.writeHead(404).end();return;}const file=path.join(root,name),content=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(content);}catch{res.writeHead(404).end();}});
async function smoke(engine,name,viewport){
 const browser=await engine.launch({headless:true});const context=await browser.newContext({viewport,acceptDownloads:true,isMobile:name==='webkit-mobile',hasTouch:name==='webkit-mobile'});const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('AXIS screen error'))errors.push(m.text());});page.on('dialog',d=>d.accept());
 // No request to real financial or GitHub APIs is allowed in this test.
 await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());
 const url='http://127.0.0.1:'+server.address().port+'/',btn=(name,scope=page)=>scope.getByRole('button',{name,exact:true}),text=async(str)=>page.getByText(str,{exact:true}).first().waitFor({state:'visible',timeout:15000}),nav=name=>btn(name,page.getByRole('navigation',{name:'Navigation'})).click(),openMore=()=>nav('More');
 try{
 await page.goto(url);await page.locator('#pass').fill(password);await btn('Create vault').click();await page.locator('.release-version').waitFor();
 await page.evaluate(async()=>{const s=window.FolioDemo();s.demo=false;s.accounts=s.accounts.map(a=>({...a,owner:'Sebastian'}));const date=n=>{let d=new Date();d.setDate(d.getDate()-n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};for(let i=0;i<6;i++)s.transactions.push({id:'history'+i,date:date([120,105,80,60,50,40][i]),type:'expense',account:'a',amount:50,category:'Groceries',note:'Historical sample'});window.FolioLedgerTest.validate(s);await window.FolioVault.save(s);});
 await page.reload();await page.locator('.release-version, #pass').first().waitFor({state:'visible'});if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();
 const baseline=await page.evaluate(()=>JSON.stringify(window.FolioVault.data));
 await nav('Activity');await btn('List').click();await text('Activity at a glance');await page.getByRole('searchbox',{name:'Search activity'}).fill('Historical sample');await page.getByRole('searchbox',{name:'Search activity'}).fill('');await btn('Date, account & category filters').click();await page.getByRole('combobox',{name:'Account',exact:true}).waitFor();await btn('Hide date & account filters').click();await btn('Calendar').click();await text('Activity calendar');await nav('Accounts');await page.getByRole('searchbox',{name:'Find account'}).fill('ETF portfolio');await page.getByRole('button',{name:/^ETF portfolio /}).waitFor();await btn('Clear search').click();await nav('Activity');await text('Activity calendar');
 await openMore();await page.getByRole('button',{name:/^Reports /}).click();await text('Financial pulse');await text('Worth reviewing');await text('Month-to-date progress');await page.getByRole('img',{name:'Recent versus usual financial activity'}).waitFor();
 await nav('Investments');
 await page.getByRole('button',{name:'Open ETF portfolio',exact:true}).first().click();
 await page.getByRole('group',{name:'Compact holdings legend'}).waitFor();
 assert.equal(await page.locator('.axis32-legend-row').count(),5);
 const legendText=await page.locator('.axis32-legend').innerText();
 assert.equal(legendText.includes('$'),false);
 const treemap=page.getByRole('group',{name:'Holdings treemap'}),legend=page.getByRole('group',{name:'Compact holdings legend'}),vti=treemap.getByRole('button',{name:/^Select VTI /}),vtiLegend=legend.getByRole('button',{name:/^Select asset VTI /});await vti.click();assert.equal(await vtiLegend.getAttribute('aria-pressed'),'true');await vtiLegend.click();assert.equal(await vti.getAttribute('aria-pressed'),'false');await legend.getByRole('button',{name:/^Select asset SPMO /}).click();assert.equal(await treemap.getByRole('button',{name:/^Select SPMO /}).getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'View investment assets ›',exact:true}).click();await page.getByRole('button',{name:'Go back',exact:true}).click();await treemap.waitFor();assert.equal(await legend.getByRole('button',{name:/^Select asset SPMO /}).getAttribute('aria-pressed'),'true');
 await btn('Performance',page.getByRole('group',{name:'Account investment section'})).click();
 const carousel=page.getByRole('region',{name:'Asset performance carousel'});
 await carousel.waitFor();
 assert.equal(await carousel.locator('.axis32-slide').count(),5);
 await btn('Next asset',carousel).click();
 await carousel.getByText('2 / 5 ·',{exact:false}).waitFor();
 await btn('Previous asset',carousel).click();
 await carousel.getByText('1 / 5 ·',{exact:false}).waitFor();
 await page.getByRole('combobox',{name:'Sort asset performance'}).selectOption('name');
 await carousel.getByText('1 / 5 · JEPI',{exact:true}).waitFor();
 await carousel.locator('.axis32-track').evaluate(el=>{el.scrollLeft=el.children[1].offsetLeft-el.children[0].offsetLeft;});
 await carousel.getByText('2 / 5 · SPHY',{exact:true}).waitFor();
 await carousel.locator('.axis32-slide').nth(1).getByRole('button',{name:'View asset details ›'}).click();
 await text('Price freshness');
 await nav('Investments');await btn('Risk & strategy').click();await text('Portfolio risk');await page.getByRole('img',{name:'Portfolio ticker weights'}).waitFor();
 await openMore();await page.getByRole('button',{name:/^Goals & planning /}).click();await btn('Simulator').click();await text('Financial simulator');await page.getByRole('img',{name:'Hypothetical investment growth'}).waitFor();await page.getByRole('combobox',{name:'Household owner'}).selectOption('Sebastian');
 await openMore();await page.getByRole('button',{name:/^Reconciliation & automation /}).click();await text('Review center');
 await openMore();await page.getByRole('button',{name:/^Database health /}).click();await btn('Run complete validation').click();await btn('Download validation summary (CSV)').waitFor();await text('Validation center');
 await openMore();await page.getByRole('button',{name:/^Vault & backups /}).click();await text('Verify encrypted backup');
 const downloadPromise=page.waitForEvent('download');await btn('Export encrypted backup').first().click();const download=await downloadPromise,file=await download.path();assert(file);
 await page.locator('input[name=verifyBackup]').setInputFiles(file);await page.locator('input[name=verifyPassword]').fill('wrong password');await btn('Verify without restoring').click();await page.getByText(/Could not verify backup/).waitFor();
 await page.locator('input[name=verifyPassword]').fill(password);await btn('Verify without restoring').click();await text('Backup decrypted and validated');assert(await page.getByText('Matches current ledger',{exact:true}).isVisible());assert(await page.getByText('Yes',{exact:true}).first().isVisible());
 assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);
 // Rehearse actual restoration only inside a disposable second browser context.
 const restoreContext=await browser.newContext({viewport});try{const restored=await restoreContext.newPage();restored.on('dialog',d=>d.accept());await restoreContext.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:')?route.continue():route.abort());await restored.goto(url);await restored.locator('#pass').fill(password);await btn('Create vault',restored).click();await restored.locator('.release-version').waitFor();await btn('More',restored.getByRole('navigation',{name:'Navigation'})).click();await restored.getByRole('button',{name:/^Vault & backups /}).click();await restored.locator('input[name=backup]').setInputFiles(file);await restored.locator('input[name=backupPassword]').fill(password);await btn('Restore backup',restored).click();await restored.getByText('Backup restored and saved.',{exact:true}).waitFor({timeout:20000});assert.equal(await restored.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);assert.equal(await restored.evaluate(()=>window.FolioVault.linked()),false);}finally{await restoreContext.close();}
 // Mock the quote provider; only synthetic market data enters this disposable vault.
 await context.route('https://finnhub.io/api/v1/quote?**',route=>{const u=new URL(route.request().url()),symbol=u.searchParams.get('symbol');return route.fulfill({status:symbol==='VXUS'?503:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({c:125,t:Math.floor(Date.now()/1000)})});});
 await nav('Investments');await btn('Asset prices',page.getByRole('group',{name:'Investment tools shortcuts'})).click();
 await text('Market prices');const auto=page.getByRole('button',{name:'Save daily prices automatically'});if(await auto.getAttribute('aria-pressed')==='true'){await auto.click();await page.waitForFunction(()=>window.FolioVault.marketPrefs().auto===false);await page.getByText('Stock key not configured.',{exact:true}).waitFor();}assert.equal(await auto.getAttribute('aria-pressed'),'false');await page.getByText('Set up stock quotes',{exact:true}).click();await page.locator('input[name=marketKey]').fill('synthetic-test-key');await btn('Save key').click();await text('Stock quotes connected');
 await nav('Investments');await btn('↻ Update prices').click();try{await page.getByText('Updated (4/5)',{exact:true}).waitFor({timeout:45000});}catch(e){console.log('Synthetic refresh status:',await page.locator('.axis34-price-count').innerText());throw e;}assert.equal(await page.getByText('Market prices',{exact:true}).count(),0);assert.equal(await page.getByRole('button',{name:'Apply prices',exact:true}).count(),0);
 const priced=await page.evaluate(()=>window.FolioVault.data);assert.equal(priced.transactions.filter(t=>t.id.startsWith('daily-quote-v1:')).length,4);assert.deepEqual(priced.transactions.filter(t=>!t.id.startsWith('daily-quote-v1:')),JSON.parse(baseline).transactions);
 await btn('Asset prices',page.getByRole('group',{name:'Investment tools shortcuts'})).click();await page.getByText('Refresh results',{exact:true}).click();await text('Quote unavailable');await nav('Investments');await text('Updated (4/5)');
 assert.deepEqual(errors,[]);console.log('PASS '+name+': actual browser vault creation, navigation, chart SVG, validation, encrypted backup, wrong-password rejection and ledger immutability');
 }finally{await context.close();await browser.close();}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await smoke(chromium,'chromium-desktop',{width:1280,height:900});await smoke(webkit,'webkit-mobile',{width:390,height:844});}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
