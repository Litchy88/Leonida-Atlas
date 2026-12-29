// A closed map keeps no bitmap, stays invisible while it is being hidden, and comes back identical.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu','--disable-dev-shm-usage']});
try{
 const js=fs.readFileSync('Documentation/source/bridge.js','utf8').replace('/*@data*/{}',()=>fs.readFileSync('Documentation/source/map.json','utf8'));
 const page=await browser.newPage({locale:'fr-FR',offline:true,viewport:{width:1920,height:1080}}),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript({content:'window.recv=[];window.chrome=window.chrome||{};window.chrome.webview={postMessage:s=>recv.push(s),addEventListener:(k,fn)=>window.give=data=>fn({data})};'+js});
 await page.goto('file://'+path.resolve('plugins/Leonida/Atlas.html'));await page.waitForSelector('#la-bar');
 const run=e=>page.evaluate(e),rest=()=>page.waitForTimeout(400);
 const shot=()=>run('canvas.width+"x"+canvas.height+canvas.toDataURL()+JSON.stringify(cam)');
 const empty=async why=>assert.deepEqual(await run('[canvas.width,canvas.height,base,document.body.checkVisibility({opacityProperty:true})]'),[0,0,null,false],why);
 await empty('preloaded, never opened');
 assert(await run('recv.includes("y")'),'ready to open');
 await run('give({visible:true});give({glass:true});give({legacy:"",alert:0});vice()');await rest();
 const before=await shot();
 await run('window.old=base.surf;give({visible:false})');await empty('closed');
 assert.equal(await run('old.width*old.height'),0,'the hidden layer is freed too');
 // Everything that may still run behind a closed map.
 await run('redraw(true);quickZoom();give({glass:false});give({glass:true});resize();give([500,500,0,0])');await rest();await empty('still closed');
 await run('recv.length=0;give({visible:true})');
 assert(await run('recv.includes("R")&&!!base&&canvas.width>0&&document.body.checkVisibility({opacityProperty:true})'),'drawn before the host shows it');
 await run('give([false]);redraw(true)');await rest();
 assert(before===await shot(),'same picture and same place');
 // Closed in the middle of a zoom or a drag margin, then a burst of openings.
 await run('zoom(1.5);quickZoom();give({visible:false})');await rest();await empty('closed while zooming');
 await run('for(let i=0;i<40;i++){give({visible:true});give({visible:false})}');await rest();await empty('burst');
 await run('info(raw[0],true);give({visible:true})');await rest();assert(await run('canvas.width===Math.round(w*dpr)&&!!base'));
 // A dialog left open must not stay over the game.
 await run('settings();give({visible:false})');
 assert.equal(await run('getComputedStyle($("modal")).opacity+getComputedStyle(document.documentElement).backgroundColor'),'0rgba(0, 0, 0, 0)');
 // The window changed size while closed.
 await page.setViewportSize({width:1280,height:720});await rest();await run('give({visible:true})');await rest();
 assert(await run('w===canvas.clientWidth&&canvas.width===Math.round(w*dpr)'));
 assert.deepEqual(errors,[]);console.log('memory PASS');
}finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,600));process.exit(1)});
