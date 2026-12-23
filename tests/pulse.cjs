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
 // The simulated pad sends discrete packets. Do not count the time spent
 // waiting on the test process as a held button or a lost connection.
 await page.evaluate(()=>{
   const request=window.requestAnimationFrame.bind(window);
   window.sampleTime=performance.now();
   performance.now=()=>window.sampleTime;
   window.requestAnimationFrame=fn=>request(()=>fn(window.sampleTime));
 });
 await give({visible:true});await give({legacy:'',alert:0});await give({pointer:0});
 await give([-404,800,20,90]);
 const click=s=>page.locator(s).click({timeout:45000});
 const esc=()=>page.keyboard.press("Escape");
 const cfg=()=>test('JSON.parse(localStorage.getItem("leonida.inGame.v1"))');
 const msg=()=>test('recv.filter(x=>/^[TWC]/.test(x))');
 const ss=async s=>page.screenshot({path:s+'.png'});
 const wait=async t=>{await page.evaluate(dt=>window.sampleTime+=dt,t);await page.waitForTimeout(t)};
 const check=async(expr)=>assert(await test(expr),expr);
 await give({pointer:1});await give({motion:[0,0,0,0]});
 const sample=(b=0,l=0,y=0,r=0,v=0,t=0,u=0,k=2)=>give('G'+[k,b,l,y,r,v,t,u].join(','));
 const tap=async n=>{await sample();await sample(n);await sample()};
 await give({padGate:[3,4,3,3]});await sample();
 await test("setFold(false);$('query').value='cascade';$('query').dispatchEvent(new Event('input',{bubbles:true}))");await wait(400);
 await page.waitForFunction(()=> $('panelMain').scrollHeight>$('panelMain').clientHeight+1);
 await give({padGate:[3,4,3,3]});
 await test("(()=>{const r=$('panelMain').getBoundingClientRect();give({motion:[-9999,-9999,0,0]});give({motion:[r.x+r.width/2,r.y+r.height/2,0,0]})})()");await wait(200);
 await sample();await sample(0,0,0,0,-800);await wait(90);await sample();
 await check("$('panelMain').scrollTop>0");console.log("PASS panel scroll");
 // L1 / R1 step through the header tabs, in both directions, wrapping at the ends.
 const where=()=>test("$('modal').open&&$('lt-tracks')?'tours':$('modal').open?'dialog':document.querySelector('#nav button.active').dataset.id");
 await test("action('tab','map')");
 for(const [b,seen] of [[1024,'saved'],[1024,'progress'],[1024,'tours'],[1024,'map'],[512,'tours'],[512,'progress'],[512,'saved'],[512,'map']]){await tap(b);assert.equal(await where(),seen)}
 await sample();await sample(1024);await wait(400);await sample(1024);await sample();assert.equal(await where(),'saved','held: one step');
 await sample(1536);await sample();assert.equal(await where(),'saved','both together: nothing');
 await tap(512);assert.equal(await where(),'map');
 // Changing tab cancels the drawing mode: L1 / R1 must not wipe a path being drawn.
 await test("setMode('route');points.push({x:1,y:1},{x:2,y:2})");await tap(1024);await tap(512);
 assert.deepEqual(await test("[mode,points.length]"),['route',2],'path kept');await test("cancelMode()");
 await test(`modal("Test",'<p>Test</p>'.repeat(200));$('modal').scrollTop=0`);
 await sample();await sample(1024);await wait(90);await sample();assert.equal(await where(),'dialog');await check("$('modal').scrollTop>0");
 await test("$('modal').close()");await give({padGate:[3,4,3,3]});console.log("PASS L1 R1 tabs");
 await test("window.heartbeat=setInterval(()=>give({padGate:[3,4,3,3]}),400)")
 const cam0=await test('cam.y');
 await test(`modal("Test",'<select id="demo">'+Array.from({length:28},(_,i)=>'<option>'+i+'</option>').join('')+'</select>'+'<p>Test</p>'.repeat(100));$('modal').scrollTop=0`);
 await sample();await sample(0,0,0,0,-800);await wait(110);await sample();
 await check("$('modal').scrollTop>0");assert.equal(await test("cam.y"),cam0);
 await test(`$('modal').scrollTop=0`);await tap(32);await tap(32);
 if(!await test("document.querySelector('.lp-current')?.id==='demo'"))await tap(16);
 await check("document.querySelector('.lp-current')?.id==='demo'");
 await tap(1);await check("!!document.querySelector('.la-select')");
 await sample(0,0,0,0,-950);await wait(135);await sample();
 await check("document.querySelector('.la-select').scrollTop>0");await check("$('modal').scrollTop===0");
 await tap(2);await check("!document.querySelector('.la-select')&&$('modal').open");
 await tap(2);await check("!$('modal').open");await check("!recv.includes('q')");
 await test("clearInterval(heartbeat)");console.log("PASS menus and back");
 await give({pointer:0});await click('#la-display');await click('#lt-pad');
 await page.selectOption('#lp-closeMs','500');await page.selectOption('#lp-isolate','sdl');await check("recv.includes('S1')");
 assert.equal((await cfg()).pad.closeMs,'500');await give({pointer:1});await give({motion:[0,0,0,0]});await wait(420);
 for(const g of [[6,4,3,10],[3,4,3,6,8],[3,4,3,6,0],[3,4,2,6,9],[3,4,3,12,9],[3,4,3,0],[3,4,3,12],[3,4,2,3]]){
  await give({padGate:g});await sample();await sample(2);await wait(65);await sample();
  await check("!!$('modal').open&&!recv.includes('q')&&$('atlas-test39').textContent.includes('suspendue')")
 }
 await give({padGate:[3,4,3,6,9]});await sample();
 await check("$('atlas-test39').textContent.includes('VISE 8/8')&&$('lp-health').textContent.includes('8/8 demandes')");
 await tap(32);await check("!!document.querySelector('.lp-current')");
 await give({padGate:[6,0,3,6,8]});await check("!document.querySelector('.lp-current')");
 await give({padGate:[3,4,3,6,9]});await sample(2);await sample();await check("$('modal').open");
 await give({padGate:[3,4,3,6,9]});await sample();await sample(2);await wait(100);await give({motion:[1,0,0,0]});await wait(510);await give({padGate:[3,4,3,6,9]});await sample();await check("!recv.includes('q')");
 for(let i=0;i<10;i++){if(i%4===0)await give({padGate:[3,4,3,6,9]});await sample(2);await wait(75)}
 await sample();await check("recv.filter(x=>x==='q').length===1");assert.deepEqual(errors,[]);
 console.log("PASS listes, fenêtre, sélecteur, caméra, retour, options, priorité souris et fermeture unique")
}finally{await browser.close()}
})()
