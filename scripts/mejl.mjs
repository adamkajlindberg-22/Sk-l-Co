// Bygger mejlen i shopify/mejl/: Liquid-mallar för Shopifys aviseringar,
// HTML för utskick (Klaviyo) och förhandsvisningar med exempeldata.
// Kör: node scripts/mejl.mjs   (SITE=https://... byter domän för länkar och bilder)
import { B, fyll } from "./butik.mjs";
import fs from "node:fs";
import path from "node:path";

const SITE = B.adress;
const OUT = "shopify/mejl";
const PREV = OUT + "/forhandsvisning";
fs.mkdirSync(PREV, { recursive: true });

// Färger och typsnitt från sajtens ljusa läge
const C = { bg: "#efe8dd", card: "#fbf8f2", ink: "#22201d", mute: "#6a625a", gold: "#765c2f", line: "#e2d8c8", vin: "#7c1e2c", dark: "#141110", soft: "#f4eee5" };
const SERIF = "Fraunces,Georgia,'Times New Roman',serif";
const SANS = "'Hanken Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif";

// Läge: "liquid" (Shopify), "klaviyo" (utskick) eller "preview" (exempel)
let MODE = "preview";
const v = (tag, sample) => (MODE === "preview" ? sample : tag);
const asset = f => (MODE === "preview" ? "../../../docs/assets/" + f : SITE + "assets/" + f);
const link = p => SITE + p;

/* ---------- Byggstenar ---------- */
const eyebrow = t => `<p style="margin:0 0 14px;font-family:${SANS};font-size:11px;line-height:1.4;letter-spacing:.24em;text-transform:uppercase;color:${C.gold}">${t}</p>`;
const h1 = t => `<h1 class="h1" style="margin:0 0 18px;font-family:${SERIF};font-size:36px;line-height:1.12;font-weight:400;letter-spacing:-.01em;color:${C.ink}">${t}</h1>`;
const h2 = t => `<h2 style="margin:0 0 10px;font-family:${SERIF};font-size:24px;line-height:1.2;font-weight:400;color:${C.ink}">${t}</h2>`;
const p = (t, s = "") => `<p style="margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:1.65;color:${C.ink};${s}">${t}</p>`;
const small = (t, s = "") => `<p style="margin:0 0 12px;font-family:${SANS};font-size:13px;line-height:1.6;color:${C.mute};${s}">${t}</p>`;
const a = (t, href) => `<a href="${href}" style="color:${C.gold};text-decoration:underline;text-underline-offset:3px">${t}</a>`;
const rule = (m = "32px 0") => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:${m}"><tr><td style="border-top:1px solid ${C.line};font-size:0;line-height:0">&nbsp;</td></tr></table>`;
const space = h => `<div style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</div>`;

