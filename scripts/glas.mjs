// Lägger in riktiga glas från en Excelfil (.xlsx), eller en CSV.
//   npm run glas:mall              gör glas/mall.xlsx med alla kolumner, förklaringar, listor att välja ur och två exempel
//   npm run glas                   läser glas/glas.xlsx, kontrollerar allt och skriver src/glas.js
//   npm run glas -- --prova        bara kontrollen, ingenting ändras
//   npm run glas -- min-fil.xlsx   en annan fil
// Allt som är fel skrivs ut på en gång, med rad och kolumn. Är något fel ändras ingenting. Se glas/README.md
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { B, P as NU } from "./butik.mjs";
import { gorExcel, lasExcel } from "./excel.mjs";

const ROT = new URL("../", import.meta.url), fil = f => new URL(f, ROT), arg = process.argv.slice(2), PROVA = arg.includes("--prova");
const ut = process.env.GLAS_UT || fil("src/glas.js");

/* ---------- Kolumnerna: [rubrik, krävs, förklaring] ---------- */
const KOL = [
  ["Namn", 1, "Glasets namn, utan märket"], ["Märke", 1, "Till exempel Riedel"], ["Serie", 0, "Till exempel Vinum. Skriv den likadant på alla glas som hör ihop"], ["Artikelnummer", 0, "Leverantörens nummer"], ["EAN", 0, "13 siffror"],
  ["Kategori", 1, "vin, champagne, whisky, cocktail, vatten, kaffe, te, öl, dessert eller karaff"],
  ["Form", 1, "rödvinsglas, vitvinsglas, flöjt, champagneskål, whiskyglas, cocktailglas, tumbler, ölglas, kaffekopp, dubbelväggat, teglas, karaff, dessertglas eller highball"],
  ["Drycker", 1, "rött vin, vitt vin. Drycken glaset främst är gjort för först"], ["Tillfällen", 0, "vardag, frukost, middag, fest, hemmabar, present"],
  ["Stil", 0, "skandinavisk, klassisk, modern, färgstark, vintage, lyx, rustik"], ["Material", 1, "Till exempel munblåst kristall, klart glas, borosilikat eller stengods"], ["Tillverkning", 0, "munblåst eller maskin"],
  ["Diskmaskin", 0, "ja eller nej. Tomt om tillverkaren inte säger något"], ["Stapelbart", 0, "ja"], ["Färger", 0, "grön, bärnsten eller havsblå #3f6f8c. Tomt för klart glas"],
  ["Volym cl", 1, "Hur mycket som ryms, till exempel 61"], ["Höjd cm", 1, "Till exempel 23,5"], ["Diameter cm", 1, "Där glaset är bredast, till exempel 10,8"], ["Vikt g", 0, "Per glas"], ["Antal i förpackningen", 1, "Hur många glas kunden får, till exempel 2"],
  ["Pris", 1, "Hela förpackningen, med moms"], ["Lägsta pris 30 dagar", 0, "Bara vid sänkt pris: det lägsta priset de 30 dagarna före sänkningen"], ["Leveranstid", 1, "A, B eller C (se leveransdagar i butik.json)"],
  ["Nyhet", 0, "ja"], ["Favorit", 0, "1 till 10. Högst visas först"], ["Bly", 0, "blyfritt eller innehåller bly. Tomt om tillverkaren inte säger något"], ["Tillverkningsland", 0, "Till exempel Tyskland. Tomt om tillverkaren inte säger något"],
  ["Tillverkare", 1, "Namn, postadress och e-post eller webbadress. Krävs vid försäljning på nätet"], ["Ansvarig i EU", 0, "Samma uppgifter för en ansvarig i EU, om tillverkaren finns utanför"], ["Varning", 0, "Tillverkarens varningstext, om det finns en"],
  ["Varför formen fungerar", 0, "En eller två meningar"], ["Berättelse", 0, "Kort om glaset eller glasbruket"], ["Bild", 1, "Filnamn i mappen glas/bilder, till exempel vinum-bordeaux.jpg"], ["Fler bilder", 0, "Filnamn med komma mellan"],
];
const EXEMPEL = [
  ["Provglas Bordeaux", "Exempelbruket", "Prov", "EX-1001", "", "vin", "rödvinsglas", "rött vin", "middag, present", "klassisk, lyx", "Kristall", "maskin", "ja", "", "", "61", "23,5", "10,8", "", "2", "599", "", "A", "ja", "8", "", "", "Exempelbruket AB, Exempelgatan 1, 111 11 Stockholm, info@exempel.se", "", "", "En bred kupa ger vinet luft.", "", "provglas-bordeaux.jpg", ""],
  ["Provglas Tumbler", "Exempelbruket", "Prov", "EX-1002", "", "vatten", "tumbler", "vatten, cocktail", "vardag, middag", "modern", "Klart glas", "", "", "ja", "", "30", "9", "8", "", "6", "349", "", "B", "", "5", "", "", "Exempelbruket AB, Exempelgatan 1, 111 11 Stockholm, info@exempel.se", "", "", "", "", "provglas-tumbler.jpg", ""],
];

