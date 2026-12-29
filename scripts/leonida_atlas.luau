-- Leonida Atlas 1.1.6. The HTML application is the only map renderer.
local I,G,U=vise.input,vise.gameui,vise.ui
local P=G and G.phone
local E=vise.events
local function log(t)vise.log("[Atlas Web] "..t)end
local function get(k,def)
 local ok,v=pcall(vise.storage.get,k)
 if ok and type(v)==type(def)then return v end
 return def
end
local function emit(v)E.emit("atlas.web.request",v)end
local open,phone,app,icon,clock,retry=false,false,nil,nil,0,5 -- 5 s : Atlas Menu se signale avant
local menu=false -- Atlas Menu ouvre la carte : pas besoin de notre icône
local ack,started,poll,playing,ready,lastClose=0,0,0,false,false,-1
local alert,expires,note,txt=nil,0,0,""
local radarNext,lastPos,mask,radius,sound,quiet=0,0,"",0,true,true
local candidates,ignored,loaded={},{},0
local initial,notes,nextNotes=nil,{},0
local english=get("english",false)
local labels={["Tournée"]="Tour",["Valider"]="Confirm",["Reporter"]="Skip",["GPS confirmé"]="GPS confirmed",["GPS non confirmé"]="GPS unconfirmed",["GPS indisponible"]="GPS unavailable",["Retrait envoyé"]="Removal sent",["GPS laissé intact"]="GPS unchanged",["En cours"]="In progress",["Approche à 60 m"]="Get within 60 m",["Mise à jour…"]="Updating…",["Tournée en pause · F8 pour ouvrir Atlas"]="Tour paused · F8 to open Atlas",["Tournée terminée dans Atlas"]="Tour completed in Atlas",["Erreur WebView2"]="WebView2 error",["Événements VISE indisponibles"]="VISE events unavailable",["Tournée suspendue · rouvre Atlas avec F8"]="Tour suspended · reopen Atlas with F8",["Position indisponible"]="Position unavailable",["Approche à moins de 60 m pour valider"]="Get within 60 m to confirm",["Vérifie LeonidaWeb.asi dans VISE"]="Check LeonidaWeb.asi in VISE",["Ouverture de Leonida Atlas…"]="Opening Leonida Atlas…",["Fenêtre du jeu inactive"]="Game window inactive",["Démarrage Windows impossible"]="Windows startup failed",["Vérifie l’installation de Leonida Atlas"]="Check Leonida Atlas installation",["WebView2 indisponible"]="WebView2 unavailable",["Création du contrôle impossible"]="Could not create control",["Interface WebView2 indisponible"]="WebView2 interface unavailable",["Vérifie Atlas.html"]="Check Atlas.html",["Version HTML incompatible"]="Incompatible HTML version",["Délai WebView2 dépassé"]="WebView2 timed out",["Affichage impossible"]="Display unavailable",["Carte interrompue · rouvre avec F8"]="Map stopped · reopen with F8"}
local function tr(s)return english and labels[s] or s end
local function flash(t)txt=t;note=clock+5;log(t)end
local function apply(s)
 if type(s)=="string" and #s==3459 then s..=string.rep("0",321)end -- réglage enregistré avant la 1.1.6
 if type(s)~="string" or #s~=3780 or not s:match("^r%d%d%d[01][01][0-7]+$")then return end
 if s==mask then return end
 mask=s;radius=math.clamp(tonumber(s:sub(2,4)),0,500);sound=s:sub(5,5)=="1";quiet=s:sub(6,6)=="1"
 ignored={};radarNext=clock;alert=nil
 if s~=get("webRadar","")then
  local ok,yes=pcall(vise.storage.set,"webRadar",s)
  if not ok or not yes then log("Radar actif pour cette session seulement")end
 end
end
apply(get("webRadar",""))
local warm=false
local nextWarm=.5
local transferred=false
local function migrate(index)
 if transferred then initial={legacy="",alert=index};return end
 local flags,counts,checks={},{},{}
 for i=1,33 do
  local n=i==33 and 118 or 320
  flags[i]=(get("p"..i,"")..string.rep("0",n)):sub(1,n)
 end
 for i=1,26 do counts[i]=get("m"..i,0)end
 for i=1,25 do checks[i]=get("w"..i,false)and "1" or "0" end
 initial={legacy=flags,counts=counts,checked=table.concat(checks),filters=get("filters",""),
  chapter=get("opt_chapter",-1),radius=get("opt_radius",0),quiet=get("opt_quiet",true),
  sound=get("opt_sound",true),alert=index}
 notes={}
 local tmp,used={},0
 for i=1,108 do
  local group=get("notes"..i,{})
  for k,s in pairs(group) do
   if type(k)=="string" and k:match("^i%d+$")and type(s)=="string"and #s<3900 then
    if used+#s+30>7500 then table.insert(notes,{notes=tmp});tmp={};used=0 end
    tmp[k]=s;used+=#s+30
   end
  end
 end
 if used>0 then table.insert(notes,{notes=tmp})end
end
local releaseUntil=-1
local sampledMask,closeMask,sampledAt=0,0,-1
local function releaseLimit()return lastClose+9 end
-- Only keys already pressed at closure can extend the keyboard drain.
local heldAtClose={}
local function snapshot()
 table.clear(heldAtClose)
 if not I.is_down then return end
 for _,key in ipairs({"LMB","RMB","SPACE","ENTER","SHIFT","CTRL","ALT","TAB","ESC","UP","DOWN","LEFT","RIGHT"})do
  if I.is_down(key)then heldAtClose[key]=true end
 end
 for key=48,90 do if I.is_down(key)then heldAtClose[key]=true end end
