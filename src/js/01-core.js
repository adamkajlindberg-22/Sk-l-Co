/* SKÅL & CO */
(()=>{
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Stjärnorna fylls efter betyget: 4,6 ger inte fem hela stjärnor */
/* Sist i Handla: fyller det som blir över på raden (site.css räknar ut hur mycket) */
const shopTip=()=>`<aside class="shop-tip"><h3>Vet du inte vilket?</h3><p>Säg vad du ska dricka, så väljer vi glaset och berättar varför.</p><a class="btn btn-ink btn-sm" href="glasguiden/">Starta Glasguiden</a><i class="tip-g" aria-hidden="true"></i></aside>`;
const starRow=r=>`<i class="st" aria-hidden="true" style="--r:${Math.min(100,parseFloat(String(r).replace(",","."))*20)}%">★★★★★</i>`;
const kr=(f=>n=>f.format(Math.round(n))+" kr")(new Intl.NumberFormat("sv-SE"));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cm=n=>String(n).replace(".",",")+" cm";
const cl=n=>String(n).replace(".",",")+" cl";
const root=document.documentElement;
/* Webbläsaren inne i en annan app (Instagram, Facebook, TikTok med flera). Där fungerar varken Google inloggning eller glaset i rummet */
const INAPPRE=/FBAN|FBAV|FB_IAB|Instagram|Messenger|Snapchat|musical_ly|BytedanceWebview|TikTok|LinkedInApp|Pinterest|Twitter|Line\/|; wv\)/i;

/* ---------- Glasformer, handritade (200 x 300) ---------- */
const SH={
  rott:"M62 282 Q100 272 138 282 M100 276 L100 184 M100 184 C60 184 42 150 44 115 C46 80 60 52 64 38 M100 184 C140 184 158 150 156 115 C154 80 140 52 136 38 M64 38 L136 38",
  vitt:"M66 282 Q100 273 134 282 M100 276 L100 192 M100 192 C72 192 60 165 61 135 C62 100 70 65 74 45 M100 192 C128 192 140 165 139 135 C138 100 130 65 126 45 M74 45 L126 45",
  flojt:"M72 282 Q100 274 128 282 M100 276 L100 182 M100 182 C84 182 79 150 80 110 C81 70 84 40 85 25 M100 182 C116 182 121 150 120 110 C119 70 116 40 115 25 M85 25 L115 25",
  coupe:"M68 282 Q100 274 132 282 M100 276 L100 150 M100 150 C70 148 48 132 44 110 L156 110 C152 132 130 148 100 150",
  whisky:"M70 282 L130 282 L126 252 L74 252 Z M80 252 C58 236 54 205 62 180 C70 156 84 140 86 122 M120 252 C142 236 146 205 138 180 C130 156 116 140 114 122 M86 122 L114 122",
  cocktail:"M70 282 Q100 274 130 282 M100 276 L100 168 M100 168 C78 166 56 150 52 118 L148 118 C144 150 122 166 100 168",
  tumbler:"M66 160 L72 270 Q100 278 128 270 L134 160 M66 160 L134 160 M80 175 L82 262 M93 175 L94 266 M107 175 L106 266 M120 175 L118 262",
  ol:"M68 282 Q100 274 132 282 M100 276 L100 216 M100 216 C66 214 56 185 58 150 C60 120 72 105 70 85 C68 65 66 50 66 40 M100 216 C134 214 144 185 142 150 C140 120 128 105 130 85 C132 65 134 50 134 40 M66 40 L134 40",
  kaffe:"M40 272 Q100 288 160 272 M58 170 L64 240 C66 258 80 266 100 266 C120 266 134 258 136 240 L142 170 M58 170 L142 170 M140 190 C172 186 174 232 134 238",
  dubbel:"M66 172 C58 198 56 228 66 252 C72 266 84 272 100 272 C116 272 128 266 134 252 C144 228 142 198 134 172 M66 172 L134 172 M75 172 C70 196 71 222 80 239 C85 248 92 252 100 252 C108 252 115 248 120 239 C129 222 130 196 125 172",
  te:"M42 273 Q100 288 158 273 M56 180 C56 236 72 266 100 266 C128 266 144 236 144 180 M56 180 L144 180 M143 196 C174 192 172 236 134 238",
  karaff:"M84 30 C92 62 93 100 91 128 C86 172 22 184 20 236 C20 262 50 273 100 273 C150 273 180 262 180 236 C178 184 114 172 109 128 C107 100 108 62 116 30 M84 30 L116 30",
  dessert:"M70 282 Q100 274 130 282 M100 276 L100 200 M100 200 C70 198 54 170 56 130 L144 130 C146 170 130 198 100 200",
  highball:"M70 40 L75 270 Q100 278 125 270 L130 40 M70 40 L130 40 M84 60 L86 262 M100 60 L100 266 M116 60 L114 262"
};
const FILL={rott:["M46 132 C48 162 68 182 100 182 C132 182 152 162 154 132 Z","#9a2a3a"],vitt:["M62 150 C64 175 78 190 100 190 C122 190 136 175 138 150 Z","#c9a55a"],flojt:["M81 95 C80 140 84 180 100 180 C116 180 120 140 119 95 Z","#d9b86a"],coupe:["M50 118 L150 118 C145 136 128 147 100 148 C72 147 55 136 50 118 Z","#d9b86a"],whisky:["M60 205 C62 236 78 250 100 250 C122 250 138 236 140 205 Z","#b0702a"],cocktail:["M55 124 L145 124 C140 150 120 164 100 165 C80 164 60 150 55 124 Z","#d8d0b0"],tumbler:["M70 200 L73 268 Q100 275 127 268 L130 200 Z","#7da37a"],ol:["M58 150 C60 190 72 214 100 214 C128 214 140 190 142 150 C140 125 132 112 130 100 L70 100 C68 112 60 125 58 150 Z","#c98a2a"],kaffe:["M60 185 L64 238 C66 256 80 264 100 264 C120 264 134 256 136 238 L140 185 Z","#3a2416"],dubbel:["M73 194 C71 214 74 228 80 239 C85 248 92 252 100 252 C108 252 115 248 120 239 C126 228 129 214 127 194 Z","#4a2a14"],te:["M57 196 C59 238 74 264 100 264 C126 264 141 238 143 196 Z","#a8742c"],karaff:["M30 210 C22 220 20 228 20 236 C20 262 50 273 100 273 C150 273 180 262 180 236 C180 228 178 220 170 210 Z","#7a1f2b"],dessert:["M58 150 C62 178 78 196 100 197 C122 196 138 178 142 150 Z","#c9a56a"],highball:["M72 110 L76 268 Q100 275 124 268 L128 110 Z","#cfe0c0"]};
const SHNAME={rott:"Rödvinsglas",vitt:"Vitvinsglas",flojt:"Flöjt",coupe:"Champagneskål",whisky:"Whiskyglas",cocktail:"Cocktailglas",tumbler:"Tumbler",ol:"Ölglas",kaffe:"Kaffekopp",dubbel:"Dubbelväggat glas",te:"Teglas",karaff:"Karaff",dessert:"Dessertglas",highball:"Highball"};
const BOX={};for(const k in SH){const n=SH[k].match(/-?\d+(\.\d+)?/g).map(Number);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i+1<n.length;i+=2){x0=Math.min(x0,n[i]);x1=Math.max(x1,n[i]);y0=Math.min(y0,n[i+1]);y1=Math.max(y1,n[i+1])}BOX[k]={x:x0,y:y0,w:x1-x0,h:y1-y0}}
const placeSil=(sh,cx,base,w,h)=>{const b=BOX[sh],sx=w/b.w,sy=h/b.h;return `translate(${cx-(b.x+b.w/2)*sx},${base-(b.y+b.h)*sy}) scale(${sx},${sy})`};
const sil=(sh,stroke="currentColor",w=5)=>`<svg viewBox="0 0 200 300" aria-hidden="true"><path d="${SH[sh]||SH.tumbler}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- Sortimentet: src/glas.js sätts in här av bygget ---------- */
{{glas}}
/* Saknar glaset en egen text om formen visas vad formen gör. Bara allmän kunskap, som stämmer för varje glas med den formen */
const FORMW={rott:"En stor rundad kupa ger vinet luft och samlar doften.",vitt:"En mindre kupa samlar doften och låter vinet hålla sig svalt längre.",flojt:"Den smala formen håller kvar bubblorna och visar dem på väg upp.",coupe:"Foten håller handen borta från drycken, så att den är kall längre.",cocktail:"Foten håller handen borta från drinken, så att den är kall längre.",whisky:"Kupan smalnar av upptill och samlar doften.",tumbler:"Låg och stadig, med plats för is.",highball:"Högt och rakt, med plats för mycket is.",ol:"Kupan samlar humlens doft och ger skummet plats.",kaffe:"Rund i botten, så att kaffet håller värmen.",dubbel:"Två väggar med luft emellan: drycken håller värmen och utsidan är sval att hålla i.",te:"Teets färg syns genom glaset medan det drar.",karaff:"Bred nertill och smal upptill, så att drycken får luft och är lätt att hälla.",dessert:"Foten lyfter fram det du har lagt i skålen."};
P.forEach(p=>{if(!p.why&&FORMW[p.shape]&&!(p.shape==="te"&&/porslin|stengods|keramik/i.test(p.mat||"")))p.why=FORMW[p.shape]});
/* En form som saknar silhuett ritas som tumbler, så att inget går sönder när ett nytt glas läggs in */
P.forEach(p=>{if(!SH[p.shape])p.shape="tumbler"});
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
/* Platser på sajten som vill ha ett visst slags glas (studion, färdiga set, startsidans scen, Passar till).
   Finns exempelglaset inte kvar i P tas ett glas med samma form ur samma kategori, annars null. Så räcker det att byta P. */
const SLOT={bourgogne:["vin","rott"],vitvin:["vin","vitt"],perla:["champagne","flojt"],coupe:["champagne","coupe"],nora:["cocktail","cocktail"],bolja:["vatten","tumbler"],boljahigh:["cocktail","highball"],humle:["ol","ol"],whisky:["whisky","whisky"],svala:["dessert","dessert"],karaff:["karaff","karaff"],svavar:["kaffe","dubbel"],kaffe:["kaffe","kaffe"],anga:["te","te"]};
function slot(id){if(byId[id])return byId[id];const s=SLOT[id];if(!s)return null;
  const L=stockFirst(P.filter(p=>p.shape===s[1])).sort((a,b)=>(b.cat===s[0])-(a.cat===s[0])||(b.avail!==false)-(a.avail!==false)||(b.pop||0)-(a.pop||0));return L[0]||null}
const per=p=>p.price/p.pack;
/* Högsta antal av samma vara i varukorgen. Räcker till 40 gäster även när glaset säljs styckvis */
const QMAX=48,LMAX=200;
const PROPS={munblast:"Munblåst",kristall:"Kristall",diskmaskin:"Tål diskmaskin",stapelbart:"Stapelbart",fargat:"Färgat",dubbelvaggat:"Dubbelväggat",handdisk:"Handdisk"};
/* Stilen som adjektiv, för skälen i Glasguiden: "klassisk och lyxig stil" */
const STYLEA={skandinavisk:"skandinavisk",klassisk:"klassisk",modern:"modern",fargstark:"färgstark",vintage:"vintageinspirerad",lyx:"lyxig",rustik:"rustik"};
const STYLEN={skandinavisk:"Skandinavisk",klassisk:"Klassisk kristall",modern:"Modern",fargstark:"Färgstarkt",vintage:"Vintage",lyx:"Lyx",rustik:"Rustikt"};
const DRINKN={vin:"Vin",champagne:"Champagne",whisky:"Whisky",cocktail:"Cocktail",vatten:"Vatten",kaffe:"Kaffe",te:"Te",ol:"Öl",dessert:"Dessert",karaff:"Karaffer"};
const light=()=>root.dataset.skin==="light";
/* Ett glas med bara en bild (leverantörens foto) har day:false. Då visas samma bild i båda lägena och ljusknappen göms. */
const hasDay=p=>p.day!==false;
/* Tre storlekar per bild, gjorda med scripts/bilder.py: -640 på korten, -1200 på produktsidan och -stor i bildvisningen */
const img=(p,small)=>`assets/${light()&&hasDay(p)?"d-":"p-"}${p.img}${small?"-640":"-1200"}.webp`;
const imgBig=p=>img(p).replace("-1200.","-stor.");
const altImg=p=>hasDay(p)?`assets/${light()?"p-":"d-"}${p.img}-640.webp`:img(p,true);
/* Bilderna i produktsidans rad: [stor bild, namn, miniatyr]. Först glasets egen bild, sedan glasets egna extra bilder
   (p.gallery: adresser från leverantören), sist hur det packas. Ingen allmän miljöbild: ett glas visas bara med sina egna bilder. */
const pShots=p=>[[img(p),"Produktbild",img(p,true)],...(p.gallery||[]).map((u,i)=>[u,"Bild "+(i+2),u]),/* Asken är en stämningsbild. I den öppna butiken visas bara glasets egna bilder */...(LIVE?[]:[["assets/s-ask-2200.webp","Så packas det","assets/s-ask-800.webp"]])];
/* Företaget, frakten, löftena och tjänsterna står i butik.json. Bygget sätter in dem här (scripts/butik.mjs).
   LIVE är sant när butiken är öppen ("lanserad": true). Text som skiljer sig skrivs [[v:i visningsversionen|när butiken är öppen]] */
const LIVE={{js_lanserad}},KROSS={{js_kross}},OPPET={{js_oppetdagar}},RETUR={{js_retur}},FNAMN={{js_namn}},ORGNR={{js_orgnr}},EPOST={{js_epost}},BETALT={{js_betal}};
const SUP={{js_dagar}};
/* Ett glas utan leveranstid får den längsta, så att vi aldrig lovar för mycket */
P.forEach(p=>{if(!SUP[p.sup])p.sup=Object.keys(SUP).sort((a,b)=>SUP[b][1]-SUP[a][1])[0]});
/* Shopify (Storefront API). Tomt = visningsversion med priserna i P.
   Ifyllt = priser, lagerstatus och kassa kommer från Shopify (049-shopify.js).
   Storefront-token är publik och får ligga i koden. Admin-nycklar får aldrig ligga här. */
const SHOPIFY={{js_shopify}};
/* Testbutiken (en utvecklarbutik hos Shopify med testbetalning). Gäller bara den som öppnar sajten med ?testbutik,
   till fliken stängs eller ?testbutik=av. Adressen står här och kan aldrig komma från länken. */
const SHOPTEST={{js_testbutik}};
let shopTest=false;
try{const q=new URLSearchParams(location.search).get("testbutik");
  if(q!==null){if(q==="av")sessionStorage.removeItem("skal-testbutik");else sessionStorage.setItem("skal-testbutik","1")}
  shopTest=!!SHOPTEST.domain&&sessionStorage.getItem("skal-testbutik")==="1";
  if(shopTest)Object.assign(SHOPIFY,SHOPTEST)}catch(e){}
/* Utan token går det att läsa produkter och varukorg, men bara när butiken inte har lösenord. En låst butik kräver token */
const shopOn=()=>!!SHOPIFY.domain;
/* Tilläggens pris per förpackning. Shopify skriver över dem. null = tillägget finns inte i butiken och erbjuds inte */
const ADDP={{js_tillval}};
// Betygen i P är påhittade exempel. I en riktig butik visas inga stjärnor förrän riktiga omdömen finns.
if(shopOn())P.forEach(p=>{delete p.rating;delete p.reviews});
// Provlådan är pausad tills leverantörerna godkänt prov och returer. true slår på den igen.
const TRIAL_ON={{js_prov}};
/* Skålpoängen är gömda tills det finns en butik och regler för vad poängen är värda. true slår på allt igen. */
const POINTS_ON={{js_poang}};
const STOCK=shopOn()?{}:{nora:"Få kvar",svala:"Få kvar"};
const stockTxt=p=>p.avail===false?"Slut just nu":STOCK[p.id]||"[[v:I lager hos glasbruket|I lager]]";
const inStock=p=>p.avail!==false;
/* Samma serie: båda har en serie och samma märke. Två glas utan serie hör inte ihop, och "Classic" finns hos flera märken */
const sameSer=(a,b)=>!!(a&&b&&a.series&&a.series===b.series&&(a.brand||"")===(b.brand||""));
/* Slutsålda glas sist, i övrigt samma ordning */
const stockFirst=L=>[...L.filter(inStock),...L.filter(p=>!inStock(p))];
/* Rekommenderat: varvar serier och former, så att en serie med åtta glas inte fyller hela första sidan. Högst n steg från sin plats */
const varva=(L,n=24)=>{const K=[...L],ut=[];while(K.length){const s=ut.slice(-3),v=p=>s.reduce((a,x)=>a+(x.series&&x.series===p.series&&(x.brand||"")===(p.brand||"")?4:0)+(x.shape===p.shape?2:0)+(p.brand&&x.brand===p.brand?1:0),0);let b=0,m=1/0;K.slice(0,n).forEach((p,i)=>{const w=v(p);if(w<m){m=w;b=i}});ut.push(K.splice(b,1)[0])}return ut};
/* Svenska helgdagar och aftnar då inget levereras: nyår, trettondagen, påsk, första maj, Kristi himmelfärd, nationaldagen, midsommarafton, jul och nyårsafton */
const HOL={};
function holidays(y){if(HOL[y])return HOL[y];
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
  const E=new Date(y,Math.floor(n/31)-1,n%31+1),ep=x=>{const t=new Date(E);t.setDate(t.getDate()+x);return t};
  const mid=new Date(y,5,19);while(mid.getDay()!==5)mid.setDate(mid.getDate()+1);
  return HOL[y]=new Set([new Date(y,0,1),new Date(y,0,6),ep(-2),ep(1),new Date(y,4,1),ep(39),new Date(y,5,6),mid,new Date(y,11,24),new Date(y,11,25),new Date(y,11,26),new Date(y,11,31)].map(t=>t.toDateString()))}
const workday=d=>d.getDay()%6!==0&&!holidays(d.getFullYear()).has(d.toDateString());
const TIERN={low:"Vardag",mid:"Design",high:"Premium"};
/* Diskmaskin: "diskmaskin" betyder ja, "handdisk" betyder nej. Saknas båda är uppgiften inte verifierad, och då gissar vi inte. */
const dish=p=>p.props.includes("diskmaskin")?1:p.props.includes("handdisk")?0:null;
const dishTxt=p=>dish(p)===1?"Ja, enligt tillverkaren":dish(p)===0?"Nej, handdisk":"Uppgift saknas än";
/* Uppgifter som bara visas när tillverkaren har lämnat dem: vikt per glas i gram, bly ("fritt" eller "innehaller") */
const weightTxt=p=>p.weight?p.weight+" g per "+(p.cat==="karaff"?"st":"glas"):"";
const leadTxt=p=>p.lead==="fritt"?"Blyfritt enligt tillverkaren":p.lead==="innehaller"?"Innehåller bly enligt tillverkaren":"";
const care=p=>[dish(p)===1?"Tål diskmaskin enligt tillverkaren. Ställ glasen så att de inte slår i varandra.":dish(p)===0?"Diska för hand i ljummet vatten med lite diskmedel.":"Diska för hand tills vi vet vad tillverkaren säger om diskmaskin.","Torka direkt med en luddfri linneduk, så blir glaset blankt.",p.shape==="rott"||p.shape==="vitt"||p.shape==="flojt"||p.shape==="coupe"||p.shape==="cocktail"?"Håll i kupan, inte i foten, när du torkar.":"Undvik snabba temperaturskiften."];
/* Frakten (exempel i visningsversionen). Används av varukorgen, kassan och glassommelieren. */
/* EU:s meddelande om reklamationsrätten, när filen finns (scripts/butik.mjs). Hela bilden visas vid första trycket */
const EUREK=`[[eu:<details class="eu-rek"><summary>Dina rättigheter om något är fel</summary><div>{{eu_bild}}</div></details>|]]`;
const SHIP={{js_frakt}};
const packTxt=p=>p.pack===1?"1 st":p.pack+"-pack";

/* ---------- Lagring: webbläsaren först, sedan Claude-konto ---------- */
const KEY="skal-glasskap-v1";
const DEF=()=>({ts:0,wiped:0,favs:[],lists:[{id:"onske",name:"Önskelista",type:"onske",items:[]}],owned:[],saved:[],watches:[],dates:[],reviews:[],orders:[],points:0,pointsLog:[],profile:null,recent:[],finder:null,read:[],rooms:[],bar:[]});
/* Sparad data kan vara gammal eller trasig. Fält med fel typ byts mot tomma, så att sidan alltid går att öppna */
const isObj=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
/* Svaren i Glasguiden: en dryck, stil eller ett krav som inte finns längre faller bort i stället för att stoppa sidan */
const FORD={drinks:["rott","vitt","champagne","whisky","cocktail","ol","vatten","kaffe","te","dessert"],occs:["vardag","frukost","middag","fest","hemmabar","present"],must:["diskmaskin","munblast","kristall","stapelbart","fargat","klart"]};
const arrOf=(x,L)=>Array.isArray(x)?x.filter(v=>typeof v==="string"&&(!L||L.includes(v))):[];
function cleanFinder(f){if(!isObj(f))return null;
  const o={...f,drinks:[...new Set(arrOf(f.drinks||[f.drink],[...FORD.drinks,"vin"]).map(d=>d==="vin"?"rott":d))],occs:arrOf(f.occs||[f.occ],FORD.occs),styles:arrOf(f.styles||[f.style],Object.keys(STYLEN)),must:arrOf(f.must,FORD.must),picks:arrOf(f.picks),swap:isObj(f.swap)?f.swap:{}};
  if(!o.drinks.length)return null;o.drink=DRINKN[f.drink]?f.drink:/rott|vitt/.test(o.drinks[0])?"vin":o.drinks[0];o.occ=o.occs[0]||"";o.style=o.styles[0]||"";
  if(!isFinite(o.budget))delete o.budget;if(!(+o.count>0))delete o.count;return o}
const str=(x,n=60)=>typeof x==="string"?x.slice(0,n):"",num=x=>isFinite(+x)&&typeof x!=="boolean"&&x!=null?+x:0;
function cleanState(o){
  const d=DEF(),out=Object.assign(DEF(),isObj(o)?o:{}),txt=new Set(["favs","recent","bar"]);
  for(const k in d){
    if(Array.isArray(d[k])){if(!Array.isArray(out[k]))out[k]=d[k];else if(txt.has(k))out[k]=out[k].filter(x=>typeof x==="string");else if(k!=="read")out[k]=out[k].filter(x=>x!=null)}
    else if(typeof d[k]==="number"){if(typeof out[k]!=="number"||!isFinite(out[k]))out[k]=d[k]}
    else if(d[k]===null&&!isObj(out[k]))out[k]=null;
  }
  out.lists=out.lists.filter(l=>isObj(l)&&l.id).map(l=>Array.isArray(l.items)?l:{...l,items:[]});
  if(!out.lists.length)out.lists=d.lists;
  /* n: förpackningar av ett glas som man har valt själv. g: hur många man vill kunna duka för */
  out.lists=out.lists.map(l=>{const L={...l,id:String(l.id),name:str(l.name)||"Lista"};if(l.n!==undefined){L.n={};if(isObj(l.n))for(const id in l.n)if(+l.n[id]>=1&&L.items.includes(id))L.n[id]=Math.min(LMAX,Math.round(+l.n[id]))}
    if(l.g!==undefined){const g=Math.round(+l.g);if(g>=1&&g<=200)L.g=g;else delete L.g}return L});
  out.owned=out.owned.filter(isObj).map(o=>({...o,name:str(o.name)||"Glas",count:o.count>0&&isFinite(o.count)?Math.min(999,Math.round(o.count)||1):1}));
  /* Två egna glas med samma namn och form är ett */
  {const E=new Map();out.owned=out.owned.filter(o=>{if(o.id)return true;const k=o.name+"~"+o.shape,d=E.get(k);if(d){d.count=Math.min(999,d.count+o.count);return false}E.set(k,o);return true})}
  out.orders=out.orders.filter(x=>isObj(x)&&x.id&&Array.isArray(x.lines)).map(x=>({...x,id:String(x.id),total:num(x.total),ship:num(x.ship),lines:x.lines.filter(isObj).map(l=>({...l,id:str(l.id),q:num(l.q)||1,bk:Math.min(Math.max(0,num(l.bk)),num(l.q)||1),kr:num(l.kr),pk:num(l.pk),n:str(l.n,120),grav:str(l.grav)}))}));
  out.saved=out.saved.filter(x=>isObj(x)&&typeof x.title==="string");out.dates=out.dates.filter(x=>isObj(x)&&typeof x.name==="string"&&!isNaN(new Date(x.date)));
  out.watches=out.watches.filter(x=>isObj(x)&&typeof x.series==="string");out.reviews=out.reviews.filter(x=>isObj(x)&&typeof x.text==="string");out.rooms=out.rooms.filter(x=>isObj(x)&&/^[A-Z0-9]{6}$/.test(x.code));
  out.read=out.read.filter(Number.isInteger);out.finder=cleanFinder(out.finder);
  const pr=out.profile;out.profile=isObj(pr)&&typeof pr.name==="string"&&typeof pr.summary==="string"&&isObj(pr.w)?pr:null;
  return out;
}
let S=DEF(),rawS=null;
try{rawS=localStorage.getItem(KEY);if(rawS)S=cleanState(JSON.parse(rawS))}catch(e){}
/* Flera flikar: har en annan flik sparat något läser vi in det, så att den här fliken inte skriver över det */
function pullState(){
  try{const raw=localStorage.getItem(KEY);if(!raw||raw===rawS)return;rawS=raw;S=cleanState(JSON.parse(raw))}catch(e){return}
  listeners.forEach(fn=>{try{fn()}catch(e){console.error(e)}});
}
const cloud={on:false,doc:null,name:"",uid:"",writing:null,dirty:false,t:0,last:0};
const listeners=new Set();
function onState(fn){listeners.add(fn)}
const tell=()=>listeners.forEach(fn=>{try{fn()}catch(e){console.error(e)}});
/* Vems glasskåp som ligger i webbläsaren, och vilken version av det som senast fanns på kontot: {uid, ts}. Saknas den är det en gästs */
const ACCKEY="skal-konto";
function accGet(){try{const a=JSON.parse(localStorage.getItem(ACCKEY)||"null");return isObj(a)&&a.uid?a:null}catch(e){return null}}
function accSet(a){try{a?localStorage.setItem(ACCKEY,JSON.stringify(a)):localStorage.removeItem(ACCKEY)}catch(e){}}
/* Skriver utan att ändra tidsstämpeln. För det man bara har tittat på: annars ser en gammal enhet ut att ha det senaste, och det man tagit bort på en annan kommer tillbaka */
function writeLocal(){try{const raw=JSON.stringify(S);localStorage.setItem(KEY,raw);rawS=raw}catch(e){}}
function save(quiet){
  S.ts=Math.max(Date.now(),(S.ts||0)+1);
  writeLocal();
  if(!quiet)tell();
  if(cloud.on){cloud.dirty=true;clearTimeout(cloud.t);cloud.t=setTimeout(flush,900)}
}
/* Skriver till kontot. Har en annan enhet hunnit ändra något läses det in först. Svarar true när allt är sparat */
function flush(){
  if(!cloud.doc)return Promise.resolve(false);
  if(cloud.writing)return cloud.writing.then(()=>cloud.dirty?flush():true);
  if(!cloud.dirty)return Promise.resolve(true);
  const doc=cloud.doc,uid=cloud.uid,late=()=>new Promise((_,no)=>setTimeout(()=>no(new Error("timeout")),10000));
  const run=async()=>{
    cloud.dirty=false;
    try{
      const remote=await Promise.race([doc.get(),late()]);if(cloud.doc!==doc)return false;
      if(kontoBorta(remote,uid)){accountGone();return false}
      const changed=takeRemote(remote,uid);
      const now=JSON.parse(JSON.stringify(S));
      await Promise.race([doc.set(now),late()]);if(cloud.doc!==doc)return false;
      accSet({uid,ts:now.ts});if(changed)tell();return true;
    }catch(e){if(cloud.doc===doc)cloud.dirty=true;console.warn("Kunde inte spara till kontot",e);return false}
  };
  cloud.writing=run().then(ok=>{cloud.writing=null;if(ok&&cloud.dirty){clearTimeout(cloud.t);cloud.t=setTimeout(flush,900)}return ok});
  return cloud.writing;
}
/* Slår ihop två glasskåp utan att något försvinner eller blir dubbelt. Det nyaste gäller där bara ett värde får plats */
function joinState(a,b){
  a=cleanState(a);b=cleanState(b);
  const [n,o]=(a.ts||0)>=(b.ts||0)?[a,b]:[b,a],out={...o,...n};
  const uni=(k,key)=>{const seen=new Set();out[k]=[...n[k],...o[k]].filter(x=>{const id=key(x);if(seen.has(id))return false;seen.add(id);return true})},me=x=>x,all=x=>JSON.stringify(x);
  uni("favs",me);uni("recent",me);out.recent=out.recent.slice(0,12);uni("read",me);uni("bar",me);
  uni("orders",x=>x.id);
  /* Är ett köp ångrat på en enhet är det ångrat på alla */
  out.orders=out.orders.map(x=>{const y=o.orders.find(z=>z.id===x.id);return y&&y!==x?{...x,withdrawn:x.withdrawn||y.withdrawn,lines:x.lines.map((l,i)=>({...l,bk:Math.max(l.bk||0,y.lines[i]?.bk||0)}))}:x});uni("saved",x=>x.type+x.ts+x.title);uni("watches",x=>(x.brand?"m":"s")+x.series);uni("dates",x=>x.name+x.date);uni("reviews",x=>x.id);uni("rooms",x=>x.code);uni("pointsLog",all);
  out.rooms=out.rooms.slice(0,30);out.orders.sort((x,y)=>(y.ts||0)-(x.ts||0));out.saved.sort((x,y)=>(y.ts||0)-(x.ts||0));
  out.lists=n.lists.map(l=>{const m=o.lists.find(x=>x.id===l.id);return m?{...m,...l,items:[...new Set([...l.items,...m.items])],...(l.n||m.n?{n:l.g===m.g?{...m.n,...l.n}:{...l.n}}:{})}:l}).concat(o.lists.filter(l=>!n.lists.some(x=>x.id===l.id)));
  const gk=x=>x.id||"eget:"+x.name+x.shape,own=new Map();[...n.owned,...o.owned].forEach(x=>{const h=own.get(gk(x));own.set(gk(x),h?{...h,count:Math.max(h.count||1,x.count||1)}:{...x})});out.owned=[...own.values()];
  out.wiped=Math.max(num(a.wiped),num(b.wiped));out.profile=n.profile||o.profile;out.finder=n.finder||o.finder;out.points=Math.max(a.points,b.points);
  return out;
}
/* Tar in det som ligger på kontot. Bara ena sidan ändrad: den gäller, så att det man tagit bort förblir borta. Båda ändrade: ihop.
   En gästs saker följer med in på kontot, men aldrig saker från ett annat konto. Svarar true om något ändrades här */
function takeRemote(remote,uid){
  const a=accGet(),before=JSON.stringify({...S,ts:0});
  if(!remote){if(a&&a.uid!==uid)S=DEF();}
  else{
    const r=cleanState(remote),sett=S.recent,sokt=S.searches||[],sist=a?Math.max(0,a.ts):0;
    if(a&&a.uid!==uid)S=r;
    else if(!a){S=S.ts?joinState(S,r):r;S.wiped=r.wiped}
    /* Radera allt på en enhet gäller alla, vad som än ligger kvar på de andra */
    else if(r.wiped>sist)S=r;
    else if(num(S.wiped)>sist);
    else if((S.ts||0)===a.ts){S=r;S.recent=[...new Set([...sett,...r.recent])].slice(0,12);S.searches=[...new Set([...sokt,...(r.searches||[])])].slice(0,8)}
    else if((r.ts||0)!==a.ts){S=joinState(S,r);S.ts=Date.now()}
  }
  writeLocal();
  return JSON.stringify({...S,ts:0})!==before;
}
/* Kontot är raderat på en annan enhet: glasskåpet fanns där förut men är borta. Skriv aldrig tillbaka det */
const kontoBorta=(remote,uid)=>{const a=accGet();return !remote&&!!a&&a.uid===uid&&a.ts>0};
function accountGone(){wipeLocal();try{localStorage.removeItem("skal-har-konto")}catch(e){}if(AUTH.api)AUTH.api.auth.signOut(AUTH.api.au).catch(()=>{});tell();toast("Kontot är raderat, så du är utloggad.")}
/* Första hämtningen efter inloggning */
async function cloudStart(doc,uid){
  const remote=await Promise.race([doc.get(),new Promise((_,no)=>setTimeout(()=>no(new Error("timeout")),10000))]);
  return ()=>{pullState();if(kontoBorta(remote,uid)){accountGone();return}const guest=!accGet()&&!!S.ts;takeRemote(remote,uid);if(guest||!remote)S.ts=Math.max(Date.now(),S.ts||0);
    writeLocal();accSet({uid,ts:remote?(cleanState(remote).ts||0):-1});
    cloud.doc=doc;cloud.uid=uid;cloud.on=true;cloud.last=Date.now();
    if(!remote||S.ts!==accGet().ts){cloud.dirty=true;flush()}};
}
/* När fliken visas igen: hämta det en annan enhet har sparat */
async function cloudPull(){
  if(!cloud.on||!cloud.doc||cloud.dirty||cloud.writing||Date.now()-cloud.last<15000)return;
  cloud.last=Date.now();const doc=cloud.doc,uid=cloud.uid;
  try{const r=await doc.get();if(cloud.doc!==doc||cloud.dirty||cloud.writing)return;if(kontoBorta(r,uid)){accountGone();return}if(!r)return;
    const rt=cleanState(r).ts||0,a=accGet();if(a&&a.uid===uid&&rt===a.ts)return;
    const ch=takeRemote(r,uid);accSet({uid,ts:rt});if(S.ts!==rt){cloud.dirty=true;flush()}if(ch)tell()}catch(e){}
}
async function connectCloud(){
  if(!window.claude||typeof window.claude.use!=="function")return;
  try{
    const [db,user]=await Promise.all([claude.use("db"),claude.use("user")]);
    if(!db||!user)return;
    const id=await user.id(); if(!id)return;
    try{const me=await user.me();cloud.name=(me&&me.name)||""}catch(e){}
    const ref=db.doc("data/users/"+id+"/glasskap");
    (await cloudStart({get:async()=>{const s=await ref.get();return s&&s.exists?s.data()||null:null},set:o=>ref.set(o)},"claude:"+id))();
    tell();
  }catch(e){console.warn("Kontot svarade inte, sparar lokalt",e)}
}
/* Datum räknas i besökarens egen tid. isoDay() ger i dag som 2026-12-23, daysTo() hela dagar dit */
const isoDay=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,"0")).join("-");
const daysTo=d=>Math.round((new Date(d+"T00:00")-new Date().setHours(0,0,0,0))/864e5);
/* Födelsedagar, årsdagar och jul kommer varje år. Då räknas nästa gång, annars står dagen som passerad */
const YEARLY=["fodelsedag","arsdag","jul"];
function nextDay(d){if(!YEARLY.includes(d.occ)||!/^\d{4}-\d\d-\d\d$/.test(d.date)||daysTo(d.date)>=0)return d.date;
  const now=new Date(),y=now.getFullYear(),[,m,day]=d.date.split("-").map(Number),iso=Y=>{const x=new Date(Y,m-1,day);return [Y,String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-")};
  return daysTo(iso(y))>=0?iso(y):iso(y+1)}
/* "2027-06-12" blir "12 juni 2027" */
const dateTxt=iso=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||"");return m?+m[3]+" "+["januari","februari","mars","april","maj","juni","juli","augusti","september","oktober","november","december"][m[2]-1]+" "+m[1]:String(iso||"")};
const dayTxt=(n,past)=>n<0?past:n===0?"I dag":n===1?"I morgon":"Om "+n+" dagar";
function addPoints(n,why){if(!POINTS_ON)return;S.points=(S.points||0)+n;S.pointsLog.unshift({n,why,ts:Date.now()});S.pointsLog=S.pointsLog.slice(0,30)}
function isFav(id){return S.favs.includes(id)}
/* Favoriter som fortfarande finns i sortimentet */
const favP=()=>S.favs.map(id=>byId[id]).filter(Boolean);
function toggleFav(id){const i=S.favs.indexOf(id);if(i>=0){const was=[...S.favs];S.favs.splice(i,1);/* I glasskåpet försvinner raden */if(curView==="glasskap"&&!modal.classList.contains("open"))toastUndo("Borttagen från favoriter",()=>{S.favs=was;save()})}else{S.favs.unshift(id);toast(byId[id].name+" sparad i favoriter");track("add_to_wishlist",{items:[itemOf(byId[id])]});nudgeLogin("fav")}save()}
function pushRecent(id){S.recent=[id,...S.recent.filter(x=>x!==id)].slice(0,12);writeLocal();renderRecent()}

/* ---------- Toast ---------- */
/* Märker ett eget namn (lista, varumärke, serie) med osynliga tecken, så att meningen runt det kan översättas */
const qn=x=>"\u2060"+x+"\u2060";
let tt;function toast(m){const el=$("#toast");el.textContent=m;el.classList.remove("rich");el.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>el.classList.remove("on"),2800)}
/* Något togs bort: beskedet har knappen Ångra i sex sekunder */
let undoFn=null;
function toastUndo(m,fn){toast(m);const el=$("#toast"),t=el.textContent;undoFn=fn;
  el.innerHTML=`<span>${esc(t)}</span><button type="button" data-undo>Ångra</button>`;el.classList.add("rich");clearTimeout(tt);tt=setTimeout(()=>el.classList.remove("on"),6000)}
document.addEventListener("click",e=>{if(!e.target.closest("[data-undo]"))return;const f=undoFn;undoFn=null;if(f){f();toast("Tillbaka igen")}});
/* Tar bort ur en del av glasskåpet och minns hur den såg ut */
function takeAway(key,m,fn){const was=JSON.stringify(S[key]);fn();save();toastUndo(m,()=>{S[key]=JSON.parse(was);save()})}

/* ---------- Produktkort ---------- */
const heartSvg=`<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;
/* Glasets namn som riktig länk: går att nå med tangentbord och skärmläsare och att öppna i en ny flik */
const plink=p=>`<a class="plink" href="glas/${p.id}/" data-open="${p.id}">${esc(p.name)}</a>`;
function card(p,why,eager){
  const sw=p.colors?`<div class="swatches">${p.colors.map(c=>`<i style="background:${c}"></i>`).join("")}</div>`:"";
  return `<article class="card"><div class="ph" data-open="${p.id}"><img src="${img(p,true)}" data-pimg="${p.id}" alt="${esc(p.name)}, ${esc(p.mat.toLowerCase())}" ${eager?'fetchpriority="high"':'loading="lazy"'} width="640" height="800"><img class="alt" data-palt="${p.id}" alt="" aria-hidden="true">${(t=>t?`<span class="tag">${esc(t)}</span>`:"")(p.was?"Kampanj":p.tag||(p.isNew?"Nyhet":""))}<button class="heart" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="Spara ${esc(p.name)} i favoriter">${heartSvg}</button><label class="cmp"><input type="checkbox" data-cmp="${p.id}" ${cmpSet.has(p.id)?"checked":""}> Jämför</label><button class="add" data-add="${p.id}">Lägg i varukorg</button></div>
  <div class="info" data-open="${p.id}"><div class="brand">${esc(p.brand||p.mat)}</div><h3>${plink(p)}</h3><div class="spec">${cl(p.vol)} · ${packTxt(p)}${p.props.includes("diskmaskin")?`<span class="sp-x"> · tål diskmaskin</span>`:""}</div>${p.rating?`<div class="stars">${starRow(p.rating)}<span>${esc(p.rating)} (${+p.reviews||0})</span></div>`:""}${sw}<div class="price"><b>${kr(p.price)}</b>${p.was?`<s><span class="sr-only">Lägsta pris 30 dagar före sänkningen: </span>${kr(p.was)}</s>`:""}${p.pack>1?`<span>${kr(per(p))} per glas</span>`:""}</div><div class="stock${STOCK[p.id]?" low":""}${inStock(p)?"":" out"}">${stockTxt(p)}</div>${why?`<div class="why">${esc(why)}</div>`:""}</div></article>`;
}
/* Det första på produktsidan. pages.mjs lägger samma delar direkt i sidan, så att glaset syns innan skriptet har laddat */
function pdpTabs(){
  return `<div class="mtabs" role="tablist">${[["foto","Foto"],["form","Form och storlek"]].map(([k,l])=>`<button role="tab" data-mt="${k}" aria-selected="${k==="foto"}">${l}</button>`).join("")}</div>`;
}
function pdpTop(p){
  return `<span class="brand">${p.brand?esc(p.brand)+" · ":""}${esc(p.mat)}${p.series?" · Serie "+esc(p.series):""}</span><h2>${esc(p.name)}</h2>${p.rating?`<div class="stars">${starRow(p.rating)}<span>${esc(p.rating)} av 5 · ${+p.reviews||0} omdömen</span></div>`:""}
  <div class="price" style="margin-top:14px"><b style="font-size:26px" id="pPrice">${kr(p.price)}</b>${p.pack>1?`<span>${kr(per(p))} per glas · ${p.pack} i förpackningen</span>`:""}</div>${p.was?`<p class="note was-note">Kampanj. Lägsta pris de 30 dagarna före sänkningen: ${kr(p.was)}.</p>`:""}
  <p class="pdp-facts"><span>${cl(p.vol)}</span><span>${cm(p.h)} hög</span>${dish(p)===1?"<span>tål diskmaskin</span>":dish(p)===0?"<span>diskas för hand</span>":""}</p>`;
}
const cmpSet=new Set();
function refreshHearts(){$$("[data-fav]").forEach(b=>b.setAttribute("aria-pressed",String(isFav(b.dataset.fav))));const n=favP().length,fb=$("#favBadge");fb.textContent=n;fb.classList.toggle("on",n>0);try{renderUserBtn()}catch(e){}}
document.addEventListener("pointerover",e=>{const ph=e.target.closest(".card .ph");if(!ph)return;const a=$("img.alt",ph);if(a&&!a.getAttribute("src"))a.src=altImg(byId[a.dataset.palt])});
function refreshImages(){$$("img[data-pimg]").forEach(i=>{const p=byId[i.dataset.pimg];if(p)i.src=img(p,i.closest(".card,.hit,.gk-item,.row-scroll,.tre,.mega-p,.pick,.trial")!==null)});$$("img[data-palt][src]").forEach(i=>{const p=byId[i.dataset.palt];if(p)i.src=altImg(p)})}
/* Ett litet hopp. Klassen tas bort när hoppet är klart, så att nästa hopp syns utan att sidan måste räknas om */
function popIt(el){el.classList.add("pop");el.addEventListener("animationend",()=>el.classList.remove("pop"),{once:true})}
document.addEventListener("click",e=>{const h=e.target.closest("[data-fav]");if(!h)return;e.preventDefault();e.stopPropagation();toggleFav(h.dataset.fav);popIt(h)});
onState(refreshHearts);
