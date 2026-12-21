local T=require("vise_test")
local function reply(v)vise.events.emit("atlas.web.reply",v);T.wait(55)end
local function key(s)T.press(s);T.wait(65)end
local function count()
 local n=0
 for _,p in ipairs(T.events("atlas.web.request"))do if type(p.payload)=="string"and p.payload:sub(1,1)=="J"then n+=1 end end
 return n
end
T.test("Sans tournée F1 et F2 restent sans effet",function()
 T.fake("PLAYER::PLAYER_PED_ID","h",1);T.fake("ENTITY::GET_ENTITY_COORDS","v3",-336,1766.4,8)
 T.wait(150);key("F1");key("F2");T.equal(count(),0)
 key("F8");reply(2);T.assert_called("PAD::DISABLE_CONTROL_ACTION");T.assert_called("PLAYER::DISABLE_PLAYER_FIRING")
end)
T.test("Mode 60 m et validation volontaire uniquement",function()
 reply("T1:-4040:8000:12:125:7:6:7:0:80:16:0:90:Flamant")
 reply(0);T.wait(600);key("F1");T.equal(count(),0)
 T.fake("ENTITY::GET_ENTITY_COORDS","v3",-404,800,8);T.wait(650);T.equal(count(),0)
 key("F1");T.equal(count(),1);key("F1");T.equal(count(),1)
 reply("T2:1230:9110:13:125:7:6:7:0:80:16:0:90:Suivant")
 reply("W1:1230:9110:0");T.assert_called("HUD::_SET_NEW_WAYPOINT_AT_COORD",1)
 T.wait(530);key("F2");T.equal(count(),1);key("F11");T.equal(count(),2)
 reply("T0");T.wait(550);key("F2");T.equal(count(),2)
end)
T.test("Sortie de secours et libération des actions",function()
 key("F8");reply(2);T.wait(260);key("F12");T.wait(410)
 local n=#T.calls("PAD::DISABLE_CONTROL_ACTION","i32,u32,b")
 T.wait(350);T.equal(#T.calls("PAD::DISABLE_CONTROL_ACTION","i32,u32,b"),n)
 T.equal(T.log_count("Erreur Atlas"),0)
end)
T.test("F3 suspend et reprend sans valider",function()
 T.wait(500);key("F8");reply(2);reply("T15:-4040:8000:12:125:7:6:7:0:80:16:0:90:Flamant")
 reply(0);T.wait(600);T.clear_events();key("F3");T.equal(count(),1);reply("TP15");T.wait(700);key("F1");T.equal(count(),1);key("F3");T.equal(count(),2)
 local resume=false
 for _,p in ipairs(T.events("atlas.web.request"))do if p.payload=="J4:15:0:0" then resume=true end end
 T.truthy(resume);reply("T0")
end)
T.test("Suivi masqué et touches personnalisées",function()
 T.wait(500);key("F8");reply(2);reply("K116118000121123018")
 reply("T19:-4040:8000:12:125:4:6:7:0:80:16:0:90:~c38974617065")
 reply(0);T.wait(600);T.clear_events();key("F3");key("F1");T.equal(count(),0)
 key("F5");T.equal(count(),1);reply("T0");reply("K117118120121123018")
end)
T.test("Reporter avec F2 ou F11 selon le module clavier",function()
 for _,case in ipairs({{"K112113114333123018","F11","F2"},{"K112122114333123018","F2","F11"}}) do
  T.wait(700);key("F8");reply(2);reply(case[1])
  reply("T20:-4040:8000:12:125:4:6:7:0:80:16:0:90:Flamant")
  reply(0);T.wait(720);T.clear_events()
  key(case[2]);T.equal(count(),0);key(case[3]);T.equal(count(),1);reply("T0")
 end
end)