// Knapp som fungerar i alla mejlprogram. Vinrött betyder köp, mörkt för allt annat.
function button(label, href, kind = "dark") {
  const bg = kind === "vin" ? C.vin : C.ink;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 4px"><tr><td style="border-radius:999px;background:${bg}">
<a href="${href}" style="display:inline-block;padding:15px 32px;font-family:${SANS};font-size:15px;font-weight:600;letter-spacing:.02em;color:#fbf8f2;text-decoration:none;border-radius:999px">${label}</a>
</td></tr></table>`;
}

// En rad med glas: bild, namn, uppgift och pris
function item(img, title, meta, price) {
  return `<tr>
<td width="76" valign="top" style="padding:14px 16px 14px 0"><img src="${img}" width="72" height="90" alt="" style="display:block;width:72px;height:90px;object-fit:cover;border-radius:4px;background:${C.soft}"></td>
<td valign="middle" style="padding:14px 0;font-family:${SANS}"><div style="font-family:${SERIF};font-size:18px;line-height:1.25;color:${C.ink}">${title}</div><div style="margin-top:4px;font-size:13px;line-height:1.5;color:${C.mute}">${meta}</div></td>
<td valign="middle" align="right" style="padding:14px 0 14px 12px;font-family:${SANS};font-size:15px;color:${C.ink};white-space:nowrap">${price}</td>
</tr>`;
}
const items = rows => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.line};border-bottom:1px solid ${C.line}">${rows}</table>`;

function sumRow(label, value, strong = false) {
  const st = strong ? `font-family:${SERIF};font-size:22px;color:${C.ink};padding-top:14px` : `font-family:${SANS};font-size:15px;color:${C.mute};padding-top:8px`;
  return `<tr><td style="${st}">${label}</td><td align="right" style="${st}">${value}</td></tr>`;
}
const sums = rows => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px">${rows}</table>`;

// Ruta med tunn kant, för ångerrätt, spårning och tips
const box = inner => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0 0"><tr><td style="padding:22px 24px;border:1px solid ${C.line};border-radius:6px;background:${C.soft}">${inner}</td></tr></table>`;
const boxTitle = t => `<p style="margin:0 0 8px;font-family:${SERIF};font-size:19px;line-height:1.3;color:${C.ink}">${t}</p>`;

// En stor bild överst i kortet
const hero = (src, alt, w = 600, h = 0) => `<tr><td style="padding:0;font-size:0;line-height:0"><img src="${src}" width="${w}" ${h ? `height="${h}"` : ""} alt="${alt}" class="fluid" style="display:block;width:100%;max-width:${w}px;height:auto;border:0"></td></tr>`;

// Glas i två kolumner (staplas på mobil)
const twoCol = (l, r) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td class="col" width="50%" valign="top" style="padding:0 10px 0 0">${l}</td>
<td class="col" width="50%" valign="top" style="padding:0 0 0 10px">${r}</td></tr></table>`;
const glassCard = (img, label, name, text) => `<img src="${img}" width="250" alt="${name}" class="fluid" style="display:block;width:100%;max-width:250px;height:auto;border-radius:4px;margin:0 0 12px">
${eyebrow(label)}<p style="margin:-6px 0 6px;font-family:${SERIF};font-size:20px;line-height:1.25;color:${C.ink}">${name}</p>${small(text)}`;

/* ---------- Ramen runt varje mejl ---------- */
function layout({ title, pre, body, top = "", foot, en = false }) {
  const nav = (en ? [["Shop", "handla/"], ["Find your glass", "hitta/"], ["My Glass Cabinet", "glasskap/"], ["Journal", "journal/"]] : [["Handla", "handla/"], ["Hitta ditt glas", "hitta/"], ["Mitt glasskåp", "glasskap/"], ["Journalen", "journal/"]])
    .map(([t, h]) => `<a href="${link(h)}" style="color:${C.ink};text-decoration:none">${t}</a>`).join(`<span style="color:#b3a794">&nbsp;&nbsp;·&nbsp;&nbsp;</span>`);
  return `<!DOCTYPE html>
<html lang="${en ? "en" : "sv"}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${title}</title>
<style>
@font-face{font-family:Fraunces;font-style:normal;font-weight:400;src:url(${asset("fonts/fraunces-latin-0e9bf5.woff2")}) format("woff2")}
@font-face{font-family:'Hanken Grotesk';font-style:normal;font-weight:400 600;src:url(${asset("fonts/hanken-grotesk-latin-605034.woff2")}) format("woff2")}
body{margin:0;padding:0;background:${C.bg};-webkit-text-size-adjust:100%}
a{color:${C.gold}}
img{border:0;-ms-interpolation-mode:bicubic}
@media (max-width:620px){
 .wrap{width:100%!important}
 .pad{padding:36px 24px!important}
 .h1{font-size:30px!important}
 .col{display:block!important;width:100%!important;padding:0 0 24px!important}
 .fluid{max-width:100%!important}
}
</style>
</head>
<body style="margin:0;padding:0;background:${C.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.bg}">${pre}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}">
<tr><td align="center" style="padding:40px 12px 48px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px">
<tr><td align="center" style="padding:0 0 30px"><a href="${SITE}" style="text-decoration:none"><img src="${asset("mejl/logo.png")}" width="240" height="43" alt="SKÅL &amp; CO" style="display:block;width:240px;height:auto"></a></td></tr>
<tr><td style="background:${C.card};border-radius:8px;overflow:hidden">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${top}
<tr><td class="pad" style="padding:48px 52px 52px">
${body}
</td></tr>
</table>
</td></tr>
<tr><td align="center" style="padding:32px 24px 0;font-family:${SANS};font-size:13px;line-height:1.9;color:${C.mute}">
<img src="${asset("mejl/mark.png")}" width="28" height="31" alt="" style="display:block;margin:0 auto 16px;width:28px;height:auto;opacity:.85">
${nav}
<div style="height:14px"></div>
${foot}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>
`;
}

// Sidfot för mejl om köpet (Shopify)
const footShop = () => `<div>Frågor? Svara på det här mejlet eller skriv till ${v("{{ shop.email }}", "hej@skalochco.se")}.</div>
<div>${v("{{ shop.name }}{% if shop.address.address1 != blank %} · {{ shop.address.address1 }}, {{ shop.address.zip }} {{ shop.address.city }}{% endif %}", "SKÅL &amp; CO AB · Exempelgatan 1, 111 11 Stockholm")}</div>
<div>${a("Villkor", link("villkor/"))}&nbsp;&nbsp;·&nbsp;&nbsp;${a("Integritet", link("villkor/"))}</div>`;

// Sidfot för utskick. Avregistrering krävs i varje mejl.
const footNews = why => `<div>${why}</div>
<div>${a("Avsluta prenumerationen", v("{% unsubscribe_url %}", "#"))}&nbsp;&nbsp;·&nbsp;&nbsp;${a("Välj vad du får", v("{% manage_preferences_url %}", "#"))}</div>
<div>${v("{{ organization.name }} · {{ organization.full_address }}", "SKÅL &amp; CO AB · Exempelgatan 1, 111 11 Stockholm")}</div>`;

// Hälsning med förnamn om det finns
const hejShop = () => v("{% if customer.first_name != blank %}Hej {{ customer.first_name }},{% else %}Hej,{% endif %}", "Hej Maja,");
const hejNews = () => v("Hej{% if first_name %} {{ first_name }}{% endif %},", "Hej Maja,");

/* ---------- Exempeldata för förhandsvisningen ---------- */
const S1 = [
  { img: "p-bourgogne-640.webp", t: "Kupa Bourgogne", m: "2-pack · Antal 2", pr: "1 398 kr" },
  { img: "p-flojt-640.webp", t: "Pärla Champagneflöjt", m: "2-pack · Antal 1", pr: "499 kr" },
];
const sampleItems = list => list.map(x => item(asset(x.img), x.t, x.m, x.pr)).join("");

/* ---------- Mejl som Shopify skickar ---------- */
const T = {};

// Efter ett köp på nätet ska kunden få villkoren i en form som går att spara, inte bara som länk (distansavtalslagen 2 kap. 4 §). Returpriset kommer ur butik.json
const koptext = () => boxTitle("Det här gäller för köpet") + [
  "<b>Skicka tillbaka.</b> Skicka glasen inom 14 dagar efter att du ångrat dig. [[returfri:Returen kostar 0 kr när ordern var över {{returfri}}, annars {{returavgift}}.|Returen kostar {{returavgift}}.]] Vi betalar tillbaka inom 14 dagar från att vi fick veta det, men får vänta tills glasen har kommit tillbaka. Ångrar du hela köpet får du också tillbaka frakten, räknad som vårt billigaste leveranssätt. Har glasen använts mer än vad som behövs för att pröva dem kan vi göra ett avdrag. Glas med gravyr omfattas normalt inte av ångerrätten.",
  "<b>Om något är fel.</b> Du har rätt att reklamera i tre år från att du fick glasen. Svara på det här mejlet, gärna med en bild. Blir vi inte överens kan du vända dig till Allmänna reklamationsnämnden, www.arn.se.",
  "<b>Ångerblankett.</b> Vill du hellre skriva själv, svara på det här mejlet med: Jag meddelar härmed att jag frånträder mitt avtal om köp av följande varor. Skriv varorna, dagen du beställde eller fick dem, ordernummer, namn och adress.",
  "<b>Säljare.</b> {{namn}}, organisationsnummer {{orgnr}}, {{gata}}, {{ort}}. {{epost}}, {{telefon}}.",
].map((t, i, L) => small(fyll(t, "scripts/mejl.mjs"), `color:${C.ink}` + (i === L.length - 1 ? ";margin:0" : ""))).join("");

// subtotal_price är efter rabatten på hela ordern. Räknas som i Shopifys egen mall, så att raderna går ihop. En rabatt på frakten dras från frakten
const RABATT = "{% assign orderrabatt = 0 %}{% assign frakten = shipping_price %}{% for r in discount_applications %}{% if r.target_type == 'shipping_line' %}{% assign frakten = frakten | minus: r.total_allocated_amount %}{% elsif r.target_selection == 'all' %}{% assign orderrabatt = orderrabatt | plus: r.total_allocated_amount %}{% endif %}{% endfor %}";

T["orderbekraftelse"] = {
  kind: "shopify", name: "Orderbekräftelse", shopify: "Orderbekräftelse",
  subject: "Tack för din beställning {{ order_name }}",
  pre: "Dina glas är beställda. Här är kvittot.",
  body: () => `
