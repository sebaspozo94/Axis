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
 await page.reload();await page.waitForFunction(()=>!!document.querySelector('.release-version')||!!document.querySelector('#pass'));if(await page.locator('#pass').isVisible()){await page.locator('#pass').fill(password);await btn('Unlock').click();}await page.locator('.release-version').waitFor();
 const baseline=await page.evaluate(()=>JSON.stringify(window.FolioVault.data));
 await nav('Activity');await btn('Calendar').click();await text('Activity calendar');await nav('Accounts');await nav('Activity');await text('Activity calendar');
 await openMore();await page.getByRole('button',{name:/^Reports /}).click();await text('Financial pulse');await page.getByRole('img',{name:'Recent versus usual financial activity'}).waitFor();
 await nav('Investments');await btn('Risk & strategy').click();await text('Portfolio risk');await page.getByRole('img',{name:'Portfolio ticker weights'}).waitFor();
 await openMore();await page.getByRole('button',{name:/^Goals & planning /}).click();await btn('Simulator').click();await text('Financial simulator');await page.getByRole('img',{name:'Hypothetical investment growth'}).waitFor();await page.getByRole('combobox',{name:'Household owner'}).selectOption('Sebastian');
 await openMore();await page.getByRole('button',{name:/^Reconciliation & automation /}).click();await text('Review center');
 await openMore();await page.getByRole('button',{name:/^Database health /}).click();await btn('Run complete validation').click();await btn('Download validation summary (CSV)').waitFor();await text('Validation center');
 await openMore();await page.getByRole('button',{name:/^Vault & backups /}).click();await text('Verify encrypted backup');
 const downloadPromise=page.waitForEvent('download');await btn('Export encrypted backup').first().click();const download=await downloadPromise,file=await download.path();assert(file);
 await page.locator('input[name=verifyBackup]').setInputFiles(file);await page.locator('input[name=verifyPassword]').fill('wrong password');await btn('Verify without restoring').click();await page.getByText(/Could not verify backup/).waitFor();
 await page.locator('input[name=verifyPassword]').fill(password);await btn('Verify without restoring').click();await text('Backup decrypted and validated');assert(await page.getByText('Matches current ledger',{exact:true}).isVisible());assert(await page.getByText('Yes',{exact:true}).first().isVisible());
 assert.equal(await page.evaluate(()=>JSON.stringify(window.FolioVault.data)),baseline);assert.deepEqual(errors,[]);console.log('PASS '+name+': actual browser vault creation, navigation, chart SVG, validation, encrypted backup, wrong-password rejection and ledger immutability');
 }finally{await context.close();await browser.close();}
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));try{await smoke(chromium,'chromium-desktop',{width:1280,height:900});await smoke(webkit,'webkit-mobile',{width:390,height:844});}finally{server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