end
local fault,nextGuard,lastGuardResult=false,0,nil
local closingProbe=false
local function close()
 if not open then return end
 open=false;ready=false;playing=false;lastClose=clock;releaseUntil=clock+.16;closingProbe=true
 closeMask=clock>=sampledAt and clock-sampledAt<.15 and sampledMask or 0;sampledMask=0
 local captured=pcall(snapshot)
 -- A clear keyboard and SDL sample allows a shorter handoff. The USB
 -- watchdog and the native snapshot still extend it on held controls.
 if captured and I.is_down and next(heldAtClose)==nil and closeMask==0 and sampledAt>=started and clock-sampledAt<.1 and not fault then
  releaseUntil=clock+.13
 end
 pcall(emit,false)
 if phone and app and P and P.overlay_set then pcall(P.overlay_set,app,false)end
 phone=false;notes={};initial=nil
 log("Interface fermée")
end
local errors={"Fenêtre du jeu inactive","Démarrage Windows impossible","Vérifie l’installation de Leonida Atlas","WebView2 indisponible","Création du contrôle impossible","Interface WebView2 indisponible","Vérifie Atlas.html","Version HTML incompatible","Délai WebView2 dépassé","Affichage impossible","Carte interrompue · rouvre avec F8"}
-- Only a live, explicitly started tour authorises a shortcut while Atlas is hidden.
local tour,waiting,hotAt,ping,untilKey=nil,0,0,0,0
local bind={112,122,114,333,123,18}
local function keyLabel(code)
 local n=code%256
 local prefix=code>=256 and "Ctrl+" or ""
 if n==0 then return "Off"end
 if n>=112 and n<=123 then return prefix.."F"..(n-111)end
 return prefix..string.char(n)
end
local function pressed(i)
 local key=bind[i]
 if not key or key==0 then return false end
 local ctrl=I.is_down and I.is_down("CTRL")or false
 return ctrl==(key>=256)and I.just_pressed(keyLabel(key%256))
end
local function keyConfig(v)
 local b={}
 if #v~=19 or not v:match("^K%d+$")then return end
 for i=1,6 do
  local k=tonumber(v:sub(3*i-1,3*i+1))
  local n=k%256
  if k>379 or n==119 or not(k==0 or (i==6 and k==18) or (n>=112 and n<=123)or(k>=321 and k<=346))then return end
  b[i]=k
 end
 bind=b
end

local paused=nil
local owned,wpPending,wpCheck
local function matches(a,b) return a and b and a.x==b.x and a.y==b.y end
local function receiveTour(v)
 if #v>340 or not(open or clock-lastClose<.45 or clock<untilKey)then return end
 local stop=v:match("^TP(%d+)$")
 if stop and tour and tonumber(stop)==tour.id then
  paused=tour.id;tour=nil;waiting=0;hotAt=clock+.5;flash("Tournée en pause · F8 pour ouvrir Atlas");return
 end
 if v=="T0" or v=="T1" or v=="T2" then
  tour=nil;paused=nil;waiting=0
  if v~="T0"then
   if v=="T2" and vise.audio then pcall(vise.audio.play,"atlas/ui/near.wav")end
   flash("Tournée terminée dans Atlas")
  end
  return
 end
 local seq,x,y,n,total,mode,a,b,photo,xp,yp,eta,alpha,title=v:match("^T(%d+):(%-?%d+):(%-?%d+):(%d+):(%d+):(%d+):(%d+):(%d+):(%d+):(%d+):(%d+):(%d+):(%d+):(.+)$")
 if not seq then return end
 local t={id=tonumber(seq),x=tonumber(x)/10,y=tonumber(y)/10,n=tonumber(n),total=tonumber(total),mode=tonumber(mode),a=tonumber(a),b=tonumber(b),photo=tonumber(photo),xp=tonumber(xp),yp=tonumber(yp),eta=tonumber(eta),alpha=tonumber(alpha),title=title}
 if t.id>999999 or math.abs(t.x)>16384 or math.abs(t.y)>16384 or t.total<1 or t.total>20000 or t.n>t.total or t.mode>26047 or t.photo>20000 or t.xp>100 or t.yp>100 or t.alpha>100 or t.a>11 or t.b>11 or t.a<1 or t.b<1 or t.a==t.b or #title>235 then return end
 t.imperial=t.mode>=16384;t.mode=t.mode%16384;if t.mode>9663 then return end
 t.size=math.floor(t.mode/64);if t.size==0 then t.size=100 else t.size=math.clamp(t.size,50,150)end
 if t.title:match("^~%x+$")then
  local bytes=t.title:sub(2):gsub("%x%x",function(v)return string.char(tonumber(v,16))end)
  if #bytes*2==#t.title-1 then t.title=bytes end
 end
 -- Layout/opacity changes also issue a fresh revision. Preserve only this destination.
 if bit32.band(t.mode,4)>0 then
  if matches(t,owned) and not wpPending then t.status="GPS confirmé"
  elseif matches(t,tour) and bit32.band(tour.mode,4)>0 then t.status=tour.status end
 end
 if matches(t,tour) then t.d=tour.d end
 paused=nil;tour=t;note=0;waiting=0;ping=0;hotAt=clock+.38
end

