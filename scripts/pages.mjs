// Skapar en HTML-fil per sida och produkt från docs/index.html (som build.mjs gör av src/index.html), så att varje adress
// (till exempel /handla/ och /glas/bourgogne/) har egen titel, beskrivning och kanonisk adress.
// Skapar också sitemap.xml, robots.txt och 404.html. Körs av build.mjs.
// Egen domän: "adress" i butik.json
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { B, FLAGGA, P, kod } from "./butik.mjs";

const SITE = B.adress;
const docs = new URL("../docs/", import.meta.url);
const tpl = readFileSync(new URL("index.html", docs), "utf8").replace(/\n<!-- Byggd från src[^\n]*-->/, "");

const core = kod("01-core.js");

// Kategorisidorna läses ur 02-pages.js, så att listan bara finns på ett ställe
const pagesJs = kod("02-pages.js");
const literal = (src, name, close) => {
  const i = src.indexOf(`const ${name}=`);
  if (i < 0) throw new Error(name + " saknas");
  return new Function("return " + src.slice(i + name.length + 7, src.indexOf(close, i) + close.length - 1))();
};
const CATPAGE = literal(pagesJs, "CATPAGE", "};");
const CATINTRO = literal(pagesJs, "CATINTRO", "\n};");
// Glasjournalens guider läses ur 04-tools.js: [ämne, lästid (räknas ut), rubrik, ingress, stycken, adress]
const ART = literal(kod("04-tools.js"), "ART", "\n];");
ART.forEach(a => { a[1] = Math.max(1, Math.ceil([a[3], ...a[4]].join(" ").split(/\s+/).length / 200)) + " min"; });
// Drinkbokens recept läses ur 043-drinkar.js
const DRINKAR = literal(kod("043-drinkar.js"), "DRINKAR", "\n];");
const ld = o => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...o }).replace(/</g, "\\u003c")}</script>`;
const crumbs = list => ld({ "@type": "BreadcrumbList", itemListElement: list.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) });
const clTxt = p => String(p.vol).replace(".", ",") + " cl";
const inCat = (p, [t, f]) => t === "dryck" ? [...p.drinks, p.cat].includes(f) : t === "aktuellt" ? (f === "nytt" ? p.isNew : !!p.was) : p.props.includes(f);

const VIEWS = {
  handla: "Handla glas", hitta: "Hitta ditt glas", glasguiden: "Glasguiden", upptack: "Glas-swipe",
  dukning: "Dukningsstudion", provladan: "Provlådan", present: "Presentguiden", set: "Färdiga set", drinkar: "Drinkboken", skal: "Skicka en skål", brollop: "Bröllopslistan",
  glasskap: "Mitt glasskåp", journal: "Glasjournalen", om: "Om oss och kontakt",
  varumarken: "Varumärken A till Ö", villkor: "Villkor och integritet",
};
// Provlådan är pausad (TRIAL_ON i 01-core.js) och visas inte för sökmotorer
const NOT_IN_SITEMAP = new Set(["glasskap", "provladan"]);
// För sidor vars ingress skrivs av JavaScript
const DESC = {
  handla: "Vinglas, champagneglas, whiskyglas, cocktailglas, vardagsglas, koppar och karaffer. Kombinera dryck, tillfälle, stil, egenskaper, prisnivå och storlek.",
  set: "Glas som hör ihop, valda för en stund. Ställ in hur många ni är, så räknar vi ut hur många förpackningar som behövs.",
  dukning: "Duka bordet i 3D, byt glas och se vad allt kostar. Räkna ut drycken och skriv ut placeringskort och meny.",
  drinkar: `Recept på ${DRINKAR.length} drinkar med rätt mått och rätt glas, steg för steg. Kryssa i det du har hemma, så ser du vad du kan göra.`,
  glasskap: "Dina glas, favoriter, listor och dukningar på ett ställe. Logga in med Google eller e-post, eller fortsätt utan konto.",
};

const attr = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const plain = s => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

// Ingressen under sidans rubrik blir beskrivningen
function lead(view) {
  const i = tpl.indexOf(`data-view="${view}"`);
  const j = tpl.indexOf("data-view=", i + 10);
  const m = tpl.slice(i, j < 0 ? undefined : j).match(/<p class="lead"[^>]*>([\s\S]*?)<\/p>/);
  return m ? plain(m[1]) : "";
}

function replaceTag(html, re, tag) {
  if (!re.test(html)) throw new Error("Hittar inte " + re + " i src/index.html");
  return html.replace(re, tag);
}

function page({ depth, title, desc, url, image, imageSize, imageAlt, show, extraHead = "", noindex = false, base, shop, images = [], cards, chip, prod, ogTitle, ogDesc }) {
  let h = tpl;
  const b = base || "../".repeat(depth);
  // <base> görs absolut direkt, så att den inte räknas om när adressen byts med pushState
  h = replaceTag(h, /<base href="\.\/">/, `<base href="${b}">\n<!-- Byggd av scripts/pages.mjs från src/index.html. Ändra där, inte här. -->`);
  h = replaceTag(h, /<title>[^<]*<\/title>/, `<title>${attr(title)}</title>`);
  h = replaceTag(h, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${attr(desc)}">`);
  h = replaceTag(h, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${attr(ogTitle || title)}">`);
  h = replaceTag(h, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${attr(ogDesc || desc)}">`);
  h = replaceTag(h, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  h = replaceTag(h, /<link rel="canonical" href="[^"]*">/, noindex ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${url}">`);
  /* Startsidans scen länkar till exempelglas. Finns de inte kvar leder länken till butiken, och skriptet byter till rätt glas */
  h = h.replace(/href="glas\/([a-z]+)\/">Se [^<]*</g, (m, id) => P.some(p => p.id === id) ? m : 'href="handla/">Se alla glas <');
  if (image) h = replaceTag(h, /<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${image}">`);
  if (imageSize) {
    h = replaceTag(h, /<meta property="og:image:width" content="[^"]*">/, `<meta property="og:image:width" content="${imageSize[0]}">`);
    h = replaceTag(h, /<meta property="og:image:height" content="[^"]*">/, `<meta property="og:image:height" content="${imageSize[1]}">`);
  }
  if (imageAlt) h = replaceTag(h, /<meta property="og:image:alt" content="[^"]*">/, `<meta property="og:image:alt" content="${attr(imageAlt)}">`);
  if (show !== "hem") {
    // Bara filmen har genomskinlig menyrad
    h = replaceTag(h, /<nav class="nav" id="nav"/, '<nav class="nav solid" id="nav"');
    // Hjältens bilder behövs inte på andra sidor
    h = h.replace(/<link rel="preload" as="image"[^>]*>\n?/g, "");
    h = h.replace('data-view="hem">', 'data-view="hem" hidden>').replace('data-vy="hem"', `data-vy="${show}"`);
    // Bilderna i den dolda startsidan väntar tills startsidan visas (en lat bild i en dold vy hämtas inte)
    const i0 = h.indexOf('data-view="hem" hidden>'), i1 = h.indexOf('<div class="view"', i0 + 10);
    if (i0 > 0 && i1 > i0) h = h.slice(0, i0) + h.slice(i0, i1).replace(/ fetchpriority="high"/g, "").replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" ') + h.slice(i1);
    h = h.replace(`data-view="${show}" hidden>`, `data-view="${show}">`);
  }
  if (show === "handla") {
    // Samma text som skriptet skriver (02-pages.js), så att inget hoppar när det tar över
    const [kick, head, lead] = shop || ["Handla", "Handla som du vill.", "Kombinera dryck, tillfälle, stil, egenskaper, prisnivå och storlek. Eller beskriv vad du letar efter i sökfältet."];
    h = h.replace('<span class="mono" id="shopKicker">Handla</span><h1 id="shopTitle">Handla som du vill.</h1><p class="lead" id="shopLead"></p>',
      `<span class="mono" id="shopKicker">${attr(kick)}</span><h1 id="shopTitle">${attr(head)}</h1><p class="lead" id="shopLead">${attr(lead)}</p>`);
  }
  if (extraHead) h = h.replace("</head>", extraHead + "\n</head>");
  if (cards) h = shopCards(h, cards, chip);
  if (prod) h = prodShell(h, prod);
  // Första bilden på Hitta ditt glas syns direkt och ska inte vänta
  if (show === "hitta") h = h.replace(/(<img src="assets\/h-dryck-800\.webp"[^>]*) loading="lazy"/, '$1 fetchpriority="high"');
  return early(h, images);
}

/* Bilderna som syns först hämtas direkt i stället för att vänta på skriptet. Följer sajtens läge (ljust eller mörkt).
   Ligger före stilmallen, eftersom ett skript efter den väntar på den */
function early(h, list) {
  if (!list.length) return h;
  // Skriptet är detsamma på alla sidor och läser sina uppgifter ur data-. Då räcker en rad per skript i säkerhetsreglerna (vard.mjs)
  const s = `<script data-b="${attr(JSON.stringify(list))}">try{(function(s,l){JSON.parse(s.dataset.b).forEach(function(x){var e=document.createElement("link");e.rel="preload";e.as="image";e.fetchPriority="high";e.href="assets/"+(l&&x[1]?"d-":"p-")+x[0]+"-1200.webp";document.head.appendChild(e)})})(document.currentScript,document.documentElement.dataset.skin==="light")}catch(e){}</script>`;
  return replaceTag(h, /<link rel="stylesheet"/, s + '\n<link rel="stylesheet"');
}

/* Butikens glas ligger direkt i sidan, så att de syns innan skriptet har laddat och finns för sökmotorer.
   Korten ritas av samma card() som på sajten (läses ur 01-core.js). Skriptet ritar om dem när det tar över */
const coreLine = n => {
  const m = core.match(new RegExp(`^const ${n}=.*$`, "m")); if (!m) throw new Error(n + " saknas i 01-core.js"); return m[0];
};
const shopFilled = /const SHOPIFY=\{[^}]*domain:"[^"]/.test(core);
const { card, pdpTop, pdpTabs, shopTip, varva } = new Function(`const light=()=>false,isFav=()=>false,shopOn=()=>${shopFilled};
${["hasDay", "img", "esc", "cl", "kr", "per", "packTxt", "plink", "inStock", "STOCK", "stockTxt", "heartSvg", "starRow", "cmpSet", "cm", "dish", "shopTip", "varva"].map(coreLine).join("\n")}
${["card", "pdpTabs", "pdpTop"].map(n => core.slice(core.indexOf(`function ${n}(`), core.indexOf("\n}", core.indexOf(`function ${n}(`)) + 2)).join("\n")}
return {card,pdpTop,pdpTabs,shopTip,varva}`)();
/* Produktens sida: rutan är öppen från början, med bild, namn, pris och mått. Skriptet fyller i resten (openProduct).
   Bilden skrivs av ett litet skript, så att ljust läge får dagsljusbilden och bara en av dem hämtas */
function prodShell(h, p) {
  const alt = attr(p.name), one = p.day === false;
  const pic = `<script data-alt="${alt}" data-img="${attr(p.img)}"${one ? " data-en" : ""}>(function(s){var l=!("en" in s.dataset)&&document.documentElement.dataset.skin==="light",i=new Image;i.fetchPriority="high";i.alt=s.dataset.alt;i.src="assets/"+(l?"d-":"p-")+s.dataset.img+"-1200.webp";s.parentNode.replaceChild(i,s)})(document.currentScript)</script>`;
  const body = `<div class="pdp"><div class="gal">${pdpTabs()}<div class="mstage" id="mstage">${pic}<noscript><img src="assets/p-${p.img}-1200.webp" alt="${alt}"></noscript></div><div class="thumbs${B.lanserad && !(p.gallery || []).length ? " en" : ""}"><button tabindex="-1" aria-hidden="true"></button></div></div><div class="body pdp-forst">${pdpTop(p)}</div></div>`;
  h = replaceTag(h, /<div class="modal" id="modal" aria-hidden="true" inert>/, '<div class="modal open forst" id="modal" data-kind="product" aria-hidden="false">');
  h = replaceTag(h, /<div id="mbody"><\/div>/, () => `<div id="mbody">${body}</div>`);
  return replaceTag(h, /<body /, '<body class="ov ov-ruta" ');
}
// Filtrets namn så som det står i butiken (FACETS i 02-pages.js)
const facets = pagesJs.slice(pagesJs.indexOf("const FACETS=["));
const facetName = (v, name) => (facets.match(new RegExp(`\\["${v}","([^"]+)"\\]`)) || [, name])[1].split(",")[0];
const FIRST = 24; // resten kommer med skriptet, längre ner på sidan
function shopCards(h, list, chip) {
  const R = [...list].sort((a, b) => (b.pop || 0) - (a.pop || 0)), L = R.length > 3 ? varva(R) : R;
  const S = [...L.filter(p => p.avail !== false), ...L.filter(p => p.avail === false)].slice(0, FIRST);
  const html = S.map((p, i) => card(p, "", i < 4)).join("") + (list.length > FIRST ? "" : shopTip()); // de fyra första syns direkt, så deras bilder väntar inte
  /* Den som har en egen smak, sparade filter eller en sökning i adressen får sin egen ordning av skriptet i stället.
     Ljust läge får dagsljusbilderna */
  const one = S.filter(p => p.day === false).map(p => p.id);
  const own = `<script data-en="${attr(JSON.stringify(one))}"${chip ? " data-kat" : ""}>(function(){try{var d=document,c=d.currentScript.dataset,g=d.getElementById("products"),s=JSON.parse(localStorage.getItem("skal-glasskap-v1")||"{}"),f=sessionStorage.getItem("skal-filter")||"";if(s.profile||s.finder||(s.favs||[]).length||(s.owned||[]).length||location.search.length>1||!("kat" in c)&&f.indexOf('["')>0)g.textContent="";else if(d.documentElement.dataset.skin==="light")g.querySelectorAll("img[data-pimg]").forEach(function(i){if(JSON.parse(c.en).indexOf(i.dataset.pimg)<0)i.src=i.getAttribute("src").replace("assets/p-","assets/d-")})}catch(e){}})()</script>`;
  h = replaceTag(h, /<div class="products" id="products"><\/div>/, () => `<div class="products" id="products">${html}</div>${own}`);
  h = replaceTag(h, /<span id="count"><\/span>/, `<span id="count">${list.length}${list.length === 1 ? " produkt" : " produkter"}</span>`);
  if (chip) h = replaceTag(h, /(id="fToggle"[^>]*>)Filter</, "$1Filter (1)<");
  // Filtret som är valt tar en rad, så den finns från början
  if (chip) h = replaceTag(h, /<div class="activef" id="activeF"><\/div>/, `<div class="activef" id="activeF"><span class="ichip">${attr(chip)}<button tabindex="-1" aria-hidden="true">×</button></span></div>`);
  return h;
}

function write(rel, html) {
  const u = new URL(rel, docs);
  mkdirSync(new URL(".", u), { recursive: true });
  writeFileSync(u, html);
}

const itemList = (name, L) => ld({ "@type": "ItemList", name, itemListElement: L.slice(0, 100).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + "glas/" + p.id + "/", name: p.name })) });
const urls = [SITE];
// Den som får en skål ser en egen bild och rubrik i sms och chattar (bilden görs av npm run dela:drinkar)
const EXTRA = { skal: { image: SITE + "assets/dela/skal.jpg", imageSize: [1200, 630], imageAlt: "Två champagneglas som skålar, med texten En skål till dig", ogTitle: "En skål till dig", ogDesc: "Öppna, häll upp och skåla tillbaka." } };
for (const [v, name] of Object.entries(VIEWS)) {
  const url = SITE + v + "/";
  write(v + "/index.html", page({ depth: 1, title: `SKÅL & CO · ${name}`, desc: DESC[v] || lead(v) || name, url, show: v, noindex: NOT_IN_SITEMAP.has(v) && v !== "glasskap",
    cards: v === "handla" ? P : null, ...(EXTRA[v] || {}), extraHead: crumbs([["Start", SITE], [name, url]]) + (v === "handla" ? "\n" + itemList("Glas hos SKÅL & CO", P) : "") }));
  if (!NOT_IN_SITEMAP.has(v)) urls.push(url);
}

