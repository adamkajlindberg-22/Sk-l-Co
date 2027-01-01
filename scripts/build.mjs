// Slår ihop delarna i src/js till docs/assets/site.js i rätt ordning.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { B, P as glas, fyll, hinder } from "./butik.mjs";
// Butiken får inte öppnas med exempel kvar (hinder i butik.mjs)
if (B.lanserad) {
  const h = hinder();
  if (h.length) { console.error("Butiken kan inte öppnas än (\"lanserad\": true i butik.json):\n" + h.map(x => "- " + x.namn + ". " + x.gor).join("\n")); process.exit(1); }
}
const parts = ["01-core.js", "02-pages.js", "025-glas.js", "03-product.js", "04-tools.js", "041-verktyg.js", "042-3d.js", "043-drinkar.js", "044-hemma.js", "0445-kort.js", "0446-skal.js", "045-legal.js", "046-auth.js","047-tillsammans.js","048-delat.js", "049-shopify.js", "050-skap.js", "05-account.js", "052-kunskap.js", "053-samtal.js", "0535-fraga.js", "0536-marke.js", "0537-avsikt.js", "0538-handla.js", "0539-trad.js","05395-grund.js", "054-vardag.js", "055-lux.js", "056-motion.js", "057-app.js", "06-i18n.js"];
let out = parts.map(p => fyll(readFileSync(new URL(`../src/js/${p}`, import.meta.url), "utf8"), "src/js/" + p)).join("");
// Alla filer delar samma rum. Två funktioner med samma namn betyder att den första tyst slutar fungera, så då stannar bygget.
{
  const n = {}; for (const m of out.matchAll(/^(?:async )?function ([\w$]+)/gm)) n[m[1]] = (n[m[1]] || 0) + 1;
  const dub = Object.keys(n).filter(k => n[k] > 1);
  if (dub.length) { console.error("Samma funktionsnamn två gånger: " + dub.join(", ")); process.exit(1); }
}
// Äldre Safari (iPhone 7 och äldre har iOS 15). Ett uttryck med (?<=...) eller (?<!...) går inte att läsa före 16.4 och stoppar allt efter sig. color-mix saknas före 16.2.
{
  const css = readFileSync(new URL("../docs/assets/site.css", import.meta.url), "utf8"), f = [];
  if (/\(\?<[=!]/.test(out)) f.push("Lookbehind i src/js: " + out.match(/.{30}\(\?<[=!].{30}/)[0]);
  if (css.includes("color-mix(")) f.push("color-mix i site.css: använd rgba(var(--accent-r),.2)");
  if (f.length) { console.error(f.join("\n")); process.exit(1); }
}
// Glasen i P. Id:t blir adressen glas/{id}/ och nyckeln i delade listor, och databasreglerna släpper bara in små bokstäver a till z.
// Ett id som "vinova-11" hade gett trasiga länkar utan besked, så då stannar bygget.
{
  const fel = glas.filter(p => !/^[a-z]{2,17}$/.test(p.id)).map(p => `${p.id} (${p.name})`), ids = glas.map(p => p.id), lika = ids.filter((x, n) => ids.indexOf(x) !== n);
  if (fel.length || lika.length) { console.error((fel.length ? "Id får bara ha små bokstäver a till z, 2 till 17 stycken: " + fel.join(", ") + "\n" : "") + (lika.length ? "Samma id två gånger: " + lika.join(", ") : "")); process.exit(1); }
}
// Ordlistan får en ny adress varje gång den ändras, så att webbläsare inte visar en gammal kopia.
const dict = new URL("../docs/assets/i18n-en.json", import.meta.url);
if (existsSync(dict)) out = out.replace("i18n-en.json?v=1", "i18n-en.json?v=" + createHash("md5").update(readFileSync(dict)).digest("hex").slice(0, 8));
// 3D-delen (npm run 3d) får också en ny adress när den ändras
const d3 = new URL("../docs/assets/bord3d.js", import.meta.url);
if (existsSync(d3)) out = out.replace("bord3d.js?v=1", "bord3d.js?v=" + createHash("md5").update(readFileSync(d3)).digest("hex").slice(0, 8));
// Filen krymps med esbuild (npm install). Finns det inte byggs samma sajt, bara med en större fil.
let min = out;
try { min = (await import("esbuild")).transformSync(out, { minify: true, charset: "utf8", target: "es2020" }).code; }
catch (e) { console.log("esbuild saknas: site.js krymps inte. Kör npm install före publicering."); }
writeFileSync(new URL("../docs/assets/site.js", import.meta.url), min);
// Den läsbara filen, för testerna som byter ut en rad i koden. Publiceras inte.
mkdirSync(new URL("../tests/out/", import.meta.url), { recursive: true });
writeFileSync(new URL("../tests/out/site.src.js", import.meta.url), out);
// Skript och stil får en ny adress när innehållet ändras. Då kan appen lita på sin sparade kopia, och ingen behöver byta ?v= för hand.
{
  const idx = new URL("../docs/index.html", import.meta.url), mall = new URL("../src/index.html", import.meta.url), h = f => createHash("md5").update(readFileSync(new URL("../docs/assets/" + f, import.meta.url))).digest("hex").slice(0, 8);
  const b = fyll(readFileSync(mall, "utf8"), "src/index.html").replace("<head>", "<head>\n<!-- Byggd från src/index.html. Ändra där, inte här. -->").replace(/assets\/(site\.css|site\.js)\?v=[0-9a-z]+/g, (m, f) => `assets/${f}?v=${h(f)}`)
    // Länkar i sidfoten till en kategori utan glas tas bort
    .replace(/<li><a href="handla\/[a-z]+\/" data-go="dryck:([a-z]+)">[^<]*<\/a><\/li>/g, (m, d) => glas.some(p => p.cat === d || p.drinks.includes(d)) ? m : "");
  writeFileSync(idx, b);
}
console.log(`docs/assets/site.js byggd (${(min.length / 1024).toFixed(0)} kB)`);

// Appen: docs/sw.js med version och förlista (kärnfilerna och korten), så att sajten fungerar utan nät.
{
  const html = readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
  const css = readFileSync(new URL("../docs/assets/site.css", import.meta.url));
  const pick = re => (html.match(re) || [, null])[1];
  const pre = ["./", "site.webmanifest", pick(/href="(assets\/site\.css[^"]*)"/), pick(/src="(assets\/site\.js[^"]*)"/),
    pick(/href="(assets\/favicon\.svg[^"]*)"/), "assets/icon-192.png",
    // Korten som visas först. Resten sparas när de har visats, annars hämtar första besöket hela sortimentet
    ...[...glas].sort((a, b) => b.pop - a.pop).slice(0, 24).map(p => `p-${p.img}-640.webp`).filter((n, i, L) => L.indexOf(n) === i && existsSync(new URL("../docs/assets/" + n, import.meta.url))).map(n => "assets/" + n)].filter(Boolean);
  const ver = createHash("md5").update(out).update(css).update(html).digest("hex").slice(0, 10);
  const sw = readFileSync(new URL("../src/sw.js", import.meta.url), "utf8").replace("__VERSION__", ver).replace("__PRELIST__", JSON.stringify(pre));
  writeFileSync(new URL("../docs/sw.js", import.meta.url), sw);
  console.log(`docs/sw.js byggd (version ${ver}, ${pre.length} filer i förlistan)`);
}
await import("./ar.mjs");
await import("./pages.mjs");
await import("./mejl.mjs");
await import("./shopify-csv.mjs");
await import("./vard.mjs");
