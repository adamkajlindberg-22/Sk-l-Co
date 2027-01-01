
/* ---------- Sidor och adresser ---------- */
// Varje sida har en riktig adress: handla/, glas/bourgogne/. Bygget skapar en HTML-fil per adress (scripts/pages.mjs).
// Privata länkar (grupper, delade listor, röstning) har kvar #-formen och syns inte för sökmotorer.
// Gamla #-adresser (#handla, #p-bourgogne) flyttas till den riktiga adressen.
const VIEWS=$$("[data-view]").map(v=>v.dataset.view);
const nav=$("#nav");
let curView="hem", shown=false, openedByUs=false, underHref="";
// Var man var på varje adress, så att Tillbaka hamnar på samma ställe (popNav sätts i 055-lux.js)
const scrolls={};let popNav=false,luxAfterView=()=>{},luxFirst=true;
const FINE=matchMedia("(hover:hover) and (pointer:fine)").matches,EASE="cubic-bezier(.22,.8,.2,1)";
const viewHooks={};
const BASE=new URL(".",document.baseURI).href;
const PRIVATE=/^(rum-[A-Za-z0-9]{6}|lista-[A-Za-z0-9]{10}|bord-[A-Za-z0-9]{10}|tillsammans)$/;
const MOVED={glasvaggen:"handla",barstudion:"set"};
function urlFor(k){
  if(!k||k==="hem"||k==="top")return BASE;
  if(PRIVATE.test(k))return BASE+"#"+k;
  if(k.startsWith("p-"))return BASE+"glas/"+encodeURIComponent(k.slice(2))+"/";
  return BASE+k+"/";
}
// Ger vyn (eller "p-id") för en adress inom sajten, "" för en okänd sida och null utanför sajten
function keyOf(u){
  const url=new URL(u,BASE),bp=new URL(BASE).pathname;
  if(url.origin!==location.origin||!url.pathname.startsWith(bp))return null;
  let rel="";try{rel=decodeURIComponent(url.pathname.slice(bp.length))}catch(e){return ""} // trasig procentkod i adressen
  rel=rel.replace(/(^|\/)index\.html$/,"").replace(/\/$/,"");
  if(rel==="")return "hem";
  if(/\.[a-z0-9]+$/i.test(rel))return null;
  const m=rel.match(/^glas\/([a-z]+)$/);if(m)return byId[m[1]]?"p-"+m[1]:"";
  const c=rel.match(/^handla\/([a-z]+)$/);if(c)return CATPAGE[c[1]]?"handla/"+c[1]:"";
  const j=rel.match(/^journal\/([a-z0-9-]+)$/);if(j)return artOf(j[1])?"journal/"+j[1]:"";
  const dr=rel.match(/^drinkar\/([a-z0-9-]+)$/);if(dr)return drOf(dr[1])?"drinkar/"+dr[1]:"";
  return VIEWS.includes(rel)&&!["lista","artikel","drink"].includes(rel)?rel:"";
}
let linked=false;
function route(){
  if(!linked){linked=true;toolLink()} // en delad länk till ett verktyg, med svaren i adressen
  let h="";try{h=decodeURIComponent(location.hash.slice(1))}catch(e){} // en avklippt länk kan sluta mitt i ett tecken
  if(/^rum-[A-Za-z0-9]{6}$/.test(h)){showView("upptack");gOpen(h.slice(4).toUpperCase());return}
  if(/^lista-[A-Za-z0-9]{10}$/.test(h)){showView("lista");openList(h.slice(6));return}
  if(/^bord-[A-Za-z0-9]{10}$/.test(h)){showView("dukning");openBord(h.slice(5));return}
  if(h==="tillsammans"){showView("upptack");setSwMode("group");return}
  /* En delad länk som klippts av på vägen (sms, mejl) får ett besked, inte startsidan */
  if(/^lista-/.test(h)){showView("lista");listGone();return}
  if(/^(bord|rum)-/.test(h)){const b=h[0]==="b",k=b?"dukning":"upptack";history.replaceState(null,"",urlFor(k));showView(k);if(!b)setSwMode("group");toast("Länken är inte hel. Be om den en gång till.");return}
  if(h==="top"||VIEWS.includes(h)||MOVED[h]||(h.startsWith("p-")&&byId[h.slice(2)]))history.replaceState(null,"",urlFor(MOVED[h]||h));
  /* Glasväggen ligger nu i Jämför och Barstudion i Färdiga set */
  {const mv=location.pathname.match(/\/(glasvaggen|barstudion)\/?(?:index\.html)?$/);if(mv)history.replaceState(null,"",urlFor(MOVED[mv[1]]))}
  const k=keyOf(location.href);
  const gone=(location.pathname.match(/\/glas\/([a-z]+)\/?(?:index\.html)?$/)||h.match(/^p-([a-z]+)$/)||[])[1];
  if(gone&&!byId[gone]){
    /* Ett glas som har tagits bort ur sortimentet: gamla länkar leder till butiken */
    history.replaceState(null,"",urlFor("handla"));showView("handla");
    toast("Glaset finns inte längre i sortimentet. Här är hela butiken.");return;
  }
  if(k&&k.startsWith("p-")){
    /* Kommer man direkt till ett glas (sök, annons, delad länk) ligger butiken under, inte startsidan */
    if(!shown)showView("handla");
    openProduct(k.slice(2));return;
  }
  if(modal.classList.contains("open")&&modal.dataset.kind==="product")closeModal(true);
  if(k&&k.startsWith("journal/")){showView("artikel",k.slice(8));return}
  if(k&&k.startsWith("drinkar/")){showView("drink",k.slice(8));return}
  if(k&&k.startsWith("handla/")){const [t,f]=CATPAGE[k.slice(7)];FACETS.forEach(x=>F[x[0]].clear());F[t].add(f);showView("handla");return}
  if(!k){
    history.replaceState(null,"",BASE);showView("hem");
    toast("Sidan finns inte längre. Här är startsidan.");return;
  }
  showView(k);
}
const TITLES={hem:"Rätt glas för varje skål",handla:"Handla glas",glasguiden:"Glasguiden",upptack:"Glas-swipe",dukning:"Dukningsstudion",provladan:"Provlådan",hitta:"Hitta ditt glas",brollop:"Bröllopslistan",artikel:"Glasjournalen",skal:"Skicka en skål",drinkar:"Drinkboken",drink:"Drinkboken",present:"Presentguiden",glasskap:"Mitt glasskåp",journal:"Glasjournalen",om:"Om oss och kontakt",varumarken:"Varumärken A till Ö",lista:"Önskelista",set:"Färdiga set",villkor:"Villkor och integritet"};
/* Sidans titel utan öppen produkt. I butiken följer den en ensam kategori. */
function viewTitle(){const one=curView==="handla"&&shopOne();if(curView==="artikel"&&curArt)return curArt[2]+" · SKÅL & CO";if(curView==="drink"&&drD)return drD.n+" · Drinkboken · SKÅL & CO";return one?one[0]+" · SKÅL & CO":"SKÅL & CO · "+(TITLES[curView]||"")}
let curSub="",nyT=0;
/* En ny sida visas uppifrån. Delarna nedanför skärmen ritas en halv sekund senare, så att trycket svarar direkt */
function vyNy(v){clearTimeout(nyT);$$(".view.ny").forEach(e=>e.classList.remove("ny"));const el=$(`[data-view="${v}"]`);if(!el)return;
  el.classList.add("ny");nyT=setTimeout(()=>el.classList.remove("ny"),reduce?60:620)}