${eyebrow(v("Order {{ order_name }}", "Order #1042"))}
${h1("Tack. Dina glas är beställda.")}
${p(hejShop())}
${p("Vi har tagit emot din beställning. Glasen skickas direkt från glasbruken, och du får ett mejl med spårning när de lämnar lagret. Kommer glasen från flera glasbruk får du ett paket och ett mejl för varje.")}
${button("Se din order", v("{{ order_status_url }}", "#"))}
${space(36)}
${eyebrow("Din beställning")}
${items(v(`{% for line in subtotal_line_items %}${item("{% if line.image %}{{ line | img_url: '144x180', crop: 'center' }}{% endif %}", "{{ line.title }}", "{% if line.variant.title != 'Default Title' %}{{ line.variant.title }} · {% endif %}Antal {{ line.quantity }}", "{{ line.final_line_price | money }}")}{% endfor %}`, sampleItems(S1)))}
${v(RABATT, "")}${sums(
  sumRow("Delsumma", v("{{ subtotal_price | plus: orderrabatt | money }}", "1 897 kr")) +
  v(`{% if orderrabatt > 0 %}${sumRow("Rabatt", "&minus;{{ orderrabatt | money }}")}{% endif %}`, "") +
  sumRow(v("Frakt{% if shipping_method.title != blank %}, {{ shipping_method.title }}{% endif %}", "Frakt, ombud"), v("{% if frakten > 0 %}{{ frakten | money }}{% else %}Fri frakt{% endif %}", "Fri frakt")) +
  sumRow("Totalt", v("{{ total_price | money }}", "1 897 kr"), true) +
  `<tr><td colspan="2" align="right" style="padding-top:4px;font-family:${SANS};font-size:13px;color:${C.mute}">Varav moms ${v("{{ tax_price | money }}", "379,40 kr")}</td></tr>`
)}
${v(`{% if shipping_address %}${rule("32px 0 24px")}${eyebrow("Levereras till")}${p("{{ shipping_address.name }}<br>{{ shipping_address.address1 }}{% if shipping_address.address2 != blank %}<br>{{ shipping_address.address2 }}{% endif %}<br>{{ shipping_address.zip }} {{ shipping_address.city }}", "margin:0")}{% endif %}`,
  `${rule("32px 0 24px")}${eyebrow("Levereras till")}${p("Maja Lind<br>Exempelvägen 4<br>123 45 Stockholm", "margin:0")}`)}