/* ---------- Orden som går att skriva ---------- */
const norm = s => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const ORD = o => Object.fromEntries(Object.entries(o).flatMap(([k, L]) => [k, ...L.split("|")].map(x => [x, k])));
const KAT = ORD({ vin: "vinglas", champagne: "bubbel|champagneglas|mousserande", whisky: "whiskyglas|sprit|avec", cocktail: "cocktailglas|drink|drinkar", vatten: "vattenglas|vardagsglas", kaffe: "kaffeglas|kaffekopp|espresso", te: "teglas|tekopp", ol: "öl|ölglas", dessert: "dessertglas|glass", karaff: "karaffer|kanna" });
const FORM = ORD({ rott: "rödvinsglas|rött|bordeaux|bourgogne", vitt: "vitvinsglas", flojt: "flöjt|champagneflöjt", coupe: "champagneskål|skål", whisky: "whiskyglas|provglas|tulpan", cocktail: "cocktailglas|martiniglas|nick & nora", tumbler: "vattenglas|lågt glas", ol: "ölglas|öl", kaffe: "kaffekopp|mugg|kopp", dubbel: "dubbelväggat|dubbelväggat glas", te: "teglas", karaff: "kanna", dessert: "dessertglas", highball: "högt glas|longdrink" });
const DRYCK = ORD({ rott: "rött vin|rödvin|rött", vitt: "vitt vin|vitvin|vitt", vin: "allt vin", champagne: "bubbel|mousserande|mousserande vin|prosecco", whisky: "whiskey|avec|sprit", cocktail: "drink|drinkar|cocktails", vatten: "läsk|juice", kaffe: "espresso|latte", te: "", ol: "öl", dessert: "glass" });
const TILL = ORD({ vardag: "", frukost: "", middag: "middagsbjudning", fest: "", hemmabar: "bar", present: "gåva" });
/* Vanliga färger och ungefär hur de ser ut i glas */
const FARGKOD = { klar: "#dfe6e4", blå: "#3f6f8c", ljusblå: "#8fb4c4", turkos: "#4f9a98", grön: "#6f8f5c", sjögrön: "#6f9f86", olivgrön: "#7c8450", gul: "#d9b44a", bärnsten: "#b9853a", orange: "#c8743a", röd: "#8e2f35", vinröd: "#6d2230", rosa: "#c98f97", lila: "#7b5f86", brun: "#7a5638", rök: "#6b6560", rökgrå: "#6b6560", grå: "#8b8b88", svart: "#2a2a2c", vit: "#efece4" };
const STIL = ORD({ skandinavisk: "nordisk", klassisk: "klassisk kristall", modern: "", fargstark: "färgstark|färgstarkt|färg", vintage: "", lyx: "lyxig", rustik: "rustikt" });
const JA = /^(ja|x|1|true|yes)$/, NEJ = /^(nej|0|false|no)$/;