for (const [slug, filter] of Object.entries(CATPAGE)) {
  const [name, head, text] = CATINTRO[filter[1]];
  const url = SITE + "handla/" + slug + "/";
  const items = P.filter(p => inCat(p, filter));
  write(`handla/${slug}/index.html`, page({
    depth: 2, title: `${name} · SKÅL & CO`, desc: `${head} ${text}`, url, show: "handla", noindex: !items.length, shop: ["Handla · " + name, name + ". " + head, text], cards: items, chip: facetName(filter[1], name),
    extraHead: crumbs([["Start", SITE], ["Handla", SITE + "handla/"], [name, url]]) + "\n" +
      itemList(name, items),
  }));
  // En kategori utan glas finns kvar för gamla länkar, men inte för sökmotorer
  if (items.length) urls.push(url);
}


// En sida per guide i Glasjournalen. Texten står i HTML, så att den syns utan skript och för sökmotorer.
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
// Kort ingress: fyll på med hela meningar ur guiden, så att beskrivningen i sökresultatet säger något (högst 158 tecken)
const guideDesc = (intro, paras) => {
  let d = intro;
  for (const m of paras.filter(t => !t.startsWith("## ")).join(" ").match(/[^.!?]+[.!?]+(?=\s|$)/g) || []) {
    if (d.length >= 70 || d.length + m.trim().length + 1 > 158) break;
    d += " " + m.trim();
  }
  return d;
};
for (const [, time, title, intro, paras, slug] of ART) {
  const url = SITE + "journal/" + slug + "/";
  let h = page({ depth: 2, title: `${title} · SKÅL & CO`, desc: guideDesc(intro, paras), url, show: "artikel",
    extraHead: ld({ "@type": "Article", headline: title, description: intro, url, inLanguage: "sv", publisher: { "@type": "Organization", name: "SKÅL & CO" } }) + "\n" +
      crumbs([["Start", SITE], ["Glasjournalen", SITE + "journal/"], [title, url]]) });
  const body = `<article class="article art-page"><div id="artText"><nav class="crumbs" aria-label="Brödsmulor"><a href="journal/">Glasjournalen</a></nav><span class="mono">${esc(time)} läsning</span><h1>${esc(title)}</h1><p class="lead">${esc(intro)}</p>${paras.map(t => t.startsWith("## ") ? `<h2>${esc(t.slice(3))}</h2>` : `<p>${esc(t)}</p>`).join("")}</div></article>`;
  h = replaceTag(h, /<div class="wrap" id="artV"><\/div>/, `<div class="wrap" id="artV">${body}</div>`);
  write(`journal/${slug}/index.html`, h);
  urls.push(url);
}