${box(`${boxTitle("Ångra köpet")}${small("Du har 14 dagars ångerrätt från dagen du tar emot glasen. Vill du ångra köpet gör du det enklast med länken nedan, så får du ett kvitto direkt.", "color:" + C.ink)}${small(`${a("Ångra avtalet här", link("?angra=") + v("{{ order_name | url_encode }}", "%231042"))}&nbsp;&nbsp;·&nbsp;&nbsp;${a("Köpvillkor", link("villkor/"))}`, "margin:0")}`)}
${box(koptext())}
${space(28)}
${small(`Medan du väntar: ${a("så tar du hand om dina glas", link("journal/skota-glas/"))}.`, "margin:0")}
`,
  foot: footShop,
};

T["leveransbesked"] = {
  kind: "shopify", name: "Leveransbesked", shopify: "Leveransbekräftelse",
  subject: "Dina glas är på väg",
  pre: "Här är spårningen för din beställning.",
  body: () => `
${eyebrow(v("Order {{ order_name }}", "Order #1042"))}
${h1("Dina glas är på väg.")}
${p(hejShop())}
${p("Paketet har lämnat glasbruket. Följ det med länken nedan.")}
${v(`{% if fulfillment.tracking_numbers.size > 0 %}${box(`${boxTitle("Spårning")}${small("{% if fulfillment.tracking_company != blank %}{{ fulfillment.tracking_company }} · {% endif %}{{ fulfillment.tracking_numbers.first }}", "color:" + C.ink)}{% if fulfillment.tracking_urls.size > 0 %}${button("Följ paketet", "{{ fulfillment.tracking_urls.first }}")}{% endif %}`)}{% endif %}`,
  box(`${boxTitle("Spårning")}${small("PostNord · 00370712345678901234", "color:" + C.ink)}${button("Följ paketet", "#")}`))}
${space(36)}
${eyebrow("I det här paketet")}
${items(v(`{% for line in fulfillment.fulfillment_line_items %}${item("{% if line.line_item.image %}{{ line.line_item | img_url: '144x180', crop: 'center' }}{% endif %}", "{{ line.line_item.title }}", "Antal {{ line.quantity }}", "")}{% endfor %}`,
  item(asset("p-bourgogne-640.webp"), "Kupa Bourgogne", "2-pack · Antal 2", "")))}
${space(20)}
${small("Väntar du på fler glas? De kommer i ett eget paket från ett annat glasbruk, med ett eget mejl.")}
${box(`${boxTitle("När glasen kommer")}${small("Packa upp dem på en handduk och diska dem innan första användningen. Följ tillverkarens råd om diskmaskin. Är ett glas skadat, ta en bild på glaset och förpackningen och svara på det här mejlet.", "color:" + C.ink)}${small(a("Så tar du hand om dina glas", link("journal/skota-glas/")), "margin:0")}`)}
`,
  foot: footShop,
};

T["order-avbruten"] = {
  kind: "shopify", name: "Order avbruten", shopify: "Order avbruten",
  subject: "Din order {{ order_name }} är avbruten",
  pre: "Har du betalat får du tillbaka pengarna.",
  body: () => `
