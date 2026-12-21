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
 const stats=await page.evaluate(async()=>{
  give({pointer:1});const move=(dx=0,dy=0,b=0)=>give({motion:[dx,dy,0,b]});
  const frame=()=>new Promise(requestAnimationFrame);move();center(500,480,12);await frame();await frame();
  const st=$('stage').getBoundingClientRect();
  let frames=0,worst=0;move(0,0,1);
  for(const [x,y,n] of [[15,5,21],[-15,-5,42],[15,5,21],[0,16,16],[0,-16,32],[0,16,16]]){
   for(let i=0;i<n;i++){
    move(x,y,1);await frame();frames++;
    const r=Element.prototype.getBoundingClientRect.call(canvas);
    worst=Math.max(worst,r.x-st.x,r.y-st.y,st.right-r.right,st.bottom-r.bottom);
   }
  }
  move();await frame();await frame();
  return {frames,worst,x:cam.x,y:cam.y,transform:canvas.style.transform}
 });
 console.log(stats);assert(stats.worst<1&&Math.abs(stats.x-500)<.01&&Math.abs(stats.y-480)<.01&&!stats.transform);
 await page.mouse.move(1100,600);
 await give({motion:[0,0,120,0]});await page.waitForFunction(()=>cam.z>12&&Math.abs(cam.z-base.z)<.00001,null,{timeout:15000});
 assert(await test('cam.z>12&&Math.abs(cam.z-base.z)<.00001'));
 await give([false]);assert.equal(await test("getComputedStyle($('la-player')).display"),'none');
 assert(!errors.length);console.log('PASS pan reversals, coverage, zoom, GPS loss');
}finally{await browser.close()}})()
