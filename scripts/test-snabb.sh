#!/usr/bin/env bash
# Alla tester, fyra åt gången. jamn.py mäter flytet och körs därför ensam sist.
# Vanligt: npm run test:snabb. Bara några: bash scripts/test-snabb.sh kort drinkar
# Kräver att npm run dev körs, eller startar en egen server. Loggarna hamnar i tests/out/logg/.
set -uo pipefail
cd "$(dirname "$0")/.."
source scripts/test-miljo.sh
# Starta en server bara om ingen redan svarar (till exempel npm run dev)
if ! curl -s -o /dev/null http://localhost:8765/; then
  python3 scripts/server.py 8765 docs >/dev/null 2>&1 & SRV=$!
  trap 'kill $SRV' EXIT
  sleep 1
fi
L=tests/out/logg; mkdir -p "$L"; rm -f "$L"/*.log "$L/res"
ALLA=$(node -p 'const s=require("./package.json").scripts;(s.test+" "+s["test:a11y"]).match(/tests\/\w+(?=\.py)/g).map(x=>x.slice(6)).join("\n")')
VAL=${*:-$ALLA}
ett() { s=$(date +%s); timeout 900 python3 "tests/$1.py" >"tests/out/logg/$1.log" 2>&1; r=$?; echo "$1 $r $(( $(date +%s) - s ))" >>tests/out/logg/res; [ $r = 0 ] || { echo "FEL i $1:"; grep -v "agent-proxy" "tests/out/logg/$1.log" | tail -12 | cut -c1-500; }; }
export -f ett
printf '%s\n' $VAL | grep -vx jamn | xargs -P 4 -I{} bash -c 'ett {}'
if printf '%s\n' $VAL | grep -qx jamn; then ett jamn; fi
N=$(wc -l <"$L/res"); F=$(awk '$2!=0' "$L/res" | wc -l)
echo "$N tester, $F med fel"
if [ -s tests/out/logg/regler.log ]; then echo "STOPPAT AV SÄKERHETSREGLERNA (scripts/vard.mjs):"; sort tests/out/logg/regler.log | uniq -c | sort -rn | head -20; exit 1; fi
[ "$F" = 0 ]
