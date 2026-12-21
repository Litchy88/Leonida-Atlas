const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),path=require('path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({locale:'fr-FR',viewport:{width:2560,height:1440},offline:true});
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
 const pos=async id=>page.locator(id).boundingBox();
 const frame=()=>test('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))');
 await frame();
 const verify=async()=>{
  await give([-404,800,20,90]);await frame();
  const delta=await test(`(()=>{const n=$('la-player'),r=n.getBoundingClientRect(),m=$('map').getBoundingClientRect(),pt=project({x:512-404/32,y:512-800/32}),p=n.lastElementChild.getScreenCTM();return Math.max(Math.abs(r.x-m.x),Math.abs(r.y-m.y),Math.abs(r.width-m.width),Math.abs(r.height-m.height),Math.abs(p.e-r.x-pt.x),Math.abs(p.f-r.y-pt.y))})()`);
  assert(delta<1,'projection '+delta);
 };
 await verify();
 await test("action('select','cocaine-flamingo-016')");await frame();await verify();
 await give([-404,800,20,90]);
 await click('#la-pin');await give([-404,800,20,90]);await frame();assert(await test("getComputedStyle($('la-player').firstElementChild).display!=='none'"));
 await click('#la-create');await click('#lt-save');await click('#hc-inside');await click('#lt-go0');await give([-403,800,20,90]);await frame();
 const get=()=>pos('#hc-live'),cfg=()=>test('JSON.parse(localStorage.getItem("leonida.inGame.v1")).card');
 let a=await get();assert(a);const cam0=await test('JSON.stringify(cam)');
 await page.mouse.move(a.x+45,a.y+20);await page.mouse.down();await page.mouse.move(a.x-375,a.y+240,{steps:10});await page.mouse.up();
 let b=await get();assert(b.x<a.x-390&&b.y>a.y+180);
 await give({pointer:1});const motion=(...motion)=>give({motion});await motion(0,0,0,0);await motion((b.x+55-1280)*.75,(b.y+20-720)*.75,0,0);await motion(0,0,0,1);await motion(-350,60,0,1);await motion(0,0,0,0);
 let c=await get();assert(c.x<b.x-420);assert.equal(await test('JSON.stringify(cam)'),cam0);
 const pref=await cfg(),pkt=await test("recv.filter(x=>/^T[0-9]+:/.test(x)).at(-1)");
 console.log('HUD',a,b,c,pkt);assert.equal(+pkt.split(':')[9],pref.hx);assert.equal(+pkt.split(':')[10],pref.hy);assert(+pkt.split(':')[5]&1);
 await give({visible:false});assert(!(await get()));await give({visible:true});await give({pointer:0});await frame();assert.deepEqual(await get(),c);
 await click('#la-main');await click('#hc-place');await click('#lt-locked');await click('#hc-end');await frame();
 assert((await cfg()).locked);assert.equal(await test("getComputedStyle($('hc-live')).pointerEvents"),'none');
 assert.deepEqual(errors,[]);console.log('PASS GPS + HUD native + virtual + re-open + lock')
}finally{await browser.close()}})()