/* ---------- CSV: semikolon (svenska Excel), komma eller tabb, med citattecken ---------- */
export function csv(t) {
  t = t.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const head = t.slice(0, t.indexOf("\n") < 0 ? undefined : t.indexOf("\n")), sep = [";", "\t", ","].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  const R = [[]]; let c = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
    else if (x === '"' && !c) q = true;
    else if (x === sep) { R.at(-1).push(c); c = ""; }
    else if (x === "\n") { R.at(-1).push(c); c = ""; R.push([]); }
    else c += x;
  }
  R.at(-1).push(c);
  return R.filter(r => r.some(x => x.trim()));
}

if (arg.includes("--mall")) {
  mkdirSync(fil("glas/bilder/"), { recursive: true });
  const rubrik = KOL.map(k => k[0]), nr = k => rubrik.indexOf(k), bredd = KOL.map(k => ({ "Namn": 30, "Tillverkare": 44, "Ansvarig i EU": 44, "Varför formen fungerar": 48, "Berättelse": 48, "Form": 20, "Drycker": 24, "Tillfällen": 24, "Stil": 22, "Bild": 28, "Fler bilder": 28, "Material": 22 })[k[0]] || Math.max(14, k[0].length + 3));
  const listor = { [nr("Kategori")]: KOL[nr("Kategori")][2].split(/, | eller /), [nr("Form")]: KOL[nr("Form")][2].split(/, | eller /), [nr("Tillverkning")]: ["munblåst", "maskin"], [nr("Diskmaskin")]: ["ja", "nej"], [nr("Stapelbart")]: ["ja", "nej"], [nr("Nyhet")]: ["ja", "nej"], [nr("Leveranstid")]: Object.keys(B.leveransdagar), [nr("Bly")]: ["blyfritt", "innehåller bly"] };
  writeFileSync(fil("glas/mall.xlsx"), gorExcel([
    { namn: "Glas", rader: [rubrik, KOL.map(k => (k[1] ? "KRÄVS. " : "Kan vara tom. ") + k[2])], hjalp: 1, krav: KOL.map((k, i) => k[1] ? i : -1), bredd, listor },
    { namn: "Exempel", rader: [rubrik, ...EXEMPEL], bredd },
  ]));
  console.log("glas/mall.xlsx är klar. Öppna den i Excel, Numbers eller Google Kalkylark, fyll i era glas under förklaringarna på bladet Glas (röda rubriker krävs) och spara som glas/glas.xlsx.");
  process.exit(0);
}

/* ---------- Läs och kontrollera ---------- */
const inUt = arg.find(a => !a.startsWith("--")) || (existsSync(fil("glas/glas.xlsx")) || !existsSync(fil("glas/glas.csv")) ? "glas/glas.xlsx" : "glas/glas.csv"), kalla = existsSync(inUt) ? inUt : fil(inUt);
if (!existsSync(kalla)) { console.error(`Hittar inte ${inUt}. Kör npm run glas:mall, fyll i glas/mall.xlsx och spara den som glas/glas.xlsx.`); process.exit(1); }
/* En Excelfil kan ha flera blad och en rubrik ovanför tabellen. Bladet och raden med flest av våra rubriker gäller, och radnumren i beskeden är Excels egna */
function las(buf) {
  if (!/\.xlsx?$/i.test(String(inUt)) && buf.readUInt32BE(0) !== 0x504b0304) return csv(buf.toString("utf8"));
  const vara = new Set(KOL.map(k => norm(k[0]))), traffar = r => r.filter(x => vara.has(norm(x))).length;
  let b = null; try { for (const s of lasExcel(buf)) s.rader.slice(0, 20).forEach((r, i) => { const n = traffar(r); if (n && (!b || n > b.n)) b = { n, rader: s.rader, i }; }); } catch (e) { console.error(`${inUt} går inte att läsa: ${e.message}.`); process.exit(1); }
  if (!b) return [[]];
  const L = b.rader.slice(b.i); L.forst = b.i + 1; return L;
}
const R = las(readFileSync(kalla)), H = R[0].map(norm), FEL = [], OBS = [], FORST = R.forst || 1;
const saknas = KOL.filter(k => k[1] && !H.includes(norm(k[0]))).map(k => k[0]);
if (saknas.length) { console.error("Kolumner som måste finnas saknas: " + saknas.join(", ") + ".\nRubrikerna ska stå på första raden, precis som i mallen (npm run glas:mall)."); process.exit(1); }
const okand = R[0].filter(x => x.trim() && !KOL.some(k => norm(k[0]) === norm(x)));
if (okand.length) OBS.push("Kolumner som inte används och aldrig hamnar på sajten: " + okand.join(", "));

