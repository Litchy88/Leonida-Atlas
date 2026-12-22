#!/bin/sh
# Usage: sh tests/native/sdk.sh path/to/vise.h [...]
set -eu
[ "$#" -gt 0 ] || exit 2
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/tests/native" "$tmp/Documentation/source/obj"
cp tests/native/abi91.c "$tmp/tests/native/"
cp Documentation/source/*.h Documentation/source/web.c "$tmp/Documentation/source/"
cp Documentation/source/obj/boot.h "$tmp/Documentation/source/obj/"
for sdk in "$@"; do
 cp "$sdk" "$tmp/Documentation/source/vise.h"
 gcc -std=gnu17 -fshort-wchar -ffunction-sections -fdata-sections -Wl,--gc-sections -Os -mabi=ms -mno-red-zone -maccumulate-outgoing-args "$tmp/tests/native/abi91.c" -o "$tmp/abi"
 "$tmp/abi"
 echo "$sdk PASS"
done
