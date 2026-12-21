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
