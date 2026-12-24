// Kontroll inför lansering: npm run lansering
// Listar allt som fortfarande är exempel eller inte påslaget, med fil och rad.
// Ändrar ingenting. Avslutar med fel så länge något måste göras.
import { readFileSync, readdirSync } from "node:fs";

const read = f => readFileSync(f, "utf8");
const JS = readdirSync("src/js").filter(f => f.endsWith(".js")).sort().map(f => "src/js/" + f);
const PAGES = [...JS, "docs/index.html", "scripts/pages.mjs"];
const src = Object.fromEntries(PAGES.map(f => [f, read(f)]));
const core = src["src/js/01-core.js"], legal = src["src/js/045-legal.js"];

// Rader som matchar, utan kommentarer. Texten runt träffen gör att man hittar den i långa rader
const find = re => PAGES.flatMap(f => src[f].split("\n").flatMap((l, i) => {
  if (/^\s*(\/\/|\/\*|\*|<!--)/.test(l)) return [];
  return [...l.matchAll(re)].map(m => ({ at: `${f}:${i + 1}`, t: l.slice(Math.max(0, m.index - 30), m.index + 70).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() }));
}));

const must = [], later = [];
const need = (ok, name, how, hits = []) => { if (!ok) must.push({ name, how, hits }); };
const nice = (ok, name, how, hits = []) => { if (!ok) later.push({ name, how, hits }); };

const shop = core.match(/const SHOPIFY=\{domain:"([^"]*)",token:"([^"]*)",version:"(\d{4})-(\d\d)"/);
need(shop && shop[1], "Shopify är inte påslaget", "Fyll i SHOPIFY i src/js/01-core.js, se shopify/README.md.");
if (shop) {
  const age = (new Date().getFullYear() - +shop[3]) * 12 + new Date().getMonth() + 1 - +shop[4];
  need(age < 12, `Shopifys version ${shop[3]}-${shop[4]} är för gammal`, "Byt till den senaste stabila versionen. Varje version stöds i minst ett år.");
}
let h = find(/Exempelgatan|559000-0000|SE559000000001|08 000 00 00/g);
need(!h.length, "Företagsuppgifterna är exempel", "Byt namn, organisationsnummer, adress, telefon och momsnummer.", h);
h = find(/[Vv]isningsversion|\(visning\)|· visning/g);
need(!h.length, "Texter säger att sajten är en visningsversion", "Skriv om eller ta bort dem. Löften ska följa leverantörsavtalen.", h);
need(/ANGER_URL\s*=\s*"https/.test(legal), "Ångerfunktionen når er inte", "Den visar ett kvitto men skickar inget. Fyll i ANGER_URL i src/js/045-legal.js med en tjänst som sparar ångern och mejlar kunden ett kvitto. Krävs enligt distansavtalslagen.");
h = core.split("\n").flatMap((l, i) => /^\s*\{id:"/.test(l) && !/brand:"/.test(l) ? [{ at: `src/js/01-core.js:${i + 1}`, t: (l.match(/name:"([^"]+)"/) || [])[1] || l.slice(0, 60) }] : []);
need(!h.length, "Glas utan märke", "Exempelglasen saknar märke. Riktiga glas ska ha brand och verifierade uppgifter.", h);
need(!/github\.io/.test(src["docs/index.html"].match(/<link rel="canonical"[^>]*>/)?.[0] || ""), "Egen domän saknas", 'Bygg med SITE="https://er-doman.se/" npm run build och lägg till domänen i Firebase.');

need(false, "Betalsätten i Shopifys kassa behöver kontrolleras", "Kort eller Swish ska ligga först. Ett sätt att betala på kredit, som Klarna betala senare, får inte ligga först eller vara förvalt (7 a kap. betaltjänstlagen).");
nice(!/const GTM_ID=""/.test(legal), "Statistik är inte kopplad", "Fyll i GTM_ID i src/js/045-legal.js och uppdatera cookietexten i villkoren.");
nice(/const TRIAL_ON=true/.test(core), "Provlådan är pausad", "Slå på TRIAL_ON bara om en leverantör går med på prov och returer.");
nice(/const POINTS_ON=true/.test(core), "Skålpoängen är gömda", "Slå på POINTS_ON när det finns regler för vad poängen är värda.");

const show = (L, head) => {
  if (!L.length) return;
  console.log(`\n${head}\n`);
  L.forEach((x, i) => {
    console.log(`${i + 1}. ${x.name}${x.hits.length ? ` (${x.hits.length} ställen)` : ""}\n   ${x.how}`);
    (process.argv.includes("--alla") ? x.hits : x.hits.slice(0, 4)).forEach(y => console.log(`   - ${y.at}  ${y.t}`));
    if (x.hits.length > 4 && !process.argv.includes("--alla")) console.log(`   - och ${x.hits.length - 4} till, visa alla med: npm run lansering -- --alla`);
  });
};
show(must, "MÅSTE GÖRAS FÖRE LANSERING");
show(later, "KAN VÄNTA");
console.log(must.length ? `\n${must.length} saker kvar före lansering.` : "\nInget exempel kvar i koden. Glöm inte juristen och testet på en riktig iPhone.");
process.exit(must.length ? 1 : 0);
