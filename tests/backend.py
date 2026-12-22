"""Run the actual padTick input filter in liblua 5.4, without game APIs."""
from pathlib import Path
import ctypes as c
s=Path('scripts/leonida_atlas.luau').read_text().split('local function padTick()',1)[1].split(' local kind=I.pad_type()',1)[0]
lib=c.CDLL('liblua5.4.so.0')
lib.luaL_newstate.restype=c.c_void_p
L=c.c_void_p(lib.luaL_newstate())
code="""
local clock,padRetryAt,padNext,padLast=1,0,0,''
local I={pad_axis=true,pad_connected=function() return true end}
local function probe(backend)
 padNext=0
 I.pad_backend=function() return backend end
 """+s+"""
 return true
end
if not probe("sdl3") or not probe("gameinput") or probe("xinput") or probe("unknown") then return 0 end
return 1
"""
assert not lib.luaL_loadstring(L,code.encode())
assert not lib.lua_pcallk(L,0,1,0,0,None)
assert lib.lua_tointegerx(L,-1,None)==1
lib.lua_close(L)
print('backend filter PASS')
