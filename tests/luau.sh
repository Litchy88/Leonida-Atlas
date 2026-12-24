#!/bin/sh
set -eu
: "${VISE_ROOT:?}" "${VISE_TEST:?}" "${VISE_LUAU:?}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/tests"
cp tests/*.test.luau "$tmp/tests/"
cp scripts/leonida_atlas.luau "$tmp/"
cp -r scripts/lib "$tmp/"
"$VISE_TEST" "$tmp" --lib "$VISE_ROOT/scripts/lib" --natives "$VISE_ROOT/profiles/natives.1.0.2.1.json" --plugin "$VISE_LUAU" --verbose
# Icône du téléphone : même script, avec un faux téléphone.
rm "$tmp"/tests/*
cp tests/phone/icon.test.luau "$tmp/tests/"
sed -e '/^local P=G and G.phone/{r tests/phone/fake.luau
d
}' scripts/leonida_atlas.luau > "$tmp/leonida_atlas.luau"
grep -q 'test.app' "$tmp/leonida_atlas.luau"
"$VISE_TEST" "$tmp" --lib "$VISE_ROOT/scripts/lib" --natives "$VISE_ROOT/profiles/natives.1.0.2.1.json" --plugin "$VISE_LUAU" --verbose