${eyebrow(v("Order {{ order_name }}", "Order #1042"))}
${h1("Din order är avbruten.")}
${p(hejShop())}
${p(`Vi har avbrutit order ${v("{{ order_name }}", "#1042")}. Har du betalat får du tillbaka pengarna på samma sätt som du betalade. Hur lång tid det tar beror på betalsättet.`)}
${p("Har du frågor om varför, svara på det här mejlet så hjälper vi dig.")}
${button("Till butiken", link("handla/"))}
`,
  foot: footShop,
};

T["aterbetalning"] = {
  kind: "shopify", name: "Återbetalning", shopify: "Återbetalning av order",
  subject: "Din återbetalning för {{ order_name }}",
  pre: "Pengarna är på väg tillbaka till dig.",
  body: () => `
${eyebrow(v("Order {{ order_name }}", "Order #1042"))}
${h1("Pengarna är på väg tillbaka.")}
${p(hejShop())}
${p(`Vi har betalat tillbaka ${v("{{ amount | money }}", "499 kr")}. Pengarna kommer på samma sätt som du betalade. Hur lång tid det tar beror på betalsättet.`)}
${v(`{% if refund_line_items.size > 0 %}${space(12)}${eyebrow("Återbetalt")}${items(`{% for line in refund_line_items %}${item("{% if line.line_item.image %}{{ line.line_item | img_url: '144x180', crop: 'center' }}{% endif %}", "{{ line.line_item.title }}", "Antal {{ line.quantity }}", "")}{% endfor %}`)}{% endif %}`,
  `${space(12)}${eyebrow("Återbetalt")}${items(item(asset("p-flojt-640.webp"), "Pärla Champagneflöjt", "2-pack · Antal 1", ""))}`)}
${space(28)}
${small("Har du frågor, svara på det här mejlet.", "margin:0")}
`,
  foot: footShop,
};

T["overgiven-kassa"] = {
  kind: "shopify", name: "Påminnelse om kassan", shopify: "Övergiven kassa",
  subject: "Dina glas väntar på dig",
  pre: "Vi har sparat det du valde.",
  body: () => `
${eyebrow("Din varukorg")}
${h1("Dina glas väntar.")}
${p(hejShop())}
${p("Du lade glasen nedan i varukorgen men hann inte betala. Vi har sparat dem åt dig.")}
${items(v(`{% for line in line_items %}${item("{% if line.image %}{{ line | img_url: '144x180', crop: 'center' }}{% endif %}", "{{ line.title }}", "Antal {{ line.quantity }}", "{{ line.final_line_price | money }}")}{% endfor %}`, sampleItems(S1)))}
${space(28)}
${button("Fortsätt till kassan", v("{{ url }}", "#"), "vin")}
${space(24)}
${small(`Vill du fråga något först? Glassommelieren på sajten svarar om glas och dryck. ${a("Hitta ditt glas", link("hitta/"))}`, "margin:0")}
`,
  foot: footShop,
};

T["konto-valkommen"] = {
  kind: "shopify", name: "Välkommen, konto", shopify: "Välkomstmeddelande för kundkonto",
  subject: "Välkommen till SKÅL & CO",
  pre: "Ditt konto är klart.",
  body: () => {
    const row = (t, d) => `<tr><td style="padding:16px 0;border-top:1px solid ${C.line}"><div style="font-family:${SERIF};font-size:19px;color:${C.ink}">${t}</div><div style="margin-top:4px;font-family:${SANS};font-size:15px;line-height:1.55;color:${C.mute}">${d}</div></td></tr>`;
    return `
