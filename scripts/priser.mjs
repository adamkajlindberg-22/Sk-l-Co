// Hämtar pris, jämförpris och lager från Shopify till src/glas.js, så att sidorna som Google och delade länkar läser har samma pris som kassan.
//   npm run priser              hämtar, skriver och säger vad som ändrades. Kör npm run build och publicera sedan
//   npm run priser -- --prova   säger bara vad som skiljer
//   npm run priser -- --test    läser testbutiken i butik.json i stället (skriver aldrig)
// Besökaren ser alltid Shopifys pris, även om det här inte har körts: sajten hämtar det när sidan öppnas (049-shopify.js).
import { readFileSync, writeFileSync } from "node:fs";
import { B, P } from "./butik.mjs";

const TEST = process.argv.includes("--test"), PROVA = TEST || process.argv.includes("--prova"), S = TEST ? { version: B.shopify.version, ...B.testbutik } : B.shopify;
const ut = process.env.GLAS || new URL("../src/glas.js", import.meta.url), bas = process.env.SHOP_BAS || `https://${S.domain}`;
const stopp = t => { console.error(t); process.exit(1); };
if (!S.domain) stopp("Shopify är inte ifyllt i butik.json. Priserna i src/glas.js gäller så länge.");

const shop = {}; let after = null;
try {
  do {
    const r = await fetch(`${bas}/api/${S.version}/graphql.json`, { method: "POST", signal: AbortSignal.timeout(20000),
      headers: { "Content-Type": "application/json", ...(S.token ? { "X-Shopify-Storefront-Access-Token": S.token } : {}) },
      body: JSON.stringify({ query: "query($after:String){products(first:100,after:$after){pageInfo{hasNextPage endCursor}nodes{handle title availableForSale variants(first:1){nodes{availableForSale price{amount currencyCode}compareAtPrice{amount}}}}}}", variables: { after } }) });
    if (!r.ok) throw new Error("Shopify svarade " + r.status);
    const j = await r.json(); if (j.errors?.length) throw new Error(j.errors.map(e => e.message).join("; "));
    for (const n of j.data.products.nodes) { const v = n.variants.nodes[0]; if (v) shop[n.handle] = { namn: n.title, valuta: v.price.currencyCode, ore: +v.price.amount % 1 !== 0, pris: Math.round(+v.price.amount), was: v.compareAtPrice && +v.compareAtPrice.amount > +v.price.amount ? Math.round(+v.compareAtPrice.amount) : undefined, avail: !!(n.availableForSale && v.availableForSale) }; }
    after = j.data.products.pageInfo.hasNextPage ? j.data.products.pageInfo.endCursor : null;
  } while (after);
} catch (e) { stopp(`Priserna gick inte att hämta: ${e.message}. Ingenting är ändrat.`); }
if (!Object.keys(shop).length) stopp("Shopify visar inga produkter. Är glasen aktiva och publicerade till kanalen Webbshop (Online Store), och är butikens lösenord borta? Ingenting är ändrat.");

const kr = n => n === undefined ? "inget" : n + " kr", andrat = [], obs = [], rader = readFileSync(ut, "utf8").split("\n");
for (const p of P) {
  const s = shop[p.id];
  if (s && s.valuta !== "SEK") { obs.push(`${p.name} har priset i ${s.valuta} och hoppas över.`); continue; }
  if (!s) obs.push(`${p.name} (${p.id}) finns inte i Shopify och går inte att köpa. Publicera det eller ta bort det ur sortimentet.`);
  if (s && s.ore) obs.push(`${p.name} har ett pris med ören i Shopify. Sajten visar hela kronor, så summan kan skilja i kassan. Sätt ett jämnt pris.`);
  const ny = s ? { price: s.pris, was: s.was, avail: s.avail } : { price: p.price, was: p.was, avail: false }, L = [];
  if (ny.price !== p.price) L.push(`${kr(p.price)} blir ${kr(ny.price)}`);
  if (ny.was !== p.was) L.push(`tidigare pris: ${kr(p.was)} blir ${kr(ny.was)}`);
  if (ny.avail !== (p.avail !== false)) L.push(ny.avail ? "finns i lager igen" : "är slut");
  if (!L.length) continue;
  andrat.push(`${p.name}: ${L.join(", ")}`);
  if (ny.was && ny.was !== p.was) obs.push(`${p.name}: det tidigare priset ${kr(ny.was)} måste vara det lägsta under de 30 dagarna före sänkningen.`);
  const i = rader.findIndex(r => new RegExp(`^\\s*\\{"?id"?:"${p.id}"`).test(r)), m = i < 0 ? null : rader[i].match(/([,{]"?price"?:)\d+(?:\.\d+)?/);
  if (!m) stopp(`Hittar inte priset för ${p.id} i src/glas.js. Ett glas per rad, som npm run glas skriver dem.`);
  rader[i] = rader[i].replace(/,"?(?:was|avail)"?:(?:\d+(?:\.\d+)?|true|false)/g, "").replace(m[0], () => m[1] + ny.price + (ny.was ? ",was:" + ny.was : "") + (ny.avail ? "" : ",avail:false"));
}
for (const [h, k, n] of [["gravyr", "gravyr", "Gravyr"], ["presentinslagning", "inslagning", "Presentinslagning"]]) {
  if (B.tillval[k] !== null && B.tillval[k] !== undefined && !shop[h]) obs.push(`${n} finns inte i Shopify och erbjuds inte. Lägg in produkten ${h}, eller sätt ${k} till null i butik.json.`);
  else if (shop[h] && shop[h].pris !== B.tillval[k]) obs.push(`${n} kostar ${kr(shop[h].pris)} i Shopify men ${kr(B.tillval[k] ?? undefined)} i butik.json. Ändra tillval i butik.json.`);
}
const okand = Object.keys(shop).filter(h => !P.some(p => p.id === h) && !["gravyr", "presentinslagning", "provlada"].includes(h));
if (okand.length) obs.push(`Finns i Shopify men inte på sajten: ${okand.map(h => shop[h].namn).join(", ")}. Produktens handle ska vara samma som glasets id.`);

if (!andrat.length) console.log("Priser och lager är redan samma som i Shopify.");
else console.log((PROVA ? "SKILJER\n" : "ÄNDRAT I src/glas.js\n") + andrat.map(x => "- " + x).join("\n"));
if (obs.length) console.log("\nATT TÄNKA PÅ\n" + obs.map(x => "- " + x).join("\n"));
if (andrat.length && !PROVA) { writeFileSync(ut, rader.join("\n")); console.log("\nKör nu npm run build och publicera."); }