-- Only set a native player waypoint from an explicit Atlas selection.
local wpTarget=nil
local function wpResult(n,code)
 if code==2 or code==3 then log("Destination GPS non confirmée, requête "..n)end
 if tour and bit32.band(tour.mode,4)>0 and wpTarget and wpTarget.id==n and matches(wpTarget,tour) then
  tour.status=({ "GPS confirmé  ·  F8 Options", "GPS non confirmé  ·  F8 Réessayer", "GPS indisponible", "Retrait envoyé", "GPS laissé intact" })[code]
 end
 emit("D"..n..":"..code)
end
local function acceptDestination(v)
 if #v>55 or not (clock<untilKey or open or (not open and clock-lastClose<.35))then return end
 local op,id,x,y,z=v:match("^([WC])(%d+):(%-?%d+):(%-?%d+):(%-?%d+)$")
 if not id then return end
 id=tonumber(id);x=tonumber(x)/10;y=tonumber(y)/10;z=tonumber(z)/10
 if id<1 or id>999999 or math.abs(x)>16384 or math.abs(y)>16384 or math.abs(z)>2000 or (x==0 and y==0)then return end
 wpPending={op=op,id=id,x=x,y=y,z=z}
 wpTarget=wpPending
 if matches(tour,wpTarget) then tour.status=nil end
end
local function currentDestination()
 local call=vise.native.call
 local ok,on=pcall(call,"MAP::IS_WAYPOINT_ACTIVE","->b")
 if not ok then return nil end
 if not on then return false end
 local got,x,y=pcall(call,"MAP::_GET_WAYPOINT_COORDS","->v3")
 if not got then got,x,y=pcall(call,"MAP::_GET_ACTIVE_WAYPOINT_COORDS","->v3")end
 if got and type(x)=="number" and type(y)=="number" then return {x=x,y=y}end
 return nil
end
local function same(a,b)
 return a and b and (a.x-b.x)^2+(a.y-b.y)^2<=4
end
local lastSet
local function placeWaypoint(t)
 local ok,why=pcall(vise.native.call,"HUD::_SET_NEW_WAYPOINT_AT_COORD","f32,f32,f32,i32->",t.x,t.y,t.z,0)
 if not ok then wpResult(t.id,3);log("GPS indisponible "..tostring(why));return end
 lastSet=t;t.at=clock+.10;t.deadline=clock+.90;wpCheck=t
end
local function driveDestination()
 if wpPending then
  local t=wpPending;wpPending=nil;wpCheck=nil
  if not vise.native.available() then wpResult(t.id,3);return end
  local active=currentDestination()
  if t.op=="C" then
   if not same(owned,t) or not same(owned,active)then
    owned=nil;wpResult(t.id,5);return
   end
   local ok=pcall(vise.native.call,"MAP::SET_WAYPOINT_OFF","->")
   owned=nil;lastSet=nil;wpResult(t.id,ok and 4 or 5);return
  end
  -- Some builds keep the first blip until an intervening frame with no waypoint.
  -- Never clear a destination the player changed independently.
  local previous=owned or lastSet
  owned=nil
  if same(active,previous) and not same(active,t) then
   local ok=pcall(vise.native.call,"MAP::SET_WAYPOINT_OFF","->")
   if ok then
    t.waitFor=previous;t.at=clock+.06;t.deadline=clock+.35;wpCheck=t;return
   end
  end
  placeWaypoint(t)
 elseif wpCheck and clock>=wpCheck.at then
  local t=wpCheck
  if not vise.native.available()then wpCheck=nil;wpResult(t.id,3);return end
  local active=currentDestination()
  if t.waitFor then
   if same(active,t.waitFor) and clock<t.deadline then t.at=clock+.05;return end
   wpCheck=nil
   if active and not same(active,t.waitFor) and not same(active,t)then wpResult(t.id,5);return end
   t.waitFor=nil;placeWaypoint(t)
  elseif same(t,active)then
   owned=t;wpCheck=nil;wpResult(t.id,1)
  elseif clock>=t.deadline then wpCheck=nil;wpResult(t.id,2)
  else t.at=clock+.12 end
 end
end
-- Short lease, renewed on the VISE thread only for a live Sony reader.
local usbUntil,usbTailUntil=-1,-1
local function reply(v)
 if v=="L1" or v=="L0" then
  if english~=(v=="L1")then english=v=="L1";pcall(vise.storage.set,"english",english)end
  return
 end
 if v=="Y" then
  if not open and clock<releaseUntil and clock<releaseLimit() then
   usbTailUntil=math.min(clock+.16,releaseLimit());usbUntil=usbTailUntil
   releaseUntil=math.max(releaseUntil,usbTailUntil)
  end
  return
 end
 if v=="U" then
  if open or clock<releaseUntil then usbUntil=clock+.36 end
  return
 end
 if v=="H" then if not open and clock<releaseUntil and clock-lastClose<6 then releaseUntil=math.max(releaseUntil,clock+.14) end;return end
 if type(v)=="string"and v:sub(1,1)=="K"then keyConfig(v);return end
 if type(v)=="string" and v:sub(1,1)=="T" then receiveTour(v);return end
 if type(v)=="string" and v:match("^[WC]")then acceptDestination(v);return end
 if type(v)=="string" then apply(v);return end
 if not open or type(v)~="number" then return end
 ack=clock
 if v<=0 then
  close()
  if v<0 then flash(errors[-v] or "Erreur WebView2")end
 elseif v==2 and not ready then
  ready=true;playing=true;log("Interface HTML prête ~"..math.floor((clock-started)*1000+.5).." ms (temps script)")
  emit(initial);transferred=#notes==0;initial=nil;nextNotes=clock+.25
 end
