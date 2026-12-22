const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('plugins/Leonida/Atlas.html','utf8');
const bridge=fs.readFileSync('Documentation/source/bridge.js','utf8');
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const max=Number(html.match(/id="size"[^>]+max="([^"]+)"/)[1]);
assert.equal(max,2);
for(const size of [1,1.45,2]){
 const saved=vm.runInNewContext(html.match(/size: (Number.isFinite\(v.size\).*? : 1),/)[1],{v:{size},clamp});
 assert.equal(saved,size);
 assert.equal(vm.runInNewContext(html.match(/const r = (clamp\(\(small\(\).*?\)),/)[1],{small:()=>false,S:{size},clamp}),15*size);
}
const handler=bridge.match(/canvas.addEventListener\('wheel',([\s\S]*?)\,\{capture:true,passive:false\}\);/)[1];
for(const [z,deltaY,expected] of [[148,-120,0],[.43,120,0],[148,120,1],[.43,-120,1],[5,120,1]]){
 let paints=0,zooms=0;
 vm.runInNewContext('('+handler+')',{cam:{z},visibleApp:true,gesture:false,virtual:false,local:()=>({x:1,y:1}),clamp,follow:false,quickZoom:()=>paints++,zoom:()=>zooms++})({deltaY,preventDefault(){},stopImmediatePropagation(){}});
 assert.equal(paints,expected);assert.equal(zooms,expected);
}
console.log('marker persistence, radii, wheel limits PASS');
