// Allt om butiken står i butik.json: företaget, frakten, löftena, Shopify och om butiken är öppen.
// Här läses filen, och fyll() sätter in uppgifterna i sidorna och koden när sajten byggs.
//
//   {{epost}}                 en uppgift ur butik.json (se VARDEN)
//   [[v:A|B]]                 A i visningsversionen, B när butiken är öppen ("lanserad": true)
//   [[kross:A|B]]             A om krossgarantin gäller, annars B. Finns också oppet, retur, returfri, brev, shop, stat, eu och google
//
// En annan fil än butik.json: BUTIK=sökväg npm run build (används av tests/lanserad.py)
import { existsSync, readFileSync } from "node:fs";

export const B = JSON.parse(readFileSync(process.env.BUTIK || new URL("../butik.json", import.meta.url), "utf8"));
if (process.env.SITE) B.adress = process.env.SITE;
B.adress = B.adress.replace(/\/?$/, "/");
const F = B.foretag, L = B.loften, open = !!B.lanserad;
// Ett löfte som inte är bestämt (null) visas som exempel i visningsversionen. Exemplen står här
const ex = (v, demo) => v === null && !open ? demo : v;
const kross = ex(L.krossgaranti, true), dagar = ex(L.oppetKopDagar, 60), avgift = ex(L.returavgift, 59), fri = ex(L.returFriFran, 799);

