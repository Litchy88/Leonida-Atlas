// Adaptateur pour le fichier Atlas.html 2.2 original, exécuté avant son démarrage.
(()=>{
'use strict';
if(window!==top || location.protocol!=='file:' || !location.pathname.endsWith('/Atlas.html'))return;
const data=/*@data*/{};
const conn=window.chrome?.webview;
if(!conn)return;
const send=s=>conn.postMessage(s), key='leonida.inGame.v1', el=id=>document.getElementById(id);
let cfg={radius:0,quiet:true,sound:true,chapter:-1,checked:[],brightness:{SDR:100,HDR:100,Auto:100}};
let player=null,follow=true,target=null,screenMode='Auto',lastPacket='',lastGps=0,member=[],entries=[],indices=new Map(),guideFor=new Map();
let busy=false,linked=false,established=false,cursor=0;
try{
 established=!!localStorage.getItem('leonida.private.v2');
 const saved=localStorage.getItem(key);
 try{cfg={...cfg,...JSON.parse(saved||'{}')}}
 // The next store() overwrites the original, so keep what could not be read.
 catch{localStorage.setItem(key+'.secours',saved)}
}catch{}
cfg.routes=Array.isArray(cfg.routes)?cfg.routes:[];
const store=()=>{try{localStorage.setItem(key,JSON.stringify(cfg))}catch{pop('Stockage local indisponible')}};
const button=(id,label,pic='')=>'<button id="la-'+id+'">'+(pic?icon(pic,16):'')+'<span>'+label+'</span></button>';
function setLabel(id,s){s=localLabel(s);const label=el('la-'+id).lastElementChild;if(label.textContent!==s)label.textContent=s}
function applyLight(){
 const n=Math.max(40,Math.min(115,Number(cfg.brightness[screenMode])||100));
 document.documentElement.style.setProperty('--la-light',n===100?'none':'brightness('+n+'%)');
 setLabel('display',screenMode+' · '+n+' %');
 if(el('la-lum')){el('la-lum').value=n;el('la-lab').textContent=screenMode+' · '+n+' %'}
}
const defaults={x:.175,y:.175,w:.65,h:.65,lock:false,snap:true,alpha:95,map:100,menus:100,shade:12,speed:100,cap:0};
const win=cfg.win={...defaults,...cfg.win};
let drag=null,tapTime=0,glass=true,prevFrame=0;
function geometry(){
 const ww=innerWidth,hh=innerHeight;
 if(!ww||!hh)return;
 for(const k of ['x','y','w','h'])if(!Number.isFinite(win[k]))win[k]=defaults[k];
 const width=glass?Math.min(ww,Math.max(840,Math.round(win.w*ww))):ww;
 const height=glass?Math.min(hh,Math.max(520,Math.round(win.h*hh))):hh;
 const x=clamp(Math.round(win.x*ww),0,ww-width),y=clamp(Math.round(win.y*hh),0,hh-height);
 const b=document.body;
 Object.assign(b.style,{width:width+'px',height:height+'px',left:x+'px',top:y+'px',opacity:(glass?win.alpha:100)/100});
 atlasDisplay.fit(width,height);
 b.classList.toggle('la-tight',width/atlasDisplay.scale<1260);b.classList.toggle('la-narrow',width/atlasDisplay.scale<990);
 b.classList.toggle('la-lock',win.lock||!glass);
 b.classList.toggle('la-full',width===ww&&height===hh);
 b.style.setProperty('--la-panel',win.menus/100);canvas.style.opacity=win.map/100;
 if(gpsLayer)gpsLayer.style.opacity=canvas.style.opacity;
 document.documentElement.style.background=glass?'rgba(0,0,0,'+win.shade/100+')':'#0a1223';
 if(canvas.clientWidth!==w||canvas.clientHeight!==h)resize();
}
function preset(size){
 if(size<1)win.previous=null;
 Object.assign(win,{w:size,h:size,x:(1-size)/2,y:(1-size)/2});geometry();store()
}
function fullWindow(){
 if(win.lock||!glass)return;
 if(win.w===1&&win.h===1){const before=win.previous;win.previous=null;if(before){Object.assign(win,before);geometry();store()}else preset(.65)}
 else{win.previous={x:win.x,y:win.y,w:win.w,h:win.h};preset(1)}
}
function beginDrag(t,x,y){
 const edge=t?.dataset?.edge||(!t?.closest?.('button,input,textarea,select,a,label,summary')&&t?.closest?.('header,#la-bar')?'move':'');if(!edge||win.lock||!glass)return false;
 const r=document.body.getBoundingClientRect();
 drag={edge,x,y,r};
 return true
}
function shiftWindow(x,y){
 if(!drag)return;
 const {r,edge}=drag,dx=x-drag.x,dy=y-drag.y,W=innerWidth,H=innerHeight;
 let l=r.left,u=r.top,b=r.bottom,v=r.right;
 if(edge==='move'){
  l=clamp(l+dx,0,W-r.width);u=clamp(u+dy,0,H-r.height);
  if(win.snap){l=l<15?0:W-l-r.width<15?W-r.width:l;u=u<15?0:H-u-r.height<15?H-r.height:u}
  v=l+r.width;b=u+r.height;
 }else{
  if(edge.includes('n'))u=clamp(u+dy,0,b-Math.min(H,520));
  if(edge.includes('s'))b=clamp(b+dy,u+Math.min(H,520),H);
  if(edge.includes('w'))l=clamp(l+dx,0,v-Math.min(W,840));
  if(edge.includes('e'))v=clamp(v+dx,l+Math.min(W,840),W);
 }
 Object.assign(win,{x:l/W,y:u/H,w:(v-l)/W,h:(b-u)/H});geometry()
}
function dropWindow(x,y){
 if(!drag)return;
 if(drag.edge==='move'&&Math.hypot(x-drag.x,y-drag.y)<4){
  const now=performance.now();if(tapTime&&now-tapTime<340){fullWindow();tapTime=0}else tapTime=now
 }else tapTime=0;
 drag=null;store()
}
function windowOptions(){
 const range=(id,label,min,max)=>'<label class="la-slider"><span>'+label+'</span><input type="range" min="'+min+'" max="'+max+'" id="lw-'+id+'" value="'+win[id]+'"><b>'+win[id]+' %</b></label>';
 el('la-default').insertAdjacentHTML('beforebegin','<div class="between"><b>Fenêtre</b><button id="lw-reset" class="textbtn">Réinitialiser</button></div>'+
 (glass?'':'<p class="tiny">Transparence WebView2 indisponible. Plein écran de secours.</p>')+
 '<div class="row wrap">'+[50,65,80,100].map(n=>'<button class="btn" data-size="'+n+'">'+n+' %</button>').join('')+'</div>'+
 checkLine('lock','Verrouiller la taille et la position',win.lock)+checkLine('snap','Aimanter aux bords',win.snap)+
 range('alpha','Opacité générale',35,100)+range('map','Carte',30,100)+range('menus','Panneaux',35,100)+range('shade','Assombrir le jeu',0,80)+range('speed','Vitesse souris Atlas',25,200)+
 '<div class="between">Limite de la carte<select class="btn" id="lw-cap">'+[0,30,60,120].map(n=>'<option value="'+n+'" '+(n===win.cap?'selected':'')+'>'+(n?n+' FPS':'Automatique')+'</option>').join('')+'</select></div>'+
 '<div class="row wrap"><button id="lw-day" class="btn">Jour</button><button id="lw-night" class="btn">Nuit</button><button id="lw-layer" class="btn">Icônes et calques</button></div><p class="tiny">Glisse la poignée pour déplacer Atlas. Double-clic pour basculer en plein écran. Raccourcis disponibles dans Commandes et raccourcis.</p><div class="sep"></div>');
 for(const n of el('modal').querySelectorAll('[data-size]'))n.onclick=()=>{if(!win.lock)preset(+n.dataset.size/100)};
 for(const id of ['lock','snap'])el('lt-'+id).onchange=e=>{win[id]=e.target.checked;geometry();store()};
 for(const id of ['alpha','map','menus','shade','speed']){
  const n=el('lw-'+id);
  n.oninput=()=>{win[id]=+n.value;n.nextElementSibling.textContent=n.value+' %';geometry()};n.onchange=store
 }
 el('lw-cap').onchange=e=>{win.cap=+e.target.value;store()};
 el('lw-reset').onclick=()=>{Object.assign(win,defaults,{previous:null});geometry();store();prefs()};
 el('lw-layer').onclick=showLayers;
 for(const [id,index] of [['day',1],['night',2]])el('lw-'+id).onclick=()=>{S.theme=index;save();redraw(true)};
}
function mountWindow(){
 const st=document.createElement('style');st.textContent=`
 body{position:absolute;background:transparent;box-sizing:border-box;box-shadow:0 12px 52px #0007;border-radius:16px;isolation:isolate}
 body.la-full{border-radius:0}
 #stage{background:transparent}
 #panel,#detail,#tools{opacity:var(--la-panel)}
 #la-bar #la-grip{cursor:move;letter-spacing:1px;color:#8aa0be;touch-action:none;padding:7px;min-width:42px}
 #la-grip:before{content:'⠿ ⠿'}
 .la-border{position:absolute;z-index:12;touch-action:none}
 .la-lock .la-border{display:none}
 .la-lock #la-grip{opacity:.35}
 .la-slider{display:grid;grid-template-columns:1fr 38% 55px;gap:8px;align-items:center;margin:15px 0}
 .la-slider input{width:100%;accent-color:var(--mint)}
 .la-slider b{text-align:right;font-size:.86em;color:var(--mint)}
 #modal details>summary{cursor:pointer;color:var(--mint);padding:12px 0}
 #modal select.btn{background:#1b2036;color:white;padding:8px;margin:6px 0}
 .la-tight header{padding:0 12px}
 .la-tight #la-bar{gap:1px;padding:0 8px}
 .la-tight #la-bar button{font-size:12px;padding:7px 6px}
 .la-tight #la-target{display:none}
 .la-tight nav button{padding-inline:7px}
 .la-narrow #la-bar button svg,.la-narrow .logo b,.la-narrow .version{display:none}
 .la-narrow #la-bar #la-grip{min-width:32px}
 .la-narrow .headtools{gap:4px}
 body.la-peek,body.la-peek dialog{opacity:0!important}
 body.la-peek dialog::backdrop{background:none}
 html.la-closed{background:none!important}
 html.la-closed :is(body,dialog,[popover]){opacity:0!important}
 html.la-closed ::backdrop{background:none!important;backdrop-filter:none!important}
 #la-tour{border:1px solid #50d9c744;color:#68ead7!important}
 `;document.head.append(st);
 for(const e of ['n','s','e','w','ne','nw','se','sw']){
  const n=document.createElement('div');n.dataset.edge=e;n.className='la-border';
  const dim=e.length===2?15:6;
  Object.assign(n.style,{cursor:e+'-resize',height:/[ns]/.test(e)?dim+'px':'calc(100% - 30px)',width:/[ew]/.test(e)?dim+'px':'calc(100% - 30px)',[e.includes('s')?'bottom':'top']:/[ns]/.test(e)?'0':'15px',[e.includes('e')?'right':'left']:/[ew]/.test(e)?'0':'15px'});
  document.body.append(n)
 }
 const grip=el('la-grip');grip.dataset.edge='move';grip.title='Déplacer · Double-clic pour agrandir';
 window.addEventListener('pointerdown',e=>{if(!virtual&&e.button===0&&beginDrag(e.target,e.clientX,e.clientY)){e.target.setPointerCapture(e.pointerId);e.preventDefault()}},true);
 window.addEventListener('pointermove',e=>{if(!virtual&&drag)shiftWindow(e.clientX,e.clientY)},true);
 window.addEventListener('pointerup',e=>{if(!virtual)dropWindow(e.clientX,e.clientY)},true);
 window.addEventListener('pointercancel',()=>{drag=null},true);
 window.addEventListener('resize',()=>{
  drag=null;endCard();window.helpAtlas?.(null);document.querySelector('.la-select')?.remove();
  geometry();if(virtual)place();
 });
 window.addEventListener('atlasdisplay',()=>{endMotion();geometry();placeCard();renderLive()});
 window.addEventListener('keydown',e=>{if(binds()[5]&&e.keyCode+(e.ctrlKey?256:0)===binds()[5]&&!e.repeat&&!el('modal').open){e.preventDefault();document.body.classList.add('la-peek')}});
 const clear=()=>{document.body.classList.remove('la-peek');drag=null};
 window.addEventListener('keyup',e=>{if(e.keyCode===binds()[5]%256||e.key==='Control')clear()});
 window.addEventListener('blur',clear);
 geometry()
}

// A tour is a user-selected set of IDs, never a game-save operation.
let trip=null,rev=0,liveSince=0,settingStep=false;
const keysAllowed=[1,3,5,6,7,11];
function tripList(k,atlas=false){
 const guide=guidePoints.filter(p=>p.k===k);
 return guide.length&&!atlas?guide:all.filter(p=>p.k===k&&!isUser(p.id));
}
function tourPoints(t){
 return t.ids.map(id=>getStop(t,id)).filter(p=>p&&!hidden.has(p.id)&&!hidden.has(p.link))
}
function summaryTrip(t){
 const list=tourPoints(t),left=list.filter(p=>!doneStop(t,p));
 return {list,left,count:list.length-left.length};
}
const met=a=>Math.round((a-512)*320);
function sendHud(t,p){
 const c=cardCfg();Object.assign(t,{hx:c.hx,hy:c.hy,hud:c.hud,alpha:c.alpha});
 const {list,count}=summaryTrip(t);
 t.hcCount=count;t.hcTotal=list.length;
 const f=(cfg.miles?16384:0)+(c.size||80)*64+(c.cinema===false?0:32)+(c.mini?16:0)+(t.hud?1:0)+(t.near?2:0)+(t.gps?4:0)+(t.level===0?8:0);
 const photo=t.photos?data.pics[indices.get(p.link||p.id)]||0:0;
 const raw=t.level===1?p.area||zoneOf(p)||'Leonida':p.name||'Étape';
 const name='~'+Array.from(new TextEncoder().encode(Array.from(raw).slice(0,28).join('')),b=>b.toString(16).padStart(2,'0')).join('');
 const minutes=t.steps>=2?Math.ceil(t.elapsed*(list.length-count)/(60000*t.steps)):0;
 t.rev=rev=rev%999999+1;
 send('T'+[rev,met(p.x),-met(p.y),count,list.length,f,t.a,t.b,photo,t.hx,t.hy,minutes,t.alpha,name].join(':'))
}
function pauseTour(finish=false){
 if(!trip)return;
 trip.live=false;trip.finished=finish;if(finish)trip.end=Date.now();
 send(finish?(trip.sound?'T2':'T1'):'TP'+trip.rev);
 store();tourBadge();
}
function tourBadge(){renderLive();
 const t=trip;
 el('la-tour').hidden=!preview&&!t?.live;
 setLabel('tour',preview?'Aperçu · Retour':t?.live?'En cours · '+remain(t).length:'Tournées');
 el('la-tour').classList.toggle('on',!!t?.live);
}
function advance(origin,prefer){
 const t=trip;if(!t||t.run!==S.run)return;
 const {left}=summaryTrip(t);
 if(!left.length){
  if(t.gps&&confirmed?.id===t.id)gameDestination(confirmed,true,true);
  if(visibleApp)el("modal").close();t.id='';pauseTour(true);if(visibleApp)pop('Tournée terminée dans Atlas');return
 }
 const fresh=left.filter(p=>!t.later.includes(p.id));
 let p=left.find(p=>p.id===prefer);
 if(!p){
  if(!fresh.length){t.later=[];p=closest(origin,left.filter(q=>q.id!==t.id))||left[0]}
  else p=t.ordered?fresh[0]:closest(origin,fresh)
 }
 t.live=true;t.finished=false;t.id=p.id;follow=false;
 settingStep=true;
 try{
  sendHud(t,p);store();tourBadge();
  if(visibleApp){el('modal').close();showStage(p);redraw()}
  if(t.gps)gameDestination(p,false,true);
 }finally{settingStep=false}
}
function doStep(op,origin){
 const t=trip;
 if(!t||!t.live||t.run!==S.run)return;
 const p=getStop(t,t.id);
 if(!p||hidden.has(p.id)||hidden.has(p.link)||doneStop(t,p))return advance(origin);
 if(op===1){
  if(t.near&&(!origin||distance(origin,p)*32>60.15)){pop('Approche à moins de 60 m pour valider');return}
  const ids=[p.id,p.link||guideFor.get(p.id)].filter(Boolean);
  t.undo={id:p.id,states:ids.map(id=>[id,done.has(id),S.wins.includes(id)]),album:validSet(p.k)?S.album[+p.k.slice(4)]:null};
  if(p.via)t.visited.push(p.id);else{if(objective(p))checkGoal(p);else done.add(p.id);syncOther(p,false)}
  t.steps++;t.elapsed+=Math.max(0,Date.now()-liveSince);liveSince=Date.now();
  settingStep=true;try{update()}finally{settingStep=false}
 }else if(!t.later.includes(p.id))t.later.push(p.id);
 advance(origin||p)
}
function undoTour(){
 const t=trip,u=t?.undo,p=t&&getStop(t,u?.id);
 if(!u||!p||t.run!==S.run)return;
 if(p.via)t.visited=t.visited.filter(id=>id!==p.id);else if(solved(p)){
  for(const [id,d,v] of u.states){
   if(d)done.add(id);else done.delete(id);
   S.wins=S.wins.filter(x=>x!==id);if(v)S.wins.push(id)
  }
  if(u.album!=null&&S.album[+p.k.slice(4)]===u.album+1)S.album[+p.k.slice(4)]=u.album;
 }
 t.undo=null;t.steps=0;t.elapsed=0;liveSince=Date.now();
 settingStep=true;try{update()}finally{settingStep=false}
 advance(player||p,p.id)
}
function onShortcut(s){
 const m=/^J([1234]):(\d+):(-?\d+):(-?\d+)$/.exec(s);
 if(!m||!trip||trip.rev!==+m[2]||trip.run!==S.run)return;
 if(m[1]==='4'&&!trip.live&&!trip.finished){launchRoute(trip);return}
 if(!trip.live)return;
 if(m[1]==='3'){pauseTour();return}
 if(visibleApp){sendHud(trip,activeStop());store();return}
 doStep(+m[1],{x:512+(+m[3])/320,y:512-(+m[4])/320})
}
function bootTrip(){
 const m=cfg.lastMenu;
 if(m&&['map','saved','progress'].includes(m.tab)){
  tab=m.tab;
  sub=Number.isInteger(m.sub)&&m.sub>=0&&m.sub<groups.length?m.sub:-1;
  perKind=Object.hasOwn(cats,m.perKind)?m.perKind:'';
  directory=['groups','index','pins'].includes(m.directory)?m.directory:'groups';
  panel(true);setFold(!!m.folded)
 }
 initRoutes()
}
const checkLine=(id,text,on)=>'<label class="la-check"><input type="checkbox" id="lt-'+id+'" '+(on?'checked':'')+'>'+text+'</label>';
let preview=null,focusTrip=null,dragIndex=-1;
// Tours, journal and shortcuts travel with the JSON export. Window, brightness
// and pad settings belong to the machine and stay out.
const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const pick=(o,fn)=>Object.fromEntries(Object.entries(o).filter(([,v])=>plain(v)).map(([k,v])=>[k,fn(v,k)]));
function readRoute(r){
 const t=basic(),texts=a=>a.filter(s=>typeof s==='string');
 for(const k of ['uid','label','run'])if(typeof r[k]==='string')t[k]=r[k].slice(0,70);
 for(const k of ['steps','elapsed','level','a','b','hx','hy','alpha','started','end'])if(Number.isFinite(r[k]))t[k]=r[k];
 for(const k of ['hud','photos','gps','near','sound','resume','ordered','finished'])if(typeof r[k]==='boolean')t[k]=r[k];
 for(const k of ['ids','later','visited'])if(Array.isArray(r[k]))t[k]=texts(r[k]);
 if(!levelNames[t.level])t.level=2;
 if(typeof r.id==='string')t.id=r.id;
 if(typeof r.collection==='string')t.collection=r.collection;
 if(plain(r.extra))t.extra=pick(r.extra,(p,id)=>({id,via:true,x:+p.x,y:+p.y,name:String(p.name).slice(0,100)}));
 for(const [id,p] of Object.entries(t.extra))if(!validXY(p))delete t.extra[id];
 t.live=false;return t
}
window.atlasGame={
 save:()=>({routes:cfg.routes,story:cfg.story,reading:cfg.reading,checked:cfg.checked,chapter:cfg.chapter,keys:cfg.keys}),
 load(o){
  if(!plain(o))return;
  if(trip?.live)pauseTour();preview=target=trip=null;
  if(Array.isArray(o.routes))cfg.routes=o.routes.filter(r=>plain(r)&&Array.isArray(r.ids)).map(readRoute);
  if(plain(o.story))cfg.story=pick(o.story,run=>pick(run,m=>({ok:!!m.ok,...(typeof m.title==='string'&&{title:m.title})})));
  if(plain(o.reading))cfg.reading=pick(o.reading,r=>({safe:r.safe!==false}));
  if(Array.isArray(o.checked))cfg.checked=o.checked.filter(Number.isInteger);
  if([-1,0,1,2,3,4,5].includes(o.chapter))cfg.chapter=o.chapter;
  const used=Array.isArray(o.keys)?o.keys.filter(Boolean):[];
  if(o.keys?.length===6&&new Set(used).size===used.length&&o.keys.every((k,i)=>k===0||(k===18&&i===5)||(Number.isInteger(k)&&k!==119&&((k>=112&&k<=123)||(k>=321&&k<=346)))))cfg.keys=o.keys;
  initRoutes();publishKeys();badges()
 }
};
const routes=()=>cfg.routes.filter(r=>r.run===S.run);
const levelNames=['Libre','Exploration','Guidé','Complet'];
const cardKeys=Array.from({length:18}).map((_,i)=>'card'+i);
const getStop=(t,id)=>byId.get(id)||t?.extra?.[id];
const activeStop=()=>trip&&getStop(trip,trip.id);
const doneStop=(t,p)=>p.via?t.visited.includes(p.id):solved(p);
const basic=()=>({uid:savedId(),label:'Ma tournée',ids:[],run:S.run,steps:0,elapsed:0,later:[],visited:[],extra:{},level:2,a:6,b:7,hx:98,hy:16,alpha:95,hud:true,photos:false,gps:true,near:false,sound:true,resume:false,ordered:true,...cfg.tourOpts});
function initRoutes(){
 if(!Array.isArray(cfg.routes))cfg.routes=[];
 if(cfg.hunt?.ids?.length){cfg.routes.push({...basic(),...cfg.hunt,level:cfg.hunt.gps?3:1});delete cfg.hunt}
 for(const t of routes()){
  if(!keysAllowed.includes(t.a))t.a=t.b===6?5:6;
  if(!keysAllowed.includes(t.b))t.b=t.a===7?5:7
 }
 trip=routes().find(t=>t.live)||null;
 if(trip&&!trip.resume)trip.live=false;
 if(trip?.live){
  const p=activeStop();liveSince=Date.now();
  if(p&&!doneStop(trip,p)){sendHud(trip,p);if(visibleApp)showStage(p)}
  else pauseTour()
 }
 store();tourBadge()
}
function showStage(p){
 if(!p||!trip)return;
 if(trip.level<2){closeInfo();return}
 if(p.via){closeInfo();center(p.x,p.y,14)}else info(p,true)
}
function launchRoute(t,prefer){
 if(!summaryTrip(t).left.length){pop('Toutes les étapes disponibles sont validées');return}
 if(trip?.live&&trip!==t)pauseTour();
 trip=t;preview=null;liveSince=Date.now();t.started=t.started||Date.now();t.finished=false;
 advance(player||cam,prefer||t.id)
}
function routeStop(t){
 if(t===trip){
  const destination=latest?.p||confirmed;
  if(t.gps&&destination?.id===t.id&&gpsOwner===t.uid)gameDestination(destination,true,true);
  if(t.live)pauseTour();trip=null;send('T0')}
 if(t===preview)preview=null;
 cfg.routes=cfg.routes.filter(r=>r!==t);store();tourBadge();redraw();tourPanel()
}
function albumLine(){
 const {total,completed}=albumSummary();
 return '<div class="la-album"><b>'+total+' / 480 cartes</b><span>'+completed+' / 18 séries</span><span>Objectif 100 % · '+Math.min(15,completed)+' / 15</span></div>'
}
function routeModal(title,html){
 modal(title,html);el('modal').classList.add('la-planner');
}
function routeBtn(id,label,cls='btn'){return '<button id="lt-'+id+'" class="'+cls+'">'+label+'</button>'}
const wire=(id,fn)=>{const b=el('lt-'+id);if(b)b.onclick=fn};
const remain=t=>summaryTrip(t).left;
const statusOf=t=>t.finished?'Terminée':t.live?'En cours':t.started||t.id?'En pause':'Prête';
function tourPanel(){
 const rows=routes().sort((a,b)=>Number(!!b.live)-Number(!!a.live));
 let markup=toolsRow()+'<div style="display:flex;justify-content:center;margin:12px 0">'+routeBtn('new','＋ Créer une tournée','primary')+'</div>';
 for(const status of ['En cours','Prête','En pause','Terminée']){
  const list=rows.filter(t=>statusOf(t)===status);if(!list.length)continue;
  markup+='<h3>'+({Prête:'Prêtes à partir',Terminée:'Historique'}[status]||status)+'</h3>';
  for(const t of list){
   const {count,list:items}=summaryTrip(t),i=rows.indexOf(t);
   markup+='<div class="nextBox"><div class="between"><b class="cut">'+esc(t.label)+'</b><span class="mint">'+count+' / '+items.length+'</span></div>'+trackBar(count,Math.max(items.length,1),'#54edd6')+
   '<span class="tiny">'+(t.collection&&cats[t.collection]?esc(cats[t.collection][0])+' · ':'')+levelNames[t.level]+' · '+(t.finished&&t.end?new Date(t.end).toLocaleDateString('fr-FR')+' · '+Math.round(t.elapsed/60000)+' min':t.live?keyName(binds()[0])+' pour valider · '+keyName(binds()[1])+' pour reporter':'Progression enregistrée')+'</span><div class="split">'+
   routeBtn('open'+i,t.live?'Étape et options':'Voir et modifier')+(!t.finished?routeBtn('go'+i,t.live?'Pause':t.id?'Reprendre':'Commencer','primary'):'')+'</div></div>'
  }
 }
 if(!rows.length)markup+='<p>Prépare une série ou choisis tes étapes sur la carte. Tu pourras commencer maintenant ou retrouver ta tournée ici plus tard.</p>';
 if(S.trips.length)markup+='<h3>Tracés de Mes lieux</h3>'+S.trips.map((r,i)=>routeBtn('import'+i,'Importer · '+esc(r.name),'btn wide')).join('');
 routeModal('Tournées',markup+routeBtn('tracks','Gérer les tracés','btn wide'));activateRow();wire('tracks',tracks);
 wire('new',()=>builder(perKind));
 rows.forEach((t,i)=>{wire('open'+i,()=>details(t));wire('go'+i,()=>{if(t.live){pauseTour();tourPanel()}else launchRoute(t)})});
 S.trips.forEach((r,i)=>wire('import'+i,()=>importPath(r)));
}
function importPath(r){
 const t=basic();t.label=r.name;
 for(const pt of r.pts){
  if(byId.has(pt.id)){t.ids.push(pt.id);continue}
  const id='via-'+savedId();t.extra[id]={id,via:true,x:pt.x,y:pt.y,name:'Étape libre '+(t.ids.length+1)};t.ids.push(id)
 }
 t.ids=[...new Set(t.ids)];cfg.routes.push(t);store();details(t)
}
function builder(k='',start=''){
 const kinds=Object.keys(cats).filter(n=>n==='meditation'||cats[n][1]===5||guidePoints.some(p=>p.k===n)||goals.some(g=>g.keys.includes(n)));
 if(k&&cats[k]&&!kinds.includes(k))kinds.unshift(k);
 if(!['cards','stunts','scans','styles','books','mix','shown',...kinds].includes(k))k='flamingo';
 const bundles={cards:cardKeys,stunts:['stunt','knife','bridge','base'],scans:['curious','peewee','noflusher','waimon','sculpt'],books:['magazine','bookswap'],styles:['stylemag','watch','tatmag']};
 const choices=[['stunts','Toutes les cascades · 397'],['scans','Scans WAiNK · guide'],['books','Lectures · guide'],['styles','Styles et montres · guide'],['cards','Toutes les cartes · 480'],['mix','Plusieurs collections'],['shown','Repères actuellement visibles'],...kinds.map(n=>[n,cats[n][0]])];
 const zone=S.zone||byId.get(start)?.area||'';
 routeModal('Créer une tournée','<label class="label" for="lt-picker">Collection sélectionnée</label><button class="btn wide mint" id="lt-picker" aria-expanded="false"></button><div id="lt-options" hidden><input class="field wide" id="lt-search" placeholder="Rechercher une collection…" aria-label="Rechercher une collection"><div class="la-list" id="lt-results"></div></div><select hidden id="lt-kind">'+choices.map(([id,n])=>'<option value="'+esc(id)+'" '+(id===k?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'+
 '<div id="lt-mix" class="la-list">'+kinds.map(n=>'<label class="la-check"><input type="checkbox" value="'+esc(n)+'" '+(enabled.has(n)?'checked':'')+'>'+esc(cats[n][0])+'</label>').join('')+'</div>'+
 '<div class="split"><div><label class="label" for="lt-area">Secteur</label><select id="lt-area" class="btn wide"><option value="">Tout Leonida</option>'+[...new Set([zone,...zones.map(z=>z.name)])].filter(Boolean).map(z=>'<option '+(z===S.zone?'selected':'')+'>'+esc(z)+'</option>').join('')+'</select></div><div><label class="label" for="lt-limit">Nombre d’étapes</label><input id="lt-limit" type="number" min="1" class="field wide" placeholder="Toutes"></div></div>'+
 '<label class="label" for="lt-title">Nom de la tournée</label><input id="lt-title" class="field wide" maxlength="70">'+
 '<div class="la-levels">'+levelNames.map((l,i)=>routeBtn('level'+i,l)).join('')+'</div><p id="lt-desc" class="tiny"></p>'+
 '<div class="nextBox"><b class="mint" id="lt-count"></b><span id="lt-first" class="tiny"></span></div>'+
 '<p class="tiny">Les étapes déjà validées et les lieux masqués sont exclus. Ordre conseillé à vol d’oiseau. Tu peux modifier la liste avant de commencer.</p>'+
 '<div class="split">'+routeBtn('save','Enregistrer')+routeBtn('start','Commencer','primary')+'</div>'+routeBtn('edit','Personnaliser les étapes','textbtn wide')+routeBtn('back','Mes tournées','textbtn wide'));
 let items=[],level=2,autoName='';
 const picker=el('lt-picker'),options=el('lt-options'),search=el('lt-search'),results=el('lt-results');
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const emblem=id=>icon(({stunts:'car',cards:'layers',mix:'layers',shown:'pin',books:'book',scans:'focus'})[id]||cats[id]?.[2]||'route',17);
 function listOptions(){
  const rows=choices.filter(([id,n])=>fold(n).includes(fold(search.value)));
  results.innerHTML=rows.map(([id,n])=>'<button type="button" class="btn wide" aria-pressed="'+(k===id)+'" data-collection="'+esc(id)+'">'+emblem(id)+esc(n)+(k===id?' ✓':'')+'</button>').join('')||'<p>Aucun résultat</p>';
  results.scrollTop=0
 }
 function toggleList(show){
  options.hidden=!show;picker.setAttribute('aria-expanded',String(show));
  if(show){search.value='';listOptions();search.focus({preventScroll:true})}
 }
 picker.onclick=()=>toggleList(options.hidden);
 search.oninput=listOptions;
 search.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();toggleList(false);picker.focus()}else if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}};
 results.onclick=e=>{const b=e.target.closest('[data-collection]');if(!b)return;el('lt-kind').value=b.dataset.collection;toggleList(false);refreshBuilder()};

 function refreshBuilder(){
  k=el('lt-kind').value;
  const area=el('lt-area').value,amount=+el('lt-limit').value;
  el('lt-mix').hidden=k!=='mix';
  const keys=Object.hasOwn(bundles,k)?bundles[k]:k==='mix'?[...el('lt-mix').querySelectorAll('input:checked')].map(n=>n.value):[k];
  const pool=k==='shown'?visible.map(p=>validSet(p.k)&&guideFor.has(p.id)?byId.get(guideFor.get(p.id)):p):keys.flatMap(n=>tripList(n));
  const usable=pool.filter(p=>!hidden.has(p.id)&&!hidden.has(p.link)&&!solved(p)&&(!area||p.area===area||zoneOf(p)===area));
  const first=usable.find(p=>p.id===start||p.link===start)||closest(player||cam,usable);
  items=first?[first,...chain(first,usable.filter(p=>p!==first),amount>0?Math.floor(amount)-1:usable.length)]:[];
  el('lt-title').placeholder=el('lt-kind').selectedOptions[0].textContent+(area?' · '+area:'');
  picker.innerHTML=emblem(k)+esc(el('lt-kind').selectedOptions[0].textContent)+' · Modifier';
  const title=el('lt-title');
  if(!title.value.trim()||title.value===autoName)title.value=title.placeholder;
  autoName=title.placeholder;
  el('lt-count').textContent=items.length+' étape'+(items.length===1?'':'s')+' sur '+usable.length+' disponibles';
  el('lt-first').textContent=first?(level>=2?'Départ · '+first.name:level===1?'Secteur · '+(first.area||zoneOf(first)||'Leonida'):'Validation manuelle'):'Aucun objectif restant avec ces critères';
  for(const id of ['save','edit','start'])el('lt-'+id).disabled=!items.length;
  el('lt-start').textContent=level>=2?'Commencer avec GPS':'Commencer sans GPS'
 }
 function setLevel(i){
  level=i;levelNames.forEach((_,n)=>el('lt-level'+n).classList.toggle('chosen',n===i));
  el('lt-desc').textContent=['Compteur seul. Aucune destination envoyée.','Secteur et distance dans le suivi, sans GPS.','Chaque validation envoie l’étape suivante au GPS du jeu.','Guidage GPS, photos disponibles et indices sur demande.'][i];refreshBuilder()
 }
 function commitRoute(mode){
  if(!items.length)return;
  const t={...basic(),collection:k,label:el('lt-title').value.trim()||el('lt-title').placeholder,level,gps:level>=2,photos:level===3,ids:items.map(p=>p.id)};
  cfg.routes.push(t);store();
  if(mode==='start')launchRoute(t);else if(mode==='edit')details(t);else tourPanel()
 }
 for(const id of ['kind','area','mix'])el('lt-'+id).onchange=refreshBuilder;
 el('lt-limit').oninput=refreshBuilder;
 levelNames.forEach((_,i)=>wire('level'+i,()=>setLevel(i)));setLevel(level);
 for(const id of ['save','edit','start'])wire(id,()=>commitRoute(id));
 wire('back',tourPanel)
}
function details(t,offset=0){
 focusTrip=t;
 const {list,left,count}=summaryTrip(t),p=left.find(q=>q.id===t.id)||left[0],next=left.find(q=>q!==p);
 const desc=q=>t.level===1?q.area||zoneOf(q)||'Leonida':q.name;
 const snapshot=q=>t.level===3&&q&&pictureId(q)?picture(q,true):'';
 routeModal('Ma tournée','<div class="between">'+routeBtn('back','‹ Tournées','textbtn')+'<b class="mint">'+statusOf(t)+' · '+count+' / '+list.length+'</b></div>'+
 '<input class="field wide" maxlength="70" id="lt-name" aria-label="Renommer la tournée" value="'+esc(t.label)+'">'+
 (p?'<div class="nextBox"><div class="row">'+snapshot(p)+'<b>'+esc(desc(p))+'</b></div>'+
 (next?'<div class="row tiny">'+snapshot(next)+'Ensuite · '+esc(desc(next))+'</div>':'')+
 (t.live?'<div class="split">'+routeBtn('ok','Valider et passer','primary')+routeBtn('skip','Reporter')+'</div>'+routeBtn('again',t.gps?'Renvoyer au GPS du jeu':'Étape actuelle','btn wide'):'')+
 '<div class="split">'+routeBtn('begin',t.live?'Pause':t.id?'Reprendre':'Commencer','primary')+routeBtn('preview','Aperçu numéroté')+'</div></div>':'<p>Aucune étape restante dans cette liste.</p>')+
 (t.undo?routeBtn('undo','Annuler la dernière validation','textbtn wide'):'')+
 toolsRow()+'<details><summary>Assistance et options</summary><select class="btn wide" id="lt-level">'+levelNames.map((l,i)=>'<option value="'+i+'" '+(i===t.level?'selected':'')+'>'+l+(i>=2?' · GPS':' · sans GPS')+'</option>').join('')+'</select>'+
 checkLine('near','Exiger une distance de 60 m',t.near)+checkLine('sound','Son de fin',t.sound)+checkLine('resume','Reprendre à la prochaine ouverture après redémarrage',t.resume)+
 routeBtn('apply','Appliquer les options','btn wide')+'</details>'+
 '<div class="between"><b>Étapes restantes</b>'+routeBtn('sort','Recalculer depuis moi','textbtn')+'</div>'+
 '<div class="la-list" id="lt-list">'+left.map((q,i)=>'<div class="row la-step" data-pos="'+i+'"><button class="btn" data-drag="'+i+'" title="Déplacer">⠿ '+(i+1)+'</button><span class="cut fill">'+esc(desc(q))+'</span><button class="btn" data-move="-1">↑</button><button class="btn" data-move="1">↓</button><button class="btn" data-move="0" title="Retirer de la tournée">×</button></div>').join('')+'</div>'+
 '<p class="tiny">Glisse le numéro pour réordonner. Pour ajouter un lieu, ouvre sa fiche sur la carte.</p><div class="split">'+routeBtn('map','Retour à la carte')+routeBtn('delete','Supprimer')+'</div>');
 activateRow();wire('map',()=>el('modal').close());wire('back',tourPanel);
 el('lt-name').onchange=e=>{t.label=e.target.value.trim()||t.label;store()};
 wire('delete',()=>confirmBox('Supprimer la tournée ?','Les objets validés resteront dans ta progression. Atlas retirera son point GPS si le jeu confirme qu’il est encore actif.',()=>{el('modal').close();routeStop(t)},'Supprimer'));
 wire('apply',()=>{
  const before=t.gps;t.level=+el('lt-level').value;t.gps=t.level>=2;t.photos=t.level===3;
  for(const id of ['near','resume','sound'])t[id]=el('lt-'+id).checked;
  if(t.live&&p){sendHud(t,p);if(!before&&t.gps)gameDestination(p,false,true);if(before&&!t.gps&&confirmed?.id===p.id)gameDestination(confirmed,true,true)}
  store();details(t)
 });
 wire('begin',()=>{if(t.live){pauseTour();details(t)}else launchRoute(t)});
 wire('again',()=>{if(t.gps&&p)gameDestination(p,false,true);else launchRoute(t,t.id)});wire('ok',()=>{if(t.near&&(!player||distance(player,p)*32>60)){el('lt-ok').textContent='Approche à 60 m';return}doStep(1,player||cam)});
 wire('skip',()=>doStep(2,player||cam));
 wire('undo',()=>{if(trip?.live&&trip!==t)pauseTour();trip=t;undoTour()});
 wire('preview',()=>{preview=t;el('modal').close();closeInfo();cancelMode();setFold(true);fit(left);tourBadge();redraw()});
 wire('sort',()=>{if(!player){el('lt-sort').textContent='Position indisponible';return}
  t.ids=[...list.filter(q=>doneStop(t,q)),...chain(player,left,left.length)].map(q=>q.id);t.later=[];if(!t.live)t.id='';store();details(t)});
 const pane=el('lt-list');pane.scrollTop=offset;
 pane.onclick=e=>{const b=e.target.closest('[data-move]');if(!b)return;
  const i=+b.closest('[data-pos]').dataset.pos,delta=+b.dataset.move;
  moveStop(i,i+delta,!delta)
 };
 pane.moveStop=moveStop;
 function moveStop(i,j,remove=false){
  if(!left[i]||!left[j]||(!remove&&i===j))return;
  if(t.live&&left[i].id===t.id&&remove){el('lt-begin').textContent='Pause avant retrait';return}
  const idx=t.ids.indexOf(left[i].id),dest=t.ids.indexOf(left[j].id);
  const [id]=t.ids.splice(idx,1);if(!remove)t.ids.splice(dest,0,id);
  if(!t.live)t.id='';t.ordered=true;t.later=[];store();details(t,pane.scrollTop);tourBadge();redraw()
 }
}
function addTo(p){
 const list=routes().filter(t=>!t.finished);
 routeModal('Ajouter à une tournée',list.map((t,i)=>routeBtn('add'+i,esc(t.label),'btn wide')).join('')+routeBtn('draft','Nouvelle liste personnalisée','primary wide'));
 function add(t){
  if(!t.ids.some(id=>id===p.id||id===p.link||id===guideFor.get(p.id)))t.ids.push(validSet(p.k)?guideFor.get(p.id)||p.id:p.id);
  store();details(t)
 }
 list.forEach((t,i)=>wire('add'+i,()=>add(t)));
 wire('draft',()=>{const t=basic();cfg.routes.push(t);add(t)})
}
function paintRoute(){
 const t=preview||trip;if(!t||t.run!==S.run||(!preview&&(!t.live||t.level<2)))return;
 const path=preview?remain(t):[activeStop()].filter(Boolean);if(!path.length)return;
 ctx.save();
 if(preview&&path.length>1){
  ctx.beginPath();for(const q of path){const v=project(q);ctx.lineTo(v.x,v.y)}
  ctx.strokeStyle='#121627';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#54edd6';ctx.lineWidth=2;ctx.stroke()
 }
 const occupied=new Set();
 path.forEach((q,i)=>{
  const {x,y}=project(q),cell=Math.floor(x/32)+':'+Math.floor(y/28);
  if(x<0||x>w||y<0||y>h||occupied.has(cell))return;occupied.add(cell);
  ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fillStyle='#11162b';ctx.fill();ctx.strokeStyle='#52f1d8';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 12px Outfit, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(preview?String(i+1):'◎',x,y)
 });ctx.restore()
}
function mountPlanner(){
 const original=panel,origModal=modal,progressOld=progressV2;
 modal=(...a)=>{el('modal').classList.remove('la-planner');return origModal(...a)};
 progressV2=()=>albumLine()+'<details class="nextBox"><summary>Repères du guide et seuils des 100 %</summary><p class="tiny">Les repères ne correspondent pas toujours à des objets uniques. Les seuils restent indicatifs.</p>'+[
 ['Flamants roses',125,100],['Cascades',397,300],['Découvertes sous-marines',33,33],['Scans WAiNK',108,100],['Lectures',34,30],['Styles et montres',73,70],['Méditations',11,15],['Playlists',7,2]
 ].map(([label,n,g])=>'<p class="tiny"><b>'+label+'</b><br>'+n+' repères · objectif '+g+(n<g?' · couverture partielle':'')+'</p>').join('')+'</details>'+progressOld();
 panel=(...args)=>{original(...args);navTour()};
 function navTour(){
  if(el('la-main'))return;
  el('nav').insertAdjacentHTML('beforeend',button('main','Tournées','route'));
  el('la-main').onclick=tourPanel
 }
 navTour();
 const css=document.createElement('style');css.textContent=`
 #modal.la-planner{width:min(565px,94vw);max-height:88vh;overflow:auto}
 .la-planner .nextBox,.la-planner h3,.la-planner .wide,.la-planner .split{margin:8px 0}
 .la-album,.la-levels{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0}
 .la-album{background:#56edd611;color:#78eed9;border:1px solid #51dbc333;padding:12px;border-radius:12px;font-size:.86rem;justify-content:space-between}
 .la-levels button{flex:1}
 .la-list{max-height:225px;overflow:auto}
 .la-step{padding:5px 0;border-bottom:1px solid var(--line)}
 .la-step button{padding:6px;min-width:30px}
 .la-step [data-drag]{cursor:grab;touch-action:none}
 .la-step.here{background:#53ecd529}
 #la-route button{font-size:.87rem;padding:8px}
 #la-route #la-pin{color:var(--pink)}#la-way{color:var(--mint)}
 #la-bar #la-tour[hidden]{display:none}
 .la-narrow nav button{gap:3px;padding:4px;font-size:13px}
 .la-narrow #addBtn span,.la-narrow nav svg{display:none}
 `;document.head.append(css);
 const oldAction=action;
 action=(a,id,b)=>{
  const p=byId.get(id),q=activeStop();
  if(trip?.live&&p&&q&&[q.id,q.link,guideFor.get(q.id)].includes(id)&&(['win','quickCheck','nextCheck'].includes(a)||(a==='done'&&!objective(q)))){
   if(trip.near&&(!player||distance(player,q)*32>60)){pop('Approche à 60 m pour valider');return}
   doStep(1,player||cam);return
  }
  return oldAction(a,id,b)
 };
 tourDialog=(k='',id='')=>builder(k||scopeKind||'shown',id);
 const saveOriginal=saveTrip;
 saveTrip=()=>{
  saveOriginal();const form=el('saveForm');if(!form)return;const fn=form.onsubmit;
  form.onsubmit=e=>{const n=S.trips.length;fn(e);if(S.trips.length>n)importPath(S.trips.at(-1))}
 };
 window.addEventListener('pointerdown',e=>{if(!virtual&&e.target.dataset?.drag!==undefined){dragIndex=+e.target.dataset.drag;e.preventDefault()}},true);
 window.addEventListener('pointerup',e=>{if(!virtual&&dragIndex>=0)dropStep(e.clientX,e.clientY)},true);
}
function dropStep(x,y){
 const i=dragIndex;dragIndex=-1;const row=document.elementFromPoint(x,y)?.closest('[data-pos]');
 if(row)el('lt-list')?.moveStop(i,+row.dataset.pos)
}

const defaultKeys=[112,113,114,333,123,18];
const commands=['Valider','Reporter','Pause et reprise','Changer de souris','Fermeture de secours','Masquer temporairement'];
if(['117,118,120','112,113,120'].includes(cfg.keys?.slice(0,3).join())&&!cfg.keysVersion&&!cfg.keys.slice(3).some(k=>[112,113,114].includes(k)))cfg.keys.splice(0,3,112,113,114);
if(cfg.keys?.[3]===121&&cfg.keysVersion!==33){
 const replacement=[333,330,331,336].find(k=>!cfg.keys.includes(k));
 if(replacement)cfg.keys[3]=replacement
}
// Keep explicit user bindings. The host chooses the safe default on each open.
cfg.keys111=true;cfg.keysVersion=33;
const binds=()=>cfg.keys||defaultKeys;
function keyName(n){
 return n===0?'Désactivé':n===18?'Alt':(n>=256?'Ctrl + ':'')+(n%256>=112?'F'+(n%256-111):String.fromCharCode(n%256))
}
function publishKeys(){send('K'+binds().map(i=>String(i).padStart(3,'0')).join(''))}
const cardCfg=()=>cfg.card||(cfg.card={hud:trip?.hud??true,hx:trip?.hx??98,hy:trip?.hy??16,alpha:trip?.alpha??95});
let cardDrag=null;
function refreshCard(){
 const c=cardCfg();
 if(trip?.live&&activeStop())sendHud(trip,activeStop());
 renderLive();store()
}
function dims(){
 const c=cardCfg(),w=c.mini?232:420,h=c.mini?50:154;
 c.size=clamp(Number(c.size)||80,50,150);
 return {w,h,s:Math.min(innerWidth/w,innerHeight/h,clamp(innerHeight/1080,.85,2)*(c.size||80)/100)}
}
function positionHud(n){
 const {w,h,s}=dims(),c=cardCfg();
 c.hx=Number.isFinite(c.hx)?clamp(c.hx,0,100):98;
 c.hy=Number.isFinite(c.hy)?clamp(c.hy,0,100):16;
 Object.assign(n.style,{transform:'scale('+s+')',left:((innerWidth-w*s)*c.hx/100)+'px',top:((innerHeight-h*s)*c.hy/100)+'px',opacity:c.alpha/100});
 n.classList.toggle('hc-mini',!!c.mini)
}
function placeCard(){
 const n=el('hc-card');if(!n||!el('modal').open)return;
 positionHud(n);
 const c=cardCfg(),bar=el('hc-tools');
 bar.style.top=c.hy>50?'12px':'auto';bar.style.bottom=c.hy>50?'auto':'12px';
 el('hc-size').value=c.size||80;el('hc-scale').textContent=(c.size||80)+' %';
 n.style.cursor=c.locked?'default':'grab';el('hc-grip').hidden=!!c.locked;
 for(const id of ['hc-size','hc-reset'])el(id).disabled=!!c.locked
}
function moveCard(x,y){
 if(!cardDrag||cardCfg().locked)return;
 const d=cardDrag,c=cardCfg();
 if(d.scale)c.size=clamp(Math.round(d.size*(1+(x-d.start)/d.width)),50,150);
 const {w,h,s}=dims();
 c.hx=clamp(Math.round(100*(d.scale?d.l:x-d.x)/Math.max(1,innerWidth-w*s)),0,100);
 c.hy=clamp(Math.round(100*(d.scale?d.t:y-d.y)/Math.max(1,innerHeight-h*s)),0,100);
 if(d.live)positionHud(d.live);else placeCard()
}
function startCard(x,y,scale=false,live=null){
 if(cardCfg().locked)return;
 const r=(live||el('hc-card')).getBoundingClientRect();
 cardDrag={live,x:x-r.left,y:y-r.top,scale,size:cardCfg().size||80,start:x,l:r.left,t:r.top,width:r.width}
}
function endCard(){if(cardDrag){cardDrag=null;refreshCard()}}
function cardMarkup(p){
 const c=cardCfg(),n=p?trip.hcCount:17,total=p?trip.hcTotal:125;
 const dist=p&&trip.level===0?'Libre':p&&player?atlasDistance(distance(player,p)*32):p?'—':'420 m';
 const progress=n+' / '+total;
 if(c.mini)return '<strong>'+dist+'</strong><b>'+progress+'</b>';
 const name=p?(trip.level===1?p.area||zoneOf(p)||'Leonida':p.name):'Flamant rose · Vice City';
 const sample=p&&trip.photos&&pictureId(p)?picture(p,true):'';
 return '<div class="between"><b><i></i> Tournée</b><strong>'+progress+'</strong></div><div class="hc-progress"><div style="width:'+100*n/total+'%"></div></div><div class="hc-body">'+sample+'<div class="fill cut"><strong class="cut">'+esc(name)+'</strong><div><b>'+dist+'</b><span>'+(p?(confirmed?.id===p.id?'GPS confirmé':'En cours'):'Aperçu')+'</span></div></div></div><div class="hc-keys">'+[0,1,2].map(i=>'<div><b>'+esc(i===2?'F8':binds()[i]?keyName(binds()[i]).replaceAll(' ',''):'Off')+'</b>'+['Valider','Reporter','Atlas'][i]+'</div>').join('')+'</div>'
}
function renderLive(){
 const n=el('hc-live');if(!n)return;
 const p=visibleApp&&trip?.live&&cardCfg().inside&&!el('modal').open&&activeStop();
 if(n.hidden===!!p)n.hidden=!p;
 if(!p)return;
 n.classList.toggle('hc-unlocked',!cardCfg().locked);
 // Only update the distance string when driving. Recreating the photo and
 // all shortcut nodes for every GPS update causes avoidable layout work.
 const html=cardMarkup(p);
 if(n.last!==html){
  const next=html.replace(/(<div><b>)[^<]*(<\/b><span>)/,'$1$2');
  const label=n.querySelector('.hc-body .fill b');
  if(label&&n.layout===next){
   label.textContent=trip.level===0?'Libre':player?atlasDistance(distance(player,p)*32):'—'
  }else n.innerHTML=html;
  n.last=html;n.layout=next
 }
 positionHud(n)
}
function editCard(){
 const c=cardCfg(),p=trip?.live?activeStop():null;
 modal('Personnaliser le suivi','');
 const m=el('modal');m.classList.add('hc-layout');renderLive();
 m.innerHTML='<div id="hc-card" class="hc-widget"><div id="hc-grip" title="Glisser pour redimensionner">◢</div></div>'+
 '<div id="hc-tools"><label>Taille <input id="hc-size" type="range" min="50" max="150"><b id="hc-scale"></b></label><label>Opacité <input id="hc-alpha" type="range" min="40" max="100" value="'+c.alpha+'"></label><button class="btn" id="hc-reset">Recentrer</button><button class="primary" id="hc-end">Terminé</button><div class="hc-options">'+
 [['hud','En jeu'],['inside','Dans Atlas'],['mini','Minimaliste'],['locked','Verrouiller'],['cinema','Masquer en cinématique']].map(([k,l])=>checkLine(k,l,k==='cinema'?c[k]!==false:c[k])).join('')+'</div></div>';
 const card=el('hc-card'),grip=el('hc-grip');
 function paint(){card.innerHTML=cardMarkup(p);card.append(grip);placeCard()}
 for(const k of ['hud','inside','mini','locked','cinema'])el('lt-'+k).onchange=e=>{c[k]=e.target.checked;paint();store()};
 for(const k of ['size','alpha'])el('hc-'+k).oninput=e=>{if(!e.target.disabled)c[k]=+e.target.value;placeCard()};
 el('hc-reset').onclick=()=>{if(!c.locked){c.hx=50;c.hy=50;placeCard()}};
 el('hc-end').onclick=()=>{refreshCard();m.close()};
 card.onpointerdown=e=>{if(!virtual&&e.button===0){startCard(e.clientX,e.clientY,e.target===grip);card.setPointerCapture(e.pointerId);e.preventDefault()}};
 card.onpointermove=e=>{if(!virtual)moveCard(e.clientX,e.clientY)};
 card.onpointerup=card.onpointercancel=endCard;
 m.addEventListener('close',()=>{endCard();m.classList.remove('hc-layout');refreshCard()},{once:true});
 paint()
}
function toolsRow(){
 return '<div class="hc-row"><button id="hc-toggle" class="btn"></button><button id="hc-inside" class="btn"></button><button class="btn" style="grid-column:1/-1" id="hc-place">Personnaliser le suivi</button></div>'
}
function activateRow(){
 for(const [id,k,name] of [['hc-toggle','hud','En jeu'],['hc-inside','inside','Dans Atlas']]){
  const b=el(id),c=cardCfg();
  const paint=()=>{b.textContent=name+' · '+(c[k]?'Visible':'Masqué');b.setAttribute('aria-pressed',String(!!c[k]))};
  b.onclick=()=>{c[k]=!c[k];paint();refreshCard()};paint()
 }
 el('hc-place').onclick=editCard
}
function commandBox(){
 const options=[0,...Array.from({length:12},(_,i)=>112+i).filter(i=>i!==119),...Array.from({length:26},(_,i)=>321+i)];
 modal('Commandes','<div class="between"><b>Ouvrir ou fermer Atlas</b><b class="mint">F8 · fixe</b></div>'+commands.map((n,i)=>'<label class="between hc-key">'+n+'<select class="btn" id="kb'+i+'">'+(i===5?[18,...options]:options).map(v=>'<option value="'+v+'" '+(binds()[i]===v?'selected':'')+'>'+keyName(v)+([116,117,120,121].includes(v)?' · VODKA':[113,115].includes(v)?' · VISE':'')+'</option>').join('')+'</select></label>').join('')+
 '<p class="tiny">VISE peut utiliser F2, F4 et F6. VODKA utilise F5, F6, F9 et F10.</p><p id="kb-error" class="pink"></p><div class="split">'+routeBtn('resetkeys','Par défaut')+routeBtn('savekeys','Enregistrer','primary')+'</div>');
 wire('resetkeys',()=>defaultKeys.forEach((v,i)=>el('kb'+i).value=v));
 wire('savekeys',()=>{
  const vals=commands.map((_,i)=>+el('kb'+i).value);
  if(new Set(vals.filter(Boolean)).size!==vals.filter(Boolean).length){el('kb-error').textContent='Deux actions partagent la même touche.';return}
  cfg.keys=vals;store();publishKeys();el('modal').close();pop('Raccourcis enregistrés')
 })
}
function tracks(){
 modal('Tracés sur la carte','<p>Les tracés enregistrés sont indépendants du GPS et de tes validations.</p>'+routeBtn('hideall','Masquer tous les tracés','primary wide')+S.trips.map((t,i)=>'<div class="nextBox"><b>'+esc(t.name)+'</b><div class="split">'+routeBtn('show'+i,t.off||!S.layers.routes?'Afficher':'Masquer')+routeBtn('del'+i,'Supprimer')+'</div>'+routeBtn('copy'+i,'Créer une tournée','textbtn wide')+'</div>').join('')+(!S.trips.length?'<p class="tiny">Aucun ancien tracé enregistré.</p>':''));
 const repaint=()=>{save();panel();tourBadge();redraw();tracks()};
 wire('hideall',()=>{preview=null;cancelMode();S.trips.forEach(t=>t.off=true);S.layers.routes=false;repaint()});
 S.trips.forEach((t,i)=>{
  wire('show'+i,()=>{t.off=S.layers.routes&&!t.off;S.layers.routes=true;repaint()});
  wire('del'+i,()=>confirmBox('Supprimer ce tracé ?',t.name+' · Les tournées et les validations seront conservées.',()=>{S.trips.splice(i,1);repaint()},'Supprimer'));
  wire('copy'+i,()=>importPath(t))
 })
}
function displaySettings(){
 modal('Réglages en jeu',toolsRow()+'<div class="hc-settings">'+[['appearance','Fenêtre, HDR et opacité'],['keys','Commandes et raccourcis'],['pad','Manette'],['tracks','Gérer les anciens tracés'],['alerts','Radar de proximité'],['bar','Barre et données']].map(([i,n])=>routeBtn(i,n+'　›','btn wide')).join('')+'</div>');
 activateRow();wire('appearance',prefs);wire('keys',commandBox);wire('pad',pad.settings);wire('tracks',tracks);wire('alerts',radar);wire('bar',barSettings)
}
const hints={gps:'Recentrer la carte sur ton personnage',near:'Trouver le prochain objet des catégories visibles',radar:'Alerte de proximité hors tournée',journal:'Histoire, missions et objets à ne pas manquer'};
function barSettings(){
 modal('Barre et données',Object.entries(hints).map(([k,v])=>checkLine(k+'bar',v,!cfg.barOff?.includes(k))).join('')+'<p class="tiny" id="hc-link"></p>'+routeBtn('backup','Sauvegarder le profil dans ce navigateur','btn wide')+routeBtn('restore','Restaurer la copie locale','btn wide'));
 el('hc-link').textContent=player?'Position reçue du jeu':'Position en attente';
 for(const k in hints)el('lt-'+k+'bar').onchange=()=>{
  cfg.barOff=Object.keys(hints).filter(i=>!el('lt-'+i+'bar').checked);barUpdate();store()
 };
 wire('backup',()=>{save();try{localStorage.setItem('atlas.backup31',JSON.stringify([localStorage.getItem(storageKey),JSON.stringify(cfg)]));el('lt-backup').textContent='Copie enregistrée'}catch{el('lt-backup').textContent='Espace insuffisant'}});
 wire('restore',()=>{
  const backup=localStorage.getItem('atlas.backup31');if(!backup){el('lt-restore').textContent='Aucune copie locale';return}
  confirmBox('Restaurer la copie locale ?','La progression et les réglages actuels seront remplacés.',()=>{
   const [state,options]=JSON.parse(backup);if(trip?.live)pauseTour();preview=target=trip=null;
   hydrate(JSON.parse(state));cfg=JSON.parse(options);Object.assign(win,cfg.win);cfg.win=win;
   initRoutes();publishKeys();geometry();applyLight();badges();barUpdate();closeInfo();update(true);store();el('modal').close()
  })
 })
}
function barUpdate(){
 for(const [k,v] of Object.entries(hints)){
  const b=el('la-'+k);b.hidden=!!cfg.barOff?.includes(k);b.title=v;b.dataset.help=v
 }
}
function initExtra(){
 const style=document.createElement('style');style.textContent=`
 #la-bar button[hidden]{display:none!important}
 #la-grip,header, #la-bar{cursor:move}
 #la-grip{background:#ffffff0b}
 .la-virtual dialog,.la-virtual dialog::backdrop,.la-virtual *::before,.la-virtual *::after{cursor:none!important}
 .hc-key{padding:9px 0;border-bottom:1px solid var(--line)}
 .hc-key select{background:#20243b;color:white;min-width:132px}
 .hc-row,.hc-settings{display:grid;gap:8px;margin:12px 0}
 .st-step{display:flex;align-items:center;gap:8px;padding:10px 5px;border-bottom:1px solid var(--line)}
 .st-step label{display:flex;align-items:center;gap:9px;flex:1;cursor:pointer}
 .st-step input{accent-color:var(--mint);width:16px;height:16px;flex:none}
 .st-step small{display:block;color:#a6afc6;margin-bottom:3px}
 .st-step .btn{font-size:12px;padding:7px}.st-now{background:#51edd611;color:var(--mint)}
 #hc-live{position:fixed;pointer-events:none;z-index:90}
 #hc-live.hc-unlocked{pointer-events:auto}
 #hc-live.hc-unlocked:active{cursor:grabbing}
 #hc-live[hidden],#hc-grip[hidden]{display:none}
 .hc-widget.hc-mini{width:232px;height:46px;display:flex;justify-content:space-between;align-items:center;font-size:19px;color:#54edd6}
 .hc-mini b{color:#fff}
 #hc-grip{position:absolute;bottom:0;right:1px;cursor:nwse-resize;color:#ff69ab;padding:5px 8px;pointer-events:auto}
 .hc-options{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;flex-basis:100%}
 #hc-scale{display:inline-block;width:54px}
 .hc-row{grid-template-columns:1fr 1fr}
 .hc-row [aria-pressed=true]{color:var(--mint);background:#51edd616;border:1px solid #51edd633}
 #modal.hc-layout{position:fixed;inset:0;width:100vw;height:100dvh;max-height:none;max-width:none;padding:0;border:none;box-shadow:none;background:transparent;margin:0;overflow:hidden;filter:none}
 #modal.hc-layout::backdrop{background:#0609189c;backdrop-filter:blur(4px)}
 .hc-widget{position:absolute;width:420px;height:154px;padding:0 16px;border:1px solid #45475e;border-radius:16px;background:#1a1c2a;transform-origin:top left;cursor:grab;user-select:none;touch-action:none;box-shadow:0 6px 24px #0005;font:500 15px/1.25 Outfit,Arial;color:#fafaff;box-sizing:border-box;font-variant-numeric:tabular-nums}
 .hc-widget *{pointer-events:none}
 .hc-widget .between{position:absolute;inset:0 16px auto;height:38px;font-size:16px}
 .hc-widget .between b{color:#ff9ec2;font-size:15px;display:flex;align-items:center;gap:9px}
 .hc-widget i{display:inline-block;width:15px;height:15px;background:linear-gradient(currentColor 0 0) 0 0/100% 3px,linear-gradient(currentColor 0 0) 0 6px/11px 3px,linear-gradient(currentColor 0 0) 0 12px/7px 3px;background-repeat:no-repeat}
 .hc-progress{height:4px;border-radius:4px;background:#45475e;position:absolute;top:35px;width:386px}
 .hc-progress div{height:100%;border-radius:4px;background:#ff9ec2}
 .hc-body{display:flex;gap:12px;align-items:center;position:absolute;top:47px;left:16px;right:16px;height:52px}
 .hc-body img{width:88px;height:50px;object-fit:cover;flex:none;border-radius:7px}
 .hc-body .fill{min-width:0}
 .hc-body strong{display:block;font-size:20px;margin-bottom:3px}
 .hc-body b{color:#7de3d4;display:inline-block;min-width:101px;font-size:17px}
 .hc-body span,.hc-keys{color:#d4d9eb;font-size:15px}
 .hc-keys{display:grid;grid-template-columns:147px 155px auto;border-top:1px solid #45475e;position:absolute;top:105px;width:386px;padding-top:8px}
 .hc-keys div{display:flex;gap:7px;align-items:center}
 .hc-keys b{display:inline-block;background:#34384b;color:#fafaff;min-width:34px;text-align:center;padding:0 6px;line-height:26px;border-radius:7px;font-size:14px}
 .hc-widget.hc-mini{font-size:20px;color:#7de3d4;border-radius:14px;padding:0 12px}
 .hc-mini b{font-size:19px}
 .hc-mini:before{content:"";position:absolute;left:114px;height:20px;width:1px;background:#45475e}
 #hc-tools{position:absolute;left:50%;transform:translateX(-50%);padding:10px 14px;background:#101324;border:1px solid var(--line);border-radius:14px;display:flex;align-items:center;justify-content:center;gap:12px;width:max-content;max-width:96vw;flex-wrap:wrap}
 #hc-tools input{accent-color:var(--mint);vertical-align:middle}
 #hc-tooltip{position:fixed;inset:auto;margin:0;max-width:min(310px,95vw);z-index:100;pointer-events:none;padding:8px 11px;background:#171c32;border:1px solid #55617c;color:#fff;border-radius:9px;font:500 13px Outfit}
 `;document.head.append(style);
 const live=document.createElement('div');live.id='hc-live';live.className='hc-widget';live.hidden=true;document.documentElement.append(live);
 live.onpointerdown=e=>{
  if(virtual||cardCfg().locked||e.button!==0||!visibleApp)return;
  live.setPointerCapture(e.pointerId);startCard(e.clientX,e.clientY,false,live);e.preventDefault()
 };
 live.onpointermove=e=>{if(!virtual&&cardDrag?.live===live&&live.hasPointerCapture(e.pointerId))moveCard(e.clientX,e.clientY)};
 live.onpointerup=live.onpointercancel=live.onlostpointercapture=()=>{if(cardDrag?.live===live)endCard()};
 window.addEventListener('blur',endCard);
 const tip=document.createElement('div');tip.id='hc-tooltip';tip.popover='manual';document.documentElement.append(tip);
 let wait;
 const help={'la-pin':'Repère personnel sur la carte Atlas uniquement','la-way':'Modifier la destination dans le GPS du jeu','hc-place':'Déplacer, redimensionner ou verrouiller la fenêtre de suivi','hc-inside':'Afficher le suivi quand la carte Atlas est ouverte','hc-toggle':'Afficher le suivi en jeu, carte fermée','la-copy':'Copier les coordonnées X et Y du jeu','la-tour':'Revoir les étapes de la tournée','la-main':'Créer, reprendre ou modifier une tournée','la-display':'Réglages en jeu, suivi et raccourcis','la-quit':'Fermer Atlas avec F8','lt-skip':'Garder cette étape pour plus tard','lt-ok':'Cocher cet objectif dans Atlas et passer au suivant','lt-delete':'Demander la suppression de cette tournée','lt-resetkeys':'Rétablir F1, F2 et F3, puis enregistrer'};
 window.helpAtlas=t=>{
  clearTimeout(wait);if(tip.matches(':popover-open'))tip.hidePopover();
  const b=t?.closest?.('button,summary,[data-help],[title]');if(!b)return;
  const desc=help[b.id]||b.dataset.help||({hide:'Masquer ce lieu sans le valider. Restauration dans Mes lieux → Retirés.',restore:'Réafficher ce lieu sur la carte',quickCheck:b.classList.contains('chosen')?'Annuler la validation dans Atlas':'Valider cet objectif ou cette visite dans Atlas'})[b.dataset.act]||b.title||b.ariaLabel||b.textContent.trim();
  if(!desc)return;
  wait=setTimeout(()=>{if(!visibleApp||!b.isConnected||!b.getClientRects().length)return;
   tip.textContent=desc;tip.showPopover();const r=b.getBoundingClientRect();
   tip.style.left=clamp(r.left,4,innerWidth-tip.offsetWidth-5)+'px';tip.style.top=(r.bottom+tip.offsetHeight+12<innerHeight?r.bottom+6:Math.max(4,r.top-tip.offsetHeight-6))+'px'
  },480)
 };
 window.addEventListener('pointerover',e=>{if(!virtual)window.helpAtlas(e.target)},true);
 for(const type of ['pointerout','scroll','pointerdown'])window.addEventListener(type,()=>window.helpAtlas(null),true);
 new MutationObserver(()=>{renderLive();window.helpAtlas(null)}).observe(el('modal'),{attributes:true,attributeFilter:['open','class']});
 window.addEventListener('resize',()=>{placeCard();renderLive()});
 barUpdate()
}

function atlasDistance(m){return cfg.miles?(m/1609.344).toFixed(2).replace('.',',')+' mi':labelDistance(m)}
function prefs(){
 modal('Réglages en jeu','<div class="between"><b>Luminosité d’Atlas</b><span id="la-lab" class="mint"></span></div><input id="la-lum" type="range" min="40" max="115" step="1" class="wide" aria-label="Luminosité sur cet écran"><div class="between tiny"><span>Plus doux</span><span>Plus clair</span></div><div class="sep"></div><p>Les réglages HDR et SDR sont mémorisés séparément. 100 % garde le rendu original de l’application. Si le mode est inconnu, Atlas utilise le profil Auto.</p><div class="sep"></div><button class="btn wide" id="la-default">Rétablir les couleurs d’origine</button>');
 applyLight();
 el('la-lum').oninput=e=>{cfg.brightness[screenMode]=Number(e.target.value);applyLight();store()};
 windowOptions();atlasDisplay.mount();
 el('lw-cap').parentElement.insertAdjacentHTML('beforebegin',checkLine('miles','Distances GPS et suivi en miles',!!cfg.miles));
 el('lt-miles').onchange=e=>{cfg.miles=e.target.checked;refreshCard();drawStatus()};
 el('la-default').onclick=()=>{cfg.brightness[screenMode]=100;store();applyLight()};
}
function setMode(mode){screenMode=mode===1?'HDR':mode===0?'SDR':'Auto';applyLight()}
const outstanding=()=>data.journal.filter(([c],i)=>c===cfg.chapter&&!cfg.checked.includes(i)).length;
function badges(){
 setLabel('journal',cfg.chapter<0?'Journal':(cfg.chapter?'Ch. '+cfg.chapter:'Prologue')+' · '+outstanding());
 setLabel('radar',cfg.radius?'Radar · '+cfg.radius+' m':'Radar · off');
 el('la-radar').classList.toggle('on',!!cfg.radius);
}
function radar(){
 modal('Radar de proximité','<p>Quand Atlas est fermé, signale les objets et les défis restants des catégories visibles. Ouvre la fiche pendant l’alerte pour vérifier le lieu.</p><div class="sep"></div><div class="row wrap">'+[0,50,100,150,220,350,500].map(r=>'<button class="btn '+(r===cfg.radius?'chosen':'')+'" data-range="'+r+'">'+(r?r+' m':'Désactivé')+'</button>').join('')+'</div><div class="sep"></div>'+
 ['Son de proximité','Silence en mission'].map((s,i)=>'<label class="la-check"><input type="checkbox" id="la-'+i+'" '+(cfg[i?'quiet':'sound']?'checked':'')+'>'+s+'</label>').join('')+'<div class="sep"></div><p class="tiny" id="la-count"></p>');
 el('la-count').textContent=member.filter(i=>eligible(i)).length+' repères à surveiller. Tu peux modifier les catégories dans le menu de la carte.';
 el('modal').querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>{cfg.radius=+b.dataset.range;commit();radar()});
 ['sound','quiet'].forEach((k,i)=>el('la-'+i).onchange=e=>{cfg[k]=e.target.checked;commit()});
}
const storyRows=[[1,0,"Prologue"],[2,1,"Partie de pêche"],[3,1,"Aux armes"],[4,1,"Juste une égratignure"],[5,1,"Frais de labo"],[6,1,"Attention indésirable"],[7,1,"Plomberie"],[8,1,"Hé, Arnold !"],[9,1,"Island Dreams"],[10,1,"Feng Shui"],[11,1,"Enfin libre"],[12,1,"Buckme"],[13,1,"Nettoyer après Donnie"],[14,1,"Terre à terre"],[15,1,"Ciel dégagé"],[16,1,"Permission de sortie"],[17,1,"Bourbier"],[18,1,"Bye Bye Don"],[19,1,"Recalibrage"],[20,1,"Piège à touristes"],[21,1,"Home Sweet Home"],[22,1,"Sortie d’hôpital"],[23,2,"Y a quoi dans le sac ?"],[24,2,"Traque ambulance"],[25,2,"Nouvelle adresse"],[26,2,"Virées entre filles"],[27,2,"Moses"],[28,2,"Véhicule quotidien"],[29,2,"Et moi Dunk !"],[30,2,"Course matinale"],[31,2,"Pause café"],[32,2,"Délits et délices"],["alt20",2,"Thrillbilly"],["alt21",2,"Self-Defense"],[33,2,"Heurts de départ"],[34,3,"Bienvenue à Vice City"],[35,3,"Came de choix"],[36,3,"Rencontre avec les Heder"],[37,3,"Origine douteuse"],[38,3,"Mami a toujours raison"],[39,3,"Urgence immobilière"],[40,3,"Tyrone"],[41,3,"Litière cachotière"],["alt30",3,"Labos de Litière"],["alt31",3,"Spin on this"],[42,3,"Service de voiture"],[43,3,"En vedette"],[44,3,"Boobie Time"],[45,3,"Premières impressions"],[46,3,"La main dans le sac"],[47,3,"Crosstown Traffic"],[48,3,"Enquête de solvabilité"],[49,3,"Voler la Zorrusso pour Randy"],[50,3,"Sinfrontera National Bank"],[51,3,"Experte en sécurité"],[52,3,"Conduire ou mourir"],[53,3,"En bonne compagnie"],[54,3,"Le chaînon manquant"],[55,3,"Un plan bien monté"],[56,3,"Cooties"],[57,3,"Une banlieue came"],[58,3,"Explosifs cachés"],[59,3,"Le coup du cartel"],[60,4,"Ocean Beach"],[61,4,"Une autre vie"],[62,4,"Voitures de fonction"],[63,4,"Avocat"],[64,4,"Fête de cristal"],[65,4,"Poids lourd"],[66,4,"Shooting photo"],["alt40",4,"Liste de souhaits de Randy"],["alt41",4,"Jour de livraison"],[67,4,"Prise de masse"],[68,4,"Montre en main"],[69,4,"Afflux de liquidités"],[70,4,"Amat’heure"],[71,4,"Sale boulot"],[72,4,"Bagage encombrant"],[73,4,"Babysitting nocturne"],[74,4,"Nouvelles pièces à conviction"],[75,4,"Mise à sac musclée"],[76,4,"Jeu d’enfant"],[77,4,"Têtes d’affiche"],[78,4,"Surveillance rapprochée"],[79,4,"Méthode de livraison"],[80,4,"Une équipe en béton"],[81,4,"Restauration complète"],[82,4,"Trafic aérien"],[83,4,"La dernière chevauchée"],[84,4,"Repartir de zéro"],[85,5,"Vol de coucou"],[86,5,"En quête de liberté"],[87,5,"VC Baby"],[88,5,"Flair marin"],[89,5,"Opération Savage Glory"],[90,5,"Garde préventive"],[91,5,"La fin du chemin"]];
const chNames=['Prologue','Just Like Paradise','Paradise Lost','TADM','Vice City, Baby','Top of the World, Ma'];
function journal(){
 const logs=cfg.story ||= {}, log=logs[S.run] ||= {}, opt=(cfg.reading ||= {})[S.run] ||= {};
 const main=storyRows.filter(([k])=>typeof k==='number'), total=main.filter(([k])=>log[k]?.ok).length;
 const frontier=main.find(([k])=>!log[k]?.ok)?.[0]||92;
 const ch=cfg.chapter<0?main[Math.min(90,frontier-1)][1]:cfg.chapter, safe=opt.safe!==false;
 const show=k=>!safe||log[k]?.ok||k<=frontier;
 const reveal=show(main.find(row=>row[1]===ch)[0]);
 const rows=storyRows.filter(a=>a[1]===ch);
 let prev=0;
 const list=rows.map(([k,c,title])=>{
  const extra=typeof k==='string';if(!extra)prev=k;
  const seen=log[k]?.ok, visible=extra?!safe||seen||prev<frontier:show(k);
  return '<div class="st-step '+(k===frontier?'st-now':'')+'"><label><input type="checkbox" data-mission="'+k+'" '+(seen?'checked':'')+'><span><small>'+(extra?'Hors compteur':('Nº '+k+(k===frontier?' · En cours':'')))+'</small><b>'+(visible?esc(title):'Mission masquée')+'</b>'+(visible&&log[k]?.title?'<small>'+esc(log[k].title)+'</small>':'')+'</span></label>'+(!extra?'<button class="btn" data-at="'+k+'" data-help="Choisir cette mission comme étape actuelle">J’en suis là</button>':'')+'</div>'
 }).join('');
 const objects=data.journal.map(([c,n],i)=>c===ch?'<label class="la-check"><input data-log="'+i+'" type="checkbox" '+(cfg.checked.includes(i)?'checked':'')+'>'+esc(n)+'</label>':'').join('');
 modal('Journal de l’histoire','<div class="between"><b>Histoire principale</b><strong class="mint">'+total+' / 91</strong></div>'+trackBar(total,91,'#54edd6')+
 '<div class="row wrap">'+[0,1,2,3,4,5].map(c=>'<button class="btn '+(c===ch?'chosen':'')+'" data-ch="'+c+'">'+(c||'Prologue')+'</button>').join('')+'</div>'+
 '<label class="la-check"><input id="st-safe" type="checkbox" '+(safe?'checked':'')+'>Masquer les spoilers à venir</label>'+
 '<div class="between"><strong>'+(reveal?chNames[ch]:'Chapitre '+ch)+'</strong>'+routeBtn('current',frontier>91?'Terminé':'Revenir au nº '+frontier,'textbtn')+'</div>'+
 '<p class="tiny">Choisis ta mission en cours ou coche les missions terminées. Les six étapes hors compteur sont facultatives dans Atlas.</p>'+
 (objects?'<details id="st-objects"><summary>Objets du chapitre</summary>'+(reveal?objects:'<p>Chapitre à venir</p>')+'</details>':'')+
 list+routeBtn('finish','Indiquer que l’histoire est terminée','btn wide')+'<p class="tiny">Ordre indicatif selon Red Bull et ActuGaming. Les titres peuvent varier en jeu.</p>');
 const box=el('modal');
 function go(c){cfg.chapter=c;store();badges();journal()}
 const focus=k=>el('modal').querySelector('[data-at="'+k+'"]')?.scrollIntoView({block:'center'});
 wire('current',()=>{go(main[Math.min(frontier,91)-1][1]);focus(Math.min(frontier,91))});
 for(const b of box.querySelectorAll('[data-ch]'))b.onclick=()=>go(+b.dataset.ch);
 el('st-safe').onchange=e=>{opt.safe=e.target.checked;go(ch)};
 for(const b of box.querySelectorAll('[data-mission]'))b.onchange=()=>{
  const top=box.scrollTop;(log[b.dataset.mission] ||= {}).ok=b.checked;go(ch);box.scrollTop=top
 };
 for(const b of box.querySelectorAll('[data-log]'))b.onchange=()=>{const i=+b.dataset.log;cfg.checked=cfg.checked.filter(x=>x!==i);if(b.checked)cfg.checked.push(i);store();badges()};
 function at(n){
  const count=main.filter(([i])=>!!log[i]?.ok!==(i<n)).length;
  modal('Ma progression', '<p>'+(n===92?'Toutes les missions principales seront cochées.':'Les missions avant le nº '+n+' seront cochées. La mission choisie et les suivantes seront décochées.')+'</p><p class="tiny">'+count+' modification(s) dans Atlas. Les objets, étapes hors compteur et données du jeu restent intacts.</p><div class="split">'+routeBtn('no','Annuler')+routeBtn('yes','Confirmer','primary')+'</div>');
  wire('no',()=>{go(ch);focus(n)});wire('yes',()=>{for(const [i] of main)(log[i] ||= {}).ok=i<n;go(n===92?5:ch);focus(n)})
 }
 for(const b of box.querySelectorAll('[data-at]'))b.onclick=()=>at(+b.dataset.at);
 wire('finish',()=>at(92))
}
function commit(){store();badges();sync()}
const current=i=>byId.get(guideFor.get(entries[i])||entries[i]);
function eligible(i){
 const p=current(i);
 return p&&enabled.has(p.k)&&!hidden.has(p.id)&&!hidden.has(entries[i])&&!solved(p)&&zoneOk(p);
}
function sync(){
 if(!linked)return;
 const mask=Array(Math.ceil(entries.length/3)).fill(0);
 if(cfg.radius)for(const i of member)if(eligible(i))mask[Math.floor(i/3)]|=1<<(i%3);
 const packet='r'+String(cfg.radius).padStart(3,'0')+Number(cfg.sound)+Number(cfg.quiet)+mask.join('');
 if(lastPacket!==packet){send(packet);lastPacket=packet}
}
function selectPoint(i){
 const p=current(i);if(!p)return;
 follow=false;center(p.x,p.y,Math.max(cam.z,15));info(p);redraw();
}
function closestPoint(){
 if(!player){pop('Position du joueur indisponible');return}
 let pick=-1,best=Infinity;
 for(const i of member)if(eligible(i)){const d=distance(current(i),player);if(d<best){best=d;pick=i}}
 if(pick===-1)pop('Aucun objet restant dans les catégories visibles. Active une collection.');else selectPoint(pick)
}
function position(){
 if(!player){pop('Position du joueur indisponible');return}
 center(player.x,player.y,Math.max(cam.z,9));follow=true;drawStatus();
}
let gpsOwner=null,serial=0,latest=null,confirmed=null,replyTimeout=0;
function gameDestination(p,remove=false,hunt=false){
 if(!p||(!visibleApp&&!hunt))return;
 if(!hunt&&trip?.live&&trip.gps){
  confirmBox('Mettre la tournée en pause ?','Changer le GPS du jeu suspend le guidage. Tu pourras reprendre depuis Tournées.',()=>{el('modal').close();pauseTour();gameDestination(p,remove)},'Continuer');return
 }
 const x=Math.round((p.x-512)*320),y=Math.round((512-p.y)*320);
 const z=Math.round((data.height[indices.get(p.link||p.id)]||0)*10);
 if(![x,y,z].every(Number.isFinite)||(!x&&!y)||Math.abs(x)>163840||Math.abs(y)>163840||Math.abs(z)>20000){
  pop('Coordonnées GPS indisponibles');return
 }
 serial=serial%999999+1;
 gpsOwner=hunt&&!remove?trip?.uid:null;latest={p,serial,remove};confirmed=null;

 send((remove?'C':'W')+serial+':'+x+':'+y+':'+z);
 clearTimeout(replyTimeout);
 replyTimeout=setTimeout(()=>{if(latest)routeReply('D'+latest.serial+':2')},2300);
 drawStatus();redraw()
}
function routeReply(s){
 const m=/^D([0-9]+):([1-5])$/.exec(s);
 if(!m||!latest||+m[1]!==latest.serial)return;
 const {p,remove}=latest;
 clearTimeout(replyTimeout);latest=null;
 const result=+m[2];
 if(result===1)confirmed=p;

 const label=['','Destination confirmée par le jeu',remove?'Retrait non confirmé':'GPS non confirmé','GPS indisponible','Retrait envoyé au jeu','GPS du jeu laissé intact'];
 if(visibleApp)pop(label[result]);
 drawStatus();redraw()
}
function clearTarget(){target=null;drawStatus();redraw()}
function setLabelText(n,v){if(n.atlasText!==v){n.atlasText=v;n.textContent=v}}
function targetLine(){
 const p=byId.get(selected);if(!p||el('detail').hidden)return;
 let node=el('la-distance');
 if(!node){
  node=document.createElement('div');node.id='la-distance';node.className='mint sub';
  node.innerHTML='<span></span><div id="la-route" class="split"><button id="la-pin" class="btn"></button><button id="la-way" class="btn"></button></div><div class="split"><button id="la-create" class="btn">Créer une tournée</button><button id="la-add" class="btn">Ajouter à une tournée</button></div>';
  el('detail').querySelector('h2')?.after(node);
  el('la-pin').onclick=()=>{target=target?.id===p.id?null:p;drawStatus();redraw()};
  const copy=document.createElement('button');copy.className='btn wide';copy.id='la-copy';copy.textContent='Copier les coordonnées';node.append(copy);
  copy.onclick=async()=>{
   const value='X '+Math.round((p.x-512)*32)+' · Y '+Math.round((512-p.y)*32);
   try{await navigator.clipboard.writeText(value);pop('Coordonnées copiées · '+value)}
   catch{const input=document.createElement('textarea');input.value=value;document.body.append(input);input.select();
    let ok=false;try{ok=document.execCommand('copy')}catch{}input.remove();
    if(ok)pop('Coordonnées copiées · '+value);else{modal('Coordonnées','<input readonly class="field wide" id="hc-xy" value="'+value+'"><p>Utilise Ctrl + C pour copier.</p>');el('hc-xy').select()}}
  };
  el('la-way').onclick=()=>gameDestination(p,confirmed?.id===p.id);
  el('la-create').onclick=()=>builder(p.k,p.id);el('la-add').onclick=()=>addTo(p)
 }
 const pin=el('la-pin'),way=el('la-way');
 setLabelText(pin,target?.id===p.id?'Retirer d’Atlas':'Repère Atlas');
 way.disabled=latest?.p.id===p.id;
 setLabelText(way,way.disabled?'Envoi…':confirmed?.id===p.id?'Retirer du GPS':'GPS du jeu');
 const alt=data.height[indices.get(p.link||p.id)],dz=player?alt-player.alt:NaN;
 setLabelText(node.firstChild,player?atlasDistance(distance(player,p)*32)+(Number.isFinite(dz)?Math.abs(dz)<4?' · même niveau':' · '+Math.round(Math.abs(dz))+' m '+(dz>0?'plus haut':'plus bas'):''):'GPS indisponible');
}
function drawStatus(){renderLive();
 setLabel('gps',!player?'GPS en attente':follow?'Suivi actif':'Ma position');
 el('la-gps').classList.toggle('on',!!player&&follow);
 if(el('la-target').hidden===!!target)el('la-target').hidden=!target;
 if(target)setLabel('target',(player?atlasDistance(distance(player,target)*32)+' · ':'')+target.name+' ×');
 targetLine();
}
let mouseRelative=false,virtual=false,px=0,py=0,held=null,keys=-1,hot=null,lastClick=0,clickAt=[-1,-1],visibleApp=false;
let arrow,reportedMotion=false;
// A hidden WebView can suspend animation frames. Prime the actual canvas once.
// Avoid rendering twice if the browser has already serviced the resize.
// A closed map keeps no bitmap: about 200 MB of video memory at 1440p. The host hides
// the view a moment later, because a hidden page no longer releases anything.
let emptied=false;
function emptyMap(){
 document.documentElement.classList.add('la-closed');
 resetPan();cancelAnimationFrame(raf);raf=0;clearTimeout(baseTimer);zooming=false;
 if(base)base.surf.width=base.surf.height=0;
 base=null;dirty=true;emptied=true;canvas.width=canvas.height=0
}
function refillMap(){
 document.documentElement.classList.remove('la-closed');
 if(emptied){emptied=false;lastRatio=0;resize()}
}
function primeMap(){
 if(!base&&w>0&&h>0&&raf){cancelAnimationFrame(raf);raf=0;draw()}
}
function targetAt(){
 const t=document.elementFromPoint(px,py);
 if(!t)return null;
 return t.closest('button,summary,label,input,textarea,select,a')||t
}
function synth(node,type,extra={}){
 if(!node)return;
 const Type=type==='wheel'?WheelEvent:type.startsWith('pointer')?PointerEvent:MouseEvent;
 node.dispatchEvent(new Type(type,{view:window,clientX:px,clientY:py,pointerId:7171,pointerType:'mouse',isPrimary:true,buttons:keys&3,button:0,bubbles:true,cancelable:true,...extra}))
}
function cancelMotion(){endCard();window.helpAtlas?.(null);
 dragIndex=-1;drag=null;endMotion();
 if(held)synth(held,'pointercancel',{buttons:0});
 held=null;keys=-1;hot?.classList.remove('la-hot');hot=null;
 if(arrow?.matches(':popover-open'))arrow.hidePopover();
 el('tip').hidden=true
}
function setPointer(mode){
 cancelMotion();virtual=mode===1;
 document.documentElement.classList.toggle('la-virtual',virtual);
 el('la-gps').title=hints.gps;
 if(virtual){if(!px&&!py){px=innerWidth*.5;py=innerHeight*.5}place()}
 if(mode===-2)pop('Souris Windows · Commande souris pour réessayer la souris Atlas');
 if(mode===0)pop('Souris Windows · Commande souris pour revenir à Atlas')
}
function place(){
 px=clamp(px,1,innerWidth-2);py=clamp(py,1,innerHeight-2);
 if(!visibleApp||!virtual)return;if(!arrow.matches(':popover-open'))arrow.showPopover();
 arrow.style.transform='translate3d('+px+'px,'+py+'px,0)'
}
function slideRange(n){
 const r=n.getBoundingClientRect(),a=Number(n.min||0),b=Number(n.max||100);
 n.value=String(a+(b-a)*clamp((px-r.left-7)/Math.max(1,r.width-14),0,1));
 n.dispatchEvent(new Event('input',{bubbles:true}))
}
function activate(t){
 if(t===canvas||!t?.isConnected)return;
 if(t.matches('select')){
  const menu=document.createElement('div');menu.popover='manual';menu.className='la-select';
  for(const [i,opt] of Array.from(t.options).entries()){
   const b=document.createElement('button');b.textContent=opt.textContent;b.className='btn wide';b.disabled=opt.disabled;
   b.onclick=()=>{menu.remove();t.selectedIndex=i;t.dispatchEvent(new Event('change',{bubbles:true}))};menu.append(b)
  }
  const r=t.getBoundingClientRect();
  (el('modal').open?el('modal'):document.body).append(menu);
  menu.showPopover();
  menu.style.left=clamp(r.left,4,innerWidth-menu.offsetWidth-4)+'px';
  menu.style.top=clamp(r.bottom,4,innerHeight-menu.offsetHeight-4)+'px';
  arrow.hidePopover();place();return
 }
 if(t.matches('input[type=file]')){pop('Commande souris pour utiliser le sélecteur Windows');return}
 if(t.matches('input,textarea,button'))t.focus({preventScroll:true});
 t.click();
}
function moveMouse([dx,dy,z,next]){
 if(!virtual)return;
 const prev=keys;
 keys=next;
 px+=dx*clamp(innerHeight/1080,.7,1.8)*win.speed/100;
 py+=dy*clamp(innerHeight/1080,.7,1.8)*win.speed/100;
 place();
 if(cardDrag){if(keys&1)moveCard(px,py);else endCard();return}
 if(drag){
  if(keys&1)shiftWindow(px,py);else dropWindow(px,py);
  return
 }
 if(dragIndex>=0){if(!(keys&1))dropStep(px,py);return}
 const t=held===canvas?canvas:targetAt();
 if(t!==hot){window.helpAtlas?.(t);
  hot?.classList.remove('la-hot');
  if(hot===canvas&&!held)synth(hot,'pointerleave');
  hot=t;if(t?.matches('button,summary,label'))t.classList.add('la-hot')
 }
 if(prev<0)return;
 if(dx||dy){
  if(held?.matches('input[type=range]'))slideRange(held);
  else if((held||t)===canvas)synth(canvas,'pointermove')
 }
 if(z&&t){
  if(t===canvas)synth(canvas,'wheel',{deltaY:-z});
  else{
   let n=t;while(n&&!(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY)))n=n.parentElement;
   if(n)n.scrollTop-=z;
   else {const bar=t.closest('nav,#la-bar');if(bar)bar.scrollLeft-=z}
  }
 }
 if((keys&2)&&!(prev&2)){
  if(el('modal').open)el('modal').close();else if(!el('detail').hidden)closeInfo();
 }
 if((keys&1)&&!(prev&1)){
  window.helpAtlas(null);if(t?.id==='hc-live'){startCard(px,py,false,t);return}
  if(['hc-card','hc-grip'].includes(t?.id)){startCard(px,py,t.id==='hc-grip');return}
  const menu=document.querySelector('.la-select');if(menu&&!menu.contains(t)){menu.remove();return}
  if(t?.dataset?.drag!==undefined){dragIndex=+t.dataset.drag;return}
  if(beginDrag(t,px,py))return;
  held=t;
  if(!t?.matches('input,textarea'))document.activeElement?.blur?.();
  if(t===canvas)synth(canvas,'pointerdown');
  if(t?.matches('input[type=range]'))slideRange(t);
 }
 if(!(keys&1)&&(prev&1)&&held){
  const down=held;held=null;
  if(down===canvas){
   synth(canvas,'pointerup');
   const now=performance.now();
   if(!moved&&now-lastClick<340&&Math.hypot(clickAt[0]-px,clickAt[1]-py)<5)synth(canvas,'dblclick');
   lastClick=moved?0:now;clickAt=[px,py]
  }else if(down.matches('input[type=range]'))down.dispatchEvent(new Event('change',{bubbles:true}));
  else if(t===down)activate(t)
 }
}
function initMouse(){
 const style=document.createElement('style');style.textContent=`
 html.la-virtual,html.la-virtual *{cursor:none!important}
 .la-hot{background-color:#ffffff20!important}
 #la-arrow{pointer-events:none!important;position:fixed;inset:0 auto auto 0;margin:0;padding:0;width:25px;height:30px;border:0;background:none;filter:drop-shadow(0 1px 3px #010613ae);overflow:visible}
 #la-arrow::backdrop{pointer-events:none}
 .la-select{position:fixed;inset:auto;margin:0;background:#141a31;color:white;max-height:250px;overflow:auto;width:300px;padding:6px;border:1px solid #536281;border-radius:12px}
 `;document.head.append(style);
 arrow=document.createElement('div');arrow.id='la-arrow';arrow.popover='manual';arrow.ariaHidden='true';
 arrow.innerHTML='<svg viewBox="0 0 25 30" width="25" height="30"><path d="M2 2L22 16L13 17L10 26Z" fill="#58ffe2" stroke="#03081b" stroke-width="3" stroke-linejoin="round"/><path d="M4 5L18 15L12 16L10 21Z" fill="#fff"/></svg>';
 document.body.append(arrow);
 const nativeCapture=canvas.setPointerCapture.bind(canvas);
 canvas.setPointerCapture=id=>{if(id!==7171)nativeCapture(id)};
 for(const name of ['pointermove','pointerdown','pointerup','pointerleave','mousemove','mousedown','mouseup','click','dblclick','contextmenu','wheel']){
  window.addEventListener(name,e=>{if(virtual&&e.isTrusted&&!(name==='click'&&e.detail===0)){
   e.preventDefault();e.stopImmediatePropagation()
  }},{capture:true,passive:false});
 }
 new MutationObserver(()=>{if(virtual){if(arrow.matches(':popover-open'))arrow.hidePopover();place()}}).observe(el('modal'),{attributes:true,attributeFilter:['open']});
 window.addEventListener('blur',()=>{if(virtual)cancelMotion()});
 window.addEventListener('focus',()=>{if(virtual&&visibleApp){place();send('B')}});
}

