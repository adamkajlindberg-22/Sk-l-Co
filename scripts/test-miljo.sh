# Används av test-all.sh och test-snabb.sh. Testerna är skrivna för exempelglasen och visningsversionen.
# När riktiga glas ligger i src/glas.js, eller butik.json har ändrats, körs de i en kopia med exemplen (tests/out/exempel).
# Den riktiga sajten provas sedan med dina egna glas: GLAS=src/glas.js python3 tests/summor.py
# KOPIA=1 tvingar fram kopian, för att prova att testerna klarar sig i den
if [ "${KOPIA:-}" = 1 ] || ! cmp -s src/glas.js tests/exempel/glas.js || ! cmp -s butik.json tests/exempel/butik.json; then
  if curl -s -o /dev/null http://localhost:8765/; then echo "Stäng npm run dev först. Testerna behöver port 8765 till en kopia med exempelglasen."; exit 1; fi
  E=tests/out/exempel; rm -rf "$E"; mkdir -p "$E/tests"
  cp -r docs src scripts i18n shopify glas mottagare radgivare package.json CLAUDE.md "$E"/; cp tests/*.py tests/*.js tests/*.cjs tests/*.mjs "$E/tests/"; cp -r tests/exempel "$E/tests/"
  [ -d node_modules ] && ln -s "$PWD/node_modules" "$E/node_modules"
  cp tests/exempel/glas.js "$E/src/glas.js"; cp tests/exempel/butik.json "$E/butik.json"
  cd "$E" && node scripts/build.mjs >/dev/null || exit 1
  echo "Testerna körs i en kopia med exempelglasen ($E)."
fi