// EU:s färdiga meddelande om reklamationsrätten (genomförandeförordning 2025/1960). Kommissionens egna filer i färg, som inte får ändras:
// docs/assets/eu/reklamation-sv och reklamation-en, som svg eller png. Finns den svenska visas den på produktsidan, i kassan och i villkoren
const euFil = s => ["svg", "png"].map(e => `assets/eu/reklamation-${s}.${e}`).find(f => existsSync(new URL("../docs/" + f, import.meta.url))) || "";
export const EU = { sv: euFil("sv"), en: euFil("en") || euFil("sv") };
const h = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const kr = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " kr", krh = n => kr(n).replace(/ /g, "&nbsp;");
export const FLAGGA = { v: !open, kross: !!kross, oppet: +dagar > 14, retur: avgift !== null && avgift !== undefined, returfri: +fri > 0, brev: !open || !!B.ta_emot_nyhetsbrev, shop: !!B.shopify.domain, stat: !!B.google_tag_manager, ai: /^https:\/\//.test(B.radgivare || ""), eu: !!EU.sv, google: /script\.google\.com/.test(B.ta_emot_anger + B.ta_emot_nyhetsbrev) };
export const GLAS = readFileSync(process.env.GLAS || new URL("../src/glas.js", import.meta.url), "utf8").trimEnd();
export const VARDEN = {
  glas: GLAS.slice(GLAS.indexOf("const P=[")),
  adress: B.adress, namn: h(F.namn), orgnr: h(F.orgnr), moms: h(F.moms), gata: h(F.gata), ort: h(F.ort), epost: h(F.epost), telefon: h(F.telefon), oppettider: h(F.oppettider),
  // I visningsversionen är adressen ett exempel, och då ska inget mejl gå dit
  epostlank: open ? `<a href="mailto:${h(F.epost)}" data-notr>${h(F.epost)}</a>` : `<span data-notr>${h(F.epost)}</span>`,
  telefonlank: open ? `<a href="tel:${F.telefon.replace(/[^\d+]/g, "")}" data-notr>${h(F.telefon)}</a>` : `<span data-notr>${h(F.telefon)}</span>`,
  betal: B.betalsatt.map(h).join(", ").replace(/, ([^,]*)$/, " och $1"), /* Kort visas som de två kort alla känner igen. Ord som Faktura översätts, namn som Swish gör det inte */
  betalbrickor: B.betalsatt.flatMap(x => /^kort$/i.test(x) ? ["Visa", "Mastercard"] : [x]).map(x => `<span${/^(faktura|delbetalning|bank)/i.test(x) ? "" : " data-notr"}>${h(x)}</span>`).join(""),
  levfran: Math.min(...Object.values(B.leveransdagar).flat()), levtill: Math.max(...Object.values(B.leveransdagar).flat()),
  oppetdagar: dagar, returavgift: krh(avgift ?? 0), returfri: krh(fri ?? 0), frittfran: krh(B.frakt.frittFran),
  eu_bild: `<img class="eu-sv" src="${EU.sv}" loading="lazy" alt="EU:s meddelande om reklamationsrätten: minst två år när du köper varor i EU"><img class="eu-en" src="${EU.en}" loading="lazy" alt="EU:s meddelande om reklamationsrätten: minst två år när du köper varor i EU"><a class="eu-sv" href="https://europa.eu/youreurope/citizens/consumers/shopping/guarantees/index_sv.htm" target="_blank" rel="noopener">Läs mer på Ditt Europa</a><a class="eu-en" href="https://europa.eu/youreurope/citizens/consumers/shopping/guarantees/index_en.htm" target="_blank" rel="noopener">Läs mer på Ditt Europa</a>`,
  js_namn: JSON.stringify(F.namn), js_orgnr: JSON.stringify(F.orgnr), js_epost: JSON.stringify(F.epost),
  js_betal: JSON.stringify(B.betalsatt.join(", ").replace(/, ([^,]*)$/, " och $1")),
  js_retur: `{avg:${+avgift || 0},fri:${+fri || 0}}`,
  js_lanserad: String(open), js_kross: String(!!kross), js_oppetdagar: String(+dagar || 0),
  js_frakt: `{skap:${+B.frakt.paketskap},ombud:${+B.frakt.ombud},hem:${+B.frakt.hem},free:${+B.frakt.frittFran}}`,
  js_dagar: "{" + Object.entries(B.leveransdagar).map(([k, v]) => k + ":" + JSON.stringify(v)).join(",") + "}",
  js_tillval: `{grav:${B.tillval.gravyr ?? null},wrap:${B.tillval.inslagning ?? null}}`,
  js_shopify: `{domain:${JSON.stringify(B.shopify.domain)},token:${JSON.stringify(B.shopify.token)},version:${JSON.stringify(B.shopify.version)}}`,
  js_testbutik: `{domain:${JSON.stringify(B.testbutik.domain)},token:${JSON.stringify(B.testbutik.token)}}`,
  js_anger: JSON.stringify(B.ta_emot_anger), js_brev: JSON.stringify(B.ta_emot_nyhetsbrev), js_gtm: JSON.stringify(B.google_tag_manager), js_ai: JSON.stringify(/^https:\/\//.test(B.radgivare || "") ? B.radgivare : ""),
  js_prov: String(!!B.provlada), js_poang: String(!!B.skalpoang),
};

// En fil ur src/js med allt ifyllt, för skripten som läser data ur koden
export const kod = f => fyll(readFileSync(new URL("../src/js/" + f, import.meta.url), "utf8"), f);
export const P = new Function(VARDEN.glas + ";return P")();

export function fyll(t, fil = "") {
  const inre = /\[\[(v|kross|oppet|returfri|retur|brev|shop|stat|ai|eu|google):((?:(?!\[\[|\]\])[^|])*)\|((?:(?!\[\[|\]\])[\s\S])*)\]\]/g;
  for (let i = 0; i < 4 && inre.test(t); i++) { inre.lastIndex = 0; t = t.replace(inre, (m, f, a, b) => FLAGGA[f] ? a : b); }
  t = t.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in VARDEN)) throw new Error(`${fil}: ${m} finns inte i scripts/butik.mjs`); return VARDEN[k]; });
  const kvar = t.match(/\[\[(?:v|kross|oppet|returfri|retur|brev|shop|stat|ai|eu|google):.{0,80}/);
  if (kvar) throw new Error(`${fil}: går inte att läsa ${kvar[0]}`);
  return t;
}

export const EUGOR = "Hämta kommissionens zip-fil med SVG: https://commission.europa.eu/publications/practical-guidelines-and-high-resolution-vector-files-eu-notice-and-label-product-guarantees_en. Lägg de svenska och engelska färgfilerna som docs/assets/eu/reklamation-sv.svg och reklamation-en.svg, utan att ändra dem. Lagen föreslås gälla från 1 maj 2027.";
// Det som måste stämma innan butiken får öppnas. Tom lista = klart. Används av bygget och npm run lansering
export function hinder() {
  const H = [], n = (ok, namn, gor, rader = []) => { if (!ok) H.push({ namn, gor, rader }); }, lista = f => P.filter(f).map(p => p.name);
  let X = lista(p => !p.brand);
  n(!X.length, `Glas utan märke (${X.length})`, "Exempelglasen ska bytas mot riktiga glas med verifierade uppgifter. Se glas/README.md.", X);
  X = lista(p => p.brand && !p.maker);
  n(!X.length, `Glas utan tillverkarens uppgifter (${X.length})`, "Namn, postadress och e-post eller webbadress krävs vid försäljning på nätet (EU:s produktsäkerhetsförordning).", X);
  n(/^\d{6}-\d{4}$/.test(F.orgnr) && F.orgnr !== "559000-0000", "Organisationsnumret är ett exempel", "foretag.orgnr i butik.json, till exempel 556123-4567.");
  n(/^SE\d{12}$/.test(F.moms) && F.moms !== "SE559000000001", "Momsnumret är ett exempel", "foretag.moms i butik.json. SE, organisationsnumret utan streck och 01.");
  n(F.gata && !/exempel/i.test(F.gata) && /^\d{3} ?\d{2} \S/.test(F.ort), "Adressen är ett exempel", "foretag.gata och foretag.ort i butik.json.");
  n(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(F.epost) && (F.epost !== "hej@skalochco.se" || B.adress.includes("skalochco.se")), "E-postadressen är ett exempel", "foretag.epost i butik.json. Adressen måste vara er, och någon ska läsa den.");
  n(F.telefon && !/000 00 00/.test(F.telefon), "Telefonnumret är ett exempel", "foretag.telefon i butik.json.");
  n(!/github\.io/.test(B.adress), "Egen domän saknas", "adress i butik.json. Lägg också till domänen i Firebase (Authentication, Settings, Authorized domains).");
  n(B.webbhotell && !/github/i.test(B.webbhotell), "Sajten ligger på GitHub Pages", "GitHub tillåter inte att Pages används för att driva en butik. Flytta sajten (webbhotell/README.md) och skriv värden som webbhotell i butik.json, till exempel Cloudflare Pages.");
  n(B.shopify.domain, "Shopify är inte påslaget", "shopify.domain i butik.json, se shopify/README.md. Ingen nyckel behövs när butiken är öppen.");
  const [y, m] = B.shopify.version.split("-").map(Number), nu = new Date();
  n((nu.getFullYear() - y) * 12 + nu.getMonth() + 1 - m < 12, `Shopifys version ${B.shopify.version} är för gammal`, "shopify.version i butik.json. Byt till den senaste. Varje version stöds i minst ett år.");
  n(L.krossgaranti !== null, "Krossgarantin är inte bestämd", "loften.krossgaranti i butik.json: true eller false. Bara true om leverantörsavtalen täcker det.");
  n(L.oppetKopDagar !== null, "Öppet köp är inte bestämt", "loften.oppetKopDagar i butik.json: antal dagar, eller 0 för bara lagens 14 dagars ångerrätt.");
  n(L.returavgift !== null, "Returen är inte bestämd", "loften.returavgift i butik.json: vad kunden betalar för returen i kronor, 0 för fri retur. returFriFran är summan som ger fri retur, 0 för aldrig.");
  n(/^https:\/\//.test(B.ta_emot_anger), "Ångerfunktionen når er inte", "ta_emot_anger i butik.json. En färdig mottagare och hur du slår på den finns i mottagare/README.md. Krävs enligt distansavtalslagen.");
  n(EU.sv || nu < new Date("2027-05-01"), "EU:s meddelande om reklamationsrätten saknas", EUGOR);
  return H;
}
