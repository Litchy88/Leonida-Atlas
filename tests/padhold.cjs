// A held trigger or stick survives a short interruption. No release required.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),path=require('path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({locale:'fr-FR',viewport:{width:1920,height:1080},offline:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const js=fs.readFileSync('Documentation/source/bridge.js','utf8').replace('/*@data*/{}',()=>fs.readFileSync('Documentation/source/map.json','utf8'));
 await page.addInitScript({content:'window.recv=[];window.chrome=window.chrome||{};window.chrome.webview={postMessage:s=>recv.push(s),addEventListener:(k,fn)=>window.give=data=>fn({data})};'+js});
 await page.goto('file://'+path.resolve('plugins/Leonida/Atlas.html'));
 await page.waitForSelector('#la-bar');
 // Manual clock and frames, so every interruption lasts exactly what it says.
 await page.evaluate(()=>{
  let id=0,queue=new Map();window.clock=performance.now();performance.now=()=>clock;
  window.requestAnimationFrame=fn=>(queue.set(++id,fn),id);window.cancelAnimationFrame=n=>queue.delete(n);
  window.frameStep=ms=>{clock+=ms;const q=queue;queue=new Map();for(const fn of q.values())fn(clock)};
  window.gate=(...a)=>give({padGate:a.length?a:[3,1,1,0]});
  window.pkt=(b=0,x=0,rt=0)=>give('G'+[1,b,x,0,0,0,0,rt].join(','));
  window.hold=(n,...a)=>{for(let i=0;i<n;i++){if(i%10===0)gate();pkt(...a);frameStep(16)}};
  give({visible:true});give({legacy:'',alert:0});give({isolation:true});give({pointer:1});
 });
 const run=(name,fn)=>page.evaluate(fn).then(r=>{assert.equal(r,'ok',name+' : '+r);console.log('PASS '+name)});
 const cuts={
  'image figee 300 ms':()=>frameStep(300),
  'paquets absents 600 ms':()=>{for(let i=0;i<6;i++){gate();frameStep(100)}},
  'bilan natif en retard 1 s':()=>{clock+=1000;pkt(0,0,900)},
  'source VISE vers XInput et retour':()=>{gate(3,3,1,0);pkt(0,0,900);gate(3,1,1,0)},
  'attente du script':()=>{gate(2,1,1,0);frameStep(50);gate(2,0,1,0);frameStep(50);gate(3,0,1,0);frameStep(16)},
 };
 for(const [name,cut] of Object.entries(cuts)){
  const zoom=await page.evaluate(src=>{
   const cut=eval(src);center(512,512,1);hold(3);const z0=cam.z;hold(6,0,0,900);const z1=cam.z;cut();const z2=cam.z;hold(6,0,0,900);const z3=cam.z;hold(2);
   return z1>z0&&z3>z2?'ok':JSON.stringify([z0,z1,z2,z3])},'('+cut+')');
  const stick=await page.evaluate(src=>{
   const cut=eval(src);const at=()=>new DOMMatrix(document.getElementById('la-arrow').style.transform).e;hold(3);const o=at();hold(4,0,-900);const a=at();cut();const b=at();hold(4,0,-900);const c=at();hold(12,0,900);hold(2);return a<o&&c<b?'ok':JSON.stringify([o,a,b,c])},'('+cut+')');
  console.log((zoom==='ok'&&stick==='ok'?'PASS ':'FAIL ')+name+' · zoom '+zoom+' · curseur '+stick);
  if(zoom!=='ok'||stick!=='ok')process.exitCode=1;
 }
 await run('bouton tenu pendant la coupure : aucun nouvel appui',()=>{
  hold(3);hold(3,8);const open=$('modal').open;if(!open)return 'filtres non ouverts';
  $('modal').close();frameStep(300);hold(4,8);const again=$('modal').open;hold(3);return again?'nouvel appui':'ok'});
 await run('protection perdue : relacher reste obligatoire',()=>{
  center(512,512,1);hold(3);hold(6,0,0,900);gate(4,1,1,0);frameStep(50);const z=cam.z;hold(6,0,0,900);const r=cam.z;hold(3);hold(6,0,0,900);const back=cam.z;hold(2);
  return r===z&&back>r?'ok':JSON.stringify([z,r,back])});
 await run('manette debranchee : relacher reste obligatoire',()=>{
  center(512,512,1);hold(3);hold(6,0,0,900);give('G0');const z=cam.z;hold(6,0,0,900);const r=cam.z;hold(2);return r===z?'ok':JSON.stringify([z,r])});
 await run('souris frolee : le zoom continue',()=>{
  center(512,512,1);hold(3);hold(6,0,0,900);const z=cam.z;for(let i=0;i<20;i++){give({motion:[60,-40,0,0]});hold(1,0,0,900)}const r=cam.z;hold(2);return r>z*1.2?'ok':JSON.stringify([z,r])});
 await run('souris en mouvement avant la gachette : le zoom demarre',()=>{
  center(512,512,1);hold(3);for(let i=0;i<10;i++){give({motion:[9,0,0,0]});hold(1)}const z=cam.z;
  for(let i=0;i<20;i++){give({motion:[9,0,0,0]});hold(1,0,0,900)}const r=cam.z;hold(2);return r>z*1.2?'ok':JSON.stringify([z,r])});
 await run('manette au repos : la souris reprend la main',()=>{
  hold(3);hold(6,900);hold(2);const pad=$('lp-help').matches(':popover-open');const at=()=>new DOMMatrix($('la-arrow').style.transform).e,x=at();give({motion:[-9,0,0,0]});
  return pad&&!$('lp-help').matches(':popover-open')&&at()<x?'ok':JSON.stringify([pad,x,at()])});
 for(const [name,m,gain] of [['clic',[0,0,0,1],1],['molette',[0,0,120,0],1.382647]])
  assert.equal(await page.evaluate(([m,gain])=>{
   give({motion:[-9999,-9999,0,0]});give({motion:[1200,600,0,0]});center(512,512,1);hold(30);hold(6,0,0,900);const z=cam.z*gain;give({motion:m});hold(40,0,0,900);const r=cam.z;give({motion:[0,0,0,0]});hold(20);return Math.abs(r/z-1)<1e-5?'ok':JSON.stringify([z,r])},[m,gain]),'ok','souris prioritaire : '+name);
 console.log('PASS clic et molette : ils gardent la priorite');
 // One wheel notch (x1.38) is spread over frames, keeps its total, and never outlives the action that replaces it.
 await page.evaluate(()=>{window.notch=(dy=-120)=>canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:dy,clientX:1200,clientY:600,bubbles:true,cancelable:true}));window.still=()=>{hold(40);center(512,512,4);hold(2)};give({pointer:0})});
 await run('molette : un cran avance en douceur et garde son total',()=>{
  still();const p=[1200,600],r=canvas.getBoundingClientRect(),at=()=>world(p[0]-r.left,p[1]-r.top),a=at(),zs=[cam.z];notch();zs.push(cam.z);for(let i=0;i<40;i++){frameStep(16);zs.push(cam.z)}
  const steps=zs.slice(1).map((z,i)=>z/zs[i]),b=at(),half=zs.findIndex(z=>z>4.7);
  return zs[2]>4&&Math.max(...steps)<1.15&&steps.every(q=>q>=1-1e-9)&&half<=4&&Math.abs(zs.at(-1)-5.530589)<1e-5&&Math.hypot(a.x-b.x,a.y-b.y)<1e-6?'ok':JSON.stringify([half,Math.max(...steps),zs.at(-1),a,b])});
 await run('molette : sens inverse immediat',()=>{still();notch();notch();frameStep(16);const z=cam.z;notch(120);frameStep(16);return cam.z<z?'ok':JSON.stringify([z,cam.z])});
 await run('molette : un recentrage arrete le zoom',()=>{still();notch();frameStep(16);center(300,300,9);for(let i=0;i<20;i++)frameStep(16);return cam.z===9&&cam.x===300?'ok':JSON.stringify(cam)});
 await run('molette : rien ne reprend apres fermeture et reouverture',()=>{still();notch();frameStep(16);const z=cam.z;give({visible:false});clock+=2000;give({visible:true});for(let i=0;i<20;i++)frameStep(16);return cam.z===z?'ok':JSON.stringify([z,cam.z])});
 await run('molette : butee',()=>{still();center(512,512,140);notch();for(let i=0;i<30;i++)frameStep(16);return cam.z===148?'ok':String(cam.z)});
 await run('deplacement : barre et region inchangees ne sont pas reecrites, zoom : la barre suit',()=>{
  still();const o=new MutationObserver(()=>{}),opt={childList:true,attributes:true};o.observe($('scale'),opt);o.observe($('region'),opt);
  for(let i=0;i<20;i++){center(512+i*.01,512,4);frameStep(16)}
  const idle=o.takeRecords().length,w=$('scale').offsetWidth,text=$('scale').textContent;center(512,512,40);frameStep(16);
  return !idle&&($('scale').offsetWidth!==w||$('scale').textContent!==text)&&$('scale').textContent!==text?'ok':JSON.stringify([idle,text,$('scale').textContent])});
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
