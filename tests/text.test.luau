local T=require("vise_test")
local function reply(v)vise.events.emit("atlas.web.reply",v);T.wait(55)end
local function hex(s)return (s:gsub(".",function(c)return string.format("%02x",c:byte())end))end
-- The normal tracker and the fallback card share distanceText. The card is the one readable here.
local function shown(text)
 for _,p in ipairs(T.events("atlas.web.request"))do
  if type(p.payload)=="string" and p.payload:sub(1,1)=="V" and p.payload:find(hex(text),1,true) then return true end
 end
 return false
end
local function track(language,mode)
 T.press("F8");T.wait(65);reply(2);reply(language)
 reply("T"..mode..":-4040:8000:12:125:"..mode..":6:7:0:80:16:0:90:Flamant")
 T.clear_events();reply(0);T.wait(900)
end
T.test("Distance et mode libre suivent la langue",function()
 T.fake("PLAYER::PLAYER_PED_ID","h",1);T.fake("ENTITY::GET_ENTITY_COORDS","v3",846,800,8);T.wait(150)
 track("L1",7);T.truthy(shown("1.25 km"),"anglais")
 track("L0",7);T.truthy(shown("1,25 km"),"français")
 track("L1",11);T.truthy(shown("Free"),"mode libre anglais")
 track("L0",11);T.truthy(shown("Libre"),"mode libre français")
end)
T.test("Carte WebView2 interrompue : message puis réouverture",function()
 reply("T0");T.wait(700);T.press("F8");T.wait(65);reply(2);reply(-11)
 T.logged("Carte interrompue")
 T.wait(700);T.clear_events();T.press("F8");T.wait(65)
 local asked=false
 for _,p in ipairs(T.events("atlas.web.request"))do if p.payload==true then asked=true end end
 T.truthy(asked,"F8 relance la carte")
end)
