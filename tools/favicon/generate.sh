#!/usr/bin/env bash
# Regenerate every favicon from tools/favicon/*.svg (needs macOS Google Chrome + python3).
#   favicon.svg         rounded  -> public/favicon.svg, favicon-*, android-*, ms-*
#   favicon-square.svg  full-bleed -> apple-icon-* (iOS applies its own mask)
set -euo pipefail
cd "$(dirname "$0")/../.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
OUT=public/favicons
SRC=tools/favicon

render() { # svg size out
  local tmp; tmp="$(mktemp -t fav).html"
  printf '<body style="margin:0;background:transparent"><img src="file://%s/%s" width="%s" height="%s" style="display:block">' "$PWD" "$1" "$2" "$2" > "$tmp"
  "$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --default-background-color=00000000 --allow-file-access-from-files \
    --window-size="$2,$2" --screenshot="$3" "file://$tmp" >/dev/null 2>&1
  rm -f "$tmp"
}

cp "$SRC/favicon.svg" public/favicon.svg
for s in 16 32 96;                    do render "$SRC/favicon.svg" $s "$OUT/favicon-${s}x${s}.png"; done
for s in 36 48 72 96 144 192;         do render "$SRC/favicon.svg" $s "$OUT/android-icon-${s}x${s}.png"; done
for s in 70 144 150 310;              do render "$SRC/favicon.svg" $s "$OUT/ms-icon-${s}x${s}.png"; done
for s in 57 60 72 76 114 120 144 152 180; do render "$SRC/favicon-square.svg" $s "$OUT/apple-icon-${s}x${s}.png"; done
render "$SRC/favicon-square.svg" 192 "$OUT/apple-icon.png"
render "$SRC/favicon-square.svg" 192 "$OUT/apple-icon-precomposed.png"

# favicon.ico = PNG-in-ICO with 16, 32 and 48 px images
for s in 16 32 48; do render "$SRC/favicon.svg" $s "/tmp/ico-$s.png"; done
python3 - <<'PY'
import struct
sizes=[16,32,48]
imgs=[open(f"/tmp/ico-{s}.png","rb").read() for s in sizes]
head=struct.pack("<HHH",0,1,len(sizes)); off=6+16*len(sizes); entries=b""
for s,d in zip(sizes,imgs):
    entries+=struct.pack("<BBBBHHII",s,s,0,0,1,32,len(d),off); off+=len(d)
open("public/favicon.ico","wb").write(head+entries+b"".join(imgs))
PY
echo done
