// Kontroll inför lansering: npm run lansering
// Säger allt som är kvar innan "lanserad" i butik.json får sättas till true. Ändrar ingenting.
// Avslutar med fel så länge något måste göras. Bygget stannar av samma skäl om butiken öppnas för tidigt.
import { existsSync } from "node:fs";
import { B, EU, EUGOR, FLAGGA, P, hinder } from "./butik.mjs";

const must = hinder(), later = [], n = (ok, namn, gor, rader = []) => { if (!ok) must.push({ namn, gor, rader }); }, sen = (ok, namn, gor, rader = []) => { if (!ok) later.push({ namn, gor, rader }); };
const lista = f => P.filter(f).map(p => p.name);

n(B.lanserad, "Det här kan ingen kontroll se", 'Gör dem för hand och sätt sedan "lanserad": true i butik.json.', [
  "En jurist har läst villkoren, integriteten och sidorna om drinkar.",
  "Shopifys kassa: kort eller Swish ligger först. Betala senare får inte ligga först eller vara förvalt (7 a kap. betaltjänstlagen). Frakten är samma som i butik.json.",
  "Shopifys lager: vet ni hur många glas leverantören har? Slå på Spåra lager (Track quantity) och fyll i antalet. Annars säljs ett glas som är slut.",
  "Firebase: Google och Email/Password är påslagna, er domän är tillagd och reglerna i firebase/database.rules.json är inklistrade.",
  "Ett riktigt köp, en ånger och Se hemma är provade på en iPhone och en Android.",
  "Förpackningar: fråga leverantören vem som är producent enligt EU:s förpackningsförordning. Är det ni (till exempel när ni själva tar in förpackade glas från ett annat land, eller packar om dem) ska ni ansluta er till en godkänd producentansvarsorganisation och anmäla er till Naturvårdsverket före första försäljningen. Det gäller oavsett mängd.",
  "Glas är material i kontakt med livsmedel. Köper ni av företag i Sverige eller EU behövs ingen anmälan, men be leverantören om intyg för varje glas. Tar ni själva in glas från ett land utanför EU (också Norge, Schweiz och Storbritannien) ska ni anmäla er till kommunen innan ni börjar.",
]);
let L = lista(p => !existsSync(new URL(`../docs/assets/dela/${p.id}.jpg`, import.meta.url)));
sen(!L.length, `Glas utan delningsbild (${L.length})`, "Kör npm run dela.", L);
sen(EU.sv || new Date() >= new Date("2027-05-01"), "EU:s meddelande om reklamationsrätten saknas", EUGOR);
sen(B.ta_emot_nyhetsbrev, "Nyhetsbrevet tar inte emot anmälningar", "ta_emot_nyhetsbrev i butik.json, se mottagare/README.md. Tomt betyder att rutan inte visas när butiken är öppen.");
sen(B.google_tag_manager, "Statistik är inte kopplad", "google_tag_manager i butik.json. Då visas samtyckesrutan, och cookietexten ändras av sig själv.");
sen(FLAGGA.ai, "Glassommelieren svarar med regler, inte med AI", "radgivare i butik.json, se radgivare/README.md. Chatten fungerar utan, men förstår färre sätt att fråga.");
sen(B.provlada, "Provlådan är pausad", "provlada i butik.json. Bara om en leverantör går med på prov och returer.");
sen(B.skalpoang, "Skålpoängen är gömda", "skalpoang i butik.json. Bara när det finns regler för vad poängen är värda.");

// Svarar mottagaren? Bara en fråga, ingenting sparas och inget mejl skickas
for (const u of new Set([B.ta_emot_anger, B.ta_emot_nyhetsbrev].filter(u => /^https?:/.test(u)))) {
  let j = null; try { j = await (await fetch(u, { method: "POST", headers: { "Content-Type": "text/plain" }, body: '{"typ":"prov"}', signal: AbortSignal.timeout(20000) })).json(); } catch (e) { }
  n(j && j.ok === true, "Mottagaren svarar inte", u + " svarade inte som väntat. Kontrollera att den är implementerad som webbapp för alla, se mottagare/README.md.");
  if (j && j.ok) { n(!j.butik || j.butik === B.foretag.namn, "Mottagaren har ett annat företagsnamn", `Den skickar mejl som ${j.butik}. Klistra in mottagare/Kod.gs igen och välj Ny version.`); console.log(`Mottagaren svarar${j.mejlKvar !== undefined ? `, ${j.mejlKvar} mejl kvar i dag` : ""}.`); }
}

// Är rådgivaren klar? Bara en fråga, den kostar ingenting
if (FLAGGA.ai) {
  let j = null; try { j = await (await fetch(B.radgivare, { signal: AbortSignal.timeout(20000) })).json(); } catch (e) { }
  const sajt = new URL(B.adress).origin;
  n(j && j.ok === true && j.sajt === sajt, "Rådgivaren är inte klar", !j || !("nyckel" in j) ? B.radgivare + " svarar inte som väntat, se radgivare/README.md." : !j.nyckel ? "ANTHROPIC_API_KEY saknas hos Cloudflare." : !j.modell ? "MODELL saknas hos Cloudflare." : j.sajt !== sajt ? `SAJT hos Cloudflare är ${j.sajt || "tom"} men ska vara ${B.adress}.` : `Den kan inte läsa ${B.adress}assets/radgivare.json. Är sajten publicerad?`);
  if (j && j.ok) console.log(`Rådgivaren svarar och känner till ${j.glas} glas.`);
}

// Ligger sajten på den nya adressen, och skickar värden säkerhetsreglerna? Bara en fråga
if (!/github\.io/.test(B.adress)) {
  let r = null; try { r = await fetch(B.adress, { signal: AbortSignal.timeout(15000) }); } catch (e) { }
  if (!r || !r.ok) console.log(`${B.adress} svarar inte än. Se webbhotell/README.md.`);
  else n(r.headers.get("content-security-policy"), "Säkerhetsreglerna saknas på adressen", `${B.adress} svarar, men värden läser inte ${/cloudflare|netlify/i.test(B.webbhotell || "") ? "docs/_headers" : "docs/.htaccess"}. Kom filen med? Se webbhotell/README.md.`);
}

const alla = process.argv.includes("--alla"), visa = (X, rubrik) => {
  if (!X.length) return;
  console.log(`\n${rubrik}\n`);
  X.forEach((x, i) => {
    console.log(`${i + 1}. ${x.namn}\n   ${x.gor}`);
    const r = x.rader || [];
    (alla ? r : r.slice(0, 4)).forEach(y => console.log("   - " + y));
    if (r.length > 4 && !alla) console.log(`   - och ${r.length - 4} till, visa alla med: npm run lansering -- --alla`);
  });
};
visa(must, "MÅSTE GÖRAS FÖRE LANSERING");
visa(later, "KAN VÄNTA");
console.log(must.length ? `\n${must.length} saker kvar före lansering. Ordningen att göra dem i står i LANSERING.md.` : "\nButiken är öppen och inget exempel är kvar.");
process.exit(must.length ? 1 : 0);
