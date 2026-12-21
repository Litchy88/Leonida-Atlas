"""Recompile the VISE plugin with Python 3 and Zig 0.13 on PATH. No app data is copied."""
import json, os, subprocess
from pathlib import Path
src=Path(__file__).resolve().parent
os.chdir(src)
out=src.parent.parent/'plugins'/'LeonidaWeb.asi'
out.parent.mkdir(exist_ok=True)
Path('obj').mkdir(exist_ok=True)
js=Path('bridge.js').read_text(encoding="utf-8").replace('/*@data*/{}',Path('map.json').read_text(encoding="utf-8"))
Path('obj/boot.h').write_text('static const W boot[]=L'+json.dumps(js,ensure_ascii=False)+';\n',encoding="utf-8")
subprocess.run([os.environ.get("ZIG","zig"),"cc","-target","x86_64-windows-gnu","-O2","-Wall","-Wextra","-Werror","-s","-std=c17","-shared","web.c","assets.c","-lwindowscodecs","-luuid","-luser32","-lgdi32","-lole32","-lshlwapi","-ldxgi","-ldinput8","-o","obj/LeonidaWeb.dll"],check=True)
out.write_bytes(Path('obj/LeonidaWeb.dll').read_bytes())
