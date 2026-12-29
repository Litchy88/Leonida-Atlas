// Entry numbers are shared with the radar, the photos and the saves of version 2.2: they must never move.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const map=JSON.parse(fs.readFileSync('Documentation/source/map.json','utf8'));
const anchors=[[0,'clothing-001'],[37,'public-transport-001'],[5000,'vehicle-spawn-110'],[8900,'random-event-918'],[10173,'L3754'],[10174,'guide-37'],[10357,'guide-1471']];
const radar=[0,1,2,3,4].flatMap(i=>[...fs.readFileSync(`scripts/lib/atlas_radar${i}.luau`,'utf8').matchAll(/^\{(\d+), ([-\d.]+), ([-\d.]+), "/gm)].map(m=>m.slice(1).map(Number)));
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu','--disable-dev-shm-usage']});
try{
 const js=fs.readFileSync('Documentation/source/bridge.js','utf8').replace('/*@data*/{}',()=>JSON.stringify(map))
  .replace('entries.push(...late);',"$&window.__t={entries,member,current};");
 const page=await (await browser.newContext({offline:true,locale:'fr-FR'})).newPage();
 await page.addInitScript({content:'window.recv=[];window.chrome=window.chrome||{};window.chrome.webview={postMessage:s=>recv.push(s),addEventListener:(k,fn)=>window.give=data=>fn({data})};'+js});
 await page.goto('file://'+path.resolve('plugins/Leonida/Atlas.html'));await page.waitForSelector('#la-bar');
 const entries=await page.evaluate(()=>__t.entries);
 assert.equal(entries.length,map.pics.length);
 for(const [i,id] of anchors)assert.equal(entries[i],id);
 for(const [i,id] of map.gone)assert.equal(entries[i],id);
 assert.equal(new Set(entries.filter(Boolean)).size,entries.filter(Boolean).length);
 console.log('PASS anciens numeros inchanges, nouveaux a la suite');

 const members=await page.evaluate(()=>__t.member.map(i=>{const p=__t.current(i);return [i+1,p.x*32-16384,16384-p.y*32]}));
 const near=new Map(radar.map(r=>[r[0],r]));
 assert.equal(near.size,members.length);
 for(const [n,x,y] of members){const r=near.get(n);assert(r&&Math.abs(r[1]-x)<.11&&Math.abs(r[2]-y)<.11,'radar '+n)}
 console.log('PASS radar aligne sur la carte : '+members.length);

 const legacy=Array(10358).fill('0');legacy[0]=legacy[36]=legacy[5000]='1';legacy[10357]='2';
 const r=await page.evaluate(l=>{give({visible:true});give({legacy:l,counts:[],checked:'',filters:'',chapter:-1,radius:300,quiet:true,sound:true,alert:0});return {done:[...done],stars:[...stars],packet:recv.filter(s=>/^r\d/.test(s)).pop()}},legacy.join(''));
 assert(r.done.includes(entries[0])&&r.done.includes(entries[5000])&&!r.done.includes(''));assert(r.stars.includes(entries[10357]));
 assert.equal(r.packet.length,6+Math.ceil(entries.length/3));
 assert(fs.readFileSync('scripts/leonida_atlas.luau','utf8').includes('#s~='+r.packet.length+' '));
 console.log('PASS ancienne progression au bon endroit, longueur du radar '+r.packet.length)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
