local T=require("vise_test")
local function key(s)T.press(s);T.wait(55)end
local function reply(v)vise.events.emit("atlas.web.reply",v);T.wait(90)end
local function count(kind)
 local n=0
 for _,p in ipairs(T.events("atlas.web.request"))do if p.payload==kind then n+=1 end end
 return n
end
T.test("F7 et manette ignorés",function()
 T.wait(50);T.clear_events()
 T.pad_press("CROSS");T.wait(40);key("F7")
 T.equal(count(true),0)
end)
T.test("Ouverture F8 et démarrage du moteur",function()
 T.fake("PLAYER::PLAYER_PED_ID","h",1)
 T.fake("ENTITY::GET_ENTITY_COORDS","v3",-336,1766.4,8)
 T.fake("ENTITY::GET_ENTITY_HEADING","f32",0.15)
 key("F8")
 T.equal(count(true),1)
 reply(1)
end)
T.test("Transmission du profil par 33 blocs compatibles VISE",function()
 T.clear_events();reply(2)
 local v=nil
 for _,e in ipairs(T.events("atlas.web.request"))do
  if type(e.payload)=="table" and e.payload.legacy then v=e.payload end
 end
 T.truthy(v);T.equal(#v.legacy,33);T.equal(#table.concat(v.legacy),10358)
 T.equal(#v.counts,26);T.equal(#v.checked,25)
end)
T.test("GPS en lecture seule",function()
 reply(2);T.wait(180);T.assert_called("ENTITY::GET_ENTITY_COORDS")
 local ok=false
 for _,e in ipairs(T.events("atlas.web.request"))do
  if type(e.payload)=="table" and e.payload[1]==-336 then ok=true end
 end
 T.truthy(ok)
end)
T.test("Réglages radar compactés et persistants",function()
 local s="r10011"..string.rep("7",3774)
 reply("r10011"..string.rep("7",3453));T.equal(T.storage_read("leonida_atlas").webRadar,"r10011"..string.rep("7",3453)..string.rep("0",321))
 reply(s);T.equal(T.storage_read("leonida_atlas").webRadar,s)
 reply("r123");T.equal(T.storage_read("leonida_atlas").webRadar,s)
end)
T.test("Fermeture de la carte par le bouton WebView",function()
 T.clear_events();reply(0);T.equal(count(false),1);T.wait(950)
 T.equal(T.log_count("Erreur Atlas"),0)
end)
T.test("Fermeture de sécurité si le module ne répond plus",function()
 T.clear_events();key("F8");T.wait(2300)
 T.equal(count(false),1);T.logged("Vérifie LeonidaWeb.asi");T.wait(540)
end)
T.test("Mode restauration de VISE",function()
 T.clear_events();key("F8");reply(1);vise.events.emit("vise.mods.restore_all");T.wait(120)
 T.equal(count(false),1);T.wait(500)
end)
T.test("F8 ferme après le chargement",function()
 T.clear_events();key("F8");reply(2);T.wait(380);key("F8")
 T.equal(count(false),1);T.equal(T.log_count("Erreur Atlas"),0)
end)
T.test("Ouverture demandée par Atlas Menu",function()
 T.wait(600);T.clear_events()
 vise.events.emit("atlas_menu.hello");T.wait(60)
 T.equal(#T.events("atlas_menu.map_ready"),1);T.equal(count(true),0)
 vise.events.emit("atlas_menu.open_map");T.wait(60);T.equal(count(true),1)
 vise.events.emit("atlas_menu.open_map");T.wait(60);T.equal(count(true),1);T.equal(count(false),0)
 reply(2);T.wait(380);key("F8");T.equal(count(false),1);T.equal(T.log_count("Erreur Atlas"),0)
end)
T.test("Signale qu'elle est ouverte, pour que le compteur se cache",function()
 T.wait(600);T.clear_events();T.wait(600);T.equal(#T.events("leonida_atlas.open"),0)
 key("F8");reply(2);T.wait(900);T.truthy(#T.events("leonida_atlas.open")>=3)
 key("F8");T.wait(100);T.clear_events();T.wait(600);T.equal(#T.events("leonida_atlas.open"),0)
end)