${eyebrow("Välkommen")}
${h1("Ditt konto är klart.")}
${p(hejShop())}
${p("Nu sparas det du gör hos oss på ett ställe, så att du hittar det igen på telefonen och datorn.")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 28px;border-bottom:1px solid ${C.line}">
${row("Mitt glasskåp", "Spara glas du gillar, listor och dukningar.")}
${row("Dina köp", "Se vad du har köpt och ångra ett köp direkt. Spårningen kommer i ett eget mejl.")}
${row("I kväll", "Lägg in glasen du har, så säger vi vilket du tar fram till drycken.")}
</table>
${button("Till Mitt glasskåp", link("glasskap/"))}
`;
  },
  foot: footShop,
};

/* ---------- Utskick (nyhetsbrev och flöden) ---------- */
const glassFacts = (vol, pack, price) => small(`${vol} cl · ${pack} i förpackningen · <span style="color:${C.ink}">${price}</span>`, "margin:0 0 20px");

T["valkommen-nyhetsbrev"] = {
  kind: "news", name: "Välkommen till nyhetsbrevet",
  subject: "Välkommen. Ett glas i veckan börjar här.",
  pre: "Rätt glas till rätt dryck, en gång i veckan.",
  top: () => hero(asset("mejl/valkommen.jpg"), "Glas i ett upplyst glasskåp"),
  body: () => {
    const way = (t, d, h) => `<tr><td style="padding:16px 0;border-top:1px solid ${C.line}"><a href="${link(h)}" style="text-decoration:none"><div style="font-family:${SERIF};font-size:19px;color:${C.ink}">${t} <span style="color:${C.gold}">&rarr;</span></div><div style="margin-top:4px;font-family:${SANS};font-size:15px;line-height:1.55;color:${C.mute}">${d}</div></a></td></tr>`;
    return `
${eyebrow("Nyhetsbrevet")}
${h1("Tack för att du är med.")}
${p(hejNews())}
${p("En gång i veckan skickar vi ett glas och varför formen fungerar, en kort guide och ett set för en kväll. Inget mer.")}
${p("Vill du börja redan nu finns tre vägar:")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 28px;border-bottom:1px solid ${C.line}">
${way("Glasguiden", "Berätta vad du dricker, så får du ett glas per dryck.", "glasguiden/")}
${way("Glas-swipe", "Svep bland glasen och se vilken stil du lutar åt.", "upptack/")}
${way("Glasjournalen", "Korta guider om glas, dryck och skötsel.", "journal/")}
</table>
${button("Hitta ditt glas", link("hitta/"))}
`;
  },
  foot: () => footNews("Du får det här mejlet eftersom du har anmält dig till nyhetsbrevet."),
};

T["nytt-glas"] = {
  kind: "news", name: "Nytt glas",
  subject: "Nytt hos oss: Kupa Bourgogne",
  pre: "En bred kupa som ger vinet luft.",
  top: () => hero(asset("mejl/glas-bourgogne.jpg"), "Kupa Bourgogne", 600),
  body: () => `
${eyebrow("Nyhet")}
${h1("Kupa Bourgogne")}
${p("En bred kupa ger vinet luft, och den smalare kanten samlar doften mot näsan.")}
${glassFacts(62, 2, "699 kr")}
${button("Se glaset", link("glas/bourgogne/"), "vin")}
${rule()}
${small(`Osäker på vilket vinglas du behöver? ${a("Vinglas till vilka viner", link("journal/vinglas-till-vilka-viner/"))}`, "margin:0")}
`,
  foot: () => footNews("Du får det här mejlet eftersom du har anmält dig till nyhetsbrevet."),
};

T["komplettera-serien"] = {
  kind: "news", name: "Komplettera din serie",
  subject: "Ett nytt glas i serien Kupa",
  pre: "Du har Kupa Bourgogne. Nu finns Kupa Vitvin.",
  body: () => `
${eyebrow("Din serie: Kupa")}
${h1("Ett glas till i serien du redan har.")}
${p(hejNews())}
${p("Du har Kupa Bourgogne i Mitt glasskåp. Nu finns Kupa Vitvin i samma serie.")}
${space(8)}
${twoCol(
  glassCard(asset("mejl/glas-bourgogne.jpg"), "Du har", "Kupa Bourgogne", "62 cl"),
  glassCard(asset("mejl/glas-vitvin.jpg"), "Nytt i serien", "Kupa Vitvin", "42 cl · 649 kr för två"))}
${p("Den smalare tulpanen håller vitt vin svalt och samlar de lätta aromerna. Fungerar fint till bubbel också.")}
${button("Se Kupa Vitvin", link("glas/vitvin/"), "vin")}
`,
  foot: () => footNews("Du får det här mejlet eftersom du har lagt in glas från serien i Mitt glasskåp och sagt ja till utskick."),
};

T["bevakning-pris"] = {
  kind: "news", name: "Bevakning: lägre pris",
  subject: "Lägre pris på Svävar Espressoglas",
  pre: "Du bevakar serien Svävar.",
  top: () => hero(asset("mejl/glas-svavar.jpg"), "Svävar Espressoglas", 600),
  body: () => `
${eyebrow("Din bevakning")}
${h1("Svävar Espressoglas har fått ett lägre pris.")}
<p style="margin:0 0 6px;font-family:${SERIF};font-size:30px;line-height:1.1;color:${C.ink}">299 kr <span style="font-family:${SANS};font-size:15px;color:${C.mute}">för två glas</span></p>
${small("Lägsta pris de 30 dagarna före sänkningen: 349 kr.", "margin:0 0 20px")}
${p("Dubbla väggar håller kaffet varmt och fingrarna svala.")}
${button("Se glaset", link("glas/svavar/"), "vin")}
${rule()}
${small(`Du får det här mejlet för att du bevakar serien Svävar. ${a("Sluta bevaka", link("glasskap/"))}`, "margin:0")}
`,
  foot: () => footNews("Du får det här mejlet eftersom du bevakar en serie i Mitt glasskåp och har sagt ja till utskick."),
};

T["ett-glas-i-veckan"] = {
  kind: "news", name: "Ett glas i veckan",
  subject: "Veckans glas: Pärla Champagneflöjt",
  pre: "Varför flöjten håller bubblorna längre, och ett set för nyår.",
  top: () => hero(asset("mejl/glas-perla.jpg"), "Pärla Champagneflöjt", 600),
  body: () => `
${eyebrow("Ett glas i veckan")}
${h1("Pärla Champagneflöjt")}
${p("Den smala formen håller bubblorna längre och leder dem rakt upp mot näsan.")}
${glassFacts(21, 2, "499 kr")}
${button("Se glaset", link("glas/perla/"), "vin")}
${rule("40px 0 32px")}
${eyebrow("Veckans guide")}
${h2("Flöjt eller coupe?")}
${p("Två klassiker, olika styrkor. Så väljer du till din fest.")}
${small(a("Läs guiden, 4 minuter", link("journal/flojt-eller-coupe/")), "margin:0")}
${rule("32px 0")}
${eyebrow("Veckans set")}
<img src="${asset("mejl/set-bubbel.jpg")}" width="496" alt="Flöjter och highballglas för en fest" class="fluid" style="display:block;width:100%;max-width:496px;height:auto;border-radius:4px;margin:0 0 18px">
${h2("Bubbel för festen")}
${p("Flöjten håller bubblorna länge. Highballglaset tar vatten och drinkar när skålen är över.")}
${small(a("Se setet", link("set/")), "margin:0")}
`,
  foot: () => footNews("Du får det här mejlet eftersom du har anmält dig till nyhetsbrevet."),
};

/* ---------- Mejl från mottagaren (mottagare/README.md) ----------
   %namn% och liknande fylls i av mottagaren, src/mottagare.gs */
const M = {}, m = (tag, sample) => v("%" + tag + "%", sample);
const rad = L => items(L.map(([k, x]) => `<tr><td valign="top" style="padding:12px 16px 12px 0;font-family:${SANS};font-size:14px;line-height:1.5;color:${C.mute};white-space:nowrap">${k}</td><td valign="top" align="right" style="padding:12px 0;font-family:${SANS};font-size:15px;line-height:1.5;color:${C.ink}">${x}</td></tr>`).join(""));
const footM = en => () => `<div>${en ? "Questions? Reply to this email or write to" : "Frågor? Svara på det här mejlet eller skriv till"} {{epost}}.</div><div>{{namn}} · {{gata}}, {{ort}}</div>`;
const angerMejl = en => ({
  en, name: en ? "Ånger mottagen, engelska" : "Ånger mottagen", subject: en ? "We have received your withdrawal, case %nr%" : "Vi har tagit emot din ånger, ärende %nr%",
  pre: en ? "Here is your confirmation. Please save it." : "Här är din bekräftelse. Spara den gärna.",
  body: () => `
${eyebrow((en ? "Case " : "Ärende ") + m("nr", "A-0007"))}
${h1(en ? "We have received your withdrawal." : "Vi har tagit emot din ånger.")}
${p((en ? "Hi " : "Hej ") + m("namn", "Maja Lind") + ",")}
${p(en ? "This is your confirmation that you have withdrawn from the purchase. Please save this email." : "Det här är din bekräftelse på att du har ångrat köpet. Spara gärna mejlet.")}
${space(8)}
${rad(en ? [["Received", m("tid", "2027-01-08 14:20:05")], ["Order", m("order", "#1042")], ["Applies to", m("varor", "1 × Kupa Bourgogne")]] : [["Mottagen", m("tid", "2027-01-08 14:20:05")], ["Order", m("order", "#1042")], ["Gäller", m("varor", "1 × Kupa Bourgogne")]])}
${box(boxTitle(en ? "What happens now" : "Det här händer nu") + p(en
    ? "Send the glasses back within 14 days, packed as well as when they arrived. Reply to this email and we will help you with the return. [[returfri:The return costs nothing when the order was over {{returfri}}, otherwise {{returavgift}}.|The return costs {{returavgift}}.]]"
    : "Skicka tillbaka glasen inom 14 dagar, lika väl packade som när de kom. Svara på det här mejlet, så hjälper vi dig med returen. [[returfri:Returen kostar 0 kr när ordern var över {{returfri}}, annars {{returavgift}}.|Returen kostar {{returavgift}}.]]", "font-size:15px;margin-bottom:12px")
  + p(en
    ? "We refund you within 14 days of today, but we may wait until the glasses are back. If you withdraw from the whole purchase you also get the delivery cost back, counted as our cheapest delivery option."
    : "Vi betalar tillbaka inom 14 dagar från i dag, men vi får vänta tills glasen har kommit tillbaka. Ångrar du hela köpet får du också tillbaka frakten, räknad som vårt billigaste leveranssätt.", "font-size:15px;margin:0"))}
`,
  foot: footM(en),
});
const brevMejl = en => ({
  en, name: en ? "Bekräfta nyhetsbrevet, engelska" : "Bekräfta nyhetsbrevet", subject: en ? "Confirm that you want our newsletter" : "Bekräfta att du vill ha nyhetsbrevet",
  pre: en ? "One tap, then you are on the list." : "Ett tryck, sedan är du med.",
  body: () => `
${eyebrow(en ? "The newsletter" : "Nyhetsbrevet")}
${h1(en ? "Would you like a glass a week?" : "Vill du ha ett glas i veckan?")}
${p(en ? "Someone, hopefully you, signed up this address for our newsletter. Tap the button to confirm." : "Någon, förhoppningsvis du, har anmält den här adressen till vårt nyhetsbrev. Tryck på knappen för att bekräfta.")}
${button(en ? "Yes, sign me up" : "Ja, jag är med", m("ja", "#"))}
${space(20)}
${small(en ? `Wasn't it you? Then do nothing. We delete the address after 30 days, or ${a("right away if you want", m("nej", "#"))}.` : `Var det inte du? Då behöver du inte göra något. Vi raderar adressen efter 30 dagar, eller ${a("direkt om du vill", m("nej", "#"))}.`, "margin:0")}
`,
  foot: footM(en),
});
M["anger"] = angerMejl(false); M["anger-en"] = angerMejl(true); M["brev"] = brevMejl(false); M["brev-en"] = brevMejl(true);

/* ---------- Bygg ---------- */
const index = [];
for (const [key, t] of Object.entries(T)) {
  MODE = t.kind === "shopify" ? "liquid" : "klaviyo";
  const real = layout({ title: t.subject, pre: t.pre, top: t.top ? t.top() : "", body: t.body(), foot: t.foot() });
  const ext = t.kind === "shopify" ? ".liquid" : ".html";
  fs.writeFileSync(path.join(OUT, key + ext), real);
  MODE = "preview";
  const subj = t.subject.replace("{{ order_name }}", "#1042");
  const prev = layout({ title: subj, pre: t.pre, top: t.top ? t.top() : "", body: t.body(), foot: t.foot() });
  fs.writeFileSync(path.join(PREV, key + ".html"), prev);
  index.push({ key, ...t, ext });
}

// Mottagaren: samma ram, och en textversion för mejlprogram som inte visar HTML. Google kan inte läsa filer, så mejlen ligger i koden
const tillText = h => h.replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, "$2 ($1)").replace(/<\/(p|h1|div|tr)>/g, "\n").replace(/<\/td>\s*<td[^>]*>/g, ": ").replace(/<br>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim().replace(/\n/g, "\n\n");
const mott = {};
for (const [key, t] of Object.entries(M)) {
  const gor = () => fyll(layout({ title: t.subject, pre: t.pre, body: t.body(), foot: t.foot(), en: t.en }), "scripts/mejl.mjs");
  MODE = "klaviyo"; mott[key] = { amne: t.subject, html: gor().replace(/\n+/g, "\n"), text: tillText(fyll(t.body() + "<p>{{namn}}</p>", "scripts/mejl.mjs")) };
  MODE = "preview"; fs.writeFileSync(path.join(PREV, key + ".html"), gor());
  index.push({ key, ...t, subject: t.subject.replace("%nr%", "A-0007"), ext: ", i mottagare/Kod.gs" });
}
fs.mkdirSync("mottagare", { recursive: true });
fs.writeFileSync("mottagare/Kod.gs", fyll(fs.readFileSync("src/mottagare.gs", "utf8"), "src/mottagare.gs").replace('"%%MEJL%%"', () => JSON.stringify(mott, null, 1)));

// Översikt som visar alla förhandsvisningar i en sida
const cards = index.map(t => `<section><h2>${t.name}</h2><p><b>Ämne:</b> ${t.subject.replace("{{ order_name }}", "#1042")}<br><b>Förhandstext:</b> ${t.pre}<br><b>Fil:</b> ${t.key}${t.ext}</p><iframe src="${t.key}.html" title="${t.name}" loading="lazy"></iframe></section>`).join("\n");
fs.writeFileSync(path.join(PREV, "index.html"), `<!DOCTYPE html><html lang="sv"><head><meta charset="utf-8"><title>SKÅL &amp; CO, mejl</title>
<style>body{margin:0;padding:32px;background:#d9d1c4;font-family:${SANS};color:${C.ink}}h1{font-family:${SERIF};font-weight:400}section{display:inline-block;vertical-align:top;margin:0 24px 40px 0}h2{font-family:${SERIF};font-weight:400;margin:0 0 6px}p{font-size:13px;margin:0 0 10px;max-width:660px}iframe{width:660px;height:1400px;border:0;border-radius:8px;background:#fff}</style></head>
<body><h1>SKÅL &amp; CO, mejl</h1><p>Förhandsvisning med exempeldata. Riktiga uppgifter kommer från Shopify och utskicksverktyget.</p>
${cards}</body></html>`);

console.log(index.length + " mejl i " + OUT + " (" + SITE + ")");