/* En sida per drink i Drinkboken. Receptet står i HTML, med strukturerad data för recept. Måtten är per drink */
{
  const komma = n => String(n).replace(".", ","), matt = x => x[0] === "x" ? `${x[2]}${x[3] ? " " + x[3].split("|")[0] : ""} ${x[1].split("|")[0]}` : `${komma(x[1])} cl ${x[0]}`;
  const steg = (d, x) => Array.isArray(x) ? `${x[0] === "x" ? "Lägg i" : "Häll i"} ${matt(x)}` : { is: "Lägg is i glaset", salt: "Doppa halva kanten i salt", skaka: "Skaka med is och sila", ror: "Rör med is och sila", mix: "Rör om" }[x] || x.split(":")[1];
  for (const d of DRINKAR) {
    const url = SITE + "drinkar/" + d.id + "/", I = d.s.filter(Array.isArray).map(matt), S = [...d.s.map(x => steg(d, x)), ...(d.dek ? ["Lägg på " + d.dek[1]] : [])];
    const bild = existsSync(new URL(`../docs/assets/dela/drink-${d.id}.jpg`, import.meta.url)) ? SITE + "assets/dela/drink-" + d.id + ".jpg" : "";
    const desc = `${d.n}: ${I.join(", ")}. ${d.t} Se rätt glas och blanda steg för steg.`;
    let h = page({ depth: 2, title: `${d.n}: recept och rätt glas · SKÅL & CO`, desc: desc.length > 158 ? `${d.n}. ${d.t} Se receptet, rätt glas och blanda steg för steg.` : desc, url, show: "drink",
      ...(bild ? { image: bild, imageSize: [1200, 630], imageAlt: `${d.n}, tecknad i sitt glas` } : {}),
      extraHead: ld({ "@type": "Recipe", name: d.n, description: d.t, url, inLanguage: "sv", recipeCategory: "Dryck", recipeYield: "1 drink", ...(bild ? { image: [bild] } : {}), author: { "@type": "Organization", name: "SKÅL & CO" },
        recipeIngredient: I, recipeInstructions: S.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text: text + "." })) }) + "\n" +
        crumbs([["Start", SITE], ["Drinkboken", SITE + "drinkar/"], [d.n, url]]) });
    const body = `<div class="dr dr-forst"><header class="dr-h"><nav class="crumbs" aria-label="Brödsmulor"><a href="drinkar/">Drinkboken</a></nav><h1>${esc(d.n)}</h1><p class="lead">${esc(d.t)}</p></header><div class="dr-s"></div><div class="dr-r"><ol class="dr-l">${S.map(t => `<li><span>${esc(t)}</span></li>`).join("")}</ol><p class="dr-tips">${esc(d.r)}</p></div></div>`;
    h = replaceTag(h, /<div class="wrap" id="drV"><\/div>/, `<div class="wrap" id="drV">${body}</div>`);
    write(`drinkar/${d.id}/index.html`, h);
    urls.push(url);
  }
}

