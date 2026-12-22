#!/bin/sh
# Windows: sh tests/native/windows.sh (Git Bash). ZIG = zig.exe 0.13.0.
set -eu
cd "$(dirname "$0")"
zig=${ZIG:-../../.tools/zig-windows-x86_64-0.13.0/zig.exe}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cc(){ "$zig" cc -target x86_64-windows-gnu "$@"; }
# Separate archive members: gate113 supplies its own fonts and image.
echo 'void atlasAssets(void*p){(void)p;} void atlasFree(void){}' > "$tmp/a.c"
echo 'int atlasFonts(void){return 0;} int atlasImage(void){return 0;}' > "$tmp/b.c"
cc -c "$tmp/a.c" -o "$tmp/a.o"; cc -c "$tmp/b.c" -o "$tmp/b.o"
"$zig" ar rcs "$tmp/stubs.a" "$tmp/a.o" "$tmp/b.o"
pids=
for t in check mouse_test f8_test keys_test sdlcheck sonycheck iso43 gate113 abi91; do
 { cc -std=gnu17 -Os -w "$t.c" "$tmp/stubs.a" -o "$tmp/$t.exe" -luser32 -lgdi32 -lole32 -lshlwapi -ldxgi -ldinput8 -luuid &&
   timeout 20 "$tmp/$t.exe" && echo "$t PASS" || { echo "$t FAIL"; false; }; } &
 pids="$pids $!"
done
bad=0; for p in $pids; do wait "$p" || bad=1; done; exit $bad
