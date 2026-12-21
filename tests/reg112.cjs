const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),path=require('path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({locale:'fr-FR',viewport:{width:1920,height:1080},offline:true});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(String(e).slice(0,200))});
 page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,220))});
 page.setDefaultTimeout(90000);
 const js=fs.readFileSync('Documentation/source/bridge.js','utf8').replace('/*@data*/{}',()=>fs.readFileSync('Documentation/source/map.json','utf8'));
 await page.addInitScript({content:'window.recv=[];window.chrome=window.chrome||{};window.chrome.webview={postMessage:s=>recv.push(s),addEventListener:(k,fn)=>window.give=data=>fn({data})};'+js});
 await page.goto('file://'+path.resolve('plugins/Leonida/Atlas.html'));
 await page.waitForSelector('#la-bar');
 const give=data=>page.evaluate(m=>window.give(m),data);
 const test=expr=>page.evaluate(expr);
 await give({visible:true});await give({legacy:'',alert:0});await give({pointer:0});
 await give([-404,800,20,90]);
 const click=s=>page.locator(s).click({timeout:45000});
 const esc=()=>page.keyboard.press("Escape");
 const cfg=()=>test('JSON.parse(localStorage.getItem("leonida.inGame.v1"))');
 const msg=()=>test('recv.filter(x=>/^[TWC]/.test(x))');
 const ss=async s=>page.screenshot({path:s+'.png'});
 const route=async n=>(await cfg()).routes[n];
 const cmds=async()=> (await msg()).filter(x=>/^[WC]/.test(x));
 await give({prepare:true});await click('#la-main');await click('#lt-new');await click('#lt-picker');
 await page.locator('#lt-search').pressSequentially('cascade');
 await click('[data-collection="stunts"]');
 assert.match(await page.inputValue('#lt-title'),/cascades/);
 await page.fill('#lt-title','');await page.locator('#lt-title').pressSequentially('cascade',{delay:40});
 assert.equal(await page.inputValue('#lt-title'),'cascade');assert(!await test("recv.includes('q')"));
 await page.fill('#lt-limit','3');await click('#lt-start');
 assert.equal((await route(0)).ids.length,3);assert.equal((await route(0)).collection,'stunts');
 console.log('stunts', (await route(0)).ids);await give('D1:1');
 await click('#la-tour');await click('#lt-again');await give('D2:1');await click('#lt-delete');await click('#confirm');
 assert.deepEqual((await cmds()).map(x=>x[0]),['W','W','C']);await give('D3:4');await esc();
 await test('action("perKind","flamingo")');await click('#la-direct');assert.equal((await route(0)).ids.length,125);
 await click('#la-display');await click('#lt-appearance');await click('#lt-miles');await esc();assert((await cfg()).miles);
 await give({pointer:1});await give({motion:[0,0,0,0]});const z=await test('cam.z');
 await give({motion:[0,0,120,0]});await page.waitForTimeout(300);assert.notEqual(await test('cam.z'),z);
 assert.deepEqual(errors,[]);console.log('PASS 035')
}finally{await browser.close()}
})()