const slug = s => norm(s).replace(/[åä]/g, "a").replace(/ö/g, "o").replace(/[éèê]/g, "e").replace(/ü/g, "u").normalize("NFD").replace(/[^a-z]/g, "");
const tagna = new Set(), UT = [], BILD = [];
R.slice(1).forEach((r, i) => {
  if (!r.some(x => x.trim())) return;
  const n = i + 1 + FORST, v = k => (r[H.indexOf(norm(k))] ?? "").trim(), fel = (k, t) => FEL.push(`Rad ${n}, ${k}: ${t}`);
  if (/^KRÄVS/.test(v("Namn"))) return; // mallens förklaringsrad
  const namn = v("Namn"), marke = v("Märke"), vem = namn || "glaset";
  KOL.forEach(([k, krav]) => { if (krav && !v(k)) fel(k, "saknas"); });
  const ett = (k, O) => { const x = norm(v(k)); if (!x) return ""; if (!O[x]) fel(k, `förstår inte "${v(k)}". Välj ett av: ${[...new Set(Object.values(O))].join(", ")}`); return O[x] || ""; };
  const flera = (k, O) => [...new Set(v(k).split(/[,;/]/).map(norm).filter(Boolean).map(x => { if (!O[x]) fel(k, `förstår inte "${x}". Välj bland: ${[...new Set(Object.values(O))].join(", ")}`); return O[x]; }).filter(Boolean))];
  const tal = (k, min, max, hel) => { const x = v(k).replace(/\s|kr|cl|cm|g$/gi, "").replace(",", "."); if (!x) return undefined; const t = Number(x); if (!Number.isFinite(t)) { fel(k, `"${v(k)}" är inget tal`); return undefined; } if (t < min || t > max) fel(k, `${v(k)} låter fel för ${vem}. Rimligt är ${min} till ${max}`); if (hel && t % 1) fel(k, "ska vara ett heltal"); return t; };
  const ja = k => { const x = norm(v(k)); if (x && !JA.test(x) && !NEJ.test(x)) fel(k, `skriv ja eller nej, inte "${v(k)}"`); return JA.test(x) ? 1 : NEJ.test(x) ? 0 : null; };
  const kat = ett("Kategori", KAT), form = ett("Form", FORM), dr = flera("Drycker", DRYCK), occ = flera("Tillfällen", TILL), stil = flera("Stil", STIL);
  /* Rött och vitt vin är också vin, som filtret och guiden räknar med */
  const drinks = dr.some(d => d === "rott" || d === "vitt") && !dr.includes("vin") ? ["vin", ...dr] : dr;
  const vol = tal("Volym cl", 1, 500), h = tal("Höjd cm", 2, 60), d = tal("Diameter cm", 2, 45), vikt = tal("Vikt g", 10, 5000), pack = tal("Antal i förpackningen", 1, 48, true), pris = tal("Pris", 10, 50000, true), was = tal("Lägsta pris 30 dagar", 10, 50000, true), pop = tal("Favorit", 1, 10);
  if (was && pris && was <= pris) fel("Lägsta pris 30 dagar", `${was} kr är inte högre än priset ${pris} kr. Fyll bara i det vid ett sänkt pris`);
  if (pris && pack && pris / pack < 5) OBS.push(`Rad ${n}: ${vem} kostar ${Math.round(pris / pack)} kr per glas. Är priset för hela förpackningen?`);
  /* Ett glas som är större utanpå än det rymmer går bra, tvärtom är ett fel i måtten */
  if (vol && h && d && vol * 10 > Math.PI * (d / 2) ** 2 * h * 1.02) fel("Volym cl", `${vol} cl ryms inte i ett glas som är ${v("Höjd cm")} cm högt och ${v("Diameter cm")} cm brett`);
  const ean = v("EAN").replace(/\D/g, "");
  if (ean) { const z = [...ean].map(Number), k = z.pop(); if (![8, 12, 13].includes(ean.length) || (10 - z.reverse().reduce((s, x, j) => s + x * (j % 2 ? 1 : 3), 0) % 10) % 10 !== k) fel("EAN", `${v("EAN")} är inte ett riktigt EAN. Excel kan ha gjort om numret, sätt kolumnen till Text`); }
  const lev = v("Leveranstid").toUpperCase(); if (lev && !B.leveransdagar[lev]) fel("Leveranstid", `"${v("Leveranstid")}" finns inte. Välj ${Object.entries(B.leveransdagar).map(([k, [a, b]]) => `${k} (${a} till ${b} vardagar)`).join(", ")}`);
  const bly = norm(v("Bly")), lead = /^(blyfritt|fritt|nej|utan bly)$/.test(bly) ? "fritt" : /^(innehåller bly|ja|med bly|blykristall)$/.test(bly) ? "innehaller" : ""; if (bly && !lead) fel("Bly", "skriv blyfritt eller innehåller bly");
  /* Färger: ett namn, en färgkod eller båda ("havsblå #3f6f8c"). Namnet visas och går att söka på, koden färgar glaset på bordet i 3D */
  const farg = [], fnamn = [];
  for (const f of v("Färger").replace(/(#[0-9a-f]{6})\s+(?=#)/gi, "$1,").split(/[,;]+/).map(x => x.trim()).filter(Boolean)) {
    const kod = (f.match(/#\S+/) || [])[0], ord = f.replace(/#\S+/, "").replace(/\s+/g, " ").trim().toLowerCase(), vet = Object.keys(FARGKOD).filter(k => ord.endsWith(k)).sort((a, b) => b.length - a.length)[0];
    if (kod && !/^#[0-9a-f]{6}$/i.test(kod)) { fel("Färger", `"${kod}" är ingen färgkod. Skriv till exempel grön #6f8f5c`); continue; }
    if (!kod && !vet) { fel("Färger", `"${ord}" behöver en färgkod. Skriv till exempel ${ord} #6f8f5c`); continue; }
    farg.push(kod || FARGKOD[vet]); if (ord) fnamn.push(ord);
  }
  if (farg.length && fnamn.length < farg.length) OBS.push(`Rad ${n}: ${vem} har färgkoder utan namn. Skriv till exempel grön #6f8f5c, så hittar kunden glaset på färgen.`);
  const till = v("Tillverkare"); if (till && !/[@]|www\.|https?:|\.[a-z]{2,}(?:\/|$|\s|,)/i.test(till)) fel("Tillverkare", "e-post eller webbadress saknas. Kunden ska kunna nå tillverkaren");
  for (const k of ["Namn", "Varför formen fungerar", "Berättelse", "Material"]) if (/\s[–—-]\s/.test(v(k))) OBS.push(`Rad ${n}, ${k}: vi skriver inte tankstreck på sajten. Använd punkt eller komma.`);
  if (namn.length > 60) fel("Namn", "högst 60 tecken, annars ryms det inte på korten");
  if (/^exempelbruket/i.test(marke)) fel("Märke", "ta bort exempelraderna från mallen");
  /* Id:t är adressen och nyckeln i sparade listor. Ett glas som redan finns behåller sitt */
  const art = v("Artikelnummer"), gammal = NU.find(p => p.brand && ((ean && p.ean === ean) || (art && p.sku === art && p.brand === marke) || (p.name === namn && p.brand === marke)));
  let id = gammal ? gammal.id : slug(namn).slice(0, 20); if (id.length < 6 && !gammal) id = slug(marke + namn).slice(0, 20);
  if (id.length < 2) fel("Namn", "behöver minst två bokstäver a till z för adressen");
  for (let j = 0; tagna.has(id); j++) id = slug(namn).slice(0, 18) + String.fromCharCode(97 + Math.floor(j / 26), 97 + j % 26);
  tagna.add(id);
  const bild = v("Bild"), hitta = f => [fil("glas/bilder/" + f), fil(f)].find(u => existsSync(u)), gimg = gammal ? gammal.img : id, klar = existsSync(fil(`docs/assets/p-${gimg}-1200.webp`));
  if (bild && !hitta(bild) && !klar) fel("Bild", `hittar inte glas/bilder/${bild}`);
  const fler = v("Fler bilder").split(",").map(x => x.trim()).filter(Boolean); /* Namnet slutar med ett avtryck av bilden. En utbytt bild får ett nytt namn, annars visar webbläsare och appen den gamla */
  const spar = f => createHash("sha1").update(readFileSync(hitta(f))).digest("hex").slice(0, 6), forr = j => gammal && gammal.gallery && gammal.gallery[j];
  fler.forEach((f, j) => { if (!hitta(f) && !(forr(j) && existsSync(fil("docs/" + forr(j))))) fel("Fler bilder", `hittar inte glas/bilder/${f}`); });
  const img = bild && hitta(bild) ? id + "-" + spar(bild) : gimg, extra = fler.map((f, j) => hitta(f) ? `assets/g-${id}-${j + 2}-${spar(f)}.webp` : forr(j));
  if (bild && hitta(bild)) BILD.push([hitta(bild).pathname, "p-" + img]); fler.forEach((f, j) => { if (hitta(f)) BILD.push([hitta(f).pathname, extra[j].slice(7, -5)]); });
  const blast = /munbl/.test(norm(v("Tillverkning")) + norm(v("Material"))), disk = ja("Diskmaskin"), stap = ja("Stapelbart"), nyhet = ja("Nyhet");
  const props = [blast && "munblast", /kristall/.test(norm(v("Material"))) && "kristall", disk === 1 && "diskmaskin", disk === 0 && "handdisk", stap === 1 && "stapelbart", farg.length && "fargat", form === "dubbel" && "dubbelvaggat"].filter(Boolean);
  UT.push({ id, name: namn, brand: marke, mat: v("Material"), series: v("Serie"), cat: kat, shape: form, drinks: drinks.length ? drinks : [kat], occ, style: stil.length ? stil : ["modern"], props, vol, h, d, pack, price: pris, was, img, day: false, isNew: nyhet === 1, pop: pop ?? 5, sup: lev, colors: farg.length ? farg : undefined, cnames: fnamn.length === farg.length && fnamn.length ? fnamn : undefined,
    sku: art, ean, weight: vikt, lead, origin: v("Tillverkningsland"), maker: till, eu: v("Ansvarig i EU"), warn: v("Varning"), why: v("Varför formen fungerar"), story: v("Berättelse"), gallery: fler.length ? extra : undefined });
  if (!stil.length) OBS.push(`Rad ${n}: ${vem} har ingen stil och får "modern". Glas-swipe och Glasguiden blir bättre med rätt stil.`);
});
if (!UT.length && !FEL.length) FEL.push("Filen har inga glas.");
const namnen = UT.map(p => p.brand + " " + p.name); namnen.forEach((x, i) => { if (namnen.indexOf(x) !== i) FEL.push(`${x} finns två gånger.`); });

/* ---------- Det som sajten blir bättre av, men som inte stoppar ---------- */
const en = existsSync(fil("i18n/en.json")) ? JSON.parse(readFileSync(fil("i18n/en.json"), "utf8")) : {};
const mat = [...new Set(UT.map(p => p.mat).filter(m => m && !en[m]))]; if (mat.length) OBS.push("Material som saknar engelska i i18n/en.json: " + mat.join(", "));
const lander = [...new Set(UT.map(p => p.origin).filter(m => m && !en[m]))]; if (lander.length) OBS.push("Länder som saknar engelska i i18n/en.json: " + lander.join(", "));
const farger = [...new Set(UT.flatMap(p => p.cnames || []).filter(m => m && !en[m]))]; if (farger.length) OBS.push("Färger som saknar engelska i i18n/en.json: " + farger.join(", "));
for (const f of ["why", "story"]) { const t = UT.filter(p => p[f] && !en[p[f]]).length; if (t) OBS.push(`${t} texter (${f === "why" ? "Varför formen fungerar" : "Berättelse"}) saknar engelska. De visas på svenska tills de finns i i18n/en.json.`); }
const former = new Set(UT.map(p => p.shape)), viktiga = { rott: "rödvinsglas", vitt: "vitvinsglas", flojt: "flöjt", tumbler: "tumbler" }; for (const [k, t] of Object.entries(viktiga)) if (UT.length && !former.has(k)) OBS.push(`Inget ${t} i sortimentet. Dukningsstudion och Färdiga set blir tommare.`);

if (OBS.length) console.log("ATT TÄNKA PÅ\n" + OBS.map(x => "- " + x).join("\n") + "\n");
if (FEL.length) { console.error(`${FEL.length} FEL ATT RÄTTA (ingenting är ändrat)\n` + FEL.map(x => "- " + x).join("\n")); process.exit(1); }
if (PROVA) { console.log(`Allt stämmer. ${UT.length} glas är redo. Kör npm run glas för att lägga in dem.`); process.exit(0); }

/* ---------- Bilderna och filen ---------- */
const mapp = process.env.GLAS_BILDER ? process.env.GLAS_BILDER.replace(/\/?$/, "/") : fil("docs/assets/").pathname; let gjorda = 0;
for (const [f, n] of BILD) {
  if (existsSync(mapp + n + (n[0] === "g" ? "" : "-stor") + ".webp")) continue;
  gjorda++;
  const r = spawnSync("python3", [fil("scripts/bilder.py").pathname, f, n, "--auto", ...(process.env.GLAS_BILDER ? ["--ut", process.env.GLAS_BILDER] : [])], { encoding: "utf8" });
  if (r.status) { console.error(`Bilden ${f} gick inte att göra om:\n${r.stderr || r.stdout}`); process.exit(1); }
}
const js = v => JSON.stringify(v), rader = UT.map(p => " {" + Object.entries(p).filter(([, v]) => v !== undefined && v !== "" && v !== null).map(([k, v]) => `${k}:${js(v)}`).join(",") + "}");
writeFileSync(ut, `/* Sortimentet. Ett glas per rad. Skrivet av npm run glas från en Excelfil, se glas/README.md.\n   Fälten förklaras i CLAUDE.md under Produktdata */\nconst P=[\n${rader.join(",\n")}\n];\n`);
// Bilder som skriptet har gjort förut för samma glas och som inte används längre
const kvar = new Set(UT.flatMap(p => [`p-${p.img}-640.webp`, `p-${p.img}-1200.webp`, `p-${p.img}-stor.webp`, ...(p.gallery || []).map(g => g.slice(7))]));
for (const f of readdirSync(mapp)) { const m = /^(?:p-([a-z]+)-[0-9a-f]{6}-(?:640|1200|stor)|g-([a-z]+)-\d+-[0-9a-f]{6})\.webp$/.exec(f); if (m && tagna.has(m[1] || m[2]) && !kvar.has(f)) unlinkSync(mapp + f); }
const bort = NU.filter(p => !UT.some(x => x.id === p.id)).length;
console.log(`${UT.length} glas ligger i src/glas.js (${UT.filter(p => !NU.some(x => x.id === p.id)).length} nya, ${bort} borttagna), ${gjorda} bilder gjorda.\nKör nu: npm run dela (bygger sajten och gör delningsbilderna), titta på sajten med npm run dev och kör npm run test:all.`);
