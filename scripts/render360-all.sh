#!/usr/bin/env bash
# Renderar Runt glaset för alla glas i P som saknar bilder i docs/assets/360/ och gör WebP.
# Kör: npm run render360            (alla som saknas)
#      npm run render360 -- vitvin  (bara de glas som anges)
# Kräver Blender 4 eller senare (blender på PATH) eller Python med bpy (sätt BPY_PYTHON=/sökväg/till/python).
# En avbruten körning fortsätter där den slutade. Ungefär 50 minuter per glas på 4 kärnor, några minuter med grafikkort.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -n "${BPY_PYTHON:-}" ]; then run() { "$BPY_PYTHON" scripts/render360.py "$@"; }
elif command -v blender >/dev/null; then run() { blender -b -P scripts/render360.py -- "$@"; }
elif python3 -c "import bpy" 2>/dev/null; then run() { python3 scripts/render360.py "$@"; }
else echo "Hittar varken blender eller Python med bpy. Installera Blender eller: pip install bpy (Python 3.11)"; exit 1; fi
ids=("$@")
if [ ${#ids[@]} -eq 0 ]; then
  mapfile -t ids < <(node -e "const c=require('fs').readFileSync('src/js/01-core.js','utf8');const i=c.indexOf('const P=[');const e=c.indexOf('\n];',i);new Function('return '+c.slice(i+8,e+2))().forEach(p=>console.log(p.id))")
fi
for id in "${ids[@]}"; do
  if [ -f "docs/assets/360/$id/00.webp" ] && [ $# -eq 0 ]; then echo "$id: finns redan"; continue; fi
  echo "$id: renderar"
  run --id "$id" --frames "${FRAMES:-36}" --samples "${SAMPLES:-64}" 2>&1 | grep -E "^klar|OBS|Error|saknar|Hittar" || true
  [ -f "media/360/$id/$(printf %02d $(( ${FRAMES:-36} - 1 ))).png" ] || { echo "$id: renderingen blev inte klar"; exit 1; }
  python3 scripts/render360-webp.py "$id"
done
node scripts/build.mjs
