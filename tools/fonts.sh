#!/usr/bin/env bash
# Downloads open-source fonts (Fontsource, OFL licence) into www/fonts at build time
set -e
cd "$(dirname "$0")/.."
ROOT="$PWD"; T="$(mktemp -d)"; cd "$T"; npm init -y >/dev/null 2>&1
P="plus-jakarta-sans playfair-display merriweather lora montserrat oswald roboto-slab libre-baskerville cinzel raleway source-serif-4 noto-naskh-arabic"
npm i --silent $(for p in $P; do echo "@fontsource-variable/$p"; done) >/dev/null 2>&1
mkdir -p "$ROOT/www/fonts"
for p in $P; do
  s=latin; [ "$p" = "noto-naskh-arabic" ] && s=arabic
  cp "node_modules/@fontsource-variable/$p/files/$p-$s-wght-normal.woff2" "$ROOT/www/fonts/$p.woff2"
done
ls -l "$ROOT/www/fonts" | tail -n +2
