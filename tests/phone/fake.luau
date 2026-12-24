-- Remplace « local P=G and G.phone » dans la copie de test : un téléphone qui raconte ce qu'on lui demande.
G={available=function()return true end,picture_load=function()return 1 end}
local P={is_open=function()return false end,app_poll=function()return 0 end,overlay_set=function()end,
 app_add=function()vise.events.emit("test.app","add")return 7 end,
 app_remove=function(id)vise.events.emit("test.app",id)return true end}