function showView(v,sub=""){
  shown=true;
  const changed=v!==curView||sub!==curSub||!$(`[data-view="${v}"]:not([hidden])`);curSub=sub;
  $$("[data-view]").forEach(el=>el.hidden=el.dataset.view!==v);
  curView=v;
  document.body.dataset.vy=v;
  if(v!=="drink"){drTand(false);drStopp()}
  $$(".nav-links a,.mmenu a").forEach(a=>{if(keyOf(a.href)===({artikel:"journal",drink:"drinkar"}[v]||v))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  const titles=TITLES;
  document.title="SKÅL & CO · "+(titles[v]||"");
  const back=popNav?scrolls[location.href]||0:0;popNav=false;
  if(changed&&!back&&!luxFirst)vyNy(v);
  /* Rita först och scrolla sedan. Tvärtom måste webbläsaren räkna ut hela sidan två gånger, och det känns som ett hack */
  if(viewHooks[v])viewHooks[v](sub);
  if(changed){window.scrollTo({top:0,behavior:"instant"});viewEnter(v)}
  if(changed&&back)requestAnimationFrame(()=>window.scrollTo({top:back,behavior:"instant"}));
  if(changed)track("page_view",{page:v,page_location:location.href.split("#")[0]});
  closeMenu();closeMega();onScroll();luxAfterView();
}
addEventListener("hashchange",route);
/* Bakåt: 055-lux.js avgör först om något som ligger ovanpå ska stängas. Bara om svaret är nej byts sidan.
   Två lyssnare på window körs i den ordning de lades till, även med capture, så det måste vara en och samma */
let popGuard=()=>false;
addEventListener("popstate",()=>{
  if(popGuard())return;
  const k=keyOf(location.href),open=modal.classList.contains("open");
  /* Bakåt från en kategori ska visa alla glas igen. Flera filter samtidigt ligger kvar */
  if(k==="handla"&&!open&&shopOne())FACETS.forEach(x=>F[x[0]].clear());
  if(k==="glasguiden"&&curView==="glasguiden"&&!open&&finderBack())return;
  route()});
function goto(k){popNav=false;const u=urlFor(k);if(location.href!==u){scrolls[location.href]=scrollY;history.pushState(null,"",u)}route()}
// Länkar inom sajten byter sida utan att ladda om
addEventListener("click",e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest("a[href]");if(!a||a.target||a.hasAttribute("download"))return;
  const href=a.getAttribute("href");
  if(href.startsWith("#")){
    let k=href.slice(1);try{k=decodeURIComponent(k)}catch(x){}e.preventDefault();
    if(PRIVATE.test(k)||k==="top"||VIEWS.includes(k)||k.startsWith("p-")){goto(k);return}
    // Ankare på samma sida. <base> skulle annars skicka länken till startsidan.
    const t=document.getElementById(k);if(!t)return;
    if(!t.hasAttribute("tabindex"))t.setAttribute("tabindex","-1");
    t.scrollIntoView();t.focus({preventScroll:true});return;
  }
  const k=keyOf(a.href);if(!k)return;
  if(k==="handla"&&!a.dataset.go&&!a.closest("#facets"))FACETS.forEach(x=>F[x[0]].clear());
  e.preventDefault();const vy=curView;goto(k);
  /* En länk till sidan man redan är på (Vinglas i sidfoten på Handla, logotypen på startsidan) börjar uppifrån. Annars ser det ut som att inget händer */
  if(curView===vy&&!k.startsWith("p-")&&!a.dataset.lj&&scrollY>0)window.scrollTo({top:0,behavior:reduce||vy!=="hem"?"instant":"smooth"});
});

// Kategorisidor med egen adress: handla/vinglas/. Samma lista finns i scripts/pages.mjs via CATPAGE.
const CATPAGE={vinglas:["dryck","vin"],champagneglas:["dryck","champagne"],whiskyglas:["dryck","whisky"],cocktailglas:["dryck","cocktail"],vardagsglas:["dryck","vatten"],kaffeglas:["dryck","kaffe"],teglas:["dryck","te"],olglas:["dryck","ol"],dessertglas:["dryck","dessert"],karaffer:["dryck","karaff"],kristallglas:["egenskap","kristall"],nyheter:["aktuellt","nytt"],erbjudanden:["aktuellt","rea"]};
const CATSLUG=Object.fromEntries(Object.entries(CATPAGE).map(([s,[t,f]])=>[t+":"+f,s]));
function shopHref(g){return CATSLUG[g]?"handla/"+CATSLUG[g]+"/":"handla/"}

/* ---------- Kategorier, kollektioner, verktyg ---------- */
const CATS=[["vin","Vinglas","Rött, vitt och rosé","assets/c-vin.webp"],["whisky","Whisky och sprit","Whisky, cognac och rom","assets/c-whisky.webp"],["champagne","Champagneglas","Champagne, cava och prosecco","assets/c-champagne-800.webp"],["cocktail","Cocktail och drink","Med is eller på fot","assets/c-cocktail-800.webp"],["vatten","Vardagsglas","Vatten, juice och läsk","assets/c-vardag-800.webp"],["kaffe","Kaffe","Espresso, latte och bryggkaffe","assets/c-kaffe-800.webp"],["te","Te","Svart, grönt och örtte","assets/c-te-800.webp"],["dessert","Dessertglas","Glass, mousse och bär","assets/c-dessert-800.webp"],["ol","Ölglas","IPA, lager och veteöl","assets/c-ol-800.webp"],["karaff","Karaffer","Vin och vatten","assets/c-karaff-800.webp"]];
const COLL=[["Whiskysamlingen","Hemmabar","assets/k-whisky-800.webp","dryck:whisky"],["Skandinavisk glasdesign","Stil","assets/k-skandi-800.webp","stil:skandinavisk"],["Konsten att dricka vin","Vin","assets/k-vin-800.webp","dryck:vin"],["Vardagsfavoriter","Vardag","assets/k-vardag-800.webp","tillfalle:vardag"],["Modern cocktailkultur","Cocktail","assets/k-cocktail-800.webp","dryck:cocktail"],["Kristallurvalet","Egenskap","assets/k-kristall-800.webp","egenskap:kristall"]];
const I={
 guide:'<svg viewBox="0 0 48 48"><path d="M16 44h16M24 44V30M24 30c-8 0-11-6-11-12 0-5 1-9 2-12h18c1 3 2 7 2 12 0 6-3 12-11 12z"/><path d="M14 20h20"/></svg>',
 swipe:'<svg viewBox="0 0 48 48"><rect x="12" y="8" width="20" height="30" rx="4" transform="rotate(-8 22 23)"/><rect x="18" y="10" width="20" height="30" rx="4" transform="rotate(8 28 25)"/></svg>',
 wall:'<svg viewBox="0 0 48 48"><path d="M6 42h36M10 42V22h6v20M21 42V12h6v30M32 42V28h6v14"/></svg>',
 table:'<svg viewBox="0 0 48 48"><ellipse cx="24" cy="26" rx="18" ry="8"/><circle cx="12" cy="26" r="3"/><circle cx="24" cy="30" r="3"/><circle cx="36" cy="26" r="3"/><circle cx="24" cy="22" r="3"/></svg>',
 bar:'<svg viewBox="0 0 48 48"><path d="M14 10h20l-2 26H16zM16 22h16M20 42h8"/></svg>',
 box:'<svg viewBox="0 0 48 48"><path d="M6 16l18-8 18 8v18l-18 8-18-8zM6 16l18 8 18-8M24 24v18"/></svg>',
 gift:'<svg viewBox="0 0 48 48"><rect x="8" y="18" width="32" height="24" rx="2"/><path d="M6 18h36M24 18v24M24 18c-4-8-12-8-12-3s8 3 12 3c4 0 12 2 12-3s-8-5-12 3"/></svg>',
 home:'<svg viewBox="0 0 48 48"><path d="M8 40V18L24 8l16 10v22zM18 40V28h12v12"/></svg>'
};
const TOOLS=[["glasguiden","guide","Glasguiden","Flera drycker och stilar. Ett glas för varje."],["upptack","swipe","Glas-swipe","Swipea själv eller tillsammans med vänner."],["dukning","table","Dukningsstudion","Duka i 3D, gå runt bordet och skriv placeringskort."],["glasskap","home","Mitt glasskåp","Dina glas, listor och ersättningar."]];

/* ---------- För dig, senast visade ---------- */
function renderRecent(){
  const L=S.recent.map(id=>byId[id]).filter(Boolean);
  $("#recentWrap").hidden=L.length<2;
  $("#recent").innerHTML=L.map(p=>card(p)).join("");
}
function renderForDig(){
  const prof=S.profile;
  if(!prof){
    $("#forDigTitle").textContent="Glas som passar din smak.";
    $("#forDigCta").textContent="Swipea fram din stil";
    $("#forDigLead").textContent="Svep några glas i Glas-swipe eller svara på Glasguiden, så visar vi glas som passar just dig här. Under tiden: några av våra favoriter.";
    $("#forDigBody").innerHTML=`<div class="row-scroll">${[...P].sort((a,b)=>b.pop-a.pop).slice(0,4).map(p=>card(p)).join("")}</div>`;
    return;
  }
  $("#forDigLead").textContent="";
  $("#forDigTitle").textContent="För dig, "+prof.name.toLowerCase()+".";
  $("#forDigCta").textContent="Swipea igen";
  const recs=recommend(4);
  $("#forDigBody").innerHTML=`<p class="reason">${I.swipe.replace('<svg','<svg width="18" height="18" style="stroke:var(--accent);fill:none;stroke-width:2"')} Utifrån din stil: ${esc(prof.summary)}</p><div class="row-scroll">${recs.map(r=>card(r.p,r.why)).join("")}</div>`;
}
/* Rekommendationer från smakprofil, favoriter och sparade svar */
function recommend(n=3,exclude=[]){
  const w=(S.profile&&S.profile.w)||{};
  const favSet=new Set(S.favs);
  const ownedShapes=new Set(S.owned.map(o=>o.shape));
  return P.filter(p=>!exclude.includes(p.id)).map(p=>{
    let s=p.pop*.05;const why=[];
    p.style.forEach(st=>{if(w["s:"+st]){s+=w["s:"+st];}});
    p.drinks.forEach(d=>{if(w["d:"+d])s+=w["d:"+d]*.8});
    if(w["t:"+tier(p)])s+=w["t:"+tier(p)]*.6;
    if(p.props.includes("fargat")&&w["c:farg"])s+=w["c:farg"];
    if(!p.props.includes("fargat")&&w["c:klar"])s+=w["c:klar"]*.5;
    const topStyle=p.style.filter(st=>(w["s:"+st]||0)>0).sort((a,b)=>w["s:"+b]-w["s:"+a])[0];
    if(topStyle)why.push("passar din "+STYLEADJ[topStyle]+" stil");
    if(favSet.has(p.id)){s-=1.5}
    if(ownedShapes.has(p.shape)){s-=2}else if(S.owned.length){why.push("kompletterar ditt glasskåp")}
    if(S.finder&&(S.finder.drinks||[S.finder.drink]).some(d=>p.drinks.includes(d)||p.cat===d||(d==="rott"||d==="vitt")&&p.cat==="vin")){s+=1.5;why.push("passar det du dricker")}
    return {p,s,why:why.slice(0,2).join(" och ").replace(/^./,c=>c.toUpperCase())};
  }).sort((a,b)=>b.s-a.s).slice(0,n);
}
const STYLEADJ={skandinavisk:"skandinaviska",klassisk:"klassiska",modern:"moderna",fargstark:"färgstarka",vintage:"vintageinspirerade",lyx:"lyxiga",rustik:"rustika"};
const tier=p=>per(p)<170?"low":per(p)<300?"mid":"high";

/* ---------- Säsong ---------- */
/* Från och med datum (månad och dag): etikett, tillfället i Dukningsstudion, rubrik, text, bild, och namnet i megamenyn.
   En bild per säsong. Megamenyn visar samma bild, eftersom det är samma erbjudande. Gå runt bordet i 3D läggs till efter texten */
const SEASONCAL=[
 [101,"Vinter","middag","Vinterns middagar","Vin, vatten och bubbel per kuvert, och karaffen mitt på bordet.","sa-vinter","en vintermiddag"],
 [215,"Påsk och vår","middag","Vårens middagar","Ljusa viner och färgade vattenglas.","sa-var","en vårmiddag"],
 [601,"Midsommar","midsommar","Midsommarbordet","Tumblers i färg, bubbel och små glas till snapsen.","sa-midsommar","midsommar"],
 [627,"Sommar","midsommar","Sommarens långbord","Tumblers i färg, bubbel och små glas till snapsen.","sa-midsommar","ett långbord"],
 [801,"Kräftskiva","krafta","Kräftskivan","Öl, snaps och vatten i tåliga glas.","sa-krafta","en kräftskiva"],
 [1001,"Höst","middag","Höstens middagar","Rött vin i stora kupor, vatten bredvid och en karaff mitt på bordet.","sa-host","en höstmiddag"],
 [1101,"Julbord","julbord","Ett julbord för tolv","Vin, bubbel och vatten per kuvert, och karaffen mitt på bordet.","sa-jul","ett julbord"],
 [1226,"Nyår","nyar","Nyårsbordet","Bubbel till skålen, drinkar och vatten per kuvert.","sa-vinter","nyår"]];
const seasonNow=(d=new Date())=>{const n=(d.getMonth()+1)*100+d.getDate();return SEASONCAL.filter(s=>s[0]<=n).pop()};
function renderSeason(){
  const [,tag,k,title,lead,pic]=seasonNow(),s=[tag,k,title,lead+" Gå runt bordet i 3D och byt det du vill.",pic];
  $("#season").innerHTML=`<div class="ph"><img src="assets/${s[4]}.webp" alt="" loading="lazy"></div><div class="txt"><span class="mono">Säsongen · ${s[0]}</span><h2>${s[2]}.</h2><p class="lead">${s[3]}</p><div><a class="btn btn-ink" href="dukning/" data-season="${s[1]}">Gå till bordet</a></div></div>`;
}
document.addEventListener("click",e=>{const s=e.target.closest("[data-season]");if(s){pendingSeason=s.dataset.season;pendingGuests=+s.dataset.gaster||0}});
let pendingSeason=null,pendingGuests=0;
/* Årtalet i sidfoten följer kalendern */
{const y=new Date().getFullYear(),c=$("#copyY");if(c&&y>2026)c.textContent=c.textContent.replace("2026",y)}
/* Knapparna i scenen Från dryck till glas följer med när exempelglasen byts ut */
$$('.show-ch a[href^="glas/"]').forEach(a=>{const id=a.getAttribute("href").split("/")[1];if(byId[id])return;const p=slot(id);if(!p){a.setAttribute("href","handla/");a.firstChild.textContent="Se alla glas ";return}a.setAttribute("href","glas/"+p.id+"/");a.firstChild.textContent="Se "+p.name+" "});

/* ---------- Handla: filter som går att kombinera ---------- */
const FACETS=[
 ["dryck","Dryck",[["vin","Vin"],["champagne","Champagne"],["whisky","Whisky"],["cocktail","Cocktail"],["vatten","Vatten"],["kaffe","Kaffe"],["te","Te"],["ol","Öl"],["dessert","Dessert"],["karaff","Karaffer"]],p=>[...p.drinks,p.cat]],
 ["tillfalle","Tillfälle",[["vardag","Vardag"],["middag","Middagsbjudning"],["fest","Fest"],["hemmabar","Hemmabar"],["frukost","Frukost"],["present","Present"]],p=>p.occ],
 ["stil","Stil",Object.entries(STYLEN),p=>p.style],
 ["egenskap","Egenskap",Object.entries(PROPS),p=>p.props],
 ["niva","Prisnivå",[["low","Vardag, under 170 kr per glas"],["mid","Design, 170 till 300 kr"],["high","Premium, över 300 kr"]],p=>[tier(p)]],
 ["volym","Volym",[["s","Under 20 cl"],["m","20 till 40 cl"],["l","Över 40 cl"]],p=>[p.vol<20?"s":p.vol<=40?"m":"l"]],
 ["antal","Antal i förpackningen",[],p=>[String(p.pack)]],
 ["aktuellt","Aktuellt",[["nytt","Nyheter"],["rea","Erbjudanden"]],p=>[p.isNew&&"nytt",p.was&&"rea"].filter(Boolean)],
 ["marke","Märke",[],p=>p.brand?[p.brand]:[]],
 ["land","Tillverkad i",[],p=>p.origin?[p.origin]:[]],
 /* Kommer från sökningen: högsta pris per glas och glasets form. Visas som filter man kan ta bort */
 ["pris","Pris",[],p=>[...F.pris].filter(v=>p.cat==="karaff"?F.dryck.has("karaff")&&p.price<=+v:per(p)<=+v)],
 ["form","Form",[],p=>[p.shape]],
 /* Hela serien, från produktsidan. Samma serienamn hos två märken blandas inte */
 ["serie","Serie",[],p=>p.series?[serK(p)]:[]]
];
const serK=p=>(p.brand?p.brand+" ":"")+p.series;
const FLABEL=(k,v)=>k==="serie"?"Serien "+qn(v):k==="pris"?"Max "+kr(+v)+" per glas":k==="form"?SHNAME[v]||v:null;
/* Märken och förpackningar hämtas från glasen varje gång butiken ritas, så filtren kommer av sig själva när riktiga glas läggs in */
function dataOpts(){const n=FMAP.antal[2];n.length=0;[...new Set(P.map(p=>p.pack))].sort((a,b)=>a-b).forEach(x=>n.push([String(x),x+" st"]));
  const o=FMAP.marke[2];o.length=0;[...new Set(P.map(p=>p.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"sv")).forEach(b=>o.push([b,b]));
  const l=FMAP.land[2];l.length=0;[...new Set(P.map(p=>p.origin).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"sv")).forEach(x=>l.push([x,x]))}
const FMAP=Object.fromEntries(FACETS.map(f=>[f[0],f]));
const F={};FACETS.forEach(f=>F[f[0]]=new Set());
/* Bara kategorier, kollektioner och genvägar som har glas visas. Sortimentet avgör, så inget behöver ändras när riktiga glas läggs in.
   "Glas i set" är den vanligaste förpackningen med fyra glas eller fler */
const hasGo=g=>{const [t,...f]=g.split(":");return P.some(p=>FMAP[t][3](p).includes(f.join(":")))};
const catsNow=()=>CATS.filter(c=>hasGo("dryck:"+c[0]));
const SETP=(n=>Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||"4")(P.reduce((n,p)=>(p.pack>3&&(n[p.pack]=(n[p.pack]||0)+1),n),{}));
$("#cats").innerHTML=catsNow().map((c,i)=>`<a class="cat rv d${i%3}" href="${shopHref("dryck:"+c[0])}" data-go="dryck:${c[0]}"><img src="${c[3]}" srcset="${c[3].replace(/(-800)?\.webp/,"-560.webp")} 560w, ${c[3].replace(/(-800)?\.webp/,"-800.webp")} 800w${c[3].includes("-800")?"":`, ${c[3]} 1344w`}" sizes="(max-width:640px) ${c[3].includes("-800")?"46vw, 30vw":"100vw, 50vw"}" alt="" loading="lazy"><span class="t"><b>${c[1]}</b><small>${c[2]}</small></span></a>`).join("");
$("#miniCats").innerHTML=`<span class="mono">Eller välj efter</span>`+[["egenskap:kristall","Kristallglas"],["egenskap:munblast","Handgjort glas"],["egenskap:fargat","Färgat glas"],["antal:"+SETP,"Glas i set"],["tillfalle:present","Presenter"],["stil:vintage","Vintage"]].filter(c=>hasGo(c[0])).map(c=>`<a href="${shopHref(c[0])}" data-go="${c[0]}">${c[1]}</a>`).join("");
$("#collections").innerHTML=COLL.filter(c=>hasGo(c[3])).map((c,i)=>`<a class="coll rv d${i%3}" href="${shopHref(c[3])}" data-go="${c[3]}"><img src="${c[2]}" srcset="${c[2].replace("-800","-560")} 560w, ${c[2]} 800w" sizes="(max-width:640px) 62vw, 30vw" alt="" loading="lazy"><span class="t"><span class="mono">${c[1]}</span><b>${c[0]}</b></span></a>`).join("");
/* Valda filter ligger kvar när sidan laddas om. En ensam kategori står i adressen i stället */
const keepF=()=>{try{sessionStorage.setItem("skal-filter",JSON.stringify(Object.fromEntries(FACETS.map(f=>[f[0],[...F[f[0]]]]))))}catch(e){}};
function loadF(){try{const nav=performance.getEntriesByType("navigation")[0];if(!nav||!/reload|back_forward/.test(nav.type)||!/^(handla$|p-)/.test(keyOf(location.href)||""))return; /* också på ett glas som öppnats ur butiken */
  const o=JSON.parse(sessionStorage.getItem("skal-filter")||"{}");FACETS.forEach(([k,,opts])=>(Array.isArray(o[k])?o[k]:[]).forEach(v=>{if(!opts.length||opts.some(x=>x[0]===v))F[k].add(String(v))}));if(shopOne())FACETS.forEach(x=>F[x[0]].clear())}catch(e){}}
dataOpts();loadF();
const SORTS=["rek","pop","new","low","per","high"];
let sortBy="rek", facetsOpen=false;
/* Sorteringen och de filter man har öppnat ligger kvar medan man handlar */
try{const x=sessionStorage.getItem("skal-sortera");if(SORTS.includes(x)){sortBy=x;$("#sort").value=x}}catch(e){}
const fcOpen=new Set(["dryck","tillfalle","niva"]);
$("#facets").addEventListener("toggle",e=>{const k=e.target.dataset&&e.target.dataset.f;if(k)fcOpen[e.target.open?"add":"delete"](k)},true);
const CATINTRO={
 kristall:["Kristallglas","Klart, tunt och klingande.","Kristallglas är klarare och kan blåsas tunnare än vanligt glas. Om glaset tål diskmaskin står på varje produktsida."],
 vin:["Vinglas","En form för varje vin.","En bred kupa för röda viner med mycket doft, en smalare tulpan för vitt och rosé. Två former räcker långt."],
 champagne:["Champagneglas","Glas för fest och middag.","Flöjten håller bubblorna längst, skålen är festligast och ett vitvinsglas ger mest doft. Välj efter hur du skålar."],
 whisky:["Whiskyglas","Glas med rätt näsa.","Ett tulpanformat provglas samlar doften. En tumbler passar is och drinkar."],
 cocktail:["Cocktailglas","Glas till hemmabaren.","Nick & Nora för martini och sours, highball för long drinks, coupe för allt som skakas."],
 vatten:["Vardagsglas","Glas du tar fram varje dag.","Till vatten, saft och allt annat. Under filtret Egenskap ser du vilka som tål diskmaskin och går att stapla."],
 kaffe:["Kaffeglas och koppar","Kaffe man vill titta på.","Dubbelväggat glas håller värmen och visar lagren i en latte. Stengods för den som vill ha tyngd i handen."],
 te:["Tekoppar och teglas","Se teet ta färg.","Värmetåligt glas visar teets färg, och fatet tar droppar och tepåse."],
 ol:["Ölglas","Rätt glas lyfter ölet.","En tulpan samlar humlens doft och håller skummet. Bra till IPA och belgiska öl."],
 dessert:["Dessertglas","Servera dessert med stil.","Låg fot och bred skål, så syns desserten och skeden når ända ner."],
 nytt:["Nyheter","Nytt i sortimentet.","Glas som kommit in den senaste tiden.[[v: Priserna är exempel i visningsversionen.|]]"],
 rea:["Erbjudanden","Glas till sänkt pris.","Det överstrukna priset är det lägsta under de 30 dagarna före sänkningen.[[v: Priserna är exempel i visningsversionen.|]]"],
 karaff:["Karaffer och kannor","Ge vinet luft.","En bred botten låter vinet andas. En karaff på bordet gör vatten till en del av dukningen."]
};
function matchF(p,skip){return FACETS.every(([k,,,get])=>k===skip||!F[k].size||(k==="egenskap"?[...F[k]].every(v=>get(p).includes(v)):get(p).some(v=>F[k].has(v))))}
function activeCount(){return FACETS.reduce((a,f)=>a+F[f[0]].size,0)}
function shopSlug(){const only=activeCount()===1?FACETS.map(f=>[f[0],[...F[f[0]]][0]]).find(x=>x[1]):null;return only&&CATSLUG[only[0]+":"+only[1]]?[CATSLUG[only[0]+":"+only[1]],only[1]]:null}
function shopOne(){const x=shopSlug();return x?CATINTRO[x[1]]:null}
function renderShop(){
  const sl=shopSlug(),slug=sl?sl[0]:null,one=sl?CATINTRO[sl[1]]:null;
  // Adressen följer en ensam kategori, så att länken går att dela
  if(curView==="handla"&&!modal.classList.contains("open")&&(keyOf(location.href)||"").startsWith("handla")){
    const u=urlFor(slug?"handla/"+slug:"handla");if(location.href!==u){history.replaceState(null,"",u);if(slug)track("view_item_list",{item_list_id:slug,item_list_name:one?one[0]:slug})}
    document.title=one?one[0]+" · SKÅL & CO":"SKÅL & CO · Handla glas";
  }
  if(curView==="handla")keepF();
  $("#shopKicker").textContent=one?"Handla · "+one[0]:"Handla";
  $("#shopTitle").textContent=one?one[0]+". "+one[1]:"Handla som du vill.";
  $("#shopLead").textContent=one?one[2]:"Kombinera dryck, tillfälle, stil, egenskaper, prisnivå och storlek. Eller beskriv vad du letar efter i sökfältet.";
  dataOpts();
  $("#facets").innerHTML=`<div class="f-top"><h2>Filter</h2><button type="button" class="icon-btn" data-fshow aria-label="Stäng"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`+FACETS.map(([k,label,all,get])=>{
    /* Val som inget glas i sortimentet har visas inte alls */
    const opts=all.filter(([v])=>F[k].has(v)||P.some(p=>get(p).includes(v)));if(!opts.length||["pris","form","serie"].includes(k))return "";
    return `<details data-f="${k}" ${F[k].size||fcOpen.has(k)?"open":""}><summary>${label}${F[k].size?` · ${F[k].size}`:""}</summary><div class="fl">${opts.map(([v,l])=>{const n=P.filter(p=>matchF(p,k)&&get(p).includes(v)).length;return `<button data-fk="${k}" data-fv="${esc(v)}" aria-pressed="${F[k].has(v)}" ${!n&&!F[k].has(v)?"disabled":""}><span${k==="marke"?" data-notr":""}>${esc(l)}</span><small>${n}</small></button>`}).join("")}</div></details>`}).join("")
    +`<p class="note" style="margin-top:16px">Varumärken hittar du under <a href="varumarken/">Varumärken A till Ö</a>.</p><div class="f-foot"><button type="button" class="btn btn-ink f-show" data-fshow>Visa ${(n=>n+(n===1?" produkt":" produkter"))(P.filter(p=>matchF(p)).length)}</button></div>`;
  $("#facets").classList.toggle("open",facetsOpen);
  const act=[];FACETS.forEach(([k,,opts])=>F[k].forEach(v=>act.push([k,v,FLABEL(k,v)||(opts.find(o=>o[0]===v)||[,v])[1]])));
  $("#activeF").innerHTML=act.map(([k,v,l])=>`<span class="ichip"${k==="marke"?" data-notr":""}>${esc(l)}<button data-fx="${k}~${esc(v)}" aria-label="Ta bort filtret: ${esc(l)}">×</button></span>`).join("")+(act.length>1?`<button class="small-btn" data-fclear>Rensa alla</button>`:"");
  $("#fToggle").textContent="Filter"+(act.length?` (${act.length})`:"");
  let list=P.filter(p=>matchF(p));
  const recScore=Object.fromEntries(recommend(P.length).map((r,i)=>[r.p.id,P.length-i]));
  const s={rek:(a,b)=>recScore[b.id]-recScore[a.id],pop:(a,b)=>b.pop-a.pop,new:(a,b)=>(!!b.isNew-!!a.isNew)||(b.pop-a.pop),low:(a,b)=>a.price-b.price,per:(a,b)=>per(a)-per(b),high:(a,b)=>b.price-a.price}[sortBy];
  list.sort(s);if(sortBy==="rek"&&list.length>3)list=varva(list,S.profile||S.finder||S.owned.length||S.favs.length?5:24);list=stockFirst(list);
  $("#count").textContent=list.length+(list.length===1?" produkt":" produkter");
  $("#products").innerHTML=list.length?list.map((p,i)=>card(p,"",i<2)).join("")+shopTip():`<div class="empty-grid">${one&&!hasGo(CATPAGE[slug].join(":"))?"Vi har inget här just nu. Se våra favoriter så länge, eller fråga glassommelieren.":"Inget glas matchar alla filter. Ta bort ett filter, eller fråga glassommelieren."}</div>`;
  tipGlas();
  /* Få träffar är ingen återvändsgränd: visa våra par till dem och glas ur samma serier, eller favoriterna när inget matchar */
  const par=list.length&&list.length<4?[...new Set(list.flatMap(p=>PAIRS[p.cat]||[]).map(slot).filter(Boolean))]:[],
    near=(list.length?[...new Set([...par,...(par.length?P.filter(p=>[...list,...par].some(x=>sameSer(x,p))):[])])]:[...P].sort((a,b)=>b.pop-a.pop)).filter(p=>inStock(p)&&!list.includes(p)).slice(0,4);
  $("#mera").hidden=!near.length;$("#meraH").textContent=list.length?"Passar ihop med det här":"Våra favoriter";$("#meraP").innerHTML=near.map(p=>card(p)).join("");
}
function facetsShow(on){facetsOpen=on;$("#facets").classList.toggle("open",on);$("#fToggle").setAttribute("aria-expanded",String(on));
  const s=on&&fSheet.matches,el=$("#facets");document.documentElement.classList.toggle("lock-f",s);
  if(s){el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");$(".f-top .icon-btn",el).focus({preventScroll:true})}else{el.removeAttribute("role");el.removeAttribute("aria-modal")}}
/* På mobil är filtret en panel underifrån, så att glasen ligger kvar där de var. Större skärmar visar det i sidan */
const fSheet=matchMedia("(max-width:760px)");
const fSheetOpen=()=>facetsOpen&&fSheet.matches&&$("#facets").classList.contains("open");
fSheet.addEventListener("change",()=>{if(facetsOpen)facetsShow(false)});
$("#facets").addEventListener("keydown",e=>{if(!fSheetOpen())return;
  if(e.key==="Escape"){e.stopPropagation();facetsShow(false);$("#fToggle").focus();return}
  if(e.key!=="Tab")return;const L=$$("button:not([disabled]),summary,a[href]",e.currentTarget).filter(x=>x.offsetParent);const a=L[0],z=L[L.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
document.addEventListener("click",e=>{if(!fSheetOpen())return;const t=e.target;if(t.closest("#facets a[href]"))facetsShow(false);else if(!t.closest("#facets")){/* Det mörka utanför är inte sidan: trycket stänger bara panelen */e.preventDefault();e.stopPropagation();facetsShow(false)}},true);
$("#facets").addEventListener("click",e=>{if(e.target.closest("[data-fshow]")){facetsShow(false);const t=$("#fToggle");t.focus({preventScroll:true});t.scrollIntoView({block:"start",behavior:reduce?"auto":"smooth"});return}
  const b=e.target.closest("[data-fk]");if(!b)return;const set=F[b.dataset.fk],v=b.dataset.fv;set.has(v)?set.delete(v):(set.add(v),track("filter_apply",{filter:b.dataset.fk,value:v}));refocus($("#facets"),renderShop)});
$("#activeF").addEventListener("click",e=>{const x=e.target.closest("[data-fx]");if(x){const [k,...r]=x.dataset.fx.split("~");F[k].delete(r.join("~"));renderShop()}if(e.target.closest("[data-fclear]")){FACETS.forEach(f=>F[f[0]].clear());renderShop()}});
$("#fToggle").addEventListener("click",()=>facetsShow(!facetsOpen));
$("#sort").addEventListener("change",e=>{sortBy=e.target.value;try{sessionStorage.setItem("skal-sortera",sortBy)}catch(x){}renderShop()});
function go(str){const [t,...r]=str.split(":"),f=r.join(":");if(FMAP[t]){FACETS.forEach(x=>F[x[0]].clear());F[t].add(f);sortBy=$("#sort").value}}
/* Länkar byter sida själva (se klicklyssnaren ovan), så att bakåtknappen går kategori för kategori */
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(!g)return;go(g.dataset.go);closeMega();if(g.tagName!=="A"){goto("handla");if(curView==="handla")renderShop()}});

/* ---------- Varumärken A till Ö ---------- */
const BRANDS=[["Baccarat","Frankrike","Lyx och dramatisk kristall sedan 1764."],["Bormioli Rocco","Italien","Tåliga vardagsglas för hem och restaurang."],["Broste Copenhagen","Danmark","Nordisk form med jordnära färger."],["Eva Solo","Danmark","Funktionell skandinavisk design."],["Ferm Living","Danmark","Mjuka former och dova färger."],["Frederik Bagger","Danmark","Munblåst kristall med modern profil."],["Georg Jensen","Danmark","Dansk design med lång historia."],["Holmegaard","Danmark","Klassiskt danskt glas sedan 1825."],["Iittala","Finland","Sammanhängande serier för vardagen."],["Kosta Boda","Sverige","Konstglas och färg från Småland."],["Libbey","USA","Bar- och vardagsglas i stor bredd."],["LSA International","Storbritannien","Munblåst glas med fin materialkänsla."],["Luigi Bormioli","Italien","Hållbart kristallglas för vin och bar."],["Magnor","Norge","Norskt glas med enkla linjer."],["Maison Balzac","Australien","Färg, personlighet och lekfulla former."],["Nachtmann","Tyskland","Slipad kristall och mönster."],["Nude","Turkiet","Modern minimalistisk kristall."],["Orrefors","Sverige","Hantverk och designhistoria sedan 1898."],["Pasabahçe","Turkiet","Brett sortiment till bra pris."],["RCR Cristalleria Italiana","Italien","Kristall för vardag och fest."],["Riedel","Österrike","Glas formade efter druvan."],["Serax","Belgien","Konstnärliga samarbeten och ovanliga former."],["Spiegelau","Tyskland","Tunt och tåligt, även för öl."],["Waterford","Irland","Slipad kristall och exklusiva presenter."],["Zwiesel Glas","Tyskland","Slagtåligt glas för proffs och hem."]];
/* Märkena på sidan: de vi säljer, med antal glas. I visningsversionen också de som visar hur sidan blir.
   När butiken är öppen visas bara märken som finns i sortimentet, så att ingen tror att vi säljer något vi inte har */
const brandN=n=>P.filter(p=>p.brand===n).length;
function brandAll(){const own=[...new Set(P.map(p=>p.brand).filter(Boolean))],B=BRANDS.filter(b=>!LIVE||own.includes(b[0]));
  return [...B,...own.filter(n=>!BRANDS.some(b=>b[0]===n)).map(n=>[n,"",""])].sort((a,b)=>a[0].localeCompare(b[0],"sv"))}
function renderBrands(){
  const all=brandAll(),letters=[...new Set(all.map(b=>b[0][0].toUpperCase()))];
  $("#brandIdx").innerHTML="ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ".split("").map(l=>letters.includes(l)?`<a href="varumarken/" data-letter="${l}">${l}</a>`:`<span>${l}</span>`).join("");
  $("#brandList").innerHTML=letters.map(l=>`<section class="bgroup" id="b-${l}"><h2 class="bg-h">${l}</h2><div class="bgrid">${all.filter(b=>b[0][0].toUpperCase()===l).map(b=>{const w=S.watches.some(x=>x.brand&&x.series===b[0]);const n=brandN(b[0]);return `<div class="bcard"><div><b data-notr>${esc(b[0])}</b>${b[1]?`<span class="mono">${esc(b[1])}</span>`:""}${b[2]?`<p>${esc(b[2])}</p>`:""}</div>${n?`<a class="small-btn" href="handla/" data-go="marke:${esc(b[0])}">Se glasen (${n})<span class="sr-only"> från ${esc(qn(b[0]))}</span></a>`:""}<button class="small-btn" data-bwatch="${esc(b[0])}" aria-pressed="${w}">${w?"Bevakas":"Bevaka"}</button></div>`}).join("")}</div></section>`).join("");
}
document.addEventListener("click",e=>{
  const l=e.target.closest("[data-letter]");if(l){e.preventDefault();const g=$("#b-"+l.dataset.letter);if(g)g.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});return}
  const w=e.target.closest("[data-bwatch]");if(w){const n=w.dataset.bwatch,i=S.watches.findIndex(x=>x.brand&&x.series===n);if(i>=0){S.watches.splice(i,1);toast("Bevakningen av "+qn(n)+" är borttagen")}else{S.watches.push({series:n,brand:true,snap:watchSnap(P.filter(p=>p.brand===n)),ts:Date.now()});toast("Du bevakar nu "+qn(n)+". Det ligger i Mitt glasskåp.")}save();refocus($("#brandList"),renderBrands)}
});

/* ---------- Megameny ---------- */
const mega=$("#mega"),megaBtn=$("#megaBtn");let megaT=0;
function renderMega(){
  const trend=[...P].sort((a,b)=>b.pop-a.pop).slice(0,2);
  mega.innerHTML=`<div class="mega-in">
  <div><span class="mono">Kategorier</span><ul><li><a href="handla/">Hela sortimentet</a></li>${catsNow().map(c=>`<li><a href="${shopHref("dryck:"+c[0])}" data-go="dryck:${c[0]}">${c[1]}</a></li>`).join("")}</ul></div>
  <div><span class="mono">Handla efter</span><ul>${[["tillfalle:middag","Middagsbjudning"],["tillfalle:hemmabar","Hemmabar"],["tillfalle:present","Presenter"],["stil:skandinavisk","Skandinavisk stil"],["stil:lyx","Modern lyx"],["egenskap:kristall","Kristallglas"],["egenskap:munblast","Handgjort glas"],["egenskap:fargat","Färgat glas"],["antal:"+SETP,"Glas i set"]].filter(x=>hasGo(x[0])).map(x=>`<li><a href="${shopHref(x[0])}" data-go="${x[0]}">${x[1]}</a></li>`).join("")}</ul></div>
  <div><span class="mono">Kollektioner</span><ul>${COLL.filter(c=>hasGo(c[3])).map(c=>`<li><a href="${shopHref(c[3])}" data-go="${c[3]}">${c[0]}</a></li>`).join("")}<li><a href="set/">Färdiga set</a></li><li><a href="varumarken/">Varumärken A till Ö</a></li><li><a href="hitta/">Hitta ditt glas</a></li></ul></div>
  <div class="mega-feat"><a class="mega-card" href="dukning/" data-season="${seasonNow()[2]}"><img src="assets/${seasonNow()[5]}-800.webp" alt="" loading="lazy"><span><span class="mono">Säsongen</span><b>Duka ${seasonNow()[6]} på tio minuter</b></span></a>
   <span class="mono" style="display:block;margin:16px 0 8px">Våra favoriter</span>${trend.map(p=>`<a class="mega-p" href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt=""><span><b>${esc(p.name)}</b><small>${kr(p.price)}</small></span></a>`).join("")}</div></div>`;
}
function openMega(on){mega.hidden=!on;megaBtn.setAttribute("aria-expanded",String(on));nav.classList.toggle("mega-open",on);if(on)renderMega();onScroll()}
function closeMega(){if(!mega.hidden)openMega(false)}
let megaAt=0;
megaBtn.addEventListener("click",e=>{if(!mega.hidden&&e.detail&&Date.now()-megaAt<600)return;const on=mega.hidden;openMega(on);if(on&&!e.detail){const a=$("a",mega);if(a)a.focus()}});
mega.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const L=$$("a",mega);if(!L.length)return;
  if(e.shiftKey&&document.activeElement===L[0]){e.preventDefault();megaBtn.focus()}
  else if(!e.shiftKey&&document.activeElement===L[L.length-1]){e.preventDefault();closeMega();const all=$$(".nav a[href],.nav button").filter(x=>x.offsetParent!==null),i=all.indexOf(megaBtn);(all[i+1]||megaBtn).focus()}});
const megaLi=megaBtn.parentElement;
if(matchMedia("(hover:hover)").matches){
  megaLi.addEventListener("mouseenter",()=>{clearTimeout(megaT);megaT=setTimeout(()=>{if(mega.hidden){megaAt=Date.now();openMega(true)}},120)});
  nav.addEventListener("mouseleave",()=>{clearTimeout(megaT);megaT=setTimeout(closeMega,220)});
  mega.addEventListener("mouseenter",()=>clearTimeout(megaT));
}
mega.addEventListener("click",e=>{if(e.target.closest("a"))closeMega()});

/* ---------- Nyhetsbrev ---------- */
document.addEventListener("submit",e=>{const f=e.target.closest("[data-news]");if(!f)return;e.preventDefault();const em=$("input",f).value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast("Skriv en giltig e-postadress");$("input",f).focus();return}newsSend(f,em)});
/* Anmälan till nyhetsbrevet. Säg aldrig att någon är anmäld förrän tjänsten har svarat */
const NEWS_URL={{js_brev}};
/* Skickar till mottagaren (mottagare/README.md). Bara ett svar med ok:true räknas som mottaget. text/plain gör att webbläsaren skickar direkt utan att fråga först, vilket Google Apps Script inte kan svara på.
   nej:true ger också svaret när mottagaren säger nej */
