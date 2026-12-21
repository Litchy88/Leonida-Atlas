local T=require("vise_test")
local function count(kind)
 local n=0
 for _,p in ipairs(T.events("atlas.web.request"))do if p.payload==kind then n+=1 end end
 return n
end
T.test("Aucun affichage tant que le personnage est indisponible", function()
 T.wait(1900)
 T.equal(count("warm"),0)
 T.equal(count(true),0)
end)
T.test("Un seul préchargement quand le personnage est disponible",function()
 T.fake("PLAYER::PLAYER_PED_ID","h",1)
 T.fake("ENTITY::GET_ENTITY_COORDS","v3",-336,1766.4,8)
 T.fake("ENTITY::GET_ENTITY_HEADING","f32",0.15)
 T.wait(5900)
 T.equal(count("warm"),1);T.equal(count(true),0);T.truthy(count("idle")>=1)
end)
T.test("Trois ouvertures sans redémarrage du moteur",function()
 for i=1,3 do
  T.press("F8");T.wait(70);vise.events.emit("atlas.web.reply",2);T.wait(410)
  T.press("F8");T.wait(770)
 end
 T.equal(count(true),3);T.equal(count(false),3);T.equal(count("warm"),1);T.equal(count("stop"),0)
 local lengths={}
 for _,e in ipairs(T.events("atlas.web.request"))do
  local m=e.payload
  if type(m)=="table" and m.legacy then table.insert(lengths,type(m.legacy)=="table" and #table.concat(m.legacy) or #m.legacy)end
 end
 T.equal(#lengths,3);T.equal(lengths[1],10358);T.equal(lengths[2],0);T.equal(lengths[3],0)
 T.equal(T.log_count("Erreur Atlas"),0)
end)