end
local function launch(native)
 if open or clock-lastClose<.16 then return end
 if not E then flash("Événements VISE indisponibles");return end
 if native and P and P.overlay_set then
  local ok,result=pcall(P.overlay_set,app,true,"Leonida Atlas")
  if not ok or result==false then return end
  phone=true
 end
 fault=false;nextGuard=0;lastGuardResult=nil;usbUntil=-1;usbTailUntil=-1
 closingProbe=false;open=true;ready=false;warm=true;started=clock;ack=clock;poll=clock;lastPos=0;note=0
 migrate(alert and clock<expires and alert[1] or 0)
 alert=nil;emit(true);log(phone and "Téléphone" or "Ouverture F8")
end
-- Atlas owns its lifetime after launch. A phone Back event must not
-- dismiss a form or let subsequent keystrokes drive the vehicle.
local function detachPhone()
 if phone and app and P and P.overlay_set then pcall(P.overlay_set,app,false) end
 phone=false
 log("Téléphone rendu au jeu, Atlas maintenu jusqu’à F8")
end
local function phoneTick()
 if not P or not P.app_add or not P.app_poll or not P.is_open or not G.available or not G.picture_load then return end
 if menu and app and clock>=retry then
  retry=clock+5
  if phone then detachPhone()end
  local ok,gone=pcall(P.app_remove,app)
  if ok and gone~=false then app=nil;log("Icône retirée, Atlas Menu ouvre la carte")end
 end
 if not menu and not app and clock>=retry and G.available()then
  retry=clock+5
  if not icon then icon=G.picture_load("atlas/icon.png")end
  if icon then
   local id=P.app_add("leonida_atlas","Leonida Atlas",icon)
   if type(id)=="number" and id~=0 then app=id;log("Icône prête")end
  end
 end
 if not app then return end
 local visible=P.is_open()
 if phone and not visible then detachPhone();return end
 if phone and P.screen_state and clock>started+.4 then
  local s=P.screen_state()
  if type(s)=="table" and type(s.overlay_token)=="number" and s.overlay_token~=app then phone=false;return end
 end
 if visible and P.app_poll(app)==app and not open then
  launch(true)
  if not open then launch(false)end
 end
end
local function readGPS()
 if not vise.native.available() then return nil end
 local call=vise.native.call
 local ok,ped=pcall(call,"PLAYER::PLAYER_PED_ID","->h")
 if not ok or not vise.native.handle_valid(ped) then return nil end
 local got,x,y,z=pcall(call,"ENTITY::GET_ENTITY_COORDS","h,b->v3",ped,true)
 if not got or type(z)~="number" or (x==0 and y==0) or not (math.abs(x)<16384 and math.abs(y)<16384) then return nil end
 local h,a=pcall(call,"ENTITY::GET_ENTITY_HEADING","h->f32",ped)
 return {x=x,y=y,z=z,h=h and a or 0}
end
local function stepHunt()
 if waiting>0 then
  if clock>waiting then waiting=0;tour=nil;flash("Tournée suspendue · rouvre Atlas avec F8")end
  return
 end
 if clock<ping then return end
 ping=clock+.20
 local p=readGPS()
 if p then tour.d=math.floor(math.sqrt((tour.x-p.x)^2+(tour.y-p.y)^2)+.5)
 else tour.d=nil end
end
local function shortcuts()
 if not tour or open or clock-lastClose<.4 then return end
 stepHunt()
 if not tour or waiting>0 or clock<hotAt then return end
 local op=pressed(3) and 3 or pressed(1) and 1 or pressed(2) and 2 or nil
 if not op then return end
 local pos=readGPS()
 if not pos then flash("Position indisponible");return end
 if op==1 and bit32.band(tour.mode,2)>0 and (pos.x-tour.x)^2+(pos.y-tour.y)^2>60^2 then
  flash("Approche à moins de 60 m pour valider");return
 end
 waiting=clock+2;untilKey=waiting;hotAt=clock+.5
 emit("J"..op..":"..tour.id..":"..math.round(pos.x*10)..":"..math.round(pos.y*10))
end
-- Bounded by the number of labels in a single card, never by distance or time.
local fonts,hudWidths={},{}
local inScene,sceneAt=false,0
local hudAt,hudReported=-1,false
local nextCard,lastCard,cardSent=0,"",0
local hexBytes={}
for i=0,255 do hexBytes[string.char(i)]=string.format("%02x",i) end
local function hexLabel(s)
 return (s:gsub(".",hexBytes))
end
local function distanceText(t)
 if bit32.band(t.mode,8)>0 then return english and "Free" or "Libre" end
 local dist=t.d and (t.d>=1000 and string.format("%.2f km",t.d/1000) or t.d.." m")or "—"
 if t.d and t.imperial then dist=string.format("%.2f mi",t.d/1609.344) end
 return english and dist or (dist:gsub("%.",","))