async function sendTo(url,d,nej){const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);
  try{const r=await fetch(url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({...d,sprak:isEn()?"en":"sv"}),signal:c.signal}),j=r.ok?await r.json():null;return j&&(j.ok===true||nej&&j.fel==="nyckel")?j:null}catch(e){return null}finally{clearTimeout(t)}}
async function newsSend(f,em){const b=$("button",f);
  if(NEWS_URL){b.disabled=true;const ok=await sendTo(NEWS_URL,{typ:"brev",epost:em});b.disabled=false;if(!ok){toast("Anmälan kunde inte skickas. Försök igen om en stund.");return}}
  if(!NEWS_URL)S.newsletter=true;save(true);track("sign_up",{method:"nyhetsbrev"});$("input",f).value="";toast(NEWS_URL?"Tack! Titta i din mejl och bekräfta.":"Tack! Visningsversion, så inget utskick görs.")}

/* ---------- Glass Match: jämför upp till fyra glas ----------
   Allt som visas räknas fram ur produktdatan. Saknas en uppgift står det så. */
const MAXCMP=4;
function cmpBar(){$("#cmpTxt").textContent=cmpSet.size+" av "+MAXCMP+" valda";$("#cmpbar").classList.toggle("on",cmpSet.size>0)}
document.addEventListener("change",e=>{const c=e.target.closest("[data-cmp]");if(!c)return;
  if(c.checked){if(cmpSet.size>=MAXCMP){c.checked=false;toast(`Du kan jämföra ${MAXCMP} glas åt gången`);return}cmpSet.add(c.dataset.cmp)}else cmpSet.delete(c.dataset.cmp);
  $$(`[data-cmp="${c.dataset.cmp}"]`).forEach(x=>x.checked=c.checked);
  cmpBar()});
