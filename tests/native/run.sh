#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
for test in check mouse_test sdlcheck sonycheck iso43 gate113 abi91; do
 gcc -std=gnu17 -fshort-wchar -ffunction-sections -fdata-sections -Wl,--gc-sections -Os -mabi=ms -mno-red-zone -maccumulate-outgoing-args "$test.c" -o "$tmp/$test"
 "$tmp/$test"
 echo "$test PASS"
done
