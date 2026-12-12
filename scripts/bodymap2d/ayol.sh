#!/usr/bin/env bash
# Ayol tana xaritasi: Flow natijasidan (docs/ayol-tana-xaritasi.md) mushak chegaralarini chiqarish.
# Ishlatish (repo ildizida): bash scripts/bodymap2d/ayol.sh <flow-natija.png> [ish papkasi]
# Natija: <papka>/tana-f.png (1104×1214, shaffof fon), <papka>/paths-f.json (bodymap2d.ts formatidagi chegaralar),
#         <papka>/overlay-f.png — ko'z bilan tekshirish uchun: yashil — yangi chegaralar, qizil — erkak rasminiki.
set -euo pipefail
IN=${1:?Flow natijasi (png/jpg) kerak}
W=${2:-$(mktemp -d)}
H=$(dirname "$0")
mkdir -p "$W"
[ -d node_modules/potrace ] || npm i --no-save potrace@2.1.8 >/dev/null
python3 -I "$H/align.py" "$IN" public/bodymap2d/tana.webp "$W/tana-f.png"
node --experimental-strip-types --no-warnings "$H/dump.mjs" src/data/bodymap2d.ts > "$W/paths.json"
node "$H/raster.cjs" "$W/paths.json" "$W/labels.png"
python3 -I "$H/seg.py" "$W/tana-f.png" "$W/labels.png" "$W/labels.png.names.json" 90 "$W/pred-f.png"
node "$H/trace.cjs" "$W/pred-f.png" "$W/labels.png.names.json" "$W/paths-f.json"
node "$H/overlay.cjs" "$W/tana-f.png" "$W/paths-f.json" "$W/paths.json" "$W/overlay-f.png"
echo "Tayyor: $W"