const catOf = p => Object.entries(CATPAGE).find(([, f]) => f[0] === "dryck" && f[1] === p.cat);

for (const p of P) {
  const url = SITE + "glas/" + p.id + "/";
  const image = SITE + "assets/p-" + p.img + "-1200.webp";
  // Delningsbilden (npm run dela) är en JPG i 1200x630, som alla appar visar. Saknas den används fotot
  const share = existsSync(new URL(`../docs/assets/dela/${p.id}.jpg`, import.meta.url));
  const desc = `${p.name}. ${p.mat}, ${clTxt(p)}, ${p.pack === 1 ? "1 st" : p.pack + " st i förpackningen"}.${p.why ? " " + p.why : ""}`;
  // Samma uppgifter som produktsidan visar. Inga betyg i strukturerad data.
  const product = {
    "@type": "Product", name: p.name, sku: p.sku || p.id, url, image, description: p.why || desc,
    material: p.mat, ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}), ...(p.ean ? { gtin: p.ean } : {}), ...(p.origin ? { countryOfOrigin: p.origin } : {}), ...(p.weight ? { weight: { "@type": "QuantitativeValue", value: p.weight, unitCode: "GRM" } } : {}),
    offers: { "@type": "Offer", price: p.price, priceCurrency: "SEK", availability: "https://schema.org/" + (p.avail === false ? "OutOfStock" : "InStock"), url },
  };
  write(`glas/${p.id}/index.html`, page({
    depth: 2, title: `${p.name} · SKÅL & CO`, desc, url, show: "handla",
    image: share ? SITE + "assets/dela/" + p.id + ".jpg" : image, imageSize: share ? [1200, 630] : [1200, 1500],
    imageAlt: `${p.name}, ${p.mat.toLowerCase()}`,
    // Produktbilden är det första man ser, så den hämtas före allt annat
    prod: p, images: [[p.img, p.day === false ? 0 : 1]], extraHead: ld(product) + "\n" + crumbs([["Start", SITE], ["Handla", SITE + "handla/"],
      ...(catOf(p) ? [[CATINTRO[p.cat][0], SITE + "handla/" + catOf(p)[0] + "/"]] : []), [p.name, url]]),
  }));
  urls.push(url);
}