// Controller adapter. All actions stay in the document or call Atlas directly.
const pad=(()=>{
 const pref=()=>cfg.pad||(cfg.pad={mode:'auto',speed:50,zoom:50,dead:15,icons:'auto'});
 let enabled=false,kind=0,neutral=false,last=0,buttons=0,axes=[],frame=0,at=0,quiet=0;
 let label,focusNode,repeat=0,prevVirtual=false,grabbing=false;
 const heldKeys=new Set();
 const metrics={opens:0,draws:0,slow:0,peak:0};
 function rendered(ms){metrics.draws++;if(ms>33)metrics.slow++;metrics.peak=Math.max(metrics.peak,ms)}
 let announced=false,readySent=false;
 let score=0,usb=0,badge,shield=0,backAt=null,quitting=false;
 const usbTrial=()=>shield===6&&usb===3&&score===9;
 const closeTime=()=>Number(pref().closeMs??700);
 const strictSDL=()=>pref().isolate==='sdl'&&pref().mode!=='off';
 let requestedSDL=false;
 function syncMask(){
  if(requestedSDL!==strictSDL()){
   requestedSDL=strictSDL();api.isolated=false;stopWeb();reset();gate=-1;shield=0
  }
  send(requestedSDL?'S1':'S0')
 }
 let gate=-1,via=0,packets=0,presses=0;
 // Standard mapping only. Stop polling on blur, loss of protection or close.
 let fallback=0,expires=0,webIndex=-1,webName='',webState='',nextSend=0;
 let drainTimer=0;
 function drain(start){
  clearTimeout(drainTimer);
  if(!start){document.body.inert=false;return}
  const index=webIndex,id=webName,started=performance.now();
  const prior=webState.split(',').slice(1).map(Number);
  api.isolated=false;stopWeb();reset();
  document.body.inert=true;pop('Relâche les boutons et les sticks');
  const held=()=>{
   let down=false;
   try{
    const p=navigator.getGamepads?.()[index];
    if(p?.connected&&p.id===id&&p.mapping==='standard'&&prior.length===7){
     let bits=0;[0,1,2,3,12,13,14,15,11,4,5].forEach((i,j)=>{if(p.buttons[i].pressed)bits|=1<<j});
     prior[0]&=bits;down=!!prior[0];
     const live=[p.axes[0],-p.axes[1],p.axes[2],-p.axes[3],p.buttons[6].value,p.buttons[7].value];
     live.forEach((v,i)=>{
      const min=i<4?Math.max(.1,pref().dead/100):.08;
      if(Math.abs(prior[i+1])<=min*1000||Math.abs(v)<=min||Math.sign(v)!==Math.sign(prior[i+1])||(i<4&&performance.now()-started>=350))prior[i+1]=0;
      else down=true
     })
    }
   }catch{down=false}
   send(down?'H':'h');if(down)drainTimer=setTimeout(held,40)
  };held()
 }
 function stopWeb(){
  clearTimeout(fallback);fallback=0;
  if(webIndex>=0){webIndex=-1;webState='';webName='';reset()}
 }
 function sampleWeb(){
  fallback=0;
  const now=performance.now();
  if(!visibleApp||!api.isolated||via!==0||gate!==3||pref().mode==='off'||now>expires||
     document.hidden||!document.hasFocus()){stopWeb();return}
  let p;
  try{
   const pads=Array.from(navigator.getGamepads?.()||[]).filter(n=>n?.connected&&n.mapping==='standard'&&n.axes.length>=4&&n.buttons.length>=16);
   p=pads.find(n=>n.index===webIndex)||pads[0]
  }catch{stopWeb();return}
  if(!p){
   if(webIndex>=0)stopWeb();
   fallback=setTimeout(sampleWeb,130);return
  }
  if(webIndex!==p.index||webName!==p.id){reset();webIndex=p.index;webName=p.id;webState=''}
  let b=0;
  [0,1,2,3,12,13,14,15,11,4,5].forEach((i,j)=>{if(p.buttons[i].pressed)b|=1<<j});
  const axes=[p.axes[0],-p.axes[1],p.axes[2],-p.axes[3],p.buttons[6].value,p.buttons[7].value].map(x=>Math.round(clamp(x,-1,1)*1000));
  const packet='G'+[/054c|dualsense|dualshock|playstation|wireless controller/i.test(p.id)?2:1,b,...axes].join(',');
  if(packet!==webState||now>=nextSend){
   webState=packet;nextSend=now+65;
   if(b||axes.slice(0,4).some(v=>Math.abs(v)>Math.max(100,pref().dead*10))||axes[4]>80||axes[5]>80)send('H');else send('h');
   receive(packet)
  }
  if(webIndex>=0&&visibleApp)fallback=setTimeout(sampleWeb,16)
 }

 function health(){
  const n=el('lp-health');
  const device=webIndex>=0?'WebView2':['aucune donnée','VISE SDL3','SDL3 direct','XInput','DualSense USB / DI'][via]||'attente';
  const state=['Fenêtre inactive','Masque XInput absent','Attente du script',device,'Action lue par le jeu · ferme Atlas','Erreur de contrôle VISE','Navigation suspendue · utilise la souris ou F8','Protection VISE incomplète · relâche la manette et ferme avec F8'][gate]||'Initialisation';
  const text='Atlas 1.1.6 · '+state+' · '+['','Sony non détectée','Sony inaccessible','Sony détectée'][usb]+' · '+packets+' messages · '+presses+' appuis'+(heldKeys.size?' · clavier prioritaire':kind&&!neutral?' · relâche les commandes':'');
  const status=['Filtre standard','SDL indisponible · vérifier VODKA','Lecture USB indisponible','Filtre SDL appliqué · à vérifier en jeu','Filtre SDL refusé','Restauration SDL en attente','Aucune manette SDL · vérifier le mode SDL de VODKA','Modèle USB absent de SDL','Plusieurs DualSense identiques · filtre suspendu','Ouverture SDL refusée','DualSense non ouverte par le jeu via SDL','Liste SDL indisponible · vérifier VODKA','Entrée encore visible dans SDL · ferme avec F8'][shield]||'';
  const feedback=score?'VISE · '+(score-1)+'/8 demandes acceptées':'';
  if(n)n.textContent=pref().mode==='off'?'Navigation manette désactivée':text+' · '+status+(feedback?' · '+feedback:'');
  if(!badge){
   badge=document.createElement('div');badge.id='atlas-test39';
   badge.style.cssText='position:fixed;bottom:62px;left:50%;transform:translateX(-50%);background:#0b1024ee;color:#71edda;padding:6px 12px;border-radius:10px;font:600 12px system-ui;pointer-events:none;z-index:2147483646';
   document.body.append(badge)
  }
  badge.hidden=!visibleApp||pref().mode==='off'||(gate===3&&shield===0);
  badge.style.color=gate===3&&(shield===3||!shield)?'#71edda':'#ff9bbd';
  badge.textContent=gate===3?(usbTrial()?'SDL absent · essai VISE 8/8 · vérifier en jeu':status):gate===6?state+' · '+(shield?status:'attente SDL'):text
 }
 function report(a){
  const [raw,v,u=0,m=0,ack=0]=a;if(shield!==m)reset();usb=u;shield=m;score=ack;
  const g=raw===3&&strictSDL()&&!usbTrial()&&(m!==3||u!==3)?6:raw;
  if(g===2||g===3&&via!==v&&via!==0)pause();else if(g!==3)reset();
  gate=g;via=v;api.isolated=g===3;expires=performance.now()+900;
  if(!strictSDL()&&g===3&&!v&&u!==3&&visibleApp&&pref().mode!=='off'){if(!fallback)sampleWeb()}else stopWeb();
  health()
 }
 const api={drain,native(s){if(webIndex>=0)stopWeb();receive(s)},report,session(){announced=readySent=false;quiet=0;api.isolated=false;quitting=false;if(badge)badge.hidden=true;drain(false);stopWeb();heldKeys.clear();gate=-1;score=shield=usb=via=packets=presses=0;reset()},metrics,rendered,panning:false,isolated:false,init,receive,settings,reset,physical};
 function init(){
  const style=document.createElement('style');style.textContent=`
  #lp-help{inset:auto;margin:0;color:#f6f7ff;background:#0d1023f5;border:1px solid #49506b;border-radius:14px;padding:10px 14px;font:inherit;box-shadow:0 10px 26px #0005}
  #lp-help{left:50%;bottom:9px;transform:translateX(-50%);pointer-events:none;color:var(--mint);font-size:clamp(12px,.8125rem,26px);line-height:1.3;overflow-wrap:anywhere;box-sizing:border-box;text-align:center;max-width:94vw;width:max-content}
  .lp-current{outline:2px solid #5befd1!important;outline-offset:-2px;background-color:#224350!important}
  `;document.head.append(style);
  label=document.createElement('div');label.id='lp-help';label.popover='manual';document.body.append(label);
  window.addEventListener('keydown',e=>{heldKeys.add(e.code);physical()},true);
  window.addEventListener('keyup',e=>{
   heldKeys.delete(e.code);
   // A slow search repaint can consume the whole key-down priority window.
   if(visibleApp&&(e.target?.matches?.('input,textarea')||e.target?.isContentEditable))
    quiet=Math.max(quiet,performance.now()+850)
  },true);
  for(const name of ['pointermove','pointerdown','wheel'])window.addEventListener(name,e=>{
   if(!e.isTrusted)return;
   if(name==='pointermove'&&(virtual||(!e.movementX&&!e.movementY)))return;
   physical(name==='pointermove')
  },true);
  window.addEventListener('blur',()=>{stopWeb();heldKeys.clear();reset()});
  send(pref().mode==='off'?'G0':'G1');syncMask()
 }
 function clearFocus(){focusNode?.classList.remove('lp-current');focusNode=null}
 function stopPan(){
  if(api.panning){api.panning=false;endMotion()}
 }
 function reset(){
  backAt=null;stopPan();
  if(frame)cancelAnimationFrame(frame);frame=0;last=0;neutral=false;buttons=0;axes=[];kind=0;repeat=0;
  if(enabled){
   clearFocus();label.hidePopover();enabled=false;
   if(grabbing){cancelMotion();grabbing=false}
   if(!prevVirtual&&!mouseRelative&&virtual)setPointer(-1)
  }
 }
 // Late data is not a lost pad: stop moving, but do not require a release.
 // Buttons count as already held, so none is pressed again on return.
 function pause(){
  backAt=null;stopPan();
  if(frame)cancelAnimationFrame(frame);frame=0;axes=[];buttons=2047;
  if(grabbing){cancelMotion();grabbing=false}
 }
 // Mouse travel and a held stick or trigger work together: the pointer moves,
 // the zoom goes on. Travel only takes over from an idle pad. Clicks, wheel and keys always win.
 function physical(travel){
  if(!visibleApp||(travel&&(!enabled||axes.some(Boolean))))return;
  if(!travel)quiet=Math.max(quiet,performance.now()+135);
  reset()
 }
 function hints(){
  const ps=pref().icons==='ps'||(pref().icons==='auto'&&kind===2);
  label.textContent=   (ps?'✕ Choisir　○ Retour　△ Filtres　□ Favori　R3 Position':'A Choisir　B Retour　Y Filtres　X Favori　RS Position')+'　·　'+(ps?'L1 / R1':'LB / RB')+' Onglets'+(closeTime()?'　·　Maintenir '+(ps?'○':'B')+' pour fermer':'');
  if(!label.matches(':popover-open'))label.showPopover()
 }
 function settings(){
  const c=pref();c.closeMs=c.closeMs ?? '700';c.isolate=c.isolate ?? 'off';
  const select=(k,name,opts)=>'<label class="between">'+name+'<select class="btn" id="lp-'+k+'">'+Object.entries(opts).map(([v,n])=>'<option value="'+v+'" '+(c[k]===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
  modal('Manette',select('mode','Prise en charge',{auto:'Automatique',on:'Activée',off:'Désactivée'})+
   '<p class="tiny">Clavier et souris toujours prioritaires. Ouvre Atlas depuis le téléphone. Relâche les commandes avant de naviguer.</p>'+
   [['speed','Vitesse du curseur',10,100],['zoom','Vitesse du zoom',10,100],['dead','Zone morte',0,45]].map(([k,n,l,h])=>'<label class="la-slider"><span>'+n+'</span><input id="lp-'+k+'" type="range" min="'+l+'" max="'+h+'" value="'+c[k]+'"><b>'+c[k]+' %</b></label>').join('')+
   select('icons','Boutons',{auto:'Automatique',ps:'PlayStation',xb:'Xbox'})+
   '<p class="tiny">Stick gauche · Curseur　 Stick droit · Carte ou défilement dans un menu<br>Gâchettes · Zoom　 Croix directionnelle · Menus<br>Rond / B · Retour　 L1 / R1 · Onglets<br>Automatique ignore les très faibles mouvements à la prise en main. Activée répond dès la sortie de zone morte.</p>'+
   select('closeMs','Maintenir ○ / B pour fermer',{'500':'0,5 s','700':'0,7 s','1000':'1 s','0':'Désactivé'})+
   select('isolate','DualSense USB · Isolation',{off:'Standard',sdl:'SDL · essai'})+
   '<p class="tiny">Standard utilise VISE. Si SDL ne voit aucune manette, l’essai peut continuer via VISE après 8 réponses positives. Le compteur ne garantit pas l’isolation. Si le jeu réagit, ferme avec F8.</p>'+
   routeBtn('lp-quit','Fermer Atlas','btn wide')+
   '<p class="tiny" id="lp-health"></p><details><summary>Diagnostic Atlas · session</summary><p class="tiny">'+metrics.opens+' ouvertures · '+metrics.draws+' rendus · '+metrics.slow+' au-delà de 33 ms · maximum '+Math.round(metrics.peak)+' ms. Temps JavaScript de dessin uniquement, hors GPU et jeu.</p></details>'+routeBtn('lp-back','Retour aux réglages','btn wide'));
  wire('lp-back',displaySettings);wire('lp-quit',quit);
  health();
  for(const k of ['mode','speed','zoom','dead','icons','closeMs','isolate']){
   const n=el('lp-'+k);
   n.oninput=()=>{if(n.type==='range'){c[k]=+n.value;n.nextElementSibling.textContent=n.value+' %'}};
   n.onchange=()=>{if(n.tagName==='SELECT')c[k]=n.value;store();send(c.mode==='off'?'G0':'G1');syncMask();if(c.mode==='off'){stopWeb();reset()}else if(enabled)hints();health()}
  }
 }
 function setFocus(n){
  clearFocus();if(!n)return;
  n.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});focusNode=n;n.classList.add('lp-current');
  const r=n.getBoundingClientRect();px=r.left+r.width/2;py=r.top+r.height/2;place()
 }
 function navigate(i){
  const root=document.querySelector('.la-select')||(el('modal').open?el('modal'):document.body);
  const items=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled),select,textarea,summary,a[href]')].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&!n.closest('[hidden]'));
  if(!items.length)return;
  let j=items.indexOf(focusNode);
  if(j>=0&&focusNode.matches('input[type=range],input[type=number]')&&i>=2){adjust(focusNode,i===2?-1:1);return}
  const step=(i%2?1:-1);
  setFocus(items[j<0?0:(j+step+items.length)%items.length])
 }
 function adjust(n,d){
  if(d<0)n.stepDown();else n.stepUp();
  for(const e of ['input','change'])n.dispatchEvent(new Event(e,{bubbles:true}))
 }
 function back(){
  const menu=document.querySelector('.la-select');
  if(menu)menu.remove();
  else if(el('modal').open)el('modal').close();
  else if(mode)cancelMode();else if(!el('detail').hidden)closeInfo();
  else quit()
 }
 function choose(){
  const t=focusNode?.isConnected?focusNode:targetAt();if(!t||t.disabled)return;
  if(el('modal').open&&!el('modal').contains(t))return;
  if(t===canvas){if(pan){resetPan();if(raf)cancelAnimationFrame(raf);draw()}const p=local({clientX:px,clientY:py});press(p.x,p.y);return}
  if(t.matches('input[type=number]')){setFocus(t);return}
  if(t.matches('input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=color]),textarea')){t.focus({preventScroll:true});return}
  if(t.matches('input[type=range],input[type=number]')){setFocus(t);return}
  if(t.id==='hc-grip'||t.id==='hc-card'||t.dataset.drag!==undefined||t.dataset.edge||t===el('la-grip')){
   grabbing=true;keys=0;moveMouse([0,0,0,1]);return
  }
  clearFocus();activate(t)
 }
 // L1 / R1 change tab on the main screen and in the tour list. Elsewhere, and while drawing, they scroll.
 const paging=()=>!mode&&!document.querySelector('.la-select')&&(!el('modal').open||!!el('lt-tracks'));
 function turnTab(d){
  const tabs=[...el('nav').children],at=el('modal').open?tabs.indexOf(el('la-main')):tabs.findIndex(n=>n.classList.contains('active'));
  clearFocus();el('modal').close();
  tabs[(at+d+tabs.length)%tabs.length].click()
 }
 function scrollZone(fallback){
  const menu=document.querySelector('.la-select');if(menu)return menu;
  const dialog=el('modal'),t=targetAt();
  const can=n=>n&&n.clientHeight>0&&n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY);
  for(let n=t;n&&n!==document.body;n=n.parentElement){
   if(can(n))return n;
   if(n===dialog)break
  }
  if(dialog.open)return Array.from(dialog.querySelectorAll('#lt-results,[style*="overflow"],.list')).find(can)||dialog;
  const panel=el('panelMain'),detail=el('detail');
  if(t?.closest('aside'))return panel;
  if(t?.closest('#detail'))return detail;
  if(fallback)return !detail.hidden&&can(detail)?detail:panel;
  return null
 }
 function scroll(n,d){
  if(!n||!d)return;
  clearFocus();n.scrollTop+=d
 }
 function receive(s){
  if(quitting||(strictSDL()&&shield!==3&&!usbTrial())||!visibleApp||pref().mode==='off'||s==='G0'){reset();return}
  if(performance.now()>expires||!api.isolated){pause();return}
  const a=s.slice(1).split(',').map(Number);
  if(a.length!==8||a.some(v=>!Number.isInteger(v))||![1,2].includes(a[0])||a[1]<0||a[1]>32767||a.slice(2).some(v=>Math.abs(v)>1000))return;
  const now=performance.now(),family=a[0],b=a[1]&2047;packets++;if(b&~buttons)presses++;
  if(heldKeys.size)return;
  if(kind!==family)reset();else if(now-last>450)pause();
  kind=family;last=now;
  const dz=pref().dead/100;
  const stick=(x,y)=>{const length=Math.hypot(x,y)/1000,f=length<=dz?0:(Math.min(1,length)-dz)/(1-dz)/length;return [x*f/1000,-y*f/1000]};
  axes=[...stick(a[2],a[3]),...stick(a[4],a[5]),(Math.max(80,a[7])-Math.max(80,a[6]))/920];
  // Only controls used for navigation must be neutral. A system or touchpad
  // button held by the runner must not make all subsequent inputs unusable.
  const idle=!(b&2047)&&!axes.some(Boolean)&&a[6]<=80&&a[7]<=80;
  if(idle){neutral=true;if(frame){cancelAnimationFrame(frame);frame=0}}
  if(!axes[2]&&!axes[3]||b||axes[4])stopPan();
  const old=buttons;buttons=b;
  if(!neutral||now<quiet||(held&&!grabbing)||(!enabled&&(drag||cardDrag||keys>0))){if(!idle)neutral=false;return}
  if(!readySent){readySent=true;send('N')}
  if(!enabled){
   if(idle||(!b&&pref().mode==='auto'&&!axes.some(v=>Math.abs(v)>.12)))return;
   if(!announced){announced=true;send('A')}
   enabled=true;prevVirtual=virtual;if(!virtual)setPointer(1);place();hints()
  }
  const edge=b&~old;
  if(grabbing&&!(b&1)){moveMouse([0,0,0,0]);grabbing=false}
  if(edge&2){
   clearFocus();stopPan();
   if(grabbing){cancelMotion();grabbing=false;place();return}
   if(!closeTime()){back();return}
   backAt=now
  }
  if(backAt!==null){
   if(now-backAt>=closeTime()){quitting=true;reset();quit();return}
   if(!(b&2)){backAt=null;back()}
   return
  }
  if(edge&1536){
   if(!paging())scroll(scrollZone(true),edge&512?-64:64);
   else if((b&1536)!==1536&&!grabbing)turnTab(edge&512?-1:1)
  }
  if(edge&1)choose();
  else if(!el('modal').open){
   if(edge&8){clearFocus();action('profiles')}
   else if(edge&4){if(selected)action('star',selected);else pop('Sélectionne un lieu pour le mettre en favori')}
   else if(edge&256)position()
  }
  if(!enabled)return;
  if((b&240)&&((edge&240)||now>=repeat)){
   navigate(Math.floor(Math.log2(b&240))-4);repeat=now+((edge&240)?350:120)
  }
  if(!frame&&!idle){at=now-16;run(now)}
 }
 function run(now){
  frame=0;if(!enabled||!visibleApp||backAt!==null)return;
  if(now>expires||now-last>250){pause();return}
  const dt=clamp(now-at,0,40)/1000;at=now;
  const [x,y,u,v,z]=axes,scale=dt*innerHeight*pref().speed/50;
  if(x||y){
   clearFocus();px+=x*scale;py+=y*scale;place();
   if(grabbing)moveMouse([0,0,0,1])
  }
  const paged=paging()?0:buttons&1536,panel=(u||v||paged)?scrollZone(!!paged):null;
  if(panel&&!grabbing){
   stopPan();
   if(paged)scroll(panel,(buttons&512?-1:1)*dt*680);
   else if(!buttons)scroll(panel,v*dt*860)
  }else if(!el('modal').open&&!document.querySelector('.la-select')&&!gesture&&!grabbing&&!buttons){
   if(u||v){api.panning=!z&&!buttons;center(cam.x+u*scale/cam.z,cam.y+v*scale/cam.z,cam.z)}
   if(z){quickZoom();zoom(Math.exp(z*dt*2.1*pref().zoom/50))}
  }

  if(axes.some(Boolean)||buttons&1536)frame=requestAnimationFrame(run)
 }
 return api
})();

