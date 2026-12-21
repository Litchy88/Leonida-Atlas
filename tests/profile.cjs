const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--disable-gpu','--disable-dev-shm-usage']});
 try{
 const errors=[];
 const page=await browser.newPage({offline:true,locale:'fr-FR',viewport:{width:1920,height:1080}});
 page.on('pageerror',e=>errors.push(String(e)));
 page.setDefaultTimeout(90000);
 const js=fs.readFileSync('Documentation/source/bridge.js','utf8').replace('/*@data*/{}',()=>fs.readFileSync('Documentation/source/map.json','utf8'));
 await page.addInitScript({content:'window.recv=[];window.chrome=window.chrome||{};window.chrome.webview={postMessage:s=>recv.push(s),addEventListener:(k,fn)=>window.give=data=>fn({data})};'+js});
 const run=e=>page.evaluate(e),settle=()=>run('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
 const init=async()=>{
  await page.waitForSelector('#la-bar');
  await run('give({visible:true});give({legacy:"",alert:0});give({pointer:0})');
  await settle();
 };
 const photo=async s=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+s+'.png',timeout:90000})};
 await page.goto('file://'+path.resolve('plugins/Leonida/Atlas.html'));
 await init();
 await photo('normal');
 await run(`action('done',raw[1].id);info(raw[4],true);$('la-create').click();$('lt-save').click();$('modal').close();save()`);
 const before=await run(`[...done,JSON.parse(localStorage['leonida.inGame.v1']).routes[0].ids.join(',')]`);
 assert(before.length>=2&&before[1].length>0);
 await run(`settings();$('ui-auto').click();$('ui-range').value=150;$('ui-range').dispatchEvent(new Event('input'));$('modal').close();give({visible:false})`);
 await page.reload();await init();
 assert.deepEqual(await run(`[...done,JSON.parse(localStorage['leonida.inGame.v1']).routes[0].ids.join(',')]`),before);
 assert.equal(await run('atlasDisplay.scale'),1.5);
 assert(await run(`validate(JSON.parse(localStorage['leonida.private.v2'])).done.includes(raw[1].id)`));
 await run(`settings();$('ui-reset').click();$('modal').close();closeInfo();setFold(false)`);
 const toggle=async()=>{await page.locator('#la-grip').dblclick();await settle()};
 await toggle();assert(await run("document.body.classList.contains('la-full')"));
 await toggle();assert(!(await run("document.body.classList.contains('la-full')")));
 for(const [width,height] of [[640,360],[1280,720],[1920,1080],[2560,1440],[3440,1440]]){
   await page.setViewportSize({width,height});await settle();
   const cursor=await run(`(()=>{const n=$('la-display'),r=n.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
   await page.mouse.click(...cursor);await page.waitForSelector('#lt-appearance');
   await run("$('lt-appearance').click()");
   assert(await run("$('ui-auto').checked"));
   if(width===640||width===1920)await photo('settings'+width);
   await run("$('modal').close()");
   if(width===640||width===2560)await photo('view'+width);
   const v=await run(`(()=>{const b=$('map').getBoundingClientRect();return [innerWidth,b.width,w,h,canvas.width,canvas.height]})()`);
   console.log(width,height,v);
   assert(v[0]===width&&Math.abs(v[1]-v[2])<1&&v[3]>0);
 }
 assert.deepEqual(errors,[]);console.log('PASS profile, visit, saved tour, window toggle, pointer clicks');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
