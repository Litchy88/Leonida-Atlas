// Damaged or newer saves must never wipe progress. Exports carry the tours.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const main='leonida.private.v2',game='leonida.inGame.v1';
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu','--disable-dev-shm-usage']});
try{
 const js=fs.readFileSync('Documentation/source/bridge.js','utf8').replace('/*@data*/{}',()=>fs.readFileSync('Documentation/source/map.json','utf8'));
 const errors=[];
 const boot=async page=>{
  await page.waitForSelector('#la-bar');
  await page.evaluate(()=>{give({visible:true});give({legacy:'',alert:0});save()});
 };
 const open=async()=>{
  const page=await (await browser.newContext({offline:true,locale:'fr-FR',viewport:{width:1920,height:1080},acceptDownloads:true})).newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript({content:'window.recv=[];window.chrome=window.chrome||{};window.chrome.webview={postMessage:s=>recv.push(s),addEventListener:(k,fn)=>window.give=data=>fn({data})};'+js});
  await page.goto('file://'+path.resolve('plugins/Leonida/Atlas.html'));await boot(page);return page
 };
 const reload=async page=>{await page.reload();await boot(page)};
 const read=(page,k)=>page.evaluate(k=>localStorage.getItem(k),k);
 const write=(page,k,v)=>page.evaluate(([k,v])=>localStorage.setItem(k,v),[k,v]);
 const fill=page=>page.evaluate(()=>{
  const ids=raw.slice(0,50).map(p=>p.id);ids.forEach(i=>done.add(i));stars.add(ids[3]);S.wins=[ids[4]];S.edits[ids[5]]={note:'garder'};
  S.runs=[{name:'Autre',done:[ids[6]],wins:[],album:S.album.slice(),counts:S.counts.slice()}];save()});
 const tour=page=>page.evaluate(()=>{
  info(raw[4],true);$('la-create').click();$('lt-save').click();$('modal').close();
  $('la-journal').click();document.querySelector('[data-mission="1"]').click();$('modal').close();save()});

 const unknown=async()=>{
  const page=await open();await fill(page);
  const s=JSON.parse(await read(page,main));
  for(const list of [s.done,s.stars,s.hidden,s.wins,s.runs[0].done,s.enabled])list.push('lieu-retire');
  s.edits['lieu-retire']={note:'x'};const damaged=JSON.stringify(s);
  await write(page,main,damaged);await reload(page);
  const r=JSON.parse(await read(page,main));
  assert.equal(r.done.length,50);assert.equal(r.stars.length,1);assert.equal(r.wins.length,1);
  assert.equal(r.runs[0].done.length,1);assert.equal(Object.values(r.edits)[0].note,'garder');
  assert(!JSON.stringify(r).includes('lieu-retire'));
  assert.equal(await read(page,main+'.secours'),damaged);
  console.log('PASS lieu inconnu ignore, progression conservee')
 };
 const broken=async()=>{
  const page=await open();await fill(page);await tour(page);
  const a=(await read(page,main)).slice(0,-9),b=(await read(page,game)).slice(0,-9);
  await write(page,main,a);await write(page,game,b);await reload(page);await reload(page);
  assert.equal(await read(page,main+'.secours'),a);assert.equal(await read(page,game+'.secours'),b);
  console.log('PASS sauvegardes illisibles copiees avant ecrasement')
 };
 const transfer=async()=>{
  const page=await open();await fill(page);await tour(page);
  const cfg=JSON.parse(await read(page,game));cfg.keys=[117,122,114,333,123,18];cfg.pad={mode:'off'};
  await write(page,game,JSON.stringify(cfg));await reload(page);
  const [file]=await Promise.all([page.waitForEvent('download'),page.evaluate(()=>download())]);
  const text=fs.readFileSync(await file.path(),'utf8');
  const load=async(page,text)=>{
   await page.locator('#import').setInputFiles({name:'a.json',mimeType:'application/json',buffer:Buffer.from(text)});
   await page.waitForFunction(()=>$('modal').open);
   const ok=page.locator('#modal button',{hasText:/^Restaurer$/});if(await ok.count())await ok.click();
   await page.evaluate(()=>save());return JSON.parse(await read(page,game))
  };
  const other=await open(),r=await load(other,text);
  assert.equal(r.routes.length,1);assert.deepEqual(r.routes[0].ids,cfg.routes[0].ids);
  assert.equal(Object.values(r.story)[0][1].ok,true);assert.deepEqual(r.keys,cfg.keys);
  assert.notEqual(r.pad?.mode,'off'); // Machine settings stay on their machine.
  assert(await other.evaluate(()=>recv.includes('K117122114333123018')));
  await reload(other);assert.equal(JSON.parse(await read(other,game)).routes.length,1);
  // Exports made before this version still work and leave current tours alone.
  const old=JSON.parse(text);delete old.game;
  assert.equal((await load(other,JSON.stringify(old))).routes.length,1);
  const bad=JSON.parse(text);bad.game={routes:[null,3,{ids:'x'},{ids:['a',5],label:7,level:'<img src=x onerror=boom()>',extra:{z:{name:'<b>',x:'<i>'}}}],keys:[1,'2'],story:[],checked:['<b>'],chapter:'9'};
  const s=await load(other,JSON.stringify(bad));
  assert(!JSON.stringify(s).includes('<'));assert.equal(s.routes.length,1);assert.deepEqual(s.keys,cfg.keys);
  await other.evaluate(()=>{$('modal').close();$('la-main').click();$('modal').close();$('la-journal').click();$('modal').close()});
  console.log('PASS export et import avec tournees, journal et touches')
 };
 const results=await Promise.allSettled([unknown(),broken(),transfer()]);
 for(const r of results)if(r.status==='rejected'){console.error('FAIL',String(r.reason).slice(0,400));process.exitCode=1}
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