// GitHub Pages visar 404.html för okända adresser. Sidan startar sajten, som visar startsidan.
write("404.html", page({
  base: new URL(SITE).pathname, title: "SKÅL & CO · Sidan finns inte", desc: "Sidan finns inte.", url: SITE, show: "hem", noindex: true,
}));

/* Sidor för glas som tagits bort ur sortimentet: samma adress, men utan pris och stängda för sökmotorer.
   Skriptet på sidan leder besökaren till Handla med beskedet att glaset inte finns längre. */
for (const id of readdirSync(new URL("glas/", docs), { withFileTypes: true }).filter(d => d.isDirectory() && !P.some(p => p.id === d.name)).map(d => d.name))
  write(`glas/${id}/index.html`, page({ depth: 2, title: "SKÅL & CO · Glaset finns inte längre", desc: "Glaset har tagits bort ur sortimentet. Se glasen som finns i butiken.", url: SITE + "handla/", show: "handla", noindex: true }));

writeFileSync(new URL("sitemap.xml", docs),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${u}</loc></url>`).join("\n") + `\n</urlset>\n`);
// llms.txt: en kort karta över sajten för AI-tjänster (https://llmstxt.org)
writeFileSync(new URL("llms.txt", docs), [
  "# SKÅL & CO", "",
  "> Webbutik för glas, koppar och karaffer. Vi guidar från dryck och tillfälle till rätt glas, över alla varumärken." + (FLAGGA.v ? " Visningsversion: produkter och priser är exempel och inget säljs ännu." : ""), "",
  "## Sidor", "",
  ...Object.entries(VIEWS).filter(([v]) => !NOT_IN_SITEMAP.has(v)).map(([v, name]) => `- [${name}](${SITE}${v}/)`), "",
  "## Kategorier", "",
  ...Object.entries(CATPAGE).filter(([, f]) => P.some(p => inCat(p, f))).map(([slug, f]) => `- [${CATINTRO[f[1]][0]}](${SITE}handla/${slug}/): ${CATINTRO[f[1]][1]}`), "",
  "## Glasjournalen", "",
  ...ART.map(a => `- [${a[2]}](${SITE}journal/${a[5]}/): ${a[3]}`), "",
  "## Drinkboken", "",
  ...DRINKAR.map(d => `- [${d.n}](${SITE}drinkar/${d.id}/): ${d.t}`), "",
  FLAGGA.v ? "## Glas (exempel)" : "## Glas", "",
  ...P.map(p => `- [${p.name}](${SITE}glas/${p.id}/): ${p.mat}, ${clTxt(p)}.${p.why ? " " + p.why : ""}`), "",
].join("\n"));
writeFileSync(new URL("robots.txt", docs), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

console.log(`${Object.keys(VIEWS).length} sidor, ${ART.length} guider, ${DRINKAR.length} drinkar, ${Object.keys(CATPAGE).length} kategorier, ${P.length} produkter, sitemap med ${urls.length} adresser (${SITE})`);
