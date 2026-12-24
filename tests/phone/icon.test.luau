local T=require("vise_test")
local function said(v)
 local n=0
 for _,p in ipairs(T.events("test.app"))do if p.payload==v then n+=1 end end
 return n
end
T.test("Sans Atlas Menu, l'icône reste dans le téléphone",function()
 T.wait(9000);T.equal(said("add"),1);T.equal(said(7),0)
end)
T.test("Avec Atlas Menu, l'icône est retirée et ne revient pas",function()
 vise.events.emit("atlas_menu.hello");T.wait(12000)
 T.equal(said(7),1);T.equal(said("add"),1);T.equal(T.log_count("Erreur Atlas"),0)
end)
T.test("La carte s'ouvre toujours par le menu et par F8",function()
 local function opened()local n=0;for _,p in ipairs(T.events("atlas.web.request"))do if p.payload==true then n+=1 end end;return n end
 T.clear_events();vise.events.emit("atlas_menu.open_map");T.wait(60);T.equal(opened(),1)
 vise.events.emit("atlas.web.reply",2);T.wait(480);T.press("F8");T.wait(900)
 T.clear_events();T.press("F8");T.wait(55);T.equal(opened(),1)
end)
