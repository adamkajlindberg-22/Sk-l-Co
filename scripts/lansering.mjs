// Kontroll inför lansering: npm run lansering
// Säger allt som är kvar innan "lanserad" i butik.json får sättas till true. Ändrar ingenting.
// Avslutar med fel så länge något måste göras. Bygget stannar av samma skäl om butiken öppnas för tidigt.
import { existsSync } from "node:fs";
import { B, EU, EUGOR, P, hinder } from "./butik.mjs";

const must = hinder(), later = [], n = (ok, namn, gor, rader = []) => { if (!ok) must.push({ namn, gor, rader }); }, sen = (ok, namn, gor, rader = []) => { if (!ok) later.push({ namn, gor, rader }); };
const lista = f => P.filter(f).map(p => p.name);

let L = lista(p => !p.brand);
n(!L.length, `Glas utan märke (${L.length})`, "Exempelglasen ska bytas mot riktiga glas med verifierade uppgifter. Se glas/README.md.", L);
L = lista(p => p.brand && !p.maker);
n(!L.length, `Glas utan tillverkarens uppgifter (${L.length})`, "Namn, postadress och e-post eller webbadress krävs vid försäljning på nätet (EU:s produktsäkerhetsförordning).", L);
n(B.lanserad, "Fyra saker som ingen kontroll kan se", 'Gör dem för hand och sätt sedan "lanserad": true i butik.json.', [
  "En jurist har läst villkoren, integriteten och sidorna om drinkar.",
  "Shopifys kassa: kort eller Swish ligger först. Betala senare får inte ligga först eller vara förvalt (7 a kap. betaltjänstlagen). Frakten är samma som i butik.json.",
  "Firebase: Google och Email/Password är påslagna, er domän är tillagd och reglerna i firebase/database.rules.json är inklistrade.",
  "Ett riktigt köp, en ånger och Se hemma är provade på en iPhone och en Android.",
]);
L = lista(p => !existsSync(new URL(`../docs/assets/dela/${p.id}.jpg`, import.meta.url)));
sen(!L.length, `Glas utan delningsbild (${L.length})`, "Kör npm run dela.", L);
sen(EU.sv || new Date() >= new Date("2027-05-01"), "EU:s meddelande om reklamationsrätten saknas", EUGOR);
sen(B.ta_emot_nyhetsbrev, "Nyhetsbrevet tar inte emot anmälningar", "ta_emot_nyhetsbrev i butik.json, se mottagare/README.md. Tomt betyder att rutan inte visas när butiken är öppen.");
sen(B.google_tag_manager, "Statistik är inte kopplad", "google_tag_manager i butik.json. Då visas samtyckesrutan, och cookietexten ändras av sig själv.");
sen(B.provlada, "Provlådan är pausad", "provlada i butik.json. Bara om en leverantör går med på prov och returer.");
sen(B.skalpoang, "Skålpoängen är gömda", "skalpoang i butik.json. Bara när det finns regler för vad poängen är värda.");

// Svarar mottagaren? Bara en fråga, ingenting sparas och inget mejl skickas
for (const u of new Set([B.ta_emot_anger, B.ta_emot_nyhetsbrev].filter(u => /^https?:/.test(u)))) {
  let j = null; try { j = await (await fetch(u, { method: "POST", headers: { "Content-Type": "text/plain" }, body: '{"typ":"prov"}', signal: AbortSignal.timeout(20000) })).json(); } catch (e) { }
  n(j && j.ok === true, "Mottagaren svarar inte", u + " svarade inte som väntat. Kontrollera att den är implementerad som webbapp för alla, se mottagare/README.md.");
  if (j && j.ok) { n(!j.butik || j.butik === B.foretag.namn, "Mottagaren har ett annat företagsnamn", `Den skickar mejl som ${j.butik}. Klistra in mottagare/Kod.gs igen och välj Ny version.`); console.log(`Mottagaren svarar${j.mejlKvar !== undefined ? `, ${j.mejlKvar} mejl kvar i dag` : ""}.`); }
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
console.log(must.length ? `\n${must.length} saker kvar före lansering.` : "\nButiken är öppen och inget exempel är kvar.");
process.exit(must.length ? 1 : 0);