function packet(e){
 const m=e.data;
 if(typeof m?.drain==='boolean'){pad.drain(m.drain);return}
 if(Array.isArray(m?.padGate)){pad.report(m.padGate);return}
 if(typeof m?.isolation==='boolean'){pad.isolated=false;return}
 if(typeof m==='string'&&m[0]==='G'){pad.native(m);return}
 if(typeof m==='string'&&m[0]==='J'){onShortcut(m);return}
 if(m?.prepare)return;
 if(typeof m?.mnk==='boolean'){
  defaultKeys[1]=m.mnk?122:113;
  if(!cfg.keys)publishKeys();
 }
 if(typeof m?.glass==='boolean'){if(glass!==m.glass){glass=m.glass;geometry()}return}
 if(typeof m==='string'&&m[0]==='D'){routeReply(m);return}
 if(typeof m?.visible==='boolean'){
  if(visibleApp===m.visible){if(m.visible){send('R');if(virtual)place()}return}visibleApp=m.visible;pad.session();if(visibleApp)pad.metrics.opens++;renderLive();
  reportedMotion=false;
  if(visibleApp){publishKeys();if(virtual)place()}else{if(el('modal').classList.contains('hc-layout'))el('modal').close();window.helpAtlas?.(null)}
  document.body.classList.remove('la-peek');
  if(!visibleApp){
   mouseRelative=false;const menu={tab,sub,perKind,directory,folded};
   if(JSON.stringify(menu)!==JSON.stringify(cfg.lastMenu)){cfg.lastMenu=menu;store()}
   setPointer(-1);player=null;updateGps();document.querySelector('.la-select')?.remove();clearTimeout(viewTimer);save();emptyMap()}
  else{
   refillMap();
   if(canvas.clientWidth!==w||canvas.clientHeight!==h)resize();else redraw();
   if(trip?.live&&trip.run===S.run&&activeStop()&&(selected!==trip.id||el('detail').hidden)&&!el('modal').open&&!preview){
    showStage(activeStop())
   }
   drawStatus();primeMap();send('R')
  }
  return
 }
 if(typeof m?.pointer==='number'){
  if(m.pointer===-1)pad.session();
  mouseRelative=m.pointer===1&&visibleApp;
  if(m.pointer===1){if(!visibleApp)return;if(!virtual)setPointer(1);else place();send('P')}
  else setPointer(m.pointer);
  return
 }
 if(m?.motion){
  if(!visibleApp)return;
  const x=px,y=py;
  const [dx,dy,wheel,pressed]=m.motion;
  if(wheel||(keys>=0&&keys!==pressed))pad.physical();
  else if(dx||dy)pad.physical(true);
  moveMouse(m.motion);
  if(!reportedMotion&&virtual&&(x!==px||y!==py)){reportedMotion=true;send('M')}
  return
 }
 if(Array.isArray(m)){
  const old=player;
  if(m.length<4||!m.every(Number.isFinite))player=null;
  else player={x:512+m[0]/32,y:512-m[1]/32,alt:m[2],angle:-m[3]*Math.PI/180};
  lastGps=performance.now();
  if((gesture&&moved)||pad.panning)return;
  if(!old&&!player)return;
  // Bound idle GPS jitter against the last drawn pose, not each sample.
  if(old&&player&&Math.hypot(old.x-player.x,old.y-player.y)*cam.z<.3&&Math.abs(old.angle-player.angle)<.006&&Math.abs(old.alt-player.alt)<.1){player=old;return}
  if(old&&player&&old.x===player.x&&old.y===player.y&&old.angle===player.angle&&old.alt===player.alt)return;
  const track=player&&follow&&(cam.x!==player.x||cam.y!==player.y);
  if(track){cam.x=player.x;cam.y=player.y}
  drawStatus();
  if(track||pan)redraw();else if(!raf)updateGps();
  return;
 }
 if(typeof m?.hdr==='number'){setMode(m.hdr);return}
 if(m?.legacy!=null&&linked){if(m.alert>0){el("modal").close();selectPoint(m.alert-1)}return}
 if(m?.legacy!=null&&!linked){
  if(!established&&!cfg.converted){if(Array.isArray(m.legacy))m.legacy=m.legacy.join('');migrate(m);}
  linked=true;cfg.converted=true;store();badges();sync();bootTrip();
  if(m.alert>0)selectPoint(m.alert-1);
  else if(outstanding())pop(outstanding()+' rappels à consulter dans le journal');
 }
 if(m?.notes&&busy){
  for(const [idx,n] of Object.entries(m.notes)){
   const id=entries[Number(idx.slice(1))-1];
   if(id&&typeof n==='string'&&n&&!S.edits[id]?.note)applyPatch(id,{note:n.slice(0,1600)});
  }
  rebuild();save();refresh();panel();
 }
}
function migrate(m){
 busy=true;
 if(Array.isArray(m.counts)&&m.counts.length===S.counts.length)S.counts=m.counts.map(n=>Math.max(0,+n||0));
 if(m.filters?.length===128)enabled=new Set(Object.keys(db.cats).filter((k,i)=>m.filters[i]==='1'));
 for(let i=0;i<m.legacy.length;i++){
  const n=Number(m.legacy[i]),id=entries[i],p=byId.get(id);
  if(!n||!p)continue;
  if(n&2)stars.add(id);
  if(n&1){
   done.add(id);const other=guideFor.get(id);if(other)done.add(other);
   if(objective(p)){S.wins.push(id);if(other)S.wins.push(other)}
   if(validSet(p.k))changeCardsQuiet(p);
  }
 }
 cfg.chapter=m.chapter?? -1;cfg.checked=Array.from(m.checked||'').flatMap((b,i)=>b==='1'?[i]:[]);
 cfg.radius=m.radius||0;cfg.sound=m.sound!==false;cfg.quiet=m.quiet!==false;
 update(true);
}
// Keep map hit testing on the original canvas. GPS-only changes update three
// SVG shapes. During a padded pan the canvas and its overlay travel together.
let gpsLayer,gpsArrow,gpsLine,gpsRing;
function installGpsLayer(){
 const ns='http://www.w3.org/2000/svg';
 gpsLayer=document.createElementNS(ns,'svg');
 gpsLayer.id='la-player';gpsLayer.setAttribute('aria-hidden','true');
 gpsLayer.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;display:none';
 gpsLayer.innerHTML='<line stroke="#ff68ac" stroke-width="2" stroke-dasharray="6 7"/><circle r="21" fill="none" stroke="#ff68ac" stroke-width="2"/><g stroke-linejoin="round"><path d="M0 -14L-9 10L0 6L9 10Z" fill="#22edcf" stroke="#0a1525" stroke-width="5"/><path d="M0 -14L-9 10L0 6L9 10Z" fill="#22edcf" stroke="white" stroke-width="2"/></g>';
 [gpsLine,gpsRing,gpsArrow]=gpsLayer.children;
 canvas.after(gpsLayer)
}
function updateGps(){
 if(!player||pan||!visibleApp){gpsLayer.style.display='none';return}
 const a=project(player);
 gpsLayer.style.opacity=canvas.style.opacity;
 gpsLayer.style.display='block';
 gpsArrow.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+player.angle*180/Math.PI+')');
 gpsLine.style.display=gpsRing.style.display=target?'':'none';
 if(!target)return;
 const b=project(target);
 gpsLine.setAttribute('x1',a.x);gpsLine.setAttribute('y1',a.y);
 gpsLine.setAttribute('x2',b.x);gpsLine.setAttribute('y2',b.y);
 gpsRing.setAttribute('cx',b.x);gpsRing.setAttribute('cy',b.y)
}
function overlay(){
 paintRoute();updateGps();
 if(!pan)return;
 if(!player)return;
 const {x,y}=project(player);
 ctx.save();
 if(target){
  const end=project(target);ctx.strokeStyle='#ff68ac';ctx.lineWidth=2;ctx.setLineDash([6,7]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(end.x,end.y);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(end.x,end.y,21,0,2*Math.PI);ctx.stroke();
 }
 ctx.translate(x,y);ctx.rotate(player.angle);ctx.shadowColor='#081222';ctx.shadowBlur=6;
 ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(-9,10);ctx.lineTo(0,6);ctx.lineTo(9,10);ctx.closePath();
 ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#0a1525';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();ctx.fillStyle='#22edcf';ctx.fill();ctx.restore();
}
function quit(){setPointer(-1);send('q')}
window.atlasWindow=async op=>{if(op==='full')setFold(!folded);return true};
window.addEventListener('keydown',e=>{
 if(e.key==='F8'){e.preventDefault();e.stopImmediatePropagation();/* F8 belongs to the Luau edge detector. */}
 if(e.target?.matches?.('input,textarea,[contenteditable=true]')&&!e.ctrlKey&&!e.altKey&&e.key.length===1){e.stopPropagation();return}
 if(e.key==='F5'||(binds()[3]&&e.keyCode+(e.ctrlKey?256:0)===binds()[3])||(e.ctrlKey&&['r','p','m','l','n','w'].includes(e.key.toLowerCase()))){e.preventDefault();e.stopImmediatePropagation()}
},true);
window.addEventListener('click',e=>{if(e.target.closest?.('a[href^="http"]')){e.preventDefault();e.stopImmediatePropagation();pop('Lien externe désactivé dans le jeu')}},true);
let gesture=false,pan=null,origin=null;
function resetPan(){
 if(!pan)return;
 pan=null;
 canvas.style.transform='';canvas.style.transformOrigin='';
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0)
}
function endMotion(){
 gesture=false;origin=null;
 if(pan){resetPan();hits=[];cityHits=[];redraw()}
}
function installSearch(){
 if(typeof findPlaces!=='function')return;
 const cache=new Map();
 function normalized(value){
  let s=cache.get(value);
  if(s===undefined){
   s=norm(value);
   if(value.length<=200){if(cache.size>=24000)cache.clear();cache.set(value,s)}
  }
  return s
 }
 findPlaces=function(q){
 const words=q.split(' '),keys=Object.keys(db.cats),terms={},matched=[];
 for(const k of keys){
  const name=normalized(cats[k][0]),t=name+' '+(synonyms[k]||'')+(/^card/.test(k)?' carte cartes collection collectible':'');
  terms[k]=t;
  if(!scope&&words.every(w=>t.includes(w)))matched.push([k,name===q?0:name.startsWith(q)?1:name.includes(q)?2:3]);
 }
 const found=matched.sort((a,b)=>a[1]-b[1]||cats[a[0]][0].localeCompare(cats[b[0]][0],'fr')).map(a=>a[0]);
 const rows=[];
 for(const p of scope?guideVisible():all){
  if(hidden.has(p.id))continue;
  const extra=terms[p.k]||'';
  if(!words.every(w=>p.text.includes(w)||extra.includes(w)))continue;
  const n=normalized(p.name);
  const rank=n===q?0:n.startsWith(q)?1:n.includes(q)?2:words.every(w=>n.includes(w)||extra.includes(w)||normalized(p.area||'').includes(w))?3:4;
  rows.push({p,rank,d:distance(p,cam)});
 }
 return {found,list:rows.sort((a,b)=>a.rank-b.rank||a.d-b.d).map(r=>r.p)};
}
}
function installMotion(){
 quickZoom=()=>{
  zooming=true;clearTimeout(baseTimer);
  baseTimer=setTimeout(()=>{zooming=false;redraw()},100)
 };
 const drawOriginalBase=drawBase;
 // Retain a padded base after panning as long as it covers the viewport.
 drawBase=()=>{
  if(!dirty&&base&&base.z===cam.z&&!zooming){
   const a=project(base),x=a.x-base.bw/2,y=a.y-base.bh/2;
   if(x<=-1&&y<=-1&&base.bw+x>w+1&&base.bh+y>h+1){
    ctx.drawImage(base.surf,x,y,base.bw,base.bh);return
   }
  }
  drawOriginalBase()
 };
 const drawAtlas=draw,oldDraw=()=>{const t=performance.now();drawAtlas();pad.rendered(performance.now()-t)},rect=canvas.getBoundingClientRect.bind(canvas);
 // Map input is relative to the stationary stage, even when the image slides.
 canvas.getBoundingClientRect=()=>pan?canvas.parentElement.getBoundingClientRect():rect();
 const fullResize=resize;resize=()=>{if(!emptied)fullResize()}; // refillMap catches up
 draw=()=>{
  if(emptied){raf=0;return}
  const now=performance.now();
  if(win.cap&&gesture&&moved&&now-prevFrame<1000/win.cap-1){raf=requestAnimationFrame(draw);return}
  prevFrame=now;
  if((!pad.panning&&(!gesture||!moved||pointers.size!==1))||zooming||!w||!h||mode||spread){
   resetPan();oldDraw();overlay();return
  }
  const mx=Math.ceil(w*.15),my=Math.ceil(h*.12),W=w+2*mx,H=h+2*my;
  const scale=Math.min(1,dpr,Math.sqrt(4400000/(W*H)));
  const ref=pan||origin;
  const x=ref?(ref.x-cam.x)*cam.z:0,y=ref?(ref.y-cam.y)*cam.z:0;
  if(pan&&!dirty&&pan.z===cam.z&&pan.w===w&&pan.h===h&&pan.cx===cx&&pan.cy===cy&&
     x<pan.l-1&&x>pan.l-2*mx+1&&y<pan.t-1&&y>pan.t-2*my+1&&pan.id===selected&&pan.layer===visible){
   raf=0;
   canvas.style.transform='translate3d('+(x-pan.l)+'px,'+(y-pan.t)+'px,0) scale('+(W/w)+','+(H/h)+')';
   return
  }
  // Shift the existing margin toward travel without enlarging the bitmap.
  // Leave enough on the other side for small course corrections.
  const bias=(delta,margin)=>!pan?0:Math.round(clamp(delta/24,-1,1)*margin*.65);
  const l=mx+bias(x,mx),t=my+bias(y,my);
  if(base&&(Math.abs(project(base).x+l-W/2)>(base.bw-W)/2||Math.abs(project(base).y+t-H/2)>(base.bh-H)/2))dirty=true;
  const saved={x:cam.x,y:cam.y,z:cam.z,w,h,cx,cy,l,t,id:selected,layer:visible};
  if(!pan||pan.w!==w||pan.h!==h||!base||base.bw<W||base.bh<H){
   if(!base||base.bw<W||base.bh<H)dirty=true;
   canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
   ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  }
  pan=saved;
  canvas.style.transformOrigin='0 0';
  canvas.style.transform='translate3d('+(-l)+'px,'+(-t)+'px,0) scale('+(W/w)+','+(H/h)+')';
  try{
   w=W;h=H;cx+=l;cy+=t;
   // Spend part of the border budget in the direction of travel.
   if(dirty&&(x||y)){
    const X=cam.x,Y=cam.y;
    try{
     cam.x-=clamp(x*1.35,-W*.14,W*.14)/cam.z;
     cam.y-=clamp(y*1.35,-H*.14,H*.14)/cam.z;
     paintBase()
    }finally{cam.x=X;cam.y=Y}
   }
   oldDraw();overlay()
  }finally{w=saved.w;h=saved.h;cx=saved.cx;cy=saved.cy}
 };
 canvas.addEventListener('pointerdown',e=>{if(e.button===0&&pointers.size===1){gesture=true;origin={x:cam.x,y:cam.y}}else endMotion()});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,endMotion);
 window.addEventListener('blur',endMotion);
 window.addEventListener('resize',endMotion,true);
}
let localLabel=s=>s;
function initLocale(rows){
 Object.assign(data.lang,{'Affichage':'Display','Mise à l’échelle automatique':'Automatic scaling','Taille de l’interface':'Interface size','Réinitialiser':'Reset'});
 const dict=data.lang,labels=new WeakMap(),attrs=['title','aria-label','alt','placeholder'];
 const fr=raw.map(p=>[p.name,p.area,p.type,p.desc,p.orig]),guide=db.catalog.map(r=>r[4]);
 const fixed=[...Object.values(cats),...groups].map(a=>[a,a[0]]);
 const keys=Object.keys(dict).filter(k=>k.length>1&&dict[k]!==k).sort((a,b)=>b.length-a.length);
 const expr=new RegExp('(?<![\\p{L}])(?:'+keys.map(k=>k.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}])','gu');
 let english=false,protectedNames=new Set();
 const resolve=()=>cfg.language==='fr'||cfg.language==='en'?cfg.language:/^en\b/i.test(navigator.language)?'en':'fr';
 const translations=new Map();
 function convert(node,k){
  const src=k?node.getAttribute(k):node.data;
  if(!src||src.length>5000)return;
  const old=labels.get(node)?.[k];
  if(old&&old.en===src){
   if(!english){if(k)node.setAttribute(k,old.fr);else node.data=old.fr;delete labels.get(node)[k]}
   return
  }
  if(!english||!/[\p{L}]/u.test(src))return;
  const s=src.trim();
  if(protectedNames.has(s))return;
  let out=translations.get(src);
  if(out===undefined){
   out=Object.hasOwn(dict,s)?src.replace(s,()=>dict[s]):src.replace(expr,a=>dict[a]);
   if(src.length<160){if(translations.size>=2048)translations.clear();translations.set(src,out)}
  }
  if(src===out)return;
  if(!labels.has(node))labels.set(node,{});
  labels.get(node)[k]={fr:src,en:out};
  if(k)node.setAttribute(k,out);else node.data=out
 }
 function walk(root){
  if(!root.isConnected)return;
  const w=document.createTreeWalker(root,5);
  do{
   const n=w.currentNode;
   if(n.nodeType===3){if(!n.parentElement?.closest('style,script,textarea,svg,[data-locale]'))convert(n,'')}
   else if(n.nodeType===1)for(const a of attrs)if(n.hasAttribute(a))convert(n,a)
  }while(w.nextNode())
 }
 const watch=new MutationObserver(changes=>{
  for(const c of changes){
   if(c.type==='attributes')convert(c.target,c.attributeName);
   else if(c.type==='characterData')walk(c.target);
   else for(const n of c.addedNodes)walk(n)
  }
 });
 function apply(){
  watch.disconnect();
  const next=resolve()==='en',changed=english!==next;
  english=next;document.documentElement.lang=english?'en':'fr';
  localLabel=english?s=>Object.hasOwn(dict,s)?dict[s]:s:s=>s;
  if(changed){
   translations.clear();protectedNames.clear();
   raw.forEach((p,i)=>{
    const a=english&&rows[p.id];
    [p.name,p.area,p.type,p.desc,p.orig]=a?[...a,fr[i][0]]:fr[i];
    if(a){protectedNames.add(a[0]);protectedNames.add(a[3])}
   });
   db.catalog.forEach((r,i)=>r[4]=english?data.enCatalog[i]||guide[i]:guide[i]);
   for(const [a,s] of fixed)a[0]=english?dict[s]||s:s;
   for(const p of [...Object.values(S.edits),...Object.values(S.pins)])for(const k of ['name','note','desc'])if(p[k])protectedNames.add(p[k]);
   rebuild();
   if(target)target=byId.get(target.id)||target;
   panel();if(selected&&byId.has(selected)&&!el('detail').hidden)info(byId.get(selected),false);
   drawStatus();redraw()
  }
  send(english?'L1':'L0');
  if(changed&&trip?.live&&activeStop())sendHud(trip,activeStop());
  for(const b of document.querySelectorAll('[data-lang]')){
   const active=b.dataset.lang===(cfg.language||'auto');
   b.setAttribute('aria-pressed',String(active));b.className=active?'primary':'btn';
   if(b.dataset.lang==='auto')b.textContent='Auto · '+(/^en\b/i.test(navigator.language)?'EN':'FR')
  }
  if(changed)walk(document.body);else walk(el("modal"));
  if(english)watch.observe(document.body,{subtree:true,attributes:true,attributeFilter:attrs,characterData:true,childList:true})
 }
 const show=modal;
 modal=function(title,...args){
  const r=show(title,...args);
  if(title==='Réglages et sauvegardes'||title==='Réglages en jeu'){
   const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:10px 0 15px';
   bar.innerHTML='<b style="margin-right:auto">Langue</b><span data-locale style="display:flex;gap:5px"><button type="button" data-lang="auto">Auto</button><button type="button" data-lang="fr">Français</button><button type="button" data-lang="en">English</button></span>';
   el('modal').querySelector('.heading').after(bar);
   for(const b of bar.querySelectorAll('button')){
    b.style.cssText='padding:7px 9px;font-size:.75rem;border-radius:9px';
    b.onclick=()=>{cfg.language=b.dataset.lang;store();apply()}
   }
   apply()
  }
  return r
 };
 window.addEventListener('languagechange',apply);apply()
}

