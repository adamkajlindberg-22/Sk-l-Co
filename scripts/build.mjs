// Slår ihop delarna i src/js till docs/assets/site.js i rätt ordning.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { B, P as glas, fyll, hinder } from "./butik.mjs";
// Butiken får inte öppnas med exempel kvar (hinder i butik.mjs)
if (B.lanserad) {
  const h = hinder();
  if (h.length) { console.error("Butiken kan inte öppnas än (\"lanserad\": true i butik.json):\n" + h.map(x => "- " + x.namn + ". " + x.gor).join("\n")); process.exit(1); }
}
const parts = ["01-core.js", "02-pages.js", "025-glas.js", "03-product.js", "04-tools.js", "041-verktyg.js", "042-3d.js", "0425-prat.js", "043-drinkar.js", "044-hemma.js", "0445-kort.js", "0446-skal.js", "045-legal.js", "046-auth.js","047-tillsammans.js","048-delat.js", "049-shopify.js", "050-skap.js", "05-account.js", "0515-svar.js", "052-kunskap.js", "053-samtal.js", "0535-fraga.js", "0536-marke.js", "0537-avsikt.js", "0538-handla.js", "0539-trad.js","05395-grund.js","05397-vidare.js", "05398-ai.js", "054-vardag.js", "055-lux.js", "056-motion.js", "057-app.js", "06-i18n.js"];
// Det som förstår frågor i chatten och sökrutan. Läggs i en egen fil, prat.js, som hämtas när sidan har visats (src/js/0425-prat.js)
const PRAT = ["0515-svar.js", "052-kunskap.js", "053-samtal.js", "0535-fraga.js", "0536-marke.js", "0537-avsikt.js", "0538-handla.js", "0539-trad.js", "05395-grund.js", "05397-vidare.js", "05398-ai.js", "054-vardag.js"], M1 = "/*§PRAT*/", M2 = "/*§SLUT*/";
let out = parts.map(p => (p === PRAT[0] ? M1 : "") + fyll(readFileSync(new URL(`../src/js/${p}`, import.meta.url), "utf8"), "src/js/" + p) + (p === PRAT[PRAT.length - 1] ? M2 : "")).join("");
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
const TOPP = '"use strict";\n', md5 = s => createHash("md5").update(s).digest("hex").slice(0, 8);
let min, vprat = "", krymp = null, acorn = null;
const hel = out = out.replace(TOPP, TOPP + 'const pratK=null,pratTa=null,PRATV="";\n');
try { krymp = (await import("esbuild")).transformSync; acorn = await import("acorn"); } catch (e) { console.log("esbuild eller acorn saknas: allt läggs i en enda stor site.js. Kör npm install före publicering."); }
if (krymp && acorn) {
  // Delarna är skrivna som en enda fil. Här räknas det ut vilka namn som behövs på andra sidan, så att ingen lista måste skötas för hand.
  const i = hel.indexOf(M1), j = hel.indexOf(M2), del = hel.slice(i, j), karna = hel.slice(0, i) + hel.slice(j + M2.length), OPT = { ecmaVersion: 2022, sourceType: "script" };
  const namn = L => { const n = new Map(); for (const s of L) { if (s.type === "FunctionDeclaration" || s.type === "ClassDeclaration") n.set(s.id.name, "const"); if (s.type === "VariableDeclaration") for (const d of s.declarations) for (const x of hamta(d.id)) n.set(x, s.kind); } return n; };
  const hamta = p => p.type === "Identifier" ? [p.name] : p.type === "ArrayPattern" ? p.elements.filter(Boolean).flatMap(hamta) : p.type === "ObjectPattern" ? p.properties.flatMap(x => hamta(x.value || x.argument)) : p.type === "AssignmentPattern" ? hamta(p.left) : hamta(p.argument);
  const ord = s => new Set([...acorn.tokenizer(s, OPT)].filter(t => t.type.label === "name").map(t => t.value));
  const A = acorn.parse(karna, OPT).body.find(s => s.type === "ExpressionStatement" && s.expression.type === "CallExpression");
  const nk = namn(A.expression.callee.body.body), np = namn(acorn.parse(del, OPT).body), ok = ord(karna), op = ord(del);
  const ut = [...np].filter(([n]) => ok.has(n)), inn = [...nk].filter(([n]) => op.has(n) && !np.has(n)), fast = inn.filter(x => x[1] === "const").map(x => x[0]), ror = inn.filter(x => x[1] !== "const").map(x => x[0]);
  const fel = ut.filter(x => x[1] !== "const").map(x => x[0]);
  if (fel.length) { console.error("De här ändras i chattens del men används i resten av sajten, och det går inte över två filer: " + fel.join(", ")); process.exit(1); }
  const V = md5(hel), U = ut.map(x => x[0]).join(",");
  // Det som ändras under besöket (varukorgen, glasskåpet) läses och skrivs genom K, så att båda delarna alltid ser samma sak
  const pratet = `export const v="${V}";export default function(K){"use strict";const{${fast.join(",")}}=K;\n${del}\nreturn{${U}}}`;
  const p = krymp(pratet, { minify: true, charset: "utf8", target: "es2020", define: Object.fromEntries(ror.map(n => [n, "K." + n])) }).code;
  writeFileSync(new URL("../docs/assets/prat.js", import.meta.url), p);
  vprat = "assets/prat.js?v=" + md5(p);
  const k = karna.replace('const pratK=null,pratTa=null,PRATV="";', () => `let ${U};const pratK=()=>({${fast.join(",")},${ror.map(n => `get ${n}(){return ${n}},set ${n}(x){${n}=x}`).join(",")}}),pratTa=o=>{({${U}}=o)},PRATV="${V}";`).replace("assets/prat.js?v=1", vprat);
  min = krymp(k, { minify: true, charset: "utf8", target: "es2020" }).code;
  console.log(`docs/assets/prat.js byggd (${(p.length / 1024).toFixed(0)} kB, ${fast.length + ror.length} namn in, ${ut.length} ut, ändras: ${ror.join(" ")})`);
} else min = krymp ? krymp(out, { minify: true, charset: "utf8", target: "es2020" }).code : out;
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
  const pre = ["./", "site.webmanifest", pick(/href="(assets\/site\.css[^"]*)"/), pick(/src="(assets\/site\.js[^"]*)"/), vprat,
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
await import("./radgivare.mjs");
await import("./vard.mjs");