$("#cmpClear").addEventListener("click",()=>{cmpSet.clear();$$("[data-cmp]").forEach(x=>x.checked=false);cmpBar();const h=$(`[data-view="${curView}"] h1`);if(h&&!modal.classList.contains("open")){h.tabIndex=-1;h.focus({preventScroll:true})}});
// Dryckernas namn. "rott" och "vitt" ersätter det allmänna "vin".
const drinkList=p=>{const sub={rott:"rött vin",vitt:"vitt vin"},d=p.drinks;return d.filter(x=>!(x==="vin"&&d.some(y=>sub[y]))).map(x=>sub[x]||(DRINKN[x]||x).toLowerCase())};
const listJoin=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" och "+a[a.length-1];
// Skillnader i ord, bara ur data
function cmpNotes(L){
  const out=[],nm=p=>p.name;
  const most=(f,unit,word,least)=>{const s=[...L].sort((a,b)=>f(b)-f(a));if(f(s[0])===f(s[s.length-1]))return;out.push(`${nm(s[0])} ${word[0]} (${unit(f(s[0]))})${least?`, ${nm(s[s.length-1])} ${word[1]} (${unit(f(s[s.length-1]))})`:""}.`)};
  most(p=>p.vol,v=>cl(v),["rymmer mest","minst"],true);
  most(p=>p.h,v=>cm(v),["är högst","lägst"],true);
  most(p=>p.d,v=>cm(v),["är bredast","smalast"],false);
  const cheap=[...L].sort((a,b)=>per(a)-per(b));if(per(cheap[0])!==per(cheap[cheap.length-1]))out.push(`${nm(cheap[0])} kostar minst per glas (${kr(per(cheap[0]))}).`);
  const yes=L.filter(p=>dish(p)===1),no=L.filter(p=>dish(p)===0),unk=L.filter(p=>dish(p)===null);
  if(yes.length===L.length)out.push("Alla tål diskmaskin enligt tillverkaren.");
  else{if(yes.length)out.push(`${listJoin(yes.map(nm))} tål diskmaskin enligt tillverkaren.`);if(no.length)out.push(`${listJoin(no.map(nm))} ska diskas för hand.`);if(unk.length)out.push(`För ${listJoin(unk.map(nm))} vet vi inte än om glaset tål diskmaskin.`)}
  const common=Object.keys(DRINKN).filter(d=>L.every(p=>p.drinks.includes(d)));
  if(common.length)out.push(`Alla passar till ${listJoin(common.map(d=>DRINKN[d].toLowerCase()))}.`);
  else out.push(L.map(p=>`${nm(p)} är gjort för ${listJoin(drinkList(p))}`).join(". ")+".");
  if(L.length>1&&L.every(p=>p===L[0]||sameSer(p,L[0])))out.push(`Alla hör till serien ${qn(L[0].series)} och passar ihop på bordet.`);
  return out;
}
function openMatch(){
  if(cmpSet.size<2){toast("Välj minst två glas att jämföra");return}
  const L=[...cmpSet].map(id=>byId[id]).filter(Boolean);
  const rows=[
    ["Pris",p=>kr(p.price)],["Pris per glas",p=>kr(per(p))],["Förpackning",p=>p.pack===1?"1 st":p.pack+" st"],
    ["Serie",p=>p.series||"Uppgift saknas"],["Form",p=>SHNAME[p.shape]||p.shape],["Material",p=>p.mat],
    ["Tillverkning",p=>p.props.includes("munblast")?"Munblåst":"Uppgift saknas"],
    ["Volym",p=>cl(p.vol)],["Höjd",p=>cm(p.h)],["Diameter",p=>cm(p.d)],...[["Vikt",weightTxt],["Tillverkningsland",p=>p.origin],["Bly",leadTxt]].filter(([,f])=>L.some(f)).map(([l,f])=>[l,p=>f(p)||"Uppgift saknas"]),
    ["Diskmaskin",p=>dishTxt(p)],
    ["Passar till",p=>{const t=drinkList(p).join(", ");return t?t[0].toUpperCase()+t.slice(1):"Uppgift saknas"}],
    ["Tillfällen",p=>p.occ.map(o=>(FMAP.tillfalle[2].find(x=>x[0]===o)||[,o])[1]).join(", ")],
    ["Stil",p=>p.style.map(x=>STYLEN[x]||x).join(", ")],
    ["Lager",p=>stockTxt(p)]
  ];
  const K=L.filter(inStock),sum=K.reduce((a,p)=>a+p.price,0);
  track("compare_items",{items:L.map(p=>itemOf(p))});
  openModal(`<div class="match"><span class="mono">Jämför glas</span><h2>Sida vid sida.</h2>
    <ul class="match-notes">${cmpNotes(L).map(n=>`<li>${esc(n)}</li>`).join("")}</ul>
    <section class="match-scale" aria-label="Storlek i skala"><div class="wall-ctrl"><div class="chips" id="cmpRef" role="group" aria-label="Jämför storleken mot">${REFS.map(r=>`<button type="button" class="chip" data-cr="${r[0]}">${r[1]}</button>`).join("")}</div>
      <label class="shelf">Hyllhöjd <input type="range" id="cmpShelf" min="10" max="40" value="${cmpShelf}"> <output id="cmpShelfOut">${cmpShelf} cm</output></label></div>
      <div class="wall" id="cmpWall"></div><p class="note"><span id="cmpMore" hidden>Dra i sidled för att se fler.</span> Glasen i skala. Dra i reglaget för att se vilka som får plats på hyllan.[[v: Måtten är exempel i visningsversionen.|]]</p></section>
    <label class="note match-only"><input type="checkbox" id="cmpOnly"> Visa bara det som skiljer</label>
    <div class="match-scroll"><table class="cmptable" style="--n:${L.length}"><thead><tr><th><span class="sr-only">Egenskap</span></th>${L.map(p=>`<td><a href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" alt=""><b>${esc(p.name)}</b></a></td>`).join("")}</tr></thead><tbody>
    ${rows.map(([l,f])=>{const v=L.map(p=>f(p)),diff=new Set(v).size>1;return `<tr class="${diff?"diff":"same"}"><th>${l}</th>${v.map(x=>`<td>${esc(x)}</td>`).join("")}</tr>`}).join("")}
    <tr><th><span class="sr-only">Köp</span></th>${L.map(p=>`<td>${inStock(p)?`<button class="btn btn-ink btn-sm" data-add="${p.id}">Lägg i varukorg</button>`:`<button class="btn btn-ghost btn-sm" disabled>Slut just nu</button>`}</td>`).join("")}</tr></tbody></table></div>
    ${K.length>1?`<div class="match-foot"><span>${K.length===L.length?`Alla ${L.length}`:`${K.length} i lager`}: <b>${kr(sum)}</b></span><button class="btn btn-primary" data-addall="${K.map(p=>p.id).join(",")}">Lägg ${K.length===L.length?"alla":"dem"} i varukorgen</button></div>`:""}</div>`,"Jämför glas","cmp");
  cmpScale(L);
}
/* Glasen i skala i Jämför (förr Glasväggen): mot en hand, en flaska eller en mobil, med hyllans höjd */
let cmpRefK="hand",cmpShelf=28,cmpL=[];
function cmpScale(L){if(L)cmpL=L;const w=$("#cmpWall");if(!w)return;
  $$("#cmpRef [data-cr]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.cr===cmpRefK)));
  w.innerHTML=scaleSvg(cmpL,cmpRefK,cmpShelf);w.onscroll=cmpEdges;cmpEdges()}
function cmpEdges(){const w=$("#cmpWall");if(!w)return;const more=w.scrollWidth>w.clientWidth+4;
  w.classList.toggle("more-r",more&&w.scrollLeft<w.scrollWidth-w.clientWidth-4);w.classList.toggle("more-l",more&&w.scrollLeft>4);
  const h=$("#cmpMore");if(h)h.hidden=!more}
document.addEventListener("click",e=>{const b=e.target.closest("#cmpRef [data-cr]");if(b){cmpRefK=cmpRefK===b.dataset.cr?"":b.dataset.cr;cmpScale()}});
document.addEventListener("input",e=>{if(e.target.id==="cmpShelf"){cmpShelf=+e.target.value;$("#cmpShelfOut").textContent=cmpShelf+" cm";cmpScale()}});

$("#cmpGo").addEventListener("click",openMatch);
// Knappar med data-ask öppnar glassommelieren (Hitta ditt glas)
document.addEventListener("click",e=>{if(e.target.closest("[data-ask]")){if($("#mmenu").classList.contains("open"))closeMenu();openConc()}});
document.addEventListener("change",e=>{if(e.target.id==="cmpOnly")$(".cmptable").classList.toggle("only-diff",e.target.checked)});
document.addEventListener("click",e=>{const a=e.target.closest("[data-addall]");if(!a)return;const all=a.dataset.addall.split(",").filter(id=>byId[id]),ids=all.filter(id=>inStock(byId[id]));ids.forEach(id=>addCart(id,1,true));
  if(ids.length<all.length){ids.length?toastKorg("Slutsålda glas följde inte med. Resten ligger i varukorgen."):toast("Glasen är slut just nu.");return}toastKorg(ids.length===1?byId[ids[0]].name+" ligger i varukorgen":"Alla "+ids.length+" ligger i varukorgen");track("tool_add_all",{tool:a.dataset.tool||"glass-match",count:ids.length})});

/* ---------- Modal med fokusfälla ---------- */
const modal=$("#modal"); let lastFocus=null,lastKey="";
/* Fokus tillbaka dit man kom ifrån. Har sidan ritats om letar vi upp samma glas igen, annars sidans rubrik. */
function focusBack(){
  if(modal.classList.contains("open"))return; // en ny ruta har redan öppnats, till exempel kassan
  const a=document.activeElement;if(a&&a!==document.body&&document.contains(a)&&a.offsetParent!==null&&!modal.contains(a))return;
  let t=lastFocus&&document.contains(lastFocus)&&lastFocus.offsetParent!==null?lastFocus:null;
  if(!t&&lastKey)t=$$(`[data-open="${lastKey}"]`).find(el=>el.offsetParent!==null&&el.matches("a[href],button,[tabindex]"));
  if(!t){t=$(`[data-view="${curView}"] h1`);if(t&&!t.hasAttribute("tabindex"))t.tabIndex=-1}
  if(t)t.focus({preventScroll:true})}
function openModal(html,label,kind){
  if(!modal.classList.contains("open")){lastFocus=document.activeElement;const o=lastFocus&&lastFocus.closest&&lastFocus.closest("[data-open]");lastKey=o?o.dataset.open:kind==="product"?opener:""}
  const box=$(".box",modal),x=$(".x",modal);box.scrollTop=0;
  $("#mbody").innerHTML=html;box.setAttribute("aria-label",label);modal.dataset.kind=kind||"";
  /* Bilden från kortet: klassen ska finnas från början, annars räknas rutan ut två gånger */
  modal.classList.toggle("morph",kind==="product"&&!modal.classList.contains("open")&&morphReady());
  modal.inert=false;modal.classList.add("open");modal.setAttribute("aria-hidden","false");
  /* Markören flyttas när rutan är färdigritad. Har rutan själv valt ett fält ligger markören kvar där */
  /* Den som kommer direkt till ett glas har inte tryckt på något. Då får rutan fokus, inte krysset, som annars ser valt ut */
  queueMicrotask(()=>{if(modal.classList.contains("open")&&!modal.contains(document.activeElement))(lastFocus&&lastFocus!==document.body?x:box).focus()});
}
function closeModal(fromRoute){
  if(!modal.classList.contains("open"))return;
  const wasProduct=modal.dataset.kind==="product";
  /* Den som stänger inloggningen vill inte dela längre. Utan det här delades listan när man loggade in senare */
  if(modal.dataset.kind==="login"&&!AUTH.user)afterLogin=null;
  modal.classList.remove("open");modal.setAttribute("aria-hidden","true");modal.inert=true;
  if(wasProduct&&curView)document.title=viewTitle();
  if(wasProduct&&!fromRoute&&(keyOf(location.href)||"").startsWith("p-")){
    if(openedByUs){openedByUs=false;history.back()}else history.replaceState(null,"",urlFor(curView));
  }
  focusBack();setTimeout(focusBack,120);
}
modal.addEventListener("click",e=>{if(e.target.closest("[data-mclose]"))closeModal()});
function trap(e,box){
  if(e.key!=="Tab")return;
  const f=$$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,summary,[tabindex]:not([tabindex="-1"])',box).filter(el=>el.offsetParent!==null);
  if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&(document.activeElement===a||document.activeElement===box)){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
}
document.addEventListener("keydown",e=>{
  if(conc.classList.contains("open")&&conc.contains(document.activeElement))trap(e,conc);
  else if(modal.classList.contains("open"))trap(e,$(".box",modal));
  else if($("#drawer").classList.contains("open"))trap(e,$("#drawer .panel"));
  else if($("#search").classList.contains("open"))trap(e,$("#search .sbox"));
  /* Mobilmenyn: menyknappen, som också stänger, hör till ringen */
  else if(e.key==="Tab"&&$("#mmenu").classList.contains("open")){const f=[$("#menuBtn"),...$$("a[href],button:not([disabled])",$("#mmenu")).filter(x=>x.offsetParent)],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
});

/* ---------- Smart sök ---------- */
const search=$("#search"), sIn=$("#sIn");
let sFilters=[], sTimer=0, sAbort=null;
function openSearch(on){
  search.classList.toggle("open",on);search.setAttribute("aria-hidden",String(!on));search.inert=!on;
  if(on){prat().catch(()=>{});lastFocus=document.activeElement;sIn.value="";sFilters=[];renderSearch();sIn.focus({preventScroll:true});setTimeout(()=>{if(search.classList.contains("open")&&document.activeElement!==sIn)sIn.focus({preventScroll:true})},60)}
  else if(lastFocus)lastFocus.focus();
}
$("#searchBtn").addEventListener("click",()=>openSearch(true));
search.addEventListener("click",e=>{if(e.target.closest("[data-sclose]"))openSearch(false)});
/* Sökorden gäller hela ord: "vintage" är inte vin och "underbar" är inte bar.
   V() kräver att ordet börjar där, Z står för att ordet också slutar där. */
const Z="(?![a-zåäöé])",V=src=>new RegExp("(?:^|[^a-zåäöé])(?:"+src+")");
/* Druvor, distrikt och drinkar som folk faktiskt skriver. Rött och vitt används också av glassommelieren */
const REDW="rött|röda|rödvin|bourgogne|bordeaux|pinot(?! gri)|barolo|barbaresco|nebbiolo|chianti|sangiovese|cabernet|merlot|syrah|shiraz|malbec|rioja|tempranillo|zinfandel|primitivo|amarone|ripasso|valpolicella|beaujolais|gamay";
const WHITEW="vitt"+Z+"|vita"+Z+"|vitvin|rosé|rosevin|riesling|chablis|chardonnay|(?:^sauvignon|sauvignon blanc)|sancerre|pinot gri|gewürz|grüner|albariño|soave|viognier|moscato";
const VOCAB=[
 ["drink","vin",V("naturvin|orangevin|vin(?:älskare|nörd|kännare|intresserad)|vin(?:er|et|glas|glasen|glaset)?"+Z+"|"+REDW)],["drink","vin",V(WHITEW)],["drink","champagne",V("champagne|bubbel|(?:att |och )skåla (?:med|i)"+Z+"|mousserande|prosecco|cava"+Z+"|sekt"+Z+"|spumante|crémant|cremant|lambrusco|skumpa|nyår|pet ?-?nat")],["drink","whisky",V("shot(?:s|glas)?"+Z+"|islay|single ?malt|scotch|whisk|cognac|konjak|bourbon|calvados|armagnac|grappa|tequila|mezcal|snaps|nubbe|rom"+Z+"|sprit"+Z+"|spriten"+Z)],["drink","cocktail",V("cocktail|drink|martini|gin"+Z+"|sour"+Z+"|spritz|aperol|negroni|mojito|tonic|highball|old fashioned|manhattan|margarita|daiquiri|cosmopolitan|paloma|moscow mule|bloody mary")],["drink","kaffe",V("kaffe|espresso|latte|cappuccino|cortado|macchiato|irish coffee|varm choklad|mugg|kopp(?:ar|en)?"+Z)],["drink","te",V("te"+Z+"|teglas|tekopp|temugg|matcha(?= latte| te(?![a-zåäö])|[?!. ]*$)")],["drink","vatten",V("bägar(?:e|en|na)"+Z+"|vatten|vardag|dricks?glas|juice|saft"+Z+"|läsk|must"+Z+"|julmust|campingglas|mjölk"+Z+"|barn")],["drink","karaff",V("karaff|kanna|kannor")],["drink","ol",V("öl"+Z+"|öl(?:älskare|nörd|kännare|intresserad)|ölglas|ölsejd|ölkrus|sejd(?:el|lar)|ölen"+Z+"|ipa"+Z+"|pilsner|stout|porter"+Z+"|lager"+Z+"|veteöl|pint"+Z+"|ale"+Z)],["drink","dessert",V("dessert|glass"+Z+"|glasskål|panna cotta|efterrätt|mousse|tiramisu|räkcocktail")],
 ["prop","diskmaskin",V("diskmaskin")],["prop","kristall",V("kristall|tunn|tunt"+Z+"|elegant|lätt")],["prop","munblast",V("munblås|handblås|handgjor")],["prop","fargat",V("färg|grön|bärnsten|blå"+Z+"|blåa|blått|rosa|gul(?:a|t)?"+Z+"|turkos|lila|svart|orange")],["prop","stapelbart",V("stapel|stapla")],["prop","dubbelvaggat",V("dubbelvägg|håll(?:a|er) (?:\\S+ )?varm|håll(?:a|er) värmen")],
 ["style","skandinavisk",V("skandinav|nordisk")],["style","vintage",V("vintage|retro|1920")],["style","lyx",V("lyx|exklusiv")],["style","rustik",V("rustik")],["style","modern",V("modern")],
 ["occ","present",V("present|gåva|gåvor|julklapp|bröllop|födelsedag|jubileum|jubilar|(?:till|åt) (?:min |mina |mitt |en |vår |våra )?(?:svärmor|svärfar|svärföräldrar|mamma|pappa|mor|far|föräldrar|syster|bror|mormor|morfar|farmor|farfar|moster|faster|dotter|son|vän|vänner|väninna|granne|kollega|chef|fru|man|flickvän|pojkvän|sambo|värdinna|värd)"+Z)],["occ","fest",V("fest|kalas")],["occ","hemmabar",V("hemmabar|bar"+Z)],["occ","frukost",V("frukost|morgon")]
];
/* På engelska blir de vanligaste orden svenska sökord, så att sök och sommelier förstår båda språken */
const isEn=()=>{try{return lang==="en"}catch(e){return false}};
const EN2SV=[
 [/\bhousewarming\b/g,"inflyttningspresent"],[/\bwhere are you (?:located|based)\b/g,"var ligger ni"],[/\bi (?:don'?t|do not) (?:have|own) any glasses\b/g,"jag har inga glas"],[/\b(?:are|is) (?:these|the|your|they|this) (?:glasses |products? )?real(?: products?| glasses)?\b/g,"riktiga glas"],[/\bwhen (?:do|will|can) i get my (?:money|refund)\b/g,"när får jag pengar"],[/\b(?:cloudy|hazy|foggy)\b/g,"dimmiga"],[/\bfreezer\b/g,"frysen"],[/\bmicrowaved?\b/g,"micra"],[/\bborosilicate\b/g,"borosilikat"],[/\b(?:straws?|coasters?|corkscrews?|bottle openers?)\b/g,"sugrör"],[/\bpunch\b/g,"bål"],
 [/\bcan (?:i|you|they|these|those|it) (?:put |wash |go )?(?:them |these |it )?(?:go )?in (?:the |a )?dishwasher\b|\bare (?:they|these|those) dishwasher.?(?:safe|proof)\b/g,"tål de diskmaskin"],
 [/\b(?:share|send) (?:my |the |our )?(?:wish ?|wedding ?)?list\b/g,"dela listan"],[/\b(?:make|create|start) (?:a |my )?wish ?-?list\b/g,"skapa önskelista"],[/\bbefore new year(?:'?s)?(?: eve)?\b/g,"före nyår"],[/\bbefore christmas\b/g,"före jul"],[/\bboiling\b/g,"kokande"],[/\b(?:dangerous|toxic|harmful)\b/g,"farligt"],[/\b(?:how many cl|how big|how large) is an? wine glass\b/g,"hur många cl är ett vinglas"],[/\bcrack(?:s|ed)?\b/g,"spricka"],[/\bwine tasting\b/g,"vinprovning"],[/\bhow are you\b/g,"hur mår du"],[/\bwhat'?s new\b|\bwhat is new\b/g,"vad är nytt"],
 [/\bpasswords?\b/g,"lösenord"],[/\bwish ?-?lists?\b/g,"önskelista"],[/\bfavou?rites?\b(?=.*på mobilen|.*\bphone|.*\bmobile)/g,"favoriter"],[/\b(change|edit|wrong) (?:my |the )?name\b(?! on)/g,"ändra namn"],[/\bconfirmation e-?mail\b/g,"bekräftelsemejl"],
 [/\bgoogle (?:sign[- ]?in|log[- ]?in) (?:does not|doesn't|is not|isn't|not) work(?:ing)?\b/g,"google fungerar inte"],[/\b(?:accidentally|by mistake) (?:removed|deleted)\b|\b(?:removed|deleted)\b(?=.*by (?:mistake|accident))/g,"råkade ta bort"],
 [/\b(?:do i need|must i have|do i have to have) an account\b/g,"behöver jag konto"],[/\breminders?\b/g,"påminnelse"],[/\bbirthdays?\b/g,"födelsedag"],[/\bon (?:my )?(?:phone|mobile)(?: too| as well)?\b/g,"på mobilen"],
 /* Samtalet med glassommelieren: följdfrågor och köp */
 [/\bwhich (one )?(would|do|should) (you|i) (choose|pick|recommend|take|go for|suggest)\b|\bwhat (would|do) you recommend\b/g,"vilken skulle du välja"],
 [/\b(the )?first( one)?\b/g,"den första"],[/\bthe second( one)?\b/g,"den andra"],[/\bthe third( one)?\b/g,"den tredje"],[/\bthe last( one)?\b/g,"den sista"],[/\bthe cheapest one\b/g,"den billigaste"],[/\bboth( of them)?\b/g,"båda"],[/\b(all of them|everything)\b(?= (to|in))/g,"alla"],
 [/\b(add|put) (it|that|this)( one)? (to|in|into) (the|my) (cart|basket|bag)\b/g,"lägg den i varukorgen"],[/\b(add|put) (them|these) (to|in|into) (the|my) (cart|basket|bag)\b/g,"lägg dem i varukorgen"],[/\b(add|put)\b(?=.* (to|in|into) (the|my) (cart|basket|bag)\b)/g,"lägg"],[/\b(to|in|into) (the|my) (cart|basket|bag)\b/g,"i varukorgen"],
 [/\b(i'?ll|i will|we'?ll|we will) take\b|^(take|buy|order)\b/g,"jag tar"],[/\b(it|that one|this one)\b(?=[.!]?$)/g,"den"],[/\bof (them|these|those)\b/g,"av dem"],[/\bmore packs\b/g,"paket till"],
 [/\bcheaper\b/g,"billigare"],[/\b(nicer|fancier|finer|more (luxurious|exclusive|expensive))\b/g,"lyxigare"],[/\b(show( me)? more|more (options|suggestions|glasses)|(anything|something) else|other options)\b/g,"visa fler"],[/\bsimilar\b/g,"liknande"],
 [/^yes( please)?\b/g,"ja"],[/^no( thanks| thank you)?(?=[.!]?$)/g,"nej"],[/\bwhat time\b/g,"klockan"],[/\bweather\b/g,"väder"],[/\bpoem\b/g,"en dikt"],[/\bjoke\b/g,"skämt"],
 /* Hela frågor på engelska, före orden var för sig */
 [/\b(delete|remove|close|erase|cancel)\b.{0,16}\b(account|my data)\b/g,"radera mitt konto"],[/\b(delete|remove|erase)\b.{0,14}\blists?\b/g,"radera en lista"],
 [/\b(plastic|unbreakable|shatterproof|acrylic)\b( glass(es)?| cups?)?/g,"plastglas"],[/\bgold(en)? (rim|edge|trim|detail)(med|s)?\b|\bgold[- ]rimmed\b/g,"guldkant"],
 [/\b(package|parcel|order|delivery)\b.{0,20}\b(not|never|hasn'?t|didn'?t)\b.{0,12}\b(arrived?|come|showed up|delivered)\b|\bwhere is my (package|parcel|order|delivery)\b/g,"mitt paket har inte kommit"],
 [/\bhow (much|expensive) (does|do|is|are) (a|one|the|your) glass(es)?( cost)?\b/g,"vad kostar ett glas"],[/\b(one|a|same|which|what|single) (wine )?glass(es)? .{0,20}(?:both|båda) (reds?|whites?)( wines?)? and (reds?|whites?)( wines?)?\b/g,"ett glas till både rött och vitt"],[/\brum (and|&|n) co(ke|la)\b/g,"rom och cola"],[/\bwhisk(e)?y (and|&|n) co(ke|la)\b/g,"whisky och cola"],[/\bco(ke|ca cola)\b/g,"cola"],[/\b(gift[- ]?wrap(ped|ping)?|wrap .{0,20}(gift|present))\b/g,"presentinslagning"],
 [/\bhow (do|should|can) (i|you|we) (pack|wrap)( up)? (my |the )?(wine )?glasses\b/g,"hur slår man in glas"],[/\b(most )?proud of\b|\byour (own )?favou?rites?\b/g,"stolta över"],
 [/\bhow many glasses\b.{0,24}\bbottle\b/g,"hur många glas i en flaska"],[/\bburgundy\b/g,"bourgogne"],[/\bwhich side\b/g,"vilken sida"],[/\bplate\b/g,"tallrik"],[/\b(serve|drink|pour)( \w+)? (first|den första)\b/g,"servera först"],[/\bbeer (from|in|out of) (a |an )?(wine|champagne) glass(es)?\b/g,"öl ur vinglas"],[/\bsmells?( \w+)?\b/g,"luktar"],
 [/\b(so |too |very )?(expensive|pricey)\b(?! one)(?=[?!. ]*$)/g,"så dyra"],[/\bcan i (exchange|swap|change)\b.*?\b(size|colou?r|model|it|them|glass(es)?)\b/g,"kan jag byta storlek"],[/\bmix\b.{0,40}\b(box|pack|parcel|order)\b/g,"blanda olika i samma paket"],[/\bwho (made|built|owns|runs|is behind)\b/g,"vem driver"],[/\bsave\b.{0,16}\blists?\b/g,"spara min lista"],[/\bin a (nice|gift|pretty|fine) box\b|\bcome in a box\b/g,"kommer i en låda"],
 [/\bscratch(es|ed)?\b/g,"repor"],[/\blipstick\b/g,"läppstift"],[/\b(log|sign) out\b/g,"logga ut"],[/\bwhere (is|are) my (purchases?|receipts?)\b/g,"var är mitt köp"],[/\b(send|ship)\b.{0,24}\b(directly|straight) to\b/g,"skicka direkt till"],[/\b(cabin|summer house|cottage|caravan|camper)\b/g,"i stuga"],[/\bvases?\b/g,"vaser"],[/\bice(d)? (coffee)\b/g,"iskaffe"],[/\biced? tea\b/g,"iste"],[/\btrend(y|ing)\b/g,"är trendigt"],[/\bgripping\b/g,"greppa"],
 [/\bcrayfish( party| dinner)?\b/g,"kräftskiva"],[/\bmidsummer\b/g,"midsommar"],[/\b(moving out|first (home|flat|apartment)|new home)\b/g,"första hem"],[/\b(easy|easiest|hard|difficult) to (hold|grip)\b|\bgood grip\b/g,"lätt att greppa"],[/\b(tips?|falls?|knock(s|ed)?) over\b|\bstable\b/g,"välter"],[/\b(terrace|patio|balcony|outdoors?)\b/g,"utomhus"],[/\brum\b/g,"rom"],[/\bliqueurs?\b/g,"likör"],[/\b(match(?=.* glass)|goes? (well )?with|goes? next to|pairs? with)\b/g,"matcha"],[/\b(bulk|volume|quantity) discount\b/g,"mängdrabatt"],
 [/\bchristmas( dinner| table| buffet)?\b(?! (gift|present|glass))/g,"julbord"],
 [/\b(can|could|may) i (buy|get|order) (just |only )?(a |one )?(single|individual|one) glass\b|\bsingle glass\b/g,"enstaka glas"],[/\b(ship|deliver|send)( \w+)? (to|outside) (?!sweden|me\b|us\b)[a-z]+/g,"utomlands"],[/\b(where is|track(ing)?|status of) (my |the )?(order|parcel|package)?|\btracking\b/g,"spårning "],[/\bwhen (will|does) (my |the )?(order|parcel|package|it|they|glass(es)?) (arrive|come)\b/g,"när kommer leverans"],[/\bgift.?wrap(ping|ped)?\b/g,"presentinslagning"],[/\bphone( number)?\b|\bcall you\b/g,"telefon"],[/\bin stock\b/g,"i lager"],[/\b(sold out|out of stock)\b/g,"slutsålt"],[/\bmost expensive\b/g,"dyrast"],[/\bhow many (glasses )?(are|come|is) (there )?(in|per) (a |one |each |the )?(pack(age)?|box|set)\b/g,"hur många ingår i förpackningen"],[/\b(pick ?up|collect)( \w+)? (in|at|from) (the |your |a )?(store|shop)\b/g,"hämta i butik"],[/\bplates?\b/g,"tallrik"],[/\bcutlery\b/g,"bestick"],[/\b(my|our|a|for) (company|business|restaurant)\b/g,"till företag"],
 [/\b(i |we )?(do not|don'?t|never) drink\b/g,"dricker inte"],[/\bhate\b/g,"hatar"],[/\b(do not|don'?t) like\b/g,"gillar inte"],[/\balcohol\b(?!.?free)/g,"alkohol"],[/(\d),(\d{3})/g,"$1$2"],
 [/\bthinnest\b/g,"tunnast"],[/\b(one|a single) glass (for|that works for) (everything|every drink|all drinks|all)\b/g,"ett glas till allt"],[/\ball.?rounde?r?\b/g,"allroundglas"],[/\b(before|by|in time for)\b(?= (mon|tues|wednes|thurs|fri|satur|sun|the weekend|tomorrow))/g,"till"],[/\bmonday\b/g,"måndag"],[/\btuesday\b/g,"tisdag"],[/\bwednesday\b/g,"onsdag"],[/\bthursday\b/g,"torsdag"],[/\bfriday\b/g,"fredag"],[/\bsaturday\b/g,"lördag"],[/\bsunday\b/g,"söndag"],[/\bthe weekend\b/g,"helgen"],[/\btomorrow\b/g,"i morgon"],[/\bnext week\b/g,"nästa vecka"],[/\bget here|arrive|in time\b/g,"hinner fram"],[/\bnot (too|that|very) expensive\b/g,"inte för dyrt"],[/\bfancy\b/g,"lyx"],[/\b(seafood|shellfish)\b/g,"skaldjur"],[/\boysters?\b/g,"ostron"],[/\bfish\b/g,"fisk"],[/\bcheese\b/g,"ost"],[/\bsteak\b/g,"biff"],[/\blamb\b/g,"lamm"],[/\bchocolate\b/g,"choklad"],
 [/\bgift ?cards?\b/g,"presentkort"],[/\b(beginner|new to (this|glass|wine))\b/g,"nybörjare"],[/\b(physical (store|shop)|showroom|visit you)\b/g,"fysisk butik"],[/\bengrav(e|ed|ing)\b/g,"gravyr"],[/\boven\b/g,"ugn"],[/\bmicrowave\b/g,"mikro"],[/\bfreezer\b/g,"frysen"],[/^\s*(hello|hi|hey|good (morning|evening|afternoon))\b/g,"hej"],[/^\s*(thanks|thank you)( (so|very) much| a lot)?/g,"tack"],[/\b(kids?|child(ren)?)\b/g,"barn"],[/\b(biggest|largest)\b/g,"störst"],[/\bsmallest\b/g,"minsta glas"],[/\bhot chocolate\b/g,"varm choklad"],[/\b(recycle|recycling|throw away)\b/g,"återvinna"],[/\b(soda|soft drinks?)\b/g,"läsk"],[/\b(made in sweden|swedish glass(es)?)\b/g,"ursprung"],
 /* Verktygen och kunskapsfrågor på engelska (glassommelieren), före de enskilda orden */
 [/\bmulled wine\b/g,"glögg"],[/\b(dessert wines?|port wine|sherry)\b/g,"dessertvin"],[/\b(alcohol.?free|non.?alcoholic)\b/g,"alkoholfri"],
 [/\bglass guide\b/g,"glasguiden"],[/\bglass swipe\b/g,"glas-swipe"],[/\btable studio\b/g,"dukningsstudion"],[/\bwedding list\b/g,"bröllopslista"],[/\bready sets?\b/g,"färdiga set"],[/\bguess the glass\b/g,"gissa glaset"],[/\bgift guide\b/g,"presentguiden"],[/\bmy glass cabinet\b/g,"mitt glasskåp"],[/\bglass cabinet\b/g,"glasskåp"],[/\bfind your glass\b/g,"hitta ditt glas"],[/\bglass journal\b/g,"glasjournalen"],[/\bglass sommelier\b/g,"glassommelieren"],
 [/\bwho are you\b/g,"vem är du"],[/\bwhat can you do\b/g,"vad kan du"],[/\b(real (shop|store)|can i buy)\b/g,"riktig butik"],[/\bpreview version\b/g,"visningsversion"],
 [/\bcompare\b/g,"jämför"],[/\btonight\b/g,"i kväll"],[/\b(sign in|log in|login)\b/g,"logga in"],[/\baccount\b/g,"konto"],[/\bhome screen\b/g,"hemskärm"],[/\binstall\b/g,"installera"],[/\bdownload\b/g,"ladda ner"],
 [/\bwhat'?s new|new arrivals|new glasses\b/g,"nyheter"],[/\b(offers?|on sale|sale|discounts?)\b/g,"erbjudande"],[/\b(points|loyalty)\b/g,"poäng"],[/\bcustomer service\b/g,"kundtjänst"],[/\bcontact\b/g,"kontakt"],[/\b(privacy|cookies?)\b/g,"integritet"],[/\blight mode\b/g,"ljust läge"],[/\bdark mode\b/g,"mörkt läge"],[/\bbrands\b/g,"varumärken"],[/\bfavou?rites?\b/g,"favorit"],[/\btrial box\b/g,"provlåda"],
 [/\bhow (do|should|can) (i|you|one|we) hold\b/g,"hur ska man hålla"],[/\b(stems?|foot)\b/g,"fot"],[/\btemperature\b/g,"temperatur"],[/\bdegrees\b/g,"grader"],[/\bdecant(ing|ed)?\b/g,"dekantera"],[/\b(breathe|aerat(e|ing))\b/g,"lufta"],[/\bhow much (should|do) (i|you|one) pour\b/g,"hur mycket häll"],[/\bpour(ing)?\b/g,"hälla upp"],
 [/\b(clink|cheers|make a toast)\b/g,"skåla"],[/\b(store|storing|storage)\b/g,"förvara"],[/\bpolish(ing)?\b/g,"polera"],[/\b(stains?|spots?|cloudy|limescale)\b/g,"fläck"],[/\b(set|lay)(ting)? the table\b|\btable setting\b/g,"duka"],[/\bhand ?wash(ing)?\b/g,"handdisk"],
 [/\btulip\b/g,"tulpan"],[/\bballoon\b/g,"ballong"],[/\bdifferent\b/g,"olika"],[/\bthin rims?\b/g,"tunn kant"],[/\bwith ice\b|\bon the rocks\b/g,"med is"],[/\bspell(ed|ing)?\b/g,"stavas"],[/\bhow many glasses do (i|you|we) need\b/g,"hur många glas"],[/\bwhite wines?\b/g,"vitt vin"],[/\bred wines?\b/g,"rött vin"],[/\bwines?\b/g,"vin"],[/\b(sparkling|bubbly|bubbles)\b/g,"bubbel"],[/\bwhiske?y\b/g,"whisky"],[/\bcocktails?\b/g,"cocktail"],[/\bcoffee\b/g,"kaffe"],[/\btea\b/g,"te"],[/\bwater\b/g,"vatten"],[/\b(carafe|decanter|jug)s?\b/g,"karaff"],[/\bbeers?\b/g,"öl"],[/\bdishwasher\b/g,"diskmaskin"],[/\bcrystal\b/g,"kristall"],[/\b(thin|delicate)\b/g,"tunn"],[/\b(mouth|hand).?blown\b/g,"munblåst"],[/\bcolou?r(ed|ful)?\b/g,"färg"],[/\bstack(able|ing)?\b/g,"stapelbart"],[/\bdouble.?wall(ed)?\b/g,"dubbelvägg"],[/\b(scandinavian|nordic)\b/g,"nordisk"],[/\bluxur(y|ious)\b/g,"lyx"],[/\brustic\b/g,"rustik"],[/\bgifts?\b/g,"present"],[/\bwedding\b/g,"bröllop"],[/\bbirthday\b/g,"födelsedag"],[/\banniversary\b/g,"jubileum"],[/\bbeakers?\b/g,"bägare"],[/\bparty\b/g,"fest"],[/\bhome bar\b/g,"hemmabar"],[/\bbreakfast\b/g,"frukost"],[/\beveryday\b/g,"vardag"],[/\bnew year'?s?( eve)?\b/g,"nyår"],
 [/\bglass(es)?\b/g,"glas"],[/\bcups?\b/g,"koppar"],[/\bpcs\b/g,"st"],[/\b(sek|crowns)\b/g,"kr"],[/\b(below|up to)\b/g,"under"],
 [/\btwo\b/g,"två"],[/\bthree\b/g,"tre"],[/\bfour\b/g,"fyra"],[/\bfive\b/g,"fem"],[/\bsix\b/g,"sex"],[/\bseven\b/g,"sju"],[/\beight\b/g,"åtta"],[/\bten\b/g,"tio"],[/\btwelve\b/g,"tolv"],
 [/\b(shipping|postage)( (cost|fee|charge)s?)?\b/g,"frakt"],[/\bdelivery (cost|fee|charge)s?\b/g,"frakt"],[/\b(delivery time|how fast|how soon|how long does (delivery|shipping) take)\b/g,"leveranstid"],[/\b(delivery|deliver(ed)?)\b/g,"leverans"],[/\b(returns?|send (it |them )?back|refunds?|money back)\b/g,"retur"],[/\b(cancel|withdraw(al)?)\b/g,"ångra"],[/\b(cheapest|lowest price)\b/g,"billigast"],[/\b(cheap|affordable|inexpensive)\b/g,"billig"],[/\bdifference\b/g,"skillnad"],[/\b(broken|broke|cracked|smashed|shattered)\b/g,"gick sönder"],[/\b(pay|payment|paying)\b/g,"betal"],[/\bguests?\b/g,"gäster"],[/\bpeople\b/g,"personer"],[/\b(durable|sturdy|tough)\b/g,"tålig"],[/\bat home\b/g,"hemma"],[/\b(place|name|seating) cards?\b/g,"placeringskort"],[/\bprint (a |the |my )?menus?\b/g,"skriva ut en meny"],[/\b(in )?(real|actual|true) (life|size)\b/g,"i verkligheten"],[/\bhow many\b/g,"hur många"],[/\bwhy\b/g,"varför"],[/\bwhat is\b/g,"vad är"],
 [/\blead\b/g,"bly"],[/\b(origin|made in|which country)\b/g,"ursprung"],[/\b(weigh[st]?|weight)\b/g,"vikt"],[/\b(care|wash|clean)\b/g,"sköt"],[/\bmy (set|style)\b/g,"mitt set"],[/\b(i have|i own|my glas)\b/g,"mina glas"],[/\b(how (tall|high|big)|size|height|holds?|volume)\b/g,"mått"],[/\b(price|cost|costs)\b/g,"pris"],[/\bhow\b/g,"hur"],[/\bflutes?\b/g,"flöjt"],[/\bbetween\b/g,"mellan"],[/\band\b/g,"och"],[/\bor\b/g,"eller"]];
/* Den som skriver engelska på den svenska sajten ska också bli förstådd */
const ENGT=/\b(?:with|the|what|which|how|glasses|dinner|does|wine|people|decanters?|carafes?|dishwasher|sparkling|bubbly|cheap|crystal|stemless|wedding|shipping|delivery|flutes?|gifts for|glassware|coloured|colored|handmade|shot glass|drinking|(?:beer|coffee|tea|water|green|blue|red|white|clear) (?:glass(?:es|ware)?|cups?|mugs?|ones?))\b|^(?:beer|coffee|tea|water|green|blue|red|white|clear)$/;
/* Vardagliga ord för pengar och drycker, så att sökrutan och glassommelieren läser dem lika */
const NORM=[[/^((?:.*\s)?present(?:er)?(?:\s(?!född|årgång|år|nr|nummer)[a-zåäö]+){0,4}\s)(\d{3,5})$/,"$1$2 kr"],
 /* Isärskrivet och slarvigt: "rövins glas", "vit vinsglas". Och glas som man kallar efter det man dricker */
 [/(?:^|\s)r[öo]d?[vd]?[- ]?[vw]?ins?[- ]?glas(?=et|en|$|[^a-zåäö])/g," rödvinsglas"],[/(?:^|\s)vitt?[- ]?[vw]ins?[- ]?glas(?=et|en|$|[^a-zåäö])/g," vitvinsglas"],[/(?:^|\s)(saft|juice|mjölk|läsk|cola|smoothie)[- ]?glas(?:et|en)?(?![a-zåäö])/g," glas till $1"],
 [/maskindisk(?:en|as)?(?![a-zåäö])/g,"diskmaskin"],[/(?:^|\s)crystal(?![a-zåäö])/g," kristall"],[/(?:^|\s)(vin|rödvins?|vitvins?|öl|champagne|whisky|cocktail|martini|drink|vatten) ?glass(?![a-zåäö])/g," $1glas"],[/(?:^|\s)mkt(?![a-zåäö])/g," mycket"],[/(\d)\s*(?:spänn|bagis|riksdaler|kronor)(?![a-zåäö])/g,"$1 kr"],[/(?:^|\s)(?:en |runt |cirka |ca )*tusenlapp(?:en|ar)?(?![a-zåäö])/g," 1000 kr"],[/(?:^|\s)(?:en |runt )*femhundring(?:en)?(?![a-zåäö])/g," 500 kr"],[/(\d)\s?k(?=\s|$|[?.!,])/g,"$1000 kr"],[/(?:^|\s)g ?& ?t(?![a-zåäö])|(?:^|\s)gt(?![a-zåäö0-9])/g," gin och tonic"],[/budget(?:en)?(?: är| på|:)? (\d{3,6})(?!\s*(?:kr|\d))/g,"under $1 kr"],[/(?:^|\s)(?:fars|farsans) ?dag(?:s)?(?=present|\s|$)/g," present till pappa"],[/(?:^|\s)(?:mors|morsans) ?dag(?:s)?(?=present|\s|$)/g," present till mamma"]];
function svQuery(q){let t=String(q).toLowerCase().replace(/dubbel[ -]v[äa]gg/g,"dubbelvägg").replace(/(?:vatten|vin|juice|saft)(karaff(?:er|en|erna)?)(?![a-zåäö])/g,"$1")
  /* En ålder är inte ett pris: "mormor som fyller 100" */
  .replace(/(fyller|turns|turning) (\d{2,3})(?! ?(?:kr|gäst|pers|år|guest|people))(?![\d])/g,"$1 $2 år");NORM.forEach(([r,v])=>{t=t.replace(r,v)});if(isEn()||ENGT.test(t)){EN2SV.forEach(([r,v])=>{t=t.replace(r,v)});t=t.replace(/\btable\b/g,"dukning")
  /* "8 red wine glasses" är ett ord på svenska, annars tappas antalet */
  .replace(/rött vin glas(?![a-zåäö])/g,"rödvinsglas").replace(/vitt vin glas(?![a-zåäö])/g,"vitvinsglas").replace(/bubbel glas(?![a-zåäö])/g,"champagneglas").replace(/(^|\s)(vin|öl|whisky|vatten|champagne|cocktail|dessert|te) (glas)(?![a-zåäö])/g,"$1$2$3").replace(/(^|\s)(kaffe|te) (kopp(?:ar)?)(?![a-zåäö])/g,"$1$2$3")}return t}
/* Fler vardagsord på engelska. Hela uttryck först, före de enskilda orden */
EN2SV.unshift([/\bhow (?:do|can|should|would) (?:i|you|we|one) (?:make|mix|stir|shake|build)\b|\bhow (?:is|to) (?:make|mix|made)\b/g,"hur gör man"],[/\brecipes?\b/g,"recept"],[/\bwhat(?:'s| is) in an?\b/g,"vad är det i en"],[/\bmake with\b/g,"göra med"],[/\bwelcome drinks?\b/g,"välkomstdrink"],[/\bhow much\b(?! (?:does|do|is|are|should|would|can)\b)/g,"hur mycket"],[/\bpeople\b/g,"personer"],[/\bhow much ice\b/g,"hur mycket is"],[/\bboss\b/g,"chef"],[/\bdrinks? book\b/g,"drinkboken"],[/\b(?:put|wash|clean) crystal\b.{0,12}\bdishwasher\b|\bcrystal\b.{0,24}\bdishwasher\b/g,"kristall i diskmaskin"],[/\bdrink idea(s)?\b/g,"drinktips"],
 [/\b(which|what) glass(es)?\b/g,"vilket glas"],[/\bdo (i|we|you) (really )?need different glasses\b/g,"behöver man olika glas"],[/\btallest glass(es)?\b/g,"högsta glas"],[/\bvilket glas is (the )?tallest\b/g,"vilket glas är högst"],[/\b(arrive|come|get here) (safely|intact|unbroken|whole|in one piece)\b/g,"kommer hela"],[/\b(something hot|hot (drinks?|water|liquids?))\b/g,"varm dryck"],[/\bwhat should (i|we) (choose|pick|get|take)(?=[?!. ]*$)/g,"vad ska jag välja"],[/\b(talk|speak|chat) (to|with) (a |an |some ?)?(human|person|one|body|agent)\b/g,"prata med en människa"],[/\bmy (girlfriend|boyfriend|wife|husband|partner|mum|mom|mother|dad|father|sister|brother|friend|boss)\b/g,"till min vän"],[/\b(is turning|turns|turning)(?= \d)/g,"fyller"]);
/* Version 67: garanti, retur och öppet köp */
EN2SV.unshift([/\b(?:breakage )?(?:guarantee|warranty)\b/g,"krossgaranti"],[/\b(?:how much|what) (?:does|do|is|are)(?: it cost to)? (?:a |the )?returns?(?: cost| fee)?\b|\breturn (?:fee|cost|shipping)\b|\bfree returns?\b/g,"vad kostar returen"],[/\bopen purchase\b|\breturn (?:period|window)\b/g,"öppet köp"],[/\bhow are (?:the |they )?(?:glass(?:es)? )?packed\b/g,"hur är glasen packade"],[/\bwhere (?:are|is) (?:the |they )?(?:glass(?:es)? )?made\b/g,"var tillverkas glasen"]);
/* Version 66: köp, antal, meny och röster i chatten */
EN2SV.unshift([/\b(?:i|we)(?: will|'ll)? (?:have|am having|are having|expect) (?=\w+ (?:guests|people|persons|friends)\b)/g,"vi är "],[/\b(?:(?:are|am|be|we're|i'm) )?(?:having|eating|serving) (?=(?:fish|seafood|meat|steak|chicken|pizza|pasta|sushi|cheese|tacos?|salmon)\b)/g,"ska äta "],[/\bhow many (?:glass(?:es)? )?(?:do|will|would|should) (?:i|we) need\b/g,"hur många behöver jag"],[/\b(?:add|put) (?:me )?the first (?:two|2)\b(?: (?:in|to|into) (?:the|my) (?:cart|basket|bag))?/g,"lägg de två första i varukorgen"],[/\bthe first (?:two|2)(?: ones)?\b/g,"de två första"],[/\b(?:add|put) both\b(?: (?:in|to|into) (?:the|my) (?:cart|basket|bag))?/g,"lägg båda i varukorgen"],
 [/\b(?:add|put) (?:the |that )?first(?: one)?\b(?: (?:in|to|into) (?:the|my) (?:cart|basket|bag))?/g,"lägg den första i varukorgen"],[/\b(?:add|put) (?:the )?second(?: one)?\b(?: (?:in|to|into) (?:the|my) (?:cart|basket|bag))?/g,"lägg den andra i varukorgen"],[/\b(?:add|put) (?:the )?(?:third|last)(?: one)?\b(?: (?:in|to|into) (?:the|my) (?:cart|basket|bag))?/g,"lägg den sista i varukorgen"],[/^(?:please )?add (?:it|that|this)(?: one)?[.! ]*$/g,"lägg den i varukorgen"],
 [/\b(?:remove|take out|delete) (?:it|that|this)(?: one)?\b(?: (?:from|out of) (?:the|my) (?:cart|basket|bag))?/g,"ta bort den från varukorgen"],[/\b(?:remove|take out|delete) (?:them|everything|all)\b(?: (?:from|out of) (?:the|my) (?:cart|basket|bag))?/g,"ta bort dem från varukorgen"],
 [/\b(?:write|make|print|create|design) (?:a |the |my |our )?menus?\b/g,"göra en meny"],[/\bplace ?cards?\b/g,"placeringskort"],[/\b(?:when|what time|what hours) are you open\b|\bopening hours\b/g,"när är ni öppna"],[/\b(?:where|how) (?:do|can) i (?:see|find|view) my (?:old |previous |past )?(?:orders?|purchases?|receipts?)\b/g,"var hittar jag mina köp"],[/\b(?:can i|is it possible to) (?:buy|order|get) (?:just|only) (?:two|2)\b/g,"kan jag köpa bara två"],[/\badd (three|two|four|[2-9]) (?:more )?(?:packs?|boxes)\b/g,"lägg till $1 paket"],[/\b(?:larger|bigger|roomier)\b/g,"större"],[/\bsmaller\b/g,"mindre"],[/\btaller\b/g,"högre"],[/\b(?:shorter|lower)\b(?! price)/g,"lägre"],[/\b(?:with|and) gift ?-?wrap(?:ping|ped)?\b/g,"med presentinslagning"],[/\bham\b/g,"skinka"],[/\b(?:fragile|delicate)\b/g,"sköra"],[/\b(?:how long|how many days)\b(?=.*\bopen(?:ed)?\b)/g,"hur länge"],[/\ban? open(?:ed)? bottle\b/g,"en öppnad flaska"],[/\b(?:what does|how much (?:does|is)) (?:it all|everything|all of (?:it|them|that))(?: cost| together)?\b/g,"vad kostar allt"],[/\binvite (?:my |some |our )?(?:friends|people|guests|others|family) to vote\b/g,"bjuda in vänner att rösta"],[/\b(?:get|collect) votes\b/g,"få röster"],[/\bhow (?:does|do) (?:the )?vot(?:e|es|ing) work\b/g,"hur röstar man"],
 [/\b(?:choose|decide|pick) between (?:two|2)\b/g,"välja mellan två"],[/\b(?:in|on) my (?:own )?(?:kitchen|living room|home|house|table)\b/g,"hemma hos mig"],[/\bwhat am i missing\b|\bwhat (?:else )?(?:do i need|should i get|is missing)\b/g,"vad saknar jag"],[/\bi (?:already have|har redan)\b/g,"jag har redan"],[/\b(?:machine.?made|factory.?made)\b/g,"maskingjort"],[/\bstandard (?:drink|glass)\b/g,"standardglas"]);
/* Version 65: Skicka en skål */
EN2SV.unshift([/\b(?:send|share) (?:someone |somebody |a friend |my \w+ )?(?:a |the )?(?:virtual |digital )?toasts?\b/g,"skicka en skål"],[/\b(?:virtual|digital|online|remote) toasts?\b/g,"digital skål"],[/\bsend (?:a )?(?:greetings?|congratulations)\b/g,"skicka en hälsning"]);
/* Version 64: drinkar, flaskor och koden till inbjudan */
EN2SV.unshift([/\b(without|no|free of|free from) (?:any )?alcohol\b/g,"utan alkohol"],[/\b(?:what|which) drinks?\b/g,"vilka drinkar"],[/\b(how many|hur många) bottles of\b/g,"hur många flaskor"],[/\bqr.?codes?\b/g,"qr-kod"],[/\binvitations?\b/g,"inbjudan"],[/\bsave (?:my|the|a|some) drinks?\b/g,"spara drinkar"]);
/* Frågor om verktygen */
EN2SV.unshift([/\b(shelf|shelves|cupboard)\b/g,"hylla"],[/\b(fit|fits|room for)\b(?=.*\bhylla\b)/g,"får plats"],[/\b(send|share)\b(?=.*\b(table setting|table|setting|suggestions|results?)\b)/g,"skicka"],[/\btable setting\b/g,"dukning"],[/\b(challenge|compete with)\b/g,"utmana"],[/\b(match )?percent(age)?s?\b/g,"matchprocent"],[/\b(picture|image|photo) of my style\b/g,"bild av min stil"],[/\b(already have|already own)\b/g,"har redan"],[/\b(impress|date night|romantic)\b/g,"imponera"],[/\bpicnics?\b/g,"picknick"]);
EN2SV.push([/\b(large|big)\b/g,"stora"],[/\bsmall\b/g,"små"],[/\btall(est)?\b/g,"höga"],[/\b(handmade|hand.?crafted)\b/g,"handgjorda"],[/\bmugs?\b/g,"muggar"],[/\bblue\b/g,"blå"],[/\b(yellow|gold)\b/g,"gula"],[/\bblack\b/g,"svarta"],[/\bpink\b/g,"rosa"],[/\bribbed\b/g,"räfflade"],[/\b(wrong|incorrect) (glas|item|order)\b/g,"fel glas"],[/\b(change|edit|modify) (my |the )?order\b/g,"ändra beställning"],[/\bmy (last )?orders?\b/g,"min order"],[/\breceipt\b/g,"kvitto"],[/\bstudent erbjudande\b|\b(discount|promo) code\b/g,"rabattkod"],[/\b(human|real person)\b/g,"människa"],[/\bhelp( me)?(?=[?!. ]*$)/g,"hjälp mig"],[/\b(spicy( food)?|curry)\b/g,"curry"],[/\b(bbq|barbecue|grill(ed|ing)?)\b/g,"grillat"],[/\bchicken\b/g,"kyckling"],[/\bwithout (a )?(fot|stem)\b|\bstemless\b/g,"utan fot"],[/\b(nicest|prettiest|most beautiful)\b/g,"snyggast"],[/\b(climate|environment(al(ly)?)?)\b/g,"klimat"],[/\b(scam|trustworthy|legit)\b/g,"bluff"],[/\b(small (kitchen|flat|apartment)|små (kitchen|flat|apartment))\b/g,"liten lägenhet"]);
const NUMSV={två:2,tre:3,fyra:4,fem:5,sex:6,sju:7,åtta:8,nio:9,tio:10,elva:11,tolv:12,tretton:13,fjorton:14,femton:15,sexton:16,sjutton:17,arton:18,nitton:19,tjugo:20,trettio:30,fyrtio:40,femtio:50,sextio:60,sjuttio:70,åttio:80,hundra:100};
["tjugo","trettio","fyrtio","femtio","sextio"].forEach(t=>["ett","två","tre","fyra","fem","sex","sju","åtta","nio"].forEach((e,i)=>{NUMSV[t+e]=NUMSV[t]+i+1}));NUMSV.tjugoen=21;
/* Tal på engelska som ordlistan inte har: "thirteen", "twenty-five" */
{const E={nine:"nio",eleven:"elva",thirteen:"tretton",fourteen:"fjorton",fifteen:"femton",sixteen:"sexton",seventeen:"sjutton",eighteen:"arton",nineteen:"nitton",twenty:"tjugo",thirty:"trettio",forty:"fyrtio",fifty:"femtio",sixty:"sextio"},L=["","one","two","three","four","five","six","seven","eight","nine"];
  EN2SV.unshift([/\b(twenty|thirty|forty|fifty|sixty)[- ](one|two|three|four|five|six|seven|eight|nine)\b/g,(m,a,b)=>String(NUMSV[E[a]]+L.indexOf(b))]);
  EN2SV.push([new RegExp("\\b("+Object.keys(E).join("|")+")\\b","g"),(m,a)=>E[a]])}
/* Antal glas i en mening: "6 champagneglas", "sex vinglas", "4 st" */
const UNIT="(?:st(?:yck|ycken)?"+Z+"|(?:(?!(?:cl|ml|cm|mm|kr|kronor|år|grader|procent|paket|förpackningar|och|till|för)\\s)[a-zåäö]+\\s)?[a-zåäö]*glas"+Z+"|[a-zåäö]*koppar)";
function countIn(t){const c=t.match(new RegExp("(?:^|[^\\d.,])(\\d{1,3})\\s*"+UNIT));if(c)return +c[1];const w=t.match(new RegExp("(?:^|[^a-zåäö])("+Object.keys(NUMSV).join("|")+")\\s+"+UNIT));return w?NUMSV[w[1]]:0}
const FNAME=(k,v)=>k==="fot"?(v==="utan"?"Utan fot":"Glas på fot"):k==="shape"?SHNAME[v]:k==="recept"?(DRINKAR.find(d=>d.id===v)||{}).n||v:k==="tot"?"Max "+kr(v)+" per förpackning":k==="tmin"?"Minst "+kr(v)+" per förpackning":k==="max"?"Max "+kr(v)+" per glas":k==="min"?"Minst "+kr(v)+" per glas":k==="vol"?"Cirka "+cl(v):k==="pack"?(v===1?"Säljs styckvis":v+"-pack"):k==="serie"?"Serien "+qn(v):k==="land"?v:k==="brand"?qn(v):k==="drink"?DRINKN[v]||v:k==="prop"?PROPS[v]||v:k==="style"?STYLEN[v]||v:k==="occ"?{present:"Present",fest:"Fest",hemmabar:"Hemmabar",frukost:"Frukost",middag:"Middag",vardag:"Vardag"}[v]||v:v;
/* Priset i en mening: "300 kr", eller "under 300" utan kr */
const priceIn=t=>t.match(/(\d{1,3}(?:\s?\d{3})+|\d{1,5})\s*(?:kr(?![a-zåäö])|kronor|:-)/)||(x=>x&&+x[1].replace(/\s/g,"")>=50?x:null)(t.match(/(?:under|max|högst|upp till|billigare än)\s+(\d{1,3}(?:\s\d{3})+|\d{1,5})(?![\d]|\s*(?:cl|ml|cm|mm|g|gram|glas|st|personer|gäster)(?![a-zåäö]))/))
  /* "Runt 350" är en budget, om det inte är 350 av något annat */
  ||(x=>x&&+x[1].replace(/\s/g,"")>=100?x:null)(t.match(/(?:runt|omkring|cirka|ca|kring|ungefär|typ|around|about)\s+(\d{1,3}(?:\s\d{3})+|\d{3,5})(?![\d]|\s*(?:cl|ml|cm|mm|g|gram|st|stycken|år|min|minuter|grader|procent|pers|person|personer|gäst|gäster|vänner|kuvert|barn|paket|förpackningar|[a-zåäö]*glas|[a-zåäö]*koppar)(?![a-zåäö])|\s*[%°])/));
/* Märken vi säljer, i en mening: hela namnet, eller ett ord som bara det märket har ("kosta", "glashütte") */
const MARKORD=/^(?:glas|glass|glasbruk|bruket|design|living|copenhagen|international|nordic|collection|studio|classic|the)$/;
const normN=x=>String(x||"").toLowerCase().replace(/[^a-zåäöéüæøß0-9]+/g," ").trim();
function brandsIn(q){const t=" "+vik(q)+" ",own=[...new Set(P.map(p=>p.brand).filter(Boolean))],har=x=>t.includes(" "+x+" ")||t.includes(" "+x+"s ");
  return own.filter(b=>har(vik(b))||vik(b).split(" ").some(w=>w.length>4&&!MARKORD.test(w)&&!VOCAB.some(([,,r])=>r.test(w))&&har(w)&&own.filter(x=>vik(x).split(" ").includes(w)).length===1))}
function parseQuery(q){
  if(!harPrat())return [];
  const t=svQuery(q).replace(/i lager/g," "), out=[];
  const farg=fargOrd(t),dn=drNamnd(t);
  VOCAB.forEach(([k,v,r])=>{if(r.test(t)&&!out.some(f=>f.k===k&&f.v===v)&&!(v==="vin"&&farg&&!/vin/.test(t)))out.push({k,v})});
  /* "röda glas" är en färg, inte rött vin. Och tekopp är te, inte kaffe */
  if(farg&&P.some(p=>p.props.includes("fargat"))&&!out.some(f=>f.v==="fargat"))out.push({k:"prop",v:"fargat"});
  if(out.some(f=>f.v==="te")&&out.some(f=>f.v==="kaffe")&&/(?:^|\s)te (?:kopp|mugg)/.test(t)&&!/kaffe|espresso|latte/.test(t))out.splice(out.findIndex(f=>f.v==="kaffe"),1);
  /* En drink vid namn: glasen som receptet får plats i, inte allt till kaffe och cocktail */
  if(dn&&drGlas(dn,true)){for(let i=out.length-1;i>=0;i--)if(out[i].k==="drink")out.splice(i,1);out.push({k:"recept",v:dn.id})}
  /* En form som nämns med namn: "tumbler max 100 kr" */
  [["tumbler",/tumbler/],["coupe",/(?:^|[^a-zåäö])coupe|champagneskål/],["flojt",/flöjt/],["highball",/highball/],["dubbel",/dubbelvägg/]].forEach(([v,r])=>{if(r.test(t)&&P.some(p=>p.shape===v))out.push({k:"shape",v})});
  /* "Glas med fot": alla former på stjälk */
  if(/(?:med|på) (?:hög |lång |tunn )?(?:fot|stjälk|skaft)(?![a-zåäö])|(?:^|\s)(?:stemmed|stemware|(?:with|med) (?:an? |en |ett )?(?:stems?|fot))(?=\s|$)/.test(t)&&!/utan fot/.test(t))out.push({k:"fot",v:"fot"});
  if(/utan (?:fot|stjälk|skaft)|stemless/.test(t)&&out.some(x=>x.k==="drink"))out.push({k:"fot",v:"utan"});
  /* Förpackningens storlek: "6-pack", "set om fyra" */
  const pk=t.match(new RegExp("(\\d{1,2}|"+Object.keys(NUMSV).join("|")+")\\s?-?\\s?pack|(?:set|förpackning(?:ar)?) (?:om|med) (\\d{1,2}|"+Object.keys(NUMSV).join("|")+")")),pn=pk?+(pk[1]||pk[2])||NUMSV[pk[1]||pk[2]]:/styckvis|enstaka|(?:^|\s)(?:1|ett) st(?:yck)?(?![a-zåäö])/.test(t)?1:0;
  if(pn&&P.some(p=>p.pack===pn))out.push({k:"pack",v:pn});
  /* Dubbelväggat är både en form och en egenskap: ett filter räcker */
  if(out.some(f=>f.v==="dubbelvaggat")){const i=out.findIndex(f=>f.k==="shape"&&f.v==="dubbel");if(i>=0)out.splice(i,1)}
  brandsIn(q).forEach(v=>out.push({k:"brand",v}));
  serierI(q).slice(0,3).forEach(S=>out.push({k:"serie",v:S.k}));
  {const l=landI(t);if(l&&P.some(p=>p.origin===l))out.push({k:"land",v:l})}
  /* Volymen: "vinglas 60 cl" ger glasen runt det måttet */
  const vo=t.match(/(?:^|\s)(\d{1,3})(?:[.,]\d)?\s?cl(?![a-zåäö])/);if(vo&&+vo[1]>0&&!/hur (?:många|mycket)/.test(t))out.push({k:"vol",v:+vo[1]});
  const m=priceIn(t),mel=t.match(/(\d{2,5})\s?(?:-|–|till|och)\s?(\d{2,5})\s?(?:kr(?![a-zåäö])|kronor|:-)/);
  /* Priset på kortet är förpackningens. Passar inget glas styckvis i ett spann menar man paketet, och "runt 400 kr" likaså */
  const paket=/totalt|sammanlagt|allt som allt|(?:per|för|hela) (?:paket|förpackning|låda|set)/.test(t),styck=/per glas|styck/.test(t);
  if(mel&&+mel[1]<+mel[2]){const [a,z]=[+mel[1],+mel[2]],pk=!styck&&(paket||!P.some(p=>per(p)>=a&&per(p)<=z)&&P.some(p=>p.price>=a&&p.price<=z));out.push({k:pk?"tmin":"min",v:a},{k:pk?"tot":"max",v:z});return out}
  /* Glasen som priset gäller: "champagneglas runt 250 kr" jämförs med champagneglasen, inte med hela sortimentet */
  const sort=out.filter(f=>/^(?:drink|shape)$/.test(f.k)),C=P.filter(p=>sort.every(f=>f.k==="drink"?p.cat===f.v||p.drinks.includes(f.v)&&p.cat!=="karaff":p.shape===f.v)),nara=(x,n)=>x>=n*.75&&x<=n*1.25;
  if(m){let n=+m[1].replace(/\s/g,"");const rest=t.replace(m[0]," ").replace(/(?:^|\s)(?:under|max|högst|upp till|totalt|ca|cirka|runt)(?=\s|$)/g," ").replace(/(?:^|\s)för\s*$/,"").trim(),cnt=countIn(rest)||+(rest.match(/(?:till|för) (\d{1,2})(?!\d| ?cl)(?: (?:pers|gäst|st)\S*)?[?!. ]*$/)||[])[1]||0;
    if(cnt>1&&!/per glas|styck/.test(t)&&n/cnt>=Math.min(...P.map(per))/2)n=n/cnt;
    else if(!cnt&&paket){out.push({k:"tot",v:n});return out}
    else if(!cnt&&!styck&&/(?:runt|omkring|cirka|ca|kring|ungefär|typ|around|about)\s+\d/.test(t)&&C.some(p=>nara(p.price,n))){out.push({k:"tmin",v:Math.round(n*.075)*10},{k:"tot",v:Math.round(n*.125)*10});return out}
    else if(!cnt&&/(?:runt|omkring|cirka|ca|kring|ungefär|typ|around|about)\s+\d/.test(t)&&C.some(p=>nara(per(p),n))){out.push({k:"min",v:Math.round(n*.075)*10},{k:"max",v:Math.round(n*.125)*10});return out}
    /* En present: priset gäller hela förpackningen man ger bort */
    else if(!cnt&&out.some(f=>f.v==="present")&&!/per glas|styck/.test(t)){out.push({k:"tot",v:n});return out}
    /* "Under 400 kr": det man betalar är förpackningen. Ryms ingen förpackning räknas priset per glas */
    else if(!cnt&&!styck&&C.filter(p=>p.price<=n).length>=Math.max(1,Math.min(4,C.length/3))){out.push({k:"tot",v:n});return out}
    out.push({k:"max",v:Math.round(n)})}
  return out;
}
/* Kristall och munblåst står ibland bara i materialet */
const harProp=(p,v)=>p.props.includes(v)||v==="kristall"&&/kristall/i.test(p.mat)||v==="munblast"&&/munblås/i.test(p.mat);
/* Flera drycker i samma sökning: glaset ska passa till någon av dem. vikt säger hur nära ett glas är när inget matchar allt:
   rätt sorts glas väger tyngst, sedan priset */
function applyFilters(fl){
  const dr=fl.filter(f=>f.k==="drink").map(f=>f.v);
  return P.map(p=>{let ok=0,miss=0,vikt=0,sort=true;
    fl.forEach(f=>{if(f.k==="drink"&&f.v!==dr[0])return;const hit=f.k==="drink"?dr.some(v=>p.drinks.includes(v)||p.cat===v):f.k==="recept"?(d=>!!d&&d.g.includes(p.shape)&&p.cat!=="karaff"&&+p.vol*.96>=drRum(d))(DRINKAR.find(d=>d.id===f.v)):f.k==="tot"?p.price<=f.v:f.k==="tmin"?p.price>=f.v:f.k==="prop"?harProp(p,f.v):f.k==="style"?p.style.includes(f.v):f.k==="occ"?p.occ.includes(f.v):f.k==="max"?per(p)<=f.v:f.k==="min"?per(p)>=f.v:f.k==="vol"?Math.abs(p.vol-f.v)<=Math.max(2,f.v*.15):f.k==="shape"?p.shape===f.v:f.k==="fot"?(f.v==="utan"?!MEDFOT.includes(p.shape)&&!/karaff|dessert|kaffe/.test(p.cat):MEDFOT.includes(p.shape)&&p.cat!=="dessert"):f.k==="pack"?p.pack===f.v:f.k==="brand"?p.brand===f.v:f.k==="land"?p.origin===f.v:f.k==="serie"?!!p.series&&fl.some(g=>g.k==="serie"&&g.v===serK(p)):false;hit?ok++:miss++;if(!hit&&/^(?:drink|recept|shape|brand|serie)$/.test(f.k))sort=false;
      vikt+=hit?(/^(?:drink|recept|shape|brand|serie)$/.test(f.k)?10:f.k==="prop"?3:2):f.k==="max"?-Math.min(4,per(p)/f.v-1):f.k==="tot"?-Math.min(4,p.price/f.v-1):f.k==="vol"?-Math.min(4,Math.abs(p.vol-f.v)/f.v):0});
    if(!dr.includes("karaff")&&p.cat==="karaff"&&fl.some(f=>!/^(?:brand|serie|land|prop)$/.test(f.k))){miss+=.5;vikt-=20;sort=false}
    return {p,ok,miss,vikt,sort};
  });
}
function textHits(q){const t=(isEn()?svQuery(q):q).toLowerCase().trim();if(t.length<2)return[];
  /* Streckkod eller artikelnummer: just det glaset */
  const kod=t.replace(/[\s-]/g,"");if(kod.length>3&&/\d/.test(kod)){const K=P.filter(p=>[p.ean,p.sku].some(x=>x&&String(x).toLowerCase().replace(/[\s-]/g,"")===kod));if(K.length)return K}
  const txt=p=>(p.name+" "+p.mat+" "+(p.series||"")+" "+SHNAME[p.shape]).toLowerCase(),re=V(t.replace(/[^a-zåäöé0-9 ]/g,"")),start=p=>re.test(txt(p));
  return P.filter(p=>txt(p).includes(t)&&(t.length>3||start(p))).sort((a,b)=>start(b)-start(a))}
function renderSearch(note){
  let q=sIn.value.trim();const box=$("#sRes");let fixed=null;
  /* Sökningens ordlista hämtas när rutan öppnas. Tills den är här syns glasen som heter så */
  if(q&&!harPrat()){const visa=x=>{box.innerHTML=x+textHits(q).slice(0,8).map(hit).join("")};visa('<p class="note" role="status"><i class="spin"></i>Söker</p>');
    prat().then(()=>{if(sIn.value.trim()===q){sFilters=parseQuery(q);renderSearch(note)}},e=>{if(sIn.value.trim()===q)visa(pratFel(e))});return}
  if(q&&!textHits(q).length){const f=stava(q,true);if(f){fixed=f;q=f;sFilters=parseQuery(f)}}
  if(!q&&!sFilters.length){
    box.innerHTML=`${(S.searches||[]).length?`<span class="mono">Dina senaste sökningar</span><div class="sugg2" style="margin:12px 0 20px">${S.searches.slice(0,5).map(q=>`<button class="chip" data-sq="${esc(q)}">${esc(q)}</button>`).join("")}</div>`:""}<span class="mono">Förslag på sökningar</span><div class="sugg2" style="margin-top:12px">${["Tunna vinglas under 300 kr","Present till whiskyvän","Glas som tål diskmaskin","Färgade vattenglas","Bubbel till nyår","Ölglas för IPA"].map(s=>`<button class="chip" data-sq="${s}">${s}</button>`).join("")}</div><span class="mono" style="display:block;margin-top:20px">Kategorier</span><div class="sugg2" style="margin-top:12px">${CATS.map(c=>`<button class="chip" data-scat="${c[0]}">${c[1]}</button>`).join("")}</div>${S.recent.some(id=>byId[id])?`<div style="margin-top:22px"><span class="mono">Senast visade</span><div style="margin-top:8px">${S.recent.map(id=>byId[id]).filter(Boolean).slice(0,3).map(p=>hit(p)).join("")}</div></div>`:""}`;
    return;
  }
  const scored=applyFilters(sFilters);
  const txt=textHits(q).map(p=>p.id);
  let exact=sFilters.length?scored.filter(r=>r.miss===0).map(r=>r.p):[];
  [...txt].reverse().forEach(id=>{if(!exact.includes(byId[id]))exact.unshift(byId[id])});
  /* Glaset som är gjort för drycken kommer först, och drinkens form före de andra */
  const df=sFilters.filter(f=>f.k==="drink").map(f=>f.v);
  if(df.length){const rk=p=>Math.min(...df.map(d=>{const i=p.drinks.indexOf(d);return i<0?9:i})),fo=formTill(svQuery(q))||(df[0]==="champagne"&&!/coupe|skål/.test(q.toLowerCase())?["flojt"]:null);
    exact=[...exact].sort((a,b)=>txt.includes(b.id)-txt.includes(a.id)||(fo?fo.includes(b.shape)-fo.includes(a.shape):0)||rk(a)-rk(b))}
  {const d=(f=>f&&DRINKAR.find(x=>x.id===f.v))(sFilters.find(f=>f.k==="recept"));if(d)exact=[...exact].sort((a,b)=>(d.g.indexOf(a.shape)+9)%9-(d.g.indexOf(b.shape)+9)%9)}
  /* En färg: bara glasen där den står. Står den inte på något sägs det */
  const ko=fargOrd(svQuery(q)),fa=ko?exact.filter(p=>fargHar(p,ko)):[];if(fa.length)exact=fa;
  /* Rött eller vitt i sökningen: glaset som är gjort för just det kommer först */
  const vq=svQuery(q),rw=V(REDW).test(vq)!==V(WHITEW).test(vq)?(V(REDW).test(vq)?"rott":"vitt"):"";
  if(rw)exact=[...exact].sort((a,b)=>b.drinks.includes(rw)-a.drinks.includes(rw));
  /* Ord ur glasets namn eller serie går före: "vinova bordeaux" ger Vinova överst, inte alla glas till rött vin */
  if(exact.length>1&&sFilters.length){const nm=p=>" "+normN(p.name+" "+(p.series||"")),W=normN(q).split(" ").filter(w=>w.length>2&&!TOMORD.test(w)).filter(w=>{const n=P.filter(p=>nm(p).includes(" "+w)).length;return n&&n<=P.length*.4}),po=p=>W.filter(w=>nm(p).includes(" "+w)).length;
    if(W.length)exact=[...exact].sort((a,b)=>po(b)-po(a))}
  /* Hela frasen finns inte: leta ord för ord. Och "billiga", "stora" och "höga" ordnar träffarna */
  if(!exact.length&&!sFilters.length&&q)exact=wordHits(vq);
  const so=q?sortOf(vq):null;
  if(so){if(!exact.length&&!sFilters.length)exact=P.filter(p=>p.cat!=="karaff");exact=[...exact].sort(so[2])}
  /* Priset gäller per glas: förpackningarna som ryms ligger ändå först */
  {const g=!so&&!df.length&&sFilters.find(f=>f.k==="max");if(g&&exact.some(p=>p.price<=g.v))exact=[...exact].sort((a,b)=>(b.price<=g.v)-(a.price<=g.v))}
  const nara=exact.length||!sFilters.length?[]:scored.filter(r=>(r.p.cat!=="karaff"||sFilters.some(f=>f.v==="karaff"))&&(r.ok>0||sFilters.length===1&&/^(?:vol|max|tot)$/.test(sFilters[0].k))).sort((a,b)=>b.vikt-a.vikt),
    /* Finns rätt sorts glas visas bara det, inte andra glas som råkar ha rätt pris */
    ratt=sFilters.some(f=>/^(?:drink|recept|shape|brand|serie)$/.test(f.k))&&nara.some(r=>r.sort),near=(N=>ko&&!exact.length&&P.some(p=>fargHar(p,ko))?[...new Set([...N.slice(0,2),...stockFirst(P.filter(p=>fargHar(p,ko))).slice(0,2)])]:N)(nara.filter(r=>!ratt||r.sort).slice(0,3).map(r=>r.p));
  const tq=q.toLowerCase(),pgl=/per glas|styck|per glass|each|personer|people|till \d/.test(vq)?null:sFilters.find(f=>f.k==="max");
  const catHits=tq.length>=2?catsNow().filter(c=>c[1].toLowerCase().includes(tq)||c[0].startsWith(tq)||sFilters.some(f=>f.k==="drink"&&f.v===c[0])):[];
  const more=q?siteHits(q,exact.length>0||near.length>0):{};
  box.innerHTML=`${more.first||""}${fixed&&vik(fixed)!==vik(sIn.value)?`<p class="note" style="margin:0 0 10px">Visar resultat för <b>${esc(fixed)}</b>. <button class="small-btn" data-sfix="${esc(fixed)}">Sök på det i stället</button></p>`:""}${catHits.length?`<div class="sugg2" style="margin-bottom:14px">${catHits.slice(0,4).map(c=>`<button class="chip" data-scat="${c[0]}">${c[1]} <span aria-hidden="true">→</span></button>`).join("")}</div>`:""}${sFilters.length?`<div class="chips">${sFilters.map((f,i)=>`<span class="ichip">${esc(FNAME(f.k,f.v))}<button data-sx="${i}" aria-label="Ta bort filtret">×</button></span>`).join("")}</div>`:""}
  ${exact.length?`<span class="mono">${exact.length===1?"1 träff":exact.length+" träffar"}</span>${so&&exact.length>1?`<p class="note" style="margin:6px 0 0">${so[1]}</p>`:""}${pgl&&!exact.some(p=>p.price<=pgl.v)?`<p class="note" style="margin:6px 0 0">Ingen hel förpackning ryms under ${kr(pgl.v)}, så här gäller priset per glas.</p>`:""}${ko&&!fa.length?`<p class="note" style="margin:6px 0 0">Den färgen står inte på något av glasen.${fargAlla(exact)?` I färg har vi glas i <span>${esc(fargAlla(exact))}</span>.`:" De här finns i färg."}</p>`:/snapsglas|nubbeglas|shot(?:s|glas)?(?![a-zåäö])/.test(vq)?`<p class="note" style="margin:6px 0 0">Snapsglas finns inte i sortimentet än. Närmast är ett litet glas som smalnar av upptill.</p>`:""}<div style="margin-top:8px">${exact.slice(0,24).map(hit).join("")}</div>${exact.length>24?`<p class="note" style="margin:10px 0 0">Här är de 24 första.</p>`:""}`:near.length?`<p class="note" style="margin:0 0 8px">Inget matchar allt. Närmast är:</p>${near.map(hit).join("")}`:(()=>{const br=tq.length>=3&&BRANDS.find(b=>new RegExp("(?:^|[^a-zåäö])"+tq.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(b[0].toLowerCase()));
    /* Inga träffar: glassommelierens svar är bättre än en tom ruta ("glas utan fot", "shotglas") */
    if(!br&&tq.length>3&&!more.first){let a=answer(tolka(q));if((!a||a.startsWith(FORSTAR0))&&tq.split(/\s+/).length<3)a=answer("glas till "+tolka(q));if(!a||a.startsWith(FORSTAR0))a=sokReserv(q);if(a&&!a.startsWith(FORSTAR0))return `<div class="s-ans msg bot">${a}</div>`}
    return br?`<p class="note">${esc(qn(br[0]))} finns inte i sortimentet än. Bevaka märket, så sparas det i Mitt glasskåp.</p><a class="small-btn" href="varumarken/" data-sclose>Öppna Varumärken</a>`:more.any?"":`<p class="note">Vi hittar inget som matchar. Prova att beskriva drycken, eller fråga glassommelieren.</p>`})()}
  ${note?`<div class="ai-note">${note}</div>`:""}
  ${more.rest||""}
  ${exact.length||near.length?`<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">${exact.length&&sFilters.length&&!sFilters.some(f=>/^(?:pack|min|vol|tot|tmin|recept|fot)$/.test(f.k))?'<button class="small-btn" data-sall>Visa i butiken</button>':""}<button class="small-btn" data-sask>Fråga glassommelieren om detta</button></div>`:`<div style="margin-top:14px"><button class="small-btn" data-sask>Fråga glassommelieren</button></div>`}`;
}
function logSearch(q){q=String(q||"").trim();if(q.length<2)return;track("search",{search_term:q});S.searches=[q,...(S.searches||[]).filter(x=>x!==q)].slice(0,8);writeLocal()}
function hit(p){return `<a class="hit" href="glas/${p.id}/" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="" loading="lazy"><div><b>${esc(p.name)}</b><small>${esc(p.mat)} · ${cl(p.vol)}${p.cat==="karaff"?"":" · "+kr(per(p))+" per glas"}</small></div><span>${kr(p.price)}</span></a>`}
sIn.addEventListener("input",()=>{
  sFilters=parseQuery(sIn.value);renderSearch();
  clearTimeout(sTimer);
  if(sIn.value.trim().split(/\s+/).length>=3)sTimer=setTimeout(aiParse,900);
});
/* Enter i sökfältet: på mobil fälls tangentbordet ner så att träffarna syns, annars går fokus till första träffen */
$("#sForm").addEventListener("submit",e=>{e.preventDefault();clearTimeout(sTimer);logSearch(sIn.value);aiParse();
  const hs=$$("#sRes a.hit");if(!sIn.value.trim()||!hs.length)return;
  if(matchMedia("(hover:none)").matches)sIn.blur();else hs[0].focus()});
$("#sRes").addEventListener("click",e=>{
  const sq=e.target.closest("[data-sq]");if(sq){sIn.value=sq.dataset.sq;sFilters=parseQuery(sIn.value);renderSearch();aiParse();return}
  const sx=e.target.closest("[data-sx]");if(sx){const fx=$("#sRes [data-sfix]");if(fx)sIn.value=fx.dataset.sfix;sFilters.splice(+sx.dataset.sx,1);if(!sFilters.length&&!textHits(sIn.value).length)sIn.value="";renderSearch();sIn.focus();return}
  if(e.target.closest("[data-sall]")){FACETS.forEach(x=>F[x[0]].clear());const map={drink:"dryck",prop:"egenskap",style:"stil",occ:"tillfalle",brand:"marke",serie:"serie",land:"land"};sFilters.forEach(f=>{if(map[f.k])F[map[f.k]].add(f.v);if(f.k==="max")F.pris.add(String(f.v));if(f.k==="shape")F.form.add(f.v)});logSearch(sIn.value);openSearch(false);goto("handla");return}
  const sc=e.target.closest("[data-scat]");if(sc){go("dryck:"+sc.dataset.scat);logSearch(sIn.value);openSearch(false);goto("handla");return}
  const sfix=e.target.closest("[data-sfix]");if(sfix){sIn.value=sfix.dataset.sfix;sFilters=parseQuery(sIn.value);renderSearch();return}
  if(e.target.closest("[data-sask]")){const q=sIn.value.trim();openSearch(false);openConc(q||null);return}
  if(e.target.closest("[data-open],[data-site],.s-ans a")){logSearch(sIn.value);openSearch(false)}
});
// Piltangenter: från sökfältet ner i träffarna och mellan dem
function sMove(from,d){const hs=$$("#sRes a.hit");if(!hs.length)return false;const i=hs.indexOf(from);const n=i<0?(d>0?0:hs.length-1):i+d;if(n<0){sIn.focus();return true}hs[Math.min(n,hs.length-1)].focus();return true}
sIn.addEventListener("keydown",e=>{if(e.key==="ArrowDown"&&sMove(null,1))e.preventDefault()});
$("#sRes").addEventListener("keydown",e=>{const h0=e.target.closest("a.hit");if(h0&&(e.key==="ArrowDown"||e.key==="ArrowUp")){e.preventDefault();sMove(h0,e.key==="ArrowDown"?1:-1);return}});
async function aiParse(){
  const q=sIn.value.trim();if(q.split(/\s+/).length<3)return;
  const sample=await getSample();if(!sample)return;
  if(sAbort)sAbort.abort();sAbort=new AbortController();
  renderSearch('<i class="spin"></i>Tolkar din sökning');
  try{
    const allowed={drink:Object.keys(DRINKN),prop:Object.keys(PROPS),style:Object.keys(STYLEN),occ:["vardag","middag","fest","hemmabar","frukost","present"]};
    const out=await sample.json(`Du tolkar en sökning i en svensk glasbutik. Svara bara med JSON: {"drink":[],"prop":[],"style":[],"occ":[],"maxPerGlass":null}. Använd endast dessa värden: ${JSON.stringify(allowed)}. maxPerGlass är högsta pris per glas i kronor som ett tal, eller null. Om användaren anger totalbudget och antal glas, dela budgeten med antalet. Sökning: """${q.slice(0,300)}"""`,{signal:sAbort.signal,modelTier:"quick"});
    if(sIn.value.trim()!==q)return;
    const fl=[];
    ["drink","prop","style","occ"].forEach(k=>(Array.isArray(out&&out[k])?out[k]:[]).forEach(v=>{if(allowed[k].includes(v)&&!fl.some(f=>f.k===k&&f.v===v))fl.push({k,v})}));
    if(out&&typeof out.maxPerGlass==="number"&&out.maxPerGlass>0)fl.push({k:"max",v:Math.round(out.maxPerGlass)});
    if(fl.length)sFilters=fl;
    renderSearch('Tolkad av Claude. Ta bort ett filter om något blev fel.');
  }catch(e){if(e&&e.name==="AbortError")return;if(e&&e.code==="not_granted")aiOff=true;renderSearch()}
}