function attach(rows){
 
 // Entry numbers never move: removed places leave a gap, new places go last.
 entries=raw.map(p=>p.id);
 const late=entries.splice(entries.length-data.added);
 for(const [i,id] of data.gone)entries.splice(i,0,id);
 for(const p of guidePoints){if(p.link)guideFor.set(p.link,p.id);else if(!data.gone.some(g=>g[1]===p.id))entries.push(p.id)}
 entries.push(...late);
 if(entries.length!==data.pics.length)throw Error('Version Atlas incompatible');
 entries.forEach((id,i)=>{if(!id)return;indices.set(id,i);if(guideFor.has(id)||tracked(byId.get(id))||cats[byId.get(id).k][1]===5)member.push(i)});
 const st=document.createElement('style');st.textContent=`
 body,dialog{filter:var(--la-light,none)}
 #stage{height:calc(100% - var(--top) - 46px)}
 #la-bar{height:46px;background:#111426;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:6px;padding:0 20px;position:relative;z-index:4;white-space:nowrap;overflow-x:auto;scrollbar-width:thin}
 #la-bar button{color:#c1c6dc;font-size:14px;padding:7px 12px;border-radius:8px;flex-shrink:0;gap:7px}
 #la-bar button:hover,#la-bar .on{background:#54edd616;color:var(--mint)}
 #la-bar #la-quit{color:var(--pink);border:1px solid #ff68ac40}
 #la-bar #la-target{color:var(--pink);min-width:80px;flex-shrink:1;max-width:320px}
 #la-target span{overflow:hidden;text-overflow:ellipsis}
 #la-display{margin-left:auto}
 #la-distance{margin:8px 0}
 .la-check{display:flex;align-items:center;gap:12px;padding:12px 0;cursor:pointer;border-bottom:1px solid var(--line)}
 .la-check input,#la-lum{accent-color:var(--mint);cursor:pointer}
 #la-lum{margin:25px 0 6px}
 #windowTools,#lt-options[hidden],#lt-kind{display:none}
 #lt-results{display:grid;gap:4px;max-height:min(28vh,245px);overflow:auto;margin-top:8px}
 html.la-virtual .la-select,html.la-virtual #lt-results{scrollbar-width:none}
 html.la-virtual .la-select::-webkit-scrollbar,html.la-virtual #lt-results::-webkit-scrollbar{display:none}
 #lt-results button{justify-content:flex-start;gap:10px;text-align:left}
 #lt-results [aria-pressed=true],#lt-picker{color:var(--mint);background:#54edd612;border-color:#54edd643;gap:8px}
 #lt-options{margin:8px 0 14px}
 #lt-first,#lt-count{display:block;line-height:1.55}
 #lt-first{margin-top:7px}
 #lt-title{margin-bottom:10px}
 html.la-virtual *::backdrop,html.la-virtual *:hover,html.la-virtual input,html.la-virtual button,html.la-virtual [popover]{cursor:none!important}
 
 @media(max-width:1050px){#la-bar{padding:0 5px;gap:2px}#la-bar button{padding:6px;font-size:12px}#la-target{display:none}}
 `;document.head.append(st);
 const bar=document.createElement('div');bar.id='la-bar';
 bar.innerHTML='<div id="la-grip"></div>'+button('tour','Tournées','route')+button('gps','GPS en attente','focus')+button('near','Au plus proche','target')+button('radar','Radar','layers')+button('journal','Journal','bookmark')+button('target','')+button('display','Affichage','gear')+button('quit','Fermer · F8','x');
 for(const n of bar.querySelectorAll('button'))n.setAttribute('aria-label',n.textContent||'Repère Atlas');
 el('stage').before(bar);
 for(const [i,fn] of Object.entries({tour:()=>{const t=preview||trip;preview=null;tourBadge();redraw();if(t)details(t);else tourPanel()},gps:position,near:closestPoint,radar,journal,display:displaySettings,quit,target:clearTarget}))el('la-'+i).onclick=fn;
 installGpsLayer();mountWindow();pad.init();installMotion();installSearch();mountPlanner();initExtra();tourBadge();
 const oldInfo=info;info=(p,f)=>{if(p)follow=false;oldInfo(p,f);
 // Atlas.html centers details in stage coordinates, including when floating.
 targetLine()};
 let written=null;
 const oldSave=save;save=()=>{
 const serialState=JSON.stringify(getState());
 if(written!==serialState){try{localStorage.setItem(storageKey,serialState);written=serialState}catch{oldSave()}}
 if(!settingStep&&trip){
 if(trip.run!==S.run){trip.live=false;trip=null;preview=null;send('T0');store();tourBadge()}
 else if(trip.live&&(!activeStop()||doneStop(trip,activeStop())||hidden.has(trip.id)))queueMicrotask(()=>{if(trip?.live&&(!activeStop()||doneStop(trip,activeStop())||hidden.has(trip.id)))advance(player||cam)})
 }
 clearTimeout(cursor);cursor=setTimeout(sync,80)};
 const oldCenter=center;center=(...a)=>{if(follow){follow=false;drawStatus()}oldCenter(...a)};
 const stop=()=>{follow=false;drawStatus()};
 canvas.addEventListener('pointerdown',stop);canvas.addEventListener('pointerup',drawStatus);
 // Spread each notch over a few frames, starting with the next one. Anything else
 // that moves the camera, a pointer-down or hide/reopen drops what is left.
 let glide=0,glideX=0,glideY=0,glideAt=0,glideFrame=0,glideCam='';
 const camKey=()=>cam.x+','+cam.y+','+cam.z,calm=matchMedia('(prefers-reduced-motion: reduce)');
 function glideStep(){
  const now=performance.now(),dt=now-glideAt;glideFrame=0;glideAt=now;
  if(!visibleApp||gesture||dt>250||camKey()!==glideCam){glide=0;return}
  const step=calm.matches||Math.abs(glide)<.004?glide:glide*(1-Math.exp(-Math.min(dt,40)/45));
  glide-=step;quickZoom();zoom(Math.exp(step),glideX,glideY);
  if((glide>0&&cam.z>=148)||(glide<0&&cam.z<=.43))glide=0;
  glideCam=camKey();if(glide)glideFrame=requestAnimationFrame(glideStep)
 }
 function glideZoom(delta,x,y){
  if(!glideFrame||camKey()!==glideCam||glide*delta<0)glide=0;
  glide+=delta;glideX=x;glideY=y;glideCam=camKey();
  if(!glideFrame){glideAt=performance.now();glideFrame=requestAnimationFrame(glideStep)}
 }
 canvas.addEventListener('wheel',e=>{
  if(!visibleApp||gesture||(virtual&&e.isTrusted))return;
  e.preventDefault();e.stopImmediatePropagation();
  const {x,y}=local(e),delta=-clamp(e.deltaY*(e.deltaMode?15:1),-180,180)*.0027;
  if(!Number.isFinite(delta)||!delta)return;
  if((delta>0&&cam.z>=148)||(delta<0&&cam.z<=.43))return;
  const wasFollowing=follow;
  follow=false;glideZoom(delta,x,y);
  if(wasFollowing)drawStatus()
 },{capture:true,passive:false});
 const panel=el('panelMain');
 function quickStart(){
  const prep=panel?.querySelector('[data-act="tour"]');
  if(!prep||panel.querySelector('#la-direct'))return;
  const k=prep.dataset.id||scopeKind||perKind;
  if(!k||!cats[k])return;
  const b=document.createElement('button');b.id='la-direct';b.className='primary wide';
  b.textContent='Démarrer avec GPS';b.style.marginTop='6px';
  b.onclick=()=>{builder(k);if(el('lt-kind').value===k&&!el('lt-start').disabled)el('lt-start').click()};
  prep.after(b)
 }
 if(panel){new MutationObserver(quickStart).observe(panel,{childList:true,subtree:true});quickStart()}
 const expand=document.querySelector('[data-act="full"]');
 if(expand){expand.title='Replier ou ouvrir le panneau';expand.ariaLabel=expand.title}
 initMouse();conn.addEventListener('message',packet);
 setMode(-1);badges();drawStatus();resize();
 setInterval(()=>{if(player&&!gesture&&performance.now()-lastGps>1800){player=null;drawStatus();if(pan)redraw();else updateGps()}},500);
 try{initLocale(rows)}catch(e){console.error('Atlas locale',e)}
 emptyMap(); // Preloaded, not shown yet: the first drawing alone reserved 300 to 650 MB.
 // First opening only: the grey first surface lasted up to 67 ms after drawing started, so tell the host 150 ms after it.
 let since=0;const shown=t=>{since||=t;t-since<150?requestAnimationFrame(shown):send('V')};
 document.addEventListener('visibilitychange',()=>requestAnimationFrame(shown),{once:true});
 send('y');
}
// Observe the app's own ready flag instead of polling a hidden tab.
// Decode the translation table while the map database is loading.
async function translations(){
 try{
  const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(data.enRows):Uint8Array.from(atob(data.enRows),c=>c.charCodeAt(0));
  return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 }catch(e){console.error('Locale data',e);return {}}
}
window.addEventListener('DOMContentLoaded',()=>{
 const loading=el('loading');
 if(!loading){send('e');return}
 const rows=translations();
 let done=false;
 const watch=new MutationObserver(startWhenReady);
 const deadline=setTimeout(()=>{if(!done){done=true;watch.disconnect();send('e')}},16000);
 async function startWhenReady(){
  if(done||!loading.hidden)return;
  done=true;watch.disconnect();clearTimeout(deadline);
  try{attach(await rows)}catch(e){console.error('Atlas en jeu',e);send('e')}
 }
 watch.observe(loading,{attributes:true,attributeFilter:['hidden']});
 startWhenReady()
},{once:true});
})();