end
local function cardPacket(t)
 local dist=distanceText(t)
 local status=t.status and t.status:match("^(.-)  ·") or t.status or (t.eta>0 and "~ "..t.eta.." min" or "En cours")
 if bit32.band(t.mode,2)>0 and (not t.d or t.d>60)then status="Approche à 60 m"end
 if waiting>0 then status="Mise à jour…"end
 local texts={tr("Tournée"),t.n.." / "..t.total,dist,t.title,tr(status),
  keyLabel(bind[1]).."  "..tr("Valider"),keyLabel(bind[2]).."  "..tr("Reporter"),"F8  Atlas"}
 local fields={t.xp,t.yp,t.size,math.clamp(t.alpha,40,100),bit32.band(t.mode,16)>0 and 1 or 0,t.n,t.total}
 for _,label in ipairs(texts)do table.insert(fields,hexLabel(label))end
 if t.photo and t.photo>0 and bit32.band(t.mode,16)==0 then table.insert(fields,tostring(t.photo)) end
 return "V"..table.concat(fields,":")
end
local function fallbackCard()
 if not E then return end
 local eligible=not open and tour and clock>=note and not inScene and bit32.band(tour.mode,1)~=0
 local recent=hudAt>=lastClose and clock-hudAt<.7
 if not eligible or recent then
  if lastCard~="" then emit("V");lastCard="" end
  if open or not tour then hudAt=-1;hudReported=false end
  nextCard=0;return
 end
 if clock<nextCard then return end
 nextCard=clock+.14
 local ok,on=pcall(function()return U and U.available and U.available()end)
 if (not ok or on~=false) and clock-lastClose<.7 then return end
 local v=cardPacket(tour)
 if not hudReported then
  log("Suivi de secours · VISE ui.available="..(ok and tostring(on)or "?"))
  hudReported=true
 end
 if v~=lastCard or clock-cardSent>=.45 then
  emit(v);lastCard=v;cardSent=clock
 end
