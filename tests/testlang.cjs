const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),path=require('path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},offline:true});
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
 const click=s=>page.locator(s).click({timeout:12000});
 const body=()=>page.innerText('body');
 const log=async()=>console.log((await body()).slice(0,1150))
 await click("#la-journal");console.log((await page.innerText("#modal")).slice(0,440));await test("document.querySelector('#modal').close()");await click("#la-main");console.log(await page.innerText("#modal"));await test("document.querySelector('#modal').close()");
 await log();console.log(await test('recv.slice(-8)'));
 const before=await test("JSON.stringify(S)");
 await click('#la-display');console.log(await page.innerText('#modal'));
 await click('[data-lang=fr]');console.log((await body()).slice(0,220));assert.equal(await test('document.documentElement.lang'),'fr')
 await click('[data-lang=en]');assert.equal(await test('document.documentElement.lang'),'en')
 assert.equal(await test("JSON.stringify(S)"),before);assert(await test("recv.includes('L0')"));
 await test("document.querySelector('#modal').close();info(byId.get('hidden-package-001'))");console.log(await page.innerText('#detail'));assert((await body()).includes('Marquise Bernard'));
 await click("#la-create");console.log((await page.innerText("#modal")).split("\n").filter(t=>t.match(/[àéèùê]|sur |pour |une |le /i)).slice(-22));await test("document.querySelector('#modal').close()")
 await test("settings()");await click("[data-lang=fr]");await page.reload();await page.waitForFunction(()=>window.recv.includes('y'));assert(await test("recv.includes('L0') && document.documentElement.lang==='fr'"));assert.equal(errors.length,0);console.log('LANG OK')
}finally{await browser.close()}})()
