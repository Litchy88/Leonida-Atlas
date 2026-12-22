const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--disable-gpu','--disable-dev-shm-usage']});
 const js=fs.readFileSync('Documentation/source/bridge.js','utf8').replace('/*@data*/{}',()=>fs.readFileSync('Documentation/source/map.json','utf8'));
 const issues=[],errors=[],matrix=[];
 try{
 const page=await browser.newPage({locale:'fr-FR',offline:true});
 page.setDefaultTimeout(90000);page.on('pageerror',e=>{errors.push(e.message);console.error(String(e).slice(0,200))});
 const cdp=await page.context().newCDPSession(page);
 const metrics=async(x,y,d)=>cdp.send('Emulation.setDeviceMetricsOverride',{width:Math.round(x/d),height:Math.round(y/d),deviceScaleFactor:d,mobile:false,dontSetVisibleSize:true});
 const addr='file://'+path.resolve('plugins/Leonida/Atlas.html');
 await page.addInitScript({content:'window.recv=[];window.chrome=window.chrome||{};window.chrome.webview={postMessage:s=>recv.push(s),addEventListener:(k,fn)=>window.give=data=>fn({data})};'+js});
 await metrics(1920,1080,1);
 await page.goto(addr);
 await page.waitForSelector('#la-bar');
 const run=e=>page.evaluate(e);
 const frame=()=>run('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
 await run('give({visible:true});give({legacy:"",alert:0});give({pointer:0});give({mnk:true})');
 assert(await run('recv.includes("K112122114333123018")'));
 await run('give({mnk:false})');assert(await run('recv.includes("K112113114333123018")'));
 // Geometry pass. Keep real DOM layout, DPI and canvas allocation, omit bitmap painting.
 await run(`document.documentElement.style.visibility="hidden"; draw=()=>{raf=0};`);
 const origin=await run('JSON.stringify(cam)');
 const apply=n=>page.evaluate(n=>{
    if(!$('ui-auto'))settings();
    if(!n)$('ui-reset').click();
    else{
      if($('ui-auto').checked)$('ui-auto').click();
      $('ui-range').value=n;
      $('ui-range').dispatchEvent(new Event('input'));
    }
    $('modal').close();
 },n);
 await apply(150);await frame();
 assert.equal(await run("parseFloat(getComputedStyle($('lp-help')).fontSize)"),19.5);
 await apply(0);await frame();
 const cases=[[1280,720],[1920,1080],[2560,1440],[3840,2160],[2560,1080],[3440,1440],[5120,1440],[1440,900],[1024,768],[1377,853]];
 for(const [x,y] of cases){
 for(const d of [1,1.25,1.5,2]){
  await metrics(x,y,d);
  await page.waitForFunction(([x,y,d])=>innerWidth===Math.round(x/d)&&innerHeight===Math.round(y/d)&&devicePixelRatio===d,[x,y,d]);
  await run("dispatchEvent(new Event('resize'));resize()");
  assert.equal(await run('devicePixelRatio'),d);
  console.log('viewport',await run('[innerWidth,innerHeight,devicePixelRatio]'));
  for(const full of [false,true]){
   await run('give({glass:'+!full+'})');
   for(const pct of [0,75,200]){
    await apply(pct);
    await run('resize()');
    const problems=await run(()=>{
      const body=document.body.getBoundingClientRect(), bad=[];
      if(document.body.classList.contains('la-full')&&(body.width!==innerWidth||body.height!==innerHeight))bad.push('full');
      if(body.left<-.6||body.top<-.6||body.right>innerWidth+.6||body.bottom>innerHeight+.6)bad.push('body');
      if(w!==canvas.clientWidth||h!==canvas.clientHeight||canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr))bad.push('canvas');
      const r=canvas.getBoundingClientRect(),p=local({clientX:r.left+31.5,clientY:r.top+13.5});
      if(Math.abs(p.x-31.5)+Math.abs(p.y-13.5)>.02)bad.push('pointer');
      const check=(css,bounds=body)=>{for(const n of document.querySelectorAll(css)){
        let a=n.getBoundingClientRect();if(!a.width||!a.height)continue;
        if(a.left<bounds.left-1||a.right>bounds.right+1||a.top<bounds.top-1||a.bottom>bounds.bottom+1)bad.push(n.id||n.className||n.tagName);
      }};
      check('header,#stage,#la-bar,#la-display,#la-quit,#collapse,#addBtn');
      setFold(false);check('#panel,#collapse');
      const rect=$('panel').getBoundingClientRect(),btn=$('collapse').getBoundingClientRect();
      if(rect.right>btn.left+1)bad.push('panel/button');
      info(raw[0],false);check('#detail');
      const b=$('detail').getBoundingClientRect();
      if(!folded&&rect.right>b.left+1)bad.push('detail/panel');
      closeInfo();setFold(false);
      $('la-display').click();$('lt-appearance').click();
      const dlg=$('modal');check('#modal',{left:0,top:0,right:innerWidth,bottom:innerHeight});
      if(dlg.scrollWidth>dlg.clientWidth+2)bad.push('settings-x');
      dlg.close();
      return bad;
    });
    const row={x,y,d,full,pct,problems};matrix.push(row);if(problems.length){issues.push(row);if(issues.length<9)console.log(row)}
    assert.equal(await run('JSON.stringify(cam)'),origin);
    if(pct)assert.equal(await run('atlasDisplay.scale'),pct/100);
   }
  }
 }
 console.log('done',x,y,matrix.length);
 }
 await metrics(1280,720,1);await page.reload();await page.waitForSelector('#la-bar');
 assert.equal(await run('atlasDisplay.scale'),2);await apply(0);
 await run('give({visible:true});for(let i=0;i<60;i++){give({visible:false});give({visible:true})}');
 assert.equal(await page.locator('#la-bar').count(),1);
 assert.equal(await page.locator('#map').count(),1);
 await metrics(1920,1080,1);await frame();
 for(let i=0;i<24;i++)await metrics(1100+i*30,660+i*15,1);
 await frame();assert(await run('w===canvas.clientWidth&&h===canvas.clientHeight'));
 const web=await browser.newPage({locale:'fr-FR',offline:true,viewport:{width:1024,height:768}});
 web.on('pageerror',e=>errors.push(e.message));
 await web.goto(addr);await web.waitForSelector('#loading',{state:'hidden'});
 await web.evaluate('settings()');await web.click('#ui-auto');
 await web.locator('#ui-range').press('End');await web.reload();await web.waitForSelector('#loading',{state:'hidden'});
 assert.equal(await web.evaluate('atlasDisplay.scale'),2);
 await web.evaluate('settings()');await web.click('#ui-reset');assert(await web.isChecked('#ui-auto'));
 console.log({tested:matrix.length,fail:issues.length,errors});
 assert.deepEqual(errors,[]);assert.equal(issues.length,0);
 }finally{if(process.env.RESULTS)fs.writeFileSync(process.env.RESULTS,JSON.stringify(matrix));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});