end
local function compact(t)
 if bit32.band(t.mode,1)==0 or not U then return end
 local w,h=U.viewport_size()
 if w<=0 or h<=0 then return false end
 local mini=bit32.band(t.mode,16)>0
 local cw,ch=mini and 232 or 420,mini and 50 or 154
 local s=math.min(w/cw,h/ch,math.clamp(h/1080,.85,2)*(t.size or 80)/100)
 local x=(w-cw*s)*t.xp/100
 local y=(h-ch*s)*t.yp/100
 local alpha=math.clamp(t.alpha/100,.4,1)
 local mint,pink,ink,muted,white={.49,.89,.83},{1,.62,.76},{.103,.109,.166},{.83,.85,.92},{.98,.98,1}
 local line,keycap={.27,.28,.37},{.205,.218,.295}
 local function rect(l,u,b,d,c,a,r)
  U.draw_rect(x+l*s,y+u*s,b*s,d*s,c[1],c[2],c[3],a*alpha,r*s)
 end
 local slot=0
 local function label(l,u,text,c,size,bold,width,right)
  local px=math.max(1,math.floor(size*s+.5))
  local id=(bold and "700" or "500")
  local k=id..px
  if fonts[k]==nil then fonts[k]=U.load_font and U.load_font("atlas/overlay/"..id..".ttf",px) or false end
  local font=fonts[k] or nil
  slot+=1
  local rec=hudWidths[slot]
  if text~=t.title then text=tr(text)end
  if rec and rec.src==text and rec.font==font and rec.s==s and rec.size==size and rec.width==width and rec.align==right then
   U.draw_text(x+(l+rec.dx)*s,y+u*s,rec.label,c[1],c[2],c[3],alpha,font)
   return
  end
  local function measure(v)
   if U.measure_text and font then
    local n=U.measure_text(v,font)
    if n and n>0 then return n/s end
   end
   return (#v)*size*.6
  end
  local src,title=text,text
  if measure(text)>width then
   while #text>0 and measure(text.."…")>width do local shorter=text:gsub("[^\128-\191][\128-\191]*$","");if shorter==text then break end;text=shorter end
   title=text.."…"
  end
  local dx=right=="center" and (width-measure(title))/2 or right and width-measure(title)or 0
  hudWidths[slot]={src=src,font=font,s=s,size=size,width=width,align=right,label=title,dx=dx}
  U.draw_text(x+(l+dx)*s,y+u*s,title,c[1],c[2],c[3],alpha,font)
 end
 local dist=distanceText(t)
 if mini then
  rect(0,0,232,46,line,.96,14)
  rect(1,1,230,44,ink,1,13)
  label(13,10,dist,mint,20,true,100)
  rect(115,13,1,20,line,1,0)
  label(120,10,t.n.." / "..t.total,white,19,true,99,true)
  return
 end
 rect(3,5,414,149,{.01,.01,.04},.26,16)
 rect(0,0,420,150,line,.94,16)
 rect(1,1,418,148,ink,1,15)
 rect(17,14,15,3,pink,1,1.5)
 rect(17,20,11,3,pink,1,1.5)
 rect(17,26,7,3,pink,1,1.5)
 label(41,10,"Tournée",pink,15,true,205)
 label(251,9,t.n.." / "..t.total,white,16,true,152,true)
 rect(17,36,386,4,line,1,2)
 local ratio=math.clamp(t.n/math.max(1,t.total),0,1)
 if ratio>0 then rect(17,36,math.max(4,386*ratio),4,pink,1,2)end
 local l=17
 if t.photo>0 and U.draw_image and U.draw_image("atlas/photos/"..t.photo..".jpg",x+l*s,y+49*s,88*s,50*s,1,1,1,alpha)then l=117 end
 label(l,46,t.title,white,20,true,403-l)
 label(l,74,dist,mint,17,true,95)
 local status=t.status and t.status:match("^(.-)  ·") or t.status or (t.eta>0 and "~ "..t.eta.." min" or "En cours")
 if bit32.band(t.mode,2)>0 and (not t.d or t.d>60)then status="Approche à 60 m"end
 label(l+101,76,waiting>0 and "Mise à jour…" or status,muted,15,false,302-l)
 rect(17,106,386,1,line,.8,0)
 local function hint(at,code,action,span)
  local key=keyLabel(code)
  local bw=math.min(74,math.max(34,12+#key*7))
  rect(at,115,bw,26,keycap,1,7)
  label(at,118,key,white,14,true,bw,"center")
  label(at+bw+7,118,action,muted,15,false,span-bw-7)
 end
 hint(17,bind[1],"Valider",142)
 hint(164,bind[2],"Reporter",150)
 hint(319,119,"Atlas",84)
end
-- VISE console controls plus the ui_kit_game list. Disable both gameplay and frontend.
local actions={0x4CF871D0,0x0F39B3D4,0x972F8D1E,0xE8342FF2,0x580C4473,0xF1301666,0xAC4BD4F1,0xD9D0E1C0,0x8FFC75D6,0xCEFD9220,0x07CE1E61,0xF84FA74F,0xB2F377E8,0xE30CD707,0xDE794E3E,0xDB096B85,0x06052D11,0x7DCA9C75,0xB73BCA77,0xF19BE385,0x9469BE68,0xCEE12B50,0xD0842EDF,0xF78D7337,0x7F8D09B8,0x9959A6F0,0xF8982F00,0xF63A17F9,0x26A18F47,0x09A92B8B,0xF6BB7378,0x424BD2D2,0xFEFAB9B4,0x63A0D258,0x65D24C98,0x22E0F7E7,0x9785CE13,0x889A626F,0x4D8FB4C1,0xFDA83190,0xA987235F,0xD2047988,0x5B9FD4E2,0x6E1F639B,0xF4330038,0xD7CAFCEF,0xF1C341BA,0xF1E2852C,0x8A81C00C,0x0283C582,0x215BD5F2,0x72C288E6,0x1BFC061D,0x8FD015D8,0xD27782E3,0x7065027D,0xB4E465B4,0xDD833287,0x080B8809,0xD51B784F,0xD82E0BD2,0x4A903C11,0x6319DB71,0x05CA7C52,0xA65EBAB4,0xDEB34313,0xC7B5340A,0x156F7119,0x6DB8C62F,0x7C0162C0,0x911CB09E,0x4403F97F,0xAD7FCC5B,0x65F9EC5B,0x43DBF61F,0x308588E6,0xFBD7B3E6,0xCBD5B26E,0x110AD1D2,0xB5EEEFB7,0xDD1F39CD,0xD14898A0,0xC70843F0,0x8601EC91,0x27AD4433,0xEE2804D0,0x0C97BAC7,0xCAE9B017,0x3C38CE23,0x18597A71}
local function radar()
 radarNext=clock+.7
 if quiet and vise.story and vise.story.is_mission_active then
  local ok,on=pcall(vise.story.is_mission_active)
  if ok and on then alert=nil;return end
 end
 local gps=readGPS()
 if not gps then alert=nil;return end
 local closest,d=nil,radius*radius
 for _,p in ipairs(candidates)do
  local i=p[1]-1
  local digit=mask:byte(7+math.floor(i/3))-48
  if bit32.band(digit,bit32.lshift(1,i%3))~=0 then
   local sq=(gps.x-p[2])^2+(gps.y-p[3])^2
   if sq>(radius+40)^2 then ignored[i]=nil
   elseif sq<=d and not ignored[i]then closest=p;d=sq end
  end
 end
 if closest then
  ignored[closest[1]-1]=true;alert=closest;expires=clock+7;radarNext=clock+16
  if sound and vise.audio then pcall(vise.audio.play,"atlas/ui/near.wav")end
 end
end
-- Do not use IS_PLAYER_CONTROL_ON. VISE prompt_helpers identifies it as
-- interaction validity. Keep protection frame-scoped, with no global unlock.
-- VISE 0.8.0 and 0.9.1 PAD signatures (hud-ui-camera-1.0.2.1). Never toggle the
-- persistent player control flag. Atlas reads the original USB report via DI.
-- First eight are the six axes plus fire/aim. Count only those acknowledgements.
local critical={
 0x4D8FB4C1,0xFDA83190,0xA987235F,0xD2047988, -- walk, look
 0x5B9FD4E2,0x6E1F639B,0x07CE1E61,0xF84FA74F, -- throttle, brake, fire, aim
 0xF1E2852C,0x8A81C00C,0x65D24C98,0x63A0D258, -- steering, parking brake, horn
 0xF4330038,0xF1C341BA,0xD7CAFCEF,0x27AD4433,0xEE2804D0, -- driver and passenger
 0x080B8809,0xAC4BD4F1,0x9469BE68,0xE30CD707, -- weapon wheel, draw, reload
 0xB2F377E8,0x215BD5F2,0x72C288E6,0xB5EEEFB7,0x0283C582, -- melee
 0x8FFC75D6,0xD9D0E1C0,0xCEFD9220,0xFEFAB9B4,0xDE794E3E,0xDB096B85,
 0xB73BCA77,0x4CF871D0,0xDD833287,0x7F8D09B8,0x9959A6F0,0xCEE12B50,
}
local function reservePad(call)
 local score=0
 for i,h in ipairs(critical)do
  local exclusive=pcall(call,"PAD::SET_INPUT_EXCLUSIVE","i32,u32->",0,h)
  local ok,accepted=pcall(call,"PAD::SET_CONTROL_VALUE_NEXT_FRAME","i32,u32,f32->b",0,h,0.0)
  if i<=8 and exclusive and ok and (accepted==true or accepted==1)then score+=1 end
 end
 return score
end
local function guardControls()
 if not vise.native.available()then
  if open and lastGuardResult~="fail" then
   lastGuardResult="fail";emit("fail")
  end
  return
 end
 local call=vise.native.call
 local guarded=true
 local usb=clock<usbUntil
 -- Start neutral requests on the opening frame, including phone launches.
 -- Never rely on a USB heartbeat to maintain the frame-scoped guard.
 local score=reservePad(call)
 for group=0,2,2 do
  for _,h in ipairs(actions)do
   if not pcall(call,"PAD::DISABLE_CONTROL_ACTION","i32,u32,b->",group,h,true)then guarded=false end
  end
 end
 local ok,id=pcall(call,"PLAYER::PLAYER_ID","->u64")
 local protected=ok and id~=nil and pcall(call,"PLAYER::DISABLE_PLAYER_FIRING","u64,b->",id,true)
 if not open then return end
 if not guarded or not protected then fault="fail" end
 if not fault then
  for _,h in ipairs(critical)do
   local valid,x=pcall(call,"PAD::GET_CONTROL_NORMAL","i32,u32->f32",0,h)
   if not valid or type(x)~="number" or x~=x then fault="fail";break end
   if math.abs(x)>.15 then
    log("PAD résiduel "..tostring(h).." · navigation suspendue")
    fault="lock";break
   end
  end
 end
 -- Report the current tick during startup too. The native side resets every launch.
 do
  local result=fault or (usb and ("u00"..score) or "gate")
  if result~=lastGuardResult or clock>=nextGuard then
   nextGuard=clock+.10;lastGuardResult=result;emit(result)
  end
 end
end
local pauseProbe=true
local openSaid=0
local function checkScene()
 if open or not tour or not vise.native.available() or bit32.band(tour.mode,33)~=33 then inScene=false;sceneAt=0;return end
 if clock<sceneAt then return end
 sceneAt=clock+.2
 local ok,on=pcall(vise.native.call,"ANIMSCENE::_IS_CUTSCENE_PLAYING","->b")
 inScene=ok and (on==true or on==1)
 -- Optional VISE 0.9.1 indication, only while automatic hiding is on.
 if pauseProbe and not inScene then
  local known,pausedNow=pcall(vise.native.call,"MISC::_GET_PAUSE_STATE_FLAGS","->b")
  if not known then pauseProbe=false else inScene=pausedNow==true or pausedNow==1 end
 end
 if not ok and not pauseProbe then sceneAt=clock+5 end
end
-- SDL is read independently of the XInput output mask. The native plugin
-- handles physical Xbox devices through the VISE raw-state export.
local padRetryAt=0
local padNames={"A","B","X","Y","DPAD_UP","DPAD_DOWN","DPAD_LEFT","DPAD_RIGHT","RS","LB","RB","LS","START","BACK","TOUCHPAD"}
local padAxes={"LX","LY","RX","RY","LT","RT"}
local padNext,padIdle,padLast=0,0,""
local function keyHeld()
 local down=false
 for key in pairs(heldAtClose)do
  if I.is_down(key)then down=true else heldAtClose[key]=nil end
 end
 return down
end
local function padTick()
 if clock<padRetryAt or not I.pad_backend or not I.pad_axis or clock<padNext then return end
 local backend=I.pad_connected() and I.pad_backend()
 if backend~="sdl3" and backend~="gameinput" then
  sampledMask=0;closeMask=0
  if padLast~="" then emit("G0");padLast="" end
  padNext=clock+.12;return
 end
 local kind=I.pad_type()
 local bits=0
 for i,name in ipairs(padNames)do if I.pad_is_down(name)then bits+=2^(i-1) end end
 local values={if kind=="dualsense" or kind=="dualshock" then 2 else 1,bits}
 local moving=bits~=0
 local maskNow=bits
 for i,name in ipairs(padAxes)do
  local n=math.round(math.clamp(I.pad_axis(name),-1,1)*1000)
  table.insert(values,n)
  if i<=4 and math.abs(n)>150 then maskNow+=2^(16+2*(i-1)+(n<0 and 1 or 0))
  elseif i>=5 and n>90 then maskNow+=2^(19+i) end
  if math.abs(n)>(open and 65 or ((name=="LT" or name=="RT") and 80 or 150)) then moving=true end
 end
 if not open then
  padLast=""
  closeMask=bit32.band(closeMask,maskNow,clock-lastClose<.35 and 0xffffffff or 0xff00ffff)
  if closeMask~=0 and clock-lastClose<6 then releaseUntil=math.max(releaseUntil,clock+.12);emit("hold") end
  return
 end
 sampledMask=maskNow;sampledAt=clock
 local packet="G"..table.concat(values,",")
 if packet~=padLast or clock>=padIdle then
  emit(packet);padLast=packet;padIdle=clock+(moving and .055 or .12)
 end
end

local function tick(dt)
 clock+=math.clamp(dt or .016,.001,.1)
 if not open and (clock>=releaseLimit() or (clock-lastClose>=6 and clock>=usbTailUntil)) then releaseUntil=-1 end
 local alreadyGuarded=open or clock<releaseUntil
 if closingProbe and not alreadyGuarded then
  closingProbe=false;log("Fin protection VISE ~"..math.floor((clock-lastClose)*1000+.5).." ms (temps script)")
 end
 if alreadyGuarded then
  guardControls()
  if not open and clock-lastClose<6 and keyHeld() then releaseUntil=math.max(releaseUntil,clock+.14) end
 end
 checkScene()
 if not open and tour and clock>=ping and waiting==0 then stepHunt() end
 fallbackCard()
 if wpPending or wpCheck then driveDestination()end
 local ok=pcall(phoneTick)
 if not ok and phone then detachPhone()end
 if open and pressed(5)then close();return end
 if I.just_pressed("F8")then
  if open then if clock-started>.12 then close() end
  else
   local ok,on=false,false
   if app and P and P.is_open then ok,on=pcall(P.is_open)end
   launch(ok and on or false)
   if not open and ok and on then launch(false)end
  end
 end
 if open and not alreadyGuarded then guardControls()end
 if (open and ready) or (not open and clock<releaseUntil) then
  local okPad,errPad=pcall(padTick)
  if not okPad then
   log("Lecture manette temporairement indisponible "..tostring(errPad))
   padRetryAt=clock+1;padLast="";sampledMask=0;closeMask=0
  end
 end
 if not open and clock>=releaseUntil and E and paused and clock>=hotAt and pressed(3)then
  untilKey=clock+2;hotAt=clock+.6;emit("J4:"..paused..":0:0")
 end
 if not open and E and (tour or paused) then
  if clock>=releaseUntil then shortcuts()end
  if clock>=poll then poll=clock+(clock<releaseUntil and .032 or .09);emit(nil)end
 end
 if not open and E and clock>=nextWarm then
  nextWarm=clock+(warm and 2 or .5)
  if warm then emit("idle")
  elseif readGPS() then emit("warm");warm=true;log("Préchargement demandé") end
 end
 if open then
  if E and clock>=openSaid then openSaid=clock+.25;E.emit("leonida_atlas.open")end -- le compteur se cache
  if clock-ack>1.8 or (not ready and clock-started>26)then
   close();flash("Vérifie LeonidaWeb.asi dans VISE");return
  end
  if clock>=poll then
   -- One round trip per tick until ready and USB detection, then back off.
   poll=clock+((clock-started<.24 or not ready and clock-started<.5) and 0 or .06)
   emit(nil)
  end
  if ready then
   if clock>=lastPos then
    local pos=readGPS();lastPos=clock+.16
    if pos then emit({pos.x,pos.y,pos.z,pos.h or 0})else emit({false})end
   end
   if #notes>0 and clock>=nextNotes then emit(table.remove(notes,1));transferred=#notes==0;nextNotes=clock+.24 end
  end
 elseif clock<releaseUntil and clock>=poll and E then poll=clock+.032;emit(nil)
 elseif radius>0 and not tour then
  if loaded<5 then
   for _,p in ipairs(require("atlas_radar"..loaded))do table.insert(candidates,p)end
   loaded+=1
  elseif clock>=radarNext then radar()end
 end
end
if E then
 E.on("atlas.web.reply",reply)
 -- Atlas Menu : dire que la carte est là, puis l’ouvrir comme F8.
 E.on("atlas_menu.hello",function()menu=true;E.emit("atlas_menu.map_ready")end)
 E.on("atlas_menu.open_map",function()launch(false)end)
 E.on("vise.mods.restore_all",function()paused=nil;tour=nil;wpPending=nil;wpCheck=nil;close()end)
end
local broken=false
local failures,recover,healthy=0,0,0
vise.on_tick(function(dt)
 -- Even during recovery, finish draining held inputs. No UI, phone or
 -- gameplay operations here. The same bounded lease expires on bridge loss.
 if broken or recover>0 then
  local step=math.clamp(dt or .016,.001,.1)
  clock+=step;recover-=step
  if not open and clock<releaseUntil and (clock-lastClose<6 or clock<usbTailUntil)then
   pcall(guardControls)
   if clock>=poll then poll=clock+.08;pcall(emit,nil)end
  end
  return
 end
 local ok,why=pcall(tick,dt)
 if not ok then
  failures+=1;healthy=0;recover=.75;broken=failures>=3
  pcall(close);log("Erreur Atlas "..tostring(why))
 elseif failures>0 then
  healthy+=math.clamp(dt or .016,.001,.1)
  if healthy>10 then failures=0;healthy=0 end
 end
end)
vise.on_unload(function()
 close()
 if E then pcall(emit,"stop")end
 if app then pcall(P.app_remove,app)end
end)
-- VISE draws the tour outside Atlas. The WebView is hidden at that point.
if U then U.on_hud(function()
 if tour and not open and clock>=note then if not inScene and compact(tour)~=false then hudAt=clock end;return end
 local msg=clock<note and tr(txt) or (not open and alert and clock<expires and ("F8  ·  "..(english and alert[5] or alert[4]))) or (open and not ready and clock-started>.30 and tr("Ouverture de Leonida Atlas…"))
 if not msg then return end
 local w,h=U.viewport_size();local x=w-460;local y=h*.14
 U.draw_rect(x,y,440,44,.04,.05,.09,.96,8)
 U.draw_text(x+12,y+11,msg,.65,.73,.77,1)
end)end
log("1.1.6 · WebView2 · F8")